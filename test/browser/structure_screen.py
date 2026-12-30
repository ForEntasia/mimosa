"""Structure garde son écran complet, les autres ateliers l’écran simplifié."""
from urllib.parse import unquote, urlparse
from playwright.sync_api import expect

def check_structure_screen(browser, url, out=None):
    errors = []
    ctx = browser.new_context(service_workers='block', viewport={'width':1440,'height':900}); g = ctx.new_page()
    g.on('pageerror', lambda e: errors.append(str(e)))
    # Chromium perd parfois le stockage d’un fichier local au rechargement : le choix se vérifie à une adresse web.
    ctx.route('http://localhost/', lambda route: route.fulfill(path=unquote(urlparse(url).path), content_type='text/html'))
    g.goto('http://localhost/')
    simple = lambda: g.evaluate("document.body.classList.contains('ecran')")

    def full():
        assert not simple()
        for name in ('Doublets', 'Charge formelle', 'Tracer une chaîne carbonée', 'Liaison stéréochimique', 'Éthyle · Et', 'Nitro · NO₂'):
            expect(g.get_by_role('button', name=name).first).to_be_visible()
        for name in ('#spatial', '#polarity', '#infrared', '#predict', '#objectColors', '#stereoOverlay'):
            expect(g.locator(name)).to_be_visible()

    full()
    for _ in range(2):
        g.click('#drawMode'); assert simple()
        for name in ('Dessin', 'Électricité', 'Optique', 'Schémas de cours'):
            g.click('#screenAtelier'); g.locator('#screenAteliers button', has_text=name).first.click(); assert simple(), name
            expect(g.locator('#screenAtelier')).to_contain_text(name)
        g.locator('#screenRail [data-id=insert]').click(); expect(g.locator('#screenLibrary')).to_be_visible()
        g.click('#screenAtelier'); g.locator('#screenAteliers button', has_text='Structure').click(); full()
        expect(g.locator('#screenSide')).to_have_count(0)

    spot = g.evaluate("()=>{const r=document.querySelector('#scene [data-kind=atom]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
    g.keyboard.press('v'); g.mouse.dblclick(*spot); g.mouse.click(*spot, button='right')
    expect(g.locator('.context-title')).to_have_text('Sélection · 26'); g.keyboard.press('Escape')

    menu = lambda text: (g.locator('#menus button', has_text='Affichage').first.click(), g.locator('#menus button', has_text=text).first.click())
    menu('Écran simplifié'); assert simple()
    g.reload(); assert simple()
    g.click('#screenMenu'); g.locator('#screenMenus summary', has_text='Affichage').click()
    g.locator('#screenMenus button', has_text='Revenir à l’ancien écran').click(); full()
    g.reload(); full()
    g.click('#drawMode'); assert simple()
    assert not errors, errors
    ctx.close()
    print('Structure OK · écran complet, écran simplifié ailleurs')

if __name__ == '__main__':
    import sys
    from pathlib import Path
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = getattr(p, sys.argv[1]).launch(); check_structure_screen(browser, Path(sys.argv[2]).resolve().as_uri()); browser.close()
