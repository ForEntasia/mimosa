"""CHROMIUM=/usr/bin/chromium python3 -B test/instruments65.py"""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect


def check(page, width):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(4000)
    page.goto(Path('mimosa-v65.html').resolve().as_uri())
    assert page.title() == 'mimosa v65'

    def open_form():
        page.keyboard.press('Control+k')
        search = page.locator('#commandSearch')
        search.fill('Analyses instrumentales')
        search.press('Enter')

    def fill(**values):
        for name, value in values.items():
            page.locator(f'#dialogBody [name="{name}"]').fill(value)

    def action(label):
        page.get_by_role('button', name=label, exact=True).click()

    open_form()
    result = page.locator('#instrumentResult')
    method = page.locator('#dialogBody [name=method]')
    fill(sample='Étalon A', date='2026-12-15', deposit='0', front='60', center='24', note='Tache 1')
    action('Calculer')
    expect(result).to_contain_text('Rf = 0,4')
    spot = result.locator('ellipse')
    assert abs(float(spot.get_attribute('cx')) - 152.4) < 1e-6
    fill(front='0')
    action('Calculer')
    expect(page.locator('.form-error')).to_contain_text('indéfini')
    fill(front='60')
    method.select_option('chrom')
    raw = '0;1\n1;5\n2;4\n3;5\n4;1'
    fill(raw=raw, to='4', standards='0;0\n1;5', note='Double pic', **{'from':'0'})
    action('Calculer')
    for text in ['Aire signée = 11', 'Pics non séparés', 'Extrapolation', '2,2 mg/L']:
        expect(result).to_contain_text(text)
    page.locator('[name=background]').select_option('zero')
    action('Calculer')
    expect(result).to_contain_text('Aire signée = 15')
    action('Annuler le calcul')
    expect(result).to_contain_text('Aire signée = 11')
    action('Rétablir le calcul')
    expect(result).to_contain_text('Aire signée = 15')
    with page.expect_download() as downloaded:
        action('Enregistrer la fiche')
    path = downloaded.value.path()
    record = json.loads(path.read_text())['record']
    assert record['raw'] == raw and record['date'] == '2026-12-15'
    page.reload()
    open_form()
    page.locator('#instrumentFile').set_input_files(path)
    expect(result).to_contain_text('Aire signée = 15')
    expect(result).to_contain_text('Double pic')
    expect(page.locator('[name=raw]')).to_have_value(raw)
    method.select_option('mass')
    fill(pattern='35;75\n37;25', note='Paire')
    action('Calculer')
    expect(result).to_contain_text('33,333')
    assert page.locator('#dialogBody').evaluate('b=>b.scrollWidth<=b.clientWidth+1')
    page.keyboard.press('Escape')
    page.keyboard.press('Control+k')
    page.locator('#commandSearch').fill('Importer un spectre expérimental')
    page.locator('#commandSearch').press('Enter')
    fill(points='##XUNITS=PPM\n##YUNITS=INTENSITY\n##DELTAX=-1\n##XYDATA=(X++(Y..Y))\n6 0 3 0 ? 8 1 0\n##END=')
    page.locator('#confirm').click()
    expect(page.locator('#dialogBody polyline')).to_have_count(2)
    expect(page.locator('#dialogBody circle')).to_have_count(1)
    expect(page.locator('#dialogBody')).to_contain_text('Intégration indisponible')
    assert not errors, errors
    print(width, 'OK', flush=True)


with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width, height in [(1366, 768), (390, 700)]:
        page = browser.new_page(offline=True, viewport={'width': width, 'height': height})
        check(page, width)
        page.close()
    browser.close()
