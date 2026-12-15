"""python3 -B test/navigation48.py mimosa-v48.html [dossier-captures]"""
import json
import os
from xml.etree import ElementTree as ET
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

measure = """async canvas=>{
  const root=canvas.id==='stage'?document.querySelector('#view'):canvas;
  const r=canvas.getBoundingClientRect();
  if(!r.width||!r.height) throw Error('Surface masquée');
  const point=new DOMPoint(r.left+r.width*.73,r.top+r.height*.31);
  const local=point.matrixTransform(root.getScreenCTM().inverse());
  let drift=0;
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  for(const kind of ['wheel','gesture']) for(let i=0;i<10;i++){
    const send=(type,scale)=>{
      const e=new Event(type,{bubbles:true,cancelable:true});
      canvas.dispatchEvent(Object.assign(e,{scale,clientX:point.x,clientY:point.y}));
    };
    if(kind==='gesture') send('gesturestart',1);
    for(const deltaY of [-23,23]){
      if(kind==='wheel') canvas.dispatchEvent(new WheelEvent('wheel',{
        ctrlKey:true,cancelable:true,clientX:point.x,clientY:point.y,deltaY}));
      else send('gesturechange',deltaY<0?1.17:1);
      await frame();
      const p=local.matrixTransform(root.getScreenCTM());
      drift=Math.max(drift,Math.hypot(point.x-p.x,point.y-p.y));
    }
    if(kind==='gesture') send('gestureend',1);
  }
  return drift;
}"""


def check(page, engine, width):
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_default_timeout(4000)
    page.goto(Path(sys.argv[1]).resolve().as_uri())
    def click(selector):
        page.locator(selector).evaluate('b=>b.click()')
    def camera():
        return page.locator('#mountStage').get_attribute('viewBox')
    def run(selector):
        drift=page.locator(selector).evaluate(measure)
        print(engine,width,selector,round(drift,6),flush=True)
        assert drift<=1
    def settle():
        page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
    def drawing():
        settle()
        return page.locator('#view').get_attribute('transform')
    def download(selector):
        with page.expect_download() as result:
            click(selector)
        return result.value.path().read_bytes()
    def save():
        return json.loads(download('#save'))
    def capture(name):
        if len(sys.argv)>2:
            folder=Path(sys.argv[2])
            folder.mkdir(parents=True,exist_ok=True)
            page.screenshot(path=folder/f'{engine}-{width}-{name}.png')

    assert page.title()=='mimosa v48'
    # Le validateur complète les champs optionnels au premier chargement.
    legacy=page.context.browser.new_page(offline=True)
    legacy.goto(Path(__file__).resolve().parents[1].joinpath('mimosa-v47.html').as_uri())
    legacy.locator('#addPage').evaluate('b=>b.click()')
    legacy.locator('#pageTabs button:first-child').evaluate('b=>b.click()')
    legacy.evaluate("window.dispatchEvent(new Event('pagehide'))")
    legacy.reload()
    with legacy.expect_download() as result:
        legacy.locator('#save').evaluate('b=>b.click()')
    data=result.value.path().read_bytes()
    legacy.close()
    def reopen(payload):
        page.locator('#fileInput').set_input_files({
            'name':'controle.orbproj','mimeType':'application/json','buffer':payload})
        expect(page.locator('#statusText')).to_have_text('Projet importé')
        assert save()==json.loads(payload)
    reopen(data)
    run('#stage')
    click('#plus')
    original=drawing()
    capture('structure')
    click('#help')
    dialog=page.locator('#dialog')
    expect(dialog).to_be_visible()
    dialog.hover()
    page.mouse.wheel(0,320)
    page.wait_for_function("document.querySelector('#dialog').scrollTop>0")
    page.keyboard.press('Escape')
    expect(dialog).to_be_hidden()
    assert drawing()==original

    click('#chemMountMode')
    run('#mountStage')
    canvas=page.locator('#mountStage')
    initial=camera()
    canvas.press('f')
    expect(page.locator('#statusText')).to_have_text('Sélectionne les objets à cadrer.')
    assert camera()==initial
    click('#mountPlus')
    before=camera()
    assert initial!=before
    click('#pageTabs button:nth-child(2)')
    settle()
    assert camera()!=before
    click('#structureMode')
    click('#plus')
    second=drawing()
    click('#chemMountMode')
    click('#pageTabs button:first-child')
    assert camera()==before,(before,camera())
    click('#structureMode')
    assert drawing()==original
    click('#pageTabs button:nth-child(2)')
    assert drawing()==second
    click('#pageTabs button:first-child')
    click('#chemMountMode')
    for button in page.locator('#mountScope button').all():
        click('#mountMode')
        button.evaluate('b=>b.click()')
        assert button.get_attribute('aria-pressed')=='true'
        click('#chemMountMode')
        assert camera()==before

    empty=save()
    page.locator('#mountSearch').evaluate("""s=>{
      s.value='beaker';
      s.dispatchEvent(new Event('input'));
      s.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
    }""")
    expect(page.locator('#mountDelete')).to_be_enabled()
    filled=save()
    assert filled!=empty
    svg=download('#mountExport')
    assert ET.fromstring(svg).tag=='{http://www.w3.org/2000/svg}svg'
    start=camera()
    box=canvas.bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    page.mouse.move(x,y)
    page.mouse.down(button='middle')
    page.mouse.move(x+30,y+20,steps=4)
    page.mouse.up(button='middle')
    assert camera()!=start
    expect(page.locator('#mountDelete')).to_be_enabled()
    assert save()==filled
    assert download('#mountExport')==svg
    capture('montage')
    click('#undo')
    assert save()==empty
    run('#mountStage')
    click('#redo')
    assert save()==filled
    run('#mountStage')
    page.reload()
    assert save()==filled
    reopen(json.dumps(filled,ensure_ascii=False).encode())
    click('#chemMountMode')
    run('#mountStage')
    assert download('#mountExport')==svg
    click('#structureMode')
    run('#stage')
    assert not errors,errors


with sync_playwright() as api:
    for engine in os.getenv('BROWSERS','chromium firefox').split():
        browser=getattr(api,engine).launch(executable_path=os.getenv(engine.upper()))
        print(engine,browser.version)
        for width,height in [(1366,768),(390,700)]:
            page=browser.new_page(offline=True,viewport=dict(width=width,height=height))
            check(page,engine,width)
            page.close()
        browser.close()
