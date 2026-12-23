"""Contenu de prépa, réactions enchaînées, cartes de révision et téléphone."""
from playwright.sync_api import expect
from temoins_u01 import isolated_context
from ecran_u09 import go, cards

SMALL = """()=>[...document.querySelectorAll('button,select,input')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().width&&!['checkbox','radio'].includes(e.type))
  .map(e=>{const r=e.getBoundingClientRect();return [e.id||e.textContent.trim(),Math.round(r.width*10)/10,Math.round(r.height*10)/10]}).filter(r=>r[1]<32||r[2]<32)"""

def open_page(browser, url, **options):
    ctx = isolated_context(browser, ecran=True, **options); g = ctx.new_page(); errors = []
    g.on('pageerror', lambda e: errors.append(str(e)))
    g.goto(url)
    return ctx, g, errors

def check_prepa(browser, url, out):
    ctx, g, errors = open_page(browser, url, viewport={'width':1366,'height':768})
    g.click('[data-id=insert]')
    count = g.locator('.library-count')
    # Élargir, corriger, classer
    cards(g, 'lentille', subject='chemistry'); expect(count).to_contain_text('dans toutes les matières')
    cards(g, 'aldolisatoin'); expect(count).to_contain_text('« aldolisation »')
    cards(g, 'newman', subject='chemistry'); expect(g.locator('.library-tool').first).to_be_visible()
    assert not g.evaluate(SMALL), g.evaluate(SMALL)
    # Un schéma type dans chaque mode : structure, dessin, et depuis la physique
    total = g.locator('#counts')
    cards(g, 'Diagramme potentiel-pH du fer'); g.locator('.library-card button').first.click()
    expect(g.locator('#statusText')).to_contain_text('posé sur la feuille'); expect(g.locator('#drawMode')).to_have_attribute('aria-pressed', 'true')
    go(g, 'mountOptics')
    if not g.locator('#screenLibrary').is_visible(): g.click('[data-id=insert]')
    cards(g, 'SN2 · inversion de Walden'); g.locator('.library-card button').first.click()
    expect(g.locator('#structureMode')).to_have_attribute('aria-pressed', 'true')
    # Chapitre de prépa
    g.click('.library-types >> text="Modèles"'); g.fill('#librarySearch', ''); g.select_option('#libraryChapter', 'Cristaux')
    expect(g.locator('.library-card').first).to_be_visible(); assert g.locator('.library-card').count() >= 5
    # Version R
    g.click('.library-types >> text="Réactions"'); g.fill('#librarySearch', 'Saponification')
    g.locator('.library-card', has_text='Saponification').first.locator('button >> text="Version R"').click()
    expect(g.locator('#scene')).to_contain_text('R′')
    # Trois étapes enchaînées à partir de sa propre molécule
    g.keyboard.press('Escape'); g.click('#stage', position={'x':700,'y':600}); g.keyboard.press('Control+a'); g.keyboard.press('Delete')
    expect(total).to_contain_text('0 atome')
    if not g.locator('#screenLibrary').is_visible(): g.click('[data-id=insert]')
    g.click('.library-types >> text="Réactions"'); g.click('.library-extra >> text="Transformer ma molécule…"')
    expect(g.locator('#transformStatus')).to_contain_text('vide')
    g.fill('#transformText', 'CCCO'); g.click('#transformUse')
    for name in ('Bromation par HBr', 'Organomagnésien', 'Carboxylation'):
        g.locator('.transform-list button', has_text=name).first.click()
    expect(g.locator('#transformStatus')).to_contain_text('Étape 3 posée')
    g.screenshot(path=out/'transformer.png')
    g.click('#dialog footer button[value=cancel]')
    expect(total).to_contain_text('3 annotations')
    g.screenshot(path=out/'synthese.png')
    # Cartes de révision, réponses conservées
    g.click('.library-extra >> text="Cartes de révision…"')
    g.select_option('#revisionChapter', 'Diels-Alder')
    first = g.locator('#revisionCount').inner_text()
    g.click('#revisionTurn'); expect(g.locator('#revisionCard svg')).to_be_visible(); g.click('#revisionYes')
    expect(g.locator('#revisionCount')).to_contain_text('1 sue'); assert first.startswith('0 sue'), first
    g.select_option('#revisionKind', 'reagent'); expect(g.locator('#revisionCard')).to_contain_text('?')
    g.select_option('#revisionKind', 'product'); expect(g.locator('#revisionCount')).to_contain_text('1 sue')
    g.click('#dialog footer button[value=cancel]')
    ctx.close(); assert not errors, errors
    print('Prépa OK · recherche, schémas types, version R, synthèse en trois étapes, cartes de révision', flush=True)

def check_phone(browser, url, out):
    ctx, g, errors = open_page(browser, url, viewport={'width':390,'height':844}, has_touch=True)
    size = lambda: g.evaluate("()=>[document.documentElement.scrollWidth,Math.round(document.querySelector('#stage').getBoundingClientRect().width),document.querySelector('#stage').getBoundingClientRect().height/innerHeight]")
    wide, stage, share = size()
    assert wide <= 390 and stage >= 388 and share > .55, (wide, stage, share)
    g.screenshot(path=out/'telephone.png')
    g.tap('#phoneLibrary'); expect(g.locator('#phoneLibraryPanel')).to_be_visible()
    g.fill('#librarySearch', 'Diagramme potentiel-pH du fer'); g.screenshot(path=out/'telephone-bibliotheque.png')
    g.locator('.library-card button').first.tap()
    expect(g.locator('#phoneLibraryPanel')).to_be_hidden(); expect(g.locator('#drawMode')).to_have_attribute('aria-pressed', 'true')
    assert size()[0] <= 390
    for workshop in ('chemMountMode', 'mountElectrical'):
        g.evaluate("id=>document.getElementById(id).click()", workshop); assert size()[0] <= 390, workshop
    ctx.close(); assert not errors, errors
    print('Téléphone OK · feuille pleine largeur, bibliothèque plein écran', flush=True)

def check_course_double(browser, url):
    ctx, g, errors = open_page(browser, url, viewport={'width':1366,'height':768})
    go(g, 'mountSchemas')
    f = g.frame_locator('#schemasWorkspace iframe')
    f.locator('#cv').click(position={'x':160,'y':140})
    for _ in range(3):
        g.wait_for_timeout(700)
        f.locator('#cv').dblclick(position={'x':160,'y':140})
        expect(f.locator('#prop')).to_have_class(__import__('re').compile('open'))
        expect(f.locator('#prop .f :focus')).to_have_count(1)
    ctx.close(); assert not errors, errors
    print('Schémas de cours OK · le double-clic ouvre les réglages', flush=True)
