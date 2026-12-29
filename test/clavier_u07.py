"""M79 : une touche ne lance jamais deux actions, et rien n’atteint la feuille derrière un menu."""
from playwright.sync_api import expect
from temoins_u01 import isolated_context

def check_keyboard(browser, url, soft=None):
    def verify(ok, text):
        if ok: return
        if soft is None: raise AssertionError(text)
        soft.append(text)
    errors = []
    def start(ecran, **options):
        ctx = isolated_context(browser, ecran=ecran, **({'viewport':{'width':1366,'height':768}}|options)); g = ctx.new_page()
        g.on('pageerror', lambda e: errors.append(str(e))); g.goto(url)
        return ctx, g
    # Le dessin se met à jour à l’image suivante
    atoms = lambda g: g.evaluate("""()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(document.querySelectorAll('#scene [data-kind=atom]').length))))""")

    # Écran complet, Structure : un menu ouvert protège la feuille
    ctx, g = start(False)
    g.click('#stage', position={'x':5,'y':5}); g.keyboard.press('Control+a')
    before = atoms(g); assert before
    g.locator('#menus button', has_text='Fichier').first.click()
    g.keyboard.press('Delete')
    verify(atoms(g) == before, 'Structure : Suppr derrière un menu efface le dessin')
    if atoms(g) != before: g.keyboard.press('Control+z')
    g.keyboard.press('Escape')
    verify(g.locator('#menus [aria-expanded=true]').count() == 0, 'Échap ferme le menu')
    g.keyboard.press('Delete')
    verify(atoms(g) == 0, 'Échap ne ferme que le menu : la sélection reste et Suppr l’efface')
    if atoms(g) == 0: g.keyboard.press('Control+z')
    assert atoms(g) == before

    # Montages : lettres, Suppr et Échap, avec ou sans menu
    g.click('#mountMode'); g.click('#mountElectrical')
    nodes = g.locator('#mountScene g[data-mount-node]')
    g.locator('[data-mount-choice="resistor"]:visible').first.click(); g.locator('#mountStage').click(position={'x':300,'y':250})
    count = nodes.count(); assert count
    g.keyboard.press('v'); g.locator('#mountStage').click(position={'x':300,'y':250})
    turn = lambda: nodes.last.evaluate('n=>n.outerHTML')
    was = turn()
    g.locator('.bar-menu').nth(2).click(); g.keyboard.press('r')
    verify(turn() == was, 'Montage : R tourne la pièce derrière un menu')
    g.keyboard.press('Escape')
    verify(g.locator('.electric-menu:popover-open').count() == 0, 'Échap ferme le menu des montages')
    was = turn(); g.locator('#undo').focus(); g.keyboard.press('r')
    verify(turn() != was, 'Montage : R agit quand un bouton garde le focus')
    g.locator('#undo').focus(); g.keyboard.press('Delete')
    verify(nodes.count() == count-1, 'Montage : Suppr n’agit pas quand un bouton garde le focus')
    ctx.close()

    # Écran simplifié : menu, puis panneau
    ctx, g = start(True)
    g.click('#stage', position={'x':300,'y':600}); g.keyboard.press('Control+a')
    before = atoms(g)
    g.click('#screenMenu'); g.keyboard.press('Delete')
    verify(atoms(g) == before, 'Écran simplifié : Suppr derrière le menu efface le dessin')
    if atoms(g) != before: g.keyboard.press('Control+z')
    g.keyboard.press('Escape'); expect(g.locator('#screenMenus')).to_be_hidden()
    g.click('[data-id=insert]'); g.fill('#librarySearch', 'c')
    g.keyboard.press('Backspace'); verify(atoms(g) == before, 'Écrire dans un champ ne touche pas la feuille')
    g.keyboard.press('Escape'); expect(g.locator('#screenSide')).to_be_hidden()
    # Un raccourci avec Alt (AltGr compris) n’est pas un raccourci de Mimosa
    g.keyboard.press('Control+Alt+k')
    verify(not g.locator('#dialog').evaluate('d=>d.open'), 'Ctrl+Alt+K (AltGr) ouvre la recherche')
    if g.locator('#dialog').evaluate('d=>d.open'): g.keyboard.press('Escape')
    g.keyboard.press('Control+k'); expect(g.locator('#dialog')).to_be_visible()
    ctx.close()

    # Téléphone : la bibliothèque en plein écran
    ctx, g = start(True, viewport={'width':390,'height':800})
    g.click('#stage', position={'x':10,'y':300}); g.keyboard.press('Control+a')
    before = atoms(g)
    g.click('#phoneLibrary'); g.keyboard.press('Delete')
    verify(atoms(g) == before, 'Téléphone : Suppr derrière la bibliothèque efface le dessin')
    g.keyboard.press('Escape'); expect(g.locator('#phoneLibraryPanel')).to_be_hidden()
    ctx.close()
    assert not errors, errors
    print('M79 OK · une touche, une action', flush=True)

if __name__ == '__main__':
    import sys
    from pathlib import Path
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = getattr(p, sys.argv[2] if len(sys.argv) > 2 else 'chromium').launch()
        soft = []; check_keyboard(browser, Path(sys.argv[1]).resolve().as_uri(), soft)
        browser.close()
    print('\n'.join(soft) or 'Aucun défaut'); sys.exit(bool(soft))
