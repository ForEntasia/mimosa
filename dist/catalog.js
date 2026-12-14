import {graph,validateDoc,uid,valence} from './model.js';

export function catalogEntry(name,tags,doc) {
  const clean=name.trim(),labels=tags.split(',').map(s=>s.trim()).filter(Boolean).slice(0,12);
  if(!clean||clean.length>96) throw Error('Donne un nom de 1 à 96 caractères au modèle.');
  if(!doc.atoms.length&&!doc.items.length) throw Error('Le modèle ne contient aucun objet.');
  if(labels.some(tag=>tag.length>40)) throw Error('Une étiquette fait au plus 40 caractères.');
  return {id:uid(),name:clean,tags:labels,document:validateDoc(doc)};
}
export function validateCatalog(input) {
  if(input?.format!=='orbital-library'||input.version!==1||!Array.isArray(input.entries)||input.entries.length>200) {
    throw Error('Bibliothèque Orbital invalide ou contenant plus de 200 modèles.');
  }
  const ids=new Set();
  return input.entries.map(entry=>{
    if(!entry||typeof entry.id!=='string'||!entry.id||entry.id.length>96||ids.has(entry.id)||
      typeof entry.name!=='string'||!entry.name.trim()||entry.name.length>96||!Array.isArray(entry.tags)||entry.tags.length>12||
      entry.tags.some(tag=>typeof tag!=='string'||tag.length>40)) throw Error('Un modèle est invalide.');
    ids.add(entry.id);
    const fields=entry.fields&&typeof entry.fields==='object'?Object.fromEntries(Object.entries(entry.fields)
      .filter(([name,value])=>name.length<=64&&typeof value==='string'&&value.length<=2000).slice(0,60)):null;
    return {id:entry.id,name:entry.name,tags:entry.tags,document:validateDoc(entry.document),...(fields?{fields}:{})};
  });
}
export function matchGraph(pattern,target,exact=false,acceptAtom=null,acceptBond=null) {
  if(!pattern.atoms.length||pattern.atoms.length>target.atoms.length||pattern.bonds.length>target.bonds.length) return false;
  if(exact&&(pattern.atoms.length!==target.atoms.length||pattern.bonds.length!==target.bonds.length)) return false;
  if(pattern.atoms.length>60||target.atoms.length>350) throw Error('La recherche structurale est limitée à 60 atomes pour la requête et 350 par modèle.');
  const p=graph(pattern),t=graph(target);
  const candidates=new Map();
  for(const a of pattern.atoms) {
    const neighbors=p.adj.get(a.id);
    const aromatic=neighbors.some(({b})=>b.order===1.5);
    const eligible=target.atoms.filter(b=>{
      if(acceptAtom&&!acceptAtom(a,b)) return false;
      if(a.el!==b.el||a.charge!==b.charge||a.isotope!==b.isotope&&(a.isotope!=null||b.isotope!=null)) return false;
      if((a.radical??0)!==(b.radical??0)) return false;
      const adj=t.adj.get(b.id);
      if(aromatic!==adj.some(({b})=>b.order===1.5)) return false;
      return exact?neighbors.length===adj.length&&valence(a,neighbors).h===valence(b,adj).h:neighbors.length<=adj.length;
    });
    if(!eligible.length) return false;
    candidates.set(a.id,eligible);
  }
  const order=[...pattern.atoms].sort((a,b)=>candidates.get(a.id).length-candidates.get(b.id).length||p.adj.get(b.id).length-p.adj.get(a.id).length);
  const mapping=new Map(),used=new Set();
  let visited=0;
  function search(index) {
    if(index===order.length) return true;
    const a=order[index];
    for(const b of candidates.get(a.id)) {
      if(++visited>18000) throw Error('Recherche trop ambiguë pour cette paire de graphes.');
      if(used.has(b.id)) continue;
      const adj=t.adj.get(b.id);
      if(!p.adj.get(a.id).every(({other,b:edge})=>{
        const mapped=mapping.get(other);
        if(!mapped) return true;
        const compare=adj.find(({other})=>other===mapped)?.b;
        if(compare?.order!==edge.order||acceptBond&&!acceptBond(edge,compare)) return false;
        return true;
      })) continue;
      used.add(b.id);mapping.set(a.id,b.id);
      if(search(index+1)) return true;
      mapping.delete(a.id);used.delete(b.id);
    }
    return false;
  }
  return search(0);
}
