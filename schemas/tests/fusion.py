"""Tests de la version fusionnée : python3 tests/fusion.py"""
import json,os,re,shutil,subprocess,sys,tempfile
from playwright.sync_api import sync_playwright
ICI=os.path.dirname(os.path.abspath(__file__));F='file://'+os.path.join(ICI,'..','schema-physique-fusionne.html');SORTIE=tempfile.mkdtemp();rate=[]
def ok(n,c,d=''):
    print(('ok   ' if c else 'RATÉ ')+n,'' if c else d)
    if not c: rate.append(n)
with sync_playwright() as pw:
    b=pw.chromium.launch();c=b.new_context(viewport=dict(width=1360,height=860),accept_downloads=True);g=c.new_page();err=[];ext=[]
    g.on('pageerror',lambda e:err.append(str(e)));c.route('https://**/*',lambda r:(ext.append(r.request.url),r.abort()));g.add_init_script("window.BQ=n=>BANK.find(b=>b.n==n)||{t:MIM.bank().find(t=>t.name==n)}");g.add_init_script("window.VUS=o=>[...rayons(o).values()].flatMap(m=>[...m.values()]).flat().length");g.goto(F);g.wait_for_timeout(300);E=g.evaluate
    raz=lambda:E('doc=[];sel.clear();setMode(null);props();commit()')
    ok('aucune requête au chargement',not ext,ext)
    # banque : chaque montage s'ouvre, se dessine et garde ses connexions
    r=E("""()=>{const r=[];let el=0;for(const b of BANK){try{const d=MIM.instantiateMount(b.t,()=>'q'+(++mid)),l=montage(d);if(l[0].t!='mont'){el++;if(!fidele(d,l))r.push('connexions '+b.n)}else circuit(l);
      for(const o of l)if(/NaN|undefined/.test(svgOf(o)))r.push('dessin '+b.n);const q=JSON.stringify(l.map(({id,...o})=>o));if(JSON.stringify(sane(JSON.parse(q)).map(({id,...o})=>o))!=q)r.push('relecture '+b.n)}catch(e){r.push(b.n+' : '+e.message)}}return[BANK.length,el,r]}""")
    ok(f'banque de {r[0]} montages ({r[1]} en pièces séparées)',not r[2],r[2][:6])
    r=E("()=>{const r=[];for(const t of Object.values(T))if(t.mim){for(const a of[0,37,90]){const s=svgOf(mk(t.k,t.seg?{}:{r:a,lab:'X'}));if(/NaN|undefined/.test(s)||!t.hid&&!/<(path|circle|ellipse|rect)/.test(s))r.push(t.k)}}return r}")
    ok('symboles : dessin à 0°, 37° et 90°',not r,r[:9])
    r=E("()=>Object.values(T).filter(t=>t.mim&&!VRAI[t.mim]&&!t.seg&&mports(t.mim).length).filter(t=>[0,90,37].some(a=>{const o=mk(t.k,{x:50,y:20,r:a}),n={id:'a',key:t.mim,x:0,y:0,turn:0,angle:a,label:''};return anch(o).some((p,i)=>{const q=MIM.mountPort(n,i);return !near(p,[50+q.x*ME,20+q.y*ME],.2)})})).map(t=>t.k)")
    ok('bornes au même endroit que dans Mimosa',not r,r[:9])
    r=E("()=>Object.entries(VRAI).filter(([k,v])=>!T['m_'+k]||v.p&&(v.p.length!=mports(k).length||v.p.some(p=>p[0]%10||p[1]%10))).map(e=>e[0])")
    ok('vrais symboles : bon nombre de bornes, sur la grille',not r,r)
    r=E("()=>Object.keys(VRAI).filter(k=>{const d={nodes:[{id:'a',key:k,x:200,y:200,turn:0,label:'X'},...mports(k).map((p,i)=>({id:'b'+i,key:'resistor',x:200+p[0]*4+(p[0]<0?-36:36),y:200+p[1]*4,turn:0,label:'R'+i}))],links:mports(k).map((p,i)=>({id:'l'+i,a:{id:'a',port:i},b:{id:'b'+i,port:p[0]<0?1:0}}))};return montage(MIM.validateMount(d))[0].t=='mont'})")
    ok('vrais symboles : circuits Mimosa importés sans changer les connexions (5 restent en bloc)',set(r)<={'ecSCR','ecGTO','ecTRIAC','ecT2S','ecDPDT'},r)
    # circuits dessinés avec nos propres objets, résultats connus
    raz();E("doc=modele(BQ('Filtre RC passe-bas'));doc.forEach(o=>{if(o.t=='R')o.val='10 kΩ';if(o.t=='Cc')o.val='100 nF'});commit()");E('outil(1)');g.wait_for_timeout(300)
    ok('Bode du RC : 159,15 Hz avec nos valeurs','159,15 Hz' in E('mdlg.innerText'));E('mdlg.close()')
    carre="mk('fil',{x:0,y:0,x2:200,y2:0,route:'direct'}),mk('fil',{x:0,y:100,x2:200,y2:100,route:'direct'}),mk('masse0',{x:0,y:100}),"
    def txt(js,regime='dc'): return E("([js,r])=>{doc=eval(js);paint();return MIM.texte(circuit(),r)}",[js,regime])
    a=txt(f"[{carre}mk('E',{{x:0,y:100,x2:0,y2:0,lab:'E'}}),mk('R',{{x:200,y:0,x2:200,y2:50,lab:'R_1'}}),mk('R',{{x:200,y:50,x2:200,y2:100,lab:'R_2'}}),mk('borne',{{x:200,y:50,lab:'s'}})]")
    ok('diviseur : s = E R₂/(R₁+R₂), signe +','= E·R_2 / (R_1 + R_2)\n' in a,a)
    p=txt(f"[{carre}mk('pile',{{x:0,y:100,x2:0,y2:0,lab:'E'}}),mk('R',{{x:200,y:0,x2:200,y2:100,lab:'R'}})]")
    ok('pile : borne + du bon côté','V(N1) = E\n' in p,p)
    j=txt(f"[{carre}mk('J',{{x:0,y:100,x2:0,y2:0,lab:'I'}}),mk('R',{{x:200,y:0,x2:200,y2:100,lab:'R'}})]")
    ok('source de courant : sens du courant','V(N1) = I·R\n' in j,j)
    i=txt("[mk('ali',{x:0,y:0}),mk('masse0',{x:-200,y:100}),mk('E',{x:-200,y:100,x2:-200,y2:-20,lab:'e'}),mk('R',{x:-200,y:-20,x2:-40,y2:-20,lab:'R_1'}),mk('fil',{x:-40,y:-20,x2:-40,y2:-120,route:'direct'}),mk('R',{x:-40,y:-120,x2:60,y2:-120,lab:'R_2'}),mk('fil',{x:60,y:-120,x2:60,y2:0,route:'direct'}),mk('fil',{x:60,y:0,x2:40,y2:0,route:'direct'}),mk('masse0',{x:-60,y:20}),mk('fil',{x:-60,y:20,x2:-40,y2:20,route:'direct'})]")
    ok('notre ALI : montage inverseur −R₂/R₁','= −R_2·e / (R_1)' in i or '−R_2·e / R_1' in i or '−e·R_2 / R_1' in i or '−e·R_2 / (R_1)' in i,i)
    # fiabilité : sauvegarde
    C2=b.new_context(viewport=dict(width=1360,height=860),accept_downloads=True);C2.route('https://**/*',lambda r:r.abort());a=C2.new_page();a.on('pageerror',lambda e:err.append(str(e)));a.goto(F);KEY='schema-physique-fusionne'
    BA=lambda p:p.evaluate("$('#bandeau').hidden?'':$('#bandeau').innerText")
    a.evaluate("doc=[mk('masse')];commit()");ok('sauvegarde normale sans message',BA(a)=='')
    a.evaluate("()=>{try{for(let i=0;;i++)localStorage.setItem('z'+i,'x'.repeat(50000))}catch(e){}try{for(let i=0;;i++)localStorage.setItem('y'+i,'x'.repeat(200))}catch(e){}for(let i=0;i<400;i++)doc.push(mk('R',{x:i*3}));commit()}")
    ok('mémoire pleine : message',"ne marche plus" in BA(a),BA(a));a.screenshot(path='/tmp/bandeau.png')
    with a.expect_download() as dd: a.click('#bandeau button:has-text("Enregistrer")')
    ok('mémoire pleine : fichier complet',len(json.load(open(dd.value.path()))['objets'])==401)
    a.evaluate("()=>{for(const k of Object.keys(localStorage))if(/^[yz]/.test(k))localStorage.removeItem(k)}");a.click('#bandeau button:has-text("Réessayer")');ok('mémoire libérée : copie rétablie',BA(a)=='' and a.evaluate("k=>JSON.parse(localStorage.getItem(k)).objets.length",KEY)==401)
    d2=C2.new_page();d2.goto(F);d2.wait_for_timeout(200);ok('second onglet ouvert sans fausse alerte',BA(a)=='' and BA(d2)=='')
    d2.evaluate("doc=[mk('L')];commit()");a.wait_for_timeout(300);ok('second onglet : prévenu','autre onglet' in BA(a),BA(a))
    a.evaluate("doc.push(mk('masse'));commit()");ok('second onglet : rien d’effacé',a.evaluate("k=>JSON.parse(localStorage.getItem(k)).objets.length",KEY)==1)
    a.click('#bandeau button:has-text("Garder")');d2.wait_for_timeout(300);ok('garder cette feuille',a.evaluate("k=>JSON.parse(localStorage.getItem(k)).objets.length",KEY)==402 and 'autre onglet' in BA(d2))
    d2.click('#bandeau button:has-text("Reprendre")');ok('reprendre l’autre',d2.evaluate('doc.length')==402 and BA(d2)=='');d2.close()
    a.evaluate("k=>localStorage.setItem(k,'{abc')",KEY);a.reload();a.wait_for_timeout(200);ok('copie illisible : signalée','relue' in BA(a),BA(a))
    a.evaluate("doc=[mk('R')];commit()");ok('copie illisible : mise de côté',a.evaluate("k=>localStorage.getItem(k+'-a-recuperer')",KEY)=='{abc')
    a.evaluate("k=>localStorage.setItem(k,JSON.stringify([{t:'R'},{t:'inconnu'}]))",KEY);a.reload();a.wait_for_timeout(200);ok('objet inconnu : signalé','1 objet' in BA(a) and a.evaluate('doc.length')==1,BA(a));C2.close()
    # fiabilité : alertes
    r=E("()=>{const r=[];for(const b of BANK){doc=modele(b);const a=alertes();if(a.some(x=>x.ali)||a.some(x=>/Voltmètre/.test(x.t)))r.push(b.n)}return r}");ok('aucune fausse alerte ALI ou voltmètre dans la banque',not r,r[:8])
    r=E("()=>[...new Set(BANK.filter(b=>modele(b).some(o=>o.cmp)).map(b=>b.n.replace(/ · [^·]*=.*/,'')))]");ok('ALI en comparateur : seulement les montages prévus',all(any(m in n for m in('omparateur','Schmitt','relaxation','stable','crête','triang')) for n in r),r)
    ok('contre-réaction coupée : alerte',E("()=>{doc=modele(BQ('ALI · inverseur'));doc=doc.filter(o=>o.lab!='R_2');return alertes().some(a=>a.ali)}"))
    ok('contre-réaction passant par l’entrée + : alerte',E("()=>{doc=[mk('ali',{x:0,y:0}),mk('fil',{x:40,y:0,x2:40,y2:80,route:'direct'}),mk('R',{x:40,y:80,x2:-80,y2:80}),mk('fil',{x:-80,y:80,x2:-80,y2:20,route:'direct'}),mk('fil',{x:-80,y:20,x2:-40,y2:20,route:'direct'}),mk('R',{x:-40,y:-20,x2:-140,y2:-20}),mk('E',{x:-140,y:80,x2:-140,y2:-20}),mk('masse0',{x:-140,y:80})];return alertes().some(a=>a.ali)}"))
    # fiabilité : calculs
    raz();E("()=>{doc=[mk('E',{x:0,y:100,x2:0,y2:0,lab:'E'}),mk('Kt',{x:0,y:0,x2:100,y2:0,lab:'K'}),mk('R',{x:100,y:0,x2:100,y2:100,lab:'R'}),mk('fil',{x:0,y:100,x2:100,y2:100,route:'direct'}),mk('masse0',{x:0,y:100})];commit();outil(0)}");g.wait_for_timeout(100)
    ok('interrupteur commandé : état demandé','État des interrupteurs' in E('mdlg.innerText'));g.click('#confirm');g.wait_for_timeout(200);t1=E('mdlg.innerText');ok('interrupteur fermé : E sur R','V(N2) = E' in t1 or 'U = E ' in t1,t1[:900]);E('mdlg.close()')
    raz();E("()=>{doc=modele(BQ('Filtre RC passe-bas'));doc.find(o=>o.t=='R').val='4k7';doc.find(o=>o.t=='Cc').val='1 µF';commit();outil(1)}");g.wait_for_timeout(300);ok('4k7 lu comme 4,7 kΩ','33,863 Hz' in E('mdlg.innerText'),E('mdlg.innerText')[:700]);ok('valeurs saisies : pas d’avertissement',E("!document.querySelector('.exemple')"));E('mdlg.close()')
    ok('écritures de valeurs',E("['4k7','2R2','1M5','4n7F','10k','1e3','5 V'].map(lisible)+''")=='4.7k,2.2,1.5M,4.7nF,10k,1e3,5 V',E("['4k7','2R2','1M5','4n7F','10k','1e3','5 V'].map(lisible)+''"))
    E("()=>{doc=modele(BQ('Filtre RC passe-bas'));commit();outil(1)}");g.wait_for_timeout(300);ok('valeurs d’exemple signalées','Aucune valeur saisie' in E('mdlg.innerText') and E("document.querySelectorAll('label.exemple').length")==2);g.screenshot(path='/tmp/exemple.png');E('mdlg.close()')
    # droits
    r=E("()=>{doc=[mk('m_collimator'),mk('m_beaker',{x:200}),mk('R',{x:300})];const c=credits();return[c.length,getSVG().includes('Photonics'),getSVG({credits:false}).replace(/<desc>.*?<\\/desc>/g,'').includes('Photonics'),c.map(credit)]}");ok('auteurs CC BY cités sur l’image',r[0]==2 and r[1] and not r[2],r)
    ok('textes des licences inclus',all(x in open(os.path.join(ICI,'..','schema-physique-fusionne.html')).read() for x in('Apache License','TERMS AND CONDITIONS','Photonics Component Library Contributors','Permission is hereby granted')))
    # anciens fichiers
    vieux=json.load(open(os.path.join(ICI,'exemples','format-2-bornes.json')))
    lie="()=>{const l=[];for(const o of doc)if(VRAI[T[o.t].mim]?.p)anch(o).forEach((p,i)=>l.push(doc.some(f=>f.t=='fil'&&(near([f.x,f.y],p)||near([f.x2,f.y2],p)))));return[l.length,l.filter(x=>!x).length]}"
    raz();E('j=>load(j)',vieux);r=E(lie);ok(f'fichier au format 2 : {r[0]} bornes de nouveau reliées',r[0]>100 and r[1]==0,r)
    j=E('getJSON()');ok('fichier converti : enregistré au format actuel',j['version']==3 and bool(j['application']));raz();E('j=>load(j)',j);ok('format actuel : rien ne bouge',E('getJSON()')==j)
    a=b.new_context().new_page();a.goto(F);a.evaluate("([k,l])=>localStorage.setItem(k,JSON.stringify(l))",['schema-physique-fusionne',vieux['objets']]);a.reload();a.wait_for_timeout(200);ok('ancienne copie automatique convertie',a.evaluate(lie)[1]==0 and a.evaluate("$('#bandeau').hidden"));a.close()
    raz();E("load({version:99,objets:[{t:'R'}]})");ok('fichier plus récent : prévenu','plus récente' in E("$('#hint').textContent"))
    ok('version affichée dans l’aide',re.search(r'Version \d+\.\d+',E("aide(),dlg.innerText")) is not None);E("dlg.close()")
    # confort : plusieurs schémas, menus, exemple guidé
    a=b.new_context(viewport=dict(width=1360,height=860),accept_downloads=True).new_page();a.on('pageerror',lambda e:err.append(str(e)));a.goto(F);A=a.evaluate;pause=lambda:a.wait_for_timeout(150)
    a.click('text=Suivre un exemple guidé');A("addMid('R')");pause();A("doc.push(mk('fil',{x:0,y:0,x2:60,y2:0}));commit()");pause();ok('exemple guidé : suit les gestes','Étape 3' in a.inner_text('#guide'))
    A("doc[0].lab='R_0';commit()");pause();ok('exemple guidé : se termine','tout' in a.inner_text('#guide'));a.click('#guide button')
    a.fill('#nom','Circuit A');a.press('#nom','Enter');a.click('header .menu:nth-of-type(1) > button');a.keyboard.press('ArrowDown') ;a.click('#new');pause();A("addMid('masse')");a.wait_for_timeout(700)
    ok('nouveau schéma : le premier reste',A("[doc.length,noms.length]")==[1,2],A("[doc.length,noms.length]"))
    a.reload();pause();ok('rechargement : le schéma ouvert revient',A("doc.length")==1)
    A("mesSchemas()");ok('Mes schémas : vignettes',a.locator('.carte svg').count()==2);a.click('.carte:not(.ici) > button');pause();ok('Mes schémas : ouvrir',A("[doc.length,document.title]")==[2,'Circuit A · Schéma physique'],A("[doc.length,document.title]"))
    ok('fichier : garde le titre',A("getJSON().titre")=='Circuit A' and A("nomFichier('.svg')")=='circuit-a.svg')
    A("mesSchemas()");a.click('.carte.ici [data-retire]');pause();ok('Mes schémas : supprimer',A("[doc.length,noms.length]")==[1,1]);a.click('#hint button');pause();ok('Mes schémas : annuler la suppression',A("[doc.length,noms.length]")==[2,2],A("[doc.length,noms.length]"))
    A("mesSchemas()");a.click('.carte.ici [data-copie]');ok('Mes schémas : dupliquer',a.locator('.carte').count()==3);A("dlg.close()")
    a.click('#mVue >> xpath=.. >> button >> nth=0');a.click('#grid');ok('menu Affichage : grille décochée',a.get_attribute('#grid','aria-checked')=='false');a.keyboard.press('Escape');a.close()
    ok('ALI : un seul dans la palette',E("Object.values(T).filter(t=>!t.hid&&/^ALI/.test(t.n)&&!DOUBLONS.has(t.mim)).map(t=>t.n)")==['ALI','ALI européen avec alimentation'],E("Object.values(T).filter(t=>!t.hid&&/^ALI/.test(t.n)&&!DOUBLONS.has(t.mim)).map(t=>t.n)"))
    # calculs reliés au dessin
    cote="mk('fil',{x:0,y:0,x2:200,y2:0,route:'direct'}),mk('fil',{x:0,y:100,x2:200,y2:100,route:'direct'}),mk('masse0',{x:0,y:100})"
    for t,v,u,i in (('m_ecVTH','5 V ; 50 Ω','2,5 V','50 mA'),('mot','12 V ; 50 Ω','6 V','120 mA'),('pile','12 V','−12 V','−240 mA'),('m_ecINO','10 mA ; 50 Ω','−250 mV','−5 mA')):
        r=E("([c,t,v])=>{doc=eval('['+c+']');doc.push(mk(t,{x:0,y:0,x2:0,y2:100,val:v,lab:''}),mk('R',{x:200,y:0,x2:200,y2:100,lab:'R',val:'50 Ω'}));paint();mesures(circuit(vis(),true),vis(),0);return[doc.at(-1).u,doc.at(-1).i,effaceMesures(),doc.at(-1).u]}",[cote,t,v]);ok('valeurs sur le schéma : '+t,r[:2]==[u,i] and r[3]=='',r)
    r=E("doc=[mk('transfo',{x:100,y:30,val:'0,5'}),mk('m_ac',{x:0,y:0,x2:0,y2:60,lab:'E'}),mk('fil',{x:0,y:0,x2:60,y2:0,route:'direct'}),mk('fil',{x:0,y:60,x2:60,y2:60,route:'direct'}),mk('masse0',{x:0,y:60}),mk('R',{x:200,y:0,x2:200,y2:60,lab:'R'}),mk('fil',{x:140,y:0,x2:200,y2:0,route:'direct'}),mk('fil',{x:140,y:60,x2:200,y2:60,route:'direct'}),mk('masse0',{x:200,y:60})],MIM.texte(circuit(vis(),true))");ok('transformateur : U₂ = m·U₁, impédance ramenée','R   U = −m·E' in r and 'I = m²·E / R' in r,r)
    E("doc=modele(BQ('ALI · Schmitt non-inverseur'));commit();outil(0)");g.wait_for_timeout(200);ok('sans contre-réaction : ouvre l’outil de saturation','sature' in E('mdlg.innerText'));E('mdlg.close()')
    E("doc=modele(BQ('Émetteur suiveur NPN'));commit();outil(0)");g.wait_for_timeout(200);ok('transistor : ouvre le bon outil','diodes et transistors' in E('mdlg.innerText'),E("$('#hint').textContent"));E('mdlg.open&&mdlg.close()')
    E("doc=[mk('m_ecINV'),mk('m_ecVTH')];commit()");ok('dessin seulement : signalé',E("noteCalcul(doc[0]).includes('Dessin seulement')&&!noteCalcul(doc[1]).includes('Dessin seulement')"))
    E("doc=modele(BQ('Filtre RC passe-bas'));commit();outil(1)");g.wait_for_timeout(400);n=g.locator('.pose').count();g.locator('.pose').first.click();g.wait_for_timeout(500);ok('courbe posée sur la feuille',n==3 and E("doc.at(-1).t=='image'&&!credits().length"),n)
    r=E("()=>{const r=[];for(const b of BANK){const l=modele(b);if(l[0].t!='mont')continue;try{doc=l;decomposer(doc[0]);for(const o of doc)if(/NaN|undefined/.test(svgOf(o)))r.push(b.n);for(const o of doc)if(etudeDe(o)&&!exOk(o))r.push(b.n)}catch(e){r.push(b.n+e.message)}}return r}");ok('pièces séparées : figures d’optique toujours calculées',not r,r[:4])
    E("doc=modele(BQ('Prisme en air'));decomposer(doc[0]);sel=new Set([doc[0].id]);props()");a0=E('svgOf(doc[0])');g.locator('[data-mq]').nth(2).fill('50');g.keyboard.press('Tab');ok('pièce séparée : réglage recalculé',a0!=E('svgOf(doc[0])'))
    # objets du programme : résultats connus
    info=lambda t,p='{}':E("([t,p])=>{const o=mk(t,eval('('+p+')'));svgOf(o);return(INFO.get(o.id)||[]).join(' ')}",[t,p])
    for t,p,a in (('torsion','{}','3,14 s'),('treuil',"{m:'10',rt:20,L:40}",'F = 49'),('gyro','{}','2,45 rad/s'),('siphon',"{z:'0,8'}",'3,96 m/s'),('siphon',"{H:'10'}",'désamorce'),('coude',"{al:90,S0:'0,01',v:'3'}",'127 N'),('presse','{}','F₂ = 1000 N'),('tore','{}','0,001 T'),('cyclo','{}','15,2 MHz'),('plasma','{pu:.6}','évanescente'),('guide',"{m:1,a:'2,3'}",'6,52 GHz'),('objv','{f:100,p:100}','OA′ = 50'),('cavite',"{L:'0,5',R1:'1',R2:'1'}",'g₁g₂ = 0,25'),('cavite',"{L:'3'}",'instable'),('cannele','{d:6}','706'),('echan','{f:9,fe:10}','apparente 1 kHz'),('echan','{f:4,fe:10}','pas de repliement')):
        r=info(t,p);ok('programme : '+t+' '+p,a in r,r)
    r=E("[.3,.8,1.7].map(e=>[diffu(mk('diffu',{e,b:2})).T,pal(mk('paliers',{txt:'0\\n1 ; 2\\n0',e})).T])");ok('paliers : même transmission que la barrière',all(abs(x-y)<1e-4 for x,y in r),r)
    r=E("()=>['droite','gauche'].flatMap(sv=>['sortant','entrant'].flatMap(B=>['vers le haut','vers le bas'].map(ie=>{doc=[mk('rails',{sv,B,ie})];const q=railS(doc[0]);return alertes().length==(ie=='vers le haut'?-q.v*q.B<0:-q.v*q.B>0)?1:0})))");ok('loi de Lenz : mauvais sens signalé',all(r),r)
    ok('machine : signes vérifiés',E("doc=[mk('machine',{W:'-100',Qc:'-50',Qf:'150'})],alertes().length")>0 and E("doc=[mk('machine',{W:'-100',Qc:'300',Qf:'-200',Tc:'600',Tf:'300'})],alertes().length")==0)
    E("doc=MD['Exercice : filtre avec questions']()");a1=E("doc.map(svgOf).join('')");E('showSol=false');a2=E("doc.map(svgOf).join('')");E('showSol=true');ok('exercice : réponses cachées hors corrigé','résonance' in a1 and 'résonance' not in a2);ok('exercice : questions numérotées',E("doc.filter(o=>o.t=='quest'&&!o.titre).map(numQ).join()")=='1,2')
    ok('fiches : toutes les études d’optique',E("BANK.every(b=>b.t.purpose||ficheOpt(b.t).purpose)"))
    r=E("()=>Object.keys(SUIT).map(c=>{classe=c;rendBib();return VUS('mod')}).concat((classe='',rendBib(),VUS('mod')))");ok('classes : la bibliothèque se réduit',max(r[:-1])<r[-1] and min(r)>30,r)
    # exports et partage
    import base64
    r=E("async()=>{const r=[];for(const k in MD){doc=MD[k]();const s=(await pagePDF({},new Map())).s;if(/NaN|undefined|Infinity/.test(s))r.push(k);if(/<text/.test(svgTrace({})))r.push('texte '+k)}return r}");ok('PDF et tracés : tous les modèles',not r,r[:5])
    E("doc=MD['Exercice : filtre avec questions']();showSol=true;paint()");p=base64.b64decode(E("getPDF({fond:true},[false,true]).then(b64)").split(',')[1]);open(SORTIE+'/t.pdf','wb').write(p);ok('PDF : énoncé et corrigé, deux pages',p[:5]==b'%PDF-' and p.count(b'/Type/Page/')==2 and E('showSol'))
    if shutil.which('pdfinfo'): q=subprocess.run(['pdfinfo',SORTIE+'/t.pdf'],capture_output=True,text=True);ok('PDF : lu sans erreur','Pages:           2' in q.stdout and not q.stderr,q.stderr)
    u=E("(async()=>{doc=MD['Circuit RLC série']();doc[0].lab='é_1';return[await lienPartage(),dump()]})()");C4=b.new_context();a=C4.new_page();a.goto(F);a.evaluate("doc=[mk('R')];commit()");a.wait_for_timeout(700);a.goto('about:blank');a.goto(u[0]);a.wait_for_timeout(500);ok('lien de partage : même schéma, sans écraser le mien',a.evaluate('dump()')==u[1] and a.evaluate('noms.length')==2 and '#s' not in a.url,[a.evaluate('noms'),a.url]);a.goto('about:blank');a.goto(F+'#s=abc');a.wait_for_timeout(400);ok('lien abîmé : prévenu',a.evaluate("$('#hint').textContent").startswith('Ce lien'));C4.close()
    h=E("async()=>{const e=f=>new Promise(r=>{const i=document.createElement('iframe');let ok=0;const w=m=>{if(m.source==i.contentWindow){if(m.data.type=='schema:ready')i.contentWindow.postMessage({type:'schema:export',format:'json'},'*');if(m.data.type=='schema:exported')ok=1}};addEventListener('message',w);i.srcdoc=f;document.body.append(i);setTimeout(()=>{removeEventListener('message',w);i.remove();r(ok)},1500)});const t=await fetch(location.href).then(r=>r.text()).catch(()=>null);return t?[await e(t),await e(t.replace('content=\"*\"','content=\"https://exemple.fr\"'))]:null}")
    if h is None:
        t=open(os.path.join(ICI,'..','schema-physique-fusionne.html'),encoding='utf-8').read();h=[]
        for v in (t,t.replace('name="sites-autorises" content="*"','name="sites-autorises" content="https://exemple.fr"')):
            h.append(E("f=>new Promise(r=>{const i=document.createElement('iframe');let ok=0;const w=m=>{if(m.source==i.contentWindow){if(m.data.type=='schema:ready')i.contentWindow.postMessage({type:'schema:export',format:'json'},'*');if(m.data.type=='schema:exported')ok=1}};addEventListener('message',w);i.srcdoc=f;document.body.append(i);setTimeout(()=>{removeEventListener('message',w);i.remove();r(ok)},2500)})",v))
    ok('intégration : seuls les sites autorisés sont écoutés',h==[1,0],h)
    # clavier et lecteurs d'écran
    raz();E("doc=[mk('R',{x:0,y:0,x2:80,y2:0,lab:'R_1'}),mk('Cc',{x:80,y:0,x2:160,y2:0,lab:'C'})];commit()");g.focus('#cv');g.keyboard.press('Tab');t1=E("$('#dit').textContent");g.keyboard.press('Tab');t2=E("$('#dit').textContent")
    ok('Tab : d’un objet à l’autre, annoncé','R_1' in t1 and '1 sur 2' in t1 and 'relié à Résistance R_1' in t2,[t1,t2]);g.keyboard.press('Tab');ok('Tab : sort de la feuille à la fin',E("document.activeElement!=cv&&!sel.size"))
    g.focus('#cv');g.keyboard.press('Tab');g.keyboard.press('Enter');ok('Entrée : va aux réglages',E("$('#prop').contains(document.activeElement)"));g.keyboard.press('Escape')
    ok('description du schéma',E('description()').startswith('2 objets. Résistance R_1'),E('description()'));ok('SVG : titre et description','<title>' in E('getSVG()') and '<desc>2 objets' in E('getSVG()'))
    ok('bibliothèque : une étape de tabulation par groupe',E("[...document.querySelectorAll('#lib .tiles')].every(g=>[...g.children].filter(b=>b.tabIndex==0).length<=1)"))
    # recherche et tri
    top=lambda q,n=3:E("([q,n])=>cherche(q).filter(x=>x.f.o).slice(0,n).map(x=>T[x.f.o].n)",[q,n])
    for q,a in {'moment':'Moment des forces en un point','détendeur':'Détendeur','resistance':'Résistance','terre':'Masse électrique','viseur':'Autocollimateur','rotule':'Liaison normalisée','treuil':'Treuil à manivelle','siphon':'Siphon','bain-marie':'Bain thermostaté','gyroscope':'Gyroscope en précession','torseur':'Liaison normalisée','spin':'Expérience de Stern et Gerlach','repliement':'Échantillonnage et repliement','aop':'ALI','maille':'Flèche tournante','lentilles':'Lentille mince','resistnace':'Résistance'}.items(): ok('recherche : '+q,top(q,1)==[a],top(q))
    ok('recherche : spin ne propose plus de diode',top('spin')==['Expérience de Stern et Gerlach'],top('spin'))
    ok('montage trouvé par son nom',E("cherche('pont de wheatstone')[0].f.b!=null"))
    r=E("()=>{const m={};for(const t of Object.values(T))if(!t.hid){const n=norm(t.n);m[n]=(m[n]||0)+1}for(const b of BANK){const n='b '+norm(b.n);m[n]=(m[n]||0)+1}return Object.keys(m).filter(k=>m[k]>1)}");ok('aucun nom en double',not r,r)
    ok('aucune catégorie vide',E("DOM.every(d=>['obj','mod'].every(o=>(vaOnglet(o,d[0]),[...document.querySelectorAll('#cats details')].every(d=>d.querySelector('button')))))"))
    n=E("VUS('obj')");g.click('#filtre summary');g.click('#vue [data-v="1"]');m=E("VUS('obj')");ok(f'vues Essentiel ({n}) et Tout ({m})',n<m and n<340);g.reload();g.wait_for_timeout(200);ok('choix de vue retenu',E("VUS('obj')")==m);g.click('#filtre summary');g.click('#vue [data-v="0"]')
    # panneau de gauche et menus
    r=E("()=>{const v=vueTout;vueTout=true;const n=[VUS('obj'),VUS('mod')];vueTout=v;return[n,Object.values(T).filter(t=>!t.hid).length,Object.keys(MD).length+BANQ.length]}");ok('chaque objet et chaque modèle est dans un domaine, une seule fois',r[0]==r[1:],r)
    E("vaOnglet('obj','')");raz();g.click('#cats [data-dom="Mécanique"]');n=g.locator('#cats .tile').count();g.click('#onglets [data-ong=mod]');ok('même domaine d’un onglet à l’autre',n>10 and E("domaine")=='Mécanique' and g.locator('#cats [data-m]').count()>10)
    g.click('#retour');ok('retour aux domaines',E("domaine")=='' and g.locator('#cats [data-dom]').count()>8)
    g.click('#onglets [data-ong=obj]');g.click('#cats [data-dom="Mécanique"]');g.click('#cats .tile[data-t=masse]');g.click('#retour');ok('objets récents',E("doc.length==1&&document.querySelector('#cats .tile').dataset.t==doc[0].t"))
    n=len(ext);g.fill('#q','poulie');g.wait_for_timeout(600);ok('aucun mot envoyé hors de l’onglet Images',len(ext)==n,ext[n:])
    g.click('#res [data-img]');ok('recherche : passage aux images en ligne',E("onglet=='img'&&!$('#web').hidden&&$('#res').hidden"));g.fill('#q','');g.wait_for_timeout(500);g.click('#onglets [data-ong=obj]')
    raz();E("doc=[mk('masse',{x:0,y:0}),mk('texte',{x:200,y:0})];commit();fit()");p=E("(()=>{const r=document.querySelector('#hit [data-id=\"'+doc[0].id+'\"]').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()")
    g.mouse.click(*p,button='right');ok('clic droit : choisit l’objet et ouvre le menu',g.is_visible('#ctx') and E("sel.has(doc[0].id)"));g.keyboard.press('Escape');ok('Échap : ferme le clic droit sans perdre la sélection',not g.is_visible('#ctx') and E('sel.size')==1);g.mouse.click(*p,button='right');ok('clic droit : actions possibles seulement',g.locator('#ctx button[disabled]').count()==0 and g.locator('#ctx >> text=Grouper').count()==0);g.click('#ctx >> text=Dupliquer');ok('clic droit : Dupliquer',E("doc.length")==3 and not g.is_visible('#ctx'))
    g.keyboard.press('ContextMenu');g.click('[aria-controls=mEdit]');ok('menu Édition : Grouper grisé avec un seul objet',g.is_disabled('#mEdit >> text=Grouper >> nth=0'));g.click('#mEdit >> text=Tout sélectionner');g.click('[aria-controls=mEdit]');g.click('#mEdit >> text="Grouper"');ok('menu Édition : grouper',E("doc.every(o=>o.g)"))
    g.click('[aria-controls=mEdit]');g.keyboard.press('Escape');ok('Échap ferme un menu ouvert à la souris',not g.is_visible('#mEdit'));g.focus('[aria-controls=mFichier]');g.keyboard.press('ArrowDown');g.keyboard.press('ArrowRight');ok('flèche droite : menu voisin',g.is_visible('#mEdit') and not g.is_visible('#mFichier') and E("$('#mEdit').contains(document.activeElement)"));g.keyboard.press('Escape')
    g.click('#rapide [data-r=fil]');ok('outil Fil actif',E("mode")=='fil' and g.get_attribute('#rapide [data-r=fil]','aria-pressed')=='true');g.click('#rapide [data-r=""]');ok('retour à la sélection',E("mode")is None)
    ok('tous les outils de calcul sont rangés, une seule fois',E("GOUT.flatMap(g=>g[1]).sort((a,b)=>a-b).join()==OUT.map((_,i)=>i).join()"));raz()
    ok('objets essentiels tous connus',E("[...ESS].every(k=>T['m_'+k]&&!T['m_'+k].hid)"),E("[...ESS].filter(k=>!T['m_'+k]||T['m_'+k].hid)"))
    r=E("()=>{const b=BQ('ALI · inverseur'),l=modele(b);return[l.filter(o=>o.val).length,l.some(o=>o.vv)]}");ok('montage regroupé : valeurs déjà saisies, non écrites',r[0]>=2 and not r[1],r)
    g.fill('#q','xyzxyz');ok('recherche sans résultat : message','Aucun objet' in E("$('#res').innerText"));g.fill('#q','onde');E("$('#res [data-plus]')&&$('#res [data-plus]').click()");ok('voir tous les résultats',E("document.querySelectorAll('#res button').length")>28);g.fill('#q','');ok('recherche effacée : bibliothèque de retour',E("!$('#cats').hidden&&$('#res').hidden"))
    raz()
    # à la souris
    raz();E('V={x:400,y:380,k:1};render()');g.fill('#q','led');g.wait_for_timeout(500);g.locator('.tile:visible',has_text='LED').first.click();g.wait_for_timeout(200)
    ok('LED posée depuis la recherche',E("doc[0].t")=='m_led',E('doc.map(o=>o.t)'));g.fill('#q','')
    raz();E("doc=[mk('fil',{x:0,y:0,x2:300,y2:0,route:'direct'})];commit();addAt('m_zener',150,4)")
    ok('Zener insérée sur un fil, qui se coupe',E("doc.map(o=>o.t).sort()+''")=='fil,fil,m_zener',E("doc.map(o=>o.t)+''"))
    # étude d'optique réglable
    raz();E("doc=modele(BQ('Diffraction par une fente'));sel=new Set([doc[0].id]);props();commit()");av=E('doc[0].mj');n=E('hist.length')
    g.locator('#prop [data-mq$=\":a\"]').fill('250');g.locator('#prop [data-mq$=\":a\"]').press('Tab')
    ok('largeur de fente modifiée',E('doc[0].mj')!=av and '"a":"250"' in E('doc[0].mj') and E('hist.length')==n+1)
    g.locator('#prop [data-mq$=\":a\"]').fill('-3');g.locator('#prop [data-mq$=\":a\"]').press('Tab');ok('valeur impossible refusée','"a":"250"' in E('doc[0].mj') and E("$('#mqe').textContent")!='')
    E("decomposer(doc[0])");ok('montage séparé en pièces',E('doc.length')>3 and E("doc.some(o=>o.t=='liaison')"));E('go(hi-1)');ok('annulation',E("doc.length==1&&doc[0].t")=='mont')
    # fichiers
    pj=E("""()=>{const m=n=>MIM.instantiateMount(BQ(n).t,()=>'z'+(++mid));return{format:'orbital-project',version:1,active:'a',pages:[{id:'a',document:{items:[{x:0,y:0,mount:m('Filtre RC passe-bas')},{x:9,y:9,mount:m('Boucle hydraulique')}]}}]}}""")
    f=SORTIE+'/mimosa.json';open(f,'w').write(json.dumps(pj));raz();g.set_input_files('#file',f);g.wait_for_timeout(300)
    ok('projet Mimosa ouvert (circuit + fluides)',E("doc.some(o=>o.t=='R')&&doc.some(o=>o.t=='mont')&&doc.length>5"),E('doc.map(o=>o.t)'))
    j=E('JSON.stringify(getJSON())');raz();E('j=>load(j)',j);ok('enregistrer puis rouvrir',E('JSON.stringify(getJSON())')==j)
    E("""()=>{window.PIRATE=0;load({objets:[{t:'mont',mj:'{"nodes":[{"id":"a","key":"resistor","x":1,"y":1,"turn":0,"label":"<img src=x onerror=PIRATE=1>"}],"links":[]}'},{t:'mont',mj:'{"nodes":7}'},{t:'m_led',lab:'<img src=x onerror=PIRATE=1>',ex:'{"study":1}',rm:'x'},{t:'m_converge',ex:'{"optics":{"focal":"\\\\"><img src=x onerror=PIRATE=1>"}}'}]})}""");g.wait_for_timeout(300)
    ok('fichier piégé sans effet',E('PIRATE')==0 and E("document.querySelectorAll('#ct img').length")==0 and E('doc[1].mj')=='');E("try{outil(0)}catch(e){}");g.wait_for_timeout(100);E('mdlg.open&&mdlg.close()')
    # exports
    raz();E("""()=>{const l=[];['m_led','m_opampTriangle','m_npn','m_microscope','m_beaker','m_pump','m_functionElectric','m_ecDFF','m_michelson','m_laser'].filter(k=>T[k]).forEach((k,i)=>l.push(mk(k,T[k].seg?{x:i*150,y:0,x2:i*150+90,y2:0,lab:'A_1'}:{x:i*150,y:0,lab:'A_1',r:i*20})));let x=0;for(const n of['Diffraction par une fente','Machine d’Atwood','Lentille convergente : trois rayons principaux','Prisme proche du minimum de déviation']){const q=modele(BQ(n))[0],b=bb([q]);q.x=x-b[0];q.y=200-b[1];x+=b[2]-b[0]+60;l.push(q)}l.push(mk('lisse',{x:0,y:-150}));doc=l;commit()}""")
    s=E('getSVG()');ok('SVG bien formé',E("s=>!new DOMParser().parseFromString(s,'image/svg+xml').querySelector('parsererror')",s));ok('licences conservées dans le SVG','CC' in s and '<desc>' in s)
    ok('PNG',E("getPNG().then(b=>b.size)")>20000)
    t=E('getTikz().tex');ok('TikZ : courbes de Bézier',' .. controls ' in t and 'NaN' not in t)
    if shutil.which('pdflatex') and subprocess.run(['kpsewhich','circuitikz.sty'],capture_output=True).stdout:
        r=E("()=>{const r=[];const v=l=>{doc=l;if(!doc.some(o=>o.t=='mont')&&doc.some(o=>T[o.t].elec&&o.t!='borne'))r.push(getCircuitikz().tex)};for(const k in MD)v(MD[k]());for(const b of BANK)v(modele(b));for(const k in CTZ)v([mk(k,{x:0,y:0,x2:80,y2:0,lab:'X',u:'u',i:'i'})]);for(const k in NTZ)v([mk(k,{lab:'T'})]);return r}")
        open(SORTIE+'/c.tex','w').write('\\documentclass{article}\\usepackage[utf8]{inputenc}\\usepackage[T1]{fontenc}\\usepackage{amsmath}\\usepackage[european,cuteinductors,straightvoltages]{circuitikz}\\begin{document}'+'\\par '.join(r)+'\\end{document}');q=subprocess.run(['pdflatex','-interaction=nonstopmode','-halt-on-error','c.tex'],cwd=SORTIE,capture_output=True,text=True,errors='replace');ok(f'CircuiTikZ compilé ({len(r)} circuits)',q.returncode==0,q.stdout[-900:])
    if shutil.which('pdflatex'):
        open(SORTIE+'/t.tex','w').write('\\documentclass{standalone}\\usepackage[utf8]{inputenc}\\usepackage[T1]{fontenc}\\usepackage{textcomp,amsmath,tikz}\\begin{document}'+t+'\\end{document}')
        q=subprocess.run(['pdflatex','-interaction=nonstopmode','-halt-on-error','t.tex'],cwd=SORTIE,capture_output=True,text=True,errors='replace');ok('TikZ compilé',q.returncode==0,q.stdout[-900:])
        if q.returncode==0 and shutil.which('pdftoppm'): subprocess.run(['pdftoppm','-png','-r','60','t.pdf','/tmp/tikz'],cwd=SORTIE)
    # tous les outils
    q=[('Filtre RC passe-bas',range(0,8)),('Redressement simple alternance',[8]),('ALI · inverseur',[9]),('Diviseur de tension',[15]),(None,range(10,15))]
    for n,l in q:
        for i in l:
            E("n=>{doc=n?modele(BQ(n)):[];sel.clear();commit()}",n);E('i=>outil(i)',i);g.wait_for_timeout(150);ok('outil : '+E('i=>OUT[i][0]',i),E('mdlg.open'),E("$('#hint').textContent"));E('mdlg.open&&mdlg.close()')
    E("doc=modele(BQ('Diviseur de tension'));commit();outil(15)");g.locator('#dialogBody details summary').first.click();E("document.querySelector('#dialogBody input[name=v0]').value='12 V'");g.locator('#confirm').click();g.wait_for_timeout(100)
    ok('valeur enregistrée dans le schéma',E("doc.some(o=>o.val=='12 V')"),E('doc.map(o=>o.val)'))
    raz();E('outil(0)');ok('feuille vide : message clair',not E('mdlg.open') and 'circuit' in E("$('#hint').textContent"))
    import time;t0=time.time();g.fill('#q','a');E('fitThumbs()');g.wait_for_timeout(50);ok('recherche large en moins de 4 s',time.time()-t0<4,time.time()-t0);g.fill('#q','')
    g.set_viewport_size(dict(width=390,height=800));g.wait_for_timeout(100);ok('téléphone : pas de débordement',E('document.documentElement.scrollWidth<=390'))
    ok('aucune erreur JavaScript',not err,err[:3]);b.close()
print('\n'+(f'{len(rate)} échec(s) : '+', '.join(rate) if rate else 'Tout est bon.'));sys.exit(bool(rate))
