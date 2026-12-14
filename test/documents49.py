"""Contrôle hors ligne des documents. Ajouter --temoin pour mesurer la v48."""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

KEY = 'mimosa-project-v3'
URL = Path(sys.argv[1]).resolve().as_uri()
BASELINE = '--temoin' in sys.argv


def click(page, selector):
    page.locator(selector).evaluate('b=>b.click()')


def save(page, selector='#save'):
    with page.expect_download() as download:
        click(page, selector)
    return json.loads(download.value.path().read_bytes())


def rename(page, title):
    field = page.locator('#title')
    field.fill(title)
    field.blur()


def stored(page):
    return page.evaluate('key=>localStorage.getItem(key)', KEY)


def failures(page):
    page.goto(URL)
    rename(page, 'Témoin')
    initial = save(page)
    page.locator('#fileInput').set_input_files({
        'name':'cassé.orbproj', 'mimeType':'application/json', 'buffer':b'{"pages":['})
    expect(page.locator('#dialogTitle')).to_have_text('Import impossible')
    page.keyboard.press('Escape')
    assert save(page) == initial
    print('Import tronqué refusé, document conservé')
    page.evaluate("""key=>{
      const write=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
        if(k===key) throw new DOMException('Quota','QuotaExceededError');
        return write.call(this,k,v);
      };
    }""", KEY)
    rename(page, 'En mémoire')
    assert save(page)['title'] == 'En mémoire'
    assert json.loads(stored(page))['pages'][0]['document']['title'] == 'Témoin'
    print('Quota, message affiché', page.locator('#saved').text_content())
    if not BASELINE:
        expect(page.locator('#rescueSave')).to_be_visible()
        assert save(page, '#rescueSave')['title'] == 'En mémoire'


def interrupted(page):
    page.add_init_script("localStorage.setItem('mimosa-project-v3','{')")
    page.goto(URL)
    page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    preserved = stored(page) == '{'
    print('Stockage tronqué conservé après pagehide', preserved)
    assert preserved or BASELINE


def recovery(page):
    page.goto(URL)
    rename(page, 'Secours')
    save(page)
    rename(page, 'État courant')
    save(page)
    click(page, '#pageSettings')
    click(page, '#recoverProject')
    click(page, '#confirm')
    expect(page.locator('#title')).to_have_value('Secours')
    click(page, '#pageSettings')
    click(page, '#previousProject')
    expect(page.locator('#title')).to_have_value('État courant')
    # Simuler un fichier illisible après le dernier enregistrement.
    page.evaluate("key=>localStorage.setItem(key,'{')", KEY)
    page.reload()
    expect(page.locator('#rescueOpen')).to_be_visible()
    click(page, '#rescueOpen')
    click(page, '#confirm')
    assert save(page)['title'] == 'Secours'
    assert stored(page) == '{'
    click(page, '#rescueResume')
    page.keyboard.press('Escape')
    assert stored(page) == '{'
    click(page, '#rescueResume')
    click(page, '#confirm')
    expect(page.locator('#storageWarning')).to_be_hidden()
    page.reload()
    expect(page.locator('#title')).to_have_value('Secours')
    print('Restauration, retour au projet et confirmation explicite réussis')


def histories(page):
    page.goto(URL)
    rename(page, 'Molécule')
    click(page, '#addPage')
    rename(page, 'Circuit')
    click(page, '#pageSettings')
    click(page, '#duplicatePage')
    expect(page.locator('#undo')).to_be_disabled()
    rename(page, 'Copie modifiée')
    click(page, '#undo')
    expect(page.locator('#title')).to_have_value('Circuit · copie')
    click(page, '#pageTabs button:first-child')
    expect(page.locator('#title')).to_have_value('Molécule')
    expect(page.locator('#redo')).to_be_disabled()
    click(page, '#pageTabs button:nth-child(3)')
    click(page, '#redo')
    expect(page.locator('#title')).to_have_value('Copie modifiée')
    click(page, '#undo')
    rename(page, 'Variante')
    expect(page.locator('#redo')).to_be_disabled()
    assert [p['document']['title'] for p in save(page)['pages']] == [
        'Molécule', 'Circuit', 'Variante']
    print('Piles indépendantes, copie et invalidation du rétablissement réussies')


def mixed(page):
    # Le document initial de la v48 est normalisé à sa première relecture.
    legacy = page.context.browser.new_page(offline=True)
    legacy.goto(Path(__file__).resolve().parents[1].joinpath('mimosa-v48.html').as_uri())
    save(legacy)
    legacy.reload()
    click(legacy, '#addPage')
    click(legacy, '#mountMode')
    legacy.locator('#mountTemplateSearch').fill('Filtre RC passe-bas')
    click(legacy, '#mountUseTemplate')
    save(legacy)
    legacy.reload()
    original = save(legacy)
    legacy.close()
    assert len(original['pages']) == 2 and original['pages'][0]['document']['atoms']

    def load(data):
        page.locator('#fileInput').set_input_files({
            'name':'mixte.orbproj', 'mimeType':'application/json',
            'buffer':json.dumps(data, ensure_ascii=False).encode()})
        expect(page.locator('#statusText')).to_have_text('Projet importé')
        assert save(page) == data

    def circuit(project, index):
        items = project['pages'][index]['document']['items']
        return next(i['mount'] for i in items if i.get('style') == 'physics')

    def move(project, index):
        mount = circuit(project, index)
        resistor = next(n for n in mount['nodes'] if n['key'] == 'resistor')
        # Le centre du groupe peut tomber entre la résistance et sa légende.
        symbol = page.locator(f'#mountScene g[data-mount-node="{resistor["id"]}"]')
        symbol.scroll_into_view_if_needed()
        x, y = symbol.evaluate("""g=>{
          const box=g.getBoundingClientRect();
          for(let y=box.top;y<box.bottom;y+=2) for(let x=box.left;x<box.right;x+=2) {
            const hit=document.elementFromPoint(x,y);
            if(hit && g.contains(hit) && !hit.closest('text,[data-mount-port]')) return [x,y];
          }
          throw Error('Aucun trait visible sur la résistance');
        }""")
        page.mouse.click(x,y)
        expect(page.locator('#mountDelete')).to_be_enabled()
        page.locator('#mountStage').press('ArrowRight')
        result = save(page)
        after = circuit(result, index)
        node = next(n for n in after['nodes'] if n['id'] == resistor['id'])
        assert node['x'] == resistor['x'] + 12 and node['y'] == resistor['y']
        assert after['links'] == mount['links'] and mount['links']
        for i, previous in enumerate(project['pages']):
            if i != index:
                assert result['pages'][i] == previous
        return result

    page.goto(URL)
    assert page.title() == 'mimosa v49'
    load(original)
    click(page, '#mountMode')
    move(original, 1)
    click(page, '#undo')
    assert save(page) == original
    click(page, '#pageSettings')
    click(page, '#duplicatePage')
    triple = save(page)
    assert len({p['id'] for p in triple['pages']}) == 3
    assert triple['pages'][:2] == original['pages']
    assert circuit(triple, 1) == circuit(triple, 2)
    moved = move(triple, 2)
    click(page, '#undo')
    assert save(page) == triple
    click(page, '#pageTabs button:nth-child(2)')
    expect(page.locator('#redo')).to_be_enabled()
    click(page, '#pageTabs button:nth-child(3)')
    click(page, '#redo')
    assert save(page) == moved
    page.locator('#fileInput').set_input_files({
        'name':'invalide.orbproj', 'mimeType':'application/json',
        'buffer':json.dumps({**moved, 'pages':[moved['pages'][0]]*2}).encode()})
    expect(page.locator('#dialogTitle')).to_have_text('Import impossible')
    page.keyboard.press('Escape')
    assert save(page) == moved
    click(page, '#undo')
    assert save(page) == triple
    click(page, '#redo')
    page.reload()
    assert save(page) == moved
    expect(page.locator('#undo')).to_be_disabled()
    load(moved)
    click(page, '#mountMode')
    click(page, '#pageTabs button:nth-child(2)')
    second = save(page)
    move(second, 1)
    click(page, '#undo')
    assert save(page) == second
    print('Projet v48, circuit RC, trois pages, rejet sans perte et réouverture réussis')


with sync_playwright() as api:
    for engine in os.getenv('BROWSERS', 'chromium firefox').split():
        browser = getattr(api, engine).launch(executable_path=os.getenv(engine.upper()))
        print(engine, browser.version)
        scenarios = [failures, interrupted] if BASELINE else [mixed, recovery, histories, failures, interrupted]
        for scenario in scenarios:
            page = browser.new_page(offline=True, viewport={'width':int(os.getenv('WIDTH','1366')),'height':768})
            page.set_default_timeout(5000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            scenario(page)
            assert not errors, errors
            page.close()
        browser.close()
