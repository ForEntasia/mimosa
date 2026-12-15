import test from 'node:test';
import assert from 'node:assert/strict';
import {solveCircuit,circuitSolutionText} from '../dist/circuitsolve.js';
const part=(key,label)=>({id:label,key,label,turn:0,x:0,y:0});
const link=(a,port,b,q=0)=>({id:a+b,a:{id:a,port},b:{id:b,port:q}});
const divider={nodes:[part('terminalIn','Ve'),part('resistor','R1'),part('resistor','R2'),part('earth','G'),part('terminalOut','Vs')],
  links:[link('Ve',0,'R1'),link('R1',1,'R2'),link('R2',1,'G'),link('R2',0,'Vs')]};
import {wireAnchor,validateMount,splitElectricWire} from '../dist/mounts.js';
import {transformMountSelection} from '../dist/mountselection.js';
import {circuitLoops} from '../dist/electric.js';
test('Un changement de convention inverse la mesure sans changer la puissance reçue',()=>{
  const read=(sense,regime='dc')=>solveCircuit({...divider,nodes:divider.nodes.map(n=>n.id==='R2'?{...n,sense}:n)},{regime}).values.find(r=>r.id==='R2');
  const normal=read([1,1]),reverse=read([-1,1]);
  assert.equal(reverse.u,'−'+normal.u);assert.equal(reverse.i,normal.i);
  assert.match(reverse.note,/générateur/);assert.match(normal.note,/récepteur/);
  assert.ok(normal.power);assert.equal(reverse.power,normal.power);
  assert.equal(read([1,-1]).power,normal.power);
  assert.equal(read([1,1],'laplace').power,undefined);
});
const line=()=>validateMount({domain:'physics',nodes:[{...part('resistor','A'),x:96,y:120},{...part('resistor','B'),x:336,y:120}],
  links:[{...link('A',1,'B'),mark:{dir:-1,position:25,text:'i₁'}}],netColors:true,potentials:true,loops:true});
test('Repère attaché au fil après translation, réouverture et scission',()=>{
  const d=line(),m=validateMount(transformMountSelection(d,new Map(d.nodes.map(n=>[n.id,{x:n.x,y:n.y+36}]))));
  assert(m.netColors&&m.potentials&&m.loops);
  assert.deepEqual(m.links[0].mark,{dir:-1,position:25,text:'i₁'});
  const a=wireAnchor([[132,156],[300,156]],m.links[0].mark);
  assert.equal(a.x,174);assert.equal(a.y,156);assert.equal(a.dx,-1);
  let id=0;
  const split=splitElectricWire(m,'AB',{x:216,y:156},()=>String(++id)).data;
  assert.equal(split.links.filter(l=>l.mark).length,1);
  assert.equal(split.links[0].mark.position,50);
  m.links[0].mark.position=75;
  const right=splitElectricWire(m,'AB',{x:216,y:156},()=>String(++id)).data;
  assert.equal(right.links[0].mark,undefined);
  assert.equal(right.links[1].mark.position,50);
  assert.throws(()=>validateMount({...m,links:[{...m.links[0],mark:{dir:2,position:25,text:''}}]}));
});
test('Une maille indépendante par chemin de retour électrique',()=>{
  const d=line();assert.equal(circuitLoops(d).length,0);
  d.links.push(link('B',1,'A'));
  assert.deepEqual(circuitLoops(d)[0].map(n=>n.id).sort(),['A','B']);
});
