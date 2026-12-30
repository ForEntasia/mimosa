"""M36 : du schéma au résultat chiffré, sans changer de vue."""
from playwright.sync_api import expect
from temoins_u01 import isolated_context
from barrette_u07 import saved

def check_studies(browser, url, out=None):
    errors = []; ctx = isolated_context(browser, ecran=True, viewport={'width':1900,'height':900}); g = ctx.new_page()
    g.on('pageerror', lambda e: errors.append(str(e))); g.goto(url)
    for i in ('mountMode','mountElectrical'): g.locator('#'+i).evaluate('e=>e.click()')
    texts = lambda: g.locator('#mountStage text').all_text_contents()
    g.click('[data-id=calculs]'); study = lambda name: g.locator('.study-tree button', has_text=name)
    expect(study('Calculer U et I')).to_have_attribute('aria-disabled', 'true'); study('Calculer U et I').click(force=True); expect(g.locator('#statusText')).to_contain_text('pas encore de circuit'); expect(g.locator('#dialog')).to_be_hidden()
    # Un diviseur posé depuis la bibliothèque change le tri
    g.click('[data-id=insert]'); g.fill('#librarySearch', 'diviseur de tension'); g.click('.library-types >> text="Modèles"'); g.locator('.library-card button').first.click()
    choice = g.locator('.library-choice button')
    if choice.count(): choice.first.click()
    if g.locator('#mountUseTemplate').is_visible(): g.click('#mountUseTemplate')
    g.click('[data-id=calculs]'); expect(study('Calculer U et I')).not_to_have_attribute('aria-disabled', 'true'); expect(study('Équations différentielles')).to_have_attribute('aria-disabled', 'true')
    assert g.locator('.study-tree button').first.inner_text() == 'Calculer U et I…'
    # Sans valeurs, Mimosa dit laquelle manque
    study('Écrire U et I').click(); g.click('#confirm'); g.wait_for_timeout(200)
    if g.locator('#dialog').is_visible(): g.keyboard.press('Escape')
    mount = lambda: next(i['mount'] for i in saved(g)['pages'][0]['document']['items'] if i.get('mount'))
    for label, value in (('E','12 V'),('R₁','1 kΩ'),('R₂','2 kΩ')):
        node = next(n for n in mount()['nodes'] if n['label'] == label); b = g.locator(f'[data-mount-node="{node["id"]}"]').first.bounding_box()
        g.mouse.click(b['x']+b['width']/2, b['y']+b['height']/2); g.fill('#mountValue', value); g.press('#mountValue', 'Tab')
    study('Écrire U et I').click(); g.click('#confirm'); expect(g.locator('#dialog')).to_be_hidden()
    assert {'U = 12 V','U = 4 V','U = 8 V'} <= set(texts()) and texts().count('I = 4 mA') == 3, texts()
    if out: g.keyboard.press('Escape'); g.wait_for_timeout(300); g.screenshot(path=out/'u-et-i.png')
    g.click('[data-id=calculs]')
    # Changer une valeur met le schéma à jour ; relancer la commande retire les valeurs
    node = next(n for n in mount()['nodes'] if n['label'] == 'R₂'); body = g.locator(f'[data-mount-node="{node["id"]}"]').first
    g.locator('#mountStage').click(position={'x':80,'y':700})
    b = body.bounding_box(); g.mouse.click(b['x']+b['width']/2, b['y']+b['height']/2); g.fill('#mountValue', '3 kΩ'); g.press('#mountValue', 'Tab')
    assert {'U = 9 V','U = 3 V'} <= set(texts()), texts()
    study('Écrire U et I').click(); assert not [t for t in texts() if t.startswith('U = ')], texts(); assert 'readings' not in mount()
    ctx.close(); assert not errors, errors
    print('M36 OK · études triées, raisons, U et I sur le schéma', flush=True)

if __name__ == '__main__':
    import sys
    from pathlib import Path
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = getattr(p, sys.argv[2] if len(sys.argv) > 2 else 'chromium').launch()
        check_studies(browser, Path(sys.argv[1]).resolve().as_uri(), Path('/tmp/vues')); browser.close()
