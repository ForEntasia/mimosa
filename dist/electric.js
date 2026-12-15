import {splitMark,mountLinkPath,hasAxialLeads,resistorShapes,nearestWirePoint,mountLayerState,splitElectricWire,validateMount,mountPort,mountSymbols} from './mounts.js';

const joinsAll=new Set(['node','junction','corner']);
const commonLabel=node=>node.key==='earth'?'0':(['rail','netLabel'].includes(node.key)?node.label.trim():'');
const referencePrefixes={
  resistor:'R',variable:'R',pot:'P',shunt:'R',ntcResistor:'R',photoresistor:'R',
  capacitor:'C',polarcap:'C',inductor:'L',diode:'D',led:'D',photo:'D',schottky:'D',zener:'D',
  opamp:'A',opampPower:'A',opampEuropeanPlus:'A',opampTriangle:'A',
  dc:'E',ac:'E',cellSupply:'E',battery:'E',current:'I',open:'K',closed:'K',switcher:'K',
  npn:'Q',pnp:'Q',mos:'Q',transformer:'T',netLabel:'N'
};
export function renewCircuitReferences(nodes,added) {
  const existing=[...nodes],scopes=new Map();
  // Only copied aliases share the new namespace. Explicit wires still join any two pins.
  for(const node of added) if(nodes.length&&['earth','rail','netLabel'].includes(node.key)){
    const scope=node.netScope??'';
    if(!scopes.has(scope)) scopes.set(scope,node.id);
    node.netScope=scopes.get(scope);
  }
  for(const node of added) {
    const prefix=referencePrefixes[node.key];
    if(prefix&&node.key!=='netLabel'&&new RegExp('^'+prefix+'[0-9₀-₉]+$').test(node.label)) {
      node.label=nextCircuitReference(node.key,existing);
    }
    existing.push(node);
  }
}

export function nextCircuitReference(key,nodes) {
  const prefix=referencePrefixes[key];
  if(!prefix) return mountSymbols.get(key).label;
  const subscript='₀₁₂₃₄₅₆₇₈₉';
  const used=new Set(nodes.map(n=>n.label.replace(/[₀-₉]/g,d=>String(subscript.indexOf(d)))));
  let count=1;
  while(used.has(prefix+count)) count++;
  return prefix+count;
}

export const circuitPinKey=({id,port})=>id+':'+port;
export function inspectCircuit(drawing,{includeOpen=false}={}) {
  const parent=new Map(),pins=new Map(),used=new Set();
  const id=circuitPinKey;
  const root=key=>{
    while(parent.get(key)!==key) {
      parent.set(key,parent.get(parent.get(key)));
      key=parent.get(key);
    }
    return key;
  };
  const join=(a,b)=>{if(parent.has(a)&&parent.has(b)) parent.set(root(b),root(a));};
  const named=new Map();
  for(const node of drawing.nodes) {
    const terminals=mountSymbols.get(node.key).ports.flatMap((_,i)=>{
      const p=mountPort(node,i);
      if(p.kind!=='electric') return [];
      const key=id(p);
      pins.set(key,{node,port:i});parent.set(key,key);
      return [key];
    });
    if(joinsAll.has(node.key)) for(const pin of terminals.slice(1)) join(terminals[0],pin);
    const label=commonLabel(node)&&JSON.stringify([node.netScope??'',commonLabel(node)]);
    if(label&&terminals.length) {
      if(named.has(label)) join(named.get(label),terminals[0]);
      else named.set(label,terminals[0]);
    }
  }
  for(const link of drawing.links) {
    const a=id(link.a),b=id(link.b);
    if(!pins.has(a)||!pins.has(b)) continue;
    join(a,b);used.add(a);used.add(b);
  }
  const networks=new Map();
  for(const key of pins.keys()) {
    if(!includeOpen&&!used.has(key)) continue;
    const repr=root(key);
    if(!networks.has(repr)) networks.set(repr,{names:new Set(),pins:[],contacts:[]});
    const {node,port}=pins.get(key),net=networks.get(repr),label=commonLabel(node);
    if(label) net.names.add(label);
    net.contacts.push({node,port});
    if(!joinsAll.has(node.key)&&!label) net.pins.push({node,port});
  }
  const open=[...pins.entries()].filter(([key,{node}])=>!used.has(key)&&!joinsAll.has(node.key)).map(([,pin])=>pin);
  return {networks:[...networks.values()].map(({names,pins:members,contacts})=>({names:[...names],pins:members,contacts})),open};
}

// A number describes a connected conductor, including coincident net labels and ground symbols.
export function numberCircuit(drawing) {
  const {networks}=inspectCircuit(drawing,{includeOpen:true});
  const byPin=new Map();
  const reserved=new Set(networks.flatMap(net=>net.names));
  let next=1,branch=1,grounded=false;
  function branchNumber() {
    while(reserved.has('N'+branch)) branch++;
    return 'N'+branch++;
  }
  for(const net of networks) {
    const equipment=new Set(net.pins.filter(({node})=>
      mountSymbols.get(node.key).ports.filter(port=>port[2]==='electric').length>=2).map(({node})=>node.id));
    net.branchName=equipment.size>2?(net.names.join(' / ')||branchNumber()):null;
    net.number=net.names.includes('0')&&!grounded?'0':'N'+next++;
    if(net.number==='0') grounded=true;
    for(const {node,port} of net.contacts) byPin.set(circuitPinKey({id:node.id,port}),net);
  }
  return {networks,byPin};
}

const pinName=({node,port})=>{
  const label=node.label||mountSymbols.get(node.key).name;
  const ali=['opamp','opampPower','opampEuropeanPlus','opampTriangle'].includes(node.key);
  return label+' '+(ali?['−','+','sortie','V+','V−'][port]:'borne '+(port+1));
};
export function circuitReport(drawing) {
  const {networks,open}=inspectCircuit(drawing);
  const {byPin}=numberCircuit(drawing);
  const rows=networks.map(net=>{
    const {node,port}=net.contacts[0],number=byPin.get(circuitPinKey({id:node.id,port})).branchName;
    const title=net.names.join(' / ')||number||'Liaison';
    const pins=net.pins.map(pinName).join(', ');
    return title+(net.names.length>1?' (plusieurs noms)':'')+' — '+(pins||'liaisons de réseau')+(!number||title===number?'':' · '+number);
  });
  const free=open.map(pinName);
  const shorts=shortedParts(drawing).map(n=>'Court-circuit aux bornes de '+(n.label||mountSymbols.get(n.key).name));
  return [...shorts,networks.length+' réseau'+(networks.length===1?'':'x')+' câblé'+(networks.length===1?'':'s'),
    ...rows,'',free.length?free.length+' borne(s) libre(s) · '+free.join(', '):'Aucune borne électrique libre.'].join('\n');
}

// Freeze the original routes before changing the graph. Only explicit commands split wires.
function wireHit(data,link,point,layer) {
  if(!link||layer(link).locked||layer(link).hidden||link.rigid) return null;
  const node=data.nodes.find(n=>n.id===link.a.id);
  if(mountPort(node,link.a.port).kind!=='electric') return null;
  return nearestWirePoint(link,data,point);
}
function spliceBranch(link,hit,id,exit,uid,gap=0) {
  const [before,after]=splitMark(link.mark,hit,gap);
  return [{...link,mark:before,b:{id,port:0},bends:hit.path.slice(1,hit.index)},
    {...link,mark:after,id:uid(),a:{id,port:exit},bends:hit.path.slice(hit.index,-1)}];
}
export const insertable=['resistor','capacitor','inductor','diode','open','closed'];
export function insertDipole(data,wire,point,key,uid) {
  const link=data.links.find(l=>l.id===wire),hit=wireHit(data,link,point,mountLayerState(data));
  if(!hit||!insertable.includes(key)) throw Error('Choisis un fil électrique modifiable.');
  const {path,index}=hit,[x,y]=path[index-1],[u,v]=path[index];
  const turn=x===u?(v>y?1:3):(u>x?0:2);
  const length=Math.hypot(u-x,v-y);
  const margin=Math.max(...mountSymbols.get(key).ports.map(([px])=>Math.abs(px)))+6;
  if(length<2*margin) throw Error('Segment trop court pour ce dipôle. Allonge le fil ou choisis un autre segment.');
  const t=Math.max(margin,Math.min(length-margin,Math.hypot(hit.x-x,hit.y-y)))/length;
  const id=uid(),node={id,key,x:x+(u-x)*t,y:y+(v-y)*t,turn,label:nextCircuitReference(key,data.nodes),
    layer:link.layer,group:link.group};
  const links=data.links.flatMap(l=>l===link?spliceBranch(l,{...hit,x:node.x,y:node.y},id,1,uid,margin-6):[l]);
  return {data:validateMount({...data,nodes:[...data.nodes,node],links}),ref:{id,port:0}};
}
export function joinCrossing(data,wire,point,uid) {
  const layer=mountLayerState(data),first=data.links.find(l=>l.id===wire);
  const hit=wireHit(data,first,point,layer);
  if(!hit) throw Error('Choisis un fil électrique modifiable.');
  const vertical=h=>h.path[h.index][0]===h.path[h.index-1][0];
  const inside=(h,x,y)=>[h.path[h.index-1],h.path[h.index]].every(([a,b])=>a!==x||b!==y);
  for(const other of data.links) {
    if(other===first) continue;
    const second=wireHit(data,other,point,layer);
    if(!second||vertical(hit)===vertical(second)) continue;
    const x=vertical(hit)?hit.x:second.x,y=vertical(hit)?second.y:hit.y;
    if(Math.hypot(x-point.x,y-point.y)>9) continue;
    const crosses=h=>inside(h,x,y)&&[x,y].every((v,i)=>(h.path[h.index-1][i]-v)*(h.path[h.index][i]-v)<=0);
    if(!crosses(hit)||!crosses(second)) continue;
    const id=uid(),node={id,key:'junction',x,y,label:'',turn:0,layer:first.layer};
    const links=data.links.flatMap(l=>l===first||l===other?spliceBranch(l,l===first?hit:second,id,0,uid):[l]);
    return {data:validateMount({...data,nodes:[...data.nodes,node],links}),ref:{id,port:0}};
  }
  return splitElectricWire(data,wire,point,uid);
}

// A bypass requires continuity between the two pins, not an intersection on screen.
export function shortedParts(data) {
  const {byPin}=numberCircuit(data);
  return data.nodes.filter(n=>hasAxialLeads(n.key)&&!['closed','ammeter','fuse'].includes(n.key)&&
    byPin.get(n.id+':0')===byPin.get(n.id+':1'));
}

export function wireBranch(data,start) {
  const nodes=new Map(data.nodes.map(n=>[n.id,n])),adj=new Map(),layers=mountLayerState(data);
  const pin=ref=>joinsAll.has(nodes.get(ref.id).key)?ref.id:circuitPinKey(ref);
  for(const link of data.links) for(const [a,b] of [[link.a,link.b],[link.b,link.a]]) {
    const key=pin(a);
    if(!adj.has(key)) adj.set(key,[]);
    adj.get(key).push({ref:b,link});
  }
  const eligible=n=>hasAxialLeads(n.key)||joinsAll.has(n.key)&&(adj.get(n.id)?.length===2);
  const ids=new Set(),queue=[start];
  while(queue.length) {
    const id=queue.pop(),n=nodes.get(id);
    if(!n||ids.has(id)||!eligible(n)||layers(n).locked||layers(n).hidden) continue;
    ids.add(id);
    const groups=joinsAll.has(n.key)?[adj.get(id)]:[0,1].map(i=>adj.get(id+':'+i)).filter(a=>a?.length===1);
    for(const edges of groups) for(const {ref,link} of edges) {
      if(layers(link).locked||layers(link).hidden) continue;
      if(joinsAll.has(nodes.get(ref.id).key)||adj.get(pin(ref)).length===1) queue.push(ref.id);
    }
  }
  return ids;
}

export function replaceDipole(data,id,key) {
  const node=data.nodes.find(n=>n.id===id);
  if(!node||!hasAxialLeads(node.key)||!hasAxialLeads(key)) throw Error('Sélectionne un dipôle axial.');
  if(node.key===key) return data;
  const next={...node,key,label:nextCircuitReference(key,data.nodes.filter(n=>n!==node))};
  delete next.value;delete next.paint;delete next.realModel;
  if(node.paint?.scale&&node.paint.scale!==1) next.scale=(node.scale??1)*node.paint.scale;
  if(node.electricStyle&&!resistorShapes.includes(key)) {
    next.electricStyle={...node.electricStyle};delete next.electricStyle.shape;
  }
  return validateMount({...data,nodes:data.nodes.map(n=>n===node?next:n)});
}

const same=(a,b)=>a.id===b.id&&a.port===b.port;
const touches=(link,p)=>same(link.a,p)||same(link.b,p);
const opposite=(link,p)=>same(link.a,p)?link.b:link.a;
const other=p=>({id:p.id,port:1-p.port});

export function convertPair(data,first,second,mode,uid) {
  const {byPin}=numberCircuit(data),net=p=>byPin.get(circuitPinKey(p));
  const pair=[first,second].map(id=>data.nodes.find(n=>n.id===id));
  if(first===second||!pair.every(n=>n&&hasAxialLeads(n.key))) throw Error('Choisis deux dipôles distincts.');
  const pins=id=>[0,1].map(port=>({id,port}));
  const [a,b]=[pins(first),pins(second)];
  const shared=a.flatMap(x=>b.filter(y=>net(x)===net(y)).map(y=>[x,y]));
  if(net(a[0])===net(a[1])||net(b[0])===net(b[1])) throw Error('Retire le court-circuit avant la conversion.');
  const links=data.links.slice();
  const attach=(x,y)=>links.push({id:uid(),a:x,b:y});
  if(mode==='parallel') {
    if(shared.length!==1) throw Error('Il faut deux dipôles en série.');
    const [x,y]=shared[0];
    const bridge=links.find(l=>touches(l,x)&&touches(l,y));
    if(!bridge||links.filter(l=>touches(l,x)||touches(l,y)).length!==1)
      throw Error('Un fil direct sans dérivation doit relier les deux dipôles.');
    links.splice(links.indexOf(bridge),1);
    attach(other(x),y);attach(x,other(y));
  } else if(mode==='series') {
    if(shared.length!==2) throw Error('Les deux dipôles doivent être en parallèle.');
    // Preserve all external taps on the first input and the second output.
    for(const [x,y] of shared) {
      const [remove,keep]=x.port===1?[x,y]:[y,x];
      const edges=links.filter(l=>touches(l,remove));
      const direct=edges.find(l=>touches(l,keep));
      if(!direct&&edges.length!==1) throw Error('Dérivation ambiguë. Regroupe les départs sur une jonction.');
      const cut=direct??edges[0];
      if(!cut) throw Error('Raccord de branche introuvable.');
      links.splice(links.indexOf(cut),1);
      for(const edge of edges) if(edge!==cut) {
        const far=opposite(edge,remove);
        if(links.some(l=>touches(l,keep)&&touches(l,far))) throw Error('Raccord en double. Nettoie les fils avant la conversion.');
        links[links.indexOf(edge)]={...edge,[same(edge.a,remove)?'a':'b']:keep,bends:undefined};
      }
    }
    attach(a[1],shared[0][1]);
  } else throw Error('Association inconnue.');
  return validateMount({...data,links});
}

// Only remove a line when its endpoints remain electrically linked AND the
// remaining lines on that network cover every segment of its original route.
export function cleanWires(data) {
  const known=new Map(data.nodes.map(n=>[n.id,n])),layer=mountLayerState(data);
  const segments=link=>{
    const path=mountLinkPath(link,data,known);
    return path.slice(1).map(([x,y],i)=>{
      const [u,v]=path[i],vertical=x===u;
      return [vertical?'v'+x:'h'+y,vertical?Math.min(y,v):Math.min(x,u),vertical?Math.max(y,v):Math.max(x,u)];
    });
  };
  const routes=new Map(),lines=new Map();
  for(const l of data.links) {
    if(layer(l).hidden||mountPort(known.get(l.a.id),l.a.port).kind!=='electric') continue;
    const route=segments(l);routes.set(l,route);
    for(const [axis,start,end] of route) {
      if(!lines.has(axis)) lines.set(axis,[]);
      lines.get(axis).push({l,start,end});
    }
  }
  for(const line of lines.values()) line.sort((a,b)=>a.start-b.start);
  const active=new Set(data.links);
  for(const [link,route] of routes){
    if(layer(link).locked||link.group||!route.length) continue;
    const covered=net=>route.every(([axis,start,end])=>{
      let cursor=start;
      for(const segment of lines.get(axis)){
        if(segment.start>cursor) break;
        if(segment.l!==link&&active.has(segment.l)&&(!net||net(segment.l.a)===net(link.a))) cursor=Math.max(cursor,segment.end);
        if(cursor>=end) return true;
      }
      return false;
    });
    if(!covered()) continue;
    const {byPin}=numberCircuit({...data,links:[...active].filter(l=>l!==link)});
    const net=p=>byPin.get(circuitPinKey(p));
    if(net(link.a)===net(link.b)&&covered(net)) active.delete(link);
  }
  return {...data,links:[...active]};
}

// Fundamental cycles of the two-terminal graph. Crossings have no incidence.
export function circuitLoops(data) {
  const {byPin}=numberCircuit(data),forest=new Map(),loops=[];
  function edge(a,b,node) {
    if(!forest.has(a)) forest.set(a,[]);
    forest.get(a).push({to:b,node});
  }
  for(const node of data.nodes) {
    const ports=mountSymbols.get(node.key).ports;
    if(ports.length!==2||ports.some(p=>p[2]!=='electric')||joinsAll.has(node.key)) continue;
    const a=byPin.get(node.id+':0'),b=byPin.get(node.id+':1');
    if(a===b) continue;
    const queue=[a],via=new Map([[a,null]]);
    for(let i=0;i<queue.length&&!via.has(b);i++) {
      const from=queue[i];
      for(const e of forest.get(from)??[]) if(!via.has(e.to)) {
        via.set(e.to,{from,node:e.node});queue.push(e.to);
      }
    }
    if(!via.has(b)) {edge(a,b,node);edge(b,a,node);continue;}
    const loop=[node];
    for(let v=b;v!==a;v=via.get(v).from) loop.push(via.get(v).node);
    loops.push(loop);
  }
  return loops;
}
