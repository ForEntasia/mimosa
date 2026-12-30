"""python3 -B test/recette46.py mimosa-v46.html [chromium|firefox]"""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from context45 import saved


def check(page, source):
    page.set_default_timeout(6000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(source.resolve().as_uri())
    assert page.title() == 'mimosa v46'
    saved(page)
    page.reload()
    page.locator('#addPage').click()
    page.locator('#mountMode').click()
    page.locator('#mountElectrical').click()
    canvas = page.locator('#mountStage')
    for fraction, value in [(0.3, '1 kΩ'), (0.7, '4,7 kΩ')]:
        page.locator('#mountSymbols [data-mount-choice="resistor"]').first.click()
        box = canvas.bounding_box()
        canvas.click(position={'x': box['width'] * fraction, 'y': box['height'] / 2})
        page.locator('#mountValue').fill(value)
        page.locator('#mountValue').blur()
    page.locator('#mountSelect').click()
    canvas.focus()
    page.keyboard.press('Control+a')
    panel = page.locator('#mountGroupInspector')
    color = panel.locator('[data-field=color]')
    expect(panel.locator('[data-field=value]')).to_have_attribute('placeholder','valeurs multiples')
    before = saved(page)
    color.fill('#168b62')
    color.press('Escape')
    assert saved(page) == before
    color.fill('#168b62')
    color.press('Enter')
    after = saved(page)
    assert len(after['pages']) == 2
    assert after['pages'][0] == before['pages'][0]
    page.locator('#undo').click()
    assert saved(page) == before
    page.locator('#redo').click()
    assert saved(page) == after
    page.reload()
    page.locator('#fileInput').set_input_files({
        'name':'controle.orbproj','mimeType':'application/json',
        'buffer':json.dumps(after,ensure_ascii=False).encode()
    })
    expect(page.locator('#statusText')).to_have_text('Projet importé')
    reloaded = saved(page)
    assert reloaded == after
    doc = next(p['document'] for p in reloaded['pages'] if p['id']==reloaded['active'])
    nodes = next(i['mount']['nodes'] for i in doc['items'] if i.get('style')=='physics')
    assert [n['value'] for n in nodes] == ['1 kΩ','4,7 kΩ']
    assert [n['paint']['color'] for n in nodes] == ['#168b62','#168b62']
    assert not errors, errors


if __name__ == '__main__':
    with sync_playwright() as pw:
        for engine in sys.argv[2:] or ['chromium','firefox']:
            browser = getattr(pw,engine).launch(executable_path=os.getenv(engine.upper()))
            try:
                page = browser.new_page(offline=True,viewport={'width':1366,'height':768})
                check(page,Path(sys.argv[1]))
                print(engine,browser.version,'OK')
            finally:
                browser.close()
