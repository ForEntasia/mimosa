"""Tests de l'éditeur : python3 tests.py (Playwright ; pdflatex facultatif pour le TikZ)."""
import json,math,os,shutil,subprocess,sys,tempfile
from playwright.sync_api import sync_playwright
ICI=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');SORTIE=sys.argv[1] if len(sys.argv)>1 else tempfile.mkdtemp()
rate=[]
def ok(n,c,d=''):
    print(('ok   ' if c else 'RATÉ ')+n,'' if c else d)
    if not c: rate.append(n)
SVG='<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80"><script>parent.PIRATE=1</script><rect width="120" height="80" fill="orange"/></svg>'
def page(t,lic,i,mime='image/svg+xml'): return dict(title='File:'+t,index=i,imageinfo=[dict(size=500,url='https://upload.wikimedia.org/'+t,thumburl='https://thumb.wikimedia.org/'+t,descriptionurl='https://commons.wikimedia.org/wiki/File:'+t,mime=mime,extmetadata=dict(Artist=dict(value='<a href="x">Ada</a>'),LicenseShortName=dict(value=lic),LicenseUrl=dict(value='https://creativecommons.org/licenses/by/4.0')))])
with sync_playwright() as pw:
    b=pw.chromium.launch();c=b.new_context(viewport=dict(width=1360,height=820),accept_downloads=True);g=c.new_page();err=[];urls=[]
    g.on('pageerror',lambda e:err.append(str(e)))
    def rep(r):
        u=r.request.url;urls.append(u);h={'access-control-allow-origin':'*'}
        if 'api.php' in u: r.fulfill(json=dict(query=dict(pages=[page('Poulie.svg','CC BY 4.0',1),page('Interdit.svg','CC BY-NC 4.0',2),page('Flou.svg','GFDL',3)] if 'drawing' in u else [])),headers=h)
        else: r.fulfill(body=SVG,content_type='image/svg+xml',headers=h)
    c.route('https://**/*',rep)
    g.goto('file://'+ICI+'/'+'schema-physique-fusionne.html');g.wait_for_timeout(300);E=g.evaluate
    raz=lambda:E('doc=[];sel.clear();setMode(null);props();commit();V={x:400,y:380,k:1};paint()')
    inf=lambda l:E('l=>{doc=l.map(([t,p])=>mk(t,p));doc.forEach(svgOf);return INFO.get(doc.at(-1).id)}',l)
    # optique, résultats calculés à la main
    ok('lentille : objet à 200, f 80',inf([['lentille',dict(f=80)],['objet',dict(x=-200)]])[:2]==['OA′ = 133 depuis la dernière lentille','Grandissement γ = −0,667'])
    ok('lentille : objet au foyer',inf([['lentille',dict(f=80)],['objet',dict(x=-80)]])==['Image à l’infini'])
    ok('miroir concave : objet à 240, f 80',inf([['mirsph',dict(f=80)],['objet',dict(x=-240)]])==['SA′ = −120','Grandissement γ = −0,5','Image réelle, renversée'])
    ok('miroir convexe : objet à 120, f −60',inf([['mirsph',dict(f=-60)],['objet',dict(x=-120)]])==['SA′ = 40','Grandissement γ = 0,333','Image virtuelle, droite'])
    ok('objet à l’infini : image dans le plan focal',inf([['lentille',dict(f=140)],['objinf',dict(x=-180)]])[0].startswith('OA′ = 140 '))
    # circuits
    raz();E("doc=[mk('fil',{x:0,y:0,x2:200,y2:0,route:'direct'})];commit()");E("addAt('R',100,4)")
    ok('résistance insérée sur un fil',E("doc.map(o=>[o.t,Math.min(o.x,o.x2),Math.max(o.x,o.x2)]).sort()+''")=='R,60,140,fil,0,60,fil,140,200',E("doc.map(o=>[o.t,o.x,o.x2])+''"))
    E("addAt('R',400,200);addAt('R',400,300)");ok('numérotation',E("doc.filter(o=>o.t=='R').map(o=>o.lab)")==['R_1','R_2','R_3'])
    al=lambda js:E('()=>{doc='+js+';paint();return AL.map(a=>a.t)}')
    boucle="mk('E',{x:0,y:100,x2:0,y2:0}),mk('fil',{x:0,y:0,x2:200,y2:0}),mk('fil',{x:0,y:100,x2:200,y2:100})"
    ok('circuit fermé : aucune alerte',al(f"[{boucle},mk('R',{{x:200,y:0,x2:200,y2:100}})]")==[])
    ok('court-circuit',al(f"[{boucle},mk('fil',{{x:200,y:0,x2:200,y2:100}})]")==['Source de tension en court-circuit.'])
    ok('borne libre',al("[mk('R',{x:0,y:0,x2:80,y2:0}),mk('fil',{x:80,y:0,x2:120,y2:0})]")==['Borne non reliée.','Extrémité de fil non reliée.'])
    ok('voltmètre en série',al(f"[{boucle},mk('R',{{x:200,y:0,x2:200,y2:50}}),mk('V',{{x:200,y:50,x2:200,y2:100}})]")==['Voltmètre en série : il se place en dérivation.'])
    ok('voltmètre en dérivation',al(f"[{boucle},mk('R',{{x:200,y:0,x2:200,y2:100}}),mk('V',{{x:200,y:0,x2:280,y2:0}}),mk('fil',{{x:280,y:0,x2:200,y2:100,route:'angle 2'}})]")==[])
    ok('ampèremètre en série',al(f"[{boucle},mk('R',{{x:200,y:0,x2:200,y2:50}}),mk('Am',{{x:200,y:50,x2:200,y2:100}})]")==[])
    ok('ampèremètre en dérivation',al("[mk('E',{x:0,y:100,x2:0,y2:0}),mk('Z',{x:0,y:0,x2:200,y2:0}),mk('fil',{x:0,y:100,x2:200,y2:100}),mk('R',{x:200,y:0,x2:200,y2:100}),mk('Am',{x:200,y:0,x2:280,y2:0}),mk('fil',{x:280,y:0,x2:200,y2:100,route:'angle 2'})]")==['Ampèremètre en dérivation : il se place en série.'])
    for n in E('Object.keys(MD)'): ok('modèle sans alerte : '+n,E('n=>{doc=MD[n]();applyVars();return alertes().map(a=>a.t)}',n)==[],E('alertes().map(a=>a.t)'))
    r=E("()=>{const r=[];for(const n of CPGE.keys()){doc=MD[n]();applyVars();const s=getSVG();if(/NaN|undefined|>[^<]*\\\\[a-z]/.test(s))r.push(n+' : tracé');if(doc.some(o=>o.t=='graphe'&&glines(o).some(q=>q.k=='err')))r.push(n+' : courbe');if(!MG[CPGE.get(n)[0]]||/[^SCMPIT]/.test(CPGE.get(n)[1]))r.push(n+' : rangement')}return r}");ok('modèles du programme : formules, courbes et rangement',E('CPGE.size')>=111 and r==[],r)
    # suppression, verrou
    raz();E(f"doc=[{boucle},mk('R',{{x:200,y:0,x2:200,y2:100}})];sel=new Set([doc[3].id]);A.del()");g.click('#hint button');ok('refermer par un fil',E("doc.filter(o=>o.t=='fil').length")==3)
    E("sel=new Set([doc[0].id]);doc[0].lk=true;A.del()");ok('objet verrouillé conservé',E("doc[0].t")=='E')
    # mécanique
    raz();E("doc=[mk('plan',{x:0,y:0,L:300,a:30}),mk('masse',{x:150,y:-110,w2:60,h:40})];settle(doc[1]);bilan(doc[1])")
    ok('solide posé sur le plan',abs(E('doc[1].r')-330)<.01);f=E("forces(doc[1]).map(v=>Math.hypot(v.x2-v.x,v.y2-v.y))")
    ok('bilan P, N, T',len(f)==3 and abs(f[1]-90*math.cos(math.pi/6))<.1 and abs(f[2]-45)<.1,f);ok('équilibre',E('infos(doc[1]).at(-1)')=='3 forces. Somme : nulle, équilibre en translation')
    # mouvement, orbites, moments : comparés à des calculs à la main
    j=E("()=>{const q=tj(mk('traj',{fx:'90*cos(2*t)',fy:'90*sin(2*t)',t0:'0',t1:'3',tm:0.5}));return [Math.hypot(...q.v),Math.hypot(...q.ac),q.v[0]*q.ac[0]+q.v[1]*q.ac[1],q.ac[0]*q.M[0]+q.ac[1]*q.M[1]]}")
    ok('mouvement circulaire : v = Rω, a = Rω² vers le centre',abs(j[0]-180)<.1 and abs(j[1]-360)<.5 and abs(j[2])<60 and j[3]<0,j)
    j=E("()=>{const o=mk('traj');doc=[o];svgOf(o);const q=tj(o);return [q.ac[0],q.ac[1],INFO.get(o.id)[0]]}");ok('tir : accélération verticale vers le bas, montée ralentie',abs(j[0])<1e-3 and abs(j[1]-.032)<1e-3 and j[2]=='Mouvement ralenti',j)
    o=lambda e:E("e=>{const o=mk('orbite',{e,p:90});doc=[o];svgOf(o);return INFO.get(o.id)}",e);ok('orbites',o(0)[0].startswith('Trajectoire : cercle') and o(.5)[1]=='Demi-grand axe a = 120' and 'parabole' in o(1)[0] and 'diffusion' in o(1.5)[0],o(.5))
    e=lambda p:E("p=>{const o=mk('ep',p);doc=[o];svgOf(o);return INFO.get(o.id)}",p);ok('puits harmonique',e({})==['État lié : entre −1,41 et 1,41','Équilibre stable en 0'],e({}))
    ok('potentiel effectif : minimum en r = 1',any(x.startswith('Équilibre stable en ') and abs(float(x.split()[-1].replace(',','.'))-1)<.02 for x in e(dict(e1='1/x^2-2/x',bo='0,35 ; 6 ; -1,3 ; 1,2',Em=-.5))));ok('double puits : équilibre instable au centre','Équilibre instable en 0' in e(dict(e1='(x^2-1)^2',bo='-1,7 ; 1,7 ; 0 ; 2,2',Em=.5)))
    E("doc=MD['Levier en équilibre']()");ok('levier : moments opposés',E("infos(doc[2])")==['F_1 : bras 120, moment +7200 (sens direct)','F_2 : bras 80, moment −7200 (sens horaire)','Somme : nulle, équilibre en rotation'],E("infos(doc[2])"))
    E("doc=MD['Échelle contre un mur']();doc.push(mk('bras',{x:0,y:0}))");ok('échelle : équilibre en rotation','équilibre' in E("infos(doc.at(-1)).at(-1)"));ok('échelle : somme des forces nulle',E("['x','y'].every(k=>Math.abs(doc.filter(o=>o.t=='vec').reduce((s,v)=>s+v[k+'2']-v[k],0))<1e-9)"))
    ok('levier déséquilibré signalé',al("[mk('bras',{eq:true}),mk('vec',{x:50,y:0,x2:50,y2:60})]")==['Pas d’équilibre en rotation : la somme des moments vaut −3000.'])
    raz();E("doc=MD['Machine d’Atwood']();commit()");L=E("gfil(doc[3]).L");ok('longueur du fil sur la poulie',abs(L-(120+180+math.pi*30))<.01,L)
    B=g.locator('#cv').bounding_box();X,Y=B['x']+370,B['y']+525;g.mouse.move(X,Y);g.mouse.down();g.mouse.move(X,Y+40,steps=5);g.mouse.up();ok('Atwood : une masse descend, l’autre monte d’autant',E("[doc[4].y,doc[5].y,Math.round(gfil(doc[3]).L*100)/100]")==[180,160,round(L,2)],E("[doc[4].y,doc[5].y,gfil(doc[3]).L]"))
    for m,i in (('Plan incliné et poulie',3),('Plan incliné et poulie',5),('Machine d’Atwood',4)):
        E("([m,i])=>{doc=MD[m]();bilan(doc[i])}",[m,i]);ok(f'bilan avec fil : {m}, objet {i}',E("i=>forces(doc[i]).some(v=>v.lab=='\\\\vec{T}_f')&&infos(doc[i]).at(-1).includes('nulle')",i),E("i=>infos(doc[i])",i))
    raz();E("doc=[mk('plan',{x:0,y:0,L:300,a:30}),mk('masse',{x:150,y:-110,mu:'0,4'})];settle(doc[1]);bilan(doc[1]);paint()");ok('glissement signalé si tan α > f',E('AL.map(a=>a.t)')==['Équilibre impossible : T/N = 0,577 dépasse f = 0,4.'],E('AL.map(a=>a.t)'))
    pl=E("()=>{const s=T.plateau.draw({...mk('plateau'),th:0,dv:90});return s.length>0}");ok('référentiel tournant dessiné',pl)
    # électromagnétisme
    F=lambda S,x,y:E("([S,x,y])=>field(S,x,y)",[S,x,y])
    sp=dict(k='s',x=0,y=0,c=1,s=0,a=50,q=1);r1,r2=F([sp],0,0)[0],F([sp],80,0)[0];ok('spire : loi sur l’axe',abs(r2/r1-(50**2/(50**2+80**2))**1.5)<1e-4,(r1,r2))
    k=[dict(sp,x=-300+4*i) for i in range(151)];b0,b1=F(k,0,0)[0],F(k,0,40)[0];ok('solénoïde long : champ uniforme dedans, faible dehors',abs(b1/b0-1)<.02 and abs(F(k,0,75)[0]/b0)<.03,(b0,b1))
    w=dict(k='w',x=0,y=0,q=1);ok('fil sortant : champ dans le sens direct, en 1/r',F([w],50,0)==[0,-2] and F([w],100,0)[1]==-1)
    pl=dict(k='l',x=0,y=0,u=[0,1],a=4000,q=.6);ok('grand plan : champ uniforme de part et d’autre',abs(F([pl],20,0)[0]/F([pl],200,0)[0]-1)<.04 and F([pl],-20,0)[0]*F([pl],20,0)[0]<0,(F([pl],20,0),F([pl],200,0)))
    ok('E = −grad V',E("()=>{const S=[{k:'p',x:-50,y:0,q:1},{k:'l',x:60,y:10,u:[0,1],a:70,q:-.6}],h=1e-3;return [[0,30],[20,-60],[100,40]].every(([x,y])=>{const e=field(S,x,y),g=[-(pot(S,x+h,y)-pot(S,x-h,y))/2/h,-(pot(S,x,y+h)-pot(S,x,y-h))/2/h];return Math.hypot(e[0]-g[0],e[1]-g[1])<1e-3*Math.hypot(...e)+1e-6})}"))
    E("doc=MD['Champ d’un fil infini']()");ok('lignes de B fermées',E("carte(doc[0]).L.filter(l=>l.clos).length")>=5)
    E("doc=MD['Dipôle électrostatique']()");ok('dipôle : lignes de + vers −',E("carte(doc[0]).L.filter(l=>l.hit).length")>=6 and E("carte(doc[0]).V.length")>5)
    E("doc=MD['Champ d’un aimant droit']()");a=E("carte(doc[0]).L.map(l=>l.P.reduce((s,p)=>s+p[1],0)/l.P.length)");ok('aimant : lignes symétriques',len(a)>=6 and all(any(abs(x+y)<6 for y in a) for x in a),a)
    a=E("['droite','gauche'].flatMap(sv=>['sortant','entrant'].map(B=>{const r=railS({mode:'générateur',sv,B});return r.F==-r.v&&r.F==r.i*r.B}))");ok('rails : loi de Lenz dans les quatre cas',all(a),a)
    a=E("()=>{const P=partic(mk('part',{du:314.159})).P,q=P.at(-1);return [Math.hypot(q[0],q[1]),Math.min(...P.map(p=>p[1])),Math.hypot(q[2],q[3])]}");ok('particule : cercle de rayon mv/qB, vitesse constante',a[0]<.6 and abs(a[1]+200)<.1 and abs(a[2]-2)<1e-6,a)
    ok('plan de symétrie vérifié',al("[mk('charge',{x:-50}),mk('charge',{x:50}),mk('sym',{x:0,y:-50,x2:0,y2:50})]")==[] and len(al("[mk('charge',{x:-50}),mk('charge',{x:50,lab:'-'}),mk('sym',{x:0,y:-50,x2:0,y2:50})]"))==1 and al("[mk('charge',{x:-50}),mk('charge',{x:50,lab:'-'}),mk('sym',{x:0,y:-50,x2:0,y2:50,k:'antisymétrie'})]")==[])
    # thermodynamique
    cy=lambda p:E("p=>{const o=mk('cycle',p);return [travail(o),cyc(o).err||'']}",p)
    w=cy(dict(kind='Carnot'))[0];ok('travail de Carnot',abs(w+(4-2.963)*math.log(2))<.02,w)
    ok('cycle rectangulaire',abs(cy(dict(kind='Personnalisé',A0='1 ; 4',seq='isobare 2 ; isochore 1 ; isobare 1 ; isochore 4'))[0]+3)<1e-9)
    ok('cycle ouvert signalé','ne se referme pas' in cy(dict(kind='Personnalisé',seq='isotherme 2 ; adiabatique 4'))[1])
    m=lambda **k:E("p=>mach(mk('machine',p))",k)
    ok('moteur impossible',len(m(W='-600',Qc='1000',Qf='-400',Tc='600',Tf='300')['e'])==1);ok('premier principe',len(m(W='-300',Qc='1000',Qf='-600')['e'])==1);ok('moteur correct',m(W='-300',Qc='1000',Qf='-700',Tc='600',Tf='300')['e']==[])
    # commun : expressions, paramètres, graphes
    ok('expressions : 2x, virgule, ω, fonctions',E("[compile('2x+1')(3),compile('0,5*min(4;2)')(0),compile('2ω',{omega:3})(0),compile('creneau(x;0,3)')(1.2),compile('-x^2')(3)]")==[7,1,6,1,-9])
    ok('expression piégée refusée',E("['alert(1)','constructor(1)','x.y','(((','__proto__'].every(e=>{try{compile(e);return false}catch(_){return true}})"))
    raz();E("doc=[mk('vars',{txt:'alpha = 20 [0 ; 60]\\nb = 2*alpha'}),mk('plan',{li:'a=alpha'}),mk('masse',{li:'w2=b'})];commit()");ok('liens entre objets',E("paint()||[doc[1].a,doc[2].w2]")==[20,40])
    E("sel.clear();props()");g.locator('[data-sl]').evaluate("e=>{e.value=45;e.dispatchEvent(new Event('input',{bubbles:true}))}");g.wait_for_timeout(100);ok('curseur',E('doc[1].a')==45,E('doc[1].a'))
    E("sel=new Set([doc[1].id]);props()");g.fill('#f_a','=alpha/3');g.wait_for_timeout(80);ok('lien saisi dans un champ',E('doc[1].a')==15);g.fill('#f_a','12,5');g.wait_for_timeout(80);ok('valeur simple à la place du lien',E('[doc[1].a,doc[1].li]')==[12.5,''])
    gi=lambda cb,bo:E("([cb,bo])=>{doc=[mk('graphe',{cb,bo})];svgOf(doc[0]);return INFO.get(doc[0].id)||[]}",[cb,bo])
    ok('intersection',gi('6-2*x\n1,5*x\nintersection 1 2 | M','0 ; 4 ; 0 ; 7')==['Intersection M : (1,71 ; 2,57)']);ok('aire',gi('x^2\naire 1 0 ; 3','0 ; 4 ; 0 ; 16')==['Aire sous la courbe 1 : 9'])
    ok('ajustement',gi('points : (0 ; 1) (1 ; 3) (2 ; 5)\najustement 1','0 ; 3 ; 0 ; 6')==['Ajustement : y = 2 x + 1']);ok('tangente',gi('x^2\ntangente 1 @ 1','0 ; 4 ; 0 ; 16')==['Pente de la tangente en 1 : 2'])
    for n in E('Object.keys(GP)'): ok('graphe : '+n,E("n=>{const o=mk('graphe');setK(o,'pre',n);doc=[o];return glines(o).every(q=>q.k!='err')&&!/invalides|NaN|Infinity/.test(svgOf(o))}",n))
    ok('ligne fausse signalée',al("[mk('graphe',{cb:'sin(x'})]")==['Graphe, ligne 1 non comprise : « sin(x ».'])
    raz();E("doc=[mk('graphe',{x:0,y:0,cb:'x\\npoint 1 @ 1 | A',bo:'0 ; 4 ; 0 ; 4'})];sel=new Set([doc[0].id]);props();paint()");q=E("g2(doc[0],...T.graphe.h(doc[0])[1])");B=g.locator('#cv').bounding_box();X,Y=B['x']+400+q[0],B['y']+380+q[1]
    g.mouse.move(X,Y);g.mouse.down();g.mouse.move(X+71.5,Y,steps=5);g.mouse.up();ok('point glissé sur la courbe','@ 2 |' in E('doc[0].cb'),E('doc[0].cb'))
    raz();E("doc=[mk('texte',{x:300}),mk('R',{lab:'R_9'})];sel=new Set([doc[1].id]);props();paint()");q=E("(()=>{const b=labels()[0].b;return[b.x+b.w/2,b.y+b.h/2]})()");X,Y=B['x']+400+q[0],B['y']+380+q[1];g.mouse.move(X,Y);g.mouse.down();g.mouse.move(X+30,Y+50,steps=4);g.mouse.up();ok('étiquette déplacée à la main',E('doc[1].lo')=='0:30,50',E('doc[1].lo'))
    raz();E("doc=[mk('R',{lab:'R_1'}),mk('L',{lab:'L_1'})];paint()");a0=E("AL.some(a=>/chevauchent/.test(a.t))");E('ecarter()');g.wait_for_timeout(60);ok('étiquettes écartées',a0 and not E("(paint(),AL.some(a=>/chevauchent/.test(a.t)))"))
    ok('loupe de détail dans l’export',E("()=>{doc=[mk('R',{x:-400,x2:-300}),mk('zoom',{x:-340,y:0,x2:-200,y2:-100})];const s=getSVG();return s.includes('clip-path')&&+/width=\"([\\d.]+)/.exec(s)[1]<400}"))
    ok('hachures dans la zone',E("()=>{const s=hachure([[0,0],[100,0],[100,100],[0,100]]);return (s.match(/M/g)||[]).length>10&&(s.match(/-?[\\d.]+/g)||[]).slice(0,-1).every(v=>+v>-1&&+v<101)}"))
    # fluide de van der Waals, transferts, fluides
    a=E("()=>[.7,.8,.9].map(T=>{const q=sat(T);return [q.P,Math.abs((q.g.h-q.l.h)-T*(q.g.s-q.l.s))]})");ok('saturation : valeurs connues, équilibre des enthalpies libres',all(abs(x[0]-y)<2e-3 and x[1]<1e-6 for x,y in zip(a,(.2005,.3834,.6470))),a)
    a=E("()=>{const h=1e-4,T=.8,q=sat(T);return [(sat(T+h).P-sat(T-h).P)/2/h,(q.g.s-q.l.s)/(q.g.v-q.l.v)]}");ok('relation de Clapeyron',abs(a[0]/a[1]-1)<1e-4,a)
    a=E("()=>{const c=CYC['réfrigérateur'](.7,.9);return [c.p[1].s-c.p[0].s,c.p[3].h-c.p[2].h,c.p[1].T>.9,c.p[3].x,(c.p[0].h-c.p[3].h)/(c.p[1].h-c.p[0].h)]}");ok('cycle frigorifique : compression isentropique, détente isenthalpique, sous Carnot',abs(a[0])<1e-5 and abs(a[1])<1e-5 and a[2] and 0<a[3]<1 and 0<a[4]<3.5,a)
    a=E("()=>{const c=CYC['machine à vapeur'](.65,.9,1.1),w=c.p[2].h-c.p[3].h-c.p[1].h+c.p[0].h;return [w/(c.p[2].h-c.p[1].h),1-.65/1.1]}");ok('machine à vapeur : rendement sous Carnot',0<a[0]<a[1],a)
    ok('cycles sans point parasite',E("Object.values(CYC).every(f=>f(.7,.9,1.1).w.flat().every(q=>q.T>.69&&q.T<1.12))"))
    a=E("()=>{const m=murc(mk('mur'));return [m.Rt,m.j,m.T.at(-1)]}");R=1/8+.2/1.7+.1/.04+.05/.7+1/25;ok('mur multicouche',abs(a[0]-R)<1e-9 and abs(a[1]-20/R)<1e-9 and abs(a[2])<1e-9,a)
    ok('flux du chaud vers le froid',E("murc(mk('mur',{Ti:0,Te:20})).j")<0)
    E("doc=[mk('bac',{r:20})];svgOf(doc[0])");a=E("()=>{const s=T.bac.draw({...mk('bac'),r:20});const p=s.match(/d=\"M([^Z]*)Z/)[1].split('L').map(q=>q.split(' ').map(Number));return Math.abs(p.reduce((s,q,i)=>{const n=p[(i+1)%p.length];return s+q[0]*n[1]-n[0]*q[1]},0)/2)}");ok('récipient penché : volume conservé',abs(a-.65*180*120)<5,a)
    E("doc=[mk('conduite'),mk('serre'),mk('flott',{d:1.5})];doc.forEach(svgOf)");ok('débit conservé, effet de serre, corps qui coule','= 4' in E("infos(doc[0])[0]") and [x.split('=')[1].strip() for x in E("infos(doc[1])")[1:]]==['255 K','303 K'] and 'coule' in E("infos(doc[2])[0]"),E("doc.map(infos)"))
    # optique ondulatoire et ondes
    a=E("()=>{const o=mk('young');return [ifr(o),IN(o,0),IN(o,ifr(o)/2),IN({...o,eps:1e-9},ifr(o))]}");ok('Young : interfrange 2,4 mm, frange brillante puis sombre',abs(a[0]-2.4)<1e-9 and a[1]==1 and a[2]<1e-9 and abs(a[3]-1)<1e-9,a)
    a=E("()=>{const o=mk('young',{N:1,eps:.1});return IN(o,o.lam*1e-6*o.D*1e3/o.eps)}");ok('diffraction : premier zéro en λD/ε',a<1e-12,a)
    a=E("ordres(mk('reseau')).filter(q=>q.p==1||q.p==3).map(q=>q.t*180/Math.PI)");ok('réseau : ordre 1 du sodium à 17,1°',abs(a[0]-17.13)<.01 and len(a)==2,a);ok('réseau trop fin signalé',len(al("[mk('reseau',{n:3000})]"))==1)
    ok('Malus',abs(E("pola(mk('malus',{a2:60})).T")-.25)<1e-9 and E("pola(mk('malus',{a2:90})).T")<1e-20)
    ok('lames à retard',E("[['quart d’onde',45],['quart d’onde',0],['quart d’onde',20],['demi-onde',30]].map(([lame,al])=>elli(pola(mk('malus',{lame,al})).E))")==['circulaire','rectiligne','elliptique','rectiligne']);ok('demi-onde : direction symétrique par rapport à l’axe',abs(E("pola(mk('malus',{lame:'demi-onde',al:30,a2:60})).T")-1)<1e-9)
    E("doc=[mk('lameair'),mk('michel',{mode:'coin d’air'})];doc.forEach(svgOf)");a=E("infos(doc[0])[1]");v=[float(x.replace(',','.')) for x in __import__('re').findall(r'= (\d+(?:,\d+)?)',a)];ok('lame d’air : chemin géométrique = 2e cos i',v[0]==v[1],a);ok('coin d’air : i = λ/2α','0,491 mm' in E("infos(doc[1])[1]"),E("infos(doc[1])"))
    st=lambda n,ext:E("([n,ext])=>{const o=mk('corde2',{n,ext});doc=[o];svgOf(o);return infos(o)}",[n,ext]);ok('modes : nœuds, ventres et λ',st(3,'fixe et fixe')==['L = nλ/2, soit λ = 0,667 L','4 nœuds et 3 ventres'] and st(2,'fixe et libre')==['L = (2n − 1)λ/4, soit λ = 1,33 L','2 nœuds et 2 ventres'],(st(3,'fixe et fixe'),st(2,'fixe et libre')))
    E("doc=[mk('inter2'),mk('coax'),mk('coax',{q:''}),mk('coax',{q:'1'}),mk('doppler')];doc.forEach(svgOf)");ok('interface, échos, Doppler','R = 0,25, T = 0,75' in E("infos(doc[0])[0]") and E("doc.slice(1,4).map(o=>infos(o)[1])")==['Court-circuit : écho de signe opposé.','Circuit ouvert : écho de même signe.','Charge adaptée : pas d’écho.'] and '= 2 f' in E("infos(doc[4])[0]"),E("doc.map(infos)"))
    # quantique
    a=E("()=>{const q=propres(()=>0,0,1,3);return q.S.map(s=>s.E/E1)}");ok('solveur : puits infini, 1 4 9',all(abs(x-y)<2e-3 for x,y in zip(a,(1,4,9))),a)
    a=E("()=>{const q=etats(mk('puits',{kind:'fini',V0:12}));return [q.S[0].E,q.V0]}");k=math.sqrt(a[0]);ok('puits fini : condition de raccordement',abs(k*math.tan(k/2)/math.sqrt(a[1]-a[0])-1)<.02,a)
    a=E("()=>{const q=etats(mk('puits',{kind:'harmonique',V0:60,n:4}));return q.S.map(s=>s.E)}");ok('harmonique : niveaux équidistants',abs((a[2]-a[1])/(a[1]-a[0])-1)<.01 and abs(a[0]/(a[1]-a[0])-.5)<.01,a)
    ok('nœuds de ψ',E("etats(mk('puits',{kind:'fini',V0:40,n:4})).S.map(s=>{let c=0;const m=Math.max(...s.v.map(Math.abs)),v=s.v.filter(x=>Math.abs(x)>m*1e-3);v.forEach((x,i)=>{if(i&&x*v[i-1]<0)c++});return c})")==[0,1,2,3])
    a=E("[[.6,2],[.3,1],[2.5,3]].map(([e,b])=>{const q=diffu(mk('diffu',{e,b}));return [q.T,q.R]})");f=lambda e,b:1/(1+(math.sinh(math.sqrt(1-e)*b)**2 if e<1 else math.sin(math.sqrt(e-1)*b)**2)/(4*e*abs(1-e)));ok('barrière : formule de l’effet tunnel, R + T = 1',all(abs(x[0]-f(*y))<1e-9 and abs(sum(x)-1)<1e-9 for x,y in zip(a,((.6,2),(.3,1),(2.5,3)))),a)
    a=E("['.6','1.8'].map(e=>{const q=diffu(mk('diffu',{kind:'marche',e:+e}));return [q.T,q.R]})");ok('marche : réflexion totale puis partielle',a[0][0]==0 and abs(a[0][1]-1)<1e-9 and abs(sum(a[1])-1)<1e-9 and a[1][1]>0,a)
    # puissance
    a=E("()=>{const o=mk('hach'),q=hac(o);let u=0,i=0;for(let k=0;k<2000;k++){const x=(k+.5)/2000;u+=o.E*q.on(x)/2000;i+=q.i(x)/2000}return [u,i,q.d]}");ok('hacheur : moyennes et ondulation',abs(a[0]-9.6)<.02 and abs(a[1]-2)<1e-3 and abs(a[2]-.576)<1e-9,a);ok('conduction discontinue signalée',len(al("[mk('hach',{I:0.1})]"))==1)
    a=E("[harm(ond(mk('ondu')),1),harm(ond(mk('ondu',{mode:'commande décalée',b:30})),3),harm(ond(mk('ondu',{mode:'MLI',m:.8,N:21})),1)]");ok('onduleur : 4/π, harmonique 3 supprimée, MLI proportionnelle',abs(a[0]-4/math.pi)<1e-3 and a[1]<1e-3 and abs(a[2]-.8)<.01,a)
    E("doc=[mk('fresnel'),mk('msyn'),mk('fresnel',{Lw:2,Cw:2})];doc.forEach(svgOf)");ok('Fresnel et couple synchrone','φ = 39,8°' in E("infos(doc[0])[0]") and '0,643' in E("infos(doc[1])[0]") and 'Résonance' in E("infos(doc[2])[1]"),E("doc.map(infos)"))
    # images
    raz();E("vaOnglet('img','')");g.fill('#q','poulie');g.wait_for_timeout(900);ok('traduction et recherche',any('pulley' in u for u in urls),urls);ok('licences non libres écartées',g.locator('.pic').count()==1)
    g.click('.pic');g.wait_for_timeout(600);ok('image posée avec crédit',E("doc.map(o=>[o.t,o.auteur,o.lic])+''")=='image,Ada,CC BY 4.0',E("doc.length"))
    ok('script du SVG inerte',not E('window.PIRATE'));sv=E('getSVG()');ok('image et crédit dans l’export','data:image/svg+xml;base64' in sv and 'Image : « Poulie »' in sv and 'https://upload' not in sv)
    j=E('JSON.stringify(getJSON())');g.reload();g.wait_for_timeout(500);ok('image conservée après rechargement',E('IMG.size')==1 and E('doc.length')==1)
    d=c.browser.new_context();h=d.new_page();h.goto('file://'+ICI+'/schema-physique-fusionne.html');h.wait_for_timeout(200);h.evaluate('j=>load(j)',j);ok('fichier rouvert sur un autre appareil',h.evaluate('IMG.has(doc[0].im)'))
    h.evaluate("()=>load({objets:[{t:'image',im:'x1',page:'javascript:alert(1)'}],images:{x1:'data:text/html;base64,AAAA'}})");ok('image piégée refusée',h.evaluate("IMG.has('x1')")==False and h.evaluate('doc[0].page')=='')
    # glisser réel : le fil suit, le guide apparaît
    raz();E("doc=[mk('R',{x:0,y:0,x2:80,y2:0}),mk('fil',{x:80,y:0,x2:200,y2:100}),mk('boule',{x:-40,y:240})];commit()");B=g.locator('#cv').bounding_box();X,Y=B['x']+440,B['y']+380
    g.mouse.move(X,Y);g.mouse.down();g.mouse.move(X-40,Y+100,steps=6);n=E('guides.length');g.mouse.up();ok('le fil suit et les guides s’affichent',E("[doc[1].x,doc[1].y]+''")=='40,100' and n>0,(E("[doc[1].x,doc[1].y]"),n))
    # exports
    raz();E("doc=[mk('R',{}),mk('texte',{sol:true,x:0,y:60})];commit()");g.click('#exp');dl=[];g.on('download',lambda q:dl.append(q.suggested_filename));g.click('[data-e=ec]');g.wait_for_timeout(3000);ok('énoncé et corrigé',dl==['enonce.png','corrige.png'],dl);g.click('[data-x]')
    ok('TikZ : fond blanc conservé',E("()=>{doc=[mk('R')];return getTikz().tex.includes('{HTML}{FFFFFF}')&&!getTikz().tex.includes('{000000}')}"))
    if shutil.which('pdflatex'):
        t=[E("n=>{doc=MD[n]();return getTikz().tex}",n) for n in E('Object.keys(MD)')]+[E("k=>{doc=Object.keys(T).filter(t=>t!='image').slice(k,k+150).map((t,i)=>mk(t,{x:(i%7)*430,y:Math.floor(i/7)*330}));return doc.length?getTikz().tex:''}",k) for k in range(0,900,150)]
        open(SORTIE+'/t.tex','w').write('\\documentclass[border=5mm,tikz,multi=tikzpicture]{standalone}\\usepackage[utf8]{inputenc}\\usepackage[T1]{fontenc}\\usepackage{tikz,amsmath}\\begin{document}'+'\n'.join(t)+'\\end{document}')
        q=subprocess.run(['pdflatex','-interaction=nonstopmode','-halt-on-error','t.tex'],cwd=SORTIE,capture_output=True,text=True,errors='replace');ok('TikZ compilé (tous les objets et modèles)',q.returncode==0,q.stdout[-900:])
    ok('aucune erreur JavaScript',not err,err)
    ims=''.join(f'<div style="display:inline-block;margin:6px;border:1px solid #ccc;zoom:.62">{E("n=>{doc=MD[n]();applyVars();return getSVG()}",n)}</div>' for n in E("Object.keys(MD).filter(k=>['Quantique','Signaux et puissance','Électricité'].includes(mgrp(k)))"))
    ims+=E("()=>[['puits',{kind:'harmonique',n:4,V0:40,sq:true}],['ondu',{mode:'MLI'}],['ondu',{mode:'commande décalée'}],['chrono',{}],['cmag',{e:0,inv:true}],['graphe',{cb:GP['Cycle d’hystérésis magnétique'][0],bo:GP['Cycle d’hystérésis magnétique'][1],X:'H',Y:'B'}],['Rv',{}]].map(([t,p])=>{doc=[mk(t,p)];return '<div style=\"display:inline-block;margin:6px;border:1px solid #ccc;zoom:.62\">'+getSVG()+'</div>'}).join('')")
    h.set_content(ims);h.screenshot(path=SORTIE+'/optique.png',full_page=True)
    raz();E("doc=[mk('plan',{x:-150,y:120,L:300,a:30}),mk('masse',{x:0,y:10,w2:60,h:40})];settle(doc[1]);bilan(doc[1]);doc.push(mk('R',{x:180,y:-150}),mk('fil',{x:260,y:-150,x2:300,y2:-100}));sel=new Set([doc[1].id]);props();commit()");E("doc=MD['Hacheur série']();sel=new Set([doc.at(-1).id]);props();commit();fit()");g.wait_for_timeout(300);g.screenshot(path=SORTIE+'/ecran2.png');E("doc=MD['Plan incliné à angle réglable']();doc.push(mk('graphe',{x:120,y:150,w2:280,h:170}));setK(doc[3],'pre','Résonance selon Q');doc[3].gr='automatiques';sel=new Set([doc[3].id]);props();commit();fit()");g.wait_for_timeout(300);E("clearTimeout(tm);setMode(null)");g.wait_for_timeout(200);g.screenshot(path=SORTIE+'/ecran.png')
print('\n%d échec(s)'%len(rate));sys.exit(bool(rate))
