"""Contrôle hors ligne des styles électriques. Renseigner CHROMIUM si nécessaire."""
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
    page.goto(Path('mimosa-v78.html').resolve().as_uri())
    click('mountMode');click('mountElectrical')
    page.locator('#mountTemplate').select_option(force=True,label='Filtre RC passe-bas, sortie sur C')
    click('mountUseTemplate')
    old=export('save')
    page.goto(Path('mimosa-v78.1.html').resolve().as_uri())
    assert page.title()=='mimosa v78.1',errors
    page.locator('#fileInput').set_input_files({'name':'rc.orbital','mimeType':'application/json','buffer':old})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    if page.locator('#mountMode').get_attribute('aria-pressed')!='true':click('mountMode')
    click('mountElectrical')
    original=read()
    r=next(n for n in original['nodes'] if n['key']=='resistor')
    def select():
        page.locator(f'#mountScene [data-mount-node="{r["id"]}"]').first.click(force=True)
        click('mountElectricStyle')
        expect(page.locator('#circuitSample')).to_be_visible()
    select()
    field=lambda name:page.locator('#dialogBody [name='+name+']')
    field('shape').select_option('us')
    field('weight').fill('1.6')
    field('length').fill('108')
    field('side').select_option('bas')
    assert page.locator('#circuitSample path').evaluate_all("paths=>paths.some(p=>p.getAttribute('d').split('L').length===8)")
    assert page.locator('#dialog').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    if os.getenv('CAPTURES'):page.locator('#dialog').screenshot(path=os.environ['CAPTURES']+'/style'+str(width)+'.png')
    click('confirm')
    changed=read()
    resistor=next(n for n in changed['nodes'] if n['key']=='resistor')
    assert resistor['electricStyle']==dict(shape='us',weight=1.6,length=108)
    assert resistor['labelSide']=='bas' and changed['links']==original['links']
    click('undo');assert read()==original
    click('redo');assert read()==changed
    page.reload()
    if page.locator('#mountMode').get_attribute('aria-pressed')!='true':click('mountMode')
    click('mountElectrical')
    assert read()==changed
    page.locator('#mountAppearance').select_option('print',force=True)
    svg=export('mountExport').decode()
    import xml.etree.ElementTree as ET
    assert any(p.get('d','').count('L')==7 for p in ET.fromstring(svg).iter('{http://www.w3.org/2000/svg}path'))
    assert '<svg' in svg and 'NaN' not in svg and 'Infinity' not in svg
    assert 'tikzpicture' in export('mountTikz').decode()
    select();click('circuitReset');click('confirm')
    assert 'electricStyle' not in next(n for n in read()['nodes'] if n['key']=='resistor')
    assert not errors,errors
    print(width,'OK',flush=True)
    page.close()

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in [1366,390]:check(browser,width)
    browser.close()
