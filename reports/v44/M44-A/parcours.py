"""Rejouer les échanges v41 → v43 et la perte de hauteur en fenêtre étroite."""
from mesures import IDS, launch, open_mode, sync_playwright, Path
from xml.etree import ElementTree
import json
import sys


def save(page):
    with page.expect_download() as event:
        page.click('#save')
    return event.value.path().read_bytes()


def load(page, data):
    page.click('#open')
    page.set_input_files('#fileInput', dict(name='ancien.orbproj',mimeType='application/json',buffer=data))
    page.wait_for_selector('#dialog', state='hidden')
    page.wait_for_timeout(250)


def modular(route):
    path = Path('dist') / (route.request.url.split('/')[-1] or 'index.html')
    route.fulfill(path=path)


def verify(browser, modules):
    errors=[]
    old=browser.new_page(offline=True)
    old.goto(Path('mimosa-v41.html').resolve().as_uri())
    old.click('#new')
    old.click('#confirm')
    original=save(old)
    assert len(json.loads(original)['pages'])==2
    old.close()
    p=browser.new_page(offline=not modules,viewport=dict(width=1366,height=768))
    p.set_default_timeout(5000)
    p.on('pageerror',lambda e: errors.append(str(e)))
    if modules:
        p.route('**/*',lambda route: route.abort())
        p.route('http://mimosa.test/**',modular)
        p.goto('http://mimosa.test/')
    else:
        p.goto(Path('mimosa-v43.html').resolve().as_uri())
    load(p,original)
    before=json.loads(save(p))
    assert len(before['pages'])==2
    open_mode(p,3)
    p.select_option('#mountTemplate',label='Diviseur de tension')
    p.click('#mountUseTemplate')
    n=p.locator('[data-mount-node]').count()
    links=p.locator('[data-mount-link]').count()
    assert n>=2 and links>0
    p.focus('#mountStage')
    p.keyboard.press('Control+a')
    p.keyboard.press('Control+c')
    p.keyboard.press('Control+v')
    assert p.locator('[data-mount-node]').count()==2*n
    after=json.loads(save(p))
    p.click('#undo')
    assert p.locator('[data-mount-node]').count()==n
    p.click('#redo')
    assert json.loads(save(p))==after
    with p.expect_download() as download:
        p.click('#mountExport')
    svg=download.value.path().read_bytes()
    assert ElementTree.fromstring(svg).tag.endswith('svg')
    assert b'data-mount-node' not in svg
    open_mode(p,5)
    open_mode(p,0)
    data=save(p)
    assert json.loads(data)==after
    p.reload()
    load(p,data)
    open_mode(p,3)
    assert p.locator('[data-mount-node]').count()==2*n
    assert p.locator('[data-mount-link]').count()==2*links
    restored=json.loads(save(p))
    if restored!=after:
        print('Différences après réouverture',flush=True)
        for key in after:
            if after[key]!=restored.get(key):
                print(key,flush=True)
    assert restored==after
    assert not errors, errors
    p.close()
    print(browser.version,'modules' if modules else 'autonome',n,links,len(svg),'OK',flush=True)


def narrow(browser, url):
    p=browser.new_page(offline=True, viewport=dict(width=600,height=768))
    p.goto(url)
    failures=[]
    for i in range(len(IDS)):
        open_mode(p,i)
        stage='#stage' if i<2 else '#mountStage'
        if p.eval_on_selector(stage,'e=>e.getBoundingClientRect().height')<=0:
            failures.append(IDS[i])
    p.close()
    assert not failures, failures


with sync_playwright() as api:
    for engine in ['chromium','firefox']:
        browser=launch(api,engine)
        if len(sys.argv)>1:
            narrow(browser,Path(sys.argv[1]).resolve().as_uri())
        else:
            for modules in [False,True]:
                verify(browser,modules)
        browser.close()
