"""Contrôle hors ligne des ALI. Renseigner CHROMIUM si nécessaire."""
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
    page.goto(Path('mimosa-v78.15.html').resolve().as_uri())
    click('mountMode');click('mountElectrical')
    page.locator('#mountTemplate').select_option(force=True,label='ALI · inverseur avec rails ±15 V')
    click('mountUseTemplate')
    old=export('save')
    page.goto(Path('mimosa-v78.16.html').resolve().as_uri())
    page.locator('#fileInput').set_input_files({'name':'rc.orbital','mimeType':'application/json','buffer':old})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    if page.locator('#mountMode').get_attribute('aria-pressed')!='true':click('mountMode')
    click('mountElectrical')
    before=read()
    click('mountAmpNetwork')
    out=page.locator('#ampStates')
    field=lambda name:page.locator('#dialogBody [name='+name+']')
    expect(out).to_contain_text('retour continu négatif')
    expect(out).to_contain_text('-4,699')
    assert page.locator('#dialog').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    field('part0').fill('5')
    click('ampDc')
    expect(out).to_contain_text('-15 V (bas)')
    field('part3').fill('12')
    field('part4').fill('-12')
    click('ampRun')
    expect(out).to_contain_text('-12 V (bas)')
    expect(page.locator('#ampGraph svg')).to_have_count(1)
    field('gain').fill('-1')
    click('ampDc')
    expect(out).to_contain_text('Vérifier')
    expect(page.locator('#ampGraph svg')).to_have_count(0)
    page.keyboard.press('Escape')
    assert before==read()
    assert not errors,errors
    print(width,'OK',flush=True)
    page.close()

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in [1366,390]:check(browser,width)
    browser.close()
