"""Comparer l’apparence de deux fichiers autonomes, écran par écran.

python3 test/browser/visual.py reference.html candidat.html [dossier]

Les douze ateliers sont photographiés en clair et en sombre, dans les deux écrans, puis les dix documents d’essai.
Une image différente est écrite dans le dossier avec la zone qui change. Le script rend 1 s’il en trouve une.
"""
import io, sys
from pathlib import Path
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright
from support import isolated_context

WORKSHOPS = ('structureMode','drawMode','chemMountMode','mountElectrical','mountOptics','mountMechanics','mountThermal',
             'mountFluids','mountWaves','mountMagnetism','mountMeasurements','mountSchemas')
STILL = '*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}'
DOCUMENTS = sorted(Path(__file__).parents[1].joinpath('samples').glob('*.orb*'))


def open_page(browser, file, simple, dark):
    context = isolated_context(browser, ecran=simple, viewport={'width': 1366, 'height': 768}, color_scheme='dark' if dark else 'light')
    page = context.new_page()
    page.goto(Path(file).resolve().as_uri())
    page.add_style_tag(content=STILL)
    if (page.locator('html').get_attribute('data-theme') == 'dark') != dark:
        page.locator('#theme').evaluate('e=>e.click()')
    return context, page


def settle(page):
    page.mouse.move(700, 760)
    page.evaluate("()=>document.fonts.ready.then(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))")
    page.wait_for_timeout(250)


def captures(browser, file):
    for simple in (True, False):
        for dark in (False, True):
            context, page = open_page(browser, file, simple, dark)
            for workshop in WORKSHOPS:
                if workshop.startswith('mount'):
                    page.locator('#mountMode').evaluate('e=>e.click()')
                page.locator('#' + workshop).evaluate('e=>e.click()')
                if workshop == 'mountSchemas':
                    page.wait_for_selector('#schemasWait', state='hidden')
                    page.wait_for_timeout(500)
                settle(page)
                yield f"{'simple' if simple else 'complet'}-{'sombre' if dark else 'clair'}-{workshop}", page.screenshot()
            context.close()
    for document in DOCUMENTS:
        context, page = open_page(browser, file, True, False)
        page.set_input_files('#fileInput', document)
        page.wait_for_function("()=>/import/i.test(document.querySelector('#statusText').textContent)")
        settle(page)
        yield 'document-' + document.stem, page.screenshot()
        context.close()


def changed(old, new):
    """Zone modifiée, ou None. Le lissage d’un arrondi varie d’un niveau de gris à l’autre entre deux captures : il est ignoré."""
    if old.size != new.size:
        return (0, 0, *new.size)
    marked = ImageChops.difference(old, new).convert('L').point(lambda level: 255 if level > 24 else 0)
    return marked.getbbox() if marked.histogram()[255] >= 6 else None


def main(reference, candidate, folder='comparaison-visuelle'):
    different = []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        before, count = dict(captures(browser, reference)), 0
        for name, picture in captures(browser, candidate):
            count += 1
            if picture == before[name]:
                continue
            old, new = (Image.open(io.BytesIO(data)).convert('RGB') for data in (before[name], picture))
            area = changed(old, new)
            if not area:
                continue
            different.append(name)
            Path(folder).mkdir(exist_ok=True)
            old.save(Path(folder, name + '-avant.png'))
            new.save(Path(folder, name + '-apres.png'))
            print(name, 'zone', area)
        browser.close()
    print(f'{count} écrans comparés, {len(different)} différence(s)')
    return bool(different)


if __name__ == '__main__':
    sys.exit(main(*sys.argv[1:]))
