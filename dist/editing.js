import {components,graph,mapItemGeometry,valence,validateDoc} from './model.js';
import {syncAnchors} from './anchors.js';
import {stereoDescriptors} from './stereo.js';

const atomAttributes=['el','charge','isotope','h','radical','map','lonePairs'];
const equal=(a,b)=>a===b||a==null&&b==null;
const supportedFusionAtoms=new Set(['H','B','C','N','O','F','Si','P','S','Cl','Br','I']);

export function fuseAtoms(doc,pairs) {
  if(!pairs.length||pairs.length>60) throw Error('La fusion demande de 1 à 60 paires distinctes.');
  const source=graph(doc),removed=new Map(),retained=new Set(),affected=new Set();
  for(const [keep,discard] of pairs) {
    const a=source.atoms.get(keep),b=source.atoms.get(discard);
    if(!a||!b||keep===discard||affected.has(keep)||affected.has(discard)) throw Error('Un atome ne peut participer qu’à une seule paire.');
    if(!supportedFusionAtoms.has(a.el)||a.aromatic||b.aromatic||a.pairAngles||b.pairAngles||
      !atomAttributes.every(key=>equal(key==='radical'?a[key]??0:a[key],key==='radical'?b[key]??0:b[key]))) {
      throw Error('Fusion impossible entre atomes de propriétés incompatibles, avec doublets manuels ou aromatiques.');
    }
    removed.set(discard,keep);retained.add(keep);affected.add(keep);affected.add(discard);
  }
  for(const part of components(doc,source)) if(part.atoms.some(a=>affected.has(a.id))) {
    // Merging may change ligand priorities, E/Z geometry, explicit pairs or 3D coordinates.
    if(part.atoms.some(a=>a.abbreviation||a.xyz)||part.bonds.some(b=>b.stereo)||
      part.bonds.some(b=>b.order===2&&!b.ezUnspecified)&&stereoDescriptors(part).bonds.size>0) {
      throw Error('La fusion est limitée aux composants sans abréviation, coordonnées 3D ou stéréochimie à préserver.');
    }
  }
  const resolve=id=>removed.get(id)??id;
  const copy=structuredClone(doc);
  syncAnchors(copy,false);
  const bondMap=new Map(),edges=new Map();
  copy.atoms=copy.atoms.filter(a=>!removed.has(a.id));
  copy.bonds=copy.bonds.filter(b=>{
    const replaced=removed.has(b.a)||removed.has(b.b);
    b.a=resolve(b.a);b.b=resolve(b.b);
    if(b.a===b.b) {bondMap.set(b.id,null);return false;}
    const key=JSON.stringify([b.a,b.b].sort());
    const prior=edges.get(key);
    if(!prior) {edges.set(key,{b,replaced});return true;}
    if(prior.b.order!==b.order||prior.b.stereo!==b.stereo||!equal(prior.b.ezUnspecified,b.ezUnspecified)) {
      throw Error('Les liaisons superposées n’ont pas le même ordre ou la même stéréochimie.');
    }
    // Preserve the ID, appearance and direction of a pre-existing, untouched edge.
    if(prior.replaced&&!replaced) {
      bondMap.set(prior.b.id,b.id);edges.set(key,{b,replaced});return true;
    }
    bondMap.set(b.id,prior.b.id);
    return false;
  }).filter(b=>!bondMap.has(b.id));
  const result=graph(copy);
  for(const id of retained) if(valence(result.atoms.get(id),result.adj.get(id)).over) {
    throw Error('La fusion dépasserait la valence usuelle d’un atome fusionné.');
  }
  const finalBond=id=>{
    while(bondMap.has(id)) id=bondMap.get(id);
    return id;
  };
  for(const i of copy.items) {
    // Coordinates already preserve the last resolved position of a removed reference.
    for(const key of ['startRef','endRef']) {
      const ref=i[key];
      if(!ref) continue;
      if(ref.kind==='bond') {
        ref.id=finalBond(ref.id);
        if(!ref.id) delete i[key];
      } else {
        ref.id=resolve(ref.id);
        if(ref.kind==='newbond') {
          ref.other=resolve(ref.other);
          if(ref.id===ref.other) delete i[key];
        }
      }
    }
    if(i.style==='contact'&&i.startRef&&i.startRef.id===i.endRef?.id) delete i.endRef;
  }
  syncAnchors(copy,true);
  return validateDoc(copy);
}

export function overlapPairs(doc,firstId,secondId,tolerance) {
  if(!Number.isFinite(tolerance)||tolerance<=0||tolerance>60) throw Error('Choisis une tolérance entre 0 et 60 unités du dessin.');
  const parts=components(doc),get=id=>parts.find(p=>p.atoms.some(a=>a.id===id));
  const first=get(firstId),second=get(secondId);
  if(!first||!second||first===second) throw Error('Choisis un atome dans chacun de deux fragments distincts.');
  if(first.atoms.length*second.atoms.length>80000) throw Error('Les fragments sont trop grands pour une superposition locale.');
  const pairs=[],used=new Set();
  for(const a of first.atoms) {
    const nearby=second.atoms.filter(b=>Math.hypot(a.x-b.x,a.y-b.y)<=tolerance);
    if(!nearby.length) continue;
    if(nearby.length!==1||used.has(nearby[0].id)) throw Error('Superposition ambiguë : réduis la tolérance ou déplace les fragments.');
    pairs.push([a.id,nearby[0].id]);used.add(nearby[0].id);
  }
  if(!pairs.length) throw Error('Aucun recouvrement dans la tolérance choisie.');
  return pairs;
}

export function reflectDrawing(doc,a,b) {
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
  if(len<1e-8||!Number.isFinite(len)) throw Error('Les deux points de l’axe doivent être distincts.');
  const ux=dx/len,uy=dy/len;
  const linear=(x,y)=>[2*(x*ux+y*uy)*ux-x,2*(x*ux+y*uy)*uy-y];
  const {x:ox,y:oy}=a;
  const apply=(x,y)=>{const [rx,ry]=linear(x-ox,y-oy);return [ox+rx,oy+ry];};
  for(const atom of doc.atoms) {
    [atom.x,atom.y]=apply(atom.x,atom.y);
    if(atom.pairAngles) atom.pairAngles=atom.pairAngles.map(t=>t==null?t:2*Math.atan2(uy,ux)-t);
  }
  for(const bond of doc.bonds) {
    if(bond.stereo==='up') bond.stereo='down';
    else if(bond.stereo==='down') bond.stereo='up';
    if(bond.appearance?.side==='left') bond.appearance.side='right';
    else if(bond.appearance?.side==='right') bond.appearance.side='left';
  }
  for(const i of doc.items) {
    mapItemGeometry(i,apply);
    for(const ref of [i.startRef,i.endRef]) if(ref&&(ref.dx!=null||ref.dy!=null)) {
      [ref.dx,ref.dy]=linear(ref.dx??0,ref.dy??0);
    }
    if(i.type==='arrow'&&['curved','fishhook'].includes(i.style)) i.curve=-(i.curve??.45);
  }
}
