"""M37 : une image par une lentille, réglée, tracée rayon par rayon et déplacée à la souris."""
from playwright.sync_api import expect
from temoins_u01 import isolated_context
from barrette_u07 import saved

def check_lens(browser, url, out=None):
    errors = []; ctx = isolated_context(browser, ecran=True, viewport={'width':1366,'height':768}); g = ctx.new_page()
    g.on('pageerror', lambda e: errors.append(str(e))); g.goto(url)
    go = lambda i: g.locator('#'+i).evaluate('e=>e.click()')
    mount = lambda: next(i['mount'] for i in saved(g)['pages'][0]['document']['items'] if i.get('mount'))
    text = lambda: ' | '.join(g.locator('#mountStage text').all_text_contents())
    go('mountMode'); go('mountOptics')
    if g.locator('#pageAsk').count(): g.locator('#pageAsk button').last.click()
    # Feuille vide : la fenêtre crée la lentille et l’objet
    go('mountOpticConstruction'); expect(g.locator('#dialogTitle')).to_have_text('Image par une lentille')
    result = g.locator('#imageResult'); expect(result).to_have_text('Image réelle · renversée · de même taille (γ = −1)')
    g.fill('[name=position]', '-60'); expect(result).to_have_text('Image virtuelle · droite · agrandie (γ = 2,5)')
    g.fill('[name=position]', '-100'); expect(result).to_contain_text('infini')
    g.fill('[name=position]', '-150'); g.click('#confirm'); expect(g.locator('#dialog')).to_be_hidden()
    assert 'Image réelle · renversée · agrandie (γ = −2)' in text() and 'F′' in text() and 'sens positif' in text(), text()
    if out: g.wait_for_timeout(300); g.screenshot(path=out/'image-lentille.png')
    m = mount(); assert [n['key'] for n in m['nodes']] == ['converge','rayObject','opticStudy'] and m['nodes'][2]['study']['rays'] == 3
    # Rayon par rayon depuis la petite barre
    count = lambda: mount()['nodes'][2]['study']['rays']
    following = g.locator('#objectBar button, .object-bar button, button').filter(has_text='Rayon suivant').first
    following.click(); assert count() == 1; assert 'renversée' not in text()
    following.click(); assert count() == 2; assert 'renversée' in text()
    following.click(); assert count() == 3
    # Glisser l’objet : l’image change pendant le geste, et l’objet reste sur l’axe
    identifier = m['nodes'][1]['id']; box = g.locator(f'[data-mount-node="{identifier}"]').first.bounding_box(); x, y = box['x']+box['width']/2, box['y']+box['height']/2
    scale = g.evaluate("()=>document.querySelector('#mountStage').getScreenCTM().a")
    g.mouse.move(x, y); g.mouse.down(); g.mouse.move(x+40*scale, y+6, steps=4); g.mouse.move(x+90*scale, y+9, steps=5)
    assert 'Image virtuelle · droite' in text(), text(); g.mouse.up()
    after = mount()['nodes']; assert abs(after[1]['y']-after[0]['y']) < 1e-6 and after[1]['x'] > m['nodes'][1]['x']+50, after[1]
    # Une deuxième demande règle la même image, sans en ajouter une
    go('opticsStudyAdd'); g.fill('[name=focal]', '-80'); g.fill('[name=position]', '-160'); g.click('#confirm')
    after = mount()['nodes']; assert [n['key'] for n in after] == ['diverge','rayObject','opticStudy'] and after[0]['optics']['focal'] == -80, after
    assert 'Image virtuelle · droite · réduite' in text(), text(); g.keyboard.press('Control+z'); assert mount()['nodes'][0]['key'] == 'converge'
    ctx.close(); assert not errors, errors
    print('M37 OK · image réglée, tracée rayon par rayon et suivie à la souris', flush=True)

if __name__ == '__main__':
    import sys
    from pathlib import Path
    from playwright.sync_api import sync_playwright
    Path('/tmp/vues').mkdir(exist_ok=True)
    with sync_playwright() as p:
        browser = getattr(p, sys.argv[2] if len(sys.argv) > 2 else 'chromium').launch()
        check_lens(browser, Path(sys.argv[1]).resolve().as_uri(), Path('/tmp/vues')); browser.close()
