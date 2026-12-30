"""Schémas de cours dans Mimosa, hors connexion : python3 test/browser/course_editor.py [chromium|firefox|webkit] [fichier]"""
import json, re, sys, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[2]
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
page_file = Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else root / f"mimosa-v{json.loads((root / 'package.json').read_text())['version']}.html"
failed = []

def ok(name, value, detail=''):
    print(('ok   ' if value else 'ÉCHEC ') + name, '' if value else detail)
    if not value: failed.append(name)

with sync_playwright() as p:
    browser = getattr(p, engine).launch()
    context = browser.new_context(viewport={'width': 1366, 'height': 768}, accept_downloads=True)
    # Ces contrôles portent sur l’écran complet ; l’écran simplifié a les siens (layout.py).
    context.add_init_script("try{localStorage.setItem('mimosa-ecran','complet')}catch{}")
    asked = []
    context.on('request', lambda r: asked.append(r.url) if r.url.startswith('http') else None)
    g = context.new_page(); g.set_default_timeout(8000)
    errors = []
    g.on('pageerror', lambda e: errors.append(str(e)))
    def frame(): return next(f for f in g.frames if f.parent_frame)
    def ev(code, arg=None): return frame().evaluate(code, arg)
    def ready():
        g.wait_for_selector('#schemasWait', state='hidden'); g.wait_for_timeout(150)
    def project():
        g.wait_for_timeout(400)
        return json.loads(g.evaluate("localStorage.getItem('mimosa-project-v3')"))
    def names(): return ev('doc.length')
    def menu(top, entry):
        g.locator('#menus > div > button', has_text=re.compile('^' + top + '$')).click()
        if top == 'Fichier' and entry.startswith(('Partager','Intégrer')):
            g.locator('#menus .menu-panel button', has_text='Schémas de cours').first.click()
        g.locator('#menus .menu-panel button', has_text=entry).first.click()
    url = page_file.as_uri()
    g.goto(url); g.click('#mountMode')

    # Les huit bibliothèques proposent leurs schémas et gardent leurs symboles
    total = 0
    for key in 'Electrical Optics Mechanics Thermal Fluids Waves Magnetism Measurements'.split():
        g.click('#mount' + key)
        if key == 'Mechanics': g.click('#mountModelsTab')
        total += g.locator('#courseModel option').count()
        ok('bibliothèque ' + key, g.locator('#mountSymbols button').count() > 5 and g.locator('#mountTemplate option').count() > 0
           and g.get_attribute('#mount' + key, 'aria-pressed') == 'true')
    ok('schémas répartis', total == 229, total)
    g.click('#mountElectrical')
    g.fill('#mountTemplateSearch', 'hacheur')
    ok('recherche commune', 0 < g.locator('#courseModel option').count() < 10)
    g.fill('#mountTemplateSearch', '')

    # Montage de Mimosa repris dans les schémas
    g.click('#mountUseTemplate'); before = project()
    g.click('#courseMount'); ready()
    ok('montage repris', names() > 3, names())
    after = project()
    ok('montage d’origine inchangé', before['pages'][0]['document'] == after['pages'][0]['document'])
    ok('schéma dans le projet', len(after['pages'][0]['schema']['objets']) == names())
    ok('modèles du catalogue', ev('Object.keys(MD).length') == 229)
    ok('nombre d’objets affiché', g.inner_text('#counts') == f'{names()} objet(s)', g.inner_text('#counts'))

    # Annuler, rétablir, clavier
    n = names(); g.click('#undo'); ok('annuler', names() == 0)
    g.wait_for_timeout(60); g.click('#redo'); ok('rétablir', names() == n)
    frame().locator('#cv').focus(); g.keyboard.press('Control+z'); ok('Ctrl+Z dans la feuille', names() == 0)
    g.keyboard.press('Control+y')
    g.keyboard.press('Control+k'); ok('Ctrl+K ouvre les commandes', g.locator('#commandSearch').is_visible()); g.keyboard.press('Escape')

    # Tous les modèles s'ouvrent depuis leur discipline
    bad = ev('''async()=>{const r=[],vue=()=>getSVG().replace(/(id="|#)[\\w-]+/g,'$1');for(const n of Object.keys(MD)){Atelier.ouvre(null);try{Atelier.modele(n)}catch(e){r.push(n+' '+e)}
      if(!doc.length)r.push(n);const s=vue();Atelier.ouvre(JSON.parse(JSON.stringify(Atelier.etat())));
      if(vue()!=s)r.push('relu : '+n)}return r}''')
    ok('229 schémas ouverts et relus', bad == [], bad[:5])

    # Une feuille par page du projet
    ev('Atelier.ouvre(null)')
    g.click('#mountMagnetism'); g.select_option('#courseModel', 'Haut-parleur électrodynamique'); g.click('#courseOpen')
    first = names(); g.click('#addPage'); g.wait_for_timeout(100)
    ok('nouvelle page vide', names() == 0)
    menu('Insérer', 'Mes schémas'); ok('« Mes schémas » disponible', frame().locator('.carte').count() >= 1)
    frame().locator('#dlg [data-x]').click()
    ev("Atelier.modele('Loupe')") if ev("!!MD['Loupe']") else ev('Atelier.modele(Object.keys(MD)[3])')
    second = names()
    g.locator('#pageTabs button').first.click(); g.wait_for_timeout(100)
    ok('retour à la première page', names() == first, (names(), first))
    saved = project()
    ok('deux schémas enregistrés', [len(x['schema']['objets']) for x in saved['pages']] == [first, second])

    # Enregistrer, recharger, rouvrir le fichier
    with g.expect_download() as d: g.click('#save')
    file = Path(tempfile.mkdtemp()) / 'projet.orbproj'; d.value.save_as(file)
    g.reload(); g.click('#mountMode'); g.click('#mountSchemas'); ready()
    ok('schéma retrouvé après rechargement', names() == first, names())
    g.click('#addPage'); g.wait_for_timeout(100)
    menu('Pages', 'Disposition'); g.click('#dropPage'); g.click('#confirm'); g.wait_for_timeout(100)
    g.set_input_files('#fileInput', file); g.wait_for_timeout(500)
    ok('projet rouvert', len(project()['pages']) == 2 and names() == first, names())
    menu('Pages', 'Dupliquer la page'); g.wait_for_timeout(100)
    ok('page dupliquée avec son schéma', names() == first)
    ev('toutChoisir(),A.del()'); g.locator('#pageTabs button').first.click(); g.wait_for_timeout(100)
    ok('la copie est indépendante', names() == first)

    # Menus : toutes les commandes de l'éditeur
    g.click('#export'); ok('exporter le schéma', frame().locator('#dlg').is_visible()); frame().locator('#dlg').evaluate('d=>d.close()')
    for entry in ['Partager par un lien', 'Intégrer dans une page', 'Mesurer et calculer']:
        menu('Calculer' if entry.startswith('Mesurer') else 'Fichier', entry); g.wait_for_timeout(200)
        ok(entry, ev("document.querySelector('dialog[open]')!==null")); ev("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
    menu('Aide', 'Aide des schémas'); ok('aide', ev("dlg.open")); ev('dlg.close()')
    grid = ev('grid'); menu('Affichage', 'Grille'); ok('grille', ev('grid') != grid); g.click('#grid')
    menu('Affichage', 'Réglages'); ok('panneau de réglages fermé', not frame().locator('#prop').is_visible()); g.click('#toggleModels')
    menu('Édition', 'Tout sélectionner'); ok('menu Édition', ev('sel.size') == first)
    g.click('#cleanView'); ok('vue propre', not frame().locator('#rapide').is_visible()); g.click('#cleanView')
    link = ev('lienPartage()'); ok('lien de partage', link.startswith(url + '#s='), link[:80])

    # Thème et image dans Dessin
    g.click('#theme')
    ok('thème sombre commun', ev("getComputedStyle(document.body).backgroundColor") == g.evaluate("getComputedStyle(document.querySelector('.studio-header')).backgroundColor")
       or ev("document.documentElement.dataset.theme") == 'dark')
    g.click('#theme')
    items = len(project()['pages'][0]['document']['items'])
    frame().locator('#ins').click(); g.wait_for_selector('#stage', state='visible'); g.wait_for_timeout(300)
    page = project()['pages'][0]
    ok('image posée dans Dessin', len(page['document']['items']) == items + 1 and page['document']['items'][-1]['style'] == 'image')
    ok('schéma toujours modifiable', len(page['schema']['objets']) == first)
    g.click('#undo'); ok('pose annulable', len(project()['pages'][0]['document']['items']) == items)

    # Retour aux autres ateliers
    g.click('#mountMode'); ok('retour aux montages', g.locator('#mountsWorkspace').is_visible() and not g.locator('#schemasWorkspace').is_visible())
    g.click('#mountSchemas'); g.click('#mountOptics')
    ok('changer de bibliothèque ferme l’éditeur', g.locator('#mountStage').is_visible() and not g.locator('#schemasFrame').is_visible())
    g.click('#chemistryMode'); ok('chimie', not g.locator('#mountsWorkspace').is_visible())
    other = context.new_page(); other.goto(link); other.wait_for_selector('#schemasWait', state='hidden', timeout=8000); other.wait_for_timeout(500)
    shared = next(f for f in other.frames if f.parent_frame).evaluate('doc.length')
    ok('lien ouvert dans Mimosa', shared == first, shared)

    # Fenêtre étroite
    g.set_viewport_size({'width': 390, 'height': 800}); g.click('#mountMode'); g.click('#mountSchemas'); g.wait_for_timeout(200)
    ok('fenêtre étroite', g.evaluate('document.documentElement.scrollWidth') <= 390 and ev('cv.clientHeight') > 200 and ev('cv.clientWidth') > 380, ev('[cv.clientWidth,cv.clientHeight]'))
    g.click('#toggleSymbols'); ok('objets en fenêtre étroite', frame().locator('#lib').is_visible()); frame().evaluate("document.querySelector('#lib').classList.remove('open')")
    g.click('#toggleModels'); ok('réglages en fenêtre étroite', frame().locator('#prop').is_visible())
    ok('aucune requête réseau', asked == [], asked[:3])
    ok('aucune erreur', errors == [], errors[:3])
    browser.close()
print(len(failed), 'échec(s)'); sys.exit(bool(failed))
