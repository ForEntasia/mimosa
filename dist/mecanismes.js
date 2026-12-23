import {blank,atom,item,merge,getBounds,graph,automaticLonePairs} from './model.js';
import {fromSmiles} from './formats.js';
import {routeArrow} from './resonance.js';
import {textWidth} from './plume.js';

// Mécanismes à flèches courbes. Une étape : espèces | flèches | texte au-dessus / au-dessous de la flèche de réaction.
// « 5>4 » : un doublet de l’atome 5 vers l’atome 4 ; « 4-6>6-1 » : d’une liaison vers une liaison voisine ;
// « 1-2>2 » : d’une liaison vers un atome ; « 1-2>3+1 » : d’une liaison vers l’atome 3 pour créer la liaison 3–1.
// Les tests recalculent chaque étape avec le moteur électronique de Mimosa.
const written=[
  ['SN2 · substitution bimoléculaire','PCSI','inversion de Walden nucléophile stéréospécifique attaque dorsale',
    'Un seul acte élémentaire : v = k[RX][Nu⁻], inversion de configuration.',`
[OH-:1] . [CH3:6][CH2:5][C:2]([CH3:7])([H:8])[Br:3] | 1>2, 2-3>3 | attaque dorsale
[OH:1][C:2]([CH3:7])([H:8])[CH2:5][CH3:6] . [Br-:3]`],
  ['SN1 · substitution monomoléculaire','PCSI','carbocation solvolyse racémisation nucléophile',
    'Première étape cinétiquement déterminante : v = k[RX]. Le carbocation est plan.',`
C[C:1](C)(C)[Br:2] | 1-2>2 | étape lente / – Br⁻
C[C+:1](C)C . [OH2:3] | 3>1 | rapide
C[C:1](C)(C)[OH+:3][H:4] . [OH2:5] | 5>4, 4-3>3 | rapide
C[C:1](C)(C)[OH:3] . [OH3+:5]`],
  ['E2 · élimination bimoléculaire','PCSI','antipériplanaire Zaïtsev base forte alcène',
    'Un seul acte élémentaire, H et Br antipériplanaires : v = k[RX][B⁻].',`
CC[O-:5] . [H:4][CH:6](C)[CH:1](C)[Br:2] | 5>4, 4-6>6-1, 1-2>2 | EtOH, Δ
C[CH:6]=[CH:1]C . CC[OH:5] . [Br-:2]`],
  ['E1 · élimination monomoléculaire','PCSI','carbocation Zaïtsev déshydratation alcène',
    'Même carbocation que la SN1. Le chauffage favorise l’élimination.',`
CC[C:1](C)(C)[Br:2] | 1-2>2 | étape lente / – Br⁻
[OH2:5] . [H:4][CH:6](C)[C+:1](C)C | 5>4, 4-6>6-1 | rapide
C[CH:6]=[C:1](C)C . [OH3+:5]`],
  ['Aldolisation en milieu basique','PC · PC*','énolate addition nucléophile carbonyle éthanal aldol',
    'Formation de l’énolate, addition sur le carbonyle, puis protonation de l’alcoolate.',`
[OH-:5] . [H:4][CH2:6][CH:1]=[O:2] | 5>4, 4-6>6-1, 1-2>2 | énolate / – H₂O
[O-:2][CH:1]=[CH2:6] . [CH:7](C)=[O:8] | 2>2-1, 1-6>7+6, 7-8>8 | addition
[O:2]=[CH:1][CH2:6][CH:7](C)[O-:8] . [H:4][OH:5] | 8>4, 4-5>5 | H₂O
[O:2]=[CH:1][CH2:6][CH:7](C)[OH:8] . [OH-:5]`],
  ['Crotonisation E1cB','PC · PC*','déshydratation aldol énone énal conjugué énolate élimination',
    'L’énolate expulse HO⁻ : le composé obtenu est conjugué.',`
[OH-:5] . [H:4][CH:6]([CH:1]=[O:2])[CH:7](C)[OH:8] | 5>4, 4-6>6-1, 1-2>2 | énolate / – H₂O
[O-:2][CH:1]=[CH:6][CH:7](C)[OH:8] | 2>2-1, 1-6>6-7, 7-8>8 | Δ
[O:2]=[CH:1][CH:6]=[CH:7]C . [OH-:8]`],
  ['Estérification de Fischer','PC · PC*','ester acide alcool addition élimination catalyse acide',
    'Addition puis élimination, catalysées par H⁺. Toutes les étapes sont renversables.',`
C[C:1](=[O:2])[OH:3] . [H:4][OH2+:5] | 2>4, 4-5>5 | protonation / – H₂O
C[C:1](=[OH+:2])[OH:3] . C[OH:6] | 6>1, 1-2>2 | addition
C[C:1]([OH:2])([OH:3])[O+:6](C)[H:7] | 3>7, 7-6>6 | transfert de proton
C[C:1]([OH:2])([OH2+:3])[O:6]C | 2>2-1, 1-3>3 | élimination
C[C:1](=[O+:2][H:8])[O:6]C . [OH2:5] | 5>8, 8-2>2 | déprotonation
C[C:1](=[O:2])[O:6]C . [OH3+:5]`],
  ['Saponification','PC · PC*','hydrolyse basique ester addition élimination carboxylate',
    'Addition puis élimination. La dernière étape, totale, déplace l’ensemble.',`
[OH-:5] . C[C:1](=[O:2])[O:3]C | 5>1, 1-2>2 | addition lente
C[C:1]([O-:2])([OH:5])[O:3]C | 2>2-1, 1-3>3 | élimination
C[C:1](=[O:2])[O:5][H:4] . C[O-:3] | 3>4, 4-5>5 | totale
C[C:1](=[O:2])[O-:5] . C[OH:3]`],
  ['Acétalisation','PCSI','acétal hémiacétal protection carbonyle catalyse acide',
    'Passage par l’hémiacétal, puis par un ion oxocarbénium. Toutes les étapes sont renversables.',`
C[CH:1]=[O:2] . [H:4][OH2+:5] | 2>4, 4-5>5 | protonation / – H₂O
C[CH:1]=[OH+:2] . C[OH:6] | 6>1, 1-2>2 | addition
C[CH:1]([OH:2])[O+:6](C)[H:7] | 2>7, 7-6>6 | transfert de proton
C[CH:1]([OH2+:2])[O:6]C | 6>6-1, 1-2>2 | départ de l’eau / – H₂O
C[CH:1]=[O+:6]C . C[OH:9] | 9>1, 1-6>6 | addition
C[CH:1]([O:6]C)[O+:9](C)[H:10] . [OH2:5] | 5>10, 10-9>9 | déprotonation
C[CH:1]([O:6]C)[O:9]C . [OH3+:5]`],
  ['Addition d’un organomagnésien','PCSI','Grignard addition nucléophile alcool aldéhyde',
    'Le carbone lié au magnésium est nucléophile. L’hydrolyse acide libère l’alcool.',`
[CH3:7][CH2:1][Mg:2][Br:8] . [CH:3](C)=[O:4] | 1-2>3+1, 3-4>4 | Et₂O / – MgBr⁺
C[CH2:1][CH:3](C)[O-:4] . [H:5][OH2+:6] | 4>5, 5-6>6 | hydrolyse acide
C[CH2:1][CH:3](C)[OH:4] . [OH2:6]`],
  ['Addition de HBr sur un alcène','PC · PC*','Markovnikov carbocation électrophile hydrohalogénation',
    'Le proton donne le carbocation le plus stable : règle de Markovnikov.',`
C[C:2](C)=[CH2:1] . [H:3][Br:4] | 1-2>3+1, 3-4>4 | étape lente
C[C+:2](C)C . [Br-:4] | 4>2 | rapide
C[C:2](C)(C)[Br:4]`],
  ['Diels-Alder · mécanisme concerté','PC · PC*','cycloaddition diène diénophile concerté',
    'Un seul acte élémentaire : trois doublets se déplacent ensemble, addition syn.',`
[CH2:1]=[CH:2][CH:3]=[CH2:4] . [CH2:5]=[CH2:6] | 1-2>2-3, 3-4>5+4, 5-6>1+6 | Δ
[CH2:1]1[CH:2]=[CH:3][CH2:4][CH2:5][CH2:6]1`]
];
export const mechanisms=written.map(([name,level,words,note,text])=>({name,level,words,note,steps:text.trim().split('\n').map(line=>{
  const [species,arrows='',notes='']=line.split('|').map(s=>s.trim()),[label,below='']=notes.split(' / ');
  return {species:species.split(' . '),arrows:arrows?arrows.split(',').map(s=>s.trim()):[],label,below};
})}));

const tilt=(d,angle)=>{
  const c=Math.cos(angle),s=Math.sin(angle);
  for(const a of d.atoms) [a.x,a.y]=[a.x*c-a.y*s,a.x*s+a.y*c];
  return d;
};
// Le diène en conformation s-cis, le diénophile en face : les atomes prennent directement leur place.
const placed={
  '[CH2:1]=[CH:2][CH:3]=[CH2:4]':{1:[0,42],2:[-36,21],3:[-36,-21],4:[0,-42]},
  '[CH2:5]=[CH2:6]':{5:[0,-21],6:[0,21]},
  '[CH3:7][CH2:1][Mg:2][Br:8]':{8:[-88,20],2:[-44,0],1:[0,20],7:[0,64]},
  // Attaque à l’opposé de Br : le produit est l’image du réactif dans un miroir vertical.
  '[CH3:6][CH2:5][C:2]([CH3:7])([H:8])[Br:3]':{2:[0,0],3:[44,0],5:[-14,-40],6:[-52,-54],7:[-30,30],8:[-2,42],up:7,down:8},
  '[OH:1][C:2]([CH3:7])([H:8])[CH2:5][CH3:6]':{2:[0,0],1:[-44,0],5:[14,-40],6:[52,-54],7:[30,30],8:[2,42],up:7,down:8},
  '[CH2:1]1[CH:2]=[CH:3][CH2:4][CH2:5][CH2:6]1':{1:[0,42],2:[-36,21],3:[-36,-21],4:[0,-42],5:[36,-21],6:[36,21]}
};
export function mechanismSpecies(smiles) {
  const d=fromSmiles(smiles),byMap=new Map(d.atoms.map(a=>[a.map,a])),spots=placed[smiles];
  // Les carbones ordinaires restent de simples sommets.
  for(const a of d.atoms) if(a.el==='C'&&!a.charge) a.h=null;
  if(spots) for(const [map,spot] of Object.entries(spots)) {
    if(Array.isArray(spot)) Object.assign(byMap.get(Number(map)),{x:spot[0],y:spot[1]});
    else {const c=byMap.get(2),b=d.bonds.find(e=>[e.a,e.b].includes(byMap.get(spot).id));Object.assign(b,{a:c.id,b:byMap.get(spot).id,stereo:map});}
  }
  // La liaison C–H que la base attaque pointe vers elle, en bas à gauche.
  else if(/^\[H:4\]\[CH/.test(smiles)) tilt(d,-.2);
  return d;
}
// Transforme « 1-2>3+1 » en départ et arrivée ancrés aux atomes et aux liaisons du dessin.
export function readArrow(code,byMap,doc) {
  const edge=(a,b)=>{
    const p=byMap.get(Number(a)),q=byMap.get(Number(b)),found=doc.bonds.find(e=>e.a===p?.id&&e.b===q?.id||e.b===p?.id&&e.a===q?.id);
    if(!found) throw Error('Liaison absente du mécanisme : '+code);
    return {kind:'bond',id:found.id};
  };
  const [from,to]=code.split('>'),id=n=>byMap.get(Number(n)).id;
  const start=from.includes('-')?edge(...from.split('-')):{kind:'pair',id:id(from),index:0};
  const end=to.includes('-')?edge(...to.split('-')):to.includes('+')?{kind:'newbond',id:id(to.split('+')[0]),other:id(to.split('+')[1])}:{kind:'atom',id:id(to)};
  return [start,end];
}
export function mechanismState(step,x=0,y=0) {
  const d=blank('');let at=x;
  step.species.forEach((smiles,i)=>{
    const part=mechanismSpecies(smiles),b=getBounds(part,0);
    if(i) at+=placed[smiles]?14:4;
    merge(d,part,at+b.w/2,y);at+=b.w;
  });
  const byMap=new Map(d.atoms.filter(a=>a.map).map(a=>[a.map,a]));
  for(const a of d.atoms) a.map=null;
  const g=graph(d),edges=new Map(d.bonds.map(b=>[b.id,b])),refs=step.arrows.map(code=>readArrow(code,byMap,d));
  for(const [start] of refs) if(start.kind==='pair') {const a=g.atoms.get(start.id);a.lonePairs=automaticLonePairs(a,g.adj.get(a.id));}
  const drawn=[];
  for(const [start,end] of refs) {
    const arrow=routeArrow(d,g,edges,start,end,drawn);
    Object.assign(arrow,{strokeSize:1.8,color:'#b3261e'});
    // Une flèche courte, d’une liaison vers son atome ou sa voisine, reste près d’elle.
    if(Math.hypot(arrow.x2-arrow.x,arrow.y2-arrow.y)<52) arrow.curveScale=44;
    drawn.push(arrow);
  }
  d.items.push(...drawn);
  return {doc:d,width:at-x,refs};
}
// Les états se suivent de gauche à droite et passent à la ligne quand la feuille est trop étroite.
export function mechanismDrawing(entry,wide=760) {
  const doc=blank(entry.name);let x=0,row=[],top=0;
  const flush=()=>{
    if(!row.length) return;
    const boxes=row.map(r=>r.doc?getBounds(r.doc,0):{y:-30,h:60});
    const high=Math.min(...boxes.map(b=>b.y)),low=Math.max(...boxes.map(b=>b.y+b.h)),shift=top-high;
    for(const r of row) {
      if(r.doc) {const b=getBounds(r.doc,0);merge(doc,r.doc,b.x+b.w/2,b.y+b.h/2+shift);}
      else doc.items.push(item('arrow',r.x,shift,{style:'forward',x2:r.x2,y2:shift,...(r.label?{text:r.label}:{}),...(r.below?{textBelow:r.below}:{})}));
    }
    top+=low-high+26;row=[];x=0;
  };
  entry.steps.forEach((step,i)=>{
    const state=mechanismState(step,0,0),label=i?entry.steps[i-1].label:'',length=i?Math.max(64,textWidth(label,13)+16):0;
    if(i&&x+length+24+state.width>wide) flush();
    if(i) {row.push({x:x+8,x2:x+8+length,label,below:entry.steps[i-1].below});x+=length+20;}
    const placedState=mechanismState(step,x,0);
    row.push(placedState);x+=placedState.width+6;
  });
  flush();
  return doc;
}
