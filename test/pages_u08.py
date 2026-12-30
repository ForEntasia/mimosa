"""M16, M54 et M58 : étiquettes, question au changement d’atelier, vignettes, un seul type de fichier."""
import json
from playwright.sync_api import expect
from temoins_u01 import isolated_context
from barrette_u07 import saved

def check_page_tools(browser, url, out=None):
    errors = []
    ctx = isolated_context(browser, ecran=True, viewport={'width':1366,'height':768}, accept_downloads=True); g = ctx.new_page()
    g.on('pageerror', lambda e: errors.append(str(e))); g.goto(url)
    go = lambda i: g.locator('#'+i).evaluate('e=>e.click()')
    titles = lambda: [p['document']['title'] for p in saved(g)['pages']]
    ask, tabs = g.locator('#pageAsk'), g.locator('#pageTabs button')
    # L’exemple d’accueil ne pose pas de question ; une page modifiée, si
    go('mountMode'); go('mountElectrical'); expect(ask).to_have_count(0)
    go('chemistryMode'); go('structureMode'); g.keyboard.press('v'); g.keyboard.press('Control+a'); g.keyboard.press('r')
    go('mountMode'); go('mountElectrical'); expect(ask).to_contain_text('contient déjà : Molécules')
    if out: g.screenshot(path=out/'question-page.png')
    ask.locator('button', has_text='Nouvelle page').click(); expect(tabs).to_have_count(2); expect(g.locator('#mountStage')).to_be_visible(); expect(ask).to_have_count(0)
    g.click('[data-id=insert]'); g.locator('[data-mount-choice=battery]').first.evaluate('e=>e.click()'); g.locator('#mountStage').click(position={'x':300,'y':250})
    expect(tabs.nth(1)).to_have_attribute('title', 'Page 2 · Électricité · Double-clic pour renommer')
    # Rester sur la page : elle est signalée comme mélangée, la question ne revient pas
    go('mountOptics'); ask.locator('button', has_text='Sur cette page').click()
    go('mountElectrical'); go('mountOptics'); expect(ask).to_have_count(0)
    g.locator('[data-mount-choice=converge]').first.evaluate('e=>e.click()'); g.locator('#mountStage').click(position={'x':300,'y':250})
    expect(tabs.nth(1)).to_have_attribute('title', 'Page 2 · Page mélangée : Électricité, Optique · Double-clic pour renommer'); expect(tabs.nth(1).locator('.page-kind b')).to_have_text('+1')
    # Renommer d’un double-clic, ranger en glissant, dupliquer et supprimer au clic droit
    tabs.nth(1).dblclick(); expect(g.locator('#dialogTitle')).to_have_text('Renommer la page'); g.fill('#dialogBody [name=title]', 'Montages'); g.click('#confirm')
    assert titles()[1] == 'Montages'; first = titles()[0]
    tabs.nth(1).drag_to(tabs.nth(0)); assert titles() == ['Montages', first], titles()
    tabs.nth(0).click(button='right'); g.locator('#pageMenu button', has_text='Dupliquer').click(); expect(tabs).to_have_count(3)
    assert titles() == ['Montages', first, 'Montages · copie'], titles()
    # Vignettes : une image par page, puis les mêmes gestes
    g.click('#pageSettings'); cards = g.locator('#pageCards button'); expect(cards).to_have_count(3); expect(g.locator('#pageCards .page-picture svg')).to_have_count(3)
    if out: g.screenshot(path=out/'vignettes.png')
    cards.nth(2).click(button='right'); expect(g.locator('#pageMenu')).to_be_visible(); g.keyboard.press('Escape'); expect(g.locator('#pageMenu')).to_be_hidden(); expect(g.locator('#dialog')).to_be_visible()
    cards.nth(2).drag_to(cards.nth(0)); assert titles()[0] == 'Montages · copie', titles()
    cards.nth(0).click(button='right'); g.locator('#pageMenu button', has_text='Supprimer').click(); g.click('#confirm'); expect(tabs).to_have_count(2)
    # Nom du projet, distinct du nom de la page, et un seul type de fichier
    g.click('#pageSettings'); g.fill('#dialogBody [name=projectName]', 'Cours de PC'); g.click('#confirm')
    with g.expect_download() as save: g.locator('#save').evaluate('e=>e.click()')
    data = json.loads(save.value.path().read_bytes())
    assert save.value.suggested_filename == 'Cours-de-PC.orbproj' and data['name'] == 'Cours de PC' and [p['document']['title'] for p in data['pages']] == ['Montages', first], data.get('name')
    ctx.close(); assert not errors, errors
    print('M16 M54 M58 OK · étiquettes, question, vignettes, gestes et fichier unique', flush=True)

if __name__ == '__main__':
    import sys
    from pathlib import Path
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = getattr(p, sys.argv[2] if len(sys.argv) > 2 else 'chromium').launch()
        check_page_tools(browser, Path(sys.argv[1]).resolve().as_uri(), Path('/tmp/vues')); browser.close()
