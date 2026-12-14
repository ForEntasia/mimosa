import {atom,bond,item,ring,blank,merge} from './model.js';
import {fromSmiles} from './formats.js';

export function aspirin() {
  const d=ring(6,false,0,20,78,-Math.PI/6);
  d.title='Acide acétylsalicylique';
  d.bonds.forEach((b,i)=>{ b.order=i%2===0?2:1; });
  function add(parent,x,y,el='C',order=1) {
    const a=atom(x,y,el); d.atoms.push(a); d.bonds.push(bond(parent,a,order)); return a;
  }
  const carbox=add(d.atoms[0],136,-59);
  add(carbox,136,-124,'O',2);
  add(carbox,197,-24,'O');
  const bridge=add(d.atoms[5],0,-137,'O');
  const acetyl=add(bridge,-67,-174);
  add(acetyl,-67,-240,'O',2);
  add(acetyl,-134,-136);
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
export const templates=[
  ['Benzène','Cycle aromatique',()=>ring(6,true,0,0,36)],
  ['Cyclohexane','Cycle saturé',()=>ring(6,false,0,0,36)],
  ['Cyclopentane','Cycle saturé',()=>ring(5,false,0,0,32)],
  ['Pyridine','Hétérocycle',()=>fromSmiles('n1ccccc1')],
  ['Acide acétique','Acide carboxylique',()=>fromSmiles('CC(=O)O')],
  ['Éthanol','Alcool',()=>fromSmiles('CCO')],
  ['Acétone','Cétone',()=>fromSmiles('CC(=O)C')],
  ['Glycine','Acide aminé',()=>fromSmiles('NCC(=O)O')],
  ['Aspirine','Molécule de démonstration',aspirin],
  ['Eau','Doublets et liaisons O–H',()=>{
    const d=blank('Eau');
    const o=atom(0,0,'O'),h1=atom(-33,24,'H'),h2=atom(33,24,'H');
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
  ['Réaction','Schéma avec flèche',reaction],
  ['Voie métabolique','Glucose, pyruvate et lactate',pathway]
];
