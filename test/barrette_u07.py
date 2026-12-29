"""M19 : la petite barre près de l’objet, dans les ateliers, sans le couvrir."""
import json
from playwright.sync_api import expect
from temoins_u01 import isolated_context

# La barre suit l’affichage : attendre l’image suivante avant de la lire
NEXT_FRAME = "()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(done,30))))"
NAMES = "l=>l.map(b=>b.textContent||b.getAttribute('aria-label'))"
COVER = """sel=>{const b=document.querySelector('#objectBar').getBoundingClientRect();
  return [...document.querySelectorAll(sel)].some(n=>{const r=n.getBoundingClientRect();return r.left<b.right&&b.left<r.right&&r.top<b.bottom&&b.top<r.bottom})}"""

def saved(g):
    g.wait_for_timeout(450)
    return json.loads(g.evaluate("localStorage.getItem('mimosa-project-v3')"))

def mount_of(g):
    project = saved(g)
    page = next(p for p in project['pages'] if p['id'] == project['active'])
    return [i['mount'] for i in page['document']['items'] if i.get('mount')][-1]

def check_object_bar(browser, url, out=None):
    errors = []
    for ecran in (True, False):
        ctx = isolated_context(browser, ecran=ecran, viewport={'width':1366,'height':768}); g = ctx.new_page()
        g.on('pageerror', lambda e: errors.append(str(e))); g.goto(url)
        bar = g.locator('#objectBar'); names = lambda: g.evaluate(NEXT_FRAME) or g.locator('#objectBar .object-row button').evaluate_all(NAMES)
        go = lambda i: g.locator('#'+i).evaluate('e=>e.click()')
        press = lambda name: g.locator('#objectBar .object-row button', has_text=name).click()
        # Structure : atome puis liaison
        g.keyboard.press('v'); expect(bar).to_be_hidden()
        spot = lambda kind: g.evaluate("""k=>{const r=document.querySelectorAll('#scene [data-kind='+k+']')[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}""", kind)
        g.mouse.click(*spot('atom')); expect(bar).to_be_visible()
        assert names() == ['Dupliquer','Couleur','Supprimer'], names()
        g.keyboard.press('Escape'); expect(bar).to_be_hidden()
        g.mouse.click(*spot('bond')); expect(bar).to_be_visible()
        assert names() == ['Style…','Inverser','Couleur','Supprimer'], names()
        press('Couleur'); g.locator('#objectBar .swatch').nth(1).click(); assert '#be3044' in json.dumps(saved(g))
        if out: g.screenshot(path=out/f'barre-structure-{int(ecran)}.png')
        # Échap ferme les couleurs, puis la sélection
        press('Couleur'); expect(g.locator('.object-choices')).to_be_visible()
        g.keyboard.press('Escape'); expect(g.locator('.object-choices')).to_be_hidden(); expect(bar).to_be_visible()
        g.keyboard.press('Escape'); expect(bar).to_be_hidden()
        # Montages : une pièce, plusieurs, une copie
        go('mountMode'); go('mountElectrical')
        if ecran: g.click('[data-id=insert]')
        stage = g.locator('#mountStage')
        for x in (300, 460):
            g.locator('[data-mount-choice="resistor"]').first.evaluate('e=>e.click()'); stage.click(position={'x':x,'y':260 if x == 300 else 330})
        assert len(mount_of(g)['nodes']) == 2
        expect(bar).to_be_visible(); assert names() == ['Tourner','Dupliquer','Couleur','Supprimer'], names()
        chosen = '#mountScene g[data-mount-node]:last-of-type'
        press('Tourner'); assert [n['turn'] or n.get('angle') for n in mount_of(g)['nodes']][-1]
        assert not g.evaluate("()=>{const b=document.querySelector('#objectBar').getBoundingClientRect(),h=document.querySelector('[data-mount-rotate]').getBoundingClientRect();return h.left<b.right&&b.left<h.right&&h.top<b.bottom&&b.top<h.bottom}"), 'La barre couvre la poignée'
        press('Couleur'); g.locator('#objectBar .swatch').nth(3).click()
        assert mount_of(g)['nodes'][-1]['paint']['color'] == '#007657'
        if out: g.screenshot(path=out/f'barre-montage-{int(ecran)}.png')
        press('Couleur'); g.locator('#objectBar .object-choices button').first.click()
        assert 'paint' not in mount_of(g)['nodes'][-1]
        g.keyboard.press('Control+a'); assert names() == ['Tourner','Aligner','Grouper','Dupliquer','Couleur','Supprimer'], names()
        press('Aligner'); g.locator('#objectBar .object-choices button', has_text='Au milieu').click()
        ys = {round(n['y'], 3) for n in mount_of(g)['nodes']}; assert len(ys) == 1, ys
        press('Grouper'); assert len(mount_of(g)['groups']) == 1; assert 'Grouper' not in names(), names()
        press('Dupliquer'); assert len(mount_of(g)['nodes']) == 4
        press('Supprimer'); assert len(mount_of(g)['nodes']) == 2; expect(bar).to_be_hidden()
        # Un vecteur : style et sens
        go('mountMechanics'); go('mountForce')
        box = stage.bounding_box(); g.mouse.move(box['x']+320, box['y']+220); g.mouse.down(); g.mouse.move(box['x']+450, box['y']+300, steps=4); g.mouse.up()
        if not mount_of(g)['links']:
            stage.click(position={'x':450,'y':300})
        link = mount_of(g)['links'][-1]; g.keyboard.press('v')
        g.mouse.click(box['x']+385, box['y']+260); expect(bar).to_be_visible()
        assert names()[:2] == ['Style…','Inverser'], names()
        press('Inverser'); after = mount_of(g)['links'][-1]; assert (after['a'], after['b']) == (link['b'], link['a'])
        # Rien pendant un geste, ni en vue propre
        g.mouse.move(box['x']+385, box['y']+260); go('cleanView'); expect(bar).to_be_hidden(); go('cleanView')
        ctx.close()
    assert not errors, errors
    print('M19 OK · barre près de l’objet, couleurs, alignement et sens, dans les deux écrans', flush=True)

if __name__ == '__main__':
    import sys
    from pathlib import Path
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = getattr(p, sys.argv[2] if len(sys.argv) > 2 else 'chromium').launch()
        out = Path('/tmp/vues'); out.mkdir(exist_ok=True)
        check_object_bar(browser, Path(sys.argv[1]).resolve().as_uri(), out); browser.close()
