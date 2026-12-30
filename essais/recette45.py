"""python3 -B test/recette45.py mimosa-v45.html (Playwright, CHROMIUM facultatif)."""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from context45 import saved
from interface44 import modes


def workshops(page):
    page.set_default_timeout(4500)
    page.goto(Path(sys.argv[1]).resolve().as_uri())
    page.set_viewport_size(dict(width=600, height=520))
    for index, mode in enumerate(modes):
        if index==3:
            page.click('#mountMode')
        page.click('#'+mode)
        canvas = page.locator('#stage' if index<2 else '#mountStage')
        canvas.focus()
        page.keyboard.press('Shift+F10')
        menu = page.locator('.canvas-context')
        menu.wait_for()
        assert menu.get_attribute('aria-label') == 'Document', mode
        box = menu.bounding_box()
        assert box['x']>=0 and box['x']+box['width']<=600
        assert box['y']>=0 and box['y']+box['height']<=520
        page.keyboard.press('Escape')
        assert not menu.count() and canvas.evaluate('e=>document.activeElement===e')
    print('11 ateliers OK', flush=True)


def check(page, mount):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(4500)
    page.goto(Path(sys.argv[1]).resolve().as_uri())
    saved(page)
    page.reload()
    if mount:
        page.click('#mountMode')
        page.click('#mountElectrical')
        page.click('#mountUseTemplate')
    canvas = page.locator('#mountStage' if mount else '#stage')
    link = page.locator('[data-mount-link]' if mount else '#scene [data-kind=bond]').first
    menu = page.locator('.canvas-context')
    press = page.keyboard.press
    before = saved(page)
    page.evaluate("""() => document.addEventListener('contextmenu',
      event => window.prevented = event.defaultPrevented)""")
    page.click('#title', button='right')
    assert page.evaluate('window.prevented') is False
    assert not menu.count()

    def dismiss():
        press('Escape')
        assert not menu.count() and canvas.evaluate('e=>document.activeElement===e')

    def corners(target, label):
        # Cible SVG réelle, coordonnées injectées pour tester aussi les bords hors du SVG.
        for x, y in [(1, 1), (1365, 1), (1365, 767), (1, 767)]:
            target.dispatch_event('contextmenu', dict(clientX=x, clientY=y, button=2))
            menu.wait_for()
            assert menu.get_attribute('aria-label').startswith(label), menu.inner_text()
            b = menu.bounding_box()
            assert b['x']>=0 and b['y']>=0 and b['x']+b['width']<=1366 and b['y']+b['height']<=768
            press('End')
            assert menu.locator('button:last-child:focus').count()
            press('Home')
            assert menu.locator('button:focus').count()
            dismiss()

    canvas.focus()
    corners(link, 'Liaison')
    press('Control+a')
    corners(canvas, 'Document')
    corners(link, 'Sélection')
    press('Shift+F10')
    assert menu.get_attribute('aria-label').startswith('Sélection')
    dismiss()
    assert saved(page) == before
    canvas.focus()
    press('Delete')
    removed = saved(page)
    assert removed != before
    page.click('#undo')
    assert saved(page) == before
    canvas.focus()
    press('Control+a')
    press('Shift+F10')
    menu.get_by_role('menuitem', name='Supprimer', exact=True).click()
    assert saved(page) == removed
    page.click('#undo')
    assert saved(page) == before
    page.click('#redo')
    assert saved(page) == removed
    page.click('#undo')
    page.reload()
    assert saved(page) == before
    # Retourner au montage mécanique et protéger les liaisons induites.
    if mount:
        page.click('#mountMode')
        page.click('#mountMechanics')
        page.select_option('#mountTemplate', label='Ressort et amortisseur en parallèle')
        page.click('#mountUseTemplate')
        page.click('#mountLayersTab')
        page.locator('[title="Verrouiller le calque"]').nth(1).click()
        protected = saved(page)
        canvas.focus()
        press('Control+a')
        press('Shift+F10')
        discard = menu.get_by_role('menuitem', name='Supprimer', exact=True)
        assert discard.get_attribute('aria-disabled') == 'true'
        discard.evaluate('b=>b.click()')
        assert menu.is_visible()
        press('End')
        assert not menu.locator('[aria-disabled=true]:focus').count()
        dismiss()
        press('Delete')
        assert saved(page) == protected
    else:
        canvas.focus()
        press('Control+a')
        press('Shift+F10')
        press('s')
        assert menu.locator(':focus').get_attribute('aria-label') == 'Supprimer'
        press('Delete')
        assert not menu.count() and saved(page) == removed
        page.click('#undo')
        assert saved(page) == before
    assert not errors, errors
    print('Montage' if mount else 'Structure', 'OK', flush=True)


if __name__ == '__main__':
    with sync_playwright() as api:
        for engine in ['chromium', 'firefox']:
            browser = getattr(api, engine).launch(executable_path=os.getenv('CHROMIUM') if engine=='chromium' else None)
            print(engine, browser.version, flush=True)
            for mount in [False, True]:
                page = browser.new_page(offline=True, viewport=dict(width=1366, height=768))
                check(page, mount)
                page.close()
            workshops(browser.new_page(offline=True))
            browser.close()
