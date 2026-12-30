"""Mesurer un ou plusieurs fichiers autonomes, médianes de cinq essais dans Chromium.

python3 test/browser/performance.py version-a.html [version-b.html ...]
"""
import json, statistics, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from support import isolated_context

FRAME = '()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))'


def molecules(count):
    atoms, bonds = [], []
    for ring in range(count // 6):
        x, y = ring % 20 * 60, ring // 20 * 60
        for corner, (dx, dy) in enumerate(((0, -20), (17, -10), (17, 10), (0, 20), (-17, 10), (-17, -10))):
            atoms.append({'id': f'a{ring}-{corner}', 'el': 'C', 'x': x + dx, 'y': y + dy, 'charge': 0})
            bonds.append({'id': f'b{ring}-{corner}', 'a': f'a{ring}-{corner}', 'b': f'a{ring}-{(corner + 1) % 6}', 'order': 1 + corner % 2})
    return json.dumps({'format': 'orbital', 'version': 1, 'title': 'Mesure', 'atoms': atoms, 'bonds': bonds, 'items': []}).encode()


def measure(browser, file):
    context = isolated_context(browser, ecran=True, viewport={'width': 1366, 'height': 768}, accept_downloads=True)
    page, result = context.new_page(), {}
    start = time.perf_counter()
    page.goto(Path(file).resolve().as_uri())
    page.wait_for_selector('#screenTop')
    result['Démarrage (ms)'] = (time.perf_counter() - start) * 1000
    for count in (300, 1200):
        start = time.perf_counter()
        page.set_input_files('#fileInput', {'name': 'mesure.orbital', 'mimeType': 'application/json', 'buffer': molecules(count)})
        page.wait_for_function('n=>document.querySelectorAll("#scene [data-kind=atom]").length>=n', arg=count)
        page.evaluate(FRAME)
        result[f'Ouvrir {count} atomes (ms)'] = (time.perf_counter() - start) * 1000
    page.keyboard.press('v')
    page.keyboard.press('Control+a')
    page.evaluate(FRAME)
    # Durée des tâches de l’application pendant un déplacement de trente pas.
    client = context.new_cdp_session(page)
    client.send('Performance.enable')
    busy = lambda: next(m['value'] for m in client.send('Performance.getMetrics')['metrics'] if m['name'] == 'TaskDuration')
    before = busy()
    for step in range(30):
        page.keyboard.press('ArrowRight')
    page.evaluate(FRAME)
    result['Déplacer 1200 atomes, par pas (ms)'] = (busy() - before) * 1000 / 30
    start = time.perf_counter()
    with page.expect_download() as download:
        page.locator('#save').evaluate('e=>e.click()')
    download.value.path()
    result['Enregistrer (ms)'] = (time.perf_counter() - start) * 1000
    client.send('HeapProfiler.collectGarbage')
    result['Mémoire (Mo)'] = client.send('Runtime.getHeapUsage')['usedSize'] / 1e6
    context.close()
    return result


def main(files):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        rows = {file: [measure(browser, file) for _ in range(5)] for file in files}
        browser.close()
    print('| Mesure | ' + ' | '.join(Path(file).stem for file in files) + ' |')
    print('| --- |' + ' ---: |' * len(files))
    for name in rows[files[0]][0]:
        print(f'| {name} | ' + ' | '.join(f'{statistics.median(run[name] for run in rows[file]):.1f}' for file in files) + ' |')
    print('| Taille du fichier (Mo) | ' + ' | '.join(f'{Path(file).stat().st_size / 1e6:.2f}' for file in files) + ' |')


if __name__ == '__main__':
    main(sys.argv[1:])
