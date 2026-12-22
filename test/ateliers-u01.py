"""Contrôle hors ligne des ateliers et captures de référence."""
from pathlib import Path
import sys, json
from diviseur_u02 import check_divider
from pages_u02 import check_pages
from reprise_u02 import check_resume
from commandes_u03 import check_commands
from contraste_u01 import measure, verify_primary_buttons
from temoins_u01 import check_files, isolated_context
from playwright.sync_api import sync_playwright

engine, file = sys.argv[1:]
out = Path('reports/U01') / engine
out.mkdir(parents=True, exist_ok=True)
tabs = ['structureMode','drawMode','chemMountMode'] + ['mount'+k for k in
    'Electrical Optics Mechanics Thermal Fluids Waves Magnetism Measurements Schemas'.split()]
errors = []
results = []
with sync_playwright() as pw:
    browser = getattr(pw, engine).launch()
    ctx = isolated_context(browser,viewport={'width':1366,'height':768})
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: errors.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
    page.goto(Path(file).resolve().as_uri())
    for i, tab in enumerate(tabs):
        if i == 3:
            page.click('#mountMode')
        page.click('#'+tab)
        page.wait_for_selector('#'+tab+'[aria-pressed=true]')
        if tab == 'mountSchemas':
            page.wait_for_selector('#schemasWait', state='hidden')
        for theme in ['light','dark']:
            if page.locator('html').get_attribute('data-theme') != theme:
                page.click('#theme')
            page.wait_for_selector('html[data-theme='+theme+']')
            page.evaluate('document.fonts.ready.then(()=>true)')
            page.mouse.move(0,0)
            results.extend(measure(page,tab,theme))
            (out/'contrastes.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf8')
            page.screenshot(path=out/f'{tab}-{theme}.png', animations='disabled')
        if i == 0:
            page.keyboard.press('Control+k')
            page.wait_for_selector('#commandSearch')
            page.keyboard.press('Escape')
    page.set_viewport_size({'width':390,'height':800})
    for theme in ['dark','light']:
        if page.locator('html').get_attribute('data-theme') != theme:
            page.click('#theme')
        page.wait_for_selector('html[data-theme='+theme+']')
        page.screenshot(path=out/f'mobile-{theme}.png',animations='disabled')
    print("Vues capturées", len(list(out.glob("*.png"))), flush=True)
    for row in results:
        if not row["lisible"] or row["atelier"]=="mountOptics":
            print("Contraste",row,flush=True)
    ctx.close()
    check_files(browser, Path(file).resolve().as_uri())
    check_divider(browser, Path(file).resolve().as_uri(), out)
    check_pages(browser, Path(file).resolve().as_uri(), out)
    check_resume(browser, Path(file).resolve().as_uri(), out)
    check_commands(browser, Path(file).resolve().as_uri(), out)
    browser.close()
if errors:
    raise RuntimeError(errors)
verify_primary_buttons(results)
