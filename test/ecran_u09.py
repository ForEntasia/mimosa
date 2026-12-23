"""Écran simplifié : tout est là, une seule fois, dans les douze ateliers."""
from playwright.sync_api import expect
from temoins_u01 import isolated_context

WORKSHOPS = ['structureMode','drawMode','chemMountMode','mountElectrical','mountOptics','mountMechanics','mountThermal',
             'mountFluids','mountWaves','mountMagnetism','mountMeasurements','mountSchemas']
LEAVES = "l=>l.map(b=>b.firstChild.textContent.trim().replace('✓ ',''))"
OLD = """()=>{const out=[];for(const root of document.querySelectorAll('#menus>.menu-root')){const b=root.firstElementChild;b.click();
  const walk=(p,path)=>{for(const f of p.children){const q=f.firstElementChild;if(!q)continue;
    if(f.className==='menu-branch'){if(q.getAttribute('aria-expanded')!=='true')q.click();walk(f.lastElementChild,path+' › '+q.textContent);}
    else out.push([path,q.firstChild.textContent.trim().replace('✓ ','')]);}};
  walk(root.lastElementChild,b.textContent);b.click();}return out}"""
# Commandes de l’ancien menu devenues un bouton ou une fiche : où elles se trouvent maintenant.
ELSEWHERE = {
    'barre du haut': {'Annuler','Rétablir','Enregistrer','Rechercher une commande…'},
    'outils': {'Sélection par rectangle','Sélection au lasso','Sélection polygonale','Sélection / déplacement','Gomme','Sélectionner un élément','Dessin normal','Dessin continu',
        'Chaîne carbonée','Déplacement du plan','Doublets','Charges formelles','Flèche de réaction ou de mécanisme','Séparateur +','Correspondance atomique','Texte libre',
        'Relier les éléments','Légende fléchée'},
    'zoom de la feuille': {'Zoom avant','Zoom arrière','Avant','Arrière','100 %'},
    'réglages': {'Dupliquer','Dupliquer avec décalage','Supprimer','Supprimer la sélection','Supprimer l’élément sélectionné','Modifier…','Réglages'},
    'bibliothèque': {'Bibliothèque de modèles','Bibliothèque de dessins','Rechercher / gérer…','Enregistrer la sélection…','Rechercher un symbole','Rechercher un montage',
        'Insérer le modèle sélectionné','Ouvrir cette discipline','Ouvrir le schéma choisi','Banque de réactions…','Exemples organiques…','Fiches du formulaire…','Objets et modèles',
        'Panneau des symboles','Panneau des modèles et propriétés'},
    'études d’optique': {'Paramétrer une étude…','Résultats et hypothèses…','Exporter les données (CSV)'},
    'remplacé': {'Mode simple','Mode complet','Inspecteur','Inspecteur d’objets','Écran simplifié'},
}
KNOWN = set().union(*ELSEWHERE.values())
CARDS = (' › Cycles',' › Groupements',' › Stéréochimie',' › Réactions et voies biologiques')

def go(g, workshop):
    g.click('#screenAtelier')
    g.click(f'[data-workshop={workshop}]')
    if workshop == 'mountSchemas':
        g.wait_for_selector('#schemasWait', state='hidden')
    g.wait_for_timeout(120)

def cards(g, query, kind='Tout', subject=''):
    g.click(f'.library-types >> text="{kind}"')
    g.select_option('#librarySubject', subject)
    g.fill('#librarySearch', query)

def check_places(browser, url):
    ctx = isolated_context(browser, ecran=True, viewport={'width':1366,'height':768}); g = ctx.new_page()
    errors = []
    g.on('pageerror', lambda e: errors.append(str(e)))
    g.goto(url)
    for workshop in WORKSHOPS:
        go(g, workshop)
        old = g.evaluate(OLD)
        assert len(old) > 25, (workshop, len(old))
        places = {}
        g.click('#screenMenu')
        places['menu'] = g.locator('#screenMenus button').evaluate_all(LEAVES)
        g.keyboard.press('Escape')
        g.click('[data-id=calculs]')
        places['calculs'] = g.locator('#screenCalculs .command-tree button').evaluate_all(LEAVES)
        g.click('[data-id=insert]')
        g.click('.library-types >> text="Tracés"')
        places['tracés'] = g.locator('#libraryList .command-tree button').evaluate_all(LEAVES)
        g.click('#libraryClose')
        if workshop != 'mountSchemas':
            g.click('[data-id=settings]')
            places['réglages'] = g.locator('#screenActions .command-tree button').evaluate_all(LEAVES)
            g.click('[data-id=settings]')
        everything = [n for names in places.values() for n in names]
        missing = [(p,n) for p,n in old if n not in everything and n not in KNOWN and not p.endswith(CARDS) and ' › Groupements' not in p and ' › Insérer une forme' not in p]
        assert not missing, (workshop, missing)
        for a in places:
            for b in places:
                if a < b:
                    # « Bilan de réaction… » calcule, « Bilan de réaction » est un modèle ; une page peut porter n’importe quel nom.
                    both = {n for n in set(places[a]) & set(places[b])}
                    assert not both, (workshop, a, b, both)
        wide = g.evaluate("[...document.querySelectorAll('#screenTop>*,#screenRail>*')].filter(e=>e.checkVisibility()).every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})")
        assert wide, workshop
        sheet = g.locator({'structureMode':'#stage','drawMode':'#stage','mountSchemas':'#schemasFrame'}.get(workshop,'#mountStage')).bounding_box()
        assert sheet['width']*sheet['height'] > .7*1366*768, (workshop, sheet)
    ctx.close()
    assert not errors, errors
    print('Écran OK · chaque commande des douze ateliers est présente, à un seul endroit', flush=True)

def check_library(browser, url, out):
    ctx = isolated_context(browser, ecran=True, viewport={'width':1366,'height':768}); g = ctx.new_page()
    errors = []
    g.on('pageerror', lambda e: errors.append(str(e)))
    g.goto(url)
    g.click('[data-id=insert]')
    g.wait_for_timeout(1200)
    for name in ('Lunette afocale','Machine d’Atwood','Circuit RLC série','Benzène'):
        cards(g, name)
        found = g.locator('.library-card b').all_inner_texts()
        assert found.count(name) == 1, (name, found)
    # Les deux versions d’un même modèle restent accessibles
    cards(g, 'Lunette afocale')
    g.locator('.library-card button').first.click()
    assert g.locator('.library-choice button').all_inner_texts() == ['Montage','Schéma de cours']
    g.click('.library-choice >> text="Montage"')
    expect(g.locator('#screenAtelier')).to_contain_text('Optique')
    g.click('#mountUseTemplate')
    assert g.locator('#mountScene g[data-mount-node]').count() > 1
    cards(g, 'Lunette afocale')
    g.locator('.library-card button').first.click()
    g.click('.library-choice >> text="Schéma de cours"')
    expect(g.locator('#screenAtelier')).to_contain_text('Schémas de cours')
    frame = next(f for f in g.frames if f.parent_frame)
    frame.wait_for_function('doc.length>3')
    # Les réactions s’ouvrent aussi depuis la physique, sans se mêler aux molécules
    g.select_option('#librarySubject', 'optics')
    g.fill('#librarySearch', '')
    g.click('.library-types >> text="Réactions"')
    expect(g.locator('.library-count')).to_have_text('174 résultats')
    assert g.locator('.library-list').get_by_text('Molécule', exact=False).count() == 0
    g.click('.library-extra >> text="Fiches du formulaire…"')
    expect(g.locator('#dialog')).to_be_visible()
    g.keyboard.press('Escape')
    # Un clic pose la réaction entière sur la feuille, puis Annuler la retire
    g.fill('#librarySearch', 'Lindlar')
    g.locator('.library-card button').first.click()
    expect(g.locator('#screenAtelier')).to_contain_text('Structure')
    expect(g.locator('#dialog')).to_be_hidden()
    g.fill('#librarySearch', '')
    g.click('#addPage')
    g.fill('#librarySearch', 'saponification')
    assert g.locator('.library-card b').first.inner_text() == 'Saponification'
    g.locator('.library-card button').first.click()
    expect(g.locator('#counts')).to_contain_text('13 atomes')
    g.click('#screenUndo')
    expect(g.locator('#counts')).to_contain_text('0 atome')
    g.click('.library-card >> text="Poser sans le produit"')
    expect(g.locator('#counts')).to_contain_text('6 atomes')
    # Chapitres, niveaux, et anciennes fiches toujours présentes
    g.fill('#librarySearch', '')
    g.select_option('#libraryChapter', 'Diels-Alder')
    expect(g.locator('.library-count')).to_have_text('8 résultats')
    g.select_option('#libraryLevel', 'PCSI')
    expect(g.locator('.library-count')).to_have_text('0 résultat')
    g.select_option('#libraryLevel', '')
    old = 0
    for name in g.locator('#libraryChapter option').all_inner_texts():
        if name.startswith('Formulaire ·') or name == 'Exemples commentés':
            g.select_option('#libraryChapter', name)
            old += int(g.inner_text('.library-count').split()[0])
    assert old == 194, old
    g.select_option('#libraryChapter', '')
    # Molécule depuis un autre atelier
    cards(g, 'éthanol', 'Molécules', 'chemistry')
    g.locator('.library-card button').first.click()
    g.click('.library-choice >> text="Molécule"')
    expect(g.locator('#screenAtelier')).to_contain_text('Structure')
    g.click('#addPage')
    b = g.locator('#stage').bounding_box()
    g.mouse.click(b['x']+400, b['y']+300)
    expect(g.locator('#counts')).to_contain_text('3 atomes')
    # Réglages : seulement avec un objet choisi
    g.click('#libraryClose')
    g.click('[data-id=select]')
    g.mouse.click(b['x']+80, b['y']+520)
    expect(g.locator('#inspector')).to_be_hidden()
    a = g.locator('#scene [data-kind=atom]').first.bounding_box()
    g.mouse.click(a['x']+a['width']/2, a['y']+a['height']/2)
    expect(g.locator('#inspector')).to_be_visible()
    g.locator('#screenActions .command-tree button', has_text='Supprimer').click()
    expect(g.locator('#counts')).to_contain_text('2 atomes')
    g.click('#screenUndo')
    expect(g.locator('#counts')).to_contain_text('3 atomes')
    g.screenshot(path=out/'ecran.png')
    # Aller et retour avec l’ancien écran, choix conservé
    g.click('#screenMenu'); g.click('#screenMenus summary >> text="Affichage"'); g.click('#screenMenus >> text="Revenir à l’ancien écran"')
    expect(g.locator('#menus')).to_be_visible(); expect(g.locator('#atomPalette')).to_be_visible()
    g.reload()
    expect(g.locator('#screenTop')).to_have_count(0)
    g.locator('#menus button', has_text='Affichage').first.click(); g.locator('#menus button', has_text='Écran simplifié').click()
    expect(g.locator('#screenTop')).to_be_visible()
    g.set_viewport_size({'width':390,'height':780})
    expect(g.locator('#phoneMenu')).to_be_visible()
    ctx.close()
    assert not errors, errors
    print('Bibliothèque OK · une fiche par modèle, deux versions gardées, réglages et retour à l’ancien écran', flush=True)
