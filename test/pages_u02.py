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
        prompts = []
        def discard(dialog):
            prompts.append(dialog.message)
            if len(prompts) == 1:
                dialog.dismiss()
            else:
                dialog.accept()
        g.on('dialog', discard)
        g.click('#pageSettings')
        margin = g.locator('#dialogBody [name=margin]')
        original = margin.input_value()
        changed = '12' if original != '12' else '13'
        margin.fill(changed)
        g.keyboard.press('Escape')
        expect(g.locator('#dialog')).to_be_visible()
        expect(margin).to_have_value(changed)
        margin.fill(original)
        g.click('#dialog footer [value=cancel]')
        expect(g.locator('#dialog')).to_be_hidden()
        assert len(prompts) == 1
        g.click('#pageSettings')
        margin.fill(changed)
        g.click('#dialog .dialog-head [value=cancel]')
        expect(g.locator('#dialog')).to_be_hidden()
        g.click('#pageSettings')
        expect(margin).to_have_value(original)
        margin.fill(changed)
        g.click('#confirm')
        g.click('#pageSettings')
        expect(margin).to_have_value(changed)
        g.keyboard.press('Escape')
        expect(g.locator('#dialog')).to_be_hidden()
        assert len(prompts) == 2 and all('Abandonner' in msg for msg in prompts)
        g.remove_listener('dialog', discard)
        print('M73 OK · conserver, rétablir, abandonner et appliquer', flush=True)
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
