import {analyze,components,graph,valence,atom,bond,elements} from './model.js';

const mostAbundant={
  H:1.00782503223,B:11.00930536,C:12,N:14.00307400443,O:15.99491461957,F:18.99840316273,
  Li:7.0160034366,Na:22.989769282,Mg:23.985041697,Al:26.98153853,Si:27.97692653465,
  P:30.97376199842,S:31.9720711744,Cl:34.968852682,K:38.9637064864,Ca:39.962590863,
  Fe:55.93493633,Cu:62.92959772,Zn:63.92914201,Se:79.9165218,Br:78.9183376,
  Pd:105.9034804,Ag:106.9050916,I:126.9044719,Pt:194.9647917
};
const explicitMass={
  '1H':mostAbundant.H,'2H':2.01410177812,'3H':3.01604928199,'10B':10.01293695,'11B':mostAbundant.B,
  '12C':12,'13C':13.00335483507,'14C':14.0032419884,'14N':mostAbundant.N,'15N':15.00010889888,
  '16O':mostAbundant.O,'17O':16.9991317565,'18O':17.99915961286,'19F':mostAbundant.F,
  '31P':mostAbundant.P,'32S':mostAbundant.S,'33S':32.9714589098,'34S':33.967867004,
  '35Cl':mostAbundant.Cl,'37Cl':36.965902602,'79Br':mostAbundant.Br,'81Br':80.9162897,'127I':mostAbundant.I
};
export function composition(doc,isotopes=false) {
  const g=graph(doc),counts=new Map();
  const add=(key,n)=>{if(n) counts.set(key,(counts.get(key)??0)+n);};
  for(const a of doc.atoms) {
    add(isotopes&&a.isotope?a.isotope+a.el:a.el,1);
    add('H',valence(a,g.adj.get(a.id)).h);
  }
  return counts;
}
export function functionalGroups(doc) {
  const g=graph(doc),groups=new Map();
  const add=(name,id)=>{ if(!groups.has(name)) groups.set(name,[]); groups.get(name).push(id); };
  for(const a of doc.atoms) {
    const adj=g.adj.get(a.id),neighbors=adj.map(({other,b})=>({a:g.atoms.get(other),b}));
    const matches=(el,order)=>neighbors.filter(x=>x.a.el===el&&x.b.order===order);
    const hydrogens=valence(a,adj).h+matches('H',1).length;
    if(a.el==='C') {
      const o=matches('O',2);
      if(o.length) {
        const singleO=matches('O',1);
        if(matches('N',1).length) add('Amide',a.id);
        else if(singleO.some(({a:o})=>o.charge===-1)) add('Carboxylate',a.id);
        else if(singleO.some(({a:o})=>valence(o,g.adj.get(o.id)).h||g.adj.get(o.id).some(({other})=>g.atoms.get(other).el==='H'))) add('Acide carboxylique',a.id);
        else if(singleO.length) add('Ester ou anhydride',a.id);
        else if(matches('C',1).length===2) add('Cétone',a.id);
        else if(hydrogens&&matches('C',1).length+hydrogens===2) add('Aldéhyde',a.id);
        else add('Autre carbonyle',a.id);
      }
      if(matches('N',3).length) add('Nitrile',a.id);
    }
    if(a.el==='O'&&hydrogens&&matches('C',1).some(({a:c})=>!g.adj.get(c.id).some(({other,b})=>b.order===2&&g.atoms.get(other).el==='O'))) add('Hydroxyle',a.id);
    if(a.el==='N'&&matches('C',1).length&&neighbors.every(({b})=>b.order===1)&&
      !matches('C',1).some(({a:c})=>g.adj.get(c.id).some(({other,b})=>b.order===2&&g.atoms.get(other).el==='O'))) add('Azote de type amine',a.id);
    if(a.el==='N'&&a.charge===1&&matches('O',2).length&&matches('O',1).some(({a:o})=>o.charge===-1)) add('Nitro',a.id);
  }
  return groups;
}
export function detailedAnalysis(doc) {
  const basic=analyze(doc),counts=composition(doc,true),byElement=new Map();
  let neutralMass=0,atomMass=0;
  let exact=true;
  for(const [key,n] of counts) {
    const el=key.replace(/^\d+/,'');
    const exactMass=/^\d/.test(key)?explicitMass[key]:mostAbundant[el];
    if(exactMass==null) exact=false;
    else neutralMass+=n*exactMass;
    const averaged=n*(/^\d/.test(key)?exactMass??Number(key.match(/^\d+/)[0]):elements[el][0]);
    byElement.set(el,(byElement.get(el)??0)+averaged);
    atomMass+=averaged;
  }
  const ordinary=composition(doc),organic=['C','H','N','O','F','Cl','Br','I'];
  const dbe=basic.groups+(2*(ordinary.get('C')??0)+(ordinary.get('N')??0)-(ordinary.get('H')??0)-
    ['F','Cl','Br','I'].reduce((sum,el)=>sum+(ordinary.get(el)??0),0))/2;
  const validDbe=doc.atoms.length&&!basic.charge&&!basic.issues.length&&
    doc.atoms.every(a=>!a.charge&&!a.radical&&organic.includes(a.el))&&Number.isInteger(dbe)&&dbe>=0;
  return {...basic,mass:atomMass,exactMass:exact?neutralMass:null,dbe:validDbe?dbe:null,
    composition:[...ordinary].map(([el,n])=>({el,n,massPercent:byElement.get(el)/atomMass*100})).sort((a,b)=>a.el.localeCompare(b.el)),
    groupsFound:[...functionalGroups(doc)].map(([name,ids])=>({name,ids}))};
}
export function geometryValues(doc,ids) {
  const a=ids.map(id=>doc.atoms.find(atom=>atom.id===id));
  if(a.some(x=>!x)) throw Error('Sélectionne des atomes.');
  if(a.length===2) return {distance:Math.hypot(a[1].x-a[0].x,a[1].y-a[0].y)};
  if(a.length===3) {
    const [p,c,q]=a,u=[p.x-c.x,p.y-c.y],v=[q.x-c.x,q.y-c.y];
    const factor=Math.hypot(...u)*Math.hypot(...v);
    if(!factor) throw Error('Deux atomes occupent la même position.');
    return {angle:Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/factor)))*180/Math.PI};
  }
  throw Error('Sélectionne deux atomes pour une distance ou trois pour un angle.');
}
export function cutBond(doc,id) {
  const link=doc.bonds.find(b=>b.id===id);
  if(!link) throw Error('Sélectionne une liaison à scinder.');
  const molecule=components(doc).find(p=>p.bonds.includes(link));
  const g=graph(molecule),beforeH=new Map(molecule.atoms.map(a=>[a.id,valence(a,g.adj.get(a.id)).h]));
  const parts=components({...molecule,bonds:molecule.bonds.filter(b=>b!==link)});
  if(parts.length!==2) throw Error('La liaison appartient à un cycle. Une seule coupure ne sépare pas deux fragments.');
  return parts.map(part=>detailedAnalysis({...part,atoms:part.atoms.map(a=>({...a,h:beforeH.get(a.id)}))}));
}
export function resonanceAlternatives(doc) {
  const g=graph(doc),result=[];
  for(const center of doc.atoms) {
    if(!['C','N'].includes(center.el)) continue;
    const adj=g.adj.get(center.id),oxygens=adj.filter(({other})=>g.atoms.get(other).el==='O'&&g.adj.get(other).length===1);
    const neutral=oxygens.find(({other,b})=>g.atoms.get(other).charge===0&&b.order===2);
    const anion=oxygens.filter(({other,b})=>g.atoms.get(other).charge===-1&&b.order===1&&valence(g.atoms.get(other),g.adj.get(other)).h===0);
    if(!neutral||!anion.length) continue;
    for(const partner of anion) {
      const copy=structuredClone(doc),atoms=new Map(copy.atoms.map(a=>[a.id,a])),bonds=new Map(copy.bonds.map(b=>[b.id,b]));
      atoms.get(neutral.other).charge=-1;atoms.get(partner.other).charge=0;
      bonds.get(neutral.b.id).order=1;bonds.get(partner.b.id).order=2;
      result.push({label:center.el==='C'?'Carboxylate · échange des ordres C–O':'Nitro · échange des ordres N–O',document:copy});
    }
  }
  return result;
}
const fragments={
  methyl:['C',[],[]],ethyl:['C',['C'],[[0,1,1]]],hydroxyl:['O',[],[]],
  methoxy:['O',['C'],[[0,1,1]]],amino:['N',[],[]],cyano:['C',['N'],[[0,1,3]]],
  nitro:['N',['O','O'],[[0,1,2],[0,2,1]]],carboxyl:['C',['O','O'],[[0,1,2],[0,2,1]]],
  isopropyl:['C',['C','C'],[[0,1,1],[0,2,1]]],tertbutyl:['C',['C','C','C'],[[0,1,1],[0,2,1],[0,3,1]]],
  acetyl:['C',['O','C'],[[0,1,2],[0,2,1]]],acetoxy:['O',['C','O','C'],[[0,1,1],[1,2,2],[1,3,1]]],
  benzoyl:['C',['O','C'],[[0,1,2],[0,2,1]]],
  sulfonic:['S',['O','O','O'],[[0,1,2],[0,2,2],[0,3,1]]],
  phosphonic:['P',['O','O','O'],[[0,1,2],[0,2,1],[0,3,1]]]
};
export const fragmentNames={methyl:'Méthyle · Me',ethyl:'Éthyle · Et',hydroxyl:'Hydroxyle · OH',
  methoxy:'Méthoxy · OMe',amino:'Amino · NH₂',cyano:'Cyano · C≡N',nitro:'Nitro · NO₂',carboxyl:'Carboxyle · CO₂H',
  isopropyl:'Isopropyle · i-Pr',tertbutyl:'tert-Butyle · t-Bu',acetyl:'Acétyle · COCH₃',acetoxy:'Acétoxy · OAc',
  benzoyl:'Benzoyle · COPh',sulfonic:'Sulfonique · SO₃H',phosphonic:'Phosphonique · PO₃H₂'};
export function insertFragment(doc,root,point,key) {
  const [first,rest,links]=fragments[key];
  const direction=root?Math.atan2(point.y-root.y,point.x-root.x):0;
  const at=(origin,angle,d=42)=>({x:origin.x+d*Math.cos(angle),y:origin.y+d*Math.sin(angle)});
  const created=[atom(point.x,point.y,first,key==='nitro'?{charge:1}:{})];
  const directions=[direction];
  for(const [parent,index] of links) {
    const siblings=links.filter(link=>link[0]===parent);
    const step=siblings.length===2?2*Math.PI/3:Math.PI/2;
    const angle=directions[parent]+(siblings.findIndex(link=>link[1]===index)-(siblings.length-1)/2)*step;
    const p=at(created[parent],angle);
    created[index]=atom(p.x,p.y,rest[index-1],key==='nitro'&&index===2?{charge:-1}:{});
    directions[index]=angle;
  }
  const result=links.map(([i,j,n])=>bond(created[i],created[j],n));
  if(key==='benzoyl') {
    const ringStart=created[2],axis=directions[2],center=at(ringStart,axis);
    let previous=ringStart;
    for(let i=1;i<=5;i++) {
      const p=at(center,axis+Math.PI+i*Math.PI/3),carbon=atom(p.x,p.y);
      created.push(carbon);result.push(bond(previous,carbon,i%2?2:1));previous=carbon;
    }
    result.push(bond(previous,ringStart));
  }
  if(root) result.push(bond(root,created[0]));
  doc.atoms.push(...created);doc.bonds.push(...result);
  return new Set([...created,...result].map(a=>a.id));
}

export function tautomerAlternatives(doc) {
  const g=graph(doc),result=[];
  const h=a=>valence(a,g.adj.get(a.id)).h;
  const ordinary=a=>!a.charge&&!a.radical;
  for(const c of doc.atoms) {
    if(c.el!=='C'||!ordinary(c)) continue;
    const neighbors=g.adj.get(c.id);
    const ox=neighbors.filter(({other})=>g.atoms.get(other).el==='O'&&ordinary(g.atoms.get(other))&&g.adj.get(other).length===1);
    if(ox.length!==1||neighbors.some(({other})=>!['C','H','O'].includes(g.atoms.get(other).el))) continue;
    const {other:oid,b:co}=ox[0];
    if(neighbors.some(({other})=>other!==oid&&g.atoms.get(other).el==='O')) continue;
    const oxygen=g.atoms.get(oid);
    const keto=co.order===2&&h(oxygen)===0,enol=co.order===1&&h(oxygen)===1;
    if(!keto&&!enol) continue;
    for(const {other,b:cc} of neighbors) {
      const alpha=g.atoms.get(other),adj=g.adj.get(other);
      if(alpha.el!=='C'||!ordinary(alpha)||adj.some(({b})=>b.stereo)||valence(alpha,adj).over) continue;
      if(keto&&(cc.order!==1||h(alpha)<1||adj.some(({b})=>b.order!==1))) continue;
      if(enol&&(cc.order!==2||adj.some(({b})=>b.id!==cc.id&&b.order!==1))) continue;
      const next=structuredClone(doc);
      const mapping=new Map(next.atoms.map(a=>[a.id,a])),edges=new Map(next.bonds.map(b=>[b.id,b]));
      const hydrogenDelta=keto?1:-1;
      mapping.get(oid).h=h(oxygen)+hydrogenDelta;
      mapping.get(alpha.id).h=h(alpha)-hydrogenDelta;
      edges.get(co.id).order=keto?1:2;
      edges.get(cc.id).order=keto?2:1;
      if(!analyze(next).issues.length) result.push({label:keto?'Énol · transfert Hα vers O':'Carbonyle · transfert O–H vers Cα',document:next});
    }
  }
  return result;
}
