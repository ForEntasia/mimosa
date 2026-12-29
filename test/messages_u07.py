"""M29 et M48 : messages près de la feuille, feuille en deux appuis, listes et zones au clavier."""
from playwright.sync_api import expect
from temoins_u01 import isolated_context
from barrette_u07 import mount_of

def check_messages(browser, url, out=None):
    errors = []
    for ecran in (True, False):
        ctx = isolated_context(browser, ecran=ecran, viewport={'width':1366,'height':768}); g = ctx.new_page()
        g.on('pageerror', lambda e: errors.append(str(e))); g.goto(url)
        go = lambda i: g.locator('#'+i).evaluate('e=>e.click()')
        active = lambda: g.evaluate("document.activeElement.id||document.activeElement.getAttribute('data-mount-choice')||document.activeElement.tagName")
        go('mountMode'); go('mountElectrical')
        # Deux appuis depuis le début de la page
        g.reload(); tab = 'Tab'; g.keyboard.press(tab)
        # Selon ses réglages, Safari ne donne le focus aux boutons qu’avec Option + Tab
        if active() != 'skipSheet' and browser.browser_type.name == 'webkit': g.reload(); tab = 'Alt+Tab'; g.keyboard.press(tab)
        assert active() == 'skipSheet', active()
        if out and ecran: g.screenshot(path=out/'aller-a-la-feuille.png')
        g.keyboard.press('Enter'); assert active() == 'mountStage', active()
        if ecran: g.click('[data-id=insert]')
        # Un Tab pour entrer dans la liste, un pour en sortir ; les flèches passent d’une carte à l’autre
        stops = g.evaluate("()=>[...document.querySelectorAll('#mountSymbols button,#mountSymbols summary')].filter(e=>e.tabIndex>=0).length"); assert stops == 1, stops
        g.locator('#componentFilter').focus(); g.keyboard.press(tab); assert active() == 'resistor', active()
        g.keyboard.press('ArrowDown'); assert active() == 'capacitor', active()
        g.keyboard.press('ArrowLeft'); g.keyboard.press('ArrowLeft'); assert active() == 'SUMMARY', active()
        g.keyboard.press('ArrowRight'); g.keyboard.press('ArrowRight'); assert active() == 'capacitor', active()
        g.keyboard.press('*'); assert active() == 'capacitor', active()
        expect(g.locator('#mountSymbols summary').first).to_have_text('Favoris')
        g.keyboard.press(tab); assert g.evaluate("!document.querySelector('#mountSymbols').contains(document.activeElement)"), active()
        # Entrée pose le symbole au centre
        g.locator('#mountSymbols details[open] [data-mount-choice=capacitor]').first.focus(); g.keyboard.press('Enter')
        assert mount_of(g)['nodes'][-1]['key'] == 'capacitor'; assert active() == 'mountStage', active()
        # F6 fait le tour des zones et retrouve la feuille, même depuis un champ
        zones = []
        for _ in range(9):
            g.keyboard.press('F6'); zones.append(g.locator('#statusText').inner_text().replace('Zone : ', ''))
            if active() == 'mountStage': break
        assert zones[-1] == 'Feuille' and {'Barre du haut','Outils','Réglages','Bibliothèque'} <= set(zones), zones
        g.locator('#mountSearch').focus() if not ecran else g.locator('#librarySearch').focus()
        g.keyboard.press('F6'); assert active() == 'mountStage', active()
        g.keyboard.press('Shift+F6'); assert g.locator('#statusText').inner_text() == 'Zone : Bibliothèque'
        # Conseil : visible, au-dessus de la feuille, puis effacé en changeant d’atelier
        note = g.locator('#sheetMessage'); g.locator('#mountStage').focus(); g.keyboard.press('Escape')
        g.keyboard.press('Control+c'); expect(note).to_be_visible(); expect(note).to_contain_text('Sélectionne des objets')
        inside = g.evaluate("()=>{const a=document.querySelector('#sheetMessage').getBoundingClientRect(),b=document.querySelector('#mountStage').getBoundingClientRect();return a.left>=b.left&&a.right<=b.right&&a.top>=b.top&&a.bottom<=b.bottom}"); assert inside
        if out and ecran: g.screenshot(path=out/'message.png')
        go('mountOptics'); expect(note).to_be_hidden()
        # Erreur : reste jusqu’à sa fermeture, même après un conseil
        go('chemistryMode'); go('structureMode')
        g.evaluate("()=>{const e=new Event('paste',{bubbles:true,cancelable:true});e.clipboardData={getData:()=>'{abîmé'};document.querySelector('#stage').dispatchEvent(e)}")
        expect(note).to_contain_text('Collage impossible'); expect(note).to_have_attribute('data-kind', 'error')
        g.keyboard.press('v'); g.keyboard.press('Escape'); g.keyboard.press('Control+d'); g.wait_for_timeout(6500)
        expect(note).to_contain_text('Collage impossible'); g.locator('#sheetMessage button').click(); expect(note).to_be_hidden()
        ctx.close()
    assert not errors, errors
    print('M29 M48 OK · messages près de la feuille, feuille en deux appuis, un seul arrêt par liste, zones F6', flush=True)

if __name__ == '__main__':
    import sys
    from pathlib import Path
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = getattr(p, sys.argv[2] if len(sys.argv) > 2 else 'chromium').launch()
        check_messages(browser, Path(sys.argv[1]).resolve().as_uri(), Path('/tmp/vues')); browser.close()
