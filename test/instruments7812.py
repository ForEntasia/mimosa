"""Contrôle hors ligne des instruments. Renseigner CHROMIUM si nécessaire."""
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
    page.goto(Path('mimosa-v78.11.html').resolve().as_uri())
    click('mountMode');click('mountElectrical')
    click('mountOscilloscope')
    expect(page.locator('.scope-layout svg')).to_be_visible()
    page.locator('#dialogBody [name=view]').select_option('xy')
    expect(page.locator('.scope-layout svg')).to_be_visible()
    assert page.locator('#dialog').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    page.keyboard.press('Escape')
    page.locator('#mountTemplate').select_option(force=True,label='Circuit RLC série')
    click('mountUseTemplate')
    old=export('save')
    page.goto(Path('mimosa-v78.12.html').resolve().as_uri())
    page.locator('#fileInput').set_input_files({'name':'rlc.orbital','mimeType':'application/json','buffer':old})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    if page.locator('#mountMode').get_attribute('aria-pressed')!='true':click('mountMode')
    click('mountElectrical')
    before=read()
    click('mountGenerator')
    field=lambda name:page.locator('#dialogBody [name='+name+']')
    out=page.locator('#gbfResult')
    expect(out).to_contain_text('0,707107 V')
    expect(out).to_contain_text('0,01 W')
    assert page.locator('#dialog').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    field('full').check()
    expect(page.locator('#gbfScreen svg').last).to_contain_text('128000 Hz')
    field('full').uncheck()
    field('mode').select_option('open')
    expect(out).to_contain_text('1,41421 V')
    for shape in ['square','triangle','saw','step','pulse','custom','noise','sweep','sin']:
        field('shape').select_option(shape)
        expect(page.locator('#gbfScreen svg')).to_have_count(2)
    field('mode').select_option('drawing')
    expect(out).to_contain_text('WATTMÈTRE')
    field('part0').fill('0')
    expect(page.locator('#gbfScreen svg')).to_have_count(0)
    field('part0').fill('1000')
    expect(page.locator('#gbfScreen svg')).to_have_count(2)
    page.keyboard.press('Escape')
    assert before==read()
    assert not errors,errors
    print(width,'OK',flush=True)
    page.close()

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in [1366,390]:check(browser,width)
    browser.close()
