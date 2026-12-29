"""M26 et M27 : poser en série, tourner en main, insérer sur un fil, trouver les symboles courants."""
from playwright.sync_api import expect
from temoins_u01 import isolated_context
from barrette_u07 import mount_of

def check_place(browser, url, out=None):
    errors = []
    ctx = isolated_context(browser, ecran=True, viewport={'width':1366,'height':768}); g = ctx.new_page()
    g.on('pageerror', lambda e: errors.append(str(e))); g.goto(url)
    go = lambda i: g.locator('#'+i).evaluate('e=>e.click()')
    go('mountMode'); go('mountElectrical'); g.click('[data-id=insert]')
    stage = g.locator('#mountStage'); drawers = lambda: g.locator('#mountSymbols details[open]>summary').all_inner_texts()
    # Huit symboles courants visibles sans défiler, le reste fermé
    assert drawers() == ['Symboles courants'], drawers()
    cards = g.locator('#mountSymbols details[open] [data-mount-choice]'); assert cards.count() == 8
    assert g.evaluate("()=>[...document.querySelectorAll('#mountSymbols details[open] [data-mount-choice]')].every(b=>b.getBoundingClientRect().bottom<=innerHeight)")
    if out: g.screenshot(path=out/'tiroirs.png')
    # Trois résistances en trois clics, Maj enfoncée
    pick = lambda key: g.locator(f'#mountSymbols details[open] [data-mount-choice="{key}"]').first.click()
    pick('resistor'); g.keyboard.down('Shift')
    for x in (150, 270, 390): stage.click(position={'x':x,'y':150})
    g.keyboard.up('Shift')
    nodes = mount_of(g)['nodes']; assert [n['label'] for n in nodes] == ['R1','R2','R3'], nodes
    expect(stage).to_have_attribute('data-tool', 'place')
    # R tourne le symbole en main, Échap le range
    stage.hover(position={'x':250,'y':300})
    for _ in range(3): g.keyboard.press('r')
    stage.click(position={'x':250,'y':300}); last = mount_of(g)['nodes'][-1]
    assert last['turn'] == 1, last
    assert drawers() == ['Récents','Symboles courants'], drawers()
    pick('capacitor'); g.keyboard.press('Escape'); expect(stage).to_have_attribute('data-tool', 'select')
    stage.click(position={'x':450,'y':420}); assert len(mount_of(g)['nodes']) == 4
    # Un fil entre R1 et R3, puis un condensateur posé dessus : en série, sans fenêtre
    g.keyboard.press('Control+a'); g.keyboard.press('Delete')
    pick('resistor'); g.keyboard.down('Shift'); stage.click(position={'x':120,'y':200}); stage.click(position={'x':460,'y':200}); g.keyboard.up('Shift'); g.keyboard.press('Escape')
    port = lambda n, i: g.locator('#mountScene [data-mount-port]').evaluate_all("(l,[id,i])=>{const r=l.find(p=>p.getAttribute('data-mount-node')===id&&p.getAttribute('data-mount-port')===String(i)).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", [n['id'], i])
    a, b = mount_of(g)['nodes']; p, q = port(a, 1), port(b, 0)
    g.mouse.move(*p); g.mouse.down(); g.mouse.move((p[0]+q[0])/2, p[1], steps=3); g.mouse.move(*q); g.mouse.up()
    assert len(mount_of(g)['links']) == 1
    pick('capacitor'); middle = ((p[0]+q[0])/2, (p[1]+q[1])/2); g.mouse.move(middle[0], middle[1]+60); g.mouse.move(*middle)
    if out: g.screenshot(path=out/'sur-un-fil.png')
    g.mouse.click(*middle); expect(g.locator('#dialog')).to_be_hidden()
    data = mount_of(g); assert len(data['links']) == 2 and data['nodes'][-1]['key'] == 'capacitor', (g.locator('#statusText').inner_text(), data)
    g.keyboard.press('Control+z'); assert len(mount_of(g)['links']) == 1
    # Glisser depuis la bibliothèque jusqu’au fil
    if browser.browser_type.name == 'chromium':
        card = g.locator('#mountSymbols details[open] [data-mount-choice="inductor"]').first.bounding_box()
        g.mouse.move(card['x']+30, card['y']+30); g.mouse.down(); g.mouse.move(middle[0]-40, middle[1]+30, steps=4); g.mouse.move(*middle, steps=3); g.wait_for_timeout(200); g.mouse.move(middle[0]+1, middle[1]); g.mouse.up()
        data = mount_of(g); assert len(data['links']) == 2 and data['nodes'][-1]['key'] == 'inductor', (g.locator('#statusText').inner_text(), data)
    # Favoris d’abord, et un tiroir ouvert le reste
    g.locator('#mountSymbols details[open] [data-mount-favorite="ac"]').first.click()
    assert drawers()[0] == 'Favoris', drawers()
    g.locator('#mountSymbols summary', has_text='Capacités').click(); g.locator('#mountSymbols details[open] [data-mount-favorite="polarcap"]').first.click()
    assert 'Capacités' in drawers(), drawers()
    # Une borne au centre d’une lentille : un clic choisit la pièce, un double-clic l’ouvre, aucun lien ne part
    go('mountOptics'); pick('converge'); stage.click(position={'x':300,'y':300}); g.wait_for_timeout(700)
    x, y = g.locator('#mountScene [data-mount-port="2"]').evaluate('n=>{const r=n.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')
    g.keyboard.press('Escape'); g.mouse.click(x, y); g.wait_for_timeout(700); g.mouse.click(x, y); g.wait_for_timeout(700)
    assert 'borne compatible' not in g.locator('#mountHint').inner_text(), g.locator('#mountHint').inner_text()
    g.mouse.dblclick(x, y); expect(g.locator('#dialog')).to_be_visible()
    ctx.close()
    assert not errors, errors
    print('M26 M27 OK · pose en série, rotation en main, insertion sur un fil, huit symboles courants', flush=True)

if __name__ == '__main__':
    import sys
    from pathlib import Path
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = getattr(p, sys.argv[2] if len(sys.argv) > 2 else 'chromium').launch()
        check_place(browser, Path(sys.argv[1]).resolve().as_uri(), Path('/tmp/vues')); browser.close()
