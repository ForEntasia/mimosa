"""Contrôle hors ligne des annotations. Renseigner CHROMIUM si nécessaire."""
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
    page.goto(Path('mimosa-v78.2.html').resolve().as_uri())
    click('mountMode');click('mountElectrical')
    page.locator('#mountTemplate').select_option(force=True,label='Circuit RLC série')
    click('mountUseTemplate')
    old=export('save')
    page.goto(Path('mimosa-v78.3.html').resolve().as_uri())
    assert page.title()=='mimosa v78.3',errors
    page.locator('#fileInput').set_input_files({'name':'rc.orbital','mimeType':'application/json','buffer':old})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    if page.locator('#mountMode').get_attribute('aria-pressed')!='true':click('mountMode')
    click('mountElectrical')
    original=read()
    field=lambda name:page.locator('#dialogBody [name='+name+']')
    wire=original['links'][0]['id']
    click('mountAnnotations')
    for key in ['netColors','potentials','loops']:field(key).check()
    field('wire').select_option(wire)
    field('dir').select_option('-1')
    field('caption').fill('i < 2')
    field('wire').select_option(original['links'][1]['id'])
    field('dir').select_option('1')
    field('wire').select_option(wire)
    assert field('caption').input_value()=='i < 2'
    expect(page.locator('#markPreview [data-electric-mark="loop"]')).to_have_count(1)
    assert page.locator('#dialog').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    click('confirm')
    changed=read()
    assert changed['links'][1]['mark']['dir']==1
    assert changed['links'][0]['mark']==dict(dir=-1,position=50,text='i < 2')
    click('undo');assert read()==original
    click('redo');assert read()==changed
    click('mountAnnotations');field('wire').select_option(wire)
    field('caption').fill('Annulé');page.keyboard.press('Escape')
    assert read()==changed
    r=next(n for n in changed['nodes'] if n['key']=='resistor')
    ports=page.locator(f'#mountScene [data-mount-node="{r["id"]}"][data-mount-port]')
    a,b=[ports.nth(i).bounding_box() for i in [0,1]]
    page.mouse.click((a["x"]+b["x"]+a["width"])/2,(a["y"]+b["y"]+a["height"])/2)
    click('mountSense');field('u').select_option('-1')
    expect(page.locator('#senseRule')).to_contain_text('générateur')
    click('confirm')
    click('mountSolveCircuit')
    field('regime').select_option('dc');click('confirm')
    expect(page.locator('.symbolic-result')).to_contain_text('P reçue =')
    page.keyboard.press('Escape')
    click('mountWiring')
    field('wiring').select_option('move');field('dy').fill('24');click('confirm')
    after=read()
    assert next(n for n in after['nodes'] if n['id']==r['id'])['y']==r['y']+24
    assert after['links'][0]['mark']==changed['links'][0]['mark']
    page.reload()
    if page.locator('#mountMode').get_attribute('aria-pressed')!='true':click('mountMode')
    click('mountElectrical')
    assert read()==after
    svg=export('mountExport').decode()
    assert 'i &lt; 2' in svg and 'data-wire-arrow' in svg and 'V(N' in svg and 'M1' in svg
    assert '#126491' in svg and 'NaN' not in svg
    page.locator('#mountAppearance').select_option('print',force=True)
    svg=export('mountExport').decode()
    assert '#126491' not in svg and 'M1' in svg
    tikz=export('mountTikz').decode()
    assert 'M1' in tikz and 'V(N' in tikz
    assert not errors,errors
    print(width,'OK',flush=True)
    page.close()

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in [1366,390]:check(browser,width)
    browser.close()
