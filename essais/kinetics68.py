"""Run from the root with CHROMIUM set to the browser executable if needed."""
import json
import os
from pathlib import Path
import csv, io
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

    page.goto(Path('mimosa-v67.html').resolve().as_uri())
    molecule('C=C')
    previous = save()
    page.goto(target)
    assert page.title() == 'mimosa v68'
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

    click('#moleculeCatalog')
    search = page.get_by_label('Rechercher dans le catalogue')
    for query in ['vanilline','121-33-5','CID 1183']:
        search.fill(query)
        expect(page.locator('.reference-detail h3')).to_have_text('vanillin')
        expect(page.locator('.reference-detail')).to_contain_text('C8H8O3')
    search.fill('sérotonine')
    expect(page.locator('.reference-detail h3')).to_have_text('serotonin')
    action('Insérer au centre')
    assert len(json.loads(save())['atoms']) > len(original['atoms'])
    click('#undo')
    assert json.loads(save()) == original
    result = page.locator('#studyResult')
    explore('Ajustement cinétique')
    field('order').select_option('1')
    action('Calculer')
    expect(result).to_contain_text('0,6931472 s⁻¹')
    expect(result.locator('svg')).to_have_count(2)
    assert page.locator('#dialogBody').evaluate('b=>b.scrollWidth<=b.clientWidth+1')
    rows = export('Exporter les résidus')
    assert 's⁻¹' in rows[0][5] and len(rows)==4
    assert all(abs(float(r[3]))<1e-9 for r in rows[1:])
    assert len(export('Exporter la loi intégrée')) == 202
    field('pairs').fill('0;1\n1;0,5\n2;0,25\n3;0')
    action('Calculer')
    expect(page.locator('.form-error')).to_contain_text('strictement positive')
    field('end').fill('2')
    field('time').select_option('min')
    action('Calculer')
    expect(result).to_contain_text('Hors plage')
    expect(result).to_contain_text('min⁻¹')
    action('Annuler le calcul')
    expect(field('time')).to_have_value('s')
    action('Rétablir le calcul')
    expect(field('time')).to_have_value('min')
    field('end').fill('1')
    action('Calculer')
    expect(page.locator('.form-error')).to_contain_text('trois mesures')
    page.keyboard.press('Escape')
    explore('Isothermes du gaz parfait')
    action('Calculer')
    expect(result.locator('polyline')).to_have_count(3)
    gas = export('Exporter les isothermes')
    assert gas[0][-1]=='p (kPa)' and abs(float(gas[1][-1])-249.43387854)<1e-6
    page.keyboard.press('Escape')
    for name in ['Ajustement d’Arrhenius','Ajustement de Van ’t Hoff']:
        explore(name)
        field('points').fill('280;0,01\n298;0,018\n308;0,036\n318;0,067')
        field('lower').fill('298')
        action('Ajuster')
        expect(page.locator('#experimentalFitResult')).to_contain_text('3 mesures')
        expect(page.locator('#experimentalFitResult svg')).to_have_count(2)
        page.keyboard.press('Escape')
    assert json.loads(save()) == original
    page.reload()
    assert json.loads(save()) == original
    explore('Ajustement cinétique')
    expect(field('time')).to_have_value('s')
    action('Calculer')
    expect(result).to_contain_text('0,6931472 s⁻¹')
    assert not errors, errors
    print(width, target, 'OK', flush=True)

with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width, height in [(1366,768),(390,700)]:
        page = browser.new_page(offline=True, viewport={'width':width,'height':height})
        check(page, width, Path('mimosa-v68.html').resolve().as_uri())
        page.close()
    if os.getenv('MODULE_URL'):
        page = browser.new_page(viewport={'width':1366,'height':768})
        check(page, 1366, os.environ['MODULE_URL'])
    browser.close()
