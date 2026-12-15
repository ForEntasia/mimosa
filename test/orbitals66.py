"""Run from the root with CHROMIUM set to the browser executable if needed."""
import json
import os
from pathlib import Path
from xml.etree import ElementTree
from playwright.sync_api import sync_playwright, expect


def check(page, width, target):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(5000)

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

    def explore():
        expect(page.locator('#dialog')).not_to_be_visible()
        page.locator('#palette').focus()
        page.keyboard.press('Control+k')
        search = page.locator('#commandSearch')
        search.fill('Orbitales atomiques et moléculaires')
        search.press('Enter')
        expect(page.locator('#orbitalPanel')).to_be_visible()

    page.goto(Path('mimosa-v65.html').resolve().as_uri())
    molecule('C=C')
    previous = save()
    page.goto(target)
    assert page.title() == 'mimosa v66'
    page.locator('#fileInput').set_input_files({
        'name':'source.orbital','mimeType':'application/json','buffer':previous})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    original = json.loads(save())
    molecule('CC')
    click('#undo')
    assert json.loads(save()) == original
    click('#redo')
    assert json.loads(save()) != original
    click('#undo')
    explore()
    summary = page.locator('#orbSummary')
    expect(summary).to_contain_text('π liante')
    expect(summary).to_contain_text('E = -1 · 2 e⁻')
    panel = page.locator('#orbFigures svg').first
    expect(panel.locator('ellipse')).to_have_count(4)
    table = page.locator('#orbDetails table')
    expect(table).to_contain_text('0,5')
    signs = panel.text_content()
    energy = summary.text_content()
    action('Inverser la phase')
    assert signs != panel.text_content() and energy == summary.text_content()
    page.locator('#orbitalPanel [name=view]').select_option('density')
    density = panel.inner_html()
    action('Inverser la phase')
    assert panel.inner_html() == density
    level = page.locator('#orbitalPanel [name=level]')
    level.select_option('1')
    expect(summary).to_contain_text('antiliante')
    expect(summary).to_contain_text('E = 1 · 0 e⁻')
    page.locator('#orbUndo').click()
    expect(summary).to_contain_text('π liante')
    page.locator('#orbRedo').click()
    expect(summary).to_contain_text('antiliante')
    expect(panel.locator('line[stroke-dasharray="5 4"]')).to_have_count(2)
    page.locator('[name=nodes]').uncheck()
    expect(panel.locator('line[stroke-dasharray="5 4"]')).to_have_count(0)
    for label in ['Exporter les lobes en SVG', 'Exporter les niveaux en SVG']:
        with page.expect_download() as result:
            action(label)
        root = ElementTree.parse(result.value.path()).getroot()
        assert root.tag.endswith('}svg')
        assert 'antiliante' in root.find('{http://www.w3.org/2000/svg}desc').text
    assert page.locator('#dialogBody').evaluate('b=>b.scrollWidth<=b.clientWidth+1')
    beta = page.locator('#orbitalPanel [name=beta]')
    beta.fill('1')
    beta.press('Tab')
    expect(summary).to_contain_text('Hors modèle')
    beta.fill('-2')
    beta.press('Tab')
    expect(summary).to_contain_text('E = 2')
    mode = page.locator('#orbitalPanel [name=mode]')
    for key, count in [('s',1),('p',2),('d',4)]:
        mode.select_option(key)
        expect(panel.locator('ellipse')).to_have_count(count)
    page.keyboard.press('Escape')
    assert json.loads(save()) == original
    page.reload()
    assert json.loads(save()) == original
    explore()
    expect(summary).to_contain_text('π liante')
    page.keyboard.press('Escape')
    molecule('c1ccccc1')
    explore()
    expect(summary).to_contain_text('dégénéré × 2')
    page.keyboard.press('Escape')
    molecule('C=C=C')
    explore()
    expect(summary).to_contain_text('Hors modèle')
    assert not errors, errors
    print(width, target, 'OK', flush=True)


with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width, height in [(1366,768),(390,700)]:
        page = browser.new_page(offline=True, viewport={'width':width,'height':height})
        check(page, width, Path('mimosa-v66.html').resolve().as_uri())
        page.close()
    if os.getenv('MODULE_URL'):
        page = browser.new_page(viewport={'width':1366,'height':768})
        check(page, 1366, os.environ['MODULE_URL'])
    browser.close()
