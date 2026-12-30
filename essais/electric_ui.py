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
    if version==78:
        legacy=browser.new_page(offline=True)
        legacy.goto(Path('mimosa-v72.html').resolve().as_uri())
        legacy.locator('#mountMode').evaluate('e=>e.click()')
        legacy.locator('#mountTemplate').select_option(force=True,label='Filtre RC passe-bas, sortie sur C')
        legacy.locator('#mountUseTemplate').evaluate('e=>e.click()')
        with legacy.expect_download() as exported:
            legacy.locator('#save').evaluate('e=>e.click()')
        payload=exported.value.path().read_bytes()
        legacy.close()
        page.locator('#fileInput').set_input_files({'name':'rc.orbital','mimeType':'application/json','buffer':payload})
        expect(page.locator('#statusText')).to_have_text('Import terminé')
        if page.locator('#mountMode').get_attribute('aria-pressed')!='true': click('mountMode')
        click('mountElectrical')
        assert save()==next(i['mount'] for i in json.loads(payload)['items'] if i.get('style')=='physics')
    original=save()
    if version in (73,78):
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
    if version in (74,78):
        if version==78: click("undo")
        key=next(n['id'] for n in original['nodes'] if n['key']=='resistor')
        target=page.locator(f'#mountScene [data-mount-node="{key}"]').first
        target.click(force=True)
        click('mountSense')
        page.locator('[name=u]').select_option('-1')
        click('confirm')
        assert any(n.get('sense')==[-1,1] for n in save()['nodes'])
        page.reload()
        if page.locator("#mountMode").get_attribute("aria-pressed")!="true": click("mountMode")
        click("mountElectrical")
        if version==78:
            with page.expect_download() as svg:
                click("mountExport")
            assert "U₂₁" in svg.value.path().read_text()
        assert any(n.get('sense')==[-1,1] for n in save()['nodes'])
    if version in (75,78):
        click("mountAmp")
        expect(page.locator("#ampResult")).to_contain_text("Gain linéaire · -2")
        page.locator("select[name=mode]").select_option("schmitt")
        click("confirm")
        expect(page.locator("#ampResult")).to_contain_text("-5 V et 5 V")
        page.keyboard.press("Escape")
    if version==76:
        expect(page.locator("#mountTemplateDetails")).to_contain_text("Référence")
        click("mountUseTemplate")
        cloned=save()
        assert len(cloned["nodes"])==2*len(original["nodes"])
        assert any(n.get("netScope") for n in cloned["nodes"])
    if version in (77,78):
        click("mountSolveCircuit")
        expect(page.locator(".symbolic-result")).to_contain_text("Unicité")
        expect(page.locator(".symbolic-result")).to_contain_text("uₑ / (p·R₁·C₂ + 1)")
        page.keyboard.press("Escape")
    if version==78:
        click("mountBode")
        expect(page.locator("#bodePlots svg")).to_have_count(3)
        expect(page.locator("#bodePlots")).to_contain_text("159,15 Hz")
        page.locator("[name=p2]").fill("2 kΩ")
        click("confirm")
        expect(page.locator("#bodePlots")).to_contain_text("τ = 2 ms")
        assert page.locator("#dialog").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    assert not errors,errors
    page.close()
    print(version,width,'OK',flush=True)

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for version in map(int,sys.argv[1:] or range(73,79)):
        for width in [1366,390]:
            check(browser,version,width)
    browser.close()
