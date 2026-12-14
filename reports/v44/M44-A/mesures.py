"""Depuis la racine, Python 3 + Playwright + Pillow. CHROMIUM facultatif."""
import csv
import os
from io import BytesIO
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

OUT = Path(__file__).parent
IDS = ('structureMode drawMode chemMountMode mountElectrical mountOptics mountMechanics '
       'mountThermal mountFluids mountWaves mountMagnetism mountMeasurements').split()


def open_mode(page, index):
    if index >= 3 and not page.is_visible('#mountScope'):
        page.click('#mountMode')
    if index < 3 and not page.is_visible('#chemistryModules'):
        page.click('#chemistryMode')
    page.click('#' + IDS[index])
    page.evaluate('document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))')
    assert page.get_attribute('#'+IDS[index], 'aria-pressed') == 'true'


def launch(api, engine):
    path = os.getenv('CHROMIUM') if engine == 'chromium' else None
    return getattr(api, engine).launch(executable_path=path)


def measure(browser, engine, width, height, rows):
    page = browser.new_page(viewport=dict(width=width, height=height), offline=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(Path('mimosa-v43.html').resolve().as_uri())
    page.set_default_timeout(5000)
    for i, mode in enumerate(IDS):
        open_mode(page, i)
        target = '#stage' if i < 2 else '#mountStage'
        for theme in ['light', 'dark']:
            if page.get_attribute('html', 'data-theme') != theme:
                page.click('#theme')
            page.wait_for_timeout(300)
            assert page.get_attribute('html', 'data-theme') == theme
            data = page.eval_on_selector(target, (OUT/'surface.js').read_text())
            name = f'{engine}-{width}-{mode}-{theme}.webp'
            if width >= 1366:
                image = Image.open(BytesIO(page.screenshot(animations='disabled')))
                image.save(OUT/name, quality=82)
            rows.writerow([engine, browser.version, width, height, mode, theme, target,
                           *data, name if width >= 1366 else ''])
    page.close()
    assert not errors, errors


if __name__ == '__main__':
    with sync_playwright() as api:
        for engine in ['chromium', 'firefox']:
            browser = launch(api, engine)
            with (OUT/f'{engine}.csv').open('w', newline='') as file:
                rows = csv.writer(file, lineterminator='\n')
                rows.writerow('moteur version fenêtre hauteur atelier thème svg largeur hauteurSVG recouvert utile débordementX panneaux obstacles capture'.split())
                for w, h in [(1366, 768), (1920, 1080), (1024, 768), (600, 768)]:
                    print(engine, w, flush=True)
                    measure(browser, engine, w, h, rows)
            browser.close()
