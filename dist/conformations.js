import {blank,atom,bond,item,graph,valence,analyze} from './model.js';
import {fromSmiles} from './formats.js';

const vector=(a,b)=>a.map((x,i)=>x-b[i]);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const normalize=v=>{
  const len=Math.hypot(...v);
  return len>1e-8?v.map(x=>x/len):null;
};
const mod=n=>((n%360)+360)%360;
export function newmanGroups(doc,bondId) {
  const b=doc.bonds.find(x=>x.id===bondId);
  if(!b||b.order!==1) throw Error('Sélectionne une liaison simple.');
  const {atoms,adj}=graph(doc),centers=[atoms.get(b.a),atoms.get(b.b)];
  const raw=centers.map((a,i)=>{
    const edges=adj.get(a.id),neighbors=edges.filter(x=>x.other!==centers[1-i].id);
    const h=valence(a,edges).h;
    if(a.el!=='C'||a.charge||a.radical||neighbors.length+h!==3||edges.some(({b})=>b.order!==1)) {
      throw Error('La projection de Newman exige deux carbones tétraédriques liés.');
    }
    return [...neighbors.map(({other})=>atoms.get(other)),...Array.from({length:h},()=>({el:'H'}))];
  });
  // Anchor the torsion to a heavy neighbour when available, independently of implicit H.
  for(const list of raw) list.sort((a,b)=>Number(a.el==='H')-Number(b.el==='H'));
  const axis=centers.every(a=>a.xyz)?normalize(vector(centers[1].xyz,centers[0].xyz)):null;
  if(!axis&&centers.every(a=>a.xyz)) throw Error('Axe indéterminé, carbones confondus.');
  if(!axis&&Math.hypot(centers[0].x-centers[1].x,centers[0].y-centers[1].y)<1e-8)
    throw Error('Axe indéterminé, carbones confondus.');
  const up=axis&&normalize(cross(axis,Math.abs(axis[2])<.9?[0,0,1]:[0,1,0]));
  const right=axis&&cross(axis,up);
  const measured=!!axis&&raw.every(list=>list[0].xyz);
  const groups=raw.map((list,i)=>{
    const angles=list.map(a=>{
      if(!axis||!a.xyz) return null;
      const ray=vector(a.xyz,centers[i].xyz),x=dot(ray,right),y=dot(ray,up);
      if(Math.hypot(x,y)<1e-8) throw Error('Substituant colinéaire à l’axe, dièdre indéterminé.');
      return mod(Math.atan2(x,y)*180/Math.PI);
    });
    const base=angles[0]??(i?180:0);
    const occupied=angles.filter(t=>t!=null);
    return list.map((a,k)=>{
      let angle=angles[k];
      if(angle==null){
        const score=t=>Math.min(360,...occupied.map(o=>Math.abs(mod(t-o+180)-180)));
        angle=k?[mod(base+120),mod(base-120)].sort((a,b)=>score(b)-score(a))[0]:base;
        occupied.push(angle);
      }
      return {id:a.id,el:a.el,label:(a.isotope??'')+a.el,angle};
    });
  });
  const dihedral=mod(groups[1][0].angle-groups[0][0].angle);
  return {bondId,centers:centers.map(a=>a.id),groups,measured,coordinates:!!axis&&raw.flat().every(a=>a.xyz),
    dihedral:dihedral>180?dihedral-360:dihedral};
}

// Local illustrative fragment only. Never write these coordinates into the source.
export function newmanFrame(axis,angle=axis.dihedral,reverse=false) {
  if(!Number.isFinite(angle)) throw Error('Angle non valide.');
  const centers=reverse?[...axis.centers].reverse():axis.centers.slice();
  const order=reverse?[1,0]:[0,1],doc={atoms:[],bonds:[],items:[]};
  const used=new Set([...centers,...axis.groups.flat().map(a=>a.id)]);
  const groups=order.map((side,i)=>{
    const x=i ? .77 : -.77,list=axis.groups[side];
    doc.atoms.push({id:centers[i],el:'C',xyz:[x,0,0]});
    return list.map((a,k)=>{
      const theta=mod((reverse?-1:1)*(a.angle-list[0].angle)+(i?angle:0));
      const t=theta*Math.PI/180,r=a.el==='H'?1.09:1.52;
      let id=a.id;
      if(!id||doc.atoms.some(z=>z.id===id)){
        id='view-'+side+'-'+k;
        while(used.has(id)) id+='_';
        used.add(id);
      }
      const radial=r*Math.sqrt(8)/3;
      doc.atoms.push({id,el:a.el,xyz:[x+(i?1:-1)*r/3,radial*Math.cos(t),radial*Math.sin(t)]});
      doc.bonds.push({a:centers[i],b:id,order:1});
      return {...a,angle:theta,viewId:id};
    });
  });
  doc.bonds.push({a:centers[0],b:centers[1],order:1});
  return {groups,centers,angle,doc,references:[groups[0][0].viewId,...centers,groups[1][0].viewId]};
}
export function geometry3d(doc,ids) {
  const byId=new Map(doc.atoms.map(a=>[a.id,a])),atoms=ids.map(id=>byId.get(id));
  if(atoms.some(a=>!a?.xyz)) throw Error('Sélectionne des atomes possédant des coordonnées XYZ.');
  if(atoms.length===2) return {value:Math.hypot(...vector(atoms[0].xyz,atoms[1].xyz)),unit:'Å'};
  if(atoms.length!==3&&atoms.length!==4) throw Error('Choisis 2 à 4 atomes dans l’ordre de la mesure.');
  const [a,b,c,d]=atoms.map(x=>x.xyz),ba=normalize(vector(a,b)),bc=normalize(vector(c,b));
  if(!ba||!bc) throw Error('Coordonnées confondues.');
  if(!d) return {value:Math.acos(Math.max(-1,Math.min(1,dot(ba,bc))))*180/Math.PI,unit:'°'};
  const n=normalize(cross(ba,bc)),m=normalize(cross(vector(d,c),bc));
  if(!n||!m) throw Error('Le dièdre est indéterminé pour des points colinéaires.');
  return {value:Math.atan2(dot(cross(n,m),bc),dot(n,m))*180/Math.PI,unit:'°'};
}

export function chairModel(position=2,cis=true,flipped=false) {
  if(![1,2,3,4].includes(position)) throw Error('Utilise un méthyle ou les positions 1,2, 1,3 ou 1,4.');
  const doc=blank(position===1?'Méthylcyclohexane':`Diméthylcyclohexane 1,${position} · ${cis?'cis':'trans'}`);
  const side=flipped?-1:1;
  for(let i=0;i<6;i++) {
    const t=i*Math.PI/3,sign=i%2?-side:side;
    doc.atoms.push(atom(45*Math.cos(t),45*Math.sin(t),'C',{xyz:[1.45*Math.cos(t),1.45*Math.sin(t),.25*sign]}));
  }
  for(let i=0;i<6;i++) doc.bonds.push(bond(doc.atoms[i],doc.atoms[(i+1)%6]));
  const kinds=[],faces=[];
  for(const [index,desired] of position===1?[[0,1]]:[[0,1],[position-1,cis?1:-1]]) {
    faces.push(desired>0?'haut':'bas');
    const a=doc.atoms[index],t=index*Math.PI/3,sign=index%2?-side:side,axial=sign===desired;
    const radial=axial?0:1.42;
    const x=a.xyz[0]+radial*Math.cos(t),y=a.xyz[1]+radial*Math.sin(t);
    const methyl=atom(88*Math.cos(t),88*Math.sin(t),'C',{xyz:[x,y,a.xyz[2]+desired*(axial?1.52:.49)]});
    doc.atoms.push(methyl);doc.bonds.push(bond(a,methyl,1,desired>0?'up':'down'));
    kinds.push(axial?'axial':'équatorial');
  }
  return {doc,kinds,faces,position,cis,flipped};
}

export function flipChair(model) {
  const next=chairModel(model.position,model.cis,!model.flipped);
  const original=structuredClone(model.doc);
  original.atoms.forEach((a,i)=>{a.xyz=next.doc.atoms[i].xyz;});
  next.doc=original;
  return next;
}

const residue={
  A:'C',R:'CCCNC(=N)N',N:'CC(=O)N',D:'CC(=O)O',C:'CS',E:'CCC(=O)O',Q:'CCC(=O)N',
  H:'Cc1c[nH]cn1',I:'[C@@H](C)CC',L:'CC(C)C',K:'CCCCN',M:'CCSC',F:'Cc1ccccc1',
  S:'CO',T:'[C@H](O)C',W:'CC1=CNC2=CC=CC=C12',Y:'Cc1ccc(O)cc1',V:'C(C)C'
};
export function peptideStructure(text) {
  const sequence=text.toUpperCase().replace(/[\s-]/g,'');
  if(!sequence.length||sequence.length>24||[...sequence].some(c=>!Object.hasOwn(residue,c)&&c!=='G'&&c!=='P')) {
    throw Error('Saisis entre 1 et 24 acides aminés standard en code à une lettre.');
  }
  const smiles=[...sequence].map(c=>c==='G'?'NCC(=O)':c==='P'?'N1[C@@H](CCC1)C(=O)':`N[C@@H](${residue[c]})C(=O)`).join('')+'O';
  const doc=fromSmiles(smiles);
  doc.title='Peptide '+sequence;
  return {doc,sequence,mass:analyze(doc).mass};
}
const polymers={
  PE:['Polyéthylène','CC'],
  PP:['Polypropylène','CC(C)'],
  PVC:['Polychlorure de vinyle','CC(Cl)'],
  PS:['Polystyrène','CC(c1ccccc1)'],
  PEG:['Polyéthylène glycol','CCO']
};
export const polymerNames=Object.fromEntries(Object.entries(polymers).map(([k,[name]])=>[k,name]));
export function polymerRepeat(key) {
  if(!polymers[key]) throw Error('Motif polymère inconnu.');
  const [name,smiles]=polymers[key],d=fromSmiles(smiles);
  d.title=name+' · motif répété';
  const xs=d.atoms.map(a=>a.x),ys=d.atoms.map(a=>a.y),x1=Math.min(...xs)-20,x2=Math.max(...xs)+20,y1=Math.min(...ys)-23,y2=Math.max(...ys)+23;
  d.items.push(item('shape',x1,y1,{style:'bracket',x2,y2}),item('text',x2+5,y2-2,{text:'n',textSize:13}));
  return d;
}

export function torsionEnsemble(doc,id) {
  const g=graph(doc),bond=doc.bonds.find(b=>b.id===id);
  if(!bond||bond.order!==1||doc.atoms.length>120||doc.atoms.some(a=>!a.xyz)) {
    throw Error('Sélectionne une liaison simple dans une structure de 120 atomes au maximum, avec des coordonnées 3D complètes.');
  }
  const split=new Set([bond.b]),queue=[bond.b];
  for(let i=0;i<queue.length;i++) {
    for(const {other,b} of g.adj.get(queue[i])) {
      if(b.id===id) continue;
      if(other===bond.a) throw Error('Cette liaison appartient à un cycle. Le sous-groupe ne peut pas tourner seul.');
      if(!split.has(other)) {split.add(other);queue.push(other);}
    }
  }
  if(queue.length<2||doc.atoms.length-queue.length<2) throw Error('Choisis une liaison portant des groupes de part et d’autre.');
  const origin=g.atoms.get(bond.a).xyz,axis=normalize(vector(g.atoms.get(bond.b).xyz,origin));
  if(!axis) throw Error('Axe de rotation indéterminé.');
  const excluded=new Set();
  for(const {id:a} of doc.atoms) {
    const neighbors=g.adj.get(a);
    for(const {other:b} of neighbors) {
      excluded.add([a,b].sort().join(':'));
      for(const {other:c} of g.adj.get(b)) excluded.add([a,c].sort().join(':'));
    }
  }
  const forms=[];
  for(const angle of [0,60,120,180,240,300]) {
    const d=structuredClone(doc),t=angle*Math.PI/180,c=Math.cos(t),s=Math.sin(t);
    for(const a of d.atoms) if(split.has(a.id)) {
      const v=vector(a.xyz,origin),parallel=dot(axis,v),normal=cross(axis,v);
      a.xyz=v.map((x,i)=>origin[i]+x*c+normal[i]*s+axis[i]*parallel*(1-c));
    }
    let score=0;
    for(const [i,a] of d.atoms.entries()) for(const b of d.atoms.slice(i+1)) {
      if(split.has(a.id)===split.has(b.id)||excluded.has([a.id,b.id].sort().join(':'))) continue;
      const threshold=a.el==='H'||b.el==='H'?2.15:2.8;
      score+=Math.max(0,threshold-Math.hypot(...vector(a.xyz,b.xyz)))**2;
    }
    forms.push({angle,doc:d,score});
  }
  return forms.sort((a,b)=>a.score-b.score);
}
