"""BROWSERS=chromium python3 -B test/scientific54.py mimosa-v54.html"""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright


def check(page, width):
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_default_timeout(4000)
    current=Path(sys.argv[1]).resolve()
    page.goto(current.with_name('mimosa-v53.html').as_uri())
    assert page.title()=='mimosa v53'
    def click(selector):
        expect(page.locator(selector)).to_be_enabled()
        page.locator(selector).evaluate('b=>b.click()')
    def model():
        # Read the native Blob before download to avoid Chromium throttling repeated saves.
        doc=page.evaluate('''async ()=>{
            const original=HTMLAnchorElement.prototype.click;
            let data;
            try {
                HTMLAnchorElement.prototype.click=function(){data=fetch(this.href).then(r=>r.json())};
                document.getElementById('save').click();
                return await data;
            } finally {HTMLAnchorElement.prototype.click=original}
        }''')
        return next(i['mount'] for i in doc['items'] if i.get('mount',{}).get('subject')=='mechanics')
    def open_stage():
        click('#mountMode')
        click('#mountMechanics')
    open_stage()
    stage=page.locator('#mountStage')
    def screen(x,y):
        return stage.evaluate('(s,[x,y])=>{const p=new DOMPoint(x,y).matrixTransform(s.getScreenCTM());return [p.x,p.y]}',[x,y])
    def download(selector):
        with page.expect_download() as result:
            click(selector)
        return result.value.path().read_bytes()
    def edit(reverse=False,**values):
        click('#mountMechanicalConnection')
        for name,value in values.items():
            field=page.locator(f'#dialog [name="{name}"]')
            if field.evaluate('f=>f.tagName')=='SELECT':
                field.select_option(value)
            else:
                field.fill(value)
        if reverse:
            page.locator('#dialog [name=reverse]').check()
        click('#confirm')
        expect(page.locator('#dialog')).not_to_be_visible()
    def drag(selector,x,y):
        box=page.locator(selector).last.bounding_box()
        page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
        page.mouse.down()
        page.mouse.move(*screen(x,y),steps=5)
        page.mouse.up()
    page.locator('#mountQuickLink').select_option('dimension')
    for x in [300,660]:
        page.mouse.click(*screen(x,300))
    old=model()
    prior=download('#save')
    page.goto(current.as_uri())
    assert page.title()=='mimosa v54'
    page.locator('#fileInput').set_input_files({
        'name':'cote-v53.orbital','mimeType':'application/json','buffer':prior})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    open_stage()
    assert model()==old
    line=page.locator('#mountScene [data-mount-link]').first
    box=line.bounding_box()
    page.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
    edit(label='F_{A/B} = 10^{-3} N',curve='0',offset='24',extensions='yes',
         tip0='open',tip1='full',tip2='none')
    original=model()
    assert original['links'][0]['mechanical']['tips']==['open','full','none']
    drag('[data-mechanical-endpoint]',700,240)
    moved=model()
    assert moved['nodes']!=original['nodes']
    drag('[data-mechanical-curve]',500,415)
    curved=model()
    m=curved['links'][0]['mechanical']
    assert m['curve']!=0 and m['offset']==24 and m['extensions'] and m['label']=='F_{A/B} = 10^{-3} N'
    click('#undo')
    assert model()==moved
    click('#redo')
    assert model()==curved
    def svg():
        raw=download('#mountExport').decode()
        assert 'NaN' not in raw and 'A/B' in raw and '10⁻³' in raw and 'F_{' not in raw
        return raw
    drawing=svg()
    assert drawing.count('<polyline')>=4 and '<polygon' in drawing
    edit(reverse=True)
    assert model()['links'][0]['mechanical']['offset']==-24
    edit(reverse=True)
    assert model()==curved and svg()==drawing
    print(width,'cotation, rappels, courbure, historique et double inversion OK',flush=True)
    edit(style='arc',curve='0.35',tip2='full')
    edit(reverse=True)
    final=model()
    assert final['links'][0]['mechanical']['curve']==-.35
    exported=svg()
    native=download('#save')
    page.reload()
    open_stage()
    assert model()==final and svg()==exported
    page.add_init_script('localStorage.clear()')
    page.reload()
    page.locator('#fileInput').set_input_files({
        'name':'arc.orbital','mimeType':'application/json','buffer':native})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    open_stage()
    assert model()==final and svg()==exported
    assert not errors,errors
    print(width,'arc inversé, SVG, rechargement et import natif OK',flush=True)


with sync_playwright() as api:
    for engine in os.getenv('BROWSERS','chromium firefox').split():
        browser=getattr(api,engine).launch(executable_path=os.getenv(engine.upper()))
        for w,h in [(1366,768),(390,700)]:
            page=browser.new_page(offline=True,viewport={'width':w,'height':h})
            check(page,w)
            page.close()
        browser.close()
