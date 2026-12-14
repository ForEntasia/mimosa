import {graph} from './model.js';

export function pointForAnchor(ref,g,positions=null) {
  if(!ref) return null;
  if(ref.kind==='bond') {
    const b=g.edges.get(ref.id);
    if(!b) return null;
    const a=g.atoms.get(b.a),z=g.atoms.get(b.b);
    return {x:(a.x+z.x)/2+(ref.dx??0),y:(a.y+z.y)/2+(ref.dy??0)};
  }
  if(ref.kind==='newbond') {
    const a=g.atoms.get(ref.id),b=g.atoms.get(ref.other);
    if(!a||!b) return null;
    return {x:(a.x+b.x)/2+(ref.dx??0),y:(a.y+b.y)/2+(ref.dy??0)};
  }
  const a=g.atoms.get(ref.id);
  if(!a) return null;
  if(positions&&(ref.kind==='pair'||ref.kind==='radical')) {
    const point=positions(a,ref);
    if(point) return point;
  }
  return {x:a.x+(ref.dx??0),y:a.y+(ref.dy??0)};
}
export function anchoredItem(item,g,positions=null) {
  if((item.type!=='arrow'&&!(item.type==='shape'&&item.style==='contact'))||!item.startRef&&!item.endRef) return item;
  const start=pointForAnchor(item.startRef,g,positions),end=pointForAnchor(item.endRef,g,positions);
  return {...item,x:start?.x??item.x,y:start?.y??item.y,x2:end?.x??item.x2,y2:end?.y??item.y2};
}
export function anchoredGraph(doc) {
  return {...graph(doc),edges:new Map(doc.bonds.map(b=>[b.id,b]))};
}
export function syncAnchors(doc,detachMissing=false) {
  const g=anchoredGraph(doc);
  for(const i of doc.items) {
    if(!i.startRef&&!i.endRef) continue;
    const rendered=anchoredItem(i,g);
    for(const key of ['x','y','x2','y2']) i[key]=rendered[key];
    if(detachMissing) for(const key of ['startRef','endRef']) if(i[key]&&!pointForAnchor(i[key],g)) delete i[key];
  }
}
