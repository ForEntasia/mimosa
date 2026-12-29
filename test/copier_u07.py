"""M28, M30 et M31 : relier sans accident, copier et coller partout, guides d’alignement."""
from playwright.sync_api import expect
from temoins_u01 import isolated_context
from barrette_u07 import mount_of, saved

def check_copy(browser, url, out=None):
    errors = []
    ctx = isolated_context(browser, ecran=True, viewport={'width':1366,'height':768}); g = ctx.new_page()
    g.on('pageerror', lambda e: errors.append(str(e))); g.goto(url)
    go = lambda i: g.locator('#'+i).evaluate('e=>e.click()')
    def doc():
        project = saved(g)
        return next(p for p in project['pages'] if p['id'] == project['active'])['document']
    # Structure : R tourne plusieurs atomes, mais reste l’outil Cycle pour un atome seul ou sans sélection
    places = lambda: [(round(a['x'], 2), round(a['y'], 2)) for a in doc()['atoms']]
    ring = lambda: g.locator('[data-tool=ring]').get_attribute('aria-pressed')
    g.keyboard.press('Control+a'); g.keyboard.press('r'); turned = places(); assert ring() == 'false'
    g.keyboard.press('Control+z'); was = places(); assert was != turned
    g.keyboard.press('v'); g.keyboard.press('Escape'); g.keyboard.press('r'); assert places() == was and ring() == 'true'
    g.keyboard.press('v'); p = g.evaluate("()=>{const r=document.querySelector('#scene [data-kind=atom]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
    g.mouse.click(*p); g.keyboard.press('r'); assert places() == was and ring() == 'true'
    # Dessin : guide d’alignement, puis couper et coller sous la souris
    go('drawMode')
    g.keyboard.press('Control+a'); g.keyboard.press('Delete')
    box = g.locator('#stage').bounding_box(); at = lambda x, y: (box['x']+x, box['y']+y)
    def shape(a, b):
        g.locator('[data-draw-shape=rectangle]').evaluate('e=>e.click()'); g.mouse.move(*a); g.mouse.down(); g.mouse.move(*b, steps=4); g.mouse.up()
    shape(at(200,200), at(300,260)); shape(at(480,380), at(560,430)); g.keyboard.press('v')
    items = doc()['items']; assert len(items) == 2, items
    top = lambda i: min(i['y'], i['y2'])
    scale = g.evaluate("()=>Number(/scale\\(([\\d.]+)/.exec(document.querySelector('#view').getAttribute('transform'))[1])")
    # Amener le second rectangle presque à la hauteur du premier : il s’y colle et un trait paraît
    lift = (top(items[0])-top(items[1]))*scale; grab = at(484, 405)
    g.mouse.click(*at(700,120)); g.mouse.move(*grab); g.mouse.down(); g.mouse.move(grab[0]+30, grab[1]+lift/2, steps=3); g.mouse.move(grab[0]+30, grab[1]+lift+3, steps=3)
    expect(g.locator('#overlay [data-snap-axis=y]')).to_have_count(1)
    if out: g.screenshot(path=out/'guide.png')
    g.mouse.up(); a, b = doc()['items']
    marks = lambda i: (min(i['y'], i['y2']), (i['y']+i['y2'])/2, max(i['y'], i['y2']))
    assert any(abs(u-v) < .01 for u in marks(a) for v in marks(b)), (a, b)
    # Alt désactive l’aide pendant le geste
    grab = (grab[0]+30, grab[1]+lift)
    g.mouse.move(*grab); g.mouse.down(); g.keyboard.down('Alt'); g.mouse.move(grab[0], grab[1]+18, steps=3); g.mouse.move(grab[0], grab[1]+3, steps=3)
    expect(g.locator('#overlay [data-snap-axis]')).to_have_count(0); g.mouse.up(); g.keyboard.up('Alt')
    g.keyboard.press('Control+z')
    # R tourne le tracé choisi, comme dans les montages
    g.keyboard.press('Control+a'); g.keyboard.press('r'); assert all(i.get('rotation') or i.get('points') for i in doc()['items']), doc()['items']
    g.keyboard.press('Control+z')
    # Ctrl+D partout
    g.keyboard.press('Control+a'); g.keyboard.press('Control+d'); assert len(doc()['items']) == 4
    g.keyboard.press('Control+z')
    # Montages : couper, coller sous la souris
    go('mountMode'); go('mountElectrical'); g.click('[data-id=insert]'); stage = g.locator('#mountStage')
    pick = lambda key: g.locator(f'#mountSymbols details[open] [data-mount-choice="{key}"]').first.click()
    pick('resistor'); g.keyboard.down('Shift'); stage.click(position={'x':150,'y':150}); stage.click(position={'x':420,'y':150}); g.keyboard.up('Shift'); g.keyboard.press('Escape')
    first = lambda i: g.locator('#mountScene [data-mount-port]').evaluate_all("(l,[id,i])=>{const r=l.find(p=>p.getAttribute('data-mount-node')===id&&p.getAttribute('data-mount-port')===String(i)).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", i)
    n1, n2 = mount_of(g)['nodes']; p, q = first([n1['id'], 1]), first([n2['id'], 0])
    # Un clic sur une borne puis sur une autre ne crée rien avec Sélection
    g.mouse.click(*p); g.wait_for_timeout(600); g.mouse.click(*q); assert not mount_of(g)['links']
    g.keyboard.press('Escape'); g.mouse.move(*p); g.mouse.down(); g.mouse.move((p[0]+q[0])/2, p[1]+40, steps=3); expect(g.locator('[data-link-preview]').first).to_be_attached()
    g.mouse.move(*q, steps=3); expect(g.locator('[data-mount-link-target=ready]')).to_have_count(1); g.mouse.up(); assert len(mount_of(g)['links']) == 1
    # Fermer une boucle autour de R1 : l’aperçu prévient, puis le message
    r, s = first([n1['id'], 0]), first([n2['id'], 0])
    g.keyboard.press('Escape'); g.mouse.move(*r); g.mouse.down(); g.mouse.move(r[0]+20, r[1]+60, steps=3); g.mouse.move(*s, steps=4)
    expect(g.locator('[data-short-preview]')).to_have_text('Court-circuit · R1')
    if out: g.screenshot(path=out/'court-circuit.png')
    g.mouse.up(); expect(g.locator('#statusText')).to_contain_text('Court-circuit aux bornes de R1'); g.keyboard.press('Control+z')
    # Couper R2, puis coller sous la souris, deux fois
    body = g.locator(f'#mountScene g[data-mount-node="{n2["id"]}"]').first.bounding_box()
    g.keyboard.press('Escape'); g.mouse.click(body['x']+body['width']/2, body['y']+body['height']/2-2); g.keyboard.press('Control+x'); assert len(mount_of(g)['nodes']) == 1
    stage.hover(position={'x':300,'y':360}); g.keyboard.press('Control+v'); g.keyboard.press('Control+v')
    nodes = mount_of(g)['nodes']; assert len(nodes) == 3 and nodes[1]['y'] != nodes[2]['y'], nodes
    zone = stage.bounding_box(); now = g.locator(f'#mountScene g[data-mount-node="{nodes[1]["id"]}"]').first.bounding_box()
    assert abs(now['x']+now['width']/2-zone['x']-300) < 30 and abs(now['y']+now['height']/2-zone['y']-360) < 40, now
    # Ce montage collé dans Dessin : une image est proposée
    g.keyboard.press('Control+a'); g.keyboard.press('Control+c'); go('drawMode'); g.locator('#stage').focus(); g.wait_for_timeout(150)
    before = len(doc()['items']); g.keyboard.press('Control+v')
    expect(g.locator('#dialogTitle')).to_have_text('Coller en image'); g.click('#confirm')
    expect(g.locator('#statusText')).to_have_text('Image posée sur la feuille Dessin.')
    items = doc()['items']; assert len(items) == before+1 and items[-1]['style'] == 'image', items[-1]
    if out: g.screenshot(path=out/'image-collee.png')
    # Un montage de physique collé dans Schémas de cours devient des objets modifiables
    go('mountMode'); go('mountElectrical'); g.keyboard.press('Control+a'); g.keyboard.press('Control+c'); go('mountSchemas')
    g.wait_for_selector('#schemasWait', state='hidden'); frame = next(f for f in g.frames if f.parent_frame)
    count = lambda: frame.evaluate('doc.length')
    n = count(); frame.locator('#cv').focus(); g.keyboard.press('Control+v'); g.wait_for_timeout(200); assert count() > n
    # Couper et coller dans les schémas de cours, puis en image dans Optique
    frame.evaluate("()=>{doc=[mk('texte',{x:0,y:0,l:'a'})];sel=new Set([doc[0].id]);commit();render()}")
    g.keyboard.press('Control+x'); assert count() == 0
    g.keyboard.press('Control+v'); assert count() == 1
    go('mountOptics'); g.locator('#mountStage').focus(); g.keyboard.press('Control+v')
    expect(g.locator('#dialogTitle')).to_have_text('Coller en image'); g.click('#confirm')
    expect(g.locator('#statusText')).to_have_text('Image posée sur la feuille Dessin.')
    ctx.close()
    assert not errors, errors
    print('M28 M30 M31 OK · bornes, court-circuit, couper et coller partout, image entre ateliers, guides', flush=True)

if __name__ == '__main__':
    import sys
    from pathlib import Path
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = getattr(p, sys.argv[2] if len(sys.argv) > 2 else 'chromium').launch()
        check_copy(browser, Path(sys.argv[1]).resolve().as_uri(), Path('/tmp/vues')); browser.close()
