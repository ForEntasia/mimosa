"""BROWSERS=chromium python3 -B test/geometry55.py mimosa-v55.html"""
import json
import math
import os
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright


def check(page,width):
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_default_timeout(4000)
    current=Path(sys.argv[1]).resolve()
    page.goto(current.with_name('mimosa-v54.html').as_uri())
    assert page.title()=='mimosa v54'
    def click(selector):
        expect(page.locator(selector)).to_be_enabled()
        page.locator(selector).evaluate('b=>b.click()')
    def model():
        doc=page.evaluate('''async ()=>{
            const original=HTMLAnchorElement.prototype.click;
            let data;
            try {
                HTMLAnchorElement.prototype.click=function(){data=fetch(this.href).then(r=>r.json())};
                document.getElementById('save').click();
                return await data;
            } finally {HTMLAnchorElement.prototype.click=original}
        }''')
        if 'pages' in doc: return next(p['document'] for p in doc['pages'] if p['id']==doc['active'])
        return doc
    def save():
        with page.expect_download() as result:
            click('#save')
        return result.value.path().read_bytes()
    def load(data):
        page.locator('#fileInput').set_input_files({
          'name':'molecule.orbproj','mimeType':'application/json','buffer':data})
        expect(page.locator('#statusText')).to_have_text('Projet importé')
    def center(x=.5,y=.5):
        b=page.locator('#stage').bounding_box()
        page.mouse.click(b['x']+b['width']*x,b['y']+b['height']*y)
    def hit(item):
        obj=page.locator(f'#scene [data-id="{item["id"]}"]')
        expect(obj).to_have_count(1)
        if 'el' in item:
            xy=page.locator('#view').evaluate('(g,[x,y])=>{const p=new DOMPoint(x,y).matrixTransform(g.getScreenCTM());return [p.x,p.y]}',[item['x'],item['y']])
            page.mouse.click(*xy)
        else:
            b=obj.bounding_box()
            page.mouse.click(b['x']+b['width']/2,b['y']+b['height']/2)
    def clean():
        page.keyboard.press('Control+k')
        page.locator('#commandSearch').fill('Nettoyer la géométrie')
        page.locator('#commandSearch').press('Enter')
    def point(a):
        return (a['x'],a['y'])
    key=page.keyboard.press
    click('#open')
    page.locator('#dialog textarea[name=smiles]').fill('N[C@@H](C)C(=O)O')
    click('#confirm')
    prior=save()
    page.goto(current.as_uri())
    assert page.title()=='mimosa v55'
    page.locator('#fileInput').set_input_files({
        'name':'v54.orbital','mimeType':'application/json','buffer':prior})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    click('#stereoOverlay')
    expect(page.locator('#scene')).to_contain_text('(S)')
    chiral=model()
    key('v')
    hit(chiral['atoms'][0])
    page.locator('#stage').press('Shift+ArrowLeft')
    distorted=model()
    assert distorted['atoms'][0]!=chiral['atoms'][0]
    clean()
    fixed=model()
    assert fixed['atoms'][0]!=distorted['atoms'][0]
    assert fixed['atoms'][1:]==chiral['atoms'][1:] and fixed['bonds']==chiral['bonds']
    expect(page.locator('#scene')).to_contain_text('(S)')
    click('#undo')
    assert model()==distorted
    click('#redo')
    assert model()==fixed
    print(width,'import v54, nettoyage local et centre S OK',flush=True)
    click('#addPage')
    key('c')
    center(.26)
    for i in range(3):
        hit(model()['atoms'][-1])
    chain=model()
    assert len(chain['atoms'])==4,chain
    pts=list(map(point,chain['atoms']))
    for i in range(3):
        assert abs(math.dist(pts[i],pts[i+1])-42)<1e-6
    for i in range(2):
        assert abs(math.dist(pts[i],pts[i+2])-42*math.sqrt(3))<1e-6
    assert abs(math.dist(pts[0],pts[3])-42*math.sqrt(7))<1e-6
    key('o')
    hit(chain['atoms'][1])
    assert model()['atoms'][1]['el']=='O' and model()['bonds']==chain['bonds']
    click('#undo')
    assert model()==chain
    key('c')
    key('3')
    hit(chain['atoms'][-1])
    triple=model()
    assert len(triple['atoms'])==5 and triple['bonds'][-1]['order']==3
    assert abs(math.dist(pts[-2],point(triple['atoms'][-1]))-84)<1e-6
    key('1')
    hit(chain['atoms'][-1])
    expect(page.locator('#statusText')).to_contain_text('valence')
    assert model()==triple
    print(width,'zigzag, substitution, triple et saturation OK',flush=True)
    click('#addPage')
    key('r')
    center()
    initial=model()
    assert len(initial['atoms'])==6,initial
    hit(initial['bonds'][0])
    fused=model()
    assert len(fused['atoms'])==10 and len(fused['bonds'])==11,fused
    click('#undo')
    assert model()==initial
    click('#redo')
    assert model()==fused
    key('v')
    hit(fused['atoms'][2])
    clean()
    assert model()==fused
    data=save()
    for a in fused['atoms']:
        for k in ['h','isotope','xyz','pairAngles','lonePairs','map']: a.setdefault(k,None)
        a.setdefault('radical',0)
    page.reload()
    assert model()==fused
    page.add_init_script('localStorage.clear()')
    page.reload()
    load(data)
    assert model()==fused
    click('#pageTabs button:first-child')
    assert model()==fixed
    if page.locator('#stereoOverlay').get_attribute('aria-pressed')!='true':
        click('#stereoOverlay')
    expect(page.locator('#scene')).to_contain_text('(S)')
    assert not errors,errors
    print(width,'fusion, historique, cycle fixe et réouverture OK',flush=True)


with sync_playwright() as api:
    for engine in os.getenv('BROWSERS','chromium firefox').split():
        browser=getattr(api,engine).launch(executable_path=os.getenv(engine.upper()))
        for w,h in [(1366,768),(390,700)]:
            page=browser.new_page(offline=True,viewport={'width':w,'height':h})
            check(page,w)
            page.close()
        browser.close()
