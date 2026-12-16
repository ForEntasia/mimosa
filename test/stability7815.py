"""Contrôle hors ligne de stabilité. Renseigner CHROMIUM si nécessaire."""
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
    page.goto(Path('mimosa-v78.14.html').resolve().as_uri())
    click('mountMode');click('mountElectrical')
    page.locator('#mountTemplate').select_option(force=True,label='Filtre RC passe-bas, sortie sur C')
    click('mountUseTemplate')
    old=export('save')
    page.goto(Path('mimosa-v78.15.html').resolve().as_uri())
    page.locator('#fileInput').set_input_files({'name':'rc.orbital','mimeType':'application/json','buffer':old})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    if page.locator('#mountMode').get_attribute('aria-pressed')!='true':click('mountMode')
    click('mountElectrical')
    before=read()
    click('mountBode')
    click('bodeStability')
    out=page.locator('#stabilityResult')
    field=lambda name:page.locator('#dialogBody [name='+name+']')
    expect(page.locator('#complexPlots svg')).to_have_count(4)
    expect(out).to_contain_text('Pôles fermés (s⁻¹) · -2000')
    expect(out).to_contain_text('Marge de gain · indéfinie')
    field('gainK').fill('2')
    expect(out).to_contain_text('120 °')
    page.keyboard.press('Escape')
    click('mountStability')
    expect(out).to_contain_text('Boucle fermée · stable')
    click('limitDemo')
    expect(out).to_contain_text('Boucle fermée · limite')
    expect(out).to_contain_text('Barkhausen · 1,73205 rad/s')
    assert page.locator('#dialog').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    click('unstableDemo')
    expect(out).to_contain_text('Boucle fermée · instable')
    click('oscDemo')
    expect(out).to_contain_text('Barkhausen · 1 rad/s')
    field('gainK').fill('-1')
    expect(page.locator('#complexPlots svg')).to_have_count(0)
    click('stableDemo')
    expect(page.locator('#complexPlots svg')).to_have_count(4)
    assert 'NaN' not in page.locator('#complexPlots').inner_html()
    page.keyboard.press('Escape')
    assert before==read()
    assert not errors,errors
    print(width,'OK',flush=True)
    page.close()

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in [1366,390]:check(browser,width)
    browser.close()
