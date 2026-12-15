"""BROWSERS=chromium python3 -B test/snap52.py mimosa-v52.html"""
import json
import math
import os
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright


def check(page, width):
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_default_timeout(4000)
    page.goto(Path(sys.argv[1]).resolve().as_uri())
    assert page.title()=='mimosa v52'
    def click(selector):
        expect(page.locator(selector)).to_be_enabled()
        page.locator(selector).evaluate('b=>b.click()')
    def model(download=False):
        if download:
            with page.expect_download() as result:
                click('#save')
            doc=json.loads(result.value.path().read_bytes())
        else:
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
    target=page.locator('#mountScene [data-snap-target]')
    def screen(x,y):
        return stage.evaluate('(s,[x,y])=>{const p=new DOMPoint(x,y).matrixTransform(s.getScreenCTM());return [p.x,p.y]}',[x,y])
    def insert(key,x,y):
        click(f'[data-mount-choice="{key}"]')
        page.keyboard.down('Alt')
        page.mouse.click(*screen(x,y))
        page.keyboard.up('Alt')
    insert('pivot',480,300)
    insert('block',350,220)
    original=model()
    pivot,block=original['nodes']
    assert [pivot['key'],block['key']]==['pivot','block']
    def drag(px,alt=False):
        page.mouse.click(*screen(block['x'],block['y']))
        page.mouse.move(*screen(block['x'],block['y']))
        page.mouse.down()
        x,y=screen(pivot['x'],pivot['y'])
        if alt: page.keyboard.down('Alt')
        page.mouse.move(x+px,y+px,steps=6)
        kind=target.get_attribute('data-snap-target') if target.count() else None
        page.mouse.up()
        if alt: page.keyboard.up('Alt')
        assert not target.count()
        return kind,model()
    for zoom in [.5,2]:
        click('#mountZoom')
        x,y=screen(480,300)
        stage.dispatch_event('wheel',dict(clientX=x,clientY=y,ctrlKey=True,deltaY=-math.log(zoom)/.007))
        assert page.locator('#mountZoom').inner_text()==f'{int(zoom*100)} %'
        kind,snapped=drag(3)
        assert kind=='pivot',(kind,snapped)
        assert all(snapped['nodes'][1][a]==pivot[a] for a in ('x','y'))
        assert not snapped['links']
        click('#undo')
        assert model()==original
        click('#redo')
        assert model()==snapped
        click('#undo')
        for px,alt in [(3,True),(40,False)]:
            kind,free=drag(px,alt)
            assert kind is None and not free['links'],(kind,free)
            moved=free['nodes'][1]
            point=screen(moved['x'],moved['y'])
            x,y=screen(pivot['x'],pivot['y'])
            assert math.dist(point,[x+px,y+px])<2,(point,x,y)
            click('#undo')
            assert model()==original
        print(width,zoom,'pivot, historique, Alt et hors tolérance OK',flush=True)
    click('#mountSnap')
    page.locator('#dialog input[name=radius]').fill('5')
    click('#confirm')
    kind,final=drag(3)
    assert kind=='pivot'
    assert model(download=True)==final
    page.reload()
    open_stage()
    assert model()==final
    click('#mountSnap')
    assert page.locator('#dialog input[name=radius]').input_value()=='5'
    click('#confirm')
    assert not target.count() and not errors,errors
    print(width,'rechargement et préférences OK',flush=True)


with sync_playwright() as api:
    for engine in os.getenv('BROWSERS','chromium firefox').split():
        browser=getattr(api,engine).launch(executable_path=os.getenv(engine.upper()))
        for w,h in [(1366,768),(390,700)]:
            page=browser.new_page(offline=True,viewport={'width':w,'height':h})
            check(page,w)
            page.close()
        browser.close()
