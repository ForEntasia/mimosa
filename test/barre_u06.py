"""M18, M59 et M60 dans un vrai navigateur."""
from playwright.sync_api import expect
from temoins_u01 import isolated_context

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
            g.click('#mountMode')
        g.click('#'+tab)
        size = g.evaluate("""()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),
          f=r('#mountStage'),b=document.querySelector('#mountToolsBar');
          const tops=[...b.querySelectorAll('.mount-actions > :not([hidden])')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect());
          const u=[...document.querySelectorAll('.utility-bar > :not([hidden])')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect());
          return {part:f.width*f.height/innerWidth/innerHeight,haut:b.clientHeight,depasse:b.scrollWidth-b.clientWidth,
            lignes:Math.max(...tops.map(t=>t.top))-Math.min(...tops.map(t=>t.bottom)),
            recouvre:u.some((x,i)=>i&&x.left<u[i-1].right-1)}}""")
        assert size['part'] >= .5, (tab, size)
        assert size['haut'] < 44 and size['lignes'] < 0 and size['depasse'] <= 0, (tab, size)
        assert not size['recouvre'], (tab, size)
    g.click('#mountOptics')
    expect(g.locator('#mountRay')).to_be_visible()
    g.click('#mountMenuSelection')
    g.click('#mountLassoSelect')
    expect(g.locator('#mountStage')).to_have_attribute('data-tool', 'lasso')
    expect(g.locator('#mountMenuSelection')).to_have_attribute('data-active', 'true')
    g.focus('#mountMenuModifier')
    g.keyboard.press('ArrowDown')
    expect(g.locator('#mountGroups')).to_be_focused()
    g.keyboard.press('Escape')
    expect(g.locator('#mountGroups')).to_be_hidden()
    g.click('#mountMechanics')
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
