"""M2 · Application numérique dans le véritable dialogue du circuit."""
import json
from pathlib import Path
from playwright.sync_api import expect
from temoins_u01 import isolated_context

def check_divider(browser, url, out):
    context=isolated_context(browser,accept_downloads=True)
    try:
        g=context.new_page()
        errors=[]
        g.on('pageerror',lambda e: errors.append(str(e)))
        g.goto(url)
        doc=json.loads(Path(__file__).with_name('u01').joinpath('circuit.orbital').read_text())
        nodes=doc['items'][0]['mount']['nodes']
        for node,value in zip(nodes,['10 V','1 kΩ','1 kΩ']):
            node['value']=value
        g.set_input_files('#fileInput',{'name':'diviseur.orbital','mimeType':'application/json','buffer':json.dumps(doc).encode()})
        expect(g.locator('#statusText')).to_have_text('Import terminé')
        g.click('#mountMode')
        g.click('#mountElectrical')
        g.locator('#menus > div > button',has_text='Électricité').click()
        g.locator('#menus .menu-panel button',has_text='Calculer U et I').click()
        row=g.locator('.electric-readings article').filter(has=g.locator('h4',has_text='R₂'))
        expect(row.locator('strong')).to_have_text('U = 5 V · I = 5 mA')
        expect(row).to_contain_text('10·1000 / (1000 + 1000)')
        row.scroll_into_view_if_needed()
        g.screenshot(path=out/'diviseur.png')
        row.locator('button').click()
        expect(g.locator('#dialog')).not_to_be_visible()
        with g.expect_download() as save:
            g.click('#save')
        saved=json.loads(save.value.path().read_bytes())['items'][0]['mount']['nodes']
        if saved[2]['callouts'][-1]['text']!='U = 5 V · I = 5 mA' or errors:
            raise AssertionError((saved[2],errors))
        g.click('#undo')
        with g.expect_download() as save:
            g.click('#save')
        if json.loads(save.value.path().read_bytes())['items'][0]['mount']['nodes'][2].get('callouts'):
            raise AssertionError('La légende subsiste après annulation')
        print('M2 OK · 5 V et 5 mA, légende enregistrée puis annulée')
        resistor=g.locator('#mountScene g[data-mount-node="'+nodes[2]['id']+'"]')
        resistor.click()
        field=g.locator('#mountValue')
        for raw,expected in [('1,5k','1,5 kΩ'),('4k7','4,7 kΩ'),('R','R'),('10 kohm','10 kΩ')]:
            field.fill(raw)
            field.press('Tab')
            expect(field).to_have_value(expected)
            expect(g.locator('#mountValueError')).to_be_hidden()
        field.fill('abc')
        field.press('Tab')
        expect(field).to_have_attribute('aria-invalid','true')
        expect(g.locator('#mountValueError')).to_contain_text('10 kΩ')
        g.screenshot(path=out/'valeur-invalide.png')
        with g.expect_download() as save:
            g.click('#save')
        stored=json.loads(save.value.path().read_bytes())['items'][0]['mount']['nodes'][2]['value']
        if stored!='10 kΩ' or errors:
            raise AssertionError((stored,errors))
        field.fill('2k')
        field.press('Tab')
        expect(field).to_have_value('2 kΩ')
        expect(field).to_have_attribute('aria-invalid','false')
        print('M3 OK · unités normalisées, signalement, conservation et correction')
    finally:
        context.close()
