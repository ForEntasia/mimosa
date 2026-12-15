import {selectionArea} from './canvascontrols.js';
import {rotateCoordinates,mountLabels,mountLabelText,mountLocal,mountAngle,mountExtent,mountLayers,mountLayerFor,mountLayerState,mountLinkPath,mountMechanicalPaths,mountOrientation,mountPort,mountGuides,rigidMembers} from './mounts.js';

export function mountItems(data) {
  return [...data.nodes,...data.links,...(data.guides??[])];
}

export function connectedSelection(data,ids) {
  const layer=mountLayerState(data);
  const usable=item=>!layer(item).locked&&!layer(item).hidden;
  const nodes=new Set(data.nodes.filter(usable).map(n=>n.id));
  const adjacency=new Map([...nodes].map(id=>[id,[]]));
  const found=new Set(),pending=[];
  for(const id of ids) if(nodes.has(id)) pending.push(id);
  for(const link of data.links) {
    const members=[link.a.id,link.b.id];
    if(link.mechanical?.pulley) members.push(link.mechanical.pulley);
    if(!usable(link)||!members.every(id=>nodes.has(id))) continue;
    for(const id of members) adjacency.get(id).push({link,members});
    if(ids.has(link.id)) pending.push(...members);
  }
  while(pending.length) {
    const id=pending.pop();
    if(found.has(id)) continue;
    found.add(id);
    for(const {link,members} of adjacency.get(id)) {
      found.add(link.id);
      pending.push(...members);
    }
  }
  for(const guide of data.guides??[]) if(usable(guide)&&guide.refs.every(id=>found.has(id))) found.add(guide.id);
  return mountItems(data).filter(item=>found.has(item.id)&&!item.rigid&&
    !['mechanicalEnd','opticalRayPoint','opticalAxisPoint'].includes(item.key)).map(item=>item.id);
}

export function selectionInArea(data,polygon,mode='touch') {
  const area=selectionArea(polygon,mode);
  if(!area.valid) return [];
  const layer=mountLayerState(data),usable=item=>!layer(item).locked&&!layer(item).hidden;
  const known=new Map(data.nodes.map(node=>[node.id,node]));
  const labels=mountLabels({...data,nodes:data.nodes.filter(n=>!layer(n).hidden)});
  const nodes=data.nodes.filter(n=>{
    if(!usable(n)||['mechanicalEnd','opticalRayPoint','opticalAxisPoint'].includes(n.key)) return false;
    const [w,h]=mountExtent({...n,turn:0,angle:0});
    const corners=[[-w,-h],[w,-h],[w,h],[-w,h]].map(([u,v])=>{
      const [x,y]=mountLocal(n,u,v);
      return [n.x+x,n.y+y];
    });
    const parts=[area.path(corners,true)],label=labels.get(n.id);
    if(label) {
      const width=mountLabelText(n).length*7.6;
      const left=label.x-(label.anchor==='middle'?width/2:label.anchor==='end'?width:0);
      parts.push(area.box(left,label.y-8,width,16));
    }
    return area.matches(parts);
  });
  const links=data.links.filter(l=>{
    if(l.rigid||!usable(l)||[l.a,l.b].some(ref=>layer(known.get(ref.id)).hidden)) return false;
    const paths=l.mechanical?mountMechanicalPaths(l,known):[mountLinkPath(l,data,known)];
    return area.matches(paths.map(points=>area.path(points)));
  });
  const guides=mountGuides(data,known).filter(({guide,marker,paths,circles,labels})=>usable(guide)&&
    area.matches([...(marker?[area.contains(marker)]:[]),...paths.map(({a,b})=>area.segment(a,b)),
      ...labels.map(({point})=>area.contains(point)),...circles.map(({point:[x,y],radius:r})=>
        area.path(Array.from({length:32},(_,i)=>[x+r*Math.cos(i*Math.PI/16),y+r*Math.sin(i*Math.PI/16)]),true))]))
    .map(v=>v.guide);
  return [...nodes,...links,...guides].map(item=>item.id);
}

export function selectedNodeIds(data,ids) {
  const known=new Map(data.nodes.map(node=>[node.id,node])),nodes=new Set([...ids].filter(id=>known.has(id)));
  for(const link of data.links.filter(link=>ids.has(link.id))) {
    for(const ref of [link.a,link.b]) if(['mechanicalEnd','opticalRayPoint','opticalAxisPoint'].includes(known.get(ref.id).key)) nodes.add(ref.id);
  }
  return [...nodes];
}

export function geometryBounds(data,ids) {
  const nodes=data.nodes.filter(n=>ids.includes(n.id));
  if(!nodes.length) return null;
  const boxes=nodes.map(n=>{const [w,h]=mountExtent(n);return [n.x-w,n.y-h,n.x+w,n.y+h];});
  return [Math.min(...boxes.map(b=>b[0])),Math.min(...boxes.map(b=>b[1])),
    Math.max(...boxes.map(b=>b[2])),Math.max(...boxes.map(b=>b[3]))];
}

// Le barycentre reste fixe sous rotation, même pour un groupe asymétrique.
export function groupFrame(data,selection) {
  const ids=new Set(selectedNodeIds(data,selection));
  if(!ids.size) return null;
  const rigid=new Set(data.links.filter(l=>l.rigid).flatMap(l=>[l.a.id,l.b.id]));
  for(const id of ids) if(rigid.has(id)) for(const member of rigidMembers(data,id)) ids.add(member);
  const nodes=data.nodes.filter(n=>ids.has(n.id));
  const x=nodes.reduce((sum,n)=>sum+n.x,0)/nodes.length,y=nodes.reduce((sum,n)=>sum+n.y,0)/nodes.length;
  const [l,t,r,b]=geometryBounds(data,[...ids]);
  return {x,y,w:Math.max(x-l,r-x),h:Math.max(y-t,b-y),ids};
}

export function transformGroup(data,frame,degrees=0,ratio=1) {
  if(!frame||!Number.isFinite(degrees)||degrees%30||!Number.isFinite(ratio)||ratio<=0)
    throw Error('Choisis un angle multiple de 30° et une échelle positive.');
  const {x,y,ids}=frame,layer=mountLayerState(data);
  const check=item=>{
    if(layer(item).locked||layer(item).hidden) throw Error('Le groupe contient un élément protégé.');
  };
  const scales=data.nodes.filter(n=>ids.has(n.id)).map(n=>n.scale??1);
  const k=Math.max(.25/Math.min(...scales),Math.min(4/Math.max(...scales),ratio));
  if(!degrees&&k===1) return data;
  function point(u,v) {
    const [dx,dy]=rotateCoordinates(u-x,v-y,degrees);
    return [x+k*dx,y+k*dy];
  }
  const before=new Map(data.nodes.map(n=>[n.id,n])),after=new Map(before);
  for(const id of ids) {
    const n=before.get(id);
    check(n);
    const [u,v]=point(n.x,n.y);
    const next={...n,x:u,y:v,...mountOrientation(mountAngle(n)+degrees)};
    if(!next.angle) delete next.angle;
    if(k!==1) next.scale=Math.max(.25,Math.min(4,(n.scale??1)*k));
    after.set(id,next);
  }
  const links=data.links.map(link=>{
    const a=ids.has(link.a.id),b=ids.has(link.b.id);
    if(!a&&!b) return link;
    check(link);
    if(a&&link.mechanical?.follow&&(!b||link.mechanical.follow!=='local')) {
      const end=before.get(link.b.id);
      check(end);
      const old=mountPort(before.get(link.a.id),link.a.port),port=mountPort(after.get(link.a.id),link.a.port);
      const [dx,dy]=rotateCoordinates(end.x-old.x,end.y-old.y,link.mechanical.follow==='local'?degrees:0);
      after.set(end.id,{...end,x:port.x+k*dx,y:port.y+k*dy});
    }
    return a&&b&&link.bends?{...link,bends:link.bends.map(([u,v])=>point(u,v))}:link;
  });
  return {...data,nodes:[...after.values()],links};
}

export function transformMountSelection(data,targets,{mirror=null}={}) {
  const known=new Map(data.nodes.map(n=>[n.id,n])),delta=new Map(),layer=mountLayerState(data);
  const companions=new Map();
  for(const [id,position] of targets) {
    const n=known.get(id);
    if(!n) continue;
    const dx=position.x-n.x,dy=position.y-n.y;
    const members=rigidMembers(data,id);
    for(const member of members) {
      companions.set(member,known.get(member));
      const prior=delta.get(member);
      if(!mirror&&prior&&Math.hypot(prior.dx-dx,prior.dy-dy)>1e-7)
        throw Error('Les pièces emboîtées doivent se déplacer ensemble.');
      delta.set(member,{dx,dy});
    }
  }
  if(!mirror) for(const [id,{dx,dy}] of delta) {
    if(Math.hypot(dx,dy)<1e-8) {delta.delete(id);companions.delete(id);}
  }
  const reflected=(x,y)=>mirror.axis==='x'?[2*mirror.value-x,y]:[x,2*mirror.value-y];
  function mapPoint(x,y,id) {
    const shift=delta.get(id);
    if(!shift) return [x,y];
    return mirror?reflected(x,y):[x+shift.dx,y+shift.dy];
  }
  for(const link of data.links) {
    if(!link.mechanical?.follow||!delta.has(link.a.id)||delta.has(link.b.id)) continue;
    const prior=known.get(link.b.id),source=known.get(link.a.id),port=mountPort(source,link.a.port);
    const [x,y]=mapPoint(port.x,port.y,source.id);
    companions.set(prior.id,prior);
    delta.set(prior.id,{dx:x-port.x,dy:y-port.y});
  }
  if([...companions.values()].some(n=>layer(n).locked)) throw Error('Déverrouille le calque des pièces solidaires avant de les déplacer.');
  const nodes=data.nodes.map(n=>{
    if(!delta.has(n.id)) return n;
    const [x,y]=mapPoint(n.x,n.y,n.id);
    if(!mirror) return {...n,x,y};
    const flip=mirror.axis==='x'?'flipX':'flipY';
    const side=mirror.axis==='x'?{gauche:'droite',droite:'gauche'}:{haut:'bas',bas:'haut'};
    return {...n,x,y,...mountOrientation(-mountAngle(n)),[flip]:!n[flip],
      ...(n.labelSide?{labelSide:side[n.labelSide]??n.labelSide}:{}),
      ...(mirror.axis==='x'&&n.callouts?{callouts:n.callouts.map(c=>({...c,side:c.side==='left'?'right':'left'}))}:{})};
  });
  const links=data.links.map(link=>{
    const a=delta.get(link.a.id),b=delta.get(link.b.id);
    if(!a||!b) return link;
    if(mirror&&link.mechanical) {
      const {style,pulley,curve,clockwise}=link.mechanical;
      if(style==='dimension') return {...link,mechanical:{...link.mechanical,offset:-(link.mechanical.offset??0),curve:-(curve??0)}};
      if(['arc','trajectory'].includes(style)) return {...link,mechanical:{...link.mechanical,curve:-(curve??.28)}};
      if(pulley&&delta.has(pulley)) return {...link,mechanical:{...link.mechanical,clockwise:!clockwise}};
    }
    if(!link.bends||!mirror&&(a.dx!==b.dx||a.dy!==b.dy)) return link;
    return {...link,bends:link.bends.map(point=>mapPoint(...point,link.a.id))};
  });
  return {...data,nodes,links};
}

export function copyMountSelection(data,ids) {
  const selected=new Set(ids);
  for(const guide of data.guides??[]) if(selected.has(guide.id)) for(const ref of guide.refs) selected.add(ref);
  const nodes=new Set(data.nodes.filter(n=>selected.has(n.id)).map(n=>n.id));
  for(const link of data.links) {
    if(!selected.has(link.id)&&!(link.mechanical?.follow&&nodes.has(link.a.id))) continue;
    nodes.add(link.a.id);nodes.add(link.b.id);
    if(link.mechanical?.pulley) nodes.add(link.mechanical.pulley);
  }
  const links=data.links.filter(l=>nodes.has(l.a.id)&&nodes.has(l.b.id)&&
    (!l.mechanical?.pulley||nodes.has(l.mechanical.pulley)));
  const available=new Set([...nodes,...links.map(l=>l.id)]);
  return withGroups(data,{nodes:data.nodes.filter(n=>nodes.has(n.id)),links,
    guides:(data.guides??[]).filter(g=>g.refs.every(ref=>available.has(ref)))});
}

export function pasteMountSelection(data,sample,newId,offset) {
  sample=structuredClone(sample);
  const ids=new Map([...mountItems(sample),...(sample.groups??[])].map(item=>[item.id,newId()]));
  const groups=(sample.groups??[]).map(g=>({...g,id:ids.get(g.id),...(g.parent?{parent:ids.get(g.parent)}:{})}));
  for(const item of mountItems(sample)) if(item.group) item.group=ids.get(item.group);
  const byId=item=>ids.get(item.id);
  const destinationLayers=new Set(mountLayers(data).filter(layer=>!layer.hidden&&!layer.locked).map(layer=>layer.id));
  const keepLayer=layer=>destinationLayers.has(layer)?{layer}:{};
  const {x:dx,y:dy}=offset;
  const nodes=sample.nodes.map(n=>{
    const {layer,study,...copy}=n;
    if(study) {
      const refs=study.refs?.map(id=>ids.get(id)),diffractionRefs=study.diffractionRefs&&
        Object.fromEntries(Object.entries(study.diffractionRefs).map(([role,id])=>[role,ids.get(id)]));
      const {refs:oldRefs,diffractionRefs:oldDiffraction,...params}=study;
      copy.study={...params,...(refs?.every(Boolean)?{refs}:{}),
        ...(diffractionRefs&&Object.values(diffractionRefs).every(Boolean)?{diffractionRefs}:{})};
    }
    return {...copy,...keepLayer(layer),id:byId(n),x:n.x+dx,y:n.y+dy};
  });
  const links=sample.links.map(l=>{
    const {layer,...copy}=l;
    return {...copy,...keepLayer(layer),id:byId(l),a:{...l.a,id:ids.get(l.a.id)},b:{...l.b,id:ids.get(l.b.id)},
      ...(l.bends?{bends:l.bends.map(([x,y])=>[x+dx,y+dy])}:{}),
      ...(l.mechanical?.pulley?{mechanical:{...l.mechanical,pulley:ids.get(l.mechanical.pulley)}}:{})};
  });
  const guides=sample.guides.map(g=>{
    const {layer,...copy}=g;
    return {...copy,...keepLayer(layer),id:byId(g),refs:g.refs.map(id=>ids.get(id))};
  });
  return {data:{...data,...(groups.length?{groups:[...(data.groups??[]),...groups]}:{}),nodes:[...data.nodes,...nodes],links:[...data.links,...links],...(guides.length?{guides:[...(data.guides??[]),...guides]}:{})},
    ids:[...nodes.filter(n=>!['mechanicalEnd','opticalRayPoint','opticalAxisPoint'].includes(n.key)),...links.filter(l=>!l.rigid),...guides].map(item=>item.id)};
}

// Au niveau ouvert, chaque enfant direct est une unité de sélection.
function units(data,scope=null) {
  const parents=new Map((data.groups??[]).map(g=>[g.id,g.parent??null]));
  const result=new Map();
  for(const item of mountItems(data)) {
    let key=item.id,parent=item.group??null;
    while(parent&&parent!==scope) {
      key=parent;parent=parents.get(parent)??null;
    }
    if(parent!==scope) continue;
    if(!result.has(key)) result.set(key,[]);
    result.get(key).push(item);
  }
  return result;
}

export function groupMembers(data,ids,scope=null) {
  const wanted=new Set(ids),state=mountLayerState(data),result=[];
  for(const [key,items] of units(data,scope)) {
    if(!wanted.has(key)&&!items.some(item=>wanted.has(item.id))) continue;
    for(const item of items) if(!state(item).locked&&!state(item).hidden&&!item.rigid&&
      !['mechanicalEnd','opticalRayPoint','opticalAxisPoint'].includes(item.key)) result.push(item.id);
  }
  return result;
}

function selectedUnits(data,ids,scope) {
  const state=mountLayerState(data),selected=new Map();
  for(const [key,items] of units(data,scope)) {
    if(!items.some(item=>ids.has(item.id))) continue;
    if(items.some(i=>state(i).locked||state(i).hidden)) throw Error('Un membre est verrouillé ou masqué.');
    selected.set(key,items);
  }
  return selected;
}

function reparent(data,keys,parent) {
  function assign(o,field) {
    if(!keys.has(o.id)) return o;
    const next={...o};
    if(parent) next[field]=parent;else delete next[field];
    return next;
  }
  const map=item=>assign(item,'group');
  return {...data,nodes:data.nodes.map(map),links:data.links.map(map),
    ...(data.guides?{guides:data.guides.map(map)}:{}),
    groups:(data.groups??[]).map(g=>assign(g,'parent'))};
}

export function groupSelection(data,ids,scope,id,name) {
  const parts=selectedUnits(data,ids,scope);
  if(parts.size<2) throw Error('Sélectionne au moins deux objets ou groupes distincts.');
  const result=reparent(data,parts,id);
  result.groups.push({id,name,...(scope?{parent:scope}:{})});
  return result;
}

export function extractMembers(data,ids,scope) {
  const group=data.groups?.find(g=>g.id===scope);
  if(!group) throw Error('Entre dans un groupe avant de sortir un élément.');
  return reparent(data,selectedUnits(data,ids,scope),group.parent);
}

export function ungroup(data,id) {
  const group=data.groups?.find(g=>g.id===id);
  if(!group||group.locked||group.hidden) throw Error('Groupe absent, masqué ou verrouillé.');
  const keys=new Set([...mountItems(data).filter(o=>o.group===id),...data.groups.filter(g=>g.parent===id)].map(o=>o.id));
  const result=reparent(data,keys,group.parent);
  result.groups=result.groups.filter(g=>g.id!==id);
  return result;
}

export function stackSelection(data,ids,front) {
  const order=list=>[...list.filter(i=>ids.has(i.id)!==front),...list.filter(i=>ids.has(i.id)===front)];
  return {...data,nodes:order(data.nodes),links:order(data.links),...(data.guides?{guides:order(data.guides)}:{})};
}

export function arrangeUnits(data,ids,scope,operation) {
  const axis=['left','right','centerX','spaceX'].includes(operation)?'x':'y';
  const parts=[],targets=new Map(),nodes=new Map(data.nodes.map(n=>[n.id,n]));
  for(const items of selectedUnits(data,ids,scope).values()) {
    const members=items.filter(i=>nodes.has(i.id));
    if(!members.length) continue;
    const [l,t,r,b]=geometryBounds(data,members.map(n=>n.id));
    const [start,end]=axis==='x'?[l,r]:[t,b];
    parts.push({members,start,end,center:(start+end)/2});
  }
  const spacing=operation.startsWith('space');
  if(parts.length<(spacing?3:2)) throw Error('Sélectionne davantage de groupes ou entre dans le groupe.');
  parts.sort((a,b)=>a.center-b.center);
  const min=Math.min(...parts.map(p=>p.start)),max=Math.max(...parts.map(p=>p.end));
  parts.forEach(({members,start,end,center},i)=>{
    const step=(parts.at(-1).center-parts[0].center)/(parts.length-1);
    const delta=spacing?parts[0].center+step*i-center:
      ['left','top'].includes(operation)?min-start:['right','bottom'].includes(operation)?max-end:(min+max)/2-center;
    for(const n of members) targets.set(n.id,{...n,[axis]:n[axis]+delta});
  });
  return transformMountSelection(data,targets);
}

function withGroups(data,sample) {
  const groups=new Map((data.groups??[]).map(g=>[g.id,g])),used=new Set();
  for(const item of mountItems(sample)) {
    for(let id=item.group;id&&!used.has(id);id=groups.get(id)?.parent) used.add(id);
  }
  return used.size?{...sample,groups:[...groups.values()].filter(g=>used.has(g.id))}:sample;
}

export function duplicateLayer(data,layerId,newId) {
  const layer=mountLayers(data).find(l=>l.id===layerId);
  if(!layer) throw Error('Calque inconnu.');
  const own=item=>mountLayerFor(item)===layerId;
  const selected=new Set(mountItems(data).filter(own).map(o=>o.id));
  if(!selected.size) throw Error('Le calque est vide.');
  // Un tracé copié emporte ses supports. Un raccord externe non sélectionné reste sur l’original.
  for(const guide of data.guides??[]) if(own(guide)) for(const id of guide.refs) selected.add(id);
  for(const link of data.links) if(selected.has(link.id)) {
    selected.add(link.a.id);selected.add(link.b.id);
    if(link.mechanical?.pulley) selected.add(link.mechanical.pulley);
  }
  const nodes=data.nodes.filter(n=>selected.has(n.id));
  const links=data.links.filter(l=>selected.has(l.id)||
    selected.has(l.a.id)&&selected.has(l.b.id)&&(!l.mechanical?.pulley||selected.has(l.mechanical.pulley)));
  const guides=(data.guides??[]).filter(own);
  const sample=structuredClone(withGroups(data,{nodes,links,guides}));
  const id=newId(),name=layer.name.slice(0,92)+' · copie';
  for(const item of mountItems(sample)) item.layer=id;
  return pasteMountSelection({...data,layers:[...(data.layers??[]),{id,name}]},sample,newId,{x:24,y:24});
}
