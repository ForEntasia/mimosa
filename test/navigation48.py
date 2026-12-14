"""python3 -B test/navigation48.py mimosa-v48.html [dossier-captures]"""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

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
    run('#stage')
    click('#chemMountMode')
    run('#mountStage')
    initial=camera()
    click('#mountPlus')
    before=camera()
    assert initial!=before
    click('#addPage')
    assert camera()!=before
    click('#pageTabs button:first-child')
    assert camera()==before,(before,camera())
    click('#mountMode')
    click('#chemMountMode')
    assert camera()==before
    assert not errors,errors


with sync_playwright() as api:
    for engine in ['chromium','firefox']:
        browser=getattr(api,engine).launch(executable_path=os.getenv('CHROMIUM') if engine=='chromium' else None)
        for width,height in [(1366,768),(390,700)]:
            page=browser.new_page(offline=True,viewport=dict(width=width,height=height))
            check(page,engine,width)
            page.close()
        browser.close()
