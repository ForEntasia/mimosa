"""Essais de livraison de l’interface : ceux que les autres fichiers ne couvrent pas déjà."""
import io, json, re, zipfile
from playwright.sync_api import expect
from support import isolated_context
from object_bar import saved

SPOT = "([k,n])=>{const r=document.querySelectorAll('#scene [data-kind='+k+']')[n].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"

def open_page(browser, url, structure=False, **options):
    if structure:
        ctx = browser.new_context(service_workers='block', viewport={'width':1440,'height':900}, accept_downloads=True, **options)
    else:
        ctx = isolated_context(browser, ecran=True, viewport={'width':1440,'height':900}, accept_downloads=True, **options)
    g = ctx.new_page(); g.errors = []
    g.on('pageerror', lambda e: g.errors.append(str(e)))
    g.on('request', lambda r: g.errors.append(r.url) if r.url.startswith(('http:','https:')) else None)
    g.goto(url)
    return ctx, g

def go(g, name): g.click('#atelierPick'); g.click('#'+name)
def page(g):
    project = saved(g)
    return next(p for p in project['pages'] if p['id'] == project['active'])
def menu(g, *names):
    for i, name in enumerate(names):
        g.locator('#menus > div > button' if not i else '#menus .menu-panel button', has_text=re.compile('^'+re.escape(name))).first.click()
def finish(ctx, g):
    assert not g.errors, g.errors
    ctx.close()

def refused_storage(browser, url):
    ctx, g = open_page(browser, url, structure=True)
    ctx.add_init_script("Object.defineProperty(Storage.prototype,'setItem',{value(){throw new DOMException('plein','QuotaExceededError')}})")
    g.reload()
    expect(g.locator('.tool-rail')).to_be_visible()
    g.click('#stage', position={'x':120,'y':120})
    expect(g.locator('#storageWarning')).to_be_visible(); expect(g.locator('#rescueSave')).to_be_visible()
    with g.expect_download() as d: g.click('#rescueSave')
    assert d.value.suggested_filename.endswith('.orbproj')
    ctx.close()

def phenolate(browser, url):
    ctx, g = open_page(browser, url, structure=True)
    g.click('#addPage')
    g.get_by_role('button', name='Benzène', exact=True).click(); box = g.locator('#stage').bounding_box()
    g.mouse.click(box['x']+400, box['y']+300)
    expect(g.locator('#counts')).to_contain_text('6 atomes')
    g.click('#atomPalette [data-element=O]'); g.click('#tools [data-tool=bond]')
    x, y = g.evaluate(SPOT, ['atom', 0]); cx, cy = box['x']+400, box['y']+300
    g.mouse.move(x, y); g.mouse.down(); g.mouse.move(x+(x-cx)*.5, y+(y-cy)*.5, steps=4); g.mouse.move(x+(x-cx)*1.05, y+(y-cy)*1.05, steps=4); g.mouse.up()
    expect(g.locator('#counts')).to_contain_text('7 atomes')
    drawn = page(g)['document']; oxygen = next(i for i, a in enumerate(drawn['atoms']) if a['el'] == 'O')
    g.click('#tools [data-tool=charge]')
    g.mouse.click(*g.evaluate(SPOT, ['atom', oxygen]), button='left')
    charge = page(g)['document']['atoms'][oxygen]['charge']; assert charge, 'charge absente'
    if charge > 0:
        g.click('#undo'); g.click('#tools [data-tool=charge]')
        g.locator('#options button').nth(1).click(); g.mouse.click(*g.evaluate(SPOT, ['atom', oxygen]))
    ion = page(g)['document']; assert ion['atoms'][oxygen]['charge'] == -1, ion['atoms'][oxygen]
    g.click('#tools [data-tool=select]')
    for button, title in (('#allResonance', 'Formes mésomères'), ('#simpleResonance', 'Mésomérie simplifiée')):
        g.click(button); expect(g.locator('#dialogTitle')).to_contain_text(title); g.keyboard.press('Escape')
    after = page(g)['document']
    assert [(a['el'], a['charge'], round(a['x']), round(a['y'])) for a in after['atoms']] == [(a['el'], a['charge'], round(a['x']), round(a['y'])) for a in ion['atoms']]
    finish(ctx, g)

def searches(browser, url):
    ctx, g = open_page(browser, url)
    g.click('#libraryToggle')
    for query, words in (('APTS', 'toluènesulfonique'), ('Et2O', 'éther'), ('AOP', 'amplificateur|ALI'), ('self', 'bobine'), ('Buchner', 'büchner')):
        g.click('.library-types >> text="Tout"'); g.select_option('#librarySubject', ''); g.fill('#librarySearch', query); g.wait_for_timeout(200)
        found = g.locator('.library-card').all_inner_texts()[:12]
        assert any(re.search(words, text, re.I) for text in found), (query, found)
    assert g.input_value('#librarySearch') == 'Buchner'
    finish(ctx, g)

def circuit(browser, url):
    ctx, g = open_page(browser, url)
    go(g, 'mountElectrical'); menu(g, 'Calculer')
    expect(g.locator('.menu-note')).to_contain_text('pas encore de circuit'); g.keyboard.press('Escape')
    g.click('#libraryToggle'); g.click('.library-types >> text="Modèles"'); g.fill('#librarySearch', 'Diviseur de tension'); g.locator('.library-card button').first.click()
    if g.locator('.library-choice button').count(): g.locator('.library-choice button', has_text='Montage').first.click()
    g.click('#mountUseTemplate'); before = page(g)['document']['items'][-1]['mount']
    menu(g, 'Calculer', 'Calculer U et I'); expect(g.locator('#dialog')).to_be_visible(); g.keyboard.press('Escape')
    for name in ('Bode et échelon', 'Fourier et échantillonnage'):
        menu(g, 'Calculer', 'Fréquence et signaux', name); expect(g.locator('#dialog')).to_be_visible(); g.keyboard.press('Escape')
    for name in ('Oscilloscope virtuel', 'Générateur'):
        menu(g, 'Calculer', 'Instruments', name); expect(g.locator('#dialog')).to_be_visible(); g.keyboard.press('Escape')
    now = page(g)['document']['items'][-1]['mount']
    assert now['nodes'] == before['nodes'] and now['links'] == before['links'], 'une étude a modifié le circuit'
    finish(ctx, g)

def other_workshops(browser, url):
    ctx, g = open_page(browser, url)
    for name, button in (('Thermodynamique', 'mountThermal'), ('Fluides', 'mountFluids'), ('Ondes et acoustique', 'mountWaves'), ('Électromagnétisme', 'mountMagnetism'), ('Capteurs et mesures', 'mountMeasurements')):
        go(g, button); expect(g.locator('#atelierPick')).to_contain_text(name)
        if g.locator('#screenSide').is_hidden(): g.click('#libraryToggle')
        g.click('.library-types >> text="Symboles"')
        first = g.locator('#mountSymbols details[open] [data-mount-choice]').first; label = first.inner_text(); first.click()
        g.click('#mountStage', position={'x':380,'y':260}); mount = page(g)['document']['items'][-1]['mount']
        assert len(mount['nodes']) == 1, (name, label)
        g.click('.library-types >> text="Modèles"'); assert g.locator('.library-card').count() > 0, name
        g.click('#undo'); g.click('#addPage')
    finish(ctx, g)

def pendulum(browser, url):
    ctx, g = open_page(browser, url)
    go(g, 'mountMechanics'); g.click('#libraryToggle'); g.click('.library-types >> text="Symboles"')
    g.locator('#librarySymbols #mountFamily').select_option('all'); g.fill('#librarySearch', 'pendule')
    g.locator('[data-mount-choice]').first.click(); g.click('#mountStage', position={'x':400,'y':250}); g.click('#libraryToggle')
    menu(g, 'Modifier', 'Objet', 'Angle du pendule'); expect(g.locator('#dialog')).to_be_visible(); g.keyboard.press('Escape')
    g.keyboard.press('Control+a'); g.keyboard.press('Control+d'); nodes = page(g)['document']['items'][-1]['mount']['nodes']
    assert len(nodes) == 2 and len({n['id'] for n in nodes}) == 2, nodes
    with g.expect_download() as d: menu(g, 'Fichier', 'Exporter en TikZ')
    text = open(d.value.path(), encoding='utf8').read(); assert 'tikzpicture' in text
    finish(ctx, g)

def pages_and_exports(browser, url):
    ctx, g = open_page(browser, url, structure=True)
    g.keyboard.press('v'); g.mouse.dblclick(*g.evaluate(SPOT, ['atom', 0]))
    def export(kind, selected=False):
        g.click('#export'); g.select_option('#format', kind)
        if selected: g.check('#dialogBody [name=selected]')
        with g.expect_download() as d: g.click('#confirm')
        return open(d.value.path(), 'rb').read()
    picture = export('svg', True).decode()
    assert '<svg' in picture and not re.search('data-(rotation-handle|draw-handle|kind="handle)|paperGrid', picture)
    assert 'content.xml' in zipfile.ZipFile(io.BytesIO(export('odg'))).namelist()
    project = json.loads(export('orbproj')); assert len(project['pages']) == 1
    g.click('#addPage'); g.click('#export'); g.select_option('#format', 'svg'); g.click('#confirm')
    expect(g.locator('#dialog')).to_contain_text('Le document est vide'); g.keyboard.press('Escape')
    for _ in range(38): g.locator('#addPage').evaluate('e=>e.click()')
    expect(g.locator('#pageTabs button')).to_have_count(40); expect(g.locator('#addPage')).to_be_disabled()
    expect(g.locator('#addPage')).to_have_attribute('title', re.compile('40 pages'))
    finish(ctx, g)

def sizes(browser, url):
    for width, height in ((1280,720),(1366,768),(1920,1080),(1093,614),(911,512),(701,700),(700,700),(699,700)):
        for full in (False, True):
            ctx = isolated_context(browser, ecran=not full, viewport={'width':width,'height':height}); g = ctx.new_page(); g.goto(url)
            if full: g.evaluate("localStorage.setItem('mimosa-ecran','complet')"); g.reload()
            for name in ('structureMode', 'drawMode', 'mountMode'):
                g.locator('#'+name).evaluate('e=>e.click()'); g.wait_for_timeout(80)
                sheet = g.locator('#mountStage' if name == 'mountMode' else '#stage').bounding_box()
                assert g.evaluate('document.documentElement.scrollWidth') <= width, (width, name)
                assert sheet and sheet['width'] >= min(300, width*.4) and sheet['height'] >= min(240, height*.4), (width, height, full, name, sheet)
                if (width, height) == (1366,768) and name != 'mountMode': assert sheet['width'] >= 800 and sheet['height'] >= 500, (full, name, sheet)
            assert g.evaluate("document.body.classList.contains('bureau')") == (width >= 700), width
            ctx.close()

def large_text(browser, url):
    ctx, g = open_page(browser, url)
    for scale in ('large', 'larger'):
        g.evaluate("s=>document.documentElement.dataset.textScale=s", scale); g.wait_for_timeout(120)
        for selector in ('#menus > div:last-child > button', '#atelierPick', '#libraryToggle', '#save', '#zoomLevel', '[data-id=settings]'):
            box = g.locator(selector).bounding_box(); assert box and box['x'] >= 0 and box['x']+box['width'] <= 1440 and box['y']+box['height'] <= 900, (scale, selector, box)
    menu(g, 'Insérer'); g.keyboard.press('ArrowDown'); g.keyboard.press('Escape')
    expect(g.locator('#menus > div > button', has_text='Insérer')).to_be_focused()
    finish(ctx, g)

def nothing_over_menus(browser, url):
    covered = """sel=>[...document.querySelectorAll(sel)].filter(b=>b.checkVisibility()).flatMap(b=>{const r=b.getBoundingClientRect();
      return [.1,.3,.5,.7,.9].map(f=>document.elementFromPoint(r.left+r.width*f,r.top+r.height/2)).filter(e=>e&&!b.contains(e)).map(e=>b.textContent+' < '+(e.id||e.className))})"""
    for full in (False, True):
        ctx = isolated_context(browser, ecran=not full, viewport={'width':1366,'height':768}); g = ctx.new_page(); g.goto(url)
        go(g, 'mountElectrical')
        if not full: g.click('#libraryToggle')
        g.click('#atelierPick'); assert not g.evaluate(covered, '#ateliers.open button'), g.evaluate(covered, '#ateliers.open button'); g.keyboard.press('Escape')
        for name in ('Insérer', 'Calculer'):
            menu(g, name); assert not g.evaluate(covered, '#menus .menu-panel button'), (name, g.evaluate(covered, '#menus .menu-panel button')); g.keyboard.press('Escape')
        ctx.close()

CHECKS = [refused_storage, phenolate, searches, circuit, other_workshops, pendulum, pages_and_exports, sizes, large_text, nothing_over_menus]

def check_acceptance(browser, url, out=None):
    for check in CHECKS: check(browser, url)
    print('Livraison OK · stockage refusé, phénolate, recherches, circuit, cinq ateliers, pendule, exports, tailles, grand texte', flush=True)

if __name__ == '__main__':
    import sys, traceback
    from pathlib import Path
    from playwright.sync_api import sync_playwright
    failed = 0
    with sync_playwright() as p:
        browser = getattr(p, sys.argv[1]).launch(); url = Path(sys.argv[2]).resolve().as_uri()
        for check in CHECKS:
            if len(sys.argv) > 3 and sys.argv[3] not in check.__name__: continue
            try: check(browser, url); print('ok   ', check.__name__, flush=True)
            except Exception as error:
                failed += 1; line = [f for f in traceback.extract_tb(error.__traceback__) if 'acceptance' in f.filename][-1]
                print('ÉCHEC', check.__name__, line.lineno, str(error)[:300].replace('\n', ' '), flush=True)
        browser.close()
    sys.exit(failed > 0)
