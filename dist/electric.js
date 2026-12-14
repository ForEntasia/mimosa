import {mountPort,mountSymbols} from './mounts.js';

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
  const existing=[...nodes];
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
    const label=commonLabel(node);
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
  let next=1,branch=1;
  function branchNumber() {
    while(reserved.has('N'+branch)) branch++;
    return 'N'+branch++;
  }
  for(const net of networks) {
    const equipment=new Set(net.pins.filter(({node})=>
      mountSymbols.get(node.key).ports.filter(port=>port[2]==='electric').length>=2).map(({node})=>node.id));
    net.branchName=equipment.size>2?(net.names.join(' / ')||branchNumber()):null;
    net.number=net.names.includes('0')?'0':'N'+next++;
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
