"""M74 : les mêmes six gestes dans les douze ateliers."""
import json
from playwright.sync_api import expect
from temoins_u01 import isolated_context
from barre_u06 import TABS

ORDER = [('Modifier',), ('Couper','Copier','Coller','Dupliquer'),
         ('Tourner','Rotation','Pivoter','Mettre ','Organiser','Aligner','Grouper','Dégrouper'),
         ('Sélectionner','Système relié','Tout sélectionner','Cadrer'), ('Supprimer',)]

def rank(name):
    for i, words in enumerate(ORDER):
        if name.startswith(words):
            return i
    return 0

def ordered(names, where):
    ranks = [rank(n) for n in names]
    assert ranks == sorted(ranks), (where, names)
    clips = [n for n in names if rank(n) == 1]
    assert clips == [n for n in ('Couper','Copier','Coller','Dupliquer') if n in clips], (where, clips)
    assert names[0].startswith(('Modifier', 'Ouvrir')) and names[-1].startswith('Supprimer'), (where, names)

def drag(g, a, b):
    g.mouse.move(*a); g.mouse.down(); g.mouse.move((a[0]+b[0])/2, (a[1]+b[1])/2); g.mouse.move(*b); g.mouse.up()

def check_gestures(browser, url, out, ecran=False):
    ctx = isolated_context(browser, ecran=ecran, viewport={'width':1366,'height':768})
    g = ctx.new_page()
    # Dans l’écran simplifié, les boutons d’origine sont rangés ailleurs mais répondent toujours.
    press = (lambda s: g.locator(s).first.evaluate('e=>e.click()')) if ecran else g.click
    errors = []
    g.on('pageerror', lambda e: errors.append(str(e)))
    g.goto(url)
    menu = lambda: g.locator('.canvas-context button').evaluate_all('l=>l.map(b=>b.getAttribute("aria-label"))')

    # Structure : atome, liaison, molécule
    g.keyboard.press('v')
    atom = lambda n: g.evaluate("""n=>{const r=document.querySelectorAll('#scene [data-kind=atom]')[n].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}""", n)
    # Le dessin est à sa place dès l’ouverture, sans saut
    here = atom(0)
    g.wait_for_timeout(300)
    after = atom(0)
    assert abs(here[0]-after[0]) < 1.5 and abs(here[1]-after[1]) < 1.5, (here, after)
    g.mouse.dblclick(*here)
    expect(g.locator('#dialogTitle')).to_have_text('Tableau périodique')
    g.keyboard.press('Escape')
    g.mouse.click(*here, button='right')
    ordered(menu(), 'Structure')
    assert 'Sélectionner la molécule' in menu()
    g.keyboard.press('Escape')
    g.keyboard.down('Shift'); g.mouse.dblclick(*here); g.keyboard.up('Shift')
    g.mouse.click(*here, button='right')
    expect(g.locator('.context-title')).to_have_text('Sélection · 26')
    g.keyboard.press('Escape')

    # Dessin : Maj + clic garde le premier tracé
    press('#drawMode')
    box = g.locator('#stage').bounding_box()
    at = lambda x, y: (box['x']+x, box['y']+y)
    press('#addPage')
    press('#drawRail [data-draw-shape=line]')
    drag(g, at(200,200), at(320,200))
    drag(g, at(200,300), at(320,300))
    g.keyboard.press('Escape')
    g.keyboard.press('v')
    g.mouse.click(*at(240,200))
    g.keyboard.down('Shift'); g.mouse.click(*at(240,300)); g.keyboard.up('Shift')
    g.mouse.click(*at(240,300), button='right')
    expect(g.locator('.context-title')).to_have_text('Sélection · 2')
    g.keyboard.press('Escape')
    g.mouse.click(*at(500,420))
    g.mouse.dblclick(*at(240,200))
    expect(g.locator('#dialog')).to_be_visible()
    g.keyboard.press('Escape')
    g.mouse.click(*at(240,200), button='right')
    ordered(menu(), 'Dessin')
    g.keyboard.press('Escape')

    # Neuf ateliers de montage
    for i, tab in enumerate(TABS):
        press('#chemistryMode' if i == 0 else '#mountMode')
        press('#'+tab)
        press('#mountMenuSelection'); press('#mountRectangleSelect'); press('#mountSelect')
        stage = g.locator('#mountStage').bounding_box()
        spot = lambda x, y: (stage['x']+x, stage['y']+y)
        nodes = g.locator('#mountScene g[data-mount-node]')
        for x in (250, 550):
            g.locator('#mountSymbols [data-mount-choice]').nth(1).evaluate('e=>e.click()')
            g.mouse.click(*spot(x, 280))
            g.keyboard.press('Escape')
        ids = list(dict.fromkeys(nodes.evaluate_all("l=>l.map(n=>n.getAttribute('data-mount-node'))")))
        assert len(ids) == 2, (tab, ids)
        title = lambda: g.locator('#mountInspectTitle').inner_text()
        def center(n):
            b = g.locator(f'#mountScene g[data-mount-node="{ids[n]}"]').first.bounding_box()
            return b['x']+b['width']/2, b['y']+b['height']/2
        first, second = center(0), center(1)
        g.mouse.click(*first)
        g.keyboard.down('Shift'); g.mouse.click(*second); g.keyboard.up('Shift')
        assert '2 éléments' in g.locator('#mountHint').inner_text(), (tab, g.locator('#mountHint').inner_text(), ids, g.evaluate('p=>document.elementsFromPoint(...p).slice(0,3).map(e=>e.outerHTML.slice(0,160))', list(second)))
        g.mouse.click(*spot(400, 60))
        drag(g, spot(60, 60), spot(840, 500))
        assert '2 éléments' in g.locator('#mountHint').inner_text(), (tab, g.locator('#mountHint').inner_text(), ids, g.evaluate('p=>document.elementsFromPoint(...p).slice(0,3).map(e=>e.outerHTML.slice(0,160))', list(second)))
        g.mouse.click(*spot(400, 60))
        drag(g, first, (first[0]+48, first[1]+60))
        moved = center(0)
        assert moved[1]-first[1] > 30, (tab, first, moved)
        g.mouse.click(*moved, button='right')
        ordered(menu(), tab)
        g.keyboard.press('Escape')
        g.mouse.dblclick(*center(0))
        assert g.locator('#dialog').is_visible() or g.evaluate("['mountLabel','mountValue'].includes(document.activeElement.id)"), (tab, g.evaluate('[document.activeElement.outerHTML.slice(0,200),document.querySelector("#mountHint").textContent,document.querySelector("#mountLabel").offsetParent===null]'))
        if g.locator('#dialog').is_visible():
            g.keyboard.press('Escape')

    # Schémas de cours
    press('#mountSchemas')
    g.wait_for_selector('#schemasWait', state='hidden')
    frame = next(f for f in g.frames if f.parent_frame)
    ev = frame.evaluate
    ev("doc.push(mk('texte',{x:0,y:0,l:'a'}),mk('fil',{x:200,y:0,x2:400,y2:200})),sel.clear(),commit(),render()")
    if not ecran: expect(g.locator('#selectionRule')).to_be_visible()
    rule = lambda v: g.locator('#selectionRule').evaluate('(e,v)=>{e.value=v}', v)
    origin = lambda: ev("(()=>{const r=cv.getBoundingClientRect();return [r.left+V.x,r.top+V.y,V.k]})()")
    f = g.locator('#schemasFrame').bounding_box()
    def pt(x, y):
        r = origin()
        return f['x']+r[0]+x*r[2], f['y']+r[1]+y*r[2]
    size = lambda: ev('sel.size')
    drag(g, pt(260, -60), pt(330, 40))
    count_touch = size()
    drag(g, pt(230, 60), pt(330, 150))
    assert count_touch == 1 and size() == 0, (count_touch, size())
    rule('inside')
    drag(g, pt(260, -60), pt(330, 40))
    assert size() == 0
    rule('touch')
    drag(g, pt(260, -60), pt(330, 40))
    # Le geste part d’un point libre : la petite barre se tient maintenant au-dessus de l’objet choisi
    g.keyboard.down('Shift'); drag(g, pt(330, 40), pt(260, -60)); g.keyboard.up('Shift')
    assert size() == 0
    names = lambda: ev("[...document.querySelectorAll('#ctx button')].map(b=>b.firstChild.textContent)")
    g.mouse.click(*pt(300, 0), button='right')
    ordered(names(), 'Schémas de cours')
    g.keyboard.press('Escape')
    g.mouse.click(*pt(100, 120), button='right')
    assert size() == 0 and 'Annuler' in names() and 'Copier' not in names(), names()
    g.keyboard.press('Escape')
    g.mouse.dblclick(*pt(300, 0))
    for _ in range(50):
        if ev("document.activeElement.closest('#prop')!==null"): break
        g.wait_for_timeout(100)
    assert ev("document.activeElement.closest('#prop')!==null")
    g.screenshot(path=out/'gestes.png')
    ctx.close()
    assert not errors, errors
    print('M74 OK · '+('écran simplifié · ' if ecran else '')+'choisir, ajouter, encadrer, déplacer, modifier et clic droit dans douze ateliers', flush=True)

def check_fast_clicks(browser, url):
    """Des clics plus rapides que l’affichage visent quand même les tracés à jour."""
    ctx = isolated_context(browser, viewport={'width':1366,'height':768})
    ctx.add_init_script("""const ask=requestAnimationFrame.bind(window),jobs=new Map();let n=0;
      window.requestAnimationFrame=f=>{const id=++n;jobs.set(id,setTimeout(()=>{jobs.delete(id);ask(f);},200));return id;};
      window.cancelAnimationFrame=id=>{clearTimeout(jobs.get(id));jobs.delete(id);};""")
    g = ctx.new_page()
    g.goto(url)
    g.click('#drawMode')
    box = g.locator('#stage').bounding_box()
    at = lambda x, y: (box['x']+x, box['y']+y)
    g.click('#addPage')
    g.click('#drawRail [data-draw-shape=line]')
    drag(g, at(200,200), at(320,200))
    drag(g, at(200,300), at(320,300))
    g.keyboard.press('Escape')
    g.keyboard.press('v')
    g.mouse.click(*at(240,200))
    g.keyboard.down('Shift'); g.mouse.click(*at(240,300)); g.keyboard.up('Shift')
    g.mouse.click(*at(240,300), button='right')
    expect(g.locator('.context-title')).to_have_text('Sélection · 2')
    ctx.close()
    print('Clics rapides OK · la sélection suit même quand l’affichage est en retard', flush=True)
