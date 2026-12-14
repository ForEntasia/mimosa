"""Depuis la racine : python3 -B test/context45.py chemin-vers-autonome.html"""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright


def saved(page):
    with page.expect_download() as download:
        page.click('#save')
    return json.loads(download.value.path().read_bytes())


def check(page):
    page.set_default_timeout(3000)
    page.goto(Path(sys.argv[1]).resolve().as_uri())
    page.keyboard.press('v')
    before=saved(page)
    stage=page.locator('#stage')
    stage.focus()
    bond=page.locator('#scene [data-kind=bond]').first
    bond.click(button='right',force=True)
    menu=page.get_by_role('menu')
    menu.wait_for()
    assert menu.get_by_text('Ordre suivant',exact=True).is_visible()
    page.keyboard.press('Escape')
    assert not menu.count() and page.evaluate("document.activeElement.id")== 'stage'
    assert saved(page)==before


if __name__=='__main__':
    with sync_playwright() as api:
        for engine in ['chromium','firefox']:
            browser=getattr(api,engine).launch(executable_path=os.getenv('CHROMIUM') if engine=='chromium' else None)
            page=browser.new_page(offline=True,viewport=dict(width=1366,height=768))
            check(page)
            print(engine,'OK',flush=True)
            browser.close()
