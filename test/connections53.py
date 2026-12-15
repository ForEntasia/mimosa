"""BROWSERS=chromium python3 -B test/connections53.py mimosa-v53.html"""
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
    previous=current.with_name('mimosa-v52.html')
    page.goto(previous.as_uri())
    assert page.title()=='mimosa v52'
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
        return next(i['mount'] for i in doc['items'] if i.get('mount',{}).get('subject')=='fluids')
    def open_stage():
        click('#mountMode')
        click('#mountFluids')
    open_stage()
    stage=page.locator('#mountStage')
    def screen(x,y):
        return stage.evaluate('(s,[x,y])=>{const p=new DOMPoint(x,y).matrixTransform(s.getScreenCTM());return [p.x,p.y]}',[x,y])
    def insert(key,x,y):
        click(f'[data-mount-choice="{key}"]')
        page.keyboard.down('Alt')
        page.mouse.click(*screen(x,y))
        page.keyboard.up('Alt')
    insert('tee',480,300)
    for x,y in [(175,300),(795,300),(480,95),(770,485)]:
        insert('pump',x,y)
    nodes=model()['nodes']
    assert len(nodes)==5,nodes
    def port(i,j):
        ident=nodes[i]['id']
        return f'#mountScene [data-mount-node="{ident}"][data-mount-port="{j}"]'
    def center(selector):
        b=page.locator(selector).first.bounding_box()
        return b['x']+b['width']/2,b['y']+b['height']/2
    def start(selector):
        page.mouse.move(*center(selector))
        page.mouse.down()
    for i,j in [(0,1),(1,0),(2,0)]:
        start(port(0,i))
        page.mouse.move(*center(port(i+1,j)),steps=5)
        page.mouse.up()
    original=model()
    assert len(original['links'])==3,original
    with page.expect_download() as result:
        click('#save')
    prior=result.value.path().read_bytes()
    page.goto(current.as_uri())
    assert page.title()=='mimosa v53'
    page.locator('#fileInput').set_input_files({
        'name':'v52.orbital','mimeType':'application/json','buffer':prior})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    open_stage()
    assert model()==original
    click('#mountZoom')
    page.mouse.click(*screen(630,300))
    click('#mountHose')
    page.locator('#dialog input[name=color]').fill('#7531ab')
    page.locator('#dialog input[name=diameter]').fill('5')
    click('#confirm')
    styled=model()
    link=styled['links'][1]
    assert link['hose']=={'color':'#7531ab','diameter':5}
    def aim():
        start('[data-rewire="b"]')
        page.mouse.move(*center(port(4,0)),steps=5)
        preview=page.locator('[data-link-preview="b"]').first
        assert preview.get_attribute('stroke')=='#7531ab'
        assert preview.get_attribute('stroke-width')=='5'
    aim()
    page.keyboard.press('Escape')
    assert page.locator('[data-link-preview]').count()==0
    page.mouse.up()
    assert model()==styled
    aim()
    click('#undo')
    page.mouse.up()
    assert model()==original
    click('#redo')
    assert model()==styled
    aim()
    page.mouse.up()
    changed=model()
    assert changed['links'][1]=={**link,'b':{'id':nodes[4]['id'],'port':0}},changed
    click('#undo')
    assert model()==styled
    click('#redo')
    assert model()==changed
    print(width,'tuyau, aperçu, Échap, réaffectation, historique OK',flush=True)
    click('#mountConnected')
    stage.press('ArrowRight')
    moved=model()
    for i,n in enumerate(nodes):
        assert moved['nodes'][i]['x']==n['x']+(0 if i==2 else 12)
    assert moved['links']==changed['links']
    click('#mountCopySelection')
    click('#mountPasteSelection')
    copied=model()
    assert len(copied['links'])==6 and len(copied['nodes'])==9
    new_ids={n['id'] for n in copied['nodes'][5:]}
    assert new_ids.isdisjoint(n['id'] for n in nodes)
    assert all(l[s]['id'] in new_ids for l in copied['links'][3:] for s in ('a','b'))
    assert copied['links'][4]['hose']==link['hose']
    click('#mountDelete')
    assert model()==moved
    click('#undo')
    assert model()==copied
    click('#redo')
    assert model()==moved
    click('#undo')
    with page.expect_download() as result:
        click('#mountExport')
    svg=result.value.path().read_text()
    assert '#7531ab' in svg and 'stroke-width="5"' in svg
    with page.expect_download() as result:
        click('#save')
    native=result.value.path().read_bytes()
    page.reload()
    open_stage()
    assert model()==copied
    page.add_init_script('localStorage.clear()')
    page.reload()
    page.locator('#fileInput').set_input_files({
        'name':'tuyaux.orbital','mimeType':'application/json','buffer':native})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    open_stage()
    assert model()==copied
    assert not errors,errors
    print(width,'trois branches, copie, suppression, historique, SVG, natif OK',flush=True)


with sync_playwright() as api:
    for engine in os.getenv('BROWSERS','chromium firefox').split():
        browser=getattr(api,engine).launch(executable_path=os.getenv(engine.upper()))
        for w,h in [(1366,768),(390,700)]:
            page=browser.new_page(offline=True,viewport={'width':w,'height':h})
            check(page,w)
            page.close()
        browser.close()
