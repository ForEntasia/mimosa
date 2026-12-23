import {blank,atom,bond,item} from './model.js';
import {pen,frame,inks,textWidth} from './plume.js';
import {mechanisms,mechanismDrawing} from './mecanismes.js';

// Schémas types de prépa, tracés à partir de leurs équations quand il y en a une.
export const prepaSchemas=[];
const {blue,red,green,orange,violet,grey,dark}=inks;
const add=(chapter,level,subject,name,note,words,create)=>prepaSchemas.push({chapter,level,subject,name,note,words,create});
for(const m of mechanisms) add('Mécanismes à flèches courbes',m.level,'chemistry',m.name,m.note,'mécanisme réactionnel flèches '+m.words,()=>mechanismDrawing(m));

/* ---------- Profils énergétiques ---------- */
// Points clés reliés par des demi-cosinus : maxima et minima exacts.
function profile(p,keys,o={}) {
  const points=[];
  for(let k=1;k<keys.length;k++) for(let i=k===1?0:1;i<=24;i++) {
    const [x0,y0]=keys[k-1],[x1,y1]=keys[k],t=i/24;
    points.push([x0+(x1-x0)*t,y0+(y1-y0)*(1-Math.cos(Math.PI*t))/2]);
  }
  p.path([[keys[0][0]-34,keys[0][1]],...points,[keys.at(-1)[0]+34,keys.at(-1)[1]]],{color:o.color??blue,width:2.4,dash:o.dash});
}
const rise=(p,x,y,y2,text,color=red,side=1)=>{p.line([x,y],[x,y2],{arrow:'doubleFilled',color,width:1.4});p.text(x+7*side,(y+y2)/2,text,{color,align:side>0?'start':'end',size:14});};
const energyAxes=(p,w,h)=>{p.axes(0,0,w,h,'','E_{p}');p.text(w+6,17,'coordonnée de réaction',{align:'end',size:13});};
const energy='profil énergétique énergie potentielle état de transition cinétique activation';
add('Cinétique et profils énergétiques','PCSI','chemistry','Profil énergétique · une étape','État de transition, énergie d’activation et énergie de réaction.',energy+' SN2 acte élémentaire',()=>{
  const p=pen();energyAxes(p,400,270);
  profile(p,[[60,-110],[190,-235],[330,-55]]);
  p.line([60,-110],[226,-110],{dash:'dash',color:grey,width:1.1});p.line([190,-235],[290,-235],{dash:'dash',color:grey,width:1.1});p.line([226,-55],[330,-55],{dash:'dash',color:grey,width:1.1});
  rise(p,216,-110,-55,'Δ_{r}E',green,-1);rise(p,150,-110,-235,'E_{a}',red,-1);p.line([140,-235],[190,-235],{dash:'dash',color:grey,width:1.1});
  p.text(190,-252,'état de transition [ET]^{‡}',{size:14});p.text(50,-93,'réactifs',{size:14});p.text(340,-38,'produits',{size:14});return p.done();
});
add('Cinétique et profils énergétiques','PCSI','chemistry','Profil énergétique · intermédiaire réactionnel','Deux états de transition ; la première étape est cinétiquement déterminante (SN1).',energy+' SN1 carbocation Hammond étape cinétiquement déterminante',()=>{
  const p=pen();energyAxes(p,440,280);
  profile(p,[[55,-90],[150,-250],[215,-175],[280,-215],[390,-45]]);
  p.line([55,-90],[176,-90],{dash:'dash',color:grey,width:1.1});p.line([150,-250],[106,-250],{dash:'dash',color:grey,width:1.1});
  rise(p,112,-90,-250,'E_{a,1}',red,-1);p.line([215,-175],[318,-175],{dash:'dash',color:grey,width:1.1});p.line([280,-215],[318,-215],{dash:'dash',color:grey,width:1.1});
  rise(p,310,-175,-215,'E_{a,2}',red);
  p.text(150,-267,'[ET1]^{‡}',{size:14});p.text(284,-232,'[ET2]^{‡}',{size:14});p.text(215,-157,'intermédiaire',{size:14,color:violet});p.text(215,-140,'réactionnel',{size:14,color:violet});
  p.text(50,-73,'réactifs',{size:14});p.text(398,-28,'produits',{size:14});return p.done();
});
add('Cinétique et profils énergétiques','PCSI','chemistry','Profil énergétique · effet d’un catalyseur','Le catalyseur ouvre un autre chemin ; réactifs, produits et énergie de réaction ne changent pas.',energy+' catalyse catalyseur',()=>{
  const p=pen();energyAxes(p,440,290);
  profile(p,[[60,-100],[210,-265],[370,-50]]);
  profile(p,[[60,-100],[130,-175],[175,-140],[230,-185],[285,-105],[320,-120],[370,-50]],{color:green,dash:'dash'});
  rise(p,34,-100,-265,'E_{a}',red);p.line([34,-265],[210,-265],{dash:'dash',color:grey,width:1.1});
  p.text(268,-265,'sans catalyseur',{color:blue,size:14,align:'start'});p.text(275,-172,'avec catalyseur',{color:green,size:14,align:'start'});
  p.text(62,-82,'réactifs',{size:14});p.text(382,-33,'produits',{size:14});return p.done();
});
add('Cinétique et profils énergétiques','PC · PC*','chemistry','Contrôle cinétique ou thermodynamique','Le produit cinétique se forme le plus vite, l’autre est le plus stable.',energy+' réactions compétitives produit cinétique thermodynamique endo exo',()=>{
  const p=pen();energyAxes(p,480,290);
  profile(p,[[240,-120],[150,-200],[60,-90]],{color:orange});profile(p,[[240,-120],[330,-255],[430,-40]]);
  p.text(240,-100,'réactifs',{size:14});p.text(58,-72,'produit cinétique',{size:14,align:'start',color:orange});p.text(400,-22,'produit thermodynamique',{size:14,align:'middle',color:blue});
  p.line([150,-200],[202,-200],{dash:'dash',color:grey,width:1.1});p.line([278,-255],[330,-255],{dash:'dash',color:grey,width:1.1});
  p.line([206,-120],[206,-200],{arrow:'doubleFilled',color:orange,width:1.4});p.text(200,-218,'E_{a,c}',{color:orange,size:14});
  p.line([274,-120],[274,-255],{arrow:'doubleFilled',color:blue,width:1.4});p.text(262,-270,'E_{a,t} > E_{a,c}',{color:blue,size:14});return p.done();
});

/* ---------- Conformations et représentations ---------- */
function newman(p,x,y,front,back,turn=180,o={}) {
  const r=o.r??34,ray=(a,from,to)=>[[x+from*Math.sin(a),y-from*Math.cos(a)],[x+to*Math.sin(a),y-to*Math.cos(a)]];
  const label=(a,text,color)=>{const w=textWidth(text,15)/2;p.text(x+(r+21+w*Math.abs(Math.sin(a)))*Math.sin(a),y-(r+22)*Math.cos(a),text,{color});};
  const near=turn%120<30;
  back.forEach((text,i)=>{const a=(turn+120*i)*Math.PI/180;p.line(...ray(a,r,r+12),{color:blue,width:2});label(a+(near?.36:0),text,blue);});
  p.disc(x,y,r,{fill:'#ffffff',color:dark,width:2});
  front.forEach((text,i)=>{const a=120*i*Math.PI/180;p.line(...ray(a,0,r+(o.eclipsed?12:12)),{color:dark,width:2});label(a,text,dark);});
  p.disc(x,y,2.5,{fill:dark,color:dark});
}
const conf='conformation Newman conformère dièdre rotation';
const H3=['H','H','H'],Me=['CH₃','H','H'];
add('Conformations et stéréochimie','PCSI','chemistry','Newman · éthane décalée et éclipsée','Le carbone avant est le point, le carbone arrière le cercle.',conf+' éthane décalée éclipsée',()=>{
  const p=pen();newman(p,0,0,H3,H3,180);newman(p,210,0,H3,H3,18,{});p.text(0,92,'décalée');p.text(210,92,'éclipsée');return p.done();
});
add('Conformations et stéréochimie','PCSI','chemistry','Newman · conformations du butane','Anti, gauche et éclipsées, autour de la liaison C2–C3.',conf+' butane anti gauche éclipsée',()=>{
  const p=pen();[[180,'anti'],[60,'gauche'],[120+16,'éclipsée'],[16,'éclipsée CH₃/CH₃']].forEach(([turn,name],i)=>{newman(p,i*190,0,Me,Me,turn);p.text(i*190,92,name);p.text(i*190,112,'α = '+[180,60,120,0][i]+'°',{size:13,color:grey});});return p.done();
});
add('Conformations et stéréochimie','PCSI','chemistry','Énergie des conformations du butane','Minima : anti (0) et gauche (≈ 3,8 kJ·mol⁻¹). Maximum : éclipsée CH₃/CH₃ (≈ 19).',conf+' butane énergie potentielle',()=>{
  const p=pen(),at=frame(p,{w:420,h:220,from:[-180,0],to:[180,22],xticks:[-180,-120,-60,0,60,120,180],yticks:[0,5,10,15,20],labels:['α (°)','E_{p} (kJ·mol⁻¹)']});
  const keys=[[-180,0],[-120,14.5],[-60,3.8],[0,19],[60,3.8],[120,14.5],[180,0]],points=[];
  for(let k=1;k<keys.length;k++) for(let i=k===1?0:1;i<=20;i++) points.push(at(keys[k-1][0]+60*i/20,keys[k-1][1]+(keys[k][1]-keys[k-1][1])*(1-Math.cos(Math.PI*i/20))/2));
  p.path(points,{color:blue,width:2.4});
  for(const [u,v,text] of [[-150,2.2,'anti'],[150,2.2,'anti'],[-60,1.7,'gauche'],[60,1.7,'gauche'],[0,21,'éclipsée CH₃/CH₃']]) p.text(...at(u,v),text,{size:13,color:violet});return p.done();
});
function cram(cx,cy,labels,mirror=1) {
  const d=blank(''),c=atom(cx,cy);d.atoms.push(c);
  const spots=[[0,-44,''],[-42*mirror,14,''],[16*mirror,42,'up'],[44*mirror,10,'down']];
  labels.forEach((text,i)=>{const [x,y,mark]=spots[i],known=/^(H|F|Cl|Br|I|O|N)$/.test(text);const a=atom(cx+x,cy+y,known?text:'C',{h:text==='H'?0:null,...(known?{}:{displayLabel:text})});d.atoms.push(a);d.bonds.push(bond(c,a,1,mark));});
  return d;
}
const relief='Cram représentation perspective tétraèdre stéréochimie carbone asymétrique chiralité';
add('Conformations et stéréochimie','PCSI','chemistry','Cram · carbone tétraédrique','Deux liaisons dans le plan, une en avant, une en arrière.',relief,()=>cram(0,0,['a','b','c','d']));
add('Conformations et stéréochimie','PCSI','chemistry','Cram · deux énantiomères','Images l’une de l’autre dans un miroir, non superposables.',relief+' énantiomère miroir',()=>{
  const p=pen('Énantiomères'),left=cram(0,0,['H','F','Cl','Br']),right=cram(230,0,['H','F','Cl','Br'],-1);
  p.doc.atoms.push(...left.atoms,...right.atoms);p.doc.bonds.push(...left.bonds,...right.bonds);
  p.line([115,-80],[115,80],{dash:'dash',color:grey});p.text(115,96,'miroir',{color:grey,size:14});return p.done();
});
add('Conformations et stéréochimie','PCSI','chemistry','Cram · deux carbones, conformation décalée','Perspective d’une chaîne en zigzag : substituants en avant et en arrière.',relief+' zigzag butane anti',()=>{
  const d=blank('Cram'),c=[atom(0,0),atom(48,-26)],label=(x,y,text)=>atom(x,y,'C',{displayLabel:text});
  const out=[[label(-42,-24,'a'),0,''],[label(-14,44,'b'),0,'up'],[label(22,44,'c'),0,'down'],[label(90,-2,'d'),1,''],[label(62,-70,'e'),1,'up'],[label(28,-70,'f'),1,'down']];
  d.atoms.push(...c,...out.map(o=>o[0]));d.bonds.push(bond(c[0],c[1]),...out.map(([a,i,mark])=>bond(c[i],a,1,mark)));return d;
});
// Chaise calculée dans l’espace puis projetée : axiales verticales, équatoriales parallèles aux liaisons du cycle.
function chair(flip=false,groups=null,o={}) {
  const d=blank('Chaise'),k=46,s=flip?-1:1,ring=[];
  const view=([x,y,z])=>{const a=.2,u=x*Math.cos(a)-y*Math.sin(a),v=x*Math.sin(a)+y*Math.cos(a);return [u*k*1.05,-(z*1.1+v*.25)*k];};
  const place=(q,el,extra)=>{const [x,y]=view(q),a=atom(x,y,el,extra);d.atoms.push(a);return a;};
  const spot=i=>{const t=i*Math.PI/3+Math.PI/6*0,z=(o.boat?[.62,0,0,.62,0,0][i]-.3:.25*(i%2?-s:s))*1;return [1.45*Math.cos(t),1.45*Math.sin(t),z];};
  for(let i=0;i<6;i++) ring.push(place(spot(i),'C'));
  for(let i=0;i<6;i++) d.bonds.push(bond(ring[i],ring[(i+1)%6]));
  if(groups) for(let i=0;i<6;i++) {
    const q=spot(i),sign=i%2?-s:s,t=i*Math.PI/3;
    const ends={axial:[q[0],q[1],q[2]+sign*.95],equatorial:[q[0]+.93*Math.cos(t),q[1]+.93*Math.sin(t),q[2]-sign*.33]};
    for(const kind of ['axial','equatorial']) {
      const text=groups(i,kind);if(!text) continue;
      const a=place(ends[kind],text==='H'?'H':'C',text==='H'?{h:0}:{displayLabel:text}),b=bond(ring[i],a);
      const color=text==='H'||o.all?(kind==='axial'?red:blue):null;if(color) {b.color=color;a.color=color;}
      d.bonds.push(b);
    }
  }
  return d;
}
const seat='chaise cyclohexane conformation axial équatorial';
add('Conformations et stéréochimie','PCSI','chemistry','Chaise du cyclohexane','Cycle nu, prêt à recevoir des substituants.',seat,()=>chair());
add('Conformations et stéréochimie','PCSI','chemistry','Chaise · liaisons axiales et équatoriales','Axiales en rouge, équatoriales en bleu.',seat,()=>{
  const p=pen('Chaise');p.doc.atoms.push();const d=chair(false,()=>'H');p.doc.atoms=d.atoms;p.doc.bonds=d.bonds;
  p.text(-60,120,'axiales',{color:red});p.text(50,120,'équatoriales',{color:blue});return p.done();
});
add('Conformations et stéréochimie','PCSI','chemistry','Méthylcyclohexane · équilibre des deux chaises','Le méthyle équatorial évite les interactions 1,3-diaxiales : forme majoritaire.',seat+' inversion de cycle interactions 1,3-diaxiales',()=>{
  const p=pen('Méthylcyclohexane'),a=chair(false,(i,kind)=>i===0?(kind==='axial'?'CH₃':'H'):[2,4].includes(i)&&kind==='axial'?'H':null),b=chair(true,(i,kind)=>i===0?(kind==='axial'?'H':'CH₃'):null);
  for(const q of b.atoms) q.x+=330;
  p.doc.atoms=[...a.atoms,...b.atoms];p.doc.bonds=[...a.bonds,...b.bonds];
  p.doc.items.push(item('arrow',138,0,{style:'equilibrium',x2:198,y2:0}));
  p.text(0,118,'CH₃ axial');p.text(330,118,'CH₃ équatorial (≈ 95 %)');return p.done();
});
add('Conformations et stéréochimie','PCSI','chemistry','Cyclohexane en bateau','Conformation peu stable, passage entre les deux chaises.',seat+' bateau',()=>chair(false,null,{boat:true}));

/* ---------- Orbitales moléculaires ---------- */
const om='orbitale moléculaire diagramme OM énergie liante antiliante LCAO CLOA';
function level(p,x,y,electrons,label,o={}) {
  const w=o.w??44,n=o.boxes??1,gap=10,total=n*w+(n-1)*gap;
  for(let k=0;k<n;k++) {
    const a=x-total/2+k*(w+gap);p.line([a,y],[a+w,y],{width:2.4,color:o.color??dark});
    // Hund : une flèche par case, puis les doublets.
    const here=Math.min(2,Math.ceil((electrons-k)/n)),up=electrons>k,down=electrons>n+k;
    if(up) p.line([a+w/2-(here>1&&down?6:0),y+11],[a+w/2-(here>1&&down?6:0),y-11],{arrow:true,color:red,width:1.4});
    if(down) p.line([a+w/2+6,y-11],[a+w/2+6,y+11],{arrow:true,color:red,width:1.4});
  }
  if(label) p.text(o.side==='left'?x-total/2-8:x+total/2+8,y,label,{align:o.side==='left'?'end':'start',size:14});
  return {left:[x-total/2,y],right:[x+total/2,y]};
}
const tie=(p,a,b)=>p.line(a,b,{dash:'dash',width:1,color:grey});
function moDiagram({name,left,right,middle,ties,title,h=300,foot,low=58}) {
  const p=pen(name),L=left.map(v=>level(p,0,v[0],v[1],v[2],{boxes:v[3]??1,side:'left',w:v[3]>1?26:44})),R=right.map(v=>level(p,400,v[0],v[1],v[2],{boxes:v[3]??1,w:v[3]>1?26:44}));
  const M=middle.map(v=>level(p,200,v[0],v[1],v[2],{boxes:v[3]??1,w:v[3]>1?36:44}));
  for(const [l,m] of ties.left) tie(p,L[l].right,M[m].left);
  for(const [r,m] of ties.right) tie(p,M[m].right,R[r].left);
  p.arrow([-120,30],[-120,-h],{width:1.8});p.text(-120,-h-15,'E',{italic:true});
  title.forEach((t,i)=>p.text([0,200,400][i],low,t,{bold:true}));
  if(foot) p.text(200,low+24,foot,{size:14,color:violet});return p.done();
}
add('Orbitales moléculaires','PC · PC*','chemistry','Diagramme d’orbitales de H₂','Indice de liaison 1.',om+' dihydrogène H2',()=>moDiagram({name:'H₂',left:[[-110,1,'1s']],right:[[-110,1,'1s']],middle:[[-30,2,'σ'],[-200,0,'σ*']],ties:{left:[[0,0],[0,1]],right:[[0,0],[0,1]]},title:['H','H₂','H'],h:230,foot:'indice de liaison = (2 − 0)/2 = 1'}));
add('Orbitales moléculaires','PC · PC*','chemistry','Diagramme d’orbitales de He₂','Indice de liaison nul : la molécule n’existe pas.',om+' dihélium He2',()=>moDiagram({name:'He₂',left:[[-110,2,'1s']],right:[[-110,2,'1s']],middle:[[-30,2,'σ'],[-200,2,'σ*']],ties:{left:[[0,0],[0,1]],right:[[0,0],[0,1]]},title:['He','He₂','He'],h:230,foot:'indice de liaison = (2 − 2)/2 = 0'}));
const both=n=>Array.from({length:n},(_,i)=>i);
add('Orbitales moléculaires','PC · PC*','chemistry','Diagramme d’orbitales de O₂','Deux électrons célibataires dans π* : paramagnétique, indice de liaison 2.',om+' dioxygène O2 paramagnétique',()=>moDiagram({name:'O₂',left:[[-20,2,'2s'],[-230,4,'2p',3]],right:[[-20,2,'2s'],[-230,4,'2p',3]],
  middle:[[25,2,'σ_{s}'],[-65,2,'σ_{s}*'],[-135,2,'σ_{z}'],[-180,4,'π_{x}, π_{y}',2],[-280,2,'π_{x}*, π_{y}*',2],[-340,0,'σ_{z}*']],ties:{left:[[0,0],[0,1],...both(4).map(i=>[1,i+2])],right:[[0,0],[0,1],...both(4).map(i=>[1,i+2])]},title:['O','O₂','O'],h:375,foot:'indice de liaison = (8 − 4)/2 = 2'}));
add('Orbitales moléculaires','PC · PC*','chemistry','Diagramme d’orbitales de N₂','Mélange s–p : σ passe au-dessus de π. Indice de liaison 3.',om+' diazote N2 corrélé interaction s-p',()=>moDiagram({name:'N₂',left:[[-20,2,'2s'],[-210,3,'2p',3]],right:[[-20,2,'2s'],[-210,3,'2p',3]],
  middle:[[25,2,'2σ'],[-70,2,'2σ*'],[-140,4,'1π',2],[-185,2,'3σ'],[-275,0,'1π*',2],[-335,0,'3σ*']],ties:{left:[[0,0],[0,1],...both(4).map(i=>[1,i+2])],right:[[0,0],[0,1],...both(4).map(i=>[1,i+2])]},title:['N','N₂','N'],h:370,foot:'indice de liaison = (8 − 2)/2 = 3'}));
add('Orbitales moléculaires','PC · PC*','chemistry','Diagramme d’orbitales de CO','HO 5σ développée sur le carbone : CO se lie aux métaux par le carbone. BV 2π*.',om+' monoxyde de carbone hétéronucléaire ligand',()=>moDiagram({name:'CO',left:[[-60,2,'2s'],[-250,2,'2p',3]],right:[[15,2,'2s'],[-195,4,'2p',3]],
  middle:[[50,2,'3σ'],[-65,2,'4σ'],[-150,4,'1π',2],[-212,2,'5σ (HO)'],[-305,0,'2π* (BV)',2],[-365,0,'6σ*']],ties:{left:[[0,0],[0,1],[0,3],...[2,3,4,5].map(i=>[1,i])],right:[[0,0],[0,1],...[2,3,4,5].map(i=>[1,i])]},title:['C','CO','O'],h:400,low:84}));
// Orbitales p vues de profil : la taille du lobe suit le coefficient.
function lobes(p,x,y,c,o={}) {
  const r=4+17*Math.abs(c),w=r*.62,paint=[c>0?'#e79a92':'#ffffff',c>0?'#ffffff':'#e79a92'];
  if(Math.abs(c)<.05) {p.disc(x,y,2,{fill:dark,color:dark});return;}
  p.disc(x,y-r,w,{ry:r,fill:paint[0],color:dark,width:1.1});p.disc(x,y+r,w,{ry:r,fill:paint[1],color:dark,width:1.1});
}
function piSystem(p,x,y,c,step=34) {
  p.line([x-(c.length-1)*step/2,y],[x+(c.length-1)*step/2,y],{width:1.2,color:grey});
  c.forEach((v,i)=>lobes(p,x+(i-(c.length-1)/2)*step,y,v));
}
const chain=(n,k)=>Array.from({length:n},(_,i)=>Math.sqrt(2/(n+1))*Math.sin((i+1)*k*Math.PI/(n+1)));
function piLevels(name,n,labels,step=88) {
  const p=pen(name);
  for(let k=1;k<=n;k++) {
    const y=-(k-1)*step;level(p,0,y,k<=n/2?2:0,'',{});piSystem(p,130,y,chain(n,k));
    p.text(230,y,labels[k-1],{align:'start',size:14});
  }
  p.arrow([-52,40],[-52,-(n-1)*step-45],{width:1.8});p.text(-52,-(n-1)*step-60,'E',{italic:true});return p.done();
}
add('Orbitales moléculaires','PC · PC*','chemistry','Orbitales π de l’éthène','HO liante, BV antiliante.',om+' éthylène Hückel HO BV pi',()=>piLevels('Éthène',2,['π (HO)','π* (BV)'],100));
add('Orbitales moléculaires','PC · PC*','chemistry','Orbitales π du butadiène','Tailles des lobes proportionnelles aux coefficients de Hückel.',om+' butadiène Hückel HO BV pi conjugaison',()=>piLevels('Butadiène',4,['Ψ₁','Ψ₂ (HO)','Ψ₃ (BV)','Ψ₄']));
add('Orbitales moléculaires','PC · PC*','chemistry','Diels-Alder · interactions HO et BV','Demande normale : HO du diène et BV du diénophile, de même symétrie, donnent deux recouvrements liants.',om+' frontalières frontières HOMO LUMO diène diénophile cycloaddition',()=>{
  const p=pen('Orbitales frontalières'),d=chain(4,2),b=chain(4,3),e=chain(2,1),f=chain(2,2);
  level(p,0,0,2,'HO',{side:'left'});level(p,0,-140,0,'BV',{side:'left'});level(p,300,40,2,'HO');level(p,300,-100,0,'BV');
  piSystem(p,-120,0,d);piSystem(p,-120,-140,b);piSystem(p,410,40,e);piSystem(p,410,-100,f);
  p.line([26,-2],[274,-98],{arrow:'doubleFilled',color:red,width:2});p.line([26,-138],[274,38],{arrow:'doubleFilled',color:grey,width:1.2,dash:'dash'});
  p.text(150,104,'interaction principale (en rouge) : écart d’énergie le plus faible',{color:red,size:14});
  p.text(-60,86,'diène',{bold:true});p.text(360,86,'diénophile',{bold:true});p.arrow([-215,50],[-215,-190],{width:1.8});p.text(-215,-205,'E',{italic:true});return p.done();
});
add('Orbitales moléculaires','PC · PC*','chemistry','Recouvrement axial et latéral','Recouvrements σ et π, liants et antiliants.',om+' recouvrement sigma pi axial latéral',()=>{
  const p=pen('Recouvrements'),pz=(x,y,s)=>{p.disc(x-15,y,15,{ry:9,fill:s>0?'#ffffff':'#e79a92'});p.disc(x+15,y,15,{ry:9,fill:s>0?'#e79a92':'#ffffff'});};
  p.disc(-14,0,17,{fill:'#e79a92'});p.disc(14,0,17,{fill:'#e79a92'});p.text(0,38,'σ liant (s, s)',{size:14});
  p.disc(136,0,17,{fill:'#e79a92'});p.disc(174,0,17,{fill:'#ffffff'});p.text(155,38,'σ* (s, s)',{size:14});
  pz(290,0,1);pz(338,0,-1);p.text(314,38,'σ liant (p, p)',{size:14});
  lobes(p,470,0,.75);lobes(p,500,0,.75);p.text(485,52,'π liant (p, p)',{size:14});lobes(p,620,0,.75);lobes(p,654,0,-.75);p.text(637,52,'π* (p, p)',{size:14});return p.done();
});
add('Orbitales moléculaires','PC · PC*','chemistry','Champ octaédrique · levée de dégénérescence des orbitales d','Champ faible : spin haut. Champ fort : spin bas. Exemple d⁶.',om+' complexe octaèdre champ cristallin t2g eg delta spin haut bas métal de transition',()=>{
  const p=pen('Champ octaédrique');
  const split=(x,gap,e,t,name)=>{const w=26;level(p,x,-70-gap*.6,e,'e_{g}',{boxes:2,w});level(p,x,-70+gap*.4,t,'t_{2g}',{boxes:3,w});p.line([x-68,-70-gap*.6],[x-68,-70+gap*.4],{arrow:'doubleFilled',width:1.3,color:violet});p.text(x-74,-70,'Δ_{o}',{align:'end',color:violet,size:14});p.text(x,64,name,{size:14});};
  level(p,0,-70,6,'',{boxes:5,w:22});p.text(0,64,'ion libre d⁶',{size:14});split(230,60,2,4,'champ faible · spin haut');split(480,150,0,6,'champ fort · spin bas');
  p.arrow([-110,40],[-110,-190],{width:1.8});p.text(-110,-205,'E',{italic:true});return p.done();
});

/* ---------- Cristaux ---------- */
function crystal(name,atoms,{edges=true,links=[],hex=false,scale=150,labels=[],shades=[]}={}) {
  const p=pen(name),view=([x,y,z])=>[(x+y*.42)*scale,-(z+y*.26)*scale];
  if(edges) for(const a of [0,1]) for(const b of [0,1]) for(const axis of [0,1,2]) {
    const s=[a,b],from=[0,1,2].map(k=>k===axis?0:s[k<axis?k:k-1]),to=from.map((v,k)=>k===axis?1:v);
    const hidden=from[1]===1&&from[2]===0&&axis!==1&&axis===0||axis===1&&from[0]===0&&from[2]===0||axis===2&&from[0]===0&&from[1]===1;
    p.line(view(from),view(to),{width:hidden?1:1.6,color:hidden?grey:dark,dash:hidden?'dash':undefined});
  }
  for(const face of shades) p.path(face.map(view),{closed:true,fill:'#dfeaf4',width:.6,color:grey});
  for(const [a,b,o={}] of links) p.line(view(a),view(b),{width:1.4,color:grey,...o});
  // Les atomes du fond d’abord.
  for(const [q,r,fill,dash] of [...atoms].sort((a,b)=>b[0][1]-a[0][1]||a[0][2]-b[0][2])) p.disc(...view(q),r,{fill,color:dark,width:1.2,dash});
  labels.forEach(([text,color,r],i)=>{p.disc(scale*1.75,-scale*.9+i*30,r,{fill:color,color:dark});p.text(scale*1.75+r+10,-scale*.9+i*30,text,{align:'start',size:14});});
  return p.done();
}
const corners=[0,1].flatMap(x=>[0,1].flatMap(y=>[0,1].map(z=>[x,y,z]))),centres=[[.5,.5,0],[.5,.5,1],[.5,0,.5],[.5,1,.5],[0,.5,.5],[1,.5,.5]];
const edgeMiddles=[0,1].flatMap(a=>[0,1].flatMap(b=>[[.5,a,b],[a,.5,b],[a,b,.5]])),tetra=[.25,.75].flatMap(x=>[.25,.75].flatMap(y=>[.25,.75].map(z=>[x,y,z])));
const steel='#8fb3d9',warm='#e8a09a',gold='#f0cf7a';
const solid='cristal maille structure cristalline réseau solide cristallographie compacité coordinence';
const spots=(list,r,fill)=>list.map(q=>[q,r,fill]);
add('Cristaux','PCSI','chemistry','Maille cubique simple','1 atome par maille, coordinence 6, compacité 0,52.',solid+' cubique primitif',()=>crystal('Cubique simple',spots(corners,13,steel)));
add('Cristaux','PCSI','chemistry','Maille cubique centrée','2 atomes par maille, coordinence 8, compacité 0,68 : a√3 = 4r.',solid+' cc cubic body fer alpha sodium',()=>crystal('Cubique centré',[...spots(corners,13,steel),[[.5,.5,.5],13,warm]],{links:corners.map(q=>[q,[.5,.5,.5],{dash:'dash',width:1}])}));
add('Cristaux','PCSI','chemistry','Maille cubique à faces centrées','4 atomes par maille, coordinence 12, compacité 0,74 : a√2 = 4r.',solid+' cfc compact cuivre aluminium ABC',()=>crystal('Cubique à faces centrées',[...spots(corners,13,steel),...spots(centres,13,warm)],{links:centres.flatMap(q=>corners.filter(c=>Math.hypot(...c.map((v,i)=>v-q[i]))<.72).map(c=>[c,q,{width:.7,dash:'dot'}]))}));
add('Cristaux','PCSI','chemistry','CFC · sites octaédriques','4 sites par maille : le centre et les milieux des arêtes. r_{o} = 0,414 r.'.replace('_{o}','ₒ'),solid+' interstitiel octaèdre',()=>crystal('Sites octaédriques',[...spots(corners,10,steel),...spots(centres,10,steel),...spots([[.5,.5,.5],...edgeMiddles],6,gold)],{links:centres.map(q=>[q,[.5,.5,.5],{color:'#b85a00',width:1.2}]),labels:[['atome',steel,10],['site octaédrique',gold,6]]}));
add('Cristaux','PCSI','chemistry','CFC · sites tétraédriques','8 sites par maille : les centres des huit petits cubes. rₜ = 0,225 r.',solid+' interstitiel tétraèdre',()=>crystal('Sites tétraédriques',[...spots(corners,10,steel),...spots(centres,10,steel),...spots(tetra,5,gold)],{links:[[0,0,0],[.5,.5,0],[.5,0,.5],[0,.5,.5]].map(q=>[q,[.25,.25,.25],{color:'#b85a00',width:1.4}]),labels:[['atome',steel,10],['site tétraédrique',gold,5]]}));
add('Cristaux','PCSI','chemistry','Structure NaCl','Cl⁻ en cubique à faces centrées, Na⁺ dans tous les sites octaédriques. Coordinence 6–6.',solid+' chlorure de sodium ionique halite',()=>crystal('NaCl',[...spots([...corners,...centres],14,'#a9d3a0'),...spots([[.5,.5,.5],...edgeMiddles],8,gold)],{links:edgeMiddles.length?[[[.5,0,0],[.5,1,0]],[[0,.5,0],[1,.5,0]],[[.5,0,1],[.5,1,1]],[[0,.5,1],[1,.5,1]],[[.5,0,0],[.5,0,1]],[[0,0,.5],[1,0,.5]],[[1,.5,0],[1,.5,1]],[[1,0,.5],[1,1,.5]],[[0,.5,.5],[1,.5,.5]],[[.5,0,.5],[.5,1,.5]],[[.5,.5,0],[.5,.5,1]]].map(([a,b])=>[a,b,{width:.8}]):[],labels:[['Cl⁻','#a9d3a0',14],['Na⁺',gold,8]]}));
add('Cristaux','PCSI','chemistry','Structure CsCl','Cl⁻ aux sommets, Cs⁺ au centre. Coordinence 8–8.',solid+' chlorure de césium ionique',()=>crystal('CsCl',[...spots(corners,13,'#a9d3a0'),[[.5,.5,.5],12,violet]],{links:corners.map(q=>[q,[.5,.5,.5],{dash:'dash',width:1}]),labels:[['Cl⁻','#a9d3a0',13],['Cs⁺',violet,12]]}));
const half=[[.25,.25,.25],[.75,.75,.25],[.75,.25,.75],[.25,.75,.75]],tetraLinks=half.flatMap(q=>[...corners,...centres].filter(c=>Math.hypot(...c.map((v,i)=>v-q[i]))<.45).map(c=>[c,q,{width:2}]));
add('Cristaux','PCSI','chemistry','Structure du diamant','Carbone en cubique à faces centrées et dans un site tétraédrique sur deux. 8 atomes par maille, compacité 0,34.',solid+' carbone covalent silicium',()=>crystal('Diamant',[...spots([...corners,...centres],9,'#9aa3a0'),...spots(half,9,'#5f6b67')],{links:tetraLinks}));
add('Cristaux','PCSI','chemistry','Structure ZnS blende','S²⁻ en cubique à faces centrées, Zn²⁺ dans un site tétraédrique sur deux. Coordinence 4–4.',solid+' sulfure de zinc ionocovalent',()=>crystal('Blende',[...spots([...corners,...centres],12,gold),...spots(half,7,steel)],{links:tetraLinks,labels:[['S²⁻',gold,12],['Zn²⁺',steel,7]]}));
add('Cristaux','PCSI','chemistry','Structure de la fluorine CaF₂','Ca²⁺ en cubique à faces centrées, F⁻ dans tous les sites tétraédriques. Coordinence 8–4.',solid+' fluorure de calcium ionique',()=>crystal('Fluorine',[...spots([...corners,...centres],9,steel),...spots(tetra,9,'#a9d3a0')],{links:tetra.flatMap(q=>[...corners,...centres].filter(c=>Math.hypot(...c.map((v,i)=>v-q[i]))<.45).map(c=>[c,q,{width:.8}])),labels:[['Ca²⁺',steel,9],['F⁻','#a9d3a0',9]]}));
add('Cristaux','PCSI','chemistry','Maille hexagonale compacte','6 atomes dans le prisme, coordinence 12, compacité 0,74 : c/a = 1,633. Empilement ABA.',solid+' hc magnésium zinc hexagonal',()=>{
  const p=pen('Hexagonal compact'),view=([x,y,z])=>[(x+y*.3)*92,-(z*1.02+y*.32)*92],ring=Array.from({length:6},(_,i)=>[Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3)]),top=1.633;
  for(const z of [0,top]) ring.forEach((q,i)=>{const r=ring[(i+1)%6],back=z===0&&(q[1]>.1||r[1]>.1);p.line(view([...q,z]),view([...r,z]),{width:back?1:1.6,color:back?grey:dark,dash:back?'dash':undefined});});
  ring.forEach(q=>{const back=q[1]>.1&&Math.abs(q[0])<.9;p.line(view([...q,0]),view([...q,top]),{width:back?1:1.6,color:back?grey:dark,dash:back?'dash':undefined});});
  const mid=[30,150,270].map(t=>[Math.cos(t*Math.PI/180)/Math.sqrt(3),Math.sin(t*Math.PI/180)/Math.sqrt(3),top/2]);
  mid.forEach((q,i)=>p.line(view(q),view(mid[(i+1)%3]),{width:1,color:'#b3261e',dash:'dash'}));
  const all=[...[0,top].flatMap(z=>[...ring.map(q=>[...q,z]),[0,0,z]]).map(q=>[q,12,steel]),...mid.map(q=>[q,12,warm])].sort((a,b)=>b[0][1]-a[0][1]);
  for(const [q,r,fill] of all) p.disc(...view(q),r,{fill,color:dark});
  p.text(160,-top*94-14,'plan A',{align:'start',size:14});p.text(160,-top*47-12,'plan B',{align:'start',size:14,color:red});p.text(160,-8,'plan A',{align:'start',size:14});return p.done();
});

/* ---------- Diagrammes binaires ---------- */
const binary='diagramme binaire mélange température composition isobare théorème de l’horizontale moments chimiques';
const R=8.314;
const vapour=(L,Tb)=>T=>Math.exp(-L/R*(1/T-1/Tb));
// Équilibre liquide–vapeur sous 1 bar. A mesure l’écart à l’idéalité, ln γ₁ = A(1−x)².
export function bubble(x,{first,second,A=0}) {
  const p1=vapour(...first),p2=vapour(...second);let low=250,high=500;
  const g1=Math.exp(A*(1-x)**2),g2=Math.exp(A*x*x);
  for(let i=0;i<60;i++) {const T=(low+high)/2;if(x*g1*p1(T)+(1-x)*g2*p2(T)>1) high=T;else low=T;}
  const T=(low+high)/2;return {T,y:x*g1*p1(T)};
}
function liquidVapour(name,mix,names,{from,to,step=10,notes=[]}) {
  const p=pen(name),at=frame(p,{w:360,h:280,from:[0,from],to:[1,to],xticks:[0,.2,.4,.6,.8,1],yticks:Array.from({length:Math.floor((to-from)/step)+1},(_,i)=>Math.ceil(from/step)*step+i*step).filter(v=>v<=to),labels:['x, y ('+names[0]+')','T (°C)']});
  p.line(at(1,from),at(1,to),{width:1.8});
  const xs=Array.from({length:101},(_,i)=>i/100),data=xs.map(x=>({x,...bubble(x,mix)}));
  p.path(data.map(q=>at(q.y,q.T-273.15)),{color:red,width:2.4});p.path(data.map(q=>at(q.x,q.T-273.15)),{color:blue,width:2.4});
  for(const [x,T,text,color,o] of notes) p.text(...at(x,T),text,{color,size:14,...o});
  return {p,at,data};
}
const benzene=[30800,353.25],toluene=[33200,383.8];
add('Diagrammes binaires','PC · PC*','chemistry','Binaire liquide-vapeur · fuseau simple','Mélange idéal benzène–toluène : courbe d’ébullition en bleu, de rosée en rouge.',binary+' distillation ébullition rosée idéal Raoult',()=>{
  const {p,at,data}=liquidVapour('Fuseau',{first:benzene,second:toluene},['benzène'],{from:75,to:115,notes:[[.75,108,'vapeur'],[.24,84,'liquide'],[.62,100,'rosée',red,{align:'start'}],[.23,93.5,'ébullition',blue]]});
  const q=data[40],T=q.T-273.15;p.line(at(q.x,T),at(q.y,T),{color:green,width:1.6});for(const x of [q.x,q.y]) {p.line(at(x,T),at(x,75),{dash:'dash',width:1,color:green});p.disc(...at(x,T),3,{fill:green,color:green});}
  p.text(...at(q.x,76.8),' x',{italic:true,size:14,color:green,align:'end'});p.text(at(q.y,0)[0]+9,at(0,76.8)[1],'y',{italic:true,size:14,color:green});return p.done();
});
function azeotrope(data) {let best=data[1];for(const q of data.slice(1,-1)) if(Math.abs(q.y-q.x)<Math.abs(best.y-best.x)) best=q;return best;}
const azeo=(name,A,range,notes)=>()=>{const {p,at,data}=liquidVapour(name,{first:[36000,351.4],second:[38000,366],A},['1'],{...range,step:5,notes}),q=azeotrope(data);p.line(at(q.x,q.T-273.15),at(q.x,range.from),{dash:'dash',width:1,color:green});p.disc(...at(q.x,q.T-273.15),4,{fill:green,color:green});p.text(at(q.x,0)[0],at(0,q.T-273.15)[1]+(A>0?18:-18),'azéotrope',{color:green,size:14});return p.done();};
add('Diagrammes binaires','PC · PC*','chemistry','Binaire liquide-vapeur · azéotrope à minimum','Écart positif à l’idéalité : la distillation fractionnée donne l’azéotrope en tête.',binary+' homoazéotrope distillation éthanol',azeo('Azéotrope à minimum',1.1,{from:65,to:97},[[.5,92,'vapeur'],[.12,70,'liquide']]));
add('Diagrammes binaires','PC · PC*','chemistry','Binaire liquide-vapeur · azéotrope à maximum','Écart négatif à l’idéalité : l’azéotrope reste dans le bouilleur.',binary+' homoazéotrope distillation acide',azeo('Azéotrope à maximum',-1.1,{from:75,to:103},[[.85,99,'vapeur'],[.5,80,'liquide']]));
add('Diagrammes binaires','PC · PC*','chemistry','Binaire liquide-vapeur · hétéroazéotrope','Liquides non miscibles (eau–toluène) : palier à température constante, entraînement à la vapeur.',binary+' hétéroazéotrope non miscible hydrodistillation Dean-Stark toluène eau',()=>{
  const p=pen('Hétéroazéotrope'),w=vapour(40700,373.15),t=vapour(...toluene);let T=300;while(w(T)+t(T)<1) T+=.01;
  const at=frame(p,{w:360,h:280,from:[0,75],to:[1,115],xticks:[0,.2,.4,.6,.8,1],yticks:[80,90,100,110],labels:['x, y (eau)','T (°C)']}),y=w(T),C=v=>v-273.15;p.line(at(1,75),at(1,115),{width:1.8});
  const branch=(f,to)=>Array.from({length:41},(_,i)=>{const k=T+(to-T)*i/40;return at(f(k),C(k));});
  p.path(branch(k=>w(k),373.15),{color:red,width:2.4});p.path(branch(k=>1-t(k),383.8),{color:red,width:2.4});p.line(at(0,C(T)),at(1,C(T)),{color:blue,width:2.4});
  p.disc(...at(y,C(T)),4,{fill:green,color:green});p.text(at(y,0)[0]-6,at(0,C(T))[1]+16,'H (hétéroazéotrope)',{color:green,size:14});
  p.text(...at(.5,107),'vapeur');p.text(...at(.5,77.5),'toluène (l) + eau (l)',{size:14});p.text(...at(.04,88),'toluène (l) + V',{size:13,align:'start'});p.text(...at(.98,87),'V + eau (l)',{size:13,align:'end'});return p.done();
});
// Liquidus de Schröder–van Laar : ln x = −ΔH/R (1/T − 1/T_f).
const melt=(H,Tf)=>x=>1/(1/Tf-R*Math.log(x)/H);
export function eutectic(first,second) {
  const a=melt(...first),b=melt(...second);let low=1e-6,high=1-1e-6;
  for(let i=0;i<60;i++) {const x=(low+high)/2;if(a(x)<b(1-x)) low=x;else high=x;}
  return {x:(low+high)/2,T:a((low+high)/2)};
}
const curve=(f,a,b,n=60)=>Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n));
add('Diagrammes binaires','PC · PC*','chemistry','Binaire solide-liquide · eutectique','Solides non miscibles : palier eutectique, trois phases en équilibre.',binary+' eutectique solidus liquidus fusion analyse thermique',()=>{
  const A=[11000,544],B=[6200,594],e=eutectic(A,B),p=pen('Eutectique'),C=273.15;
  const at=frame(p,{w:360,h:280,from:[0,50],to:[1,350],xticks:[0,.2,.4,.6,.8,1],yticks:[100,200,300],labels:['x_{A}','T (°C)']});p.line(at(1,50),at(1,350),{width:1.8});
  p.path(curve(x=>at(x,melt(...B)(1-x)-C),0,e.x),{color:blue,width:2.4});p.path(curve(x=>at(x,melt(...A)(x)-C),e.x,1),{color:blue,width:2.4});p.line(at(0,e.T-C),at(1,e.T-C),{color:red,width:2.4});
  p.disc(...at(e.x,e.T-C),4,{fill:green,color:green});p.text(at(e.x,0)[0],at(0,e.T-C)[1]+17,'E',{color:green,bold:true});
  p.text(...at(.55,310),'liquide');p.text(...at(.13,190),'B (s) + L',{size:14});p.text(...at(.88,175),'A (s) + L',{size:14});p.text(...at(.5,75),'A (s) + B (s)',{size:14});p.text(...at(.25,285),'liquidus',{color:blue,size:13,align:'start'});return p.done();
});
add('Diagrammes binaires','PC · PC*','chemistry','Binaire solide-liquide · fuseau','Solides totalement miscibles (cuivre–nickel) : une seule solution solide.',binary+' miscibilité totale solution solide alliage cuivre nickel solidus liquidus',()=>{
  const cu=[13100,1358],ni=[17500,1728],p=pen('Fuseau solide-liquide'),at=frame(p,{w:360,h:280,from:[0,1000],to:[1,1520],xticks:[0,.2,.4,.6,.8,1],yticks:[1100,1200,1300,1400,1500],labels:['x (Ni)','T (°C)']});p.line(at(1,1000),at(1,1520),{width:1.8});
  const k=(m,T)=>Math.exp(m[0]/R*(1/T-1/m[1])),rows=curve(T=>{const a=k(cu,T),b=k(ni,T),s=(1-1/a)/(1/b-1/a);return {T,s,l:s/b};},cu[1]+.01,ni[1]-.01);
  // k = x(s)/x(l) pour chaque corps : les deux sommes valent 1.
  const data=rows.map(({T})=>{const a=k(cu,T),b=k(ni,T),l=(1-a)/(b-a);return {T:T-273.15,l,s:l*b};});
  p.path(data.map(q=>at(q.l,q.T)),{color:blue,width:2.4});p.path(data.map(q=>at(q.s,q.T)),{color:red,width:2.4});
  p.text(...at(.3,1430),'liquide');p.text(...at(.72,1130),'solution solide');p.text(...at(.22,1235),'liquidus',{color:blue,size:13,align:'end'});p.text(...at(.63,1290),'solidus',{color:red,size:13,align:'start'});return p.done();
});
add('Diagrammes binaires','PC · PC*','chemistry','Binaire solide-liquide · composé défini','Composé AB à fusion congruente : deux eutectiques côte à côte.',binary+' composé défini congruente eutectique',()=>{
  const A=[11000,820],B=[9000,760],H=30000,Tc=850,p=pen('Composé défini'),C=273.15,ab=x=>1/(1/Tc-R*Math.log(4*x*(1-x))/H);
  const cross=(f,g,a,b)=>{let l=a,h=b;for(let i=0;i<60;i++) {const m=(l+h)/2;if(f(m)>g(m)) l=m;else h=m;}return (l+h)/2;};
  const e1=cross(x=>melt(...B)(1-x),ab,.02,.5),e2=1-cross(u=>melt(...A)(1-u),u=>ab(1-u),.02,.5);
  const at=frame(p,{w:380,h:280,from:[0,250],to:[1,640],xticks:[0,.25,.5,.75,1],yticks:[300,400,500,600],labels:['x_{A}','T (°C)']});p.line(at(1,250),at(1,640),{width:1.8});
  p.path(curve(x=>at(x,melt(...B)(1-x)-C),0,e1),{color:blue,width:2.4});p.path(curve(x=>at(x,ab(x)-C),e1,e2),{color:blue,width:2.4});p.path(curve(x=>at(x,melt(...A)(x)-C),e2,1),{color:blue,width:2.4});
  const t1=ab(e1)-C,t2=ab(e2)-C;p.line(at(0,t1),at(.5,t1),{color:red,width:2.4});p.line(at(.5,t2),at(1,t2),{color:red,width:2.4});p.line(at(.5,250),at(.5,Tc-C),{width:2});
  for(const [x,t] of [[e1,t1],[e2,t2]]) p.disc(...at(x,t),4,{fill:green,color:green});
  p.text(...at(.5,622),'liquide');p.text(...at(.25,275),'B (s) + AB (s)',{size:14});p.text(...at(.75,275),'AB (s) + A (s)',{size:14});p.text(at(.5,0)[0],at(0,250)[1]+34,'AB',{bold:true,size:14});return p.done();
});

/* ---------- Diagrammes potentiel-pH ---------- */
// Chaque espèce a une énergie linéaire en E et en pH, par atome de métal. Son domaine est la zone où elle est la plus basse.
export function pourbaix(species,{E=[-1.6,1.6],pH=[0,14]}={}) {
  return species.map((s,i)=>{
    let zone=[[pH[0],E[0]],[pH[1],E[0]],[pH[1],E[1]],[pH[0],E[1]]];
    species.forEach((o,j)=>{
      if(i===j) return;
      const f=([x,y])=>(s.at-o.at)+(s.pH-o.pH)*x+(s.E-o.E)*y,next=[];
      zone.forEach((q,k)=>{const r=zone[(k+1)%zone.length],a=f(q),b=f(r);if(a<=1e-12) next.push(q);if(a*b<0) next.push([q[0]+(r[0]-q[0])*a/(a-b),q[1]+(r[1]-q[1])*a/(a-b)]);});
      zone=next;
    });
    return {...s,zone};
  }).filter(s=>s.zone.length>2);
}
const lg=C=>.06*Math.log10(C);
const metals={
  // at : terme constant ; E : −n ; pH : pente. E° en volts, pKs, C en mol·L⁻¹, 0,06 V par unité de pH.
  fer:{name:'fer',C:1e-2,E:[-1.2,1.4],list:C=>[{label:'Fe (s)',at:0,E:0,pH:0},{label:'Fe²⁺',at:2*-.44+lg(C),E:-2,pH:0},{label:'Fe³⁺',at:2*-.44+.77+lg(C),E:-3,pH:0},
    {label:'Fe(OH)₂ (s)',at:2*-.44+.06*(28-15.1),E:-2,pH:-.12},{label:'Fe(OH)₃ (s)',at:2*-.44+.77+.06*(42-38),E:-3,pH:-.18}]},
  zinc:{name:'zinc',C:1e-2,E:[-1.6,.4],list:C=>[{label:'Zn (s)',at:0,E:0,pH:0},{label:'Zn²⁺',at:2*-.76+lg(C),E:-2,pH:0},{label:'Zn(OH)₂ (s)',at:2*-.76+.06*(28-17),E:-2,pH:-.12},{label:'Zn(OH)₄²⁻',at:2*-.76+lg(C)+.06*(56-17.7),E:-2,pH:-.24}]},
  cuivre:{name:'cuivre',C:1e-2,E:[-1.2,1.4],list:C=>[{label:'Cu (s)',at:0,E:0,pH:0},{label:'Cu²⁺',at:2*.34+lg(C),E:-2,pH:0},{label:'Cu₂O (s)',at:.52+.06*(14-15),E:-1,pH:-.06},{label:'Cu(OH)₂ (s)',at:2*.34+.06*(28-20),E:-2,pH:-.12}]},
  aluminium:{name:'aluminium',C:1e-2,E:[-2.6,.4],list:C=>[{label:'Al (s)',at:0,E:0,pH:0},{label:'Al³⁺',at:3*-1.66+lg(C),E:-3,pH:0},{label:'Al(OH)₃ (s)',at:3*-1.66+.06*(42-32),E:-3,pH:-.18},{label:'Al(OH)₄⁻',at:3*-1.66+lg(C)+.06*(56-34),E:-3,pH:-.24}]}
};
export const metalSpecies=(key,C=metals[key].C)=>metals[key].list(C);
const waterLines=(p,at,o={})=>{
  for(const [E0,label] of [[1.23,'O₂/H₂O'],[0,'H₂O/H₂']]) {
    const start=Math.max(0,(E0-(o.high??9))/.06);if(start>13) continue;
    p.line(at(start,E0-.06*start),at(14,E0-.84),{color:blue,dash:'dash',width:1.6});
    if(o.high!==undefined) p.text(at(14,0)[0]+8,at(0,E0-.84)[1],label,{align:'start',size:12,color:blue});
  }
};
const redoxWords='diagramme potentiel-pH Pourbaix E-pH oxydoréduction domaine prédominance existence';
function potentialPH(key) {
  const m=metals[key],p=pen('E-pH '+m.name),[low,high]=m.E,ticks=Array.from({length:Math.floor((high-low)/.4+1.01)},(_,i)=>Math.round((Math.ceil(low/.4)*.4+i*.4)*10)/10).filter(v=>v<=high+1e-9);
  const at=frame(p,{w:400,h:300,from:[0,low],to:[14,high],xticks:[0,2,4,6,8,10,12,14],yticks:ticks,labels:['pH','E (V)']});
  const fills=['#dcdfe3','#dcebf7','#f6e0c8','#dff0df','#f3dcd9'];
  const zones=pourbaix(m.list(m.C),{E:m.E});
  zones.forEach((s,i)=>p.path(s.zone.map(q=>at(...q)),{closed:true,fill:fills[i],color:dark,width:1.8}));
  waterLines(p,at,{high});
  zones.forEach(s=>{
    let area=0,cx=0,cy=0;s.zone.forEach((q,k)=>{const r=s.zone[(k+1)%s.zone.length],c=q[0]*r[1]-r[0]*q[1];area+=c;cx+=(q[0]+r[0])*c;cy+=(q[1]+r[1])*c;});
    p.text(...at(cx/3/area,cy/3/area),s.label,{size:14,bold:true,up:Math.max(...s.zone.map(q=>q[0]))-Math.min(...s.zone.map(q=>q[0]))<2.4&&s.E===-2});
  });
  p.text(at(7,0)[0],38,'C = 10⁻² mol·L⁻¹ · tirets : domaine de l’eau',{size:13,color:grey});return p.done();
}
add('Diagrammes potentiel-pH','PCSI','chemistry','Diagramme potentiel-pH de l’eau','Domaine de stabilité thermodynamique de l’eau.',redoxWords+' eau dioxygène dihydrogène',()=>{
  const p=pen('E-pH eau'),at=frame(p,{w:380,h:280,from:[0,-1.2],to:[14,1.6],xticks:[0,2,4,6,8,10,12,14],yticks:[-1.2,-.8,-.4,0,.4,.8,1.2,1.6],labels:['pH','E (V)']});
  p.path([at(0,0),at(14,-.84),at(14,.39),at(0,1.23)],{closed:true,fill:'#dcebf7',color:'#dcebf7',width:.6});waterLines(p,at);
  p.text(...at(7,1.25),'O₂ (g)',{bold:true});p.text(...at(7,.2),'H₂O',{bold:true});p.text(...at(7,-.9),'H₂ (g)',{bold:true});
  p.text(...at(9,.95),'E = 1,23 − 0,06 pH',{size:13,color:blue,align:'start'});p.text(...at(.5,-.3),'E = − 0,06 pH',{size:13,color:blue,align:'start'});return p.done();
});
for(const [key,note] of [['fer','Fe²⁺ et Fe³⁺ en solution acide, hydroxydes au-delà. Corrosion, immunité et passivité.'],['zinc','Hydroxyde amphotère : Zn(OH)₄²⁻ en milieu très basique.'],['cuivre','Cu⁺ n’apparaît que dans Cu₂O : le cuivre(I) se dismute en solution acide.'],['aluminium','Hydroxyde amphotère ; métal très réducteur, protégé par son oxyde.']])
  add('Diagrammes potentiel-pH','PCSI','chemistry','Diagramme potentiel-pH du '+(key==='aluminium'?'aluminium':key),note,redoxWords+' '+key+' corrosion immunité passivation hydroxyde',()=>potentialPH(key));
prepaSchemas.at(-1).name='Diagramme potentiel-pH de l’aluminium';

/* ---------- Ellingham ---------- */
const oxides={
  // Par mole de O₂ : ΔrH° (kJ), ΔrS° (kJ/K), puis changement d’état du métal [T, ΔS supplémentaire].
  Cu:{label:'4 Cu + O₂ = 2 Cu₂O',H:-337,S:-.152},Fe:{label:'2 Fe + O₂ = 2 FeO',H:-544,S:-.138},H:{label:'2 H₂ + O₂ = 2 H₂O (g)',H:-484,S:-.089},Zn:{label:'2 Zn + O₂ = 2 ZnO',H:-701,S:-.201,at:1180,more:-.195},
  Si:{label:'Si + O₂ = SiO₂',H:-911,S:-.182},Al:{label:'4/3 Al + O₂ = 2/3 Al₂O₃',H:-1117,S:-.209},Mg:{label:'2 Mg + O₂ = 2 MgO',H:-1203,S:-.217,at:1363,more:-.188},
  CO:{label:'2 C + O₂ = 2 CO',H:-221,S:.179},CO2:{label:'C + O₂ = CO₂',H:-394,S:.003},COCO2:{label:'2 CO + O₂ = 2 CO₂',H:-566,S:-.173}
};
export function ellingham(key,T) {const o=oxides[key];return o.H-T*o.S-(o.at&&T>o.at?(T-o.at)*o.more:0);}
function ellinghamDrawing(name,keys,{to=2300,from=[-1250,-100],marks=[]}) {
  const p=pen(name),at=frame(p,{w:430,h:360,from:[0,from[0]],to:[to,from[1]],xticks:Array.from({length:Math.floor(to/500)+1},(_,i)=>i*500),yticks:Array.from({length:Math.ceil((from[1]-from[0])/200)},(_,i)=>Math.ceil(from[0]/200)*200+i*200).filter(v=>v<=from[1]),labels:['T (K)','Δ_{r}G° (kJ·mol⁻¹ de O₂)']});
  const colors={CO:red,CO2:orange,COCO2:violet},ends=[];
  for(const key of keys) {
    const o=oxides[key],bend=o.at&&o.at<to?[o.at]:[],pts=[300,...bend,to].map(T=>at(T,ellingham(key,T)));
    p.path(pts,{color:colors[key]??blue,width:2.2});if(bend.length) p.disc(...pts[1],3,{fill:blue,color:blue});
    ends.push([pts.at(-1)[1],key]);
  }
  ends.sort((a,b)=>a[0]-b[0]);for(let i=1;i<ends.length;i++) ends[i][0]=Math.max(ends[i][0],ends[i-1][0]+17);
  for(const [y,key] of ends) p.text(at(to,0)[0]+28,y,oxides[key].label,{align:'start',size:13,color:colors[key]??blue});
  for(const [a,b] of marks) {
    let l=300,h=to;const s=ellingham(a,l)>ellingham(b,l);for(let i=0;i<50;i++) {const m=(l+h)/2;if((ellingham(a,m)>ellingham(b,m))===s) l=m;else h=m;}
    const q=at(l,ellingham(a,l));p.line(q,[q[0],at(0,from[0])[1]],{dash:'dash',width:1.1,color:green});p.disc(...q,4,{fill:green,color:green});p.text(q[0]+5,at(0,from[0])[1]-12,'T_{i} ≈ '+Math.round(l/10)*10+' K',{align:'start',size:13,color:green});
  }
  return p.done();
}
const ell='Ellingham oxyde métal réduction thermochimie approximation enthalpie libre standard oxydométallurgie';
add('Diagrammes d’Ellingham','PC · PC*','chemistry','Ellingham · principaux oxydes','Le métal d’un couple réduit les oxydes placés au-dessus de lui. Les points marquent l’ébullition du métal.',ell+' aluminothermie magnésium zinc fer cuivre',()=>ellinghamDrawing('Ellingham',['Cu','Fe','Zn','Si','Al','Mg','CO'],{}));
add('Diagrammes d’Ellingham','PC · PC*','chemistry','Ellingham · haut-fourneau','Au-dessus de la température d’inversion, le carbone réduit FeO en donnant CO.',ell+' carbone monoxyde haut fourneau fer Boudouard carboréduction',()=>ellinghamDrawing('Haut-fourneau',['Fe','CO','CO2','COCO2'],{from:[-650,-100],to:2000,marks:[['Fe','CO']]}));
add('Diagrammes d’Ellingham','PC · PC*','chemistry','Ellingham · carboréduction du zinc','Température d’inversion proche de l’ébullition du zinc.',ell+' zinc carboréduction ébullition',()=>ellinghamDrawing('Carboréduction du zinc',['Zn','CO'],{from:[-750,-200],to:2000,marks:[['Zn','CO']]}));

/* ---------- Courbes intensité-potentiel ---------- */
const ie='courbe intensité-potentiel i-E électrochimie cinétique surtension électrode oxydation réduction';
const ieAxes=(p,w=420,h=130,x=0)=>{p.arrow([x,0],[x+w,0],{width:1.8});p.arrow([x,h],[x,-h],{width:1.8});p.text(x+w+6,14,'E',{italic:true});p.text(x-12,-h-4,'i',{italic:true});p.text(x+w-4,-h+4,'oxydation',{size:13,color:grey,align:'end'});p.text(x+w-4,h,'réduction',{size:13,color:grey,align:'end'});};
// Branche exponentielle limitée au cadre, ou palier de diffusion.
const branchE=(p,start,sign,o={})=>{
  const s=o.s??13,max=o.max??112,reach=o.plateau?o.length??120:s*Math.log(max/3+1);
  const pts=curve(t=>{const u=t*reach,i=o.plateau?o.plateau*(2/(1+Math.exp(-u/s))-1):3*(Math.exp(u/s)-1);return [start+sign*u,-sign*i];},0,1,50);
  p.path(pts,{color:o.color??(sign>0?red:blue),width:2.4});return pts;
};
add('Courbes intensité-potentiel','PC · PC*','chemistry','Courbe i-E · système rapide et système lent','Système lent : une surtension est nécessaire de chaque côté.',ie+' rapide lent',()=>{
  const p=pen('Rapide et lent');ieAxes(p,280);branchE(p,130,1);branchE(p,130,-1);p.text(130,-140,'système rapide',{bold:true});p.text(152,16,'E_{éq}',{size:14});
  ieAxes(p,320,130,370);branchE(p,590,1);branchE(p,480,-1);p.text(530,-140,'système lent',{bold:true});p.disc(535,0,3,{fill:green,color:green});p.text(535,18,'E_{éq}',{size:14,color:green});
  p.line([535,-22],[590,-22],{arrow:'doubleFilled',color:red,width:1.2});p.text(562,-36,'η_{a}',{size:14,color:red});p.line([535,38],[480,38],{arrow:'doubleFilled',color:blue,width:1.2});p.text(507,54,'η_{c}',{size:14,color:blue});return p.done();
});
add('Courbes intensité-potentiel','PC · PC*','chemistry','Courbe i-E · palier de diffusion','Le courant limite est proportionnel à la concentration du réactif.',ie+' palier diffusion courant limite',()=>{
  const p=pen('Palier de diffusion');ieAxes(p,420);branchE(p,210,1,{plateau:85,length:170,s:16});branchE(p,210,-1,{plateau:60,length:170,s:16});
  p.line([210,-85],[395,-85],{dash:'dash',color:grey,width:1.1});p.line([30,60],[210,60],{dash:'dash',color:grey,width:1.1});p.text(300,-102,'i_{d,a} = k [Red]',{size:14,color:red});p.text(110,78,'i_{d,c} = − k′ [Ox]',{size:14,color:blue});p.text(232,16,'E_{éq}',{size:14});return p.done();
});
add('Courbes intensité-potentiel','PC · PC*','chemistry','Courbe i-E · pile en fonctionnement','La tension disponible est inférieure à la force électromotrice.',ie+' pile Daniell générateur tension force électromotrice',()=>{
  const p=pen('Pile');ieAxes(p,440);branchE(p,110,1,{s:16});branchE(p,330,-1,{s:16});const u=16*Math.log(70/3+1),a=110+u,c=330-u;
  p.line([a,-70],[a,0],{dash:'dash',width:1.1,color:grey});p.line([c,70],[c,0],{dash:'dash',width:1.1,color:grey});p.line([0,-70],[a,-70],{dash:'dash',width:1.1,color:grey});p.line([0,70],[c,70],{dash:'dash',width:1.1,color:grey});p.text(-8,-70,'i',{align:'end',size:14});p.text(-8,70,'− i',{align:'end',size:14});
  p.line([a,-14],[c,-14],{arrow:'doubleFilled',color:green,width:1.6});p.text((a+c)/2,-28,'U',{color:green,bold:true});p.line([110,28],[330,28],{arrow:'doubleFilled',color:violet,width:1.4});p.text(200,42,'e (i = 0)',{color:violet,size:14});
  p.text(190,-112,'anode : Zn → Zn²⁺',{size:14,color:red,align:'start'});p.text(262,112,'Cu²⁺ → Cu : cathode',{size:14,color:blue,align:'end'});return p.done();
});
add('Courbes intensité-potentiel','PC · PC*','chemistry','Courbe i-E · électrolyse de l’eau','La tension minimale ajoute les surtensions à 1,23 V, puis la chute ohmique.',ie+' électrolyse eau surtension tension minimale',()=>{
  const p=pen('Électrolyse');ieAxes(p,460);branchE(p,350,1,{s:14});branchE(p,110,-1,{s:14});const u=14*Math.log(70/3+1),a=350+u,c=110-u;
  p.disc(150,0,3,{fill:green,color:green});p.disc(285,0,3,{fill:green,color:green});p.text(150,16,'H⁺/H₂',{size:13,color:green});p.text(285,16,'O₂/H₂O',{size:13,color:green});
  p.line([150,-16],[285,-16],{arrow:'doubleFilled',width:1.3,color:green});p.text(217,-30,'1,23 V',{size:13,color:green});p.text(130,-14,'η_{c}',{size:14,color:blue});p.text(318,-14,'η_{a}',{size:14,color:red});
  p.line([a,-70],[a,92],{dash:'dash',width:1.1,color:grey});p.line([c,70],[c,92],{dash:'dash',width:1.1,color:grey});p.line([c,92],[a,92],{arrow:'doubleFilled',color:violet,width:1.5});p.text(230,106,'U = V_{a} − V_{c} (+ R i)',{color:violet,size:14});
  p.text(340,-112,'H₂O → O₂',{size:14,color:red,align:'end'});p.text(118,52,'H⁺ → H₂',{size:14,color:blue,align:'start'});return p.done();
});
add('Courbes intensité-potentiel','PC · PC*','chemistry','Courbe i-E · corrosion et potentiel mixte','Au potentiel de corrosion, les deux courants se compensent.',ie+' corrosion potentiel mixte acide zinc fer uniforme',()=>{
  const p=pen('Corrosion');ieAxes(p,420);const s=26;branchE(p,130,1,{s});branchE(p,300,-1,{s});const m=215,i=3*(Math.exp((m-130)/s)-1);
  p.line([m,-i],[m,i],{dash:'dash',width:1.2,color:green});p.disc(m,-i,3.5,{fill:green,color:green});p.disc(m,i,3.5,{fill:green,color:green});p.disc(m,0,3.5,{fill:green,color:green});p.text(m+6,-14,'E_{corr}',{color:green,size:14,align:'start'});
  p.line([0,-i],[m,-i],{dash:'dash',width:1,color:grey});p.line([0,i],[m,i],{dash:'dash',width:1,color:grey});p.text(-8,-i,'i_{corr}',{align:'end',size:14});p.text(-8,i,'− i_{corr}',{align:'end',size:14});
  p.text(236,-104,'Fe → Fe²⁺',{size:14,color:red,align:'start'});p.text(196,108,'H⁺ → H₂',{size:14,color:blue,align:'end'});return p.done();
});
add('Courbes intensité-potentiel','PC · PC*','chemistry','Courbe i-E · passivation','Le métal se couvre d’un oxyde protecteur : le courant chute.',ie+' passivation passivité oxyde protecteur corrosion',()=>{
  const p=pen('Passivation');p.arrow([0,0],[440,0],{width:1.8});p.arrow([0,20],[0,-200],{width:1.8});p.text(446,14,'E',{italic:true});p.text(-12,-200,'i',{italic:true});
  const pts=[...curve(t=>[60+80*t,-150*((Math.exp(3*t)-1)/(Math.exp(3)-1))],0,1,30),...curve(t=>[140+46*t,-150+138*(1-Math.cos(Math.PI*t))/2],0,1,24).slice(1),[330,-12],...curve(t=>[330+60*t,-12-140*((Math.exp(3*t)-1)/(Math.exp(3)-1))],0,1,24).slice(1)];p.path(pts,{color:red,width:2.4});
  p.text(92,18,'activité',{size:13});p.text(258,18,'passivité',{size:13,color:green});p.text(362,18,'transpassivité',{size:13});p.line([140,-150],[0,-150],{dash:'dash',width:1,color:grey});p.text(-6,-150,'i_{crit}',{align:'end',size:14});return p.done();
});

/* ---------- Cycles thermodynamiques ---------- */
const cycleWords='cycle thermodynamique diagramme PV Clapeyron moteur machine thermique rendement P V';
const gamma=1.4;
// Chaque tronçon : [V, P] de départ, type, V ou P d’arrivée.
export function cyclePath(start,legs) {
  const out=[];let [V,P]=start;
  for(const [kind,to] of legs) {
    const from=[V,P],exponent=kind==='adiabatique'?gamma:1;
    const points=kind==='isochore'?[[V,P],[V,to]]:kind==='isobare'?[[V,P],[to,P]]:curve(v=>[v,P*(V/v)**exponent],V,to,40);
    [V,P]=points.at(-1);out.push({kind,points,from});
  }
  return out;
}
function cycleDrawing(name,start,legs,{w=380,h=280,heat=[],names}) {
  const p=pen(name),path=cyclePath(start,legs),all=path.flatMap(l=>l.points),Vmax=Math.max(...all.map(q=>q[0]))*1.08,Pmax=Math.max(...all.map(q=>q[1]))*1.08;
  p.axes(0,0,w,h,'V','P');const at=([v,q])=>[v/Vmax*w,-q/Pmax*h],colors={adiabatique:blue,isotherme:red,isochore:green,isobare:orange};
  const mid=all.reduce((s,q)=>[s[0]+at(q)[0]/all.length,s[1]+at(q)[1]/all.length],[0,0]);
  for(const leg of path) {
    const pts=leg.points.map(at),n=pts.length,k=Math.floor(n/2),a=n===2?pts[0]:pts[k-1],b=n===2?[(pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2]:pts[k];
    p.path(pts,{color:colors[leg.kind],width:2.4});p.line(a,b,{arrow:true,color:colors[leg.kind],width:2});
  }
  path.forEach((leg,i)=>{const [x,y]=at(leg.from),d=Math.hypot(x-mid[0],y-mid[1])||1;p.disc(x,y,3.2,{fill:dark,color:dark});p.text(x+(x-mid[0])/d*15,y+(y-mid[1])/d*15,String(i+1),{bold:true});});
  for(const [leg,text,way] of heat) {
    const pts=path[leg].points.map(at),q=pts.length===2?[(pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2]:pts[Math.floor(pts.length/2)];
    const kind=path[leg].kind,up=kind==='isochore'?[way>0?-1:1,0]:way>0?[.45,-.9]:[-.45,.9];
    const far=[q[0]+up[0]*42,q[1]+up[1]*42],near=[q[0]+up[0]*10,q[1]+up[1]*10];
    p.arrow(way>0?far:near,way>0?near:far,{color:violet,width:2});p.text(far[0]+(up[0]>0?6:-6)*(Math.abs(up[0])>.5?1:1),far[1]+(up[1]<0?-11:up[1]>0?11:0),text,{color:violet,align:Math.abs(up[0])>.5?(up[0]>0?'start':'end'):'middle'});
  }
  const kinds=[...new Set(path.map(l=>l.kind))],labels={adiabatique:'isentropique'};
  kinds.forEach((k,i)=>{p.line([w*.62,-h+i*20],[w*.62+26,-h+i*20],{color:colors[k],width:2.4});p.text(w*.62+34,-h+i*20,labels[k]??k,{align:'start',size:13,color:colors[k]});});
  return p.done();
}
const heatBoth=[[0,'Q_{c}',1],[2,'Q_{f}',-1]];
add('Cycles thermodynamiques','PCSI','thermal','Cycle de Carnot en (P, V)','Deux isothermes et deux isentropiques : rendement 1 − T_{f}/T_{c}.'.replace(/_\{(.)\}/g,(_,c)=>({f:'f',c:'c'})[c]),cycleWords+' Carnot ditherme réversible',()=>{
  const V1=1,V2=2.4,V3=V2*1.5**(1/.4);return cycleDrawing('Carnot',[V1,10],[['isotherme',V2],['adiabatique',V3],['isotherme',V1*V3/V2],['adiabatique',V1]],{heat:heatBoth});
});
add('Cycles thermodynamiques','PCSI','thermal','Cycle d’Otto (Beau de Rochas)','Moteur à essence : r = 1 − a^{1−γ}, avec a le taux de compression.'.replace('a^{1−γ}','a¹⁻ᵞ'),cycleWords+' Otto Beau de Rochas essence allumage commandé taux de compression',()=>cycleDrawing('Otto',[5,1],[['adiabatique',1],['isochore',22],['adiabatique',5],['isochore',1]],{heat:[[1,'Q_{c}',1],[3,'Q_{f}',-1]]}));
add('Cycles thermodynamiques','PCSI','thermal','Cycle Diesel','Combustion à pression constante.',cycleWords+' Diesel auto-allumage injection',()=>cycleDrawing('Diesel',[8,1],[['adiabatique',1],['isobare',2.1],['adiabatique',8],['isochore',1]],{heat:[[1,'Q_{c}',1],[3,'Q_{f}',-1]]}));
add('Cycles thermodynamiques','PCSI','thermal','Cycle de Stirling','Deux isothermes et deux isochores, avec régénérateur.',cycleWords+' Stirling régénérateur',()=>cycleDrawing('Stirling',[1,8],[['isotherme',3],['isochore',8/3/2],['isotherme',1],['isochore',8]],{heat:heatBoth}));
add('Cycles thermodynamiques','PCSI','thermal','Cycle de Brayton (Joule)','Turbine à gaz : deux isobares et deux isentropiques.',cycleWords+' Brayton Joule turbine à gaz',()=>cycleDrawing('Brayton',[5,1],[['adiabatique',5*(1/7)**(1/gamma)],['isobare',2.6],['adiabatique',2.6*7**(1/gamma)],['isobare',5]],{heat:[[1,'Q_{c}',1],[3,'Q_{f}',-1]]}));

/* ---------- Chute et projectile ---------- */
const fall='chute mécanique pesanteur poids vitesse mouvement dynamique';
const ball=(p,x,y,forces)=>{p.disc(x,y,11,{fill:'#c7d6e6',color:dark});for(const [dy,text,color] of forces) {p.arrow([x,y],[x,y+dy],{color,width:2.2});p.text(x+9,y+dy*.8,text,{color,align:'start',size:14});}};
add('Chute et projectile','PCSI','mechanics','Chute libre verticale','Seul le poids agit : mouvement uniformément accéléré.',fall+' libre sans frottement uniformément accéléré',()=>{
  const p=pen('Chute libre');p.arrow([0,20],[0,-210],{width:1.8});p.text(-12,-210,'z',{italic:true});p.text(-12,14,'O');p.line([-30,20],[110,20],{width:2});
  [0,1,2,3,4].forEach(i=>p.disc(60,-190+i*i*11,i===4?11:5,{fill:i===4?'#c7d6e6':'#e8eef4',color:i===4?dark:grey}));p.arrow([60,-14],[60,14],{color:red,width:0.5});p.doc.items.pop();
  p.arrow([60,-14],[60,44],{color:red,width:2.2});p.text(70,40,'m g⃗',{color:red,align:'start',size:14});p.arrow([128,-190],[128,-140],{color:green,width:2});p.text(136,-165,'g⃗',{color:green,align:'start'});
  p.text(190,-150,'z(t) = z₀ − ½ g t²',{align:'start'});p.text(190,-122,'v_{z}(t) = − g t',{align:'start'});p.text(190,-88,'v = √(2 g h) après une chute de hauteur h',{align:'start',size:14});return p.done();
});
add('Chute et projectile','PCSI','mechanics','Chute avec frottement · vitesse limite','Frottement linéaire : v = v_{lim}(1 − e^{−t/τ}), avec τ = m/α.'.replace('v_{lim}','vₗᵢₘ').replace('e^{−t/τ}','exp(−t/τ)'),fall+' frottement fluide visqueux vitesse limite régime permanent temps caractéristique',()=>{
  const p=pen('Vitesse limite');p.axes(0,0,360,220,'t','v');const vl=-180,tau=70;p.plot(t=>[t,vl*(1-Math.exp(-t/tau))],0,350,{color:blue,width:2.6});p.line([0,vl],[350,vl],{dash:'dash',color:grey,width:1.2});p.line([0,0],[tau*1.06,vl*1.06],{dash:'dash',color:red,width:1.4});p.line([tau,vl],[tau,0],{dash:'dash',color:grey,width:1.1});
  p.text(-8,vl,'v_{lim}',{align:'end'});p.text(tau,17,'τ',{italic:true});p.text(tau+16,vl-20,'pente g à l’origine',{color:red,size:13,align:'start'});p.plot(t=>[t,-t*180/70*1],0,0,{steps:1});p.doc.items.pop();
  [[430,0,'t = 0'],[520,34,'v < v_{lim}'],[620,58,'v = v_{lim}']].forEach(([x,f,text])=>{ball(p,x,-110,[[58,'P⃗',red],...(f?[[-f,'f⃗',blue]]:[])]);p.text(x,-22,text,{size:13});});return p.done();
});
export function drag(angle,k,{v=1,steps=400}={}) {
  // Coordonnées sans dimension : longueurs en v²/g, temps en v/g, frottement linéaire k = v/(g τ).
  const vx=Math.cos(angle)*v,vy=Math.sin(angle)*v,points=[];
  for(let i=0;i<=steps;i++) {
    const t=i/steps*3,[x,y]=k?[vx/k*(1-Math.exp(-k*t)),(vy+1/k)/k*(1-Math.exp(-k*t))-t/k]:[vx*t,vy*t-t*t/2];
    points.push([x,y]);if(i&&y<0) break;
  }
  return points;
}
add('Chute et projectile','PCSI','mechanics','Projectile avec et sans frottement','Le frottement raccourcit la portée et rend la trajectoire dissymétrique.',fall+' projectile tir parabole frottement portée flèche trajectoire balistique',()=>{
  const p=pen('Projectile'),s=400,a=Math.PI*.29;p.axes(0,0,440,200,'x','z');
  for(const [k,color] of [[0,blue],[.6,green],[2,red]]) p.path(drag(a,k).map(([x,y])=>[x*s,-Math.max(0,y)*s]),{color,width:2.4});
  p.arrow([0,0],[Math.cos(a)*80,-Math.sin(a)*80],{color:dark,width:2.2});p.text(Math.cos(a)*80-12,-Math.sin(a)*80-8,'v⃗₀',{align:'end'});p.path(curve(t=>[34*Math.cos(t),-34*Math.sin(t)],0,a,14),{width:1.3});p.text(46,-16,'α',{size:14});
  p.arrow([420,-190],[420,-145],{color:orange,width:2});p.text(428,-166,'g⃗',{align:'start',color:orange});
  [['sans frottement (parabole)',blue],['frottement faible',green],['frottement fort',red]].forEach(([text,color],i)=>{p.line([90,34+i*20],[116,34+i*20],{color,width:2.4});p.text(124,34+i*20,text,{align:'start',size:13,color});});return p.done();
});
add('Chute et projectile','PCSI','mechanics','Chute dans un fluide · bilan des forces','Poids, poussée d’Archimède et frottement fluide.',fall+' Archimède frottement viscosimètre Stokes bille bilan des forces',()=>{
  const p=pen('Bilan des forces');p.path([[-60,-120],[-60,110],[60,110],[60,-120]],{width:2});p.path([[-58,-100],[58,-100],[58,108],[-58,108]],{closed:true,fill:'#e2eef8',color:'#e2eef8',width:.6});p.line([-60,-100],[60,-100],{color:blue,width:1.4});
  p.disc(0,0,13,{fill:'#c7ccd1',color:dark});p.arrow([0,0],[0,74],{color:red,width:2.4});p.text(10,66,'P⃗',{color:red,align:'start'});p.arrow([-5,0],[-5,-46],{color:blue,width:2.4});p.text(-14,-40,'Π⃗',{color:blue,align:'end'});p.arrow([5,0],[5,-28],{color:green,width:2.4});p.text(14,-24,'f⃗',{color:green,align:'start'});
  p.arrow([92,-20],[92,24],{color:violet,width:2});p.text(100,4,'v⃗',{color:violet,align:'start'});p.text(130,-60,'P⃗ + Π⃗ + f⃗ = m a⃗',{align:'start'});p.text(130,-32,'f⃗ = − 6π η r v⃗ (Stokes, Re < 1)',{align:'start',size:14});return p.done();
});

/* ---------- Focométrie ---------- */
const focus='optique lentille focale focométrie mesure distance focale banc';
function lens(p,x,y,h) {p.line([x,y-h],[x,y+h],{arrow:'doubleFilled',width:2.2,color:blue});}
function benchView(p,y,D,f,x,size,o={}) {
  const image=-size*(D-x)/x,top=y-size,low=y-image,hit=y+0;
  p.line([-20,y],[D+30,y],{width:1,color:grey});p.arrow([0,y],[0,top],{color:green,width:2.6});p.text(-10,top+4,'B',{align:'end',size:14});p.text(-10,y+12,'A',{align:'end',size:14});
  lens(p,x,y,Math.max(46,Math.abs(image)+8,size+10));p.line([D,y-60],[D,y+60],{width:3,color:dark});
  p.path([[0,top],[x,top],[D,low]],{color:red,width:1.5});p.line([0,top],[D,low],{color:orange,width:1.5});p.arrow([D,y],[D,low],{color:green,width:2.6});p.text(D+10,low,'B′',{align:'start',size:14});p.text(D+10,y-12,'A′',{align:'start',size:14});
  const F=x+f;p.line([F,y-5],[F,y+5],{width:1.4});p.text(F,y-15,'F′',{size:13});
}
add('Focométrie','PCSI','optics','Méthode de Bessel','Deux positions de la lentille donnent une image nette : f′ = (D² − d²)/4D, si D > 4f′.',focus+' Bessel deux positions écran',()=>{
  const p=pen('Bessel'),D=480,f=90,d=Math.sqrt(D*D-4*D*f),x1=(D-d)/2,x2=(D+d)/2;
  benchView(p,0,D,f,x1,17);benchView(p,190,D,f,x2,40);
  p.line([x1,46],[x1,262],{dash:'dash',width:1,color:grey});p.line([x2,190],[x2,262],{dash:'dash',width:1,color:grey});p.line([x1,258],[x2,258],{arrow:'doubleFilled',width:1.4,color:violet});p.text(D/2,274,'d',{color:violet,italic:true});
  p.line([0,296],[D,296],{arrow:'doubleFilled',width:1.4,color:violet});p.text(D/2,312,'D',{color:violet,italic:true});p.text(x1,-76,'position 1 · image agrandie',{size:14});p.text(x2-40,190-66,'position 2 · image réduite',{size:14});
  p.text(D,-76,'écran',{size:14});p.text(D/2,344,'f′ = (D² − d²) / 4D',{size:17,bold:true});return p.done();
});
add('Focométrie','PCSI','optics','Méthode de Silbermann','Cas limite de Bessel : grandissement −1 et D = 4f′.',focus+' Silbermann grandissement',()=>{
  const p=pen('Silbermann'),f=110,D=4*f;benchView(p,0,D,f,D/2,34);p.line([0,72],[D,72],{arrow:'doubleFilled',width:1.4,color:violet});p.text(D/2,88,'D = 4 f′',{color:violet});p.text(D,-76,'écran',{size:14});return p.done();
});
add('Focométrie','PCSI','optics','Méthode d’autocollimation','L’image se forme dans le plan de l’objet : AO = f′.',focus+' autocollimation miroir plan',()=>{
  const p=pen('Autocollimation'),f=190,h=34;p.line([-30,0],[330,0],{width:1,color:grey});p.arrow([0,0],[0,-h],{color:green,width:2.6});p.text(-10,-h,'B',{align:'end',size:14});p.text(-10,-9,'A',{align:'end',size:14});p.arrow([0,0],[0,h],{color:violet,width:2.6});p.text(-10,h,'B′',{align:'end',size:14,color:violet});
  lens(p,f,0,80);p.line([290,-80],[290,80],{width:3});for(let y=-76;y<80;y+=12) p.line([290,y+8],[299,y],{width:1,color:grey});
  const slope=h/f,yLens=-h,yMirror=yLens+slope*(290-f),yBack=yMirror+slope*(290-f);
  p.path([[0,-h],[f,yLens],[290,yMirror],[f,yBack],[0,h]],{color:red,width:1.6});p.path([[0,-h],[f,0],[290,slope*(290-f)],[f,2*slope*(290-f)],[0,h]],{color:orange,width:1.6});
  p.text(290,-96,'miroir plan',{size:14});p.line([0,100],[f,100],{arrow:'doubleFilled',width:1.4,color:blue});p.text(f/2,116,'f′',{color:blue,italic:true});return p.done();
});

/* ---------- Cycles catalytiques ---------- */
const cata='cycle catalytique catalyse organométallique complexe métal addition oxydante élimination réductrice insertion';
// nodes : [complexe, nombre d’électrons ou degré d’oxydation] ; steps : [nom, entrée, sortie].
function catalytic(name,center,nodes,steps,entry) {
  const p=pen(name),n=nodes.length,rx=190,ry=n>4?165:140,at=t=>[rx*Math.sin(t),-ry*Math.cos(t)],spot=i=>2*Math.PI*i/n;
  const boxes=nodes.map(([text,note],i)=>{const [x,y]=at(spot(i)),w=Math.max(textWidth(text,16),textWidth(note??'',12))/2+8;return {x,y,w,h:note?23:14};});
  const inside=(q,b)=>Math.abs(q[0]-b.x)<b.w+5&&Math.abs(q[1]-b.y)<b.h+5;
  steps.forEach(([label,input,output],i)=>{
    const a=spot(i),b=spot(i+1),pts=curve(at,a,b,90).filter(q=>!inside(q,boxes[i])&&!inside(q,boxes[(i+1)%n]));
    p.path(pts,{color:blue,width:2.4,arrow:true});
    const m=(a+b)/2,c=at(m),out=[Math.sin(m),-Math.cos(m)],side=Math.abs(out[0])<.3?'middle':out[0]>0?'start':'end',inner=[c[0]-out[0]*(20),c[1]-out[1]*20];
    const lines=label.split(' / ');lines.forEach((t,k)=>p.text(inner[0],inner[1]+(k-(lines.length-1)/2)*15,t,{size:13,color:grey,align:side==='middle'?'middle':side==='start'?'end':'start'}));
    // Le réactif arrive de l’extérieur, le produit repart plus loin sur le même arc.
    const flank=(text,from,into,color)=>{if(!text) return;const t=m+from*(b-a),q=at(t),o=[Math.sin(t),-Math.cos(t)],far=[q[0]+o[0]*40,q[1]+o[1]*34],near=[q[0]+o[0]*7,q[1]+o[1]*7];p.arrow(into?far:near,into?near:far,{color,width:1.8});
      p.text(far[0]+(o[0]>.3?6:o[0]<-.3?-6:0),far[1]+(o[1]<-.6?-9:o[1]>.6?10:0),text,{color,size:14,align:o[0]>.3?'start':o[0]<-.3?'end':'middle'});};
    flank(input,-.13,true,green);flank(output,.13,false,red);
  });
  nodes.forEach(([text,note],i)=>{const b=boxes[i];p.text(b.x,b.y-(note?8:0),text,{size:16,bold:true});if(note) p.text(b.x,b.y+11,note,{size:12,color:violet});});
  if(center) p.text(0,0,center,{size:15,color:violet,bold:true});
  if(entry) {const b=boxes[0];p.text(b.x,b.y-74,entry[0],{size:14});p.arrow([b.x,b.y-62],[b.x,b.y-28],{width:1.6});p.text(b.x+10,b.y-46,entry[1],{size:13,align:'start',color:red});}
  return p.done();
}
add('Cycles catalytiques','PC · PC*','chemistry','Cycle de Wilkinson · hydrogénation','Hydrogénation syn d’un alcène, rhodium(I)/rhodium(III). L = PPh₃.',cata+' Wilkinson hydrogénation rhodium alcène',()=>catalytic('Wilkinson','hydrogénation',[['[RhClL₂]','14 e⁻ · Rh(I)'],['[RhCl(H)₂L₂]','16 e⁻ · Rh(III)'],['[RhCl(H)₂(alcène)L₂]','18 e⁻ · Rh(III)'],['[RhCl(H)(alkyle)L₂]','16 e⁻ · Rh(III)']],
  [['addition / oxydante','H₂',''],['coordination','alcène',''],['insertion / migratoire','',''],['élimination / réductrice','','alcane']],['[RhClL₃]','– L']));
add('Cycles catalytiques','PC · PC*','chemistry','Cycle de Heck','Couplage d’un halogénoarène et d’un alcène, palladium(0)/palladium(II).',cata+' Heck Mizoroki palladium couplage alcène',()=>catalytic('Heck','Pd(0) / Pd(II)',[['[PdL₂]','14 e⁻ · Pd(0)'],['[Pd(Ar)(X)L₂]','16 e⁻ · Pd(II)'],['[Pd(CHR–CH₂Ar)(X)L₂]','16 e⁻ · Pd(II)'],['[Pd(H)(X)L₂]','16 e⁻ · Pd(II)']],
  [['addition / oxydante','Ar–X',''],['coordination / et insertion','CH₂=CHR',''],['β-élimination','','Ar–CH=CHR'],['élimination / réductrice','Et₃N','Et₃NH⁺, X⁻']],['[PdL₄]','– 2 L']));
add('Cycles catalytiques','PC · PC*','chemistry','Cycle de Suzuki','Couplage d’un halogénoarène et d’un acide boronique, en milieu basique.',cata+' Suzuki Miyaura palladium couplage acide boronique biaryle transmétallation',()=>catalytic('Suzuki','Pd(0) / Pd(II)',[['[PdL₂]','14 e⁻ · Pd(0)'],['[Pd(Ar)(X)L₂]','16 e⁻ · Pd(II)'],['[Pd(Ar)(OH)L₂]','16 e⁻ · Pd(II)'],['[Pd(Ar)(Ar′)L₂]','16 e⁻ · Pd(II)']],
  [['addition / oxydante','Ar–X',''],['échange / de ligand','HO⁻','X⁻'],['transmétallation','Ar′–B(OH)₂','B(OH)₃'],['élimination / réductrice','','Ar–Ar′']],['[PdL₄]','– 2 L']));
add('Cycles catalytiques','PC · PC*','chemistry','Cycle de Monsanto · acide éthanoïque','Carbonylation du méthanol, rhodium(I)/rhodium(III).',cata+' Monsanto carbonylation méthanol acide acétique rhodium',()=>catalytic('Monsanto','Rh(I) / Rh(III)',[['[RhI₂(CO)₂]⁻','16 e⁻ · Rh(I)'],['[RhI₃(CH₃)(CO)₂]⁻','18 e⁻ · Rh(III)'],['[RhI₃(COCH₃)(CO)]⁻','16 e⁻ · Rh(III)'],['[RhI₃(COCH₃)(CO)₂]⁻','18 e⁻ · Rh(III)']],
  [['addition / oxydante','CH₃I',''],['insertion / migratoire','',''],['coordination','CO',''],['élimination / réductrice','','CH₃COI']]));
export const prepaChapters=[...new Set(prepaSchemas.map(s=>s.chapter))];
