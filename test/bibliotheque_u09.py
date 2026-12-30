"""M77 et M25 : comptes par matière, usages, aperçu et « Mes schémas » dans le projet."""
import json
from pathlib import Path
from playwright.sync_api import expect
from temoins_u01 import isolated_context
from barrette_u07 import saved

def check_catalogue(browser, url, out=None):
    errors = []; ctx = isolated_context(browser, ecran=True, viewport={'width':1366,'height':768}); g = ctx.new_page()
    g.on('pageerror', lambda e: errors.append(str(e))); g.goto(url)
    number = lambda: int(''.join(c for c in g.inner_text('.library-count').split('résultat')[0] if c.isdigit()))
    g.click('[data-id=insert]'); g.wait_for_function("()=>document.querySelector('#schemasFrame')?.contentWindow?.Atelier"); g.wait_for_timeout(800)
    # Aucun modèle ne manque, matière par matière, par rapport à la v78.19.12
    before = json.loads(Path(__file__).with_name('u01').joinpath('comptes-bibliotheque.json').read_text())
    for key, count in before.items():
        name, subject = key.split('|'); g.click(f'.library-types >> text="{name}"')
        if subject != '*': g.select_option('#librarySubject', subject)
        assert number() >= count, (key, number(), count)
    # Un filtre par usage, puis un diviseur en trois gestes : chercher, regarder, cliquer
    g.click('.library-types >> text="Modèles"'); g.select_option('#librarySubject', ''); everything = number()
    g.select_option('#libraryUse', 'TP'); assert 0 < number() < everything
    g.select_option('#libraryUse', 'Calcul'); assert 0 < number() < everything
    g.fill('#librarySearch', 'diviseur de tension'); card = g.locator('.library-card button').first; card.hover()
    expect(g.locator('#libraryPreview')).to_be_visible(); expect(g.locator('#libraryPreview b')).to_have_text('Diviseur de tension'); expect(g.locator('#libraryPreview')).to_contain_text('Dessin · Calcul'); expect(g.locator('#libraryPreview svg')).to_have_count(1)
    box = g.locator('#libraryPreview').bounding_box(); assert box['x'] >= 0 and box['x']+box['width'] <= 1366 and box['y']+box['height'] <= 768, box
    if out: g.screenshot(path=out/'apercu-modele.png')
    g.mouse.move(900, 700); expect(g.locator('#libraryPreview')).to_be_hidden()
    # Un schéma de l’éditeur de cours, hors du projet, devient une page
    g.fill('#librarySearch', ''); g.click('#libraryClose'); g.locator('#mountMode').evaluate('e=>e.click()'); g.locator('#mountSchemas').evaluate('e=>e.click()')
    frame = next(f for f in g.frames if f.parent_frame)
    frame.evaluate("()=>{const [n]=Object.keys(MD);localStorage.setItem(CLE+'-doc-essai9',emballe(JSON.stringify(MD[n]().map(({id,...o})=>o))));lireListe();noms.push({id:'essai9',nom:'Montage du mardi',maj:Date.now()});ecrireListe()}")
    size = frame.evaluate("()=>JSON.parse(localStorage.getItem(CLE+'-doc-essai9')).objets.length")
    g.click('[data-id=insert]'); g.click('.library-types >> text="Mes modèles"'); mine = g.locator('.library-card', has_text='Montage du mardi')
    expect(mine).to_contain_text('Mon schéma de cours'); mine.locator('button').first.click()
    expect(g.locator('#pageTabs button')).to_have_count(2); expect(g.locator('#pageTabs button').last).to_contain_text('Montage du mardi')
    frame.wait_for_function('n=>doc.length===n', arg=size); g.wait_for_timeout(500)
    page = saved(g)['pages'][1]; assert len(page['schema']['objets']) == size and page['schema']['id'] == 'essai9', page['schema'].get('id')
    # Une deuxième demande retourne à la page, sans copie
    g.locator('#pageTabs button').first.click(); g.click('.library-types >> text="Mes modèles"'); expect(mine).to_contain_text('déjà dans ce projet'); mine.locator('button').first.click()
    expect(g.locator('#pageTabs button')).to_have_count(2); expect(g.locator('#pageTabs button').last).to_have_attribute('aria-pressed', 'true')
    ctx.close(); assert not errors, errors
    print('M77 M25 OK · aucun modèle perdu, usages, aperçu, « Mes schémas » dans le projet', flush=True)

if __name__ == '__main__':
    import sys
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = getattr(p, sys.argv[2] if len(sys.argv) > 2 else 'chromium').launch()
        check_catalogue(browser, Path(sys.argv[1]).resolve().as_uri(), Path('/tmp/vues')); browser.close()
