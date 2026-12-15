"""Contrôles des autonomes v73 à v78 avec Chromium hors connexion."""
import os, sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

def check(browser, version, width):
    page=browser.new_page(offline=True, viewport={'width':width,'height':768})
    page.set_default_timeout(4000)
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(Path(f'mimosa-v{version}.html').resolve().as_uri())
    assert page.title()==f'mimosa v{version}' and not errors, errors
    def click(key):
        page.locator('#'+key).evaluate('b=>b.click()')
    def save():
        with page.expect_download() as download:
            click('save')
        doc=json.loads(download.value.path().read_bytes())
        return next(i['mount'] for i in doc['items'] if i.get('style')=='physics')
    click('mountMode')
    click('mountElectrical')
    page.locator('#mountTemplate').select_option(force=True,label='Filtre RC passe-bas, sortie sur C')
    click('mountUseTemplate')
    original=save()
    if version==73:
        click('mountJunction')
        page.locator('#mountScene polyline[data-mount-link]').evaluate_all('''lines=>{
          const l=lines.sort((a,b)=>b.getTotalLength()-a.getTotalLength())[0];
          const p=l.getPointAtLength(l.getTotalLength()/2).matrixTransform(l.getScreenCTM());
          l.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:p.x,clientY:p.y}));
        }''')
        assert len(save()['links'])==len(original['links'])+1
        click('undo')
        assert save()==original
        click('redo')
        assert len(save()['links'])==len(original['links'])+1
    if version==74:
        key=next(n['id'] for n in original['nodes'] if n['key']=='resistor')
        target=page.locator(f'#mountScene [data-mount-node="{key}"]').first
        target.click(force=True)
        click('mountSense')
        page.locator('[name=u]').select_option('-1')
        click('confirm')
        assert any(n.get('sense')==[-1,1] for n in save()['nodes'])
        page.reload()
        assert any(n.get('sense')==[-1,1] for n in save()['nodes'])
    if version==75:
        click("mountAmp")
        expect(page.locator("#ampResult")).to_contain_text("Gain linéaire · -2")
        page.locator("select[name=mode]").select_option("schmitt")
        click("confirm")
        expect(page.locator("#ampResult")).to_contain_text("-5 V et 5 V")
    if version==76:
        expect(page.locator("#mountTemplateDetails")).to_contain_text("Référence")
        click("mountUseTemplate")
        cloned=save()
        assert len(cloned["nodes"])==2*len(original["nodes"])
        assert any(n.get("netScope") for n in cloned["nodes"])
    if version==77:
        click("mountSolveCircuit")
        expect(page.locator(".symbolic-result")).to_contain_text("Unicité")
        expect(page.locator(".symbolic-result")).to_contain_text("uₑ / (p·R₁·C₂ + 1)")
    assert not errors,errors
    page.close()
    print(version,width,'OK',flush=True)

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for version in map(int,sys.argv[1:] or range(73,79)):
        for width in [1366,390]:
            check(browser,version,width)
    browser.close()
