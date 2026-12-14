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
