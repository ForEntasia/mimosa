import {graph,valence,benzeneLike} from './model.js';
import {functionalGroups} from './chemistry.js';

export function infraredBands(doc) {
  const g=graph(doc),bands=new Map(),add=(label,lo,hi,strength)=>bands.set(label,{label,lo,hi,strength});
  const groups=functionalGroups(doc);
  const carbonyl={
    'Amide':[1630,1700],'Ester':[1730,1770],'Anhydride':[1740,1780],'Acide carboxylique':[1700,1750],
    'Cétone':[1690,1750],'Aldéhyde':[1705,1740],'Autre carbonyle':[1650,1850]
  };
  for(const [name,[lo,hi]] of Object.entries(carbonyl)) if(groups.has(name)) add('C=O · '+name,lo,hi,.72);
  if(groups.has('Anhydride')) add('C=O · Anhydride (seconde bande)',1800,1850,.72);
  if(groups.has('Acide carboxylique')) add('O–H · acide',2500,3300,.53);
  if(groups.has('Hydroxyle')) add('O–H · alcool ou phénol',3200,3650,.55);
  if(groups.has('Carboxylate')) {add('COO⁻ · asymétrique',1550,1650,.65);add('COO⁻ · symétrique',1360,1450,.52);}
  if(groups.has('Nitrile')) add('C≡N',2215,2260,.63);
  if(groups.has('Aldéhyde')) {add('C–H · aldéhyde',2690,2760,.26);add('C–H · aldéhyde (seconde bande)',2800,2860,.23);}
  if(groups.has('Nitro')) {add('NO₂ · asymétrique',1500,1570,.66);add('NO₂ · symétrique',1300,1390,.63);}
  const ringCarbons=new Set(doc.atoms.filter(a=>a.el==='C'&&g.adj.get(a.id).some(({b})=>b.order===1.5||b.order===2)&&
    (a.aromatic||benzeneLike(a,g))).map(a=>a.id));
  const isCarbonyl=id=>g.atoms.get(id).el==='C'&&g.adj.get(id).some(e=>e.b.order===2&&g.atoms.get(e.other).el==='O');
  for(const a of doc.atoms) {
    const adj=g.adj.get(a.id),h=valence(a,adj).h+adj.filter(({other})=>g.atoms.get(other).el==='H').length;
    if(a.el==='N'&&h&&adj.every(({b})=>b.order===1)) add('N–H',3300,3500,.34);
    if(a.el==='O'&&h&&adj.every(({other})=>g.atoms.get(other).el==='H')) add('O–H · eau ou espèce isolée',3200,3750,.51);
    if(a.el==='C'&&h) {
      if(adj.some(({b})=>b.order===3)) add('≡C–H',3260,3330,.65);
      else if(adj.some(({b})=>b.order>=1.5)) add('=C–H / Ar–H',3000,3100,.31);
      else add('C–H · sp³',2850,2970,.5);
    }
    if(a.el==='O'&&adj.length===2&&adj.every(e=>e.b.order===1&&isCarbonyl(e.other))) add('C=O · anhydride (bande haute)',1780,1850,.69);
    if(a.el==='O'&&adj.length>0&&adj.every(({b})=>b.order===1)&&adj.some(({other})=>g.atoms.get(other).el==='C')) add('C–O',1000,1300,.51);
  }
  for(const b of doc.bonds) {
    const a=g.atoms.get(b.a),z=g.atoms.get(b.b);
    if(a.el==='C'&&z.el==='C') {
      const aromatic=b.order===1.5||ringCarbons.has(a.id)&&ringCarbons.has(z.id);
      if(b.order===2&&!aromatic) add('C=C',1620,1680,.32);
      if(b.order===3) add('C≡C · intensité variable',2100,2260,.18);
      if(aromatic) {add('Squelette aromatique I',1570,1610,.35);add('Squelette aromatique II',1450,1510,.37);}
    }
  }
  return [...bands.values()].sort((a,b)=>b.hi-a.hi);
}
