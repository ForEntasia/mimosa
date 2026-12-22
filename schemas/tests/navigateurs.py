"""Gestes essentiels dans un navigateur donné : python3 tests/navigateurs.py firefox|webkit|chromium"""
import os,sys
from playwright.sync_api import sync_playwright
ICI=os.path.dirname(os.path.abspath(__file__));F='file://'+os.path.join(ICI,'..','schema-physique-fusionne.html');NOM=(sys.argv+['chromium'])[1];rate=[]
def ok(n,c,d=''):
    print(('ok   ' if c else 'RATÉ ')+n,'' if c else d,flush=True)
    if not c: rate.append(n)
def essai(nom,fait):
    try: r=fait();ok(nom,*(r if isinstance(r,tuple) else (r,)))
    except Exception as e: ok(nom,False,str(e)[:300])
with sync_playwright() as pw:
    b=getattr(pw,NOM).launch();print(NOM,b.version)
    c=b.new_context(viewport=dict(width=1360,height=860),accept_downloads=True);c.route('https://**/*',lambda r:r.abort());g=c.new_page();err=[];g.on('pageerror',lambda e:err.append(str(e)));g.goto(F);g.wait_for_timeout(600);E=g.evaluate;pause=lambda n=200:g.wait_for_timeout(n)
    essai('chargement sans erreur',lambda:(not err,err))
    essai('bibliothèque dessinée',lambda:E("vaOnglet('obj','Optique');document.querySelectorAll('.tile').length>10&&[...document.querySelectorAll('.tile')].filter(b=>!b.closest('details:not([open])')).every(b=>b.querySelector('svg').innerHTML)"))
    def poser():
        g.fill('#q','résistance');g.keyboard.press('Enter');pause();g.fill('#q','');pause();return E("doc.length==1&&doc[0].t=='R'"),E("doc.length")
    essai('chercher et poser',poser)
    def fil():
        g.focus('#cv');g.keyboard.press('Escape');g.keyboard.press('f');x=E("(()=>{const r=cv.getBoundingClientRect(),o=doc[0];return[r.left+V.x+o.x2*V.k,r.top+V.y+o.y2*V.k]})()");g.mouse.move(*x);g.mouse.down();g.mouse.move(x[0]+60,x[1]+40,steps=5);g.mouse.move(x[0]+100,x[1]+80,steps=5);g.mouse.up();g.keyboard.press('Escape');pause()
        return E("doc.some(o=>o.t=='fil'&&near([o.x,o.y],[doc[0].x2,doc[0].y2]))"),E('JSON.stringify(doc)')
    essai('tracer un fil depuis une borne',fil)
    def bouge():
        x=E("(()=>{const r=cv.getBoundingClientRect(),o=doc[0];return[r.left+V.x+(o.x+o.x2)/2*V.k,r.top+V.y+o.y*V.k,o.y]})()");g.mouse.move(x[0],x[1]);g.mouse.down();g.mouse.move(x[0],x[1]-50,steps=6);g.mouse.up();pause();return E("doc[0].y")<x[2]-30
    essai('déplacer à la souris',bouge)
    essai('annuler au clavier',lambda:(g.focus('#cv'),g.keyboard.press('Control+z'),pause(),E("doc.length"))[-1]==2)
    def modeles():
        r=E("()=>{const r=[];for(const k in MD){doc=MD[k]();sel.clear();paint();const s=getSVG();if(/NaN|undefined/.test(s))r.push(k)}return r}");return not r,r[:5]
    essai('tous les modèles se dessinent',modeles)
    def png():
        E("doc=MD[Object.keys(MD)[0]]();commit();fit()");return E("getPNG({fond:true}).then(b=>b.size)")>2000
    essai('export PNG',png)
    essai('export TikZ',lambda:'tikzpicture' in E('getTikz().tex'))
    essai('export PDF',lambda:E("getPDF({fond:true}).then(b=>b.size)")>1500)
    essai('SVG : lettres en tracés',lambda:'<text' not in E('svgTrace({})'))
    essai('lien de partage relu',lambda:E("lienPartage().then(u=>lisLien(u.split('#s=')[1])).then(j=>JSON.stringify(convertir(j).map(({id,...o})=>o))==dump())"))
    def calc():
        E("doc=modele(BANK.find(b=>b.n=='Filtre RC passe-bas'));commit();outil(1)");pause(500);t=E('mdlg.innerText');E('mdlg.close()');return 'Hz' in t,t[:200]
    essai('courbe de Bode',calc)
    def garde():
        n=E("doc.length");pause(900);g.reload();pause(600);return E("doc.length")==n,E("doc.length")
    essai('le schéma revient après rechargement',garde)
    def menu():
        g.click('[aria-controls=mFichier]');g.click('#miens');pause();v=g.locator('.carte svg').count();E('dlg.close()');return v==1,v
    essai('Mes schémas',menu)
    def image():
        return E("(async()=>{const c=document.createElement('canvas');c.width=c.height=20;c.getContext('2d').fillRect(0,0,20,20);const b=await new Promise(r=>c.toBlob(r));const n=doc.length;await files([new File([b],'a.png',{type:'image/png'})]);return doc.length-n})()")==1
    essai('importer une image',image)
    for app in ('iPad (gen 7)','iPhone 13'):
        d={k:v for k,v in pw.devices[app].items() if k!='default_browser_type' and not (NOM=='firefox' and k=='is_mobile')};q=b.new_context(**d);m=q.new_page();m.on('pageerror',lambda e:err.append(str(e)));m.goto(F);m.wait_for_timeout(500)
        def tactile():
            if m.is_visible('#bLib'): m.tap('#bLib')
            m.fill('#q','lentille');m.wait_for_timeout(200);m.locator('#res .tile').first.tap();m.wait_for_timeout(300);return m.evaluate("doc.length==1&&document.documentElement.scrollWidth<=innerWidth&&['#bub','#rapide'].every(s=>$(s).getBoundingClientRect().right<=innerWidth)"),m.evaluate("[doc.length,document.documentElement.scrollWidth,innerWidth]")
        essai(app+' : poser au doigt, sans débordement',tactile);essai(app+' : cibles d’au moins 44 px',lambda:NOM=='firefox' or m.evaluate("[...document.querySelectorAll('header button,#zoom button,#bub button')].filter(e=>e.offsetParent).every(e=>e.offsetHeight>=43&&e.offsetWidth>=43)"));q.close()
    ok('aucune erreur JavaScript',not err,err[:3]);b.close()
print('\n%d échec(s)'%len(rate),*rate);sys.exit(bool(rate))
