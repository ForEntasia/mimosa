"""Contrôle hors ligne du pont de Graetz. Renseigner CHROMIUM si nécessaire."""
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
    page.goto(Path('mimosa-v78.16.html').resolve().as_uri())
    click('mountMode');click('mountElectrical')
    page.locator('#mountTemplate').select_option(force=True,label='Pont de Graetz à quatre diodes')
    click('mountUseTemplate')
    old=export('save')
    page.goto(Path('mimosa-v78.17.html').resolve().as_uri())
    page.locator('#fileInput').set_input_files({'name':'rc.orbital','mimeType':'application/json','buffer':old})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    if page.locator('#mountMode').get_attribute('aria-pressed')!='true':click('mountMode')
    click('mountElectrical')
    before=read()
    click('mountNonlinear')
    out=page.locator('#nlResult')
    field=lambda name:page.locator('#dialogBody [name='+name+']')
    expect(out).to_contain_text('Charge du pont')
    expect(out).to_contain_text('Pente à ±1 mV')
    plots=page.locator('#nlPlots > svg')
    expect(plots).to_have_count(2)
    assert page.locator('#dialog').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    page.locator('#dialogBody summary').click()
    field('iterations').fill('1')
    expect(plots).to_have_count(0)
    click('nlCalculate')
    expect(out).to_contain_text('Non-convergence')
    field('iterations').fill('80')
    field('probe').select_option(index=2)
    field('bias').fill('-6')
    click('nlCalculate')
    expect(out).to_contain_text('4,578')
    expect(plots).to_have_count(2)
    page.keyboard.press('Escape')
    assert before==read()
    assert not errors,errors
    print(width,'OK',flush=True)
    page.close()

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in [1366,390]:check(browser,width)
    browser.close()
