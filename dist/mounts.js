export const mountGrid=12;

const line=(...points)=>({type:'line',points});
const polygon=(...points)=>({type:'polygon',points});
const ellipse=(x,y,rx,ry=rx)=>({type:'ellipse',x,y,rx,ry});
const text=(x,y,value,size=12)=>({type:'text',x,y,value,size});
const box=(x,y,w,h)=>polygon(x,y,x+w,y,x+w,y+h,x,y+h);
const lead=[line(-36,0,-18,0),line(18,0,36,0)];
const axial=(kind='electric')=>[[-36,0,kind],[36,0,kind]];
const vertical=(kind='support')=>[[0,-36,kind],[0,36,kind]];
const branches=(kind='electric')=>[[-36,0,kind],[36,0,kind],[0,-36,kind],[0,36,kind]];
const axialBody=(glyph,kind)=>[...lead,...glyph];
const ringMeter=label=>axialBody([ellipse(0,0,18),text(0,0,label,15)]);
const force=(x,y)=>[line(-28,0,x,y),line(x-9,y-5,x,y,x-9,y+5)];

export const mountFamilies=['Électricité','Électronique','Mécanique','Optique','Fluides','Thermique et laboratoire','Annotations'];
export const mountSymbols=new Map();
function add(key,family,name,ports,glyph,label='') {mountSymbols.set(key,{family,name,ports,glyph,label});}
const e=(key,name,glyph,label='')=>add(key,0,name,axial(),axialBody(glyph),label);
e('resistor','Résistance',[box(-18,-7,36,14)],'R');
e('variable','Résistance variable',[box(-18,-7,36,14),line(-11,13,11,-13,4,-12),line(11,-13,11,-6)],'R');
add('pot',0,'Potentiomètre',[...axial(),[0,-36,'electric']],[...lead,box(-18,-7,36,14),line(0,-36,0,-8,-4,-14),line(0,-8,4,-14)],'P');
e('capacitor','Condensateur',[line(-18,0,-5,0),line(5,0,18,0),line(-5,-13,-5,13),line(5,-13,5,13)],'C');
e('polarcap','Condensateur polarisé',[line(-18,0,-5,0),line(5,0,18,0),line(-5,-13,-5,13),line(5,-13,8,0,5,13),text(-12,-12,'+',9)],'C');
e('inductor','Bobine',[line(-18,0,-16,-7,-13,-10,-10,-7,-9,0,-7,-7,-4,-10,-1,-7,0,0,2,-7,5,-10,8,-7,9,0,11,-7,14,-10,17,-7,18,0)],'L');
e('battery','Pile',[line(-18,0,-6,0),line(6,0,18,0),line(-6,-14,-6,14),line(6,-8,6,8),text(-12,-14,'+',10)],'E');
e('cellpack','Batterie de piles',[line(-18,0,-14,0),line(13,0,18,0),line(-14,-13,-14,13),line(-5,-7,-5,7),line(4,-13,4,13),line(13,-7,13,7)]);
for(const [key,name,label] of [['dc','Source continue','±'],['ac','Générateur sinusoïdal','∿'],['current','Source de courant','→'],['ammeter','Ampèremètre','A'],['voltmeter','Voltmètre','V'],['ohmmeter','Ohmmètre','Ω'],['motor','Moteur','M'],['generator','Alternateur','G']]) add(key,0,name,axial(),ringMeter(label));
e('bulb','Lampe',[ellipse(0,0,17),line(-12,-12,12,12),line(-12,12,12,-12)]);
e('fuse','Fusible',[box(-18,-6,36,12),line(-18,0,18,0)],'F');
e('open','Interrupteur ouvert',[ellipse(-15,0,2),ellipse(15,0,2),line(-18,0,-15,0,12,-14),line(15,0,18,0)]);
e('closed','Interrupteur fermé',[line(-18,0,18,0),ellipse(-15,0,2),ellipse(15,0,2)]);
add('earth',0,'Masse électrique',[[0,-24,'electric']],[line(0,-24,0,0),line(-13,0,13,0),line(-8,5,8,5),line(-4,10,4,10)]);
for(const [key,name,kind] of [['node','Jonction électrique','electric'],['tee','Raccord en T','tube'],['bus','Nœud de signal','signal'],['fulcrum','Raccord mécanique','support']]) {
  add(key,kind==='electric'?0:kind==='tube'?4:kind==='signal'?1:2,name,branches(kind),[line(-36,0,36,0),line(0,-36,0,36),ellipse(0,0,3)]);
}
add('meter',0,'Oscilloscope',[[-36,0,'electric'],[36,0,'electric']],[...lead,box(-18,-14,36,28),line(-13,4,-7,4,-7,-5,0,-5,0,4,8,4,8,-5,13,-5)],'CH1');
const diodeGlyph=[line(-18,0,-10,0),polygon(-10,-10,-10,10,9,0),line(9,-11,9,11),line(9,0,18,0)];
add('diode',1,'Diode',axial(),axialBody(diodeGlyph),'D');
add('led',1,'LED',axial(),axialBody([...diodeGlyph,line(3,-11,15,-23,10,-22),line(12,-10,24,-22,19,-21)]),'DEL');
add('zener',1,'Diode Zener',axial(),axialBody([...diodeGlyph,line(5,-14,9,-11),line(9,11,13,14)]),'Z');
add('photo',1,'Photodiode',axial(),axialBody([...diodeGlyph,line(11,-23,-1,-12,4,-12),line(20,-22,8,-11,13,-11)]),'D');
add('opamp',1,'Amplificateur opérationnel',[[-36,-12,'electric'],[-36,12,'electric'],[36,0,'electric']],
  [polygon(-18,-24,-18,24,24,0),line(-36,-12,-18,-12),line(-36,12,-18,12),line(24,0,36,0),text(-11,-12,'−'),text(-11,12,'+')],'ALI');
for(const [key,name,label] of [['and','Porte ET','&'],['or','Porte OU','≥1'],['xor','Porte OU exclusif','=1'],['nand','Porte NON-ET','&○'],['nor','Porte NON-OU','≥1○']]) {
  add(key,1,name,[[-36,-12,'signal'],[-36,12,'signal'],[36,0,'signal']],[box(-18,-20,36,40),line(-36,-12,-18,-12),line(-36,12,-18,12),line(18,0,36,0),text(0,0,label)]);
}
for(const [key,name,label] of [['integrator','Intégrateur','∫'],['derivator','Dérivateur','d/dt'],['gain','Amplification','K'],['filter','Filtre','H(s)'],['transfer','Bloc de transfert','G(s)'],['sum','Somme','Σ'],['not','Porte NON','1○']]) {
  add(key,1,name,axial('signal'),axialBody([box(-18,-15,36,30),text(0,0,label)]));
}
for(const [key,name,arrow] of [['npn','Transistor NPN',true],['pnp','Transistor PNP',false],['mos','MOSFET',null]]) {
  const edge=arrow===null?[]:arrow?[line(14,9,20,16,13,15),line(20,16,18,9)]:[line(18,15,12,9,19,10),line(12,9,14,16)];
  add(key,1,name,[[-36,0,'electric'],[24,-36,'electric'],[24,36,'electric']],
    [ellipse(6,0,21),line(-36,0,-4,0),line(-4,-13,-4,13),line(2,-13,2,13),line(2,-8,24,-19,24,-36),line(2,8,24,19,24,36),...edge],'Q');
}
add('transformer',1,'Transformateur',[[-36,-12,'electric'],[-36,12,'electric'],[36,-12,'electric'],[36,12,'electric']],
  [line(-36,-12,-9,-12,-4,-8,-9,-4,-4,0,-9,4,-4,8,-9,12,-36,12),line(36,-12,9,-12,4,-8,9,-4,4,0,9,4,4,8,9,12,36,12),line(-1,-18,-1,18),line(1,-18,1,18)],'T');
const mechanical=(key,name,glyph,label='')=>add(key,2,name,axial('support'),glyph,label);
mechanical('block','Solide / masse',[box(-22,-17,44,34),line(-36,0,-22,0),line(22,0,36,0)],'m');
mechanical('spring','Ressort',[line(-36,0,-24,0,-19,-10,-12,10,-5,-10,2,10,9,-10,16,10,23,0,36,0)],'k');
mechanical('damper','Amortisseur',[line(-36,0,-7,0),line(-7,-12,-7,12),line(-13,-12,14,-12,14,12,-13,12),line(14,0,36,0)],'α');
mechanical('rod','Tige rigide',[line(-36,-3,36,-3),line(-36,3,36,3)]);
mechanical('rope','Corde',[line(-36,0,36,0)]);
mechanical('lever','Levier',[line(-36,0,36,0),polygon(0,1,-10,18,10,18)]);
mechanical('axis','Glissière',[box(-18,-10,36,20),line(-36,0,36,0),line(-25,13,25,13)]);
add('force',2,'Vecteur force',[[ -36,0,'support']],[line(-36,0,-28,0),...force(31,0)],'F⃗');
add('velocity',2,'Vecteur vitesse',[[-36,0,'support']],[line(-36,0,-28,0),...force(31,0)],'v⃗');
add('weight',2,'Poids',[[0,-36,'support']],[line(0,-36,0,22,-5,13),line(0,22,5,13)],'P⃗');
add('pivot',2,'Pivot / palier',vertical(),[line(0,-36,0,-7),ellipse(0,0,7),polygon(0,7,-13,25,13,25),line(-16,25,16,25),line(0,25,0,36)]);
add('pulley',2,'Poulie',[[-24,36,'support'],[24,36,'support'],[0,-36,'support']],
  [ellipse(0,0,22),ellipse(0,0,4),line(0,-36,0,-22),line(-24,0,-24,36),line(24,0,24,36)]);
add('pendulum',2,'Pendule simple',[[0,-36,'support']],[line(-15,-24,15,-24),line(0,-36,0,-24,17,14),ellipse(20,20,8)]);
add('incline',2,'Plan incliné',[[0,24,'support']],[polygon(-30,20,30,20,30,-21),line(-15,20,-7,26),line(0,20,8,26),line(15,20,23,26)]);
add('gear',2,'Engrenage',axial('support'),[ellipse(0,0,19),ellipse(0,0,6),...Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return line(19*Math.cos(a),19*Math.sin(a),24*Math.cos(a),24*Math.sin(a));})]);
const optical=(key,name,glyph,label='')=>add(key,3,name,axial('optical'),glyph,label);
optical('converge','Lentille convergente',[line(0,-28,0,28),line(-5,-21,0,-28,5,-21),line(-5,21,0,28,5,21)],'L');
optical('diverge','Lentille divergente',[line(0,-28,0,28),line(-5,-28,0,-21,5,-28),line(-5,28,0,21,5,28)],'L');
optical('mirror','Miroir plan',[line(0,-25,0,25),...[-19,-10,-1,8,17].map(y=>line(0,y,8,y-6))]);
optical('concave','Miroir concave',[line(8,-27,1,-18,-3,-9,-4,0,-3,9,1,18,8,27),line(1,-16,11,-20),line(-3,0,7,-4),line(1,16,11,12)]);
optical('screen','Écran',[line(0,-25,0,25),line(5,-25,5,25),line(6,-18,12,-22),line(6,-7,12,-11),line(6,4,12,0)]);
optical('slit','Fente',[line(0,-26,0,-5),line(0,5,0,26),line(5,-26,5,-5),line(5,5,5,26)]);
optical('doubleSlit','Fentes de Young',[line(0,-26,0,-10),line(0,-6,0,6),line(0,10,0,26),line(5,-26,5,-10),line(5,-6,5,6),line(5,10,5,26)]);
optical('grating','Réseau de diffraction',[line(0,-25,0,25),...[-20,-12,-4,4,12,20].map(y=>line(-5,y,5,y))],'N');
optical('prism','Prisme',[polygon(-20,17,20,17,0,-22)]);
optical('polarizer','Polariseur',[ellipse(0,0,17,23),line(-12,11,11,-11),line(-12,1,3,-14),line(-1,15,13,1)],'P');
optical('fiber','Fibre optique',[line(-36,-5,-14,-5,4,5,36,5),line(-36,5,-14,5,4,15,36,15)]);
add('laser',3,'Laser',[[36,0,'optical']],[box(-25,-11,42,22),line(17,0,31,0,26,-4),line(31,0,26,4)],'LASER');
add('beam',3,'Séparatrice',[[-36,0,'optical'],[36,0,'optical'],[0,-36,'optical'],[0,36,'optical']],[box(-16,-16,32,32),line(-16,16,16,-16)]);
const fluid=(key,name,glyph,label='')=>add(key,4,name,axial('tube'),[...lead,...glyph],label);
fluid('pipe','Conduite',[line(-18,0,18,0)]);
fluid('valve','Vanne',[polygon(-18,-10,-18,10,18,-10,18,10),line(0,0,0,-20),line(-7,-20,7,-20)]);
fluid('pump','Pompe',[ellipse(0,0,18),polygon(-7,-8,-7,8,9,0)],'P');
fluid('turbine','Turbine',[ellipse(0,0,18),line(0,-13,0,13),line(-10,-7,10,7),line(-10,7,10,-7)],'T');
fluid('manometer','Manomètre',[ellipse(0,0,18),text(0,0,'p')]);
fluid('filterfluid','Filtre / membrane',[box(-18,-11,36,22),line(-6,-10,-6,10),line(0,-10,0,10),line(6,-10,6,10)]);
fluid('nozzle','Tuyère',[line(-18,-14,0,-5,18,-14),line(-18,14,0,5,18,14)]);
fluid('piston','Piston',[box(-18,-15,36,30),line(-5,-15,-5,15),line(-5,0,18,0)],'S');
add('tank',4,'Réservoir',[[0,36,'tube']], [line(-24,-20,-24,25,24,25,24,-20),line(-24,2,24,2),line(0,25,0,36)]);
add('utube',4,'Tube en U',[[-24,-36,'tube'],[24,-36,'tube']],
  [line(-24,-36,-24,16,-16,24,16,24,24,16,24,-36),line(-17,-31,-17,14,-12,17,12,17,17,14,17,-31)]);
add('beaker',5,'Bécher',[],[line(-25,-21,-21,24,21,24,25,-21),line(-23,4,23,4),line(11,-12,20,-12),line(12,-4,20,-4)]);
add('flask',5,'Erlenmeyer',[[0,-36,'tube']],[line(0,-36,0,-26),line(-8,-26,-8,-8,-25,23,25,23,8,-8,8,-26,-8,-26),line(-17,10,17,10)]);
add('burette',5,'Burette',[[0,36,'tube']],[box(-6,-28,12,42),line(0,14,0,36),line(-12,19,12,19),...[-19,-12,-5,2].map(y=>line(-6,y,0,y))]);
add('thermometer',5,'Thermomètre',[[0,36,'thermal']],[box(-5,-24,10,36),ellipse(0,17,8),line(0,-18,0,17),line(0,25,0,36)],'T');
add('heater',5,'Plaque chauffante',[[0,-36,'thermal']],[box(-24,-9,48,18),line(-16,0,16,0),line(0,-36,0,-9)],'P');
add('bath',5,'Bain thermostaté',vertical('thermal'),[box(-26,-13,52,30),line(-26,-2,26,-2),line(0,-36,0,-13),line(0,17,0,36)],'T');
add('thermalres',5,'Résistance thermique',axial('thermal'),axialBody([box(-18,-8,36,16)]),'Rth');
add('wall',5,'Paroi',axial('thermal'),[box(-10,-24,20,48),line(-36,0,-10,0),line(10,0,36,0),line(-10,16,10,-4),line(-10,3,10,-17)]);
add('exchanger',5,'Échangeur',[...axial('tube'),[0,-36,'thermal'],[0,36,'thermal']],
  [...lead,box(-20,-20,40,40),line(-13,10,-5,-10,5,10,13,-10),line(0,-36,0,-20),line(0,20,0,36)]);
add('arrow',6,'Flèche',[],force(32,0));
add('axes',6,'Repère x, y',[],[line(-19,16,24,16,18,12),line(24,16,18,20),line(-19,16,-19,-22,-23,-16),line(-19,-22,-15,-16),text(24,5,'x'),text(-9,-19,'y')]);
add('annotation',6,'Texte',[],[],'Légende');
add('custom',6,'Bloc générique à quatre ports',branches('signal'),
  [box(-23,-21,46,42),line(-36,0,-23,0),line(23,0,36,0),line(0,-36,0,-21),line(0,21,0,36)],'Système');

add('switcher',0,'Inverseur électrique',[[-36,0,'electric'],[36,-12,'electric'],[36,12,'electric']],
  [line(-36,0,-12,0,14,-12),line(17,-12,36,-12),line(17,12,36,12),ellipse(16,-12,2),ellipse(16,12,2)]);
add('wattmeter',0,'Wattmètre',axial(),ringMeter('W'));
add('charge',2,'Charge ponctuelle',[],[ellipse(0,0,10),text(0,0,'+',14)],'q');
add('field',2,'Champ uniforme',[],[-13,0,13].flatMap(y=>[line(-28,y,28,y,20,y-5),line(28,y,20,y+5)]),'E⃗');
add('magnet',2,'Aimant N–S',[],[box(-25,-13,50,26),line(0,-13,0,13),text(-12,0,'N'),text(12,0,'S')]);
add('bench',2,'Rail / banc horizontal',[],[line(-32,-2,32,-2),line(-32,4,32,4),...[-24,-12,0,12,24].map(x=>line(x,4,x-5,10))]);
add('projectile',2,'Trajectoire parabolique',[],[line(-30,20,-21,6,-13,-4,-4,-11,5,-12,14,-9,24,1,32,16)]);
add('wave',6,'Onde sinusoïdale',[],[line(-32,0,-26,-8,-20,-12,-14,-8,-8,0,-2,8,4,12,10,8,16,0,22,-8,28,-12,34,-8)]);
optical('iris','Diaphragme iris',[ellipse(0,0,16,25),ellipse(0,0,5)]);
optical('objective','Objectif optique',[box(-15,-20,30,40),line(-6,-20,-6,20),line(6,-20,6,20)],'Obj.');
add('detectorLight',3,'Capteur optique',[[-36,0,'optical'],[36,0,'signal']],[...lead,box(-18,-16,36,32),text(0,0,'I')]);
add('pressureTap',4,'Prise de pression',[[-36,0,'tube'],[36,0,'tube'],[0,-36,'tube']],[line(-36,0,36,0),line(0,0,0,-36),ellipse(0,0,3)]);
add('stirrer',5,'Agitateur magnétique',[[0,-36,'thermal']],[box(-24,-8,48,20),ellipse(16,2,3),line(0,-36,0,-8),ellipse(0,-16,8,2)]);
add('condenser',5,'Réfrigérant',[...vertical('tube'),[36,-12,'tube'],[36,12,'tube']],
  [line(0,-36,0,36),box(-11,-22,22,44),line(11,-12,36,-12),line(11,12,36,12)]);
add('retort',5,'Ballon à distiller',[[0,-36,'tube'],[36,-12,'tube']],[ellipse(0,5,21),line(-6,-15,-6,-30,6,-30,6,-15),line(0,-36,0,-30),line(6,-12,36,-12)]);
add('probe',6,'Point de mesure',[],[ellipse(0,0,7),line(-11,0,11,0),line(0,-11,0,11)],'A');

export const mountKinds={electric:'Électrique',tube:'Fluide',optical:'Optique',support:'Mécanique',thermal:'Thermique',signal:'Signal'};
export const blankMount=()=>({nodes:[],links:[]});
const bounded=n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<100000;
const goodId=s=>typeof s==='string'&&/^[\w-]{1,96}$/.test(s);
export const gridCoordinate=n=>Math.round(n/mountGrid)*mountGrid;
export function validateMount(data) {
  function assert(test) {if(!test) throw Error('Montage invalide.');}
  assert(Array.isArray(data?.nodes)&&Array.isArray(data?.links)&&data.nodes.length<=400&&data.links.length<=900);
  const known=new Map(),edges=new Set();
  const nodes=data.nodes.map(n=>{
    assert(n&&goodId(n.id)&&!known.has(n.id)&&mountSymbols.has(n.key)&&bounded(n.x)&&bounded(n.y)&&[0,1,2,3].includes(n.turn)&&
      typeof n.label==='string'&&n.label.length<=100&&
      (n.portType==null||n.key==='custom'&&Object.hasOwn(mountKinds,n.portType)));
    const copy={id:n.id,key:n.key,x:n.x,y:n.y,turn:n.turn,label:n.label,...(n.portType?{portType:n.portType}:{})};
    known.set(n.id,copy);return copy;
  });
  const point=ref=>{
    const n=known.get(ref?.id);
    assert(n&&Number.isInteger(ref.port)&&mountSymbols.get(n.key).ports[ref.port]);
    return {id:ref.id,port:ref.port};
  };
  const links=data.links.map(l=>{
    assert(l&&goodId(l.id)&&!known.has(l.id));known.set(l.id,null);
    const a=point(l.a),b=point(l.b),key=edgeKey(a,b);
    assert(a.id!==b.id&&!edges.has(key)&&portKind(known.get(a.id),a.port)===portKind(known.get(b.id),b.port));
    edges.add(key);
    return {id:l.id,a,b};
  });
  return {nodes,links};
}
export function quarter(x,y,turn) {
  switch(turn) {case 1:return [-y,x];case 2:return [-x,-y];case 3:return [y,-x];default:return [x,y];}
}
function portKind(n,i) {return n.portType??mountSymbols.get(n.key).ports[i]?.[2];}
export function mountPort(n,index) {
  const [x,y,nominal]=mountSymbols.get(n.key).ports[index];
  const kind=n.portType??nominal;
  const [a,b]=quarter(x,y,n.turn);
  return {x:n.x+a,y:n.y+b,dx:Math.sign(a),dy:Math.sign(b),kind,id:n.id,port:index};
}
const edgeKey=(a,b)=>[`${a.id}:${a.port}`,`${b.id}:${b.port}`].sort().join('|');
export function connectMount(data,a,b,id) {
  const first=data.nodes.find(n=>n.id===a.id),next=data.nodes.find(n=>n.id===b.id);
  if(!first||!next||first===next) throw Error('Choisis deux bornes de composants distincts.');
  if(!mountSymbols.get(first.key).ports[a.port]||!mountSymbols.get(next.key).ports[b.port]||portKind(first,a.port)!==portKind(next,b.port)) throw Error('Ces deux bornes ne transportent pas le même type de liaison.');
  const newLink={id,a:{id:a.id,port:a.port},b:{id:b.id,port:b.port}},key=edgeKey(a,b);
  if(data.links.some(link=>edgeKey(link.a,link.b)===key)) return data;
  return {...data,links:[...data.links,newLink]};
}
export function snapMount(data,node,magnet=true) {
  const draft={...node,x:gridCoordinate(node.x),y:gridCoordinate(node.y)};
  let best=null,smallest=18;
  if(magnet) for(const [index] of mountSymbols.get(node.key).ports.entries()) {
    const a=mountPort(draft,index);
    for(const n of data.nodes) {
      if(n.id===node.id) continue;
      for(const [i] of mountSymbols.get(n.key).ports.entries()) {
        const b=mountPort(n,i);
        if(a.kind!==b.kind||a.dx!==-b.dx||a.dy!==-b.dy) continue;
        const distance=Math.hypot(a.x-b.x,a.y-b.y);
        if(distance>=smallest) continue;
        smallest=distance;
        best={a,b,node:{...draft,x:draft.x+b.x-a.x,y:draft.y+b.y-a.y}};
      }
    }
  }
  return best??{node:draft,a:null,b:null};
}
export function routeMount(a,b,obstacles=[]) {
  if(a.x===b.x&&a.y===b.y) return [[a.x,a.y]];
  if(a.kind==='optical') return [[a.x,a.y],[b.x,b.y]];
  const start=[a.x,a.y],finish=[b.x,b.y],p=[a.x+12*a.dx,a.y+12*a.dy],q=[b.x+12*b.dx,b.y+12*b.dy];
  const lines=[[p,[q[0],p[1]],q],[p,[p[0],q[1]],q]];
  const mids=[gridCoordinate((p[0]+q[0])/2),gridCoordinate((p[1]+q[1])/2)];
  const xs=[mids[0],Math.min(p[0],q[0])-36,Math.max(p[0],q[0])+36];
  const ys=[mids[1],Math.min(p[1],q[1])-36,Math.max(p[1],q[1])+36];
  const minX=Math.min(p[0],q[0])-130,maxX=Math.max(p[0],q[0])+130;
  const minY=Math.min(p[1],q[1])-130,maxY=Math.max(p[1],q[1])+130;
  const walls=obstacles.filter(n=>n.x>minX&&n.x<maxX&&n.y>minY&&n.y<maxY)
    .map(n=>({x:n.x,y:n.y,ext:mountExtent(n)}));
  for(const n of walls.slice(0,24)) {
    const [rx,ry]=n.ext;
    xs.push(gridCoordinate(n.x-rx-14),gridCoordinate(n.x+rx+14));
    ys.push(gridCoordinate(n.y-ry-14),gridCoordinate(n.y+ry+14));
  }
  for(const x of new Set(xs)) lines.push([p,[x,p[1]],[x,q[1]],q]);
  for(const y of new Set(ys)) lines.push([p,[p[0],y],[q[0],y],q]);
  const obstaclePenalty=(u,v)=>{
    const x0=Math.min(u[0],v[0]),x1=Math.max(u[0],v[0]),y0=Math.min(u[1],v[1]),y1=Math.max(u[1],v[1]);
    return walls.reduce((sum,n)=>{
      const [rx,ry]=n.ext,margin=4;
      return sum+(x0<n.x+rx+margin&&x1>n.x-rx-margin&&y0<n.y+ry+margin&&y1>n.y-ry-margin?1500:0);
    },0);
  };
  const score=points=>points.slice(1).reduce((s,v,i)=>{
    const u=points[i];
    return s+Math.abs(v[0]-u[0])+Math.abs(v[1]-u[1])+obstaclePenalty(u,v);
  },points.length*2);
  let best=null,penalty=Infinity;
  for(const route of lines) {
    const distinct=[start,...route,finish].filter((v,i,seq)=>!i||v[0]!==seq[i-1][0]||v[1]!==seq[i-1][1]);
    const path=distinct.filter((q,i,seq)=>{
      if(!i||i===seq.length-1) return true;
      const p=seq[i-1],r=seq[i+1];
      return !((p[0]===q[0]&&q[0]===r[0]&&(q[1]-p[1])*(r[1]-q[1])>0)||
        (p[1]===q[1]&&q[1]===r[1]&&(q[0]-p[0])*(r[0]-q[0])>0));
    });
    const value=score(path);
    if(value<penalty) {best=path;penalty=value;}
  }
  return best;
}
function mountExtent(n) {
  const {glyph}=mountSymbols.get(n.key);
  let w=16,h=10;
  for(const shape of glyph) {
    if(shape.points) for(let i=0;i<shape.points.length;i+=2) {
      w=Math.max(w,Math.abs(shape.points[i]));h=Math.max(h,Math.abs(shape.points[i+1]));
    }
    else if(shape.type==='ellipse') {w=Math.max(w,Math.abs(shape.x)+shape.rx);h=Math.max(h,Math.abs(shape.y)+shape.ry);}
  }
  return n.turn%2?[h,w]:[w,h];
}
export function mountBounds(data) {
  if(!data.nodes.length) return {x:0,y:0,w:1,h:1};
  let x=Infinity,y=Infinity,x2=-Infinity,y2=-Infinity;
  const include=(a,b)=>{x=Math.min(x,a);y=Math.min(y,b);x2=Math.max(x2,a);y2=Math.max(y2,b);};
  for(const n of data.nodes) {
    const [w,h]=mountExtent(n),label=n.label.length*3.8;
    include(n.x-w-10,n.y-h-14);include(n.x+w+10,n.y+h+14);
    if(n.label) {
      const t=mountLabelPosition(n);
      include(t.x-(t.anchor==='middle'?label:0)-8,t.y-12);
      include(t.x+(t.anchor==='middle'?label:label*2)+8,t.y+12);
    }
    for(const [index] of mountSymbols.get(n.key).ports.entries()) {
      const p=mountPort(n,index);include(p.x-10,p.y-10);include(p.x+10,p.y+10);
    }
  }
  const known=new Map(data.nodes.map(n=>[n.id,n]));
  for(const l of data.links) for(const [a,b] of mountLinkPath(l,data,known)) {include(a-8,b-8);include(a+8,b+8);}
  return {x,y,w:x2-x,h:y2-y};
}
export function mountLinkPath(link,data,known=new Map(data.nodes.map(n=>[n.id,n]))) {
  const a=mountPort(known.get(link.a.id),link.a.port),b=mountPort(known.get(link.b.id),link.b.port);
  return routeMount(a,b,data.nodes.filter(n=>![a.id,b.id].includes(n.id)));
}
export function mountLabelPosition(node) {
  const [w,h]=mountExtent(node);
  const inline=mountSymbols.get(node.key).ports.some(([x,y])=>{const [a,b]=quarter(x,y,node.turn);return Math.abs(a)<9&&b>0;});
  return inline&&node.key!=='annotation'?{x:node.x+w*.62+10,y:node.y,anchor:'start'}:
    {x:node.x,y:node.y+(node.key==='annotation'?0:h+15),anchor:'middle'};
}

export const mountTemplates=[
  {name:'Diviseur de tension',nodes:[['dc',192,180,3,'E'],['resistor',312,108,0,'R₁'],['resistor',432,180,1,'R₂'],['earth',312,300,0,'']],
    links:[[0,1,1,0],[1,1,2,0],[2,1,3,0],[0,0,3,0]]},
  {name:'Circuit RLC série',nodes:[['ac',180,204,3,'u(t)'],['resistor',300,108,0,'R'],['inductor',432,108,0,'L'],['capacitor',540,204,1,'C'],['earth',360,336,0,'']],
    links:[[0,1,1,0],[1,1,2,0],[2,1,3,0],[3,1,4,0],[4,0,0,0]]},
  {name:'Masse–ressort–amortisseur',nodes:[['spring',240,132,0,'k'],['damper',240,252,0,'α'],['block',408,192,0,'m'],['fulcrum',132,192,0,'']],
    links:[[3,2,0,0],[3,3,1,0],[0,1,2,0],[1,1,2,0]]},
  {name:'Banc avec lentille',nodes:[['laser',144,192,0,''],['slit',264,192,0,'Fente'],['converge',408,192,0,'L'],['screen',552,192,0,'Écran']],
    links:[[0,0,1,0],[1,1,2,0],[2,1,3,0]]},
  {name:'Boucle hydraulique',nodes:[['tank',240,108,0,'Cuve'],['pump',240,228,0,'Pompe'],['valve',408,228,0,'Vanne'],['manometer',480,108,0,'p']],
    links:[[0,0,1,0],[1,1,2,0],[2,1,3,1],[3,0,0,0]]},
  {name:'Chaîne de traitement',nodes:[['custom',144,180,0,'Capteur'],['gain',276,180,0,'Gain'],['filter',408,180,0,'Filtre'],['custom',540,180,0,'Acquisition']],
    links:[[0,1,1,0],[1,1,2,0],[2,1,3,0]]},
  {name:'Filtre RC passe-bas',nodes:[['ac',132,180,3,'uₑ'],['resistor',276,96,0,'R'],['capacitor',432,180,1,'C'],['earth',276,288,0,''],['voltmeter',564,180,1,'uₛ']],
    links:[[0,1,1,0],[1,1,2,0],[2,1,3,0],[0,0,3,0],[4,0,2,0],[4,1,3,0]]},
  {name:'Montage inverseur à ALI',nodes:[['resistor',156,216,0,'R₁'],['opamp',312,228,0,'ALI'],['resistor',300,96,0,'R₂'],['earth',204,324,0,'']],
    links:[[0,1,1,0],[1,0,2,0],[2,1,1,2],[1,1,3,0]]},
  {name:'Diffraction par une fente',nodes:[['laser',120,192,0,''],['slit',264,192,0,'a'],['screen',540,192,0,'Écran']],
    links:[[0,0,1,0],[1,1,2,0]]},
  {name:'Distillation de laboratoire',nodes:[['heater',144,240,0,'Chauffage'],['retort',144,156,0,'Ballon'],['condenser',288,144,1,'Eau'],['flask',444,204,0,'Collecteur']],
    links:[[1,1,2,1],[2,0,3,0]]},
  {name:'Chaîne thermique',nodes:[['heater',180,204,1,'Source'],['thermalres',312,204,0,'Rth'],['bath',468,204,3,'Bain'],['thermometer',600,204,1,'T']],
    links:[[0,0,1,0],[1,1,2,0],[2,1,3,0]]}
];
export function instantiateMount(template,makeId) {
  const nodes=template.nodes.map(([key,x,y,turn,label])=>({id:makeId(),key,x,y,turn,label}));
  const links=template.links.map(([n,port,m,target])=>({id:makeId(),a:{id:nodes[n].id,port},b:{id:nodes[m].id,port:target}}));
  return validateMount({nodes,links});
}
