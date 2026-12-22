"""Parcours hors ligne des commandes, des banques et des préférences."""
from playwright.sync_api import expect
from temoins_u01 import isolated_context


def check_commands(browser, url, out):
    ctx = isolated_context(browser, viewport={'width':1366,'height':768})
    errors = []
    try:
        g=ctx.new_page()
        g.on('pageerror',lambda e: errors.append(str(e)))
        g.goto(url)
        field=g.locator('#commandSearch')
        first=g.locator('#commandList button').first

        def search(query,label):
            if not field.is_visible():
                g.click('#palette')
            field.fill(query)
            expect(first).to_contain_text(label)

        expect(g.locator('#open')).to_contain_text('Ouvrir')
        expect(g.locator('#reaction')).to_have_text('Bilan de réaction')
        expect(g.locator('#spatial')).to_have_text('Vue 3D')
        search('mécanisme local','Étape de mécanisme')
        search('vsepr','Vue 3D')
        search('bode','Bode et échelon')
        search('self','Bobine')
        search('ampoule','Lampe')
        search('condensatur','Condensateur')
        search('condo','Condensateur')
        expect(first).to_contain_text('Trouvé en Électricité')
        first.click()
        expect(g.locator('#mountElectrical')).to_have_attribute('aria-pressed','true')
        expect(g.locator('#mountStage')).to_have_attribute('data-tool','place')
        search('imprimer','Imprimer le projet')
        search('lentille convergente','Optique')
        first.click()
        expect(g.locator('#mountOptics')).to_have_attribute('aria-pressed','true')
        search('BÉCHER','Bécher')
        first.click()
        expect(g.locator('#chemMountMode')).to_have_attribute('aria-pressed','true')
        search('bode','Bode et échelon')
        field.press('Escape')
        expect(g.locator('#dialog')).not_to_be_visible()
        print('Recherche OK · synonymes, faute, ateliers et Échap',flush=True)

        search('banque de réactions','Banque de réactions')
        first.click()
        expect(g.locator('#dialogTitle')).to_have_text('Réactions')
        choices=g.locator('#orgList option')
        expect(choices).to_have_count(194)
        g.locator('#orgSearch').fill('Lindlar 303')
        expect(choices).to_have_count(1)
        tabs=g.locator('.reaction-tabs button')
        tabs.last.click()
        expect(g.locator('#orgSearch')).to_have_value('Lindlar 303')
        g.locator('#orgSearch').fill('')
        expect(choices).to_have_count(12)
        g.locator('#orgSearch').fill('acétone')
        expect(g.locator('#confirm')).to_be_visible()
        g.screenshot(path=out/'reactions.png')
        g.click('#confirm')
        expect(g.locator('#dialog')).not_to_be_visible()
        g.click('#undo')
        print('Réactions OK · 194 fiches et 12 exemples, recherche et insertion',flush=True)

        g.click('#settings')
        g.locator('[name=textScale]').select_option('larger')
        g.click('#confirm')
        g.reload()
        expect(g.locator('html')).to_have_attribute('data-text-scale','larger')
        expect(g.locator('html')).to_have_css('font-size','19px')
        search('Bode','Bode et échelon')
        g.screenshot(path=out/'recherche-grands-caracteres.png')
        if errors:
            raise AssertionError(errors)
        print('Lecture OK · préférence conservée et recherche en grand',flush=True)
    finally:
        ctx.close()
