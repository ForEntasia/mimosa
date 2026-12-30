"""BROWSERS=chromium python3 -B test/spectra64.py mimosa-v64.html"""
import csv
import io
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

    def command(name):
        page.keyboard.press('Control+k')
        page.locator('#commandSearch').fill(name)
        page.locator('#commandSearch').press('Enter')

    def action(name):
        page.get_by_role('button',name=name,exact=True).evaluate('b=>b.click()')

    def export(name):
        with page.expect_download() as result:
            action(name)
        return list(csv.reader(io.StringIO(result.value.path().read_text()),delimiter=';'))

    def trace():
        command('Importer un spectre expérimental')
        page.locator('[name=kind]').select_option('nmr')
        page.locator('[name=nucleus]').select_option('H')
        page.locator('[name=points]').fill('0;0\n1;3\n2;0\n3;2\n4;0')
        click('#confirm')
        expect(body).to_contain_text('Unité ou ordonnée absente')

    body=page.locator('#dialogBody')
    page.goto(current.with_name('mimosa-v63.html').as_uri())
    molecule('CCO')
    prior=save()
    page.goto(current.as_uri())
    assert page.title()=='mimosa v64'
    load(prior)
    original=json.loads(save())
    molecule('O')
    water=json.loads(save())
    assert len(water['atoms'])==1
    click('#undo')
    assert json.loads(save())==original
    click('#redo')
    assert json.loads(save())==water
    click('#undo')
    assert json.loads(save())==original
    if not page.locator('#spectrum button').count():
        click('#panel')
    click('#analysisTab')
    with page.expect_download() as result:
        click('#spectrum button')
    assert 'Estimation RMN' in result.value.path().read_text()
    command('Spectre IR')
    assert export('Exporter les bandes estimées')[1][0]=='Estimation IR'
    page.keyboard.press('Escape')
    command('Importer un spectre expérimental')
    data=b"""##TITLE=Standard
##DATA TYPE=INFRARED SPECTRUM
##XUNITS=1/CM
##YUNITS=TRANSMITTANCE
##XYPOINTS=(XY..XY)
3400,90 3300,20 3200,90 1750,90 1720,35 1680,90
##END="""
    page.locator('[name=spectralFile]').set_input_files({'name':'test.dx','mimeType':'text/plain','buffer':data})
    click('#confirm')
    expect(body).to_contain_text('O–H')
    before=export('Exporter les extrema')
    assert [float(row[3]) for row in before[1:]]==[3300,1720]
    assert before[1][0]=='Import JCAMP-DX'
    dots=body.locator('svg circle')
    initial=float(dots.first.get_attribute('cx'))
    action('Inverser l’axe')
    assert float(dots.first.get_attribute('cx'))>initial
    assert export('Exporter les extrema')==before
    page.keyboard.press('Escape')
    for step in range(2):
        trace()
        body.get_by_text('Centrer',exact=True).first.click()
        for a,b in [(0,2),(2,4)]:
            page.locator('[name=zoneStart]').fill(str(a))
            page.locator('[name=zoneEnd]').fill(str(b))
            page.locator('[name=annotation]').fill('note; "A"')
            action('Ajouter la zone')
        rows=export('Exporter les zones')
        assert [float(row[-2]) for row in rows[1:]]==[3,2],rows
        assert float(rows[2][-1])==2/3 and rows[1][-3]=='note; "A"'
        assert 'CH3' in rows[1][-4],rows
        assert body.evaluate('b=>b.scrollWidth<=b.clientWidth+1')
        page.keyboard.press('Escape')
        page.reload()
        assert not page.locator('#dialog').is_visible()
        assert json.loads(save())==original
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
