"""Depuis la racine : python3 reports/v45/M45-A/temoin.py (Playwright Python)."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright


def save(page):
    with page.expect_download() as download:
        page.click('#save')
    return json.loads(download.value.path().read_bytes())


def inspect(browser, mount):
    p=browser.new_page(offline=True,viewport=dict(width=1366,height=768))
    p.set_default_timeout(5000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(Path('mimosa-v44.html').resolve().as_uri())
    # Charger une première fois les valeurs par défaut de validateDoc.
    save(p)
    p.reload()
    p.evaluate("""() => {
      window.events=[];
      document.addEventListener('contextmenu', e=>events.push(e.defaultPrevented));
    }""")
    if mount:
        p.click('#mountMode')
        p.click('#mountElectrical')
        p.click('#mountUseTemplate')
        stage='#mountStage'
        target='[data-mount-node]'
    else:
        stage='#stage'
        target='#scene [data-kind=bond]'
    before=save(p)
    p.click('#title',button='right')
    assert p.evaluate('events.pop()') is False
    p.focus(stage)
    p.keyboard.press('Shift+F10')
    assert not p.locator('[role=menu]:visible,.menu-panel:visible').count()
    p.keyboard.press('Escape')
    p.locator(target).first.click(button='right',force=True)
    assert p.evaluate('events.pop()')==(not mount)
    assert not p.locator('[role=menu]:visible,.menu-panel:visible').count()
    assert save(p)==before
    p.focus(stage)
    p.keyboard.press('Control+a')
    p.keyboard.press('Delete')
    removed=save(p)
    assert removed!=before
    p.click('#undo')
    assert save(p)==before
    p.click('#redo')
    assert save(p)==removed
    p.click('#undo')
    p.focus(stage)
    p.keyboard.press('Control+a')
    p.get_by_role('button',name='Édition',exact=True).click()
    p.locator('#menus .menu-panel:visible button').filter(has_text='Supprimer').first.click()
    assert save(p)==removed
    p.click('#undo')
    assert save(p)==before
    p.reload()
    assert save(p)==before
    if mount:
        p.click('#mountMode')
        p.click('#mountMechanics')
        p.select_option('#mountTemplate',label='Ressort et amortisseur en parallèle')
        p.click('#mountUseTemplate')
        assert p.locator(target).count()==2
        p.click('#mountLayersTab')
        p.locator('[title="Verrouiller le calque"]').first.click()
        assert p.locator(target).count()==0
        protected=save(p)
        p.focus(stage)
        p.keyboard.press('Control+a')
        p.keyboard.press('Delete')
        remaining=save(p)
        def nodes(doc):
            return [n for i in doc['items'] if i.get('mount',{}).get('subject')=='mechanics'
                    for n in i['mount']['nodes']]
        assert len(nodes(protected))==2 and nodes(remaining)==nodes(protected)
    assert not errors,errors
    print(browser.version,stage,'OK',flush=True)
    p.close()


with sync_playwright() as api:
    for engine in ['chromium','firefox']:
        browser=getattr(api,engine).launch(executable_path=os.getenv('CHROMIUM') if engine=='chromium' else None)
        for mount in [False,True]:
            inspect(browser,mount)
        browser.close()
