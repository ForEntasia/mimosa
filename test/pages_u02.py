"""M5 · Annulation immédiate et remise après réouverture hors ligne."""
import json
from playwright.sync_api import expect
from temoins_u01 import isolated_context


def check_pages(browser, url, out):
    ctx = isolated_context(browser, accept_downloads=True)
    try:
        g = ctx.new_page()
        errors = []
        g.on('pageerror', lambda error: errors.append(str(error)))
        g.goto(url)
        g.click('#addPage')
        tabs = g.locator('#pageTabs button')
        expect(tabs).to_have_count(2)
        title = tabs.last.inner_text()

        def delete_active():
            g.click('#pageSettings')
            g.click('#dropPage')
            g.click('#confirm')
            expect(tabs).to_have_count(1)

        delete_active()
        g.locator('#statusText button').click()
        expect(tabs).to_have_count(2)
        expect(tabs.last).to_have_attribute('aria-pressed', 'true')
        delete_active()
        with g.expect_download() as save:
            g.click('#save')
        data = save.value.path().read_bytes()
        assert save.value.suggested_filename.endswith('.orbproj')
        assert json.loads(data)['trash'][0]['page']['document']['title'] == title
        g.set_input_files('#fileInput', {'name': 'pages.orbproj', 'mimeType': 'application/json', 'buffer': data})
        expect(g.locator('#statusText')).to_have_text('Projet importé')
        g.click('#pageSettings')
        g.screenshot(path=out/'corbeille.png')
        g.get_by_role('button', name='Remettre '+title, exact=True).click()
        expect(tabs).to_have_count(2)
        expect(tabs.last).to_have_text(title)
        expect(tabs.last).to_have_attribute('aria-pressed', 'true')
        if errors:
            raise AssertionError(errors)
        print('M5 OK · Annuler et Remettre après réouverture du projet')
    finally:
        ctx.close()
