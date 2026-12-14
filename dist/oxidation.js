import {graph,valence} from './model.js';

// Allen scale: https://en.wikipedia.org/wiki/Electronegativities_of_the_elements_(data_page)#Electronegativity_(Allen_scale)
const allen={
  H:2.300,He:4.160,
  Li:.912,Be:1.576,B:2.051,C:2.544,N:3.066,O:3.610,F:4.193,Ne:4.787,
  Na:.869,Mg:1.293,Al:1.613,Si:1.916,P:2.253,S:2.589,Cl:2.869,Ar:3.242,
  K:.734,Ca:1.034,Sc:1.19,Ti:1.38,V:1.53,Cr:1.65,Mn:1.75,Fe:1.80,Co:1.84,Ni:1.88,
  Cu:1.85,Zn:1.588,Ga:1.756,Ge:1.994,As:2.211,Se:2.424,Br:2.685,Kr:2.966,
  Rb:.706,Sr:.963,Y:1.12,Zr:1.32,Nb:1.41,Mo:1.47,Tc:1.51,Ru:1.54,Rh:1.56,Pd:1.58,
  Ag:1.87,Cd:1.521,In:1.656,Sn:1.824,Sb:1.984,Te:2.158,I:2.359,Xe:2.582,
  Cs:.659,Ba:.881,Lu:1.09,Hf:1.16,Ta:1.34,W:1.47,Re:1.60,Os:1.65,Ir:1.68,Pt:1.72,
  Au:1.92,Hg:1.765,Tl:1.789,Pb:1.854,Bi:2.01,Po:2.19,At:2.39,Rn:2.60,
  Fr:.67,Ra:.89
};

function compareElements(element,neighbor,order) {
  if(element===neighbor) return {delta:0,reason:'Liaison entre deux atomes du même élément'};
  const a=allen[element],b=allen[neighbor];
  if(a==null || b==null) return {delta:null,reason:'Électronégativité d’Allen indisponible'};
  if(a===b) return {delta:null,reason:'Même valeur d’électronégativité tabulée pour deux éléments différents'};
  if(order===1.5) return {delta:null,reason:'Liaison aromatique délocalisée. Dessiner une forme de Lewis avec des ordres entiers.'};
  return {delta:a<b?order:-order,reason:a<b?'Électrons attribués à l’autre atome':'Électrons attribués à cet atome'};
}

// Oxidation state by bond-electron assignment: https://goldbook.iupac.org/terms/view/O04365
export function calculateOxidation(doc) {
  const {atoms,adj}=graph(doc);
  const rows=doc.atoms.map((atom,index)=>{
    const neighbors=adj.get(atom.id),charge=atom.charge??0;
    const bonds=neighbors.map(({other,b})=>{
      const neighbor=atoms.get(other);
      return {neighbor,order:b.order,...compareElements(atom.el,neighbor.el,b.order)};
    });
    const h=valence(atom,neighbors).h;
    const hydrogen=h?{count:h,...compareElements(atom.el,'H',1)}:null;
    const hasUnknown=bonds.some(b=>b.delta===null)||hydrogen?.delta===null;
    const value=hasUnknown?null:charge+bonds.reduce((sum,b)=>sum+b.delta,0)+h*(hydrogen?.delta??0);
    return {atom,index:index+1,charge,bonds,hydrogen,value};
  });
  const charge=rows.reduce((sum,row)=>sum+row.charge,0);
  const unknown=rows.filter(row=>row.value===null).length;
  const total=unknown?null:rows.reduce((sum,row)=>sum+row.value-(row.hydrogen?.count??0)*(row.hydrogen?.delta??0),0);
  return {rows,charge,unknown,total};
}
