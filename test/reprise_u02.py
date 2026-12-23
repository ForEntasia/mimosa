"""Parcours hors ligne M6 à M9."""
from playwright.sync_api import TimeoutError, expect
from temoins_u01 import isolated_context


def linked_window(ctx, g, url):
    # Le Chromium de contrôle sépare parfois le stockage de deux fenêtres file://, même sans Mimosa.
    for attempt in range(12):
        other=ctx.new_page()
        other.goto(url)
        mark=f'essai-{attempt}'
        g.evaluate("v=>localStorage.setItem('controle-fenetres',v)",mark)
        try:
            other.wait_for_function("v=>localStorage.getItem('controle-fenetres')===v",arg=mark,timeout=1500)
            return other
        except TimeoutError:
            other.close()
            if attempt%2: g.reload()
    raise AssertionError('Le navigateur ne partage pas le stockage entre deux fenêtres.')


def check_resume(browser, url, out):
    ctx = isolated_context(browser, viewport={'width': 1366, 'height': 768})
    errors = []
    try:
        g = ctx.new_page()
        g.on('pageerror', lambda e: errors.append(str(e)))
        g.goto(url)
        title = g.locator('#title')
        before = title.input_value()
        for name, message in [('texte.docx','Word'),('texte.pdf','PDF'),('abime.orbproj','Projet illisible')]:
            g.set_input_files('#fileInput', {'name': name, 'mimeType': 'application/octet-stream', 'buffer': b'CC'})
            expect(g.locator('#importError')).to_contain_text(message)
            expect(g.locator('#importError')).to_contain_text('pas changé')
            g.keyboard.press('Escape')
            expect(title).to_have_value(before)
        png = g.locator('#theme').screenshot()
        g.set_input_files('#fileInput', {'name':'photo.png','mimeType':'image/png','buffer':png})
        expect(g.locator('#confirm')).to_have_text('Poser sur la page')
        g.click('#confirm')
        expect(g.locator('#scene image')).to_have_count(1)
        g.click('#undo')
        expect(g.locator('#scene image')).to_have_count(0)
        print('M6 OK · Word, PDF, faux projet et image annulable',flush=True)

        title.fill('Atelier mémorisé')
        title.press('Tab')
        g.click('#addPage')
        g.click('#mountMode')
        g.click('#mountElectrical')
        g.click('#mountPlus')
        zoom = g.locator('#mountStage').get_attribute('viewBox')
        g.reload()
        expect(g.locator('#mountElectrical')).to_have_attribute('aria-pressed','true')
        expect(g.locator('#mountStage')).to_have_attribute('viewBox',zoom)
        tabs=g.locator('#pageTabs button')
        tabs.first.click()
        expect(g.locator('#drawMode')).to_have_attribute('aria-pressed','true')
        expect(title).to_have_value('Atelier mémorisé')
        g.click('#undo')
        expect(title).to_have_value(before)
        tabs.last.click()
        expect(g.locator('#mountElectrical')).to_have_attribute('aria-pressed','true')
        print('M7 OK · atelier, zoom et annulation après rechargement',flush=True)

        def simulate():
            g.locator('#menus > div > button',has_text='Calculer').click()
            g.locator('#menus .menu-panel button',has_text='Simulation temporelle').click()
        simulate()
        expect(g.locator('#dialogBody')).to_contain_text('condensateur ou une bobine')
        g.get_by_text('Voir un exemple',exact=True).click()
        g.get_by_text('Un pas',exact=True).click()
        expect(g.locator('#dialogBody .symbolic-result')).not_to_be_empty()
        g.screenshot(path=out/'simulation-exemple.png')
        g.keyboard.press('Escape')
        expect(g.locator('#mountScene [data-mount-node]')).to_have_count(0)
        simulate()
        g.get_by_text('Ajouter un condensateur',exact=True).click()
        expect(g.locator('#mountScene g[data-mount-node]')).to_have_count(1)
        print('M8 OK · exemple autonome et ajout du condensateur',flush=True)

        g.evaluate("window.dispatchEvent(new Event('pagehide'))")
        other=linked_window(ctx,g,url)
        title.fill('Original')
        title.press('Tab')
        g.evaluate("window.dispatchEvent(new Event('pagehide'))")
        # WebKit transmet la sauvegarde à l’autre fenêtre avec un léger retard.
        other.wait_for_function("localStorage.getItem('mimosa-project-v3')?.includes('Original')")
        other.locator('#title').fill('Copie')
        other.locator('#title').press('Tab')
        expect(other.locator('#storageReason')).to_contain_text('Mimosa est déjà ouvert ailleurs')
        other.click('#rescueCopy')
        expect(other.locator('#saved')).to_contain_text('Copie locale')
        other.reload()
        expect(other.locator('#title')).to_have_value('Copie')
        g.reload()
        expect(title).to_have_value('Original')
        print('M9 OK · deux fenêtres et copie indépendante',flush=True)
        if errors:
            raise AssertionError(errors)
    finally:
        ctx.close()
