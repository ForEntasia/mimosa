"""BROWSERS=chromium python3 -B test/selection50.py mimosa-v50.html"""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright


def check(page, width):
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(Path(sys.argv[1]).resolve().as_uri())
    assert page.title() == 'mimosa v50'
    def click(selector):
        page.locator(selector).evaluate('b=>b.click()')
    def data():
        with page.expect_download() as dl:
            click('#save')
        doc = json.loads(dl.value.path().read_bytes())
        return next(i['mount'] for i in doc['items'] if i.get('style') == 'physics')
    def center(selector):
        b = page.locator(selector).bounding_box()
        return b['x']+b['width']/2, b['y']+b['height']/2
    def drag(start, end, cancel=False):
        page.mouse.move(*start)
        page.mouse.down()
        page.mouse.move(*end, steps=6)
        if cancel:
            page.keyboard.press('Escape')
        page.mouse.up()
    def compare(a, b):
        assert len(a['nodes']) == len(b['nodes'])
        for n,m in zip(a['nodes'],b['nodes']):
            assert n['id']==m['id'] and n['turn']==m['turn']
            for key in ['x','y','angle','scale']:
                assert abs(n.get(key,0)-m.get(key,0)) < 1e-7, (n,m)
        assert [(l['a'],l['b']) for l in a['links']]==[(l['a'],l['b']) for l in b['links']]

    click('#mountMode')
    if not page.locator('#mountTemplateSearch').is_visible():
        click('#toggleModels')
    field = page.locator('#mountTemplateSearch')
    field.fill('Filtre RC passe-bas')
    field.press('Control+a')
    assert field.evaluate('e=>e.selectionEnd-e.selectionStart===e.value.length')
    click('#mountUseTemplate')
    original = data()
    assert original['links']
    if width<680 and field.is_visible():
        click('#toggleModels')
    canvas = page.locator('#mountStage')
    click('#mountFit')
    canvas.press('Control+a')
    for _ in range(12):
        canvas.press('r')
    compare(original,data())
    print(width,'12 rotations',flush=True)
    click('#mountMinus')
    click('#mountMinus')
    pivot = '[data-group-pivot]'
    grip = '[data-mount-rotate="group"]'
    corner = '[data-mount-resize="se"]'
    x,y = center(pivot)
    u,v = center(grip)
    drag((u,v),(x+(y-v)*.5,y-(y-v)*.866))
    rotated = data()
    assert rotated!=original
    assert all((90*n['turn']+n.get('angle',0)-90*m['turn']-m.get('angle',0))%360==30
               for n,m in zip(rotated['nodes'],original['nodes']))
    def outline(tool, shift=False):
        bounds = canvas.bounding_box()
        x0,y0 = bounds['x']+5,bounds['y']+5
        x1,y1 = x0+bounds['width']-10,y0+bounds['height']-10
        click(tool)
        if shift:
            page.keyboard.down('Shift')
        page.mouse.move(x0,y0)
        page.mouse.down()
        if tool == '#mountLassoSelect':
            page.mouse.move(x1,y0)
            page.mouse.move(x1,y1)
            page.mouse.move(x0,y1)
            page.mouse.move(x0,y0)
        else:
            page.mouse.move(x1,y1)
        expect(page.locator('[data-mount-area]')).to_have_count(1)
        page.mouse.up()
        if shift:
            page.keyboard.up('Shift')
        return sorted(page.locator('[data-mount-frame]').evaluate_all(
            "frames=>frames.map(f=>f.dataset.mountFrame)"))

    expected = sorted(n['id'] for n in rotated['nodes'])
    for _ in range(2):
        for rule in ['inside','touch']:
            page.locator('#selectionRule').select_option(rule)
            for tool in ['#mountRectangleSelect','#mountLassoSelect']:
                assert outline(tool)==expected
                count = len(expected)+len(rotated['links'])
                expect(page.locator('#mountHint')).to_contain_text(f'{count} éléments sélectionnés')
            assert not outline('#mountRectangleSelect',True)
            expect(page.locator('#mountDelete')).to_be_disabled()
            canvas.press('Control+a')
        click('#mountMinus')
    click('#mountPlus')
    click('#mountPlus')
    click('#mountLassoSelect')
    x,y = center('#mountStage')
    drag((x-40,y),(x+40,y))
    expect(page.locator('#mountDelete')).to_be_disabled()
    canvas.press('Control+a')
    print(width,'rectangle, lasso, Maj, deux zooms',flush=True)
    x,y = center(pivot)
    u,v = center(corner)
    end = (x+.8*(u-x),y+.8*(v-y))
    drag((u,v),end,True)
    assert data()==rotated
    drag((u,v),end)
    scaled = data()
    ratio = scaled['nodes'][0].get('scale',1)
    assert .6 < ratio < .95,ratio
    assert all(abs(n.get('scale',1)-ratio)<1e-7 for n in scaled['nodes'])
    assert [(l['a'],l['b']) for l in original['links']]==[(l['a'],l['b']) for l in scaled['links']]
    if len(sys.argv)>2:
        Path(sys.argv[2]).mkdir(exist_ok=True,parents=True)
        page.screenshot(path=str(Path(sys.argv[2])/f'groupe-{width}.png'))
    click('#undo')
    assert data()==rotated
    click('#undo')
    compare(data(),original)
    click('#redo')
    click('#redo')
    assert data()==scaled
    page.reload()
    assert data()==scaled
    click('#mountMode')
    canvas.press('Control+a')
    click('#mountArrangeSelection')
    page.locator('#dialog select[name=operation]').select_option('mirrorX')
    click('#confirm')
    mirrored = data()
    cx = sum(n['x'] for n in scaled['nodes'])/len(scaled['nodes'])
    for n,m in zip(scaled['nodes'],mirrored['nodes']):
        assert abs(n['x']+m['x']-2*cx)<1e-7 and n['y']==m['y']
    click('#undo')
    assert data()==scaled
    assert not errors,errors
    print(width,'poignées, Échap, historique et réouverture',flush=True)


with sync_playwright() as api:
    for engine in os.getenv('BROWSERS','chromium firefox').split():
        browser = getattr(api,engine).launch(executable_path=os.getenv(engine.upper()))
        for w,h in [(1366,768),(390,700)]:
            page=browser.new_page(offline=True,viewport={'width':w,'height':h})
            check(page,w)
            page.close()
        browser.close()
