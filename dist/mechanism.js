import {analyze,automaticLonePairs,bond,graph,valence} from './model.js';
import {composition} from './chemistry.js';

export function electronProduct(doc,ids) {
  const arrows=doc.items.filter(i=>ids.has(i.id)&&i.type==='arrow'&&i.style==='curved');
  if(!arrows.length||arrows.length!==ids.size) throw Error('Sélectionne une ou plusieurs flèches à deux électrons.');
  if(arrows.some(i=>!i.startRef||!i.endRef)) throw Error('Chaque flèche doit partir et arriver sur un objet chimique.');
  const product=structuredClone(doc);
  const old=graph(doc),g=graph(product),oldEdges=new Map(doc.bonds.map(b=>[b.id,b]));
  const charge=new Map(),edits=new Map(),donors=new Map(),spent=new Map();
  const key=(a,b)=>a<b?a+'\u0000'+b:b+'\u0000'+a;
  const addCharge=(id,change)=>charge.set(id,(charge.get(id)??0)+change);
  const addBond=(a,b,change)=>{
    const label=key(a,b),record=edits.get(label)??{a,b,delta:0};
    record.delta+=change;edits.set(label,record);
  };
  for(const arrow of arrows) {
    const source=arrow.startRef,target=arrow.endRef;
    if(source.kind==='pair'&&target.kind==='atom'&&old.atoms.has(source.id)&&old.atoms.has(target.id)&&source.id!==target.id) {
      const a=old.atoms.get(source.id),adj=old.adj.get(a.id),pairs=automaticLonePairs(a,adj);
      const indices=donors.get(a.id)??new Set();
      if(source.index>=pairs||indices.has(source.index)) throw Error('Un doublet de départ est absent ou utilisé par plusieurs flèches.');
      indices.add(source.index);donors.set(a.id,indices);
      addBond(a.id,target.id,1);addCharge(a.id,1);addCharge(target.id,-1);
    } else if(source.kind==='bond'&&oldEdges.has(source.id)) {
      const b=oldEdges.get(source.id);
      const uses=(spent.get(b.id)??0)+1;
      if(uses>b.order||b.order===1.5) throw Error('Une liaison source est utilisée plus de fois que ses doublets disponibles.');
      spent.set(b.id,uses);
      if(target.kind==='atom'&&[b.a,b.b].includes(target.id)) {
        const other=b.a===target.id?b.b:b.a;
        addBond(b.a,b.b,-1);addCharge(target.id,-1);addCharge(other,1);
      } else if((target.kind==='bond'&&oldEdges.has(target.id)&&source.id!==target.id)||
          (target.kind==='newbond'&&old.atoms.has(target.id)&&old.atoms.has(target.other)&&target.id!==target.other)) {
        const z=target.kind==='bond'?oldEdges.get(target.id):{a:target.id,b:target.other};
        if([b.a,b.b].includes(z.a)&&[b.a,b.b].includes(z.b)) throw Error('La liaison de départ et la liaison d’arrivée sont identiques.');
        const shared=[b.a,b.b].find(id=>[z.a,z.b].includes(id));
        if(!shared) throw Error('Les deux liaisons doivent partager un atome.');
        addBond(b.a,b.b,-1);addBond(z.a,z.b,1);
        addCharge(b.a===shared?b.b:b.a,1);addCharge(z.a===shared?z.b:z.a,-1);
      } else throw Error('Une liaison source doit céder ses électrons à une extrémité ou à une liaison voisine.');
    } else throw Error('Départs reconnus : doublet ou liaison. Arrivées reconnues : atome ou liaison voisine.');
  }
  for(const id of new Set([...charge.keys(),...[...edits.values()].flatMap(({a,b})=>[a,b])])) {
    const a=g.atoms.get(id),original=old.atoms.get(id);
    a.h=valence(original,old.adj.get(id)).h;
    a.charge+=charge.get(id)??0;
    a.lonePairs=null;a.pairAngles=null;
  }
  const edited=new Set();
  for(const {a,b,delta} of edits.values()) {
    if(!delta) continue;
    const current=g.adj.get(a).find(({other})=>other===b)?.b;
    if(current&&(current.order===1.5||current.stereo)) throw Error('Les liaisons aromatiques ou stéréochimiques doivent être modifiées manuellement pour ce calcul.');
    const order=(current?.order??0)+delta;
    if(!Number.isInteger(order)||order<0||order>3) throw Error('Une liaison aurait un ordre hors du domaine 0–3.');
    if(current&&order) current.order=order;
    else if(current) edited.add(current.id);
    else if(order) product.bonds.push(bond(a,b,order));
  }
  product.bonds=product.bonds.filter(b=>!edited.has(b.id));
  product.items=[];
  const before=composition(doc,true),after=composition(product,true),checks=analyze(product);
  if(before.size!==after.size||[...before].some(([el,n])=>after.get(el)!==n)||checks.charge!==analyze(doc).charge||checks.issues.length) {
    throw Error('Le produit proposé dépasse une valence ou ne conserve pas les atomes et la charge. Sélectionne ensemble les flèches de l’étape concertée.');
  }
  return product;
}
