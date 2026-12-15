"""BROWSERS=chromium python3 -B test/properties63.py mimosa-v63.html"""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright


def check(page,width):
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_default_timeout(4000)
    current=Path(sys.argv[1]).resolve()

    def click(selector):
        expect(page.locator(selector)).to_be_enabled()
        page.locator(selector).evaluate('b=>b.click()')

    def molecule(smiles):
        click('#open')
        page.locator('#dialog textarea[name=smiles]').fill(smiles)
        click('#confirm')

    def save():
        with page.expect_download() as result:
            click('#save')
        return result.value.path().read_bytes()

    def load(data):
        page.locator('#fileInput').set_input_files({
            'name':'source.orbital','mimeType':'application/json','buffer':data})
        expect(page.locator('#statusText')).to_have_text('Import terminé')

    def read(button,count=None):
        click('#'+button)
        body=page.locator('#dialogBody')
        if count:
            expect(body.locator('.bond-dipoles tbody tr')).to_have_count(count)
            assert body.evaluate('b=>b.scrollWidth<=b.clientWidth+1')
        text=body.inner_text()
        page.keyboard.press('Escape')
        return text

    page.goto(current.with_name('mimosa-v62.1.html').as_uri())
    molecule('CCO')
    prior=save()
    page.goto(current.as_uri())
    assert page.title()=='mimosa v63'
    load(prior)
    ethanol=read('oxidation')
    assert all(t in ethanol for t in ['−3','−1','−2','2 e⁻','Somme des nombres d’oxydation 0']),ethanol
    assert 'Dipôle total' in read('polarity',8)
    molecule('O=C=O')
    carbon=read('polarity',2)
    assert '180,0°' in carbon and '0,00 D' in carbon,carbon
    click('#undo')
    assert read('oxidation')==ethanol
    click('#redo')
    assert read('polarity',2)==carbon
    molecule('O')
    water=read('polarity',2)
    assert '104,5°' in water and '1,80 D' in water,water
    saved=save()
    page.reload()
    assert read('polarity',2)==water
    molecule('CC=CC')
    assert 'insuffisante' in read('polarity',11)
    load(saved)
    assert read('polarity',2)==water
    expected=json.loads(saved)
    for atom in expected["atoms"]:
        for field in ("xyz","pairAngles","lonePairs","map"):
            atom.setdefault(field,None)
        atom.setdefault("radical",0)
    assert json.loads(save())==expected
    molecule('[O-]C=CC=O')
    assert '3 formes retenues sur 7' in read('simpleResonance')
    assert not errors,errors
    print(width,'OK',flush=True)
with sync_playwright() as api:
    for engine in os.getenv('BROWSERS','chromium firefox').split():
        browser=getattr(api,engine).launch(executable_path=os.getenv(engine.upper()))
        for w,h in [(1366,768),(390,700)]:
            page=browser.new_page(offline=True,viewport={'width':w,'height':h})
            check(page,w)
            page.close()
        browser.close()
