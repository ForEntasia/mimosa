"""Écran simplifié : tout est là, une seule fois, dans les douze ateliers."""
import json
from pathlib import Path
from playwright.sync_api import expect
from support import isolated_context

WORKSHOPS = ['structureMode','drawMode','chemMountMode','mountElectrical','mountOptics','mountMechanics','mountThermal',
             'mountFluids','mountWaves','mountMagnetism','mountMeasurements','mountSchemas']
LEAVES = "l=>l.map(b=>b.firstChild.textContent.trim().replace('✓ ',''))"
OLD = """()=>{const out=[];for(const root of document.querySelectorAll('#menus>.menu-root')){const b=root.firstElementChild;b.click();
  const walk=(p,path)=>{for(const f of p.children){const q=f.firstElementChild;if(!q||f.className==='menu-filter')continue;
    if(f.className==='menu-branch'){if(q.getAttribute('aria-expanded')!=='true')q.click();walk(f.lastElementChild,path+' › '+q.textContent);}
    else out.push([path,q.firstChild.textContent.trim().replace('✓ ','')]);}};
  walk(root.lastElementChild,b.textContent);b.click();}return out}"""
REFERENCE = json.loads(Path(__file__).parents[1].joinpath('samples', 'menus-v78.19.19.json').read_text())
RENAMED = {'Bilan de réaction': 'Réaction', 'Enregistrer': 'Enregistrer le projet', 'Mode simple': 'Menus courts', 'Mode complet': 'Menus complets'}

TREE = json.loads(Path(__file__).parents[1].joinpath('samples', 'arbre-des-menus.json').read_text())
SHOWN = {'Ouvrir / Importer': 'Ouvrir', 'Enregistrer': 'Enregistrer le projet', 'Bilan et réactif limitant': 'Bilan de réaction', 'Bibliothèque de réactions organiques': 'Exemples organiques',
         'Calculer une étape de mécanisme': 'Étape de mécanisme', 'Aperçu spatial et VSEPR': 'Vue 3D', 'Menus simples ou complets': 'Menus complets', 'Liste des pages du projet': '1. Acide acétylsalicylique'}
CHOSEN = {'Écran simplifié ou complet': 'Affichage', 'Oscilloscope virtuel': 'Calculer › Instruments'}

def go(g, workshop):
    g.click('#atelierPick')
    g.click('#'+workshop)
    if workshop == 'mountSchemas':
        g.wait_for_selector('#schemasWait', state='hidden')
    g.wait_for_timeout(120)

def cards(g, query, kind='Tout', subject=''):
    g.click(f'.library-types >> text="{kind}"')
    g.select_option('#librarySubject', subject)
    g.fill('#librarySearch', query)

def check_places(browser, url):
    ctx = isolated_context(browser, ecran=True, viewport={'width':1366,'height':768}); g = ctx.new_page()
    errors = []
    g.on('pageerror', lambda e: errors.append(str(e)))
    g.goto(url)
    for workshop in WORKSHOPS:
        go(g, workshop)
        rows = g.evaluate(OLD)
        now = [name.removeprefix('✓ ') for _, name in rows]
        for wanted, names in TREE[workshop].items():
            menu = wanted.split(' › ')[0]
            for name in names:
                plain = name.removesuffix('…')
                shown = {SHOWN.get(plain, plain), plain, *(['Menus courts'] if plain.startswith('Menus') else []), *(['Écran simplifié'] if plain.startswith('Écran') else [])}
                at = [path for path, label in rows if label.removesuffix('…') in shown]
                right = CHOSEN.get(plain)
                assert any(path.startswith(right) if right else path in (wanted, menu) or menu == 'Pages' and path.startswith(menu) for path in at), (workshop, wanted, name, at)
        assert len(now) > 25, (workshop, len(now))
        missing = [path for path in REFERENCE[workshop] if RENAMED.get(name := path.split(' › ')[-1].removeprefix('✓ '), name) not in now]
        assert not missing, (workshop, missing)
        g.click('[data-id=calculs]')
        assert g.locator('#screenCalculs .command-tree button').count() > 0, workshop
        g.click('#libraryToggle')
        g.click('.library-types >> text="Tracés"')
        assert g.locator('#libraryList .command-tree > *').count() > 0, workshop
        g.click('#libraryClose')
        expect(g.locator('#libraryToggle')).to_have_attribute('aria-expanded', 'false')
        wide = g.evaluate("[...document.querySelectorAll('#screenRail>*,.utility-bar>*')].filter(e=>e.checkVisibility()).every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})")
        assert wide, workshop
        sheet = g.locator({'structureMode':'#stage','drawMode':'#stage','mountSchemas':'#schemasFrame'}.get(workshop,'#mountStage')).bounding_box()
        assert sheet['width']*sheet['height'] > .6*1366*768, (workshop, sheet)
    ctx.close()
    assert not errors, errors
    print('Écran OK · chaque commande des douze ateliers de la v78.19.19 a gardé un accès, à la place prévue par l’arbre des menus', flush=True)

def check_access(browser, url):
    ctx = isolated_context(browser, ecran=True, viewport={'width':1366,'height':768}); g = ctx.new_page()
    errors = []
    g.on('pageerror', lambda e: errors.append(str(e)))
    g.goto(url)
    def palette(query):
        g.wait_for_timeout(150)
        if g.locator('#dialog').is_visible():
            g.keyboard.press('Escape'); expect(g.locator('#dialog')).to_be_hidden(); g.wait_for_timeout(150)
        g.keyboard.press('Control+k'); g.fill('#commandSearch', query)
    def run(query, name=None):
        palette(query)
        first = g.locator('#commandList button').first; assert (name or query) in first.inner_text(), (query, first.inner_text())
        first.click()
    title, state = g.locator('#dialogTitle'), g.locator('#statusText')
    go(g, 'structureMode')
    run('MOL V3000'); assert g.input_value('#format') == 'v3000'
    palette('Remonter dans le groupe')
    assert g.locator('#commandList button').count() == 2, g.locator('#commandList').inner_text()
    run('Rapport frontal en CCM'); assert g.input_value('#labTool') == 'tlc'; g.click('#labClose')
    run('Ouverture de l’oxirane'); expect(title).to_have_text('Transformer une molécule'); assert g.input_value('#transformSearch') == 'Ouverture de l’oxirane'
    run('Liaison triple'); assert g.locator('#bondOrders [data-bond-order="3"]').get_attribute('aria-pressed') == 'true'
    run('Demi-flèche'); expect(g.locator('#options [aria-pressed=true]')).to_have_count(1)
    run('Ordre suivant'); expect(state).to_have_text('Choisis d’abord une liaison.')
    go(g, 'mountMechanics')
    run('Coordonnées X et Y'); expect(state).to_have_text('Choisis d’abord une pièce sur la feuille.')
    run('Accrochage'); expect(title).to_have_text('Accrochage des objets')
    run('Réinitialiser les raccourcis'); g.click('#confirm'); expect(state).to_have_text('Raccourcis d’origine rétablis')
    run('Thermodynamique'); expect(g.locator('#atelierPick')).to_contain_text('Thermodynamique')
    palette('APTS'); g.click('#commandLibrary')
    assert g.input_value('#librarySearch') == 'APTS' and g.locator('.library-card').count() > 0
    go(g, 'structureMode'); cards(g, 'Sodium', 'Molécules'); g.click('.library-others')
    assert 'Sodium' in g.locator('.library-card b').all_inner_texts()
    ctx.close()
    assert not errors, errors
    print('Accès OK · exports, calculs de labo, transformations, réglages et ateliers trouvés par Ctrl+K', flush=True)

def check_library(browser, url, out):
    ctx = isolated_context(browser, ecran=True, viewport={'width':1366,'height':768}); g = ctx.new_page()
    errors = []
    g.on('pageerror', lambda e: errors.append(str(e)))
    g.goto(url)
    g.click('#libraryToggle')
    g.wait_for_timeout(1200)
    for name in ('Lunette afocale','Machine d’Atwood','Circuit RLC série','Benzène'):
        cards(g, name)
        found = g.locator('.library-card b').all_inner_texts()
        assert found.count(name) == 1, (name, found)
    cards(g, 'Lunette afocale')
    g.locator('.library-card button').first.click()
    assert g.locator('.library-choice button').all_inner_texts() == ['Montage','Schéma de cours']
    g.click('.library-choice >> text="Montage"')
    expect(g.locator('#atelierPick')).to_contain_text('Optique')
    g.click('#mountUseTemplate')
    assert g.locator('#mountScene g[data-mount-node]').count() > 1
    cards(g, 'Lunette afocale')
    g.locator('.library-card button').first.click()
    g.click('.library-choice >> text="Schéma de cours"')
    expect(g.locator('#atelierPick')).to_contain_text('Schémas de cours')
    frame = next(f for f in g.frames if f.parent_frame)
    frame.wait_for_function('doc.length>3')
    g.select_option('#librarySubject', 'optics')
    g.fill('#librarySearch', '')
    g.click('.library-types >> text="Réactions"')
    expect(g.locator('.library-count')).to_have_text('174 résultats')
    assert g.locator('.library-list').get_by_text('Molécule', exact=False).count() == 0
    g.click('.library-extra >> text="Fiches de réactions…"')
    expect(g.locator('#dialog')).to_be_visible()
    g.keyboard.press('Escape')
    g.fill('#librarySearch', 'Lindlar')
    g.locator('.library-card button').first.click()
    expect(g.locator('#atelierPick')).to_contain_text('Structure')
    expect(g.locator('#dialog')).to_be_hidden()
    g.fill('#librarySearch', '')
    g.click('#addPage')
    g.fill('#librarySearch', 'saponification')
    assert g.locator('.library-card b').first.inner_text() == 'Saponification'
    g.locator('.library-card button').first.click()
    expect(g.locator('#counts')).to_contain_text('13 atomes')
    g.click('#undo')
    expect(g.locator('#counts')).to_contain_text('0 atome')
    g.click('.library-card >> text="Poser sans le produit"')
    expect(g.locator('#counts')).to_contain_text('6 atomes')
    g.fill('#librarySearch', '')
    g.select_option('#libraryChapter', 'Diels-Alder')
    expect(g.locator('.library-count')).to_have_text('8 résultats')
    g.select_option('#libraryLevel', 'PCSI')
    expect(g.locator('.library-count')).to_have_text('0 résultat')
    g.select_option('#libraryLevel', '')
    old = 0
    for name in g.locator('#libraryChapter option').all_inner_texts():
        if name.startswith('Fiches ·') or name == 'Exemples commentés':
            g.select_option('#libraryChapter', name)
            old += int(g.inner_text('.library-count').split()[0])
    assert old == 201, old
    g.select_option('#libraryChapter', '')
    cards(g, 'éthanol', 'Molécules', 'chemistry')
    g.locator('.library-card button').first.click()
    g.click('.library-choice >> text="Molécule"')
    expect(g.locator('#atelierPick')).to_contain_text('Structure')
    g.click('#addPage')
    b = g.locator('#stage').bounding_box()
    g.mouse.click(b['x']+400, b['y']+300)
    expect(g.locator('#counts')).to_contain_text('3 atomes')
    g.click('#libraryClose')
    g.click('[data-id=select]')
    g.mouse.click(b['x']+80, b['y']+520)
    expect(g.locator('#inspector')).to_be_hidden()
    a = g.locator('#scene [data-kind=atom]').first.bounding_box()
    g.mouse.click(a['x']+a['width']/2, a['y']+a['height']/2)
    expect(g.locator('#inspector')).to_be_visible()
    g.locator('#screenActions .command-tree button', has_text='Supprimer').click()
    expect(g.locator('#counts')).to_contain_text('2 atomes')
    g.click('#undo')
    expect(g.locator('#counts')).to_contain_text('3 atomes')
    g.screenshot(path=out/'ecran.png')
    g.locator('#menus button', has_text='Affichage').first.click(); g.locator('#menus button', has_text='Écran de Structure').click(); g.locator('#menus button', has_text='Écran complet').click()
    expect(g.locator('#menus')).to_be_visible(); expect(g.locator('#atomPalette')).to_be_visible()
    expect(g.locator('#screenRail')).to_be_hidden()
    g.locator('#menus button', has_text='Affichage').first.click(); g.locator('#menus button', has_text='Écran de Structure').click(); g.locator('#menus button', has_text='Écran simplifié').click()
    expect(g.locator('#screenRail')).to_be_visible()
    g.set_viewport_size({'width':390,'height':780})
    expect(g.locator('#phoneMenu')).to_be_visible()
    ctx.close()
    assert not errors, errors
    print('Bibliothèque OK · une fiche par modèle, deux versions gardées, réglages et retour à l’ancien écran', flush=True)
