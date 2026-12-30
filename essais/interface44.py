"""Depuis la racine : python3 test/interface44.py mimosa-v44.html"""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

modes = ('structureMode drawMode chemMountMode mountElectrical mountOptics mountMechanics '
         'mountThermal mountFluids mountWaves mountMagnetism mountMeasurements').split()


def check(page):
    page.click('#mountMode')
    for mode in modes[3:]:
        page.click('#'+mode)
        height = page.eval_on_selector('#mountStage','svg=>svg.getBoundingClientRect().height')
        assert height >= 120, (mode,height)
    for toggle in ['toggleModels','toggleSymbols']:
        if page.get_attribute('#'+toggle,'aria-expanded')=='false':
            page.click('#'+toggle)
    page.click('#mountMechanics')
    page.click('#mountLayersTab')
    width=page.locator('#mountStage').bounding_box()['width']
    for toggle in ['toggleModels','toggleSymbols']:
        page.focus('#'+toggle)
        page.keyboard.press('Enter')
        assert page.get_attribute('#'+toggle,'aria-expanded')=='false'
    assert page.locator('#mountStage').bounding_box()['width']>width
    page.click('#chemistryMode')
    assert not page.is_visible('#toggleModels')
    assert not page.is_visible('#mountSearch')
    page.click('#mountMode')
    assert not page.is_visible('#modelPanel')
    assert not page.is_visible('#symbolPanel')
    for label,field in [('symbole','mountSearch'),('montage','mountTemplateSearch')]:
        page.get_by_role('button',name='Montage',exact=True).click()
        page.get_by_text('Rechercher un '+label,exact=True).click()
        assert page.evaluate('document.activeElement.id')==field
    page.click('#toggleSymbols')
    page.reload()
    page.click('#mountMode')
    assert not page.is_visible('#symbolPanel')
    page.click('#toggleSymbols')
    page.click('#chemistryMode')
    page.focus('#menus button')
    page.keyboard.press('ArrowDown')
    assert page.is_visible('#menus .menu-panel')
    page.keyboard.press('Escape')
    assert not page.is_visible('#menus .menu-panel')
    for root in page.locator('#menus .menu-root > button').all():
        root.click()
        box=page.locator('#menus .menu-root > .menu-panel:visible').bounding_box()
        assert box['x']>=0 and box['x']+box['width']<=page.viewport_size['width']+1
        assert box['y']+box['height']<=page.viewport_size['height']
        root.click()
    assert page.evaluate('document.documentElement.scrollWidth===innerWidth')


if __name__ == '__main__':
    with sync_playwright() as api:
        for engine in ['chromium','firefox']:
            browser = getattr(api,engine).launch(executable_path=os.getenv('CHROMIUM') if engine=='chromium' else None)
            for width in [600,390,1024,1366,1920]:
                page=browser.new_page(offline=True,viewport=dict(width=width,height=1080 if width==1920 else 768))
                page.set_default_timeout(4000)
                page.goto(Path(sys.argv[1]).resolve().as_uri())
                check(page)
                print(engine,width,'OK',flush=True)
                page.close()
            browser.close()
