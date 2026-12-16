"""Contrôle hors ligne de Fourier. Renseigner CHROMIUM si nécessaire."""
from pathlib import Path
import json, os
from playwright.sync_api import sync_playwright,expect

def check(browser,width):
    page=browser.new_page(offline=True,viewport={'width':width,'height':768})
    page.set_default_timeout(5000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    def click(key):
        page.locator('#'+key).evaluate('b=>b.click()')
    def export(key):
        with page.expect_download() as e:click(key)
        return e.value.path().read_bytes()
    def read():
        return next(i['mount'] for i in json.loads(export('save'))['items'] if i.get('style')=='physics')
    page.goto(Path('mimosa-v78.13.html').resolve().as_uri())
    click('mountMode');click('mountElectrical')
    page.locator('#mountTemplate').select_option(force=True,label='Filtre RC passe-bas, sortie sur C')
    click('mountUseTemplate')
    old=export('save')
    page.goto(Path('mimosa-v78.14.html').resolve().as_uri())
    page.locator('#fileInput').set_input_files({'name':'rc.orbital','mimeType':'application/json','buffer':old})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    if page.locator('#mountMode').get_attribute('aria-pressed')!='true':click('mountMode')
    click('mountElectrical')
    before=read()
    click('mountFourier')
    field=lambda name:page.locator('#dialogBody [name='+name+']')
    out=page.locator('#fftReadings')
    expect(out).to_contain_text('1,27324')
    expect(page.locator('#fftPlots svg')).to_have_count(2)
    assert page.locator('#dialog').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    field('rank').fill('3')
    expect(page.locator('#fftRank')).to_have_text('3')
    field('omit').fill('3')
    expect(out).not_to_contain_text('0,424413')
    field('omit').fill('')
    expect(out).to_contain_text('0,424413')
    for mode in ['phase','power','amplitude']:field('mode').select_option(mode)
    for window in ['hann','hamming','blackman']:field('window').select_option(window)
    click('aliasDemo')
    expect(page.locator('#fftStatus')).to_contain_text('7000 Hz → 1000 Hz')
    import csv
    rows=list(csv.reader(export('fftCsv').decode().splitlines()))
    assert len(rows)==130 and float(rows[33][1])==1000
    assert abs(float(rows[33][5])-90)<1e-8
    field('first').fill('100');field('last').fill('80')
    expect(page.locator('#fftCsv')).to_be_disabled()
    click('squareDemo')
    expect(page.locator('#fftCsv')).to_be_enabled()
    page.keyboard.press('Escape')
    click('mountGenerator');click('gbfFourier')
    expect(page.locator('#fftStatus')).to_contain_text('Capture V2')
    expect(out).to_contain_text('1000 Hz')
    expect(out).to_contain_text('Temps     0,5')
    page.keyboard.press('Escape')
    assert read()==before
    assert not errors,errors
    print(width,'OK',flush=True)
    page.close()

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in [1366,390]:check(browser,width)
    browser.close()
