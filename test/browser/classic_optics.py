"""Symboles classiques d'optique : trouver, poser, basculer, exporter, rouvrir."""
from playwright.sync_api import expect
from support import isolated_context
from object_bar import mount_of

def check_classic_optics(browser, url, out=None):
    errors = []; ctx = isolated_context(browser, ecran=True, viewport={'width':1366,'height':768}, accept_downloads=True); g = ctx.new_page()
    g.on('pageerror', lambda e: errors.append(str(e))); g.goto(url)
    go = lambda i: g.locator('#'+i).evaluate('e=>e.click()')
    drawings = lambda: [n.get('drawing') for n in mount_of(g)['nodes']]
    go('mountMode'); go('mountOptics'); g.click('#libraryToggle')
    stage = g.locator('#mountStage')
    g.fill('#librarySearch', 'double flèche')
    card = g.locator('#mountSymbols [data-mount-choice="classicConverge"]').first; expect(card).to_be_visible(); card.click()
    stage.hover(position={'x':200,'y':150}); stage.click(position={'x':200,'y':150})
    node = mount_of(g)['nodes'][0]; assert (node['key'], node['drawing']) == ('converge','classic'), node
    piece = g.locator(f'#mountScene [data-mount-node="{node["id"]}"]').first
    assert 'Photonics' not in piece.inner_html()
    g.fill('#librarySearch', 'miroir concave')
    g.locator('#mountSymbols [data-mount-choice="concave"]').first.click(); stage.click(position={'x':400,'y':150}); g.keyboard.press('Escape')
    assert drawings() == ['classic', None], drawings()
    go('mountOpticalDrawing'); assert drawings() in (['classic','classic'],), drawings()
    if out: g.screenshot(path=out/'classique.png')
    g.keyboard.press('Escape'); go('mountOpticalDrawing'); assert drawings() == [None, None], drawings()
    g.keyboard.press('Control+z'); assert drawings() == ['classic','classic'], drawings()
    g.mouse.dblclick(*(lambda b: (b['x']+b['width']/2, b['y']+b['height']/2))(g.locator(f'#mountScene [data-mount-node="{mount_of(g)["nodes"][1]["id"]}"]').first.bounding_box()))
    expect(g.locator('#dialog')).to_be_visible(); g.select_option('[name=drawing]', 'gauss'); g.click('#confirm')
    assert drawings() == ['classic','gauss'], drawings()
    go('mountOpticConstruction'); g.click('#confirm'); expect(g.locator('#dialog')).to_be_hidden()
    lenses = [n for n in mount_of(g)['nodes'] if n['key'] == 'converge']; assert lenses and all(n.get('drawing') == 'classic' for n in lenses), lenses
    if out: g.wait_for_timeout(300); g.screenshot(path=out/'construction-classique.png')
    with g.expect_download() as pending: go('mountExport')
    text = open(pending.value.path(), encoding='utf-8').read(); assert '<svg' in text and 'NaN' not in text
    ctx.close(); assert not errors, errors
    print('Symboles classiques OK · double flèche trouvée, posée, basculée, construite et exportée', flush=True)

if __name__ == '__main__':
    import sys
    from pathlib import Path
    from playwright.sync_api import sync_playwright
    Path('/tmp/vues').mkdir(exist_ok=True)
    with sync_playwright() as p:
        browser = getattr(p, sys.argv[2] if len(sys.argv) > 2 else 'chromium').launch()
        check_classic_optics(browser, Path(sys.argv[1]).resolve().as_uri(), Path('/tmp/vues')); browser.close()
