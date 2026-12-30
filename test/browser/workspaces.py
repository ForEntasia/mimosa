"""Contrôle hors ligne des ateliers et captures de référence."""
from pathlib import Path
import sys, json
from divider import check_divider
from page_recovery import check_pages
from session_recovery import check_resume
from commands import check_commands
import toolbar
from gestures import check_gestures, check_fast_clicks
from keyboard import check_keyboard
from object_bar import check_object_bar
from placement import check_place
from clipboard import check_copy
from messages import check_messages
from course_objects import check_unknown_course
from history import check_history
from page_tools import check_page_tools
from image_storage import check_images
from force_balance import check_balance
from studies import check_studies
from lens import check_lens
from classic_optics import check_classic_optics
from structure_screen import check_structure_screen
from acceptance import check_acceptance
from library import check_catalogue
from layout import check_places, check_access, check_library
from prepa import check_prepa, check_phone, check_course_double
from contrast import measure, verify_primary_buttons
from support import check_files, isolated_context
from playwright.sync_api import sync_playwright, expect

engine, file = sys.argv[1:]
out = Path('test/output') / engine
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
        page.click('#atelierPick')
        page.click('#'+tab)
        expect(page.locator('#ateliers')).to_be_hidden()
        page.wait_for_selector('#'+tab+'[aria-pressed=true]', state='attached')
        expect(page.locator('#menus > div > button')).to_have_text(
            ['Fichier','Édition','Affichage','Insérer','Modifier','Calculer','Pages','Aide'])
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
    print('M10 OK · huit menus dans douze ateliers',flush=True)
    page.locator('#mountElectrical').evaluate('e=>e.click()')
    page.set_viewport_size({'width':1000,'height':768})
    page.wait_for_function("innerWidth === 1000")
    page.click('#atelierPick')
    expect(page.locator('#mountScope > button:not(.atelier-star):visible')).to_have_count(9)
    page.get_by_role('button',name='Garder à portée : Optique').click()
    page.click('#mountFluids')
    expect(page.locator('#atelierPick')).to_contain_text('Fluides')
    page.locator('#atelierPins button',has_text='Optique').click()
    expect(page.locator('#atelierPick')).to_contain_text('Optique')
    page.screenshot(path=out/'disciplines.png')
    print('M17 OK · douze ateliers en deux choix et favoris',flush=True)
    page.set_viewport_size({'width':1366,'height':768})
    page.locator('#chemistryMode').evaluate('e=>e.click()')
    page.locator('#structureMode').evaluate('e=>e.click()')
    expect(page.locator('#structureFacts')).to_contain_text('Masse molaire')
    expect(page.locator('.analysis-drawer')).to_have_count(4)
    expect(page.locator('.analysis-drawer button')).to_have_count(10)
    expect(page.locator('#reaction')).to_be_visible()
    page.click('#calculators')
    panel=page.locator('#labPanel')
    expect(panel).to_be_visible()
    expect(page.locator('#dialog')).to_be_hidden()
    for name,val in [('stock','2'),('target','0,5'),('volume','100')]:
        panel.locator('[name='+name+']').fill(val)
    panel.locator('button[type=submit]').click()
    expect(page.locator('#labResult')).to_contain_text('25')
    zoom=page.locator('#zoomLevel').inner_text()
    page.click('#plus')
    expect(page.locator('#zoomLevel')).not_to_have_text(zoom)
    expect(page.locator('#labResult')).to_be_visible()
    page.select_option('#labTool','preparation')
    page.select_option('#labTool','dilution')
    expect(panel.locator('[name=target]')).to_have_value('0,5')
    panel.locator('[name=target]').fill('3')
    expect(page.locator('#labResult')).to_be_hidden()
    panel.locator('button[type=submit]').click()
    expect(panel.locator('[role=alert]')).to_contain_text('augmenter')
    panel.locator('[name=target]').press('Escape')
    expect(panel).to_be_hidden()
    page.click('#calculators')
    expect(panel.locator('[name=target]')).to_have_value('3')
    page.click('#labClose')
    print('M73 OK · dilution, zoom, saisies et erreur',flush=True)
    print('M21 OK · formule, masse, quatre tiroirs et dix boutons',flush=True)
    page.locator('#menus > div > button',has_text='Affichage').click()
    page.get_by_text('Menus courts',exact=True).click()
    page.keyboard.press('Control+k')
    page.locator('#commandSearch').fill('Bode')
    expect(page.locator('#commandList button').first).to_contain_text('Bode et échelon')
    page.keyboard.press('Escape')
    page.locator('#menus > div > button',has_text='Calculer').click()
    page.get_by_text('Voir tous les outils',exact=True).click()
    page.locator('#menus > div > button',has_text='Affichage').click()
    expect(page.get_by_text('Menus courts',exact=True)).to_be_visible()
    page.keyboard.press('Escape')
    print('M24 OK · recherche complète en mode simple',flush=True)
    page.locator('#mountMode').evaluate('e=>e.click()')
    page.locator('#mountSchemas').evaluate('e=>e.click()')
    page.set_viewport_size({'width':390,'height':800})
    menu=page.locator('#phoneMenu')
    expect(menu).to_be_visible()
    expect(page.locator('#menus')).to_be_hidden()
    menu.click()
    expect(page.locator('#menus > div > button:visible')).to_have_count(8)
    page.locator('#menus > div > button').first.click()
    expect(page.locator('#menus .menu-panel:visible').first).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.locator('#menus')).to_be_hidden()
    expect(menu).to_be_focused()
    menu.click()
    page.click('#theme')
    expect(page.locator('#menus')).to_be_hidden()
    print('M22 OK · menus à 390 px, Échap et clic extérieur',flush=True)
    for theme in ['dark','light']:
        if page.locator('html').get_attribute('data-theme') != theme:
            page.click('#theme')
        page.wait_for_selector('html[data-theme='+theme+']')
        page.screenshot(path=out/f'mobile-{theme}.png',animations='disabled')
    page.locator('#mountElectrical').evaluate('e=>e.click()')
    dock=page.locator('#phoneDock')
    expect(dock).to_be_visible()
    expect(page.locator('#symbolPanel')).to_be_hidden()
    expect(page.locator('#modelPanel')).to_be_hidden()
    box=page.locator('#mountStage').bounding_box()
    print('M22 feuille',box,flush=True)
    assert box['width']>=380 and box['height']>=480
    for button,panel in [('phoneSymbols','symbolPanel'),('phoneTools','mountToolsBar'),
                         ('phoneModels','mountUseTemplate'),('phoneProps','mountPropsPane')]:
        page.click('#'+button)
        expect(page.locator('#'+panel)).to_be_visible()
        assert page.locator('#'+button).bounding_box()['height']>=44
    page.click('#phoneProps')
    expect(page.locator('#modelPanel')).to_be_hidden()
    page.screenshot(path=out/'montage-mobile.png')
    page.set_viewport_size({'width':1366,'height':768})
    expect(dock).to_be_hidden()
    expect(page.locator('#mountToolsBar')).to_be_visible()
    print('M22 OK · quatre panneaux et feuille de montage',flush=True)
    print("Vues capturées", len(list(out.glob("*.png"))), flush=True)
    for row in results:
        if not row["lisible"] or row["atelier"]=="mountOptics":
            print("Contraste",row,flush=True)
    ctx.close()
    touch=isolated_context(browser,viewport={'width':390,'height':800},has_touch=True)
    phone=touch.new_page()
    phone.on('pageerror',lambda e: errors.append(str(e)))
    phone.goto(Path(file).resolve().as_uri())
    phone.tap('#mountMode')
    phone.tap('#mountElectrical')
    phone.tap('#phoneSymbols')
    phone.fill('#mountSearch','résistance')
    choice=phone.locator('[data-mount-choice="resistor"]:visible').first
    expect(choice).to_be_visible()
    star=phone.locator('[data-mount-favorite="resistor"]:visible').first.bounding_box()
    tile=choice.bounding_box()
    assert star['height']>=44 and star['y']>=tile['y']+tile['height']
    choice.tap()
    phone.tap('#phoneSymbols')
    expect(phone.locator('#mountStage')).to_have_attribute('data-tool','place')
    nodes=phone.locator('#mountScene g[data-mount-node]')
    before=nodes.count()
    phone.tap('#mountStage')
    expect(nodes).to_have_count(before+1)
    print('M22 OK · appui tactile et résistance posée une fois',flush=True)
    touch.close()
    check_files(browser, Path(file).resolve().as_uri())
    check_divider(browser, Path(file).resolve().as_uri(), out)
    check_pages(browser, Path(file).resolve().as_uri(), out)
    check_resume(browser, Path(file).resolve().as_uri(), out)
    check_commands(browser, Path(file).resolve().as_uri(), out)
    for name in sorted(n for n in dir(toolbar) if n.startswith('check_')):
        getattr(toolbar, name)(browser, Path(file).resolve().as_uri(), out)
    check_gestures(browser, Path(file).resolve().as_uri(), out)
    check_gestures(browser, Path(file).resolve().as_uri(), out, ecran=True)
    check_fast_clicks(browser, Path(file).resolve().as_uri())
    check_keyboard(browser, Path(file).resolve().as_uri())
    check_object_bar(browser, Path(file).resolve().as_uri())
    check_place(browser, Path(file).resolve().as_uri())
    check_classic_optics(browser, Path(file).resolve().as_uri())
    check_copy(browser, Path(file).resolve().as_uri())
    check_messages(browser, Path(file).resolve().as_uri())
    check_unknown_course(browser, Path(file).resolve().as_uri())
    check_history(browser, Path(file).resolve().as_uri())
    check_page_tools(browser, Path(file).resolve().as_uri(), out)
    check_images(browser, Path(file).resolve().as_uri())
    check_places(browser, Path(file).resolve().as_uri())
    check_access(browser, Path(file).resolve().as_uri())
    check_library(browser, Path(file).resolve().as_uri(), out)
    check_balance(browser, Path(file).resolve().as_uri(), out)
    check_studies(browser, Path(file).resolve().as_uri(), out)
    check_lens(browser, Path(file).resolve().as_uri(), out)
    check_structure_screen(browser, Path(file).resolve().as_uri(), out)
    check_acceptance(browser, Path(file).resolve().as_uri(), out)
    check_catalogue(browser, Path(file).resolve().as_uri(), out)
    check_prepa(browser, Path(file).resolve().as_uri(), out)
    check_phone(browser, Path(file).resolve().as_uri(), out)
    check_course_double(browser, Path(file).resolve().as_uri())
    browser.close()
if errors:
    raise RuntimeError(errors)
verify_primary_buttons(results)
