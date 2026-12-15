"""Contrôle hors ligne des commandes de câblage. Renseigner CHROMIUM si nécessaire."""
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
    page.goto(Path('mimosa-v78.1.html').resolve().as_uri())
    click('mountMode');click('mountElectrical')
    page.locator('#mountTemplate').select_option(force=True,label='Circuit RLC série')
    click('mountUseTemplate')
    old=export('save')
    page.goto(Path('mimosa-v78.2.html').resolve().as_uri())
    assert page.title()=='mimosa v78.2',errors
    page.locator('#fileInput').set_input_files({'name':'rc.orbital','mimeType':'application/json','buffer':old})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    if page.locator('#mountMode').get_attribute('aria-pressed')!='true':click('mountMode')
    click('mountElectrical')
    original=read()
    field=lambda name:page.locator('#dialogBody [name='+name+']')
    def part(key):
        return next(n['id'] for n in original['nodes'] if n['key']==key)
    def operation(op):
        click('mountWiring')
        field('wiring').select_option(op)
        field('first').select_option(part('resistor'))
        if op in ['series','parallel']:field('second').select_option(part('inductor'))
        assert page.locator('#dialog').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    def confirm():
        assert page.locator('#wirePreview svg').count(),page.locator('#wirePreview').inner_text()
        click('confirm')
        expect(page.locator('#dialog')).not_to_be_visible()
    operation('parallel')
    page.keyboard.press('Escape')
    assert read()==original
    operation('move');field('dy').fill('24');confirm()
    moved=read()
    assert moved['nodes'][1]['y']==original['nodes'][1]['y']+24
    click('undo');assert read()==original
    operation('parallel');confirm()
    parallel=read()
    assert len(parallel['links'])==len(original['links'])+1
    operation('series');confirm()
    assert len(read()['links'])==len(original['links'])
    click('undo');assert read()==parallel
    click('undo');assert read()==original
    operation('replace');field('replacement').select_option('diode');confirm()
    changed=read()
    assert changed['links']==original['links']
    assert any(n['id']==part('resistor') and n['key']=='diode' for n in changed['nodes'])
    click('undo');assert read()==original
    click('redo');assert read()==changed
    page.reload()
    if page.locator('#mountMode').get_attribute('aria-pressed')!='true':click('mountMode')
    click('mountElectrical')
    assert read()==changed
    page.locator('#mountScene').evaluate("""s=>{
      let max=0,target,p;
      for(const line of s.querySelectorAll('polyline[data-mount-link]')){
        const pts=Array.from(line.points);
        pts.slice(1).forEach(({x,y},i)=>{
          const a=pts[i],len=Math.hypot(x-a.x,y-a.y);
          if(len>max){max=len;target=line;p=new DOMPoint((x+a.x)/2,(y+a.y)/2).matrixTransform(line.getScreenCTM())}
        })
      }
      const dataTransfer=new DataTransfer();
      dataTransfer.setData('application/x-orbital-symbol','resistor');
      target.dispatchEvent(new DragEvent('drop',{bubbles:true,dataTransfer,clientX:p.x,clientY:p.y}));
    }""")
    confirm()
    assert len(read()['nodes'])==len(changed['nodes'])+1
    svg=export('mountExport').decode()
    assert '<svg' in svg and 'NaN' not in svg and 'Infinity' not in svg
    assert 'tikzpicture' in export('mountTikz').decode()
    assert not errors,errors
    print(width,'OK',flush=True)
    page.close()

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in [1366,390]:check(browser,width)
    browser.close()
