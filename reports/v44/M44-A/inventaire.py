"""Inventaire DOM de la v43. Lancer depuis la racine."""
from mesures import OUT, IDS, launch, open_mode, sync_playwright, Path, csv

import json

script = (OUT/'commandes.js').read_text()
commands = {}
templates = ['Chauffage à reflux', 'Diviseur de tension', 'Banc avec lentille',
             'Ressort et amortisseur en parallèle', 'Chaîne thermique', 'Boucle hydraulique',
             'Tube de Kundt', 'Champ magnétique d’un solénoïde', 'Chaîne de traitement']


def collect(state, menus=False, tools=False):
    p.wait_for_timeout(60)
    for *row, disabled in p.evaluate(script, dict(menus=menus, tools=tools)):
        key = tuple(row)
        levels = commands.setdefault(key, {})
        if mode not in levels or (levels[mode].endswith(' (inactif)') and not disabled):
            levels[mode] = state + (' (inactif)' if disabled else '')


def drag(x, y, dx, dy):
    p.mouse.move(x, y)
    p.mouse.down()
    p.mouse.move(x+dx, y+dy, steps=10)
    p.mouse.up()


def insert(name):
    p.select_option('#mountTemplate', label=name)
    p.click('#mountUseTemplate')
    p.click('#mountFit')


def select_object(selector, n=0):
    p.wait_for_timeout(200)
    node = p.locator(selector).nth(n)
    point = node.evaluate('''e=>{
      const r=e.getBoundingClientRect();
      for(let f of [.5,.4,.6,.25,.75,.1,.9,.05,.95,0,1])
        for(let g of [.5,.4,.6,.25,.75,.1,.9,.05,.95,0,1]){
          const x=r.left+f*r.width,y=r.top+g*r.height,t=document.elementFromPoint(x,y);
          if(t && e.contains(t) && !t.closest('[data-mount-port]')) return [x,y];
        }
    }''')
    if point:
        p.mouse.click(*point)
        return True
    return False


def two_masses():
    # Variante de test du modèle existant, sans modifier les ressources.
    with p.expect_download() as event:
        p.click('#save')
    doc=json.loads(event.value.path().read_bytes())
    mount=next(item['mount'] for item in doc['items'] if 'mount' in item)
    first,second=mount['nodes']
    first.update(key='block',label='m₁')
    second.update(label='m₂')
    spring=mount['links'][0]
    assert 'spring' in str(spring)
    spring['a']['port']=10
    spring['b']['port']=9
    mount['links']=[spring]
    p.click('#open')
    p.set_input_files('#fileInput',dict(name='masses.orbital',mimeType='application/json',buffer=json.dumps(doc).encode()))
    p.wait_for_selector('#dialog',state='hidden')
    open_mode(p,5)
    p.click('#mountFit')
    assert p.locator('[data-mount-node]').count()==2


with sync_playwright() as api:
    b = launch(api,'chromium')
    for i, mode in enumerate(IDS):
        print(mode, flush=True)
        p = b.new_page(viewport=dict(width=1366,height=768),offline=True)
        p.set_default_timeout(3000)
        p.on('pageerror', lambda e: print('Erreur', e))
        p.goto(Path('mimosa-v43.html').resolve().as_uri())
        open_mode(p,i)
        collect('fond',menus=True)
        p.click('#palette')
        collect('palette Ctrl+K')
        p.keyboard.press('Escape')
        p.click('#export')
        collect('export')
        p.keyboard.press('Escape')
        if i < 2:
            p.click('[data-tab=templates]')
            collect('modèles')
            p.click('#drawInspectorTab' if i else '#analysisTab')
            for tool in p.locator('[data-tool]:visible').all():
                if tool.evaluate('e=>e.tagName') != 'BUTTON':
                    continue
                tool.click()
                collect('outil '+tool.get_attribute('data-tool'),tools=True)
            if not i:
                p.keyboard.press('g')
                drag(180,370,180,60)
                p.keyboard.press('v')
                assert select_object('#scene [data-kind=bond]',-1) or select_object('#scene [data-kind=bond]')
                collect('liaison')
                p.get_by_text('Ordre suivant',exact=True).first.click()
                collect('double liaison')
                if p.get_by_text('Marquer E/Z indéterminé',exact=True).count():
                    p.get_by_text('Marquer E/Z indéterminé',exact=True).click()
                    collect('E/Z indéterminé')
                assert select_object('#scene [data-kind=atom]',-1)
                collect('atome')
            else:
                p.locator('[data-draw-shape=curve]').first.click()
                drag(180,370,180,60)
                p.keyboard.press('v')
                assert select_object('#scene [data-kind=item]',-1)
                collect('courbe')
                p.keyboard.press('t')
                p.mouse.click(220,490)
                p.fill('[name=text]','Témoin')
                collect('édition texte')
                p.click('#confirm')
            stage='#stage'
        else:
            stage='#mountStage'
            p.evaluate("document.querySelectorAll('#mountSymbols details').forEach(e=>e.open=true)")
            collect('familles ouvertes')
            insert(templates[i-2])
            collect(templates[i-2])
            if i==5:
                two_masses()
                collect('deux masses')
            if p.locator('[data-mount-link]').count():
                assert select_object('[data-mount-link]')
                collect('raccord')
            index={2:1,3:1,4:2}.get(i,0)
            assert select_object('[data-mount-node]',index)
            collect('pièce')
            if i==4:
                insert('Diffraction par une fente')
                collect('diffraction')
            if i==5:
                p.click('#mountLayersTab')
                collect('calques')
                p.click('#mountInspectTab')
            if i in (6,10) and p.is_enabled('#mountLabel'):
                p.fill('#mountLabel','Témoin')
                p.press('#mountLabel','Tab')
                collect('légende')
                p.click('#mountCallout')
                assert select_object('[data-mount-node]')
                p.fill('[name=text]','Témoin')
                collect('annotation')
                p.click('#confirm')
                p.click('#mountSelect')
                assert p.locator('[data-mount-callout]').count()
        p.focus(stage)
        p.keyboard.press('Control+a')
        collect('sélection multiple',menus=True)
        if i>=2:
            assert p.is_enabled('#mountCopySelection')
            p.keyboard.press('Control+c')
            collect('après copie')
        else:
            assert p.locator('#overlay circle').count() >= 2
        p.close()
    b.close()

with (OUT/'commandes.csv').open('w',newline='') as f:
    w=csv.writer(f,lineterminator='\n')
    w.writerow(['Identifiant ou gestionnaire','Libellé','Raccourci','Emplacement','Accès proposé','Premier état observé','Ateliers'])
    for row,levels in commands.items():
        for state in dict.fromkeys(levels.values()):
            w.writerow([*row,state,' '.join(k for k,v in levels.items() if v==state)])

    # Chemins conditionnels identifiés dans le code, distincts des observations DOM.
    def source(handler, label, condition, workshops, location, shortcut=''):
        w.writerow([handler,label,shortcut,location,'Conserver '+location,
                    'Source · '+condition,' '.join(workshops)])

    source('#mountDrawing','Montage de la page','plusieurs montages du même atelier',IDS[2:],'Montages')
    source('#mountPendulumAngle','Angle du pendule…','pendule sélectionné',IDS[5:6],'Montages')
    source('#drawImageInput','Importer une image','outil image',IDS[1:2],'Dessin')
    source('#fileInput','Choisir un fichier','dialogue d’import',IDS,'Fichier')
    source('#mountPortType','Type de borne du bloc','bloc personnalisé sans liaison',IDS[2:],'Propriétés')
    for label,condition in [
        ('Modifier le texte','texte ou nœud'),('Modifier la plaque CCM','plaque CCM'),
        ('Modifier le gel','gel'),('Exporter les positions en CSV','gel ou plaque'),
        ('Étalonner le gel','gel'),('Modifier le contenu','encadré, bulle ou tableau'),
        ('Ouvrir le montage','montage'),('Style graphique','forme hors montage et plaque'),
        ('Courbure et attaches','flèche courbe ou demi-flèche'),
        ('Conditions de réaction','flèche'),('Inverser le sens','flèche'),('Style suivant','flèche')]:
        source('graphicItemCommands → '+label,label,condition,IDS[:2],'Inspecteur')
    for label,condition,shortcut,workshops in [
        ('Annuler le geste','geste en cours','Échap',IDS),
        ('Déplacer la sélection','sélection et focus SVG','Flèches',IDS),
        ('Contraindre le mouvement','déplacement de montage','Maj',IDS[2:]),
        ('Suspendre l’accrochage','déplacement de montage','Alt',IDS[2:]),
        ('Déplacer le plan','hors bouton','Espace',IDS[:2]),
        ('Terminer le contour','contour en cours','Entrée / Maj+Entrée',IDS[:2]),
        ('Terminer le tracé','tracé en cours','Entrée',IDS[:2]),
        ('Choisir ou substituer un élément','atome unique pour substituer','C N O S I',IDS[:1]),
        ('Ordre de liaison','structure','1 2 3',IDS[:1]),
        ('Changer la charge','atome unique','+ / -',IDS[:1])]:
        source('keydown → '+label,label,condition,workshops,'Canevas',shortcut)
