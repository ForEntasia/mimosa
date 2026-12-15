"""Run from the root with CHROMIUM set to the browser executable if needed."""
import json
import os
from pathlib import Path
import csv, io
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

    def explore(label):
        expect(page.locator('#dialog')).not_to_be_visible()
        page.locator('#palette').focus()
        page.keyboard.press('Control+k')
        search = page.locator('#commandSearch')
        search.fill(label)
        search.press('Enter')
        expect(page.locator('#solutionActions')).to_be_visible()

    page.goto(Path('mimosa-v66.html').resolve().as_uri())
    molecule('C=C')
    previous = save()
    page.goto(target)
    assert page.title() == 'mimosa v67'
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

    def field(name):
        return page.locator(f'#dialogBody [name="{name}"]')

    def export(label):
        with page.expect_download() as downloaded:
            action(label)
        return list(csv.reader(io.StringIO(downloaded.value.path().read_text()), delimiter=';'))

    result = page.locator('#solutionResult')
    explore('Courbe de titrage')
    field('measures').fill('10;6,97')
    action('Calculer')
    expect(result).to_contain_text('pH calculé7')
    expect(result.locator('svg circle')).to_have_count(2)
    assert page.locator('#dialogBody').evaluate('b=>b.scrollWidth<=b.clientWidth+1')
    assert result.locator('.chemistry-plot').evaluate('b=>b.scrollWidth<=b.clientWidth+1')
    expect(result.locator('circle[fill="none"]')).to_have_count(1)
    calc = export('Exporter les calculs')
    assert all(r[0].startswith('Calcul') for r in calc[1:])
    assert [r[2] for r in calc[1:] if float(r[1])==10] == ['7']
    measured = export('Exporter les mesures')
    assert measured[1:] == [['Mesure saisie','10','6.97']]
    field('marker').fill('0')
    action('Calculer')
    expect(result).to_contain_text('pH calculé1')
    action('Annuler le calcul')
    expect(field('marker')).to_have_value('10')
    action('Rétablir le calcul')
    expect(field('marker')).to_have_value('0')
    field('va').fill('-1')
    action('Calculer')
    expect(page.locator('.form-error')).to_contain_text('positif')
    expect(result.locator('svg')).to_have_count(0)
    field('va').fill('10')
    field('model').select_option('weak')
    field('marker').fill('10')
    action('Calculer')
    expect(result).to_contain_text('pH calculé8')
    page.keyboard.press('Escape')
    explore('Distribution acide–base')
    field('pka').fill('4,76')
    field('marker').fill('4,76')
    action('Calculer')
    rows = export('Exporter les calculs')
    assert [r[2:] for r in rows[1:] if r[1]=='4.76'] == [['50','50']]
    page.keyboard.press('Escape')
    explore('Potentiel de Nernst')
    field('inputKind').select_option('ratio')
    field('marker').fill('0')
    action('Calculer')
    expect(page.locator('.form-error')).to_contain_text('Quotient Q')
    field('marker').fill('1')
    action('Calculer')
    expect(result).to_contain_text('0,77')
    page.keyboard.press('Escape')
    assert json.loads(save()) == original
    page.reload()
    assert json.loads(save()) == original
    explore('Courbe de titrage')
    expect(field('measures')).to_have_value('')
    action('Calculer')
    expect(result).to_contain_text('pH calculé7')
    assert not errors, errors
    print(width, target, 'OK', flush=True)

with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width, height in [(1366,768),(390,700)]:
        page = browser.new_page(offline=True, viewport={'width':width,'height':height})
        check(page, width, Path('mimosa-v67.html').resolve().as_uri())
        page.close()
    if os.getenv('MODULE_URL'):
        page = browser.new_page(viewport={'width':1366,'height':768})
        check(page, 1366, os.environ['MODULE_URL'])
    browser.close()
