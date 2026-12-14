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


with sync_playwright() as api:
    for engine in os.getenv('BROWSERS', 'chromium firefox').split():
        browser = getattr(api, engine).launch(executable_path=os.getenv(engine.upper()))
        print(engine, browser.version)
        for scenario in [failures, interrupted] + ([] if BASELINE else [recovery, histories]):
            page = browser.new_page(offline=True, viewport={'width':1366,'height':768})
            page.set_default_timeout(5000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            scenario(page)
            assert not errors, errors
            page.close()
        browser.close()
