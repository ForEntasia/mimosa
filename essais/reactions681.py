"""Run from the root with CHROMIUM set to the browser executable if needed."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect


def check(page, width, target):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(9000)

    def click(selector):
        page.locator(selector).evaluate('b=>b.click()')

    def action(label):
        page.get_by_role('button', name=label, exact=True).click()

    def save():
        with page.expect_download() as result:
            click('#save')
        return result.value.path().read_bytes()

    def molecule(smiles):
        click('#open')
        page.locator('#dialog textarea[name=smiles]').fill(smiles)
        click('#confirm')

    def explore(label):
        expect(page.locator('#dialog')).not_to_be_visible()
        page.locator('#palette').focus()
        page.keyboard.press('Control+k')
        search = page.locator('#commandSearch')
        search.fill(label)
        search.press('Enter')
        expect(page.locator('#dialogBody')).to_be_visible()

    page.goto(Path('mimosa-v68.html').resolve().as_uri())
    molecule('C=C')
    previous = save()
    page.goto(target)
    assert page.title() == 'mimosa v68.1'
    page.locator('#fileInput').set_input_files({
        'name':'source.orbital','mimeType':'application/json','buffer':previous})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    original = json.loads(save())
    for query, mode in [('Lindlar','structure'), ('saponification 317','text')]:
        explore('Banque de réactions')
        page.locator('#orgSearch').fill('zzzz')
        expect(page.locator('#confirm')).to_be_hidden()
        page.locator('#orgSearch').fill(query)
        page.locator('#orgMode').select_option(mode)
        if mode == 'structure':
            expect(page.locator('#orgDetails svg')).to_be_visible()
        else:
            expect(page.locator('#orgDetails')).to_contain_text('RCOO⁻')
        assert page.locator('#dialog').evaluate('d=>d.scrollWidth<=d.clientWidth+1')
        page.locator('#confirm').click()
        changed = save()
        assert json.loads(changed) != original
        click('#undo')
        assert json.loads(save()) == original
        page.locator('#fileInput').set_input_files({
            'name':'edited.orbital','mimeType':'application/json','buffer':changed})
        expect(page.locator('#statusText')).to_have_text('Import terminé')
        assert json.loads(save()) == json.loads(changed)
        original = json.loads(changed)
    assert not errors, errors
    print(width, target, 'OK', flush=True)

with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width, height in [(1366,768),(390,700)]:
        page = browser.new_page(offline=True, viewport={'width':width,'height':height})
        check(page, width, Path('mimosa-v68.1.html').resolve().as_uri())
        page.close()
    if os.getenv('MODULE_URL'):
        page = browser.new_page(viewport={'width':1366,'height':768})
        check(page, 1366, os.environ['MODULE_URL'])
    browser.close()
