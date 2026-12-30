"""BROWSERS=chromium python3 -B test/groups51.py mimosa-v51.html [captures]"""
import json
import os
import sys
from pathlib import Path
from xml.etree import ElementTree as ET
from playwright.sync_api import expect, sync_playwright


def check(page, width):
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_default_timeout(5000)
    page.goto(Path(sys.argv[1]).resolve().as_uri())
    assert page.title()=='mimosa v51'
    def click(selector):
        page.locator(selector).evaluate('b=>b.click()')
    def action(label,scope='#dialog'):
        page.locator(scope).get_by_role('button',name=label,exact=True).click()
    def download(selector):
        with page.expect_download() as result:
            click(selector)
        return result.value.path().read_bytes()
    def save():
        return json.loads(download('#save'))
    def mount(doc,subject):
        return next(i['mount'] for i in doc['items'] if i.get('mount',{}).get('subject')==subject)
    def capture(name):
        if len(sys.argv)>2:
            folder=Path(sys.argv[2])
            folder.mkdir(exist_ok=True,parents=True)
            page.screenshot(path=folder/f'{name}-{width}.png')
    def insert(title):
        page.locator('#mountTemplateSearch').evaluate("""(s,v)=>{
          s.value=v;s.dispatchEvent(new Event('input'));
        }""",title)
        click('#mountUseTemplate')
        click('#mountFit')
    def group(name):
        click('#mountGroups')
        action('Grouper')
        page.locator('#dialog input[name=name]').fill(name)
        click('#confirm')
        expect(page.locator('#dialog')).to_be_hidden()
    def layer(name,label):
        row=page.locator('#layerDialogList .mount-layer-row').filter(has_text=name).first
        row.get_by_role('button',name=label,exact=True).click()
    def svg_labels():
        root=ET.fromstring(download('#mountExport'))
        return [''.join(n.itertext()) for n in root.iter() if n.tag.endswith('}text')]

    click('#mountMode')
    insert('Filtre RC passe-bas')
    canvas=page.locator('#mountStage')
    initial=mount(save(),'electric')
    def select(index,shift=False):
        ident=initial['nodes'][index]['id']
        item=page.locator(f'#mountScene g[data-mount-node="{ident}"]')
        b=item.locator('rect').first.bounding_box()
        if shift: page.keyboard.down('Shift')
        page.mouse.click(b['x']+b['width']/2,b['y']+b['height']/2)
        if shift: page.keyboard.up('Shift')
    select(0)
    select(1,True)
    group('Source')
    select(2,True)
    group('Circuit')
    nested=mount(save(),'electric')
    assert nested['groups'][0]['parent']==nested['groups'][1]['id']
    click('#mountGroups')
    capture('groupes')
    action('Verrouiller')
    page.keyboard.press('Escape')
    canvas.press('Control+a')
    assert page.locator('[data-mount-frame]').count()==2
    click('#mountGroups')
    action('Déverrouiller')
    action('Entrer')
    click('#mountGroups')
    action('Entrer')
    select(0)
    click('#mountGroups')
    action('Sortir la sélection')
    result=mount(save(),'electric')
    assert result['nodes'][0]['group']==result['groups'][1]['id']
    assert result['nodes'][1]['group']==result['groups'][0]['id']
    assert [(n['x'],n['y']) for n in result['nodes']]==[(n['x'],n['y']) for n in initial['nodes']]
    click('#undo')
    assert mount(save(),'electric')==nested
    click('#redo')
    assert mount(save(),'electric')==result
    click('#mountLeaveGroup')
    print(width,'groupes, verrouillage, extraction, historique',flush=True)

    # La sélection d’un membre depuis la racine entraîne son groupe.
    select(0)
    assert page.locator('[data-mount-frame]').count()==3
    click('#mountLayers')
    action('Nouveau calque')
    page.locator('#dialog input[name=name]').fill('Schéma')
    click('#confirm')
    click('#mountLayers')
    page.locator('#moveToLayer').select_option(label='Schéma')
    result=mount(save(),'electric')
    assigned=result['layers'][0]['id']
    assert all(n.get('layer')==assigned for n in result['nodes'][:3])
    assert not any(n.get('layer') for n in result['nodes'][3:])
    click('#mountLayers')
    layer('Schéma','Masquer')
    page.keyboard.press('Escape')
    click('#mountLassoSelect')
    b=canvas.bounding_box()
    left,top=b['x']+3,b['y']+3
    right,bottom=left+b['width']-6,top+b['height']-6
    page.mouse.move(left,top)
    page.mouse.down()
    for x,y in [(right,top),(right,bottom),(left,bottom),(left,top)]:
        page.mouse.move(x,y)
    page.mouse.up()
    selected=page.locator('[data-mount-frame]').evaluate_all('a=>a.map(e=>e.dataset.mountFrame)')
    assert set(selected)=={n['id'] for n in result['nodes'][3:]}
    click('#mountLayers')
    layer('Schéma','Voir')
    page.keyboard.press('Escape')
    assert mount(save(),'electric')==result
    print(width,'sélection du groupe, affectation et lasso',flush=True)
    click('#mountMechanics')
    insert('Bloc sur pente')
    original=mount(save(),'mechanics')
    labels=svg_labels()
    assert 'P' in labels and 'N' in labels,labels
    click('#mountLayers')
    layer('Forces','Masquer')
    capture('calques')
    page.keyboard.press('Escape')
    hidden=save()
    assert mount(hidden,'mechanics')['links']==original['links']
    labels=svg_labels()
    assert 'P' not in labels and 'N' not in labels,labels
    page.reload()
    click('#mountMode')
    click('#mountMechanics')
    assert mount(save(),'mechanics')==mount(hidden,'mechanics')
    # Charger le natif dans une page vide pour exclure une restauration par le cache.
    page.evaluate('localStorage.clear()')
    page.add_init_script('localStorage.clear()')
    page.reload()
    assert not any(i.get('mount') for i in save()['items'])
    page.locator('#fileInput').set_input_files({
        'name':'montages.orbital','mimeType':'application/json','buffer':json.dumps(hidden).encode()})
    expect(page.locator('#statusText')).to_have_text('Import terminé')
    click('#mountMode')
    click('#mountMechanics')
    assert mount(save(),'electric')==result
    assert mount(save(),'mechanics')==mount(hidden,'mechanics')
    click('#mountLayers')
    layer('Forces','Copier')
    copied=mount(save(),'mechanics')
    assert len(copied['links'])==len(original['links'])+2
    canvas.press('ArrowRight')
    moved=mount(save(),'mechanics')
    old=len(original['nodes'])
    assert moved['nodes'][:old]==original['nodes']
    assert moved['nodes'][old]['x']==copied['nodes'][old]['x']+12
    click('#undo')
    assert mount(save(),'mechanics')==copied
    click('#redo')
    assert mount(save(),'mechanics')==moved
    click('#mountLayers')
    layer('Forces','Voir')
    page.keyboard.press('Escape')
    labels=svg_labels()
    assert labels.count('P')==2 and labels.count('N')==2,labels
    assert not errors,errors
    print(width,'SVG, natif, calque copié et déplacement indépendant',flush=True)


with sync_playwright() as api:
    for engine in os.getenv('BROWSERS','chromium firefox').split():
        browser=getattr(api,engine).launch(executable_path=os.getenv(engine.upper()))
        for w,h in [(1366,768),(390,700)]:
            page=browser.new_page(offline=True,viewport={'width':w,'height':h})
            check(page,w)
            page.close()
        browser.close()
