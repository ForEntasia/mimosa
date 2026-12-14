import {atom,bond,item,ring,blank,merge} from './model.js';
import {fromSmiles} from './formats.js';
import {bondLength} from './geometry.js';

export function aspirin() {
  const d=ring(6,false,0,20,bondLength,0);
  d.title='Acide acétylsalicylique';
  d.bonds.forEach((b,i)=>{ b.order=i%2===0?2:1; });
  function add(parent,degrees,el='C',order=1) {
    const phi=degrees*Math.PI/180,length=bondLength;
    const a=atom(parent.x+length*Math.cos(phi),parent.y+length*Math.sin(phi),el);
    d.atoms.push(a);d.bonds.push(bond(parent,a,order));return a;
  }
  const carbox=add(d.atoms[0],0);
  add(carbox,-60,'O',2);
  add(carbox,60,'O');
  const bridge=add(d.atoms[5],-60,'O');
  const acetyl=add(bridge,-120);
  add(acetyl,-60,'O',2);
  add(acetyl,180);
  return d;
}
function pathway() {
  const d=blank('Voie métabolique simplifiée');
  d.items.push(item('node',-195,0,{text:'Glucose'}),item('arrow',-146,0,{style:'forward',x2:-70,y2:0}),
    item('node',0,0,{text:'Pyruvate'}),item('arrow',65,0,{style:'forward',x2:133,y2:0}),item('node',201,0,{text:'Lactate'}),
    item('text',-140,-24,{text:'Glycolyse'}));
  return d;
}
function reaction() {
  const d=blank('Schéma réactionnel');
  merge(d,fromSmiles('CCO'),-139,-2);
  merge(d,fromSmiles('CC=O'),139,-2);
  d.items.push(item('arrow',-58,0,{x2:58,y2:0,style:'forward'}),item('text',-45,-25,{text:'Oxydation'}));
  return d;
}
function tlcPlate() {
  const d=blank('Plaque de CCM');
  const shape=(style,x,y,x2,y2)=>d.items.push(item('shape',x,y,{style,x2,y2}));
  const text=(x,y,label)=>d.items.push(item('text',x,y,{text:label}));
  shape('rectangle',-105,-145,115,137);shape('line',-105,102,115,102);shape('line',-105,-118,115,-118);
  for(const [x,y] of [[-60,42],[-60,-49],[-4,-52],[62,38],[62,-47],[62,-92]]) shape('ellipse',x-11,y-6,x+11,y+6);
  text(127,-118,'Front du solvant');text(127,102,'Ligne de dépôt');
  text(-72,120,'A');text(-15,120,'B');text(48,120,'A+B');
  return d;
}
function reflux() {
  const d=blank('Montage à reflux');
  const shape=(style,x,y,x2,y2)=>d.items.push(item('shape',x,y,{style,x2,y2}));
  const line=(x,y,x2,y2)=>shape('line',x,y,x2,y2);
  const text=(x,y,label)=>d.items.push(item('text',x,y,{text:label}));
  shape('rectangle',-20,-128,20,45);line(-7,-139,-7,65);line(7,-139,7,65);
  shape('ellipse',-47,53,47,146);line(-35,111,35,111);
  shape('rectangle',-57,152,57,177);
  line(-20,-103,-55,-103);line(20,25,55,25);
  d.items.push(item('arrow',-54,-103,{x2:-120,y2:-103,style:'forward'}),
    item('arrow',108,25,{x2:57,y2:25,style:'forward'}));
  text(-213,-123,'Sortie d’eau');text(75,5,'Entrée d’eau');text(42,-67,'Réfrigérant');
  text(72,106,'Ballon');text(72,166,'Chauffage');
  return d;
}
const cycleTemplate=n=>ring(n,false,0,0,bondLength/(2*Math.sin(Math.PI/n)),-Math.PI/2+Math.PI/n);
function benzene() {
  const d=cycleTemplate(6);
  d.bonds.forEach((b,index)=>{b.order=index%2===0?2:1;});
  return d;
}
function butanol(clockwise) {
  const d=blank(`(${clockwise?'R':'S'})-butan-2-ol`),side=clockwise?1:-1;
  const c=atom(0,0),o=atom(0,-42,'O'),h=atom(0,42,'H');
  const short=atom(-side*36,21),long=atom(side*36,21),end=atom(side*72,0);
  d.atoms.push(c,o,h,short,long,end);
  d.bonds.push(bond(c,o),bond(c,h,1,'down'),bond(c,short),bond(c,long),bond(long,end));
  return d;
}
function butene(sameSide) {
  const d=blank(`(${sameSide?'Z':'E'})-but-2-ène`);
  const l=atom(-21,0),r=atom(21,0),a=atom(-42,-36),b=atom(42,sameSide?-36:36);
  d.atoms.push(l,r,a,b);
  d.bonds.push(bond(l,r,2),bond(l,a),bond(r,b));
  return d;
}
function methylpentenol() {
  const d=blank('(2R,3R)-3-méthylpent-4-én-2-ol');
  const c1=atom(-72,0),c2=atom(-36,21),c3=atom(0,0),c4=atom(36,21),c5=atom(72,0);
  const methyl=atom(0,-42),oxygen=atom(-36,63,'O');
  d.atoms.push(c1,c2,c3,c4,c5,methyl,oxygen);
  d.bonds.push(bond(c1,c2),bond(c2,c3),bond(c3,c4),bond(c4,c5,2),bond(c3,methyl,1,'down'),bond(c2,oxygen,1,'down'));
  return d;
}
export const templates=[
  ['Benzène','Cycle aromatique',benzene],
  ['Cyclohexane','Cycle saturé',()=>cycleTemplate(6)],
  ['Cyclopentane','Cycle saturé',()=>cycleTemplate(5)],
  ['Pyridine','Hétérocycle',()=>fromSmiles('n1ccccc1')],
  ['Acide acétique','Acide carboxylique',()=>fromSmiles('CC(=O)O')],
  ['Éthanol','Alcool',()=>fromSmiles('CCO')],
  ['Acétone','Cétone',()=>fromSmiles('CC(=O)C')],
  ['Glycine','Acide aminé',()=>fromSmiles('NCC(=O)O')],
  ['Aspirine','Molécule de démonstration',aspirin],
  ['Eau','Doublets et liaisons O–H',()=>{
    const d=blank('Eau');
    const angle=52.25*Math.PI/180;
    const dx=bondLength*Math.sin(angle),dy=bondLength*Math.cos(angle);
    const o=atom(0,0,'O'),h1=atom(-dx,dy,'H'),h2=atom(dx,dy,'H');
    d.atoms.push(o,h1,h2);d.bonds.push(bond(o,h1),bond(o,h2));
    return d;
  }],
  ['Ammonium','Exemple de charge positive',()=>fromSmiles('[NH4+]')],
  ['Acétate','Exemple de charge négative',()=>fromSmiles('CC(=O)[O-]')],
  ['Pyrrole','Hétérocycle aromatique',()=>fromSmiles('[nH]1cccc1')],
  ['Furane','Hétérocycle aromatique',()=>fromSmiles('o1cccc1')],
  ['Thiophène','Hétérocycle aromatique',()=>fromSmiles('s1cccc1')],
  ['Oxirane','Époxyde',()=>fromSmiles('O1CC1')],
  ['Aniline','Amine aromatique',()=>fromSmiles('Nc1ccccc1')],
  ['Phénol','Arène hydroxylé',()=>fromSmiles('Oc1ccccc1')],
  ['Alanine','Acide aminé, stéréochimie non spécifiée',()=>fromSmiles('CC(N)C(=O)O')],
  ['Cyclopentadiène','Diène conjugué',()=>fromSmiles('C1C=CC=C1')],
  ['Anhydride maléique','Anhydride cyclique',()=>fromSmiles('O=C1OC(=O)C=C1')],
  ['(R)-butan-2-ol','Carbone tétraédrique · rotation horaire',()=>butanol(true)],
  ['(S)-butan-2-ol','Carbone tétraédrique · rotation antihoraire',()=>butanol(false)],
  ['(E)-but-2-ène','Double liaison · groupes prioritaires opposés',()=>butene(false)],
  ['(Z)-but-2-ène','Double liaison · groupes prioritaires du même côté',()=>butene(true)],
  ['(2R,3R)-3-méthylpent-4-én-2-ol','Deux centres · comparaison des sphères CIP',methylpentenol],
  ['Naphtalène','Deux cycles aromatiques fusionnés',()=>fromSmiles('C1=CC=C2C=CC=CC2=C1')],
  ['Décaline','Deux cycles saturés fusionnés',()=>fromSmiles('C1CCC2CCCCC2C1')],
  ['Spiro[4.5]décane','Deux cycles partageant un atome',()=>fromSmiles('C1CCC2(C1)CCCCC2')],
  ['Norbornane','Système bicyclique ponté',()=>fromSmiles('C1CC2CCC1C2')],
  ['Plaque de CCM','Schéma de chromatographie',tlcPlate],
  ['Montage à reflux','Verrerie et circulation de l’eau',reflux],
  ['Réaction','Schéma avec flèche',reaction],
  ['Voie métabolique','Glucose, pyruvate et lactate',pathway]
];
