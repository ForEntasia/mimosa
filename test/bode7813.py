"""Contrôle hors ligne de Bode. Renseigner CHROMIUM si nécessaire."""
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
    page.goto(Path('mimosa-v78.12.html').resolve().as_uri())
    click('mountMode');click('mountElectrical')
    page.locator('#mountTemplate').select_option(force=True,label='Filtre RC passe-bas, sortie sur C')
    click('mountUseTemplate')
    old=export('save')
    page.goto(Path('mimosa-v78.13.html').resolve().as_uri())
    page.locator('#fileInput').set_input_files({'name':'rc.orbital','mimeType':'application/json','buffer':old})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    if page.locator('#mountMode').get_attribute('aria-pressed')!='true':click('mountMode')
    click('mountElectrical')
    before=read()
    click('mountBode')
    summary=page.locator('#bodeSummary')
    expect(summary).to_contain_text('passe-bas')
    expect(summary).to_contain_text('159,15 Hz')
    page.locator('#dialogBody [name=factors]').check()
    click('confirm')
    expect(page.locator('.bode-factor')).to_have_count(2)
    click('bodeKeep')
    page.locator('#dialogBody [name=p2]').fill('2 kΩ')
    click('confirm')
    expect(summary).to_contain_text('79,577 Hz')
    expect(page.locator('#bodePlots .bode-reference')).to_have_count(2)
    assert page.locator('#dialog').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    import csv,xml.etree.ElementTree as ET
    rows=list(csv.reader(export('bodeCsv').decode().splitlines()))
    assert len(rows)==802 and len(rows[0])==6
    assert float(rows[401][1])<float(rows[401][4])
    svg=export('bodeSvg')
    assert b'bode-reference' in svg and b'NaN' not in svg
    assert len(ET.fromstring(svg).findall('{http://www.w3.org/2000/svg}svg'))==3
    page.locator('#dialogBody [name=unit]').select_option('rad')
    page.locator('#dialogBody [name=phase]').select_option('wrapped')
    click('confirm')
    expect(summary).to_contain_text('500 rad/s')
    click('bodeClear')
    expect(page.locator('#bodePlots .bode-reference')).to_have_count(0)
    page.keyboard.press('Escape')
    assert before==read()
    assert not errors,errors
    print(width,'OK',flush=True)
    page.close()

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in [1366,390]:check(browser,width)
    browser.close()
