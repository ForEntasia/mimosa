"""Tester les fichiers réels avec l'import et le téléchargement de Mimosa."""
import json, re
from pathlib import Path
from playwright.sync_api import expect

def isolated_context(browser, ecran=False, **options):
    # WebKit refuse même file:// avec offline=True. Bloquer les accès réseau dès le départ.
    ctx = browser.new_context(service_workers="block", **options)
    # Les contrôles antérieurs à l’écran simplifié gardent l’écran complet, toujours disponible.
    if not ecran: ctx.add_init_script("try{if(!localStorage.getItem('mimosa-ecran'))localStorage.setItem('mimosa-ecran','complet')}catch{}")
    ctx.route(re.compile(r"^https?://", re.I), lambda route: route.abort())
    return ctx

def reference(path):
    data=json.loads(path.read_text(encoding="utf-8"))
    for entry in data.get("pages",[{"document":data}]):
        for atom in entry["document"]["atoms"]:
            for field in ("h","isotope","xyz","pairAngles","lonePairs","map"):
                atom.setdefault(field,None)
            atom.setdefault("aromatic",False)
            atom.setdefault("radical",0)
    return data

def check_files(browser,url):
    files=sorted(Path(__file__).parents[1].joinpath('samples').glob('*.orb*'))
    if len(files)!=10:
        raise AssertionError('Les dix témoins sont nécessaires')
    for path in files:
        expected=reference(path)
        payload=path.read_bytes()
        for attempt in (1,2):
            context=isolated_context(browser,accept_downloads=True)
            try:
                page=context.new_page()
                errors=[]
                page.on('pageerror',lambda e: errors.append(str(e)))
                page.on('request',lambda r: errors.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
                page.goto(url)
                page.set_input_files('#fileInput',{'name':path.name,'mimeType':'application/json','buffer':payload})
                status='Projet importé' if 'pages' in expected else 'Import terminé'
                expect(page.locator('#statusText')).to_have_text(status)
                with page.expect_download() as download:
                    page.click('#save')
                # M54 : l’enregistrement donne toujours un projet. Un ancien .orbital y occupe une page.
                saved=json.loads(download.value.path().read_bytes())
                assert download.value.suggested_filename.endswith('.orbproj') and saved['format']=='orbital-project'
                if 'pages' not in expected:
                    assert len(saved['pages'])==1; saved=saved['pages'][0]['document']
                payload=json.dumps(saved).encode()
                if saved!=expected or errors:
                    raise AssertionError((path.name,attempt,errors))
            finally:
                context.close()
        print('OK',path.name)
