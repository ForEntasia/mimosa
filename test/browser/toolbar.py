"""M18, M59 et M60 dans un vrai navigateur."""
from playwright.sync_api import expect
from support import isolated_context

TABS = ['chemMountMode'] + ['mount'+k for k in
    'Electrical Optics Mechanics Thermal Fluids Waves Magnetism Measurements'.split()]

def check_bar(browser, url, out):
    ctx = isolated_context(browser, viewport={'width':1366,'height':768})
    g = ctx.new_page()
    errors = []
    g.on('pageerror', lambda e: errors.append(str(e)))
    g.goto(url)
    for i, tab in enumerate(TABS):
        if i == 1:
            g.locator('#mountMode').evaluate('e=>e.click()')
        g.locator('#'+tab).evaluate('e=>e.click()')
        size = g.evaluate("""()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),
          f=r('#mountStage'),b=document.querySelector('#mountToolsBar');
          const tops=[...b.querySelectorAll('.mount-actions > :not([hidden])')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect());
          const u=[...document.querySelectorAll('.utility-bar > :not([hidden])')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect());
          return {part:f.width*f.height/innerWidth/innerHeight,haut:b.clientHeight,depasse:b.scrollWidth-b.clientWidth,
            lignes:Math.max(...tops.map(t=>t.top))-Math.min(...tops.map(t=>t.bottom)),
            recouvre:u.some((x,i)=>i&&x.left<u[i-1].right-1)||u.at(-1).right>innerWidth}}""")
        assert size['part'] >= .5, (tab, size)
        assert size['haut'] < 44 and size['lignes'] < 0 and size['depasse'] <= 0, (tab, size)
        assert not size['recouvre'], (tab, size)
    g.locator('#mountOptics').evaluate('e=>e.click()')
    expect(g.locator('#mountRay')).to_be_visible()
    g.click('#mountMenuSelection')
    g.click('#mountLassoSelect')
    expect(g.locator('#mountStage')).to_have_attribute('data-tool', 'lasso')
    expect(g.locator('#mountMenuSelection')).to_have_attribute('data-active', 'true')
    g.focus('#mountMenuModifier')
    g.keyboard.press('ArrowDown')
    expect(g.locator('#mountOpticalDrawing')).to_be_focused()
    g.keyboard.press('Escape')
    expect(g.locator('#mountOpticalDrawing')).to_be_hidden()
    g.locator('#mountMechanics').evaluate('e=>e.click()')
    g.click('#mountForce')
    expect(g.locator('#mountQuickLink')).to_have_value('force')
    expect(g.locator('#mountStage')).to_have_attribute('data-tool', 'link')
    g.click('#mountMenuSelection')
    g.click('#mountPan')
    before = g.locator('#mountStage').get_attribute('viewBox')
    box = g.locator('#mountStage').bounding_box()
    g.mouse.move(box['x']+300, box['y']+200)
    g.mouse.down()
    g.mouse.move(box['x']+380, box['y']+240)
    g.mouse.up()
    assert g.locator('#mountStage').get_attribute('viewBox') != before
    g.screenshot(path=out/'barre.png')
    ctx.close()
    assert not errors, errors
    print('M18 OK · une ligne et au moins 50 % de feuille dans', len(TABS), 'ateliers', flush=True)

SANS_BULLE = """()=>[...document.querySelectorAll('button,select')].filter(b=>!b.title&&
  !b.closest('#menus,#dialog,#labPanel,.mount-symbols,#disciplineList,#atelierPins')&&!b.classList.contains('bar-menu'))
  .map(b=>b.id||b.textContent.trim().slice(0,40))"""

def check_tips(browser, url, out):
    ctx = isolated_context(browser, viewport={'width':1366,'height':768})
    g = ctx.new_page()
    g.goto(url)
    for i, tab in enumerate(['structureMode','drawMode']+TABS+['mountSchemas']):
        if i == 3:
            g.locator('#mountMode').evaluate('e=>e.click()')
        g.locator('#'+tab).evaluate('e=>e.click()')
        missing = g.evaluate(SANS_BULLE)
        assert not missing, (tab, missing)
    g.locator('#mountElectrical').evaluate('e=>e.click()')
    g.click('#mountSelect')
    expect(g.locator('#keyTip')).to_be_hidden()
    g.keyboard.press('Tab')
    g.keyboard.press('Tab')
    expect(g.locator('#mountConnect')).to_be_focused()
    expect(g.locator('#keyTip')).to_have_text('Relier : relier deux bornes (W)')
    box = g.locator('#keyTip').bounding_box()
    assert box['x'] >= 0 and box['x']+box['width'] <= 1366
    g.screenshot(path=out/'bulle.png')
    g.keyboard.press('Escape')
    expect(g.locator('#keyTip')).to_be_hidden()
    ctx.close()
    print('M59 OK · une bulle sur chaque bouton des douze ateliers, souris et clavier', flush=True)

def check_shortcuts(browser, url, out):
    ctx = isolated_context(browser, viewport={'width':1366,'height':768})
    g = ctx.new_page()
    errors = []
    g.on('pageerror', lambda e: errors.append(str(e)))
    g.goto(url)
    g.locator('#mountMode').evaluate('e=>e.click()')
    g.locator('#mountElectrical').evaluate('e=>e.click()')
    tool = lambda name: expect(g.locator('#mountStage')).to_have_attribute('data-tool', name)
    g.click('#mountSelect')
    for key, name in [('w','link'),('h','pan'),('t','callout'),('v','select')]:
        g.keyboard.press(key)
        tool(name)
    g.click('#help') if g.locator('#help').is_visible() else open_help(g)
    expect(g.locator('#shortcutList')).to_contain_text('Insérer une jonction')
    g.screenshot(path=out/'aide.png')
    g.click('#editShortcuts')
    fields = g.locator('.shortcut-fields input')
    link = g.locator('.shortcut-fields label', has_text='Relier').locator('input')
    link.fill('r')
    g.click('#confirm')
    expect(g.locator('#dialogBody .form-error')).to_contain_text('La touche R est déjà prise par « Relier »')
    g.screenshot(path=out/'raccourcis.png')
    link.fill('x')
    g.click('#confirm')
    expect(g.locator('#dialog')).to_be_hidden()
    g.focus('#mountStage')
    g.keyboard.press('w')
    tool('select')
    g.keyboard.press('x')
    tool('link')
    expect(g.locator('#mountConnect')).to_have_attribute('title', 'Relier : relier deux bornes (X)')
    g.reload()
    if g.locator('#mountMode').get_attribute('aria-pressed') != 'true':
        g.locator('#mountMode').evaluate('e=>e.click()')
    g.locator('#mountOptics').evaluate('e=>e.click()')
    g.focus('#mountStage')
    g.keyboard.press('x')
    tool('link')
    open_help(g)
    expect(g.locator('#shortcutList')).not_to_contain_text('jonction')
    expect(g.locator('#shortcutList')).to_contain_text('RelierX')
    g.keyboard.press('Escape')
    g.locator('#chemistryMode').evaluate('e=>e.click()')
    g.locator('#structureMode').evaluate('e=>e.click()')
    g.keyboard.press('w')
    expect(g.locator('#tools [data-tool=stereo]')).to_have_attribute('aria-pressed', 'true')
    ctx.close()
    assert not errors, errors
    print('M60 OK · lettres communes, aide de l’atelier, conflit signalé et choix conservé', flush=True)

def open_help(g):
    g.locator('#menus > div > button', has_text='Aide').click()
    g.get_by_text('Outils et raccourcis…', exact=True).click()
