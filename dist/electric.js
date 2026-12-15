import {nearestWirePoint,mountLayerState,splitElectricWire,validateMount,mountPort,mountSymbols} from './mounts.js';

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
  return [networks.length+' réseau'+(networks.length===1?'':'x')+' câblé'+(networks.length===1?'':'s'),
    ...rows,'',free.length?free.length+' borne(s) libre(s) · '+free.join(', '):'Aucune borne électrique libre.'].join('\n');
}

// Freeze the original routes before changing the graph. Only explicit commands split wires.
function wireHit(data,link,point,layer) {
  if(!link||layer(link).locked||layer(link).hidden||link.rigid) return null;
  const node=data.nodes.find(n=>n.id===link.a.id);
  if(mountPort(node,link.a.port).kind!=='electric') return null;
  return nearestWirePoint(link,data,point);
}
function spliceBranch(link,hit,id,exit,uid) {
  return [{...link,b:{id,port:0},bends:hit.path.slice(1,hit.index)},
    {...link,id:uid(),a:{id,port:exit},bends:hit.path.slice(hit.index,-1)}];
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
  const links=data.links.flatMap(l=>l===link?spliceBranch(l,hit,id,1,uid):[l]);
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
