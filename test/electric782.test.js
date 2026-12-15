import test from 'node:test';
import assert from 'node:assert/strict';
import {blankMount,validateMount,mountPort,mountLinkPath} from '../dist/mounts.js';
import {inspectCircuit,circuitReport,shortedParts,wireBranch,replaceDipole,convertPair,cleanWires} from '../dist/electric.js';
import {transformMountSelection} from '../dist/mountselection.js';
let i=0;
const uid=()=>'id'+(++i);
const node=(id,x,y,key='resistor')=>({key,id,label:id,x,y,turn:0});
const link=(a,p,b,q)=>({id:uid(),a:{id:a,port:p},b:{id:b,port:q},bends:[]});
const series=()=>({...blankMount(),nodes:[node('R1',100,96),node('R2',280,96),node('j',384,96,'junction'),node('R3',480,96),node('R4',480,192)],
  links:[link('R1',1,'R2',0),link('R2',1,'j',0),link('j',0,'R3',0),link('j',0,'R4',0)]});
const nets=d=>inspectCircuit(d).networks.map(n=>n.pins.map(p=>p.node.id+':'+p.port).sort().join(',')).sort();
test('Déplacement de branche arrêté à la dérivation et remplacement sans perte de bornes',()=>{
  const d=series(),ids=wireBranch(d,'R1');
  assert.deepEqual([...ids].sort(),['R1','R2']);
  const moved=transformMountSelection(d,new Map(d.nodes.filter(n=>ids.has(n.id)).map(n=>[n.id,{x:n.x,y:n.y+48}])));
  assert.equal(moved.nodes[2].y,96);
  d.nodes[0].value='5 Ω';d.nodes[0].electricStyle={shape:'us',length:96};
  const replaced=replaceDipole(d,'R1','capacitor');
  assert.equal(replaced.nodes[0].value,undefined);
  assert.equal(replaced.nodes[0].electricStyle.shape,undefined);
  assert.deepEqual(mountPort(replaced.nodes[0],0),mountPort(d.nodes[0],0));
  assert.deepEqual(nets(replaced),nets(d));assert.deepEqual(nets(moved),nets(d));
});
test('Série et parallèle réversibles, sans absorber la dérivation',()=>{
  const d=series(),parallel=convertPair(d,'R1','R2','parallel',uid);
  assert.deepEqual(nets(parallel),['R1:0,R2:0','R1:1,R2:1,R3:0,R4:0']);
  assert.deepEqual(nets(convertPair(parallel,'R1','R2','series',uid)),nets(d));
  const tapped={...d,links:[...d.links,link('R1',1,'R4',1)]};
  assert.throws(()=>convertPair(tapped,'R1','R2','parallel',uid),/dérivation/);
});
test('Détection par connectivité réelle, sans fusion par superposition',()=>{
  const d=series();d.nodes[1].x=d.nodes[0].x;
  assert.equal(shortedParts(d).length,0);
  d.links.push(link('R1',0,'R2',0));
  assert.deepEqual(shortedParts(d).map(n=>n.id),['R1']);
  assert.match(circuitReport(d),/Court-circuit.*R1/);
});
test('Nettoyage des segments recouverts et conservation des réseaux',()=>{
  const d={...blankMount(),nodes:[node('a',0,0,'junction'),node('b',84,0,'junction'),node('c',168,0,'junction')],
    links:[link('a',0,'c',0),link('a',0,'b',0),link('b',0,'c',0)]};
  const clean=cleanWires(d);
  assert.equal(clean.links.length,2);
  assert.equal(inspectCircuit(validateMount(clean)).networks.length,1);
});
test('Routage automatique autour d’obstacles décalés',()=>{
  const d={...blankMount(),nodes:[node('a',0,0),node('b',384,192),node('x',192,0),node('y',192,192),node('z',48,96,'opamp'),node('w',336,96,'opamp')],
    links:[{...link('a',1,'b',0),bends:undefined}]};
  const path=mountLinkPath(d.links[0],d);
  for(const [i,[x,y]] of path.entries()) if(i){
    const [u,v]=path[i-1];assert(x===u||y===v);
    for(const n of d.nodes.slice(2))assert(!(Math.min(x,u)<n.x+36&&Math.max(x,u)>n.x-36&&Math.min(y,v)<n.y+10&&Math.max(y,v)>n.y-10));
  }
});

import {instantiateMount} from '../dist/mounts.js';
import {explainedMountTemplates} from '../dist/mountlibrary.js';
const example=name=>instantiateMount(explainedMountTemplates('physics').find(t=>t.name===name),uid,'physics');
test('Pont de Wheatstone · déplacer un bras et remplacer R₁ sans modifier les réseaux',()=>{
  const d=example('Pont de Wheatstone'),r=d.nodes.find(n=>n.label==='R₁');
  const ids=wireBranch(d,r.id);
  assert(ids.has(r.id));
  assert(!d.nodes.some(n=>ids.has(n.id)&&['A','B','R₂','R₃','Rₓ'].includes(n.label)));
  const moved=transformMountSelection(d,new Map(d.nodes.filter(n=>ids.has(n.id)).map(n=>[n.id,{x:n.x+24,y:n.y}])));
  assert.deepEqual(nets(replaceDipole(moved,r.id,'variable')),nets(d));
});
test('Les deux rails parallèles du RLC évitent les corps des deux dipôles',()=>{
  const d=example('Circuit RLC série'),[r,l]=d.nodes.slice(1,3);
  const parallel=convertPair(d,r.id,l.id,'parallel',uid);
  const rails=parallel.links.slice(-2).map(link=>mountLinkPath(link,parallel));
  assert(rails.some(path=>path.some(([,y])=>y<r.y)));
  assert(rails.some(path=>path.some(([,y])=>y>r.y)));
  for(const path of rails) for(const [i,[x,y]] of path.entries()) if(i){
    const [u,v]=path[i-1];
    if(y===v&&y===r.y) for(const n of [r,l]) assert(Math.max(x,u)<=n.x-36||Math.min(x,u)>=n.x+36);
  }
});
