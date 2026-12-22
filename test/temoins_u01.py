"""Tester les fichiers réels avec l'import et le téléchargement de Mimosa."""
import json
from pathlib import Path
from playwright.sync_api import expect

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
    files=sorted(Path(__file__).with_name('u01').glob('*.orb*'))
    if len(files)!=10:
        raise AssertionError('Les dix témoins sont nécessaires')
    for path in files:
        expected=reference(path)
        payload=path.read_bytes()
        for attempt in (1,2):
            context=browser.new_context(offline=True,accept_downloads=True)
            try:
                page=context.new_page()
                errors=[]
                page.on('pageerror',lambda e: errors.append(str(e)))
                page.goto(url)
                page.set_input_files('#fileInput',{'name':path.name,'mimeType':'application/json','buffer':payload})
                status='Projet importé' if 'pages' in expected else 'Import terminé'
                expect(page.locator('#statusText')).to_have_text(status)
                with page.expect_download() as download:
                    page.click('#save')
                payload=download.value.path().read_bytes()
                if json.loads(payload)!=expected or errors:
                    raise AssertionError((path.name,attempt,errors))
            finally:
                context.close()
        print('OK',path.name)
