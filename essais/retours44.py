"""Depuis la racine, python3 test/retours44.py. Navigateurs de test uniquement."""
from interface44 import modes, sync_playwright, os, Path
import json


def visit(page):
    page.click('#chemistryMode')
    for index,mode in enumerate(modes):
        if index==3:
            page.click('#mountMode')
        page.click('#'+mode)
        assert page.get_attribute('#'+mode,'aria-pressed')=='true'
        assert page.is_visible('#stage')==(index<2)
        assert page.is_visible('#mountStage')==(index>=2)
        assert page.is_visible('#mountScope')==(index>=3)
        assert page.is_visible('#chemistryModules')==(index<3)
        assert not page.evaluate('document.documentElement.scrollWidth>innerWidth')
    page.click('#chemistryMode')


def saved(page):
    with page.expect_download() as download:
        page.click('#save')
    return download.value.path().read_bytes()


def exercise(browser):
    old=browser.new_page(offline=True)
    old.goto(Path('mimosa-v43.html').resolve().as_uri())
    original=saved(old)
    old.close()
    p=browser.new_page(offline=True,viewport=dict(width=1366,height=768))
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.set_default_timeout(5000)
    p.goto(Path('mimosa-v44.html').resolve().as_uri())
    p.click('#open')
    p.set_input_files('#fileInput',dict(name='ancienne.orbital',mimeType='application/json',buffer=original))
    p.wait_for_selector('#dialog',state='hidden')
    visit(p)
    p.click('#drawMode')
    p.click('[data-tool=text]')
    p.mouse.click(220,450)
    p.fill('[name=text]','Essai')
    p.press('[name=text]','Control+a')
    p.keyboard.insert_text('H_{2}O')
    assert p.input_value('[name=text]')=='H_{2}O'
    p.click('#confirm')
    annotated=json.loads(saved(p))
    assert any(i.get('text')=='H_{2}O' for i in annotated['items'])
    visit(p)
    p.click('#undo')
    assert not any(i.get('text')=='H_{2}O' for i in json.loads(saved(p))['items'])
    p.click('#redo')
    assert json.loads(saved(p))==annotated
    p.click('#addPage')
    visit(p)
    p.click('#pageTabs button:first-child')
    visit(p)
    project=json.loads(saved(p))
    assert len(project['pages'])==2 and project['pages'][0]['document']==annotated
    p.click('#mountMode')
    p.click('#mountMechanics')
    p.click('#mountUseTemplate')
    p.click('#toggleModels')
    p.click('#toggleSymbols')
    p.click('#chemistryMode')
    p.click('#mountMode')
    assert not p.is_visible('#modelPanel') and not p.is_visible('#symbolPanel')
    p.click('#toggleSymbols')
    p.click('#toggleModels')
    assert p.is_visible('#modelPanel') and p.is_visible('#symbolPanel')
    p.click('#theme')
    p.reload()
    visit(p)
    assert p.get_attribute('html','data-theme')=='dark'
    assert not errors,errors
    print(browser.version,'import, texte, historique, pages et retour 11/11 OK',flush=True)
    p.close()


if __name__=='__main__':
    with sync_playwright() as api:
        for engine in ['chromium','firefox']:
            browser=getattr(api,engine).launch(executable_path=os.getenv('CHROMIUM') if engine=='chromium' else None)
            exercise(browser)
            browser.close()
