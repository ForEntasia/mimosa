"""M38 : le plan incliné a son bilan des forces, de la feuille aux équations."""
from playwright.sync_api import expect
from temoins_u01 import isolated_context
from barrette_u07 import saved

def check_balance(browser, url, out=None):
    errors = []; ctx = isolated_context(browser, ecran=True, viewport={'width':1600,'height':900}); g = ctx.new_page()
    g.on('pageerror', lambda e: errors.append(str(e))); g.goto(url)
    for i in ('mountMode','mountMechanics'): g.locator('#'+i).evaluate('e=>e.click()')
    g.locator('#mountForceBalance').evaluate('e=>e.click()'); expect(g.locator('#dialog')).to_be_hidden(); expect(g.locator('#statusText')).to_contain_text('Pose d’abord un solide')
    g.click('[data-id=insert]'); g.fill('#librarySearch', 'bloc sur pente'); g.click('.library-types >> text="Modèles"'); g.locator('.library-card button').first.click()
    if g.locator('.library-choice button').count(): g.locator('.library-choice button').first.click()
    if g.locator('#mountUseTemplate').is_visible(): g.click('#mountUseTemplate')
    g.click('[data-id=calculs]'); g.locator('#screenCalculs .command-tree button', has_text='Bilan des forces').click()
    text = g.locator('#balanceText'); expect(text).to_contain_text('m ax = m g sin α'); expect(text).to_contain_text('Donc N = m g cos α')
    g.locator('#balanceForces label', has_text='Frottement').locator('input').check(); expect(text).to_contain_text('m g sin α − f')
    g.select_option('[name=motion]', 'still'); expect(text).to_contain_text('Sur x · 0 = m g sin α − f')
    g.check('[name=axes]'); g.check('[name=write]')
    if out: g.screenshot(path=out/'bilan-fenetre.png')
    g.click('#confirm'); expect(g.locator('#dialog')).to_be_hidden()
    mount = next(i['mount'] for i in saved(g)['pages'][0]['document']['items'] if i.get('mount'))
    assert [l['mechanical']['label'] for l in mount['links'] if l.get('mechanical')] == ['P','N','f','x','y'], mount['links']
    g.wait_for_timeout(300)
    if out: g.screenshot(path=out/'bilan.png')
    # Tout s’annule d’un coup
    g.keyboard.press('Control+z'); mount = next(i['mount'] for i in saved(g)['pages'][0]['document']['items'] if i.get('mount')); assert len([l for l in mount['links'] if l.get('mechanical')]) == 2
    ctx.close(); assert not errors, errors
    print('M38 OK · système, forces, repère, équations et dessin', flush=True)

if __name__ == '__main__':
    import sys
    from pathlib import Path
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = getattr(p, sys.argv[2] if len(sys.argv) > 2 else 'chromium').launch()
        check_balance(browser, Path(sys.argv[1]).resolve().as_uri(), Path('/tmp/vues')); browser.close()
