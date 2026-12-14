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
  ['Réaction','Schéma avec flèche',reaction],
  ['Voie métabolique','Glucose, pyruvate et lactate',pathway]
];
