"""M76 : un schéma de cours garde les objets qu’il ne connaît pas."""
import json
from playwright.sync_api import expect
from temoins_u01 import isolated_context

def check_unknown_course(browser, url):
    ctx = isolated_context(browser, ecran=True, viewport={'width':1366,'height':768}, accept_downloads=True); g = ctx.new_page(); errors = []
    g.on('pageerror', lambda e: errors.append(str(e))); g.goto(url)
    page = {'id':'p','paper':'A4','orientation':'portrait','margin':12,'document':{'version':1,'title':'t','atoms':[],'bonds':[],'items':[]},
            'schema':{'version':3,'futur':{'a':1},'objets':[{'t':'texte','x':0,'y':0,'l':'connu'},{'t':'objetFutur','x':5,'secret':'gardé'}]}}
    data = {'format':'orbital-project','version':1,'active':'p','pages':[page]}
    g.set_input_files('#fileInput', {'name':'futur.orbproj','mimeType':'application/json','buffer':json.dumps(data).encode()})
    expect(g.locator('#statusText')).to_have_text('Projet importé')
    for i in ('mountMode','mountSchemas'): g.locator('#'+i).evaluate('e=>e.click()')
    g.wait_for_selector('#schemasWait', state='hidden'); frame = next(f for f in g.frames if f.parent_frame)
    frame.evaluate("()=>{doc.push(mk('texte',{x:80,y:80,l:'ajout'}));commit()}"); g.wait_for_timeout(500)
    with g.expect_download() as saved: g.locator('#save').evaluate('e=>e.click()')
    schema = json.loads(saved.value.path().read_bytes())['pages'][0]['schema']
    assert schema['futur'] == {'a':1} and {'t':'objetFutur','x':5,'secret':'gardé'} in schema['objets'] and len(schema['objets']) == 3, schema
    ctx.close(); assert not errors, errors
    print('M76 OK · objets et champs inconnus gardés dans les schémas de cours', flush=True)

if __name__ == '__main__':
    import sys
    from pathlib import Path
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = p.chromium.launch(); check_unknown_course(browser, Path(sys.argv[1]).resolve().as_uri()); browser.close()
