"""Contrôle hors ligne de logique numérique. Renseigner CHROMIUM si nécessaire."""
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
    page.goto(Path('mimosa-v78.17.html').resolve().as_uri())
    click('mountMode');click('mountElectrical')
    page.locator('#mountTemplate').select_option(force=True,label='Pont de Graetz à quatre diodes')
    click('mountUseTemplate')
    old=export('save')
    page.goto(Path('mimosa-v78.18.html').resolve().as_uri())
    page.locator('#fileInput').set_input_files({'name':'rc.orbital','mimeType':'application/json','buffer':old})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    if page.locator('#mountMode').get_attribute('aria-pressed')!='true':click('mountMode')
    click('mountElectrical')
    before=read()
    click('mountDigital')
    ui=lambda name:page.locator('#dg'+name)
    out=ui('Output')
    expect(out.locator('table')).to_have_count(2)
    expect(ui('Info')).to_contain_text('101 → Y = 1')
    ui('Example').select_option(index=8)
    ui('Sample').fill('011')
    expect(ui('Info')).to_contain_text('Y = 1')
    ui('Expr').fill('A & B | A & !B')
    expect(ui('Info')).to_contain_text('Forme réduite Y = A')
    ui('Expr').fill('A & (')
    expect(out.locator('table')).to_have_count(0)
    ui('Mode').select_option('seq')
    expect(ui('Info')).to_contain_text('01 → 10 → 11 → 00 → 01 → 00 → 01 → 10')
    expect(out.locator('svg')).to_have_count(1)
    assert page.locator('#dialog').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    ui('Delay').fill('5')
    expect(out.locator('svg')).to_have_count(0)
    ui('Delay').fill('2')
    ui('Kind').select_option('jk')
    expect(ui('K')).to_be_visible()
    expect(out.locator('svg')).to_have_count(1)
    ui('Mode').select_option('conv')
    ui('Vin').fill('5')
    expect(out).to_contain_text('255')
    expect(ui('Info')).to_contain_text('saturation')
    page.keyboard.press('Escape')
    assert before==read()
    page.locator('#mountSearch').evaluate('''s=>{
        s.value="Porte OU exclusif";
        s.dispatchEvent(new Event('input',{bubbles:true}));
        s.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
    }''')
    assert read()['nodes'][-1]['key']=='xor'
    click('mountDigital')
    click('dgRead')
    expect(ui('Expr')).to_have_value('(A^B)')
    ui('Sample').fill('11')
    expect(ui('Info')).to_contain_text('Y = 0')
    page.keyboard.press('Escape')
    click('undo')
    assert read()==before
    saved=export('save')
    page.locator('#fileInput').set_input_files({'name':'test.orbital','mimeType':'application/json','buffer':saved})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    assert read()==before
    assert not errors,errors
    print(width,'OK',flush=True)
    page.close()

with sync_playwright() as api:
    browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in [1366,390]:check(browser,width)
    browser.close()
