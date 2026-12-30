"""M57 : dix photos lourdes, enregistrées, relues, perdues puis conservées en référence."""
import base64, json, os, struct, zlib
from playwright.sync_api import expect
from temoins_u01 import isolated_context

def photo(size=760):
    rows = b''.join(b'\0'+os.urandom(size*3) for _ in range(size))
    part = lambda t, d: struct.pack('>I', len(d))+t+d+struct.pack('>I', zlib.crc32(t+d))
    return 'data:image/png;base64,'+base64.b64encode(b'\x89PNG\r\n\x1a\n'+part(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0))+part(b'IDAT', zlib.compress(rows, 0))+part(b'IEND', b'')).decode()

def check_images(browser, url):
    errors = []; ctx = isolated_context(browser, viewport={'width':1366,'height':768}, accept_downloads=True); g = ctx.new_page()
    g.on('pageerror', lambda e: errors.append(str(e))); g.goto(url)
    raw = lambda: g.evaluate("localStorage.getItem('mimosa-project-v3')")
    photos = [photo() for _ in range(10)]
    doc = {'title':'Photos', 'atoms':[], 'bonds':[], 'items':[{'id':f'p{i}','type':'shape','style':'image','x':(i%5)*110,'y':i//5*110,'x2':(i%5)*110+100,'y2':i//5*110+100,'image':data} for i, data in enumerate(photos)]}
    page = lambda i, d, **more: {'id':i,'paper':'A4','orientation':'portrait','margin':12,'document':d,**more}
    course = {'objets':[{'t':'image','x':100,'y':100,'w2':90,'h':90,'im':'photo1'}], 'images':{'photo1':photos[0]}}
    project = {'format':'orbital-project','version':1,'active':'a','pages':[page('a', {'format':'orbital','version':1,**doc}), page('b', {'format':'orbital','version':1,'title':'Cours','atoms':[],'bonds':[],'items':[]}, schema=course)]}
    g.set_input_files('#fileInput', {'name':'photos.orbproj','mimeType':'application/json','buffer':json.dumps(project).encode()})
    expect(g.locator('#statusText')).to_have_text('Projet importé', timeout=30000); expect(g.locator('#scene image')).to_have_count(10)
    kept = g.evaluate("async()=>{try{return await new Promise((ok,ko)=>{const r=indexedDB.open('controle');r.onsuccess=()=>ok(true);r.onerror=()=>ko()})}catch{return false}}")
    if not kept: ctx.close(); print('M57 · pas de grande réserve dans ce navigateur, images gardées dans le fichier', flush=True); return
    g.wait_for_function("()=>document.querySelector('#saved').textContent.includes('Sauvegarde locale')&&document.querySelector('#storageWarning').hidden&&Object.values(localStorage).some(v=>v.includes('mimosa-image:'))", timeout=60000)
    text = raw(); assert 'data:image/png' not in text and len(text) < 20000, len(text)
    # Après rechargement, chaque photo est la même
    g.reload(); expect(g.locator('#scene image')).to_have_count(10, timeout=30000)
    assert sorted(g.locator('#scene image').evaluate_all("l=>l.map(e=>e.getAttribute('href'))")) == sorted(photos)
    with g.expect_download(timeout=60000) as save: g.locator('#save').evaluate('e=>e.click()')
    saved = json.loads(save.value.path().read_bytes()); assert [i['image'] for i in saved['pages'][0]['document']['items']] == photos and saved['pages'][1]['schema']['images'] == {'photo1':photos[0]}
    # La réserve disparaît : la place reste marquée, la référence reste dans la sauvegarde
    g.evaluate("()=>new Promise((ok,ko)=>{const r=indexedDB.open('mimosa-images');r.onsuccess=()=>{const t=r.result.transaction('images','readwrite');t.objectStore('images').clear();t.oncomplete=()=>{r.result.close();ok()};t.onerror=ko}})")
    g.reload(); expect(g.locator('#scene text', has_text='Image introuvable')).to_have_count(10, timeout=30000)
    g.fill('#title', 'Photos perdues'); g.press('#title', 'Tab'); g.wait_for_function("()=>Object.values(localStorage).some(v=>v.includes('Photos perdues'))")
    assert raw().count('mimosa-image:') == 11, raw().count('mimosa-image:')
    ctx.close(); assert not errors, errors
    # Ancien travail : copie proposée avant tout rangement
    ctx = isolated_context(browser, viewport={'width':1366,'height':768}, accept_downloads=True); g = ctx.new_page(); g.on('pageerror', lambda e: errors.append(str(e))); g.goto(url)
    small = photo(60); project['pages'] = [page('a', {'format':'orbital','version':1,'title':'Ancien','atoms':[],'bonds':[],'items':[{**doc['items'][0],'image':small}]})]
    key = g.evaluate("()=>{document.querySelector('#title').dispatchEvent(new Event('change'));dispatchEvent(new Event('pagehide'));return Object.keys(localStorage).find(k=>localStorage.getItem(k).startsWith('{\"format\":\"orbital-project\"'))}")
    ctx.add_init_script(f"if(!sessionStorage.getItem('fait')){{sessionStorage.setItem('fait','1');localStorage.setItem({json.dumps(key)},{json.dumps(json.dumps(project))});sessionStorage.removeItem('mimosa-filet')}}")
    g.reload(); expect(g.locator('#title')).to_have_value('Ancien'); g.fill('#title', 'Nouveau'); g.press('#title', 'Tab')
    g.wait_for_function("k=>{const v=localStorage.getItem(k);return v.includes('Nouveau')&&v.includes('mimosa-image:')}", arg=key, timeout=30000)
    g.keyboard.press('Control+k'); g.keyboard.type('versions du projet'); g.keyboard.press('Enter')
    expect(g.locator('#storageUse')).to_contain_text('1 image rangée à part')
    with g.expect_download() as old: g.locator('#storageUse button', has_text='ancien travail').click()
    old = json.loads(old.value.path().read_bytes()); assert old['pages'][0]['document']['title'] == 'Ancien' and old['pages'][0]['document']['items'][0]['image'] == small
    ctx.close(); assert not errors, errors
    print('M57 OK · dix photos enregistrées, relues, références gardées, ancien travail copié', flush=True)

if __name__ == '__main__':
    import sys
    from pathlib import Path
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = getattr(p, sys.argv[2] if len(sys.argv) > 2 else 'chromium').launch()
        check_images(browser, Path(sys.argv[1]).resolve().as_uri()); browser.close()
