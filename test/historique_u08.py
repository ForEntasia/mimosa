"""M75 et M32 : Annuler suit l’ordre réel des actions, entre pages, ateliers et schémas de cours."""
from playwright.sync_api import expect
from temoins_u01 import isolated_context
from barrette_u07 import saved

def check_history(browser, url, out=None):
    errors = []
    ctx = isolated_context(browser, ecran=True, viewport={'width':1366,'height':768}); g = ctx.new_page()
    g.on('pageerror', lambda e: errors.append(str(e))); g.goto(url)
    go = lambda i: g.locator('#'+i).evaluate('e=>e.click()')
    status = lambda text: expect(g.locator('#statusText')).to_have_text(text)
    pages = lambda: {p['document']['title']: p for p in saved(g)['pages']}
    mounts = lambda title: [n['key'] for i in pages()[title]['document']['items'] if i.get('mount') for n in i['mount']['nodes']]
    # 1. une molécule tournée ; 2. page 2, une pile ; 3. un schéma de cours ; 4. retour page 1, suppression
    g.keyboard.press('v'); g.keyboard.press('Control+a'); g.keyboard.press('r')
    first = g.locator('#title').input_value(); atoms = len(pages()[first]['document']['atoms'])
    go('addPage'); go('mountMode'); go('mountElectrical'); g.click('[data-id=insert]')
    g.locator('[data-mount-choice=battery]').first.evaluate('e=>e.click()'); g.locator('#mountStage').click(position={'x':300,'y':250})
    second = g.locator('#title').input_value(); assert mounts(second) == ['battery']
    go('mountSchemas'); g.wait_for_selector('#schemasWait', state='hidden'); frame = next(f for f in g.frames if f.parent_frame)
    frame.evaluate("()=>{doc.push(mk('texte',{x:0,y:0,l:'a'}));commit()}"); frame.evaluate("()=>{doc.push(mk('texte',{x:60,y:60,l:'b'}));commit()}")
    g.locator('#pageTabs button').first.click(); g.keyboard.press('Control+a'); g.keyboard.press('Delete')
    assert not pages()[first]['document']['atoms']
    # Le bouton dit ce qu’il va faire
    undo = g.locator('#screenUndo'); undo.hover(); expect(undo).to_have_attribute('title', f'Annuler : supprimer {atoms} objets (Ctrl+Z)')
    undo.click(); status(f'Annulé : supprimer {atoms} objets'); assert len(pages()[first]['document']['atoms']) == atoms
    # L’action suivante est sur l’autre page, dans Schémas de cours : Mimosa y retourne
    undo.click(); expect(g.locator('#statusText')).to_contain_text('Annulé : poser texte · '+second); assert frame.evaluate('doc.length') == 1
    expect(g.locator('#schemasWorkspace')).to_be_visible()
    # Même ordre depuis le clavier de l’éditeur de cours
    frame.locator('#cv').focus(); g.keyboard.press('Control+z'); expect(g.locator('#statusText')).to_contain_text('Annulé : poser texte'); assert frame.evaluate('doc.length') == 0
    g.keyboard.press('Control+z'); status('Annulé : poser Pile E1'); expect(g.locator('#mountStage')).to_be_visible(); assert mounts(second) == []
    g.keyboard.press('Control+z'); expect(g.locator('#statusText')).to_contain_text('Annulé : tourner'); assert g.locator('#title').input_value() == first
    expect(undo).to_be_disabled(); g.keyboard.press('Control+z'); expect(g.locator('#sheetMessage')).to_contain_text('Rien à annuler')
    # Tout rétablir dans l’ordre
    for _ in range(5): g.keyboard.press('Control+y'); g.wait_for_timeout(120)
    expect(g.locator('#screenRedo')).to_be_disabled()
    assert mounts(second) == ['battery'] and len(pages()[second]['schema']['objets']) == 2 and not pages()[first]['document']['atoms']
    # Un appui long ouvre la liste, sans annuler ; un choix annule jusqu’à cette ligne
    box = undo.bounding_box(); g.mouse.move(box['x']+20, box['y']+15); g.mouse.down(); g.wait_for_timeout(600); g.mouse.up()
    rows = g.locator('#undoList button'); expect(rows).to_have_count(5); assert not pages()[first]['document']['atoms']
    if out: g.screenshot(path=out/'annuler-liste.png')
    g.keyboard.press('Escape'); expect(g.locator('#undoList')).to_be_hidden()
    undo.focus(); g.keyboard.press('ArrowDown'); g.keyboard.press('ArrowDown'); g.keyboard.press('Enter')
    assert len(pages()[first]['document']['atoms']) == atoms and len(pages()[second]['schema']['objets']) == 1
    # Une nouvelle action efface ce qui restait à rétablir
    frame.evaluate("()=>{doc.push(mk('texte',{x:9,y:9,l:'c'}));commit()}"); expect(g.locator('#screenRedo')).to_be_disabled()
    # L’historique des dessins survit au rechargement
    g.wait_for_timeout(400); g.reload(); expect(g.locator('#undo')).to_be_enabled()
    ctx.close(); assert not errors, errors
    print('M75 M32 OK · un seul historique, actions nommées, liste au clic long', flush=True)

if __name__ == '__main__':
    import sys
    from pathlib import Path
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = getattr(p, sys.argv[2] if len(sys.argv) > 2 else 'chromium').launch()
        check_history(browser, Path(sys.argv[1]).resolve().as_uri(), Path('/tmp/vues')); browser.close()
