import {components,getBounds,analyze,automaticLonePairs,bond,graph,valence} from './model.js';
import {composition} from './chemistry.js';

// Two complementary one-electron arrows remove or create one single bond.
export function radicalProduct(doc,arrows) {
  const product=structuredClone(doc),g=graph(product),old=graph(doc);
  if(arrows.length!==2) throw Error('Deux demi-flèches complémentaires sont nécessaires.');
  const [a,b]=arrows.map(i=>i.startRef),[x,y]=arrows.map(i=>i.endRef);
  if(!a||!b||!x||!y) throw Error('Ancrer les deux demi-flèches.');
  let sites,delta;
  if(a.kind==='bond'&&b.kind==='bond'&&a.id===b.id){
    const edge=product.bonds.find(z=>z.id===a.id);
    if(!edge||edge.order!==1||x.kind!=='atom'||y.kind!=='atom'||x.id===y.id||![x.id,y.id].every(id=>[edge.a,edge.b].includes(id)))
      throw Error('Viser les deux extrémités de la même liaison simple.');
    product.bonds=product.bonds.filter(z=>z!==edge);sites=[x.id,y.id];delta=1;
  } else {
    sites=[a.id,b.id];delta=-1;
    const target=(ref,other)=>ref.kind==='atom'&&ref.id===other||ref.kind==='newbond'&&ref.id!==ref.other&&sites.includes(ref.id)&&sites.includes(ref.other);
    if(![a,b].every(s=>['atom','radical'].includes(s.kind)&&g.atoms.get(s.id)?.radical>0)||a.id===b.id||
      !target(x,b.id)||!target(y,a.id)||g.adj.get(a.id).some(e=>e.other===b.id)) throw Error('Relier deux radicaux distincts par deux demi-flèches opposées.');
    product.bonds.push(bond(a.id,b.id));
  }
  for(const id of sites){
    const z=g.atoms.get(id);z.h=valence(old.atoms.get(id),old.adj.get(id)).h;
    z.radical=(z.radical??0)+delta;
    if(z.radical>2) throw Error('Plus de deux électrons célibataires sur un site.');
  }
  product.items=[];
  if(!mechanismBalance(doc,product).complete||analyze(product).issues.length) throw Error('Bilan radicalaire incohérent.');
  return product;
}
export function electronProduct(doc,ids) {
  const hooks=doc.items.filter(i=>ids.has(i.id)&&i.type==='arrow'&&i.style==='fishhook');
  if(hooks.length&&hooks.length===ids.size) return radicalProduct(doc,hooks);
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
    const source=arrow.startRef;let target=arrow.endRef;
    // Un doublet qui se rabat sur une liaison voisine la renforce : c’est l’autre atome qui le reçoit.
    if(source.kind==='pair'&&target.kind==='bond'&&oldEdges.has(target.id)) {
      const b=oldEdges.get(target.id);
      if([b.a,b.b].includes(source.id)) target={kind:'atom',id:b.a===source.id?b.b:b.a};
    }
    if(source.kind==='pair'&&target.kind==='atom'&&old.atoms.has(source.id)&&old.atoms.has(target.id)&&source.id!==target.id) {
      const a=old.atoms.get(source.id),adj=old.adj.get(a.id),pairs=automaticLonePairs(a,adj);
      const indices=donors.get(a.id)??new Set();
      if(!Number.isInteger(source.index)||source.index<0||source.index>=pairs||indices.has(source.index)) throw Error('Un doublet de départ est absent ou utilisé par plusieurs flèches.');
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

// Compare every species, including disconnected counterions. Coordinates do not
// enter the correspondence, so moving a reactant cannot change its identity.
export function mechanismBalance(source,product) {
  const net=d=>d.atoms.reduce((sum,a)=>sum+a.charge,0);
  const left=composition(source,true),right=composition(product,true);
  const ids=new Map(product.atoms.map(a=>[a.id,a]));
  const mapped=ids.size===product.atoms.length&&new Set(source.atoms.map(a=>a.id)).size===source.atoms.length&&ids.size===source.atoms.length&&source.atoms.every(a=>{
    const b=ids.get(a.id);
    return b&&a.el===b.el&&(a.isotope??0)===(b.isotope??0)&&(a.map??0)===(b.map??0);
  });
  const from=net(source),to=net(product);
  return {from,to,mapped,complete:mapped&&from===to&&left.size===right.size&&[...left].every(([k,n])=>right.get(k)===n)};
}
function speciesKey(d) {
  const g=graph(d);
  const atoms=d.atoms.map(a=>JSON.stringify([a.id,a.el,a.isotope??0,a.map??0,a.charge,a.radical??0,valence(a,g.adj.get(a.id)).h]));
  const bonds=d.bonds.map(b=>JSON.stringify([[b.a,b.b].sort(),b.order,b.stereo||'',b.stereo?b.a:null]));
  return JSON.stringify([atoms.sort(),bonds.sort()]);
}
export function mechanismStep(doc,{medium='',note=''}={}) {
  const {mechanism,...page}=doc;
  const source=structuredClone(page);
  const arrows=source.items.filter(i=>i.type==='arrow'&&['curved','fishhook'].includes(i.style));
  if(!arrows.length) throw Error('Trace les flèches courbes de cette étape depuis un doublet ou une liaison.');
  // Leave the original handles and the reactant geometry untouched on the page.
  for(const arrow of arrows) {
    arrow.curveScale??=76;
    arrow.curve??=arrow.startRef?.kind==='bond'?-.85:.65;
  }
  const product=electronProduct(source,new Set(arrows.map(a=>a.id)));
  // A leaving group can still occupy the end of the broken bond. Translate
  // whole fragments, never the atoms within one connected component.
  const parts=components(product).map(part=>({part,box:getBounds(part,0)})).sort((a,b)=>a.box.x-b.box.x);
  let right=-Infinity;
  for(const {part,box} of parts) {
    const shift=Math.max(0,right+22-box.x);
    for(const a of part.atoms) a.x+=shift;
    right=box.x+shift+box.w;
  }
  if(!mechanismBalance(source,product).complete) throw Error('Bilan incomplet. Vérifie les espèces et les charges.');
  return {source,product,medium:medium.trim().slice(0,160),note:note.trim().slice(0,500),stale:false};
}
export function recordStep(doc,index,fields) {
  const steps=structuredClone(doc.mechanism?.steps??[]);
  if(!Number.isInteger(index)||index<0||index>steps.length||index>=32) throw Error('Limite de 32 étapes par page.');
  if(index){
    const previous=steps[index-1];
    if(previous.stale) throw Error('Réexamine d’abord l’étape précédente.');
    if(!mechanismBalance(previous.product,doc).complete||speciesKey(previous.product)!==speciesKey(doc))
      throw Error('Bilan incomplet ou structure différente du produit précédent. Repars de ce produit avec toutes les espèces.');
  }
  const step=mechanismStep(doc,fields);
  steps[index]=step;
  for(let i=index+1;i<steps.length;i++) steps[i].stale=true;
  return {...structuredClone(step.product),mechanism:{steps,cursor:index+1}};
}
export function openStep(doc,index,product=false) {
  const mechanism=structuredClone(doc.mechanism),step=mechanism?.steps[index];
  if(!step) throw Error('Étape absente.');
  mechanism.cursor=index+Number(product);
  return {...structuredClone(product?step.product:step.source),title:doc.title,mechanism};
}
