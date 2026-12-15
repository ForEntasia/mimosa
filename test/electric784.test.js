import test from 'node:test';
import assert from 'node:assert/strict';
import {physicsSymbolGroups} from '../dist/mountlibrary.js';
import {mountSymbols,validateMount,mountPort} from '../dist/mounts.js';
import {symbolIndex,foldSymbol} from '../dist/symbolindex.js';
const groups=physicsSymbolGroups('electric');
const entries=groups.flatMap(([,keys])=>keys).filter(key=>mountSymbols.get(key).component);

test('M78.4 · inventaire sans doublon et fiches complètes',()=>{
  assert.ok(entries.length>=300&&entries.length<=500,entries.length+' composants documentés');
  const names=new Set(),families=new Set(),ids=new Set();
  for(const key of entries){
    const {name,component:c,ports}=mountSymbols.get(key);
    assert.ok(!ids.has(key)&&!names.has(foldSymbol(name)),key);
    ids.add(key);names.add(foldSymbol(name));families.add(c.family);
    for(const field of ['alias','parameters','law','limit','origin']) assert.ok(c[field]?.trim(),key+' '+field);
    assert.equal(c.pins.length,ports.length,key);
    assert.ok(ports.length&&ports.every(p=>['electric','signal'].includes(p[2])));
    assert.equal(new Set(ports.map(([x,y])=>x+','+y)).size,ports.length,key);
  }
  assert.ok(families.size>=12);
});

import {supportsCircuitModel,solveCircuit} from '../dist/circuitsolve.js';
import {numberCircuit} from '../dist/electric.js';
const part=(key,id)=>({key,id,label:id,x:120,y:96,turn:0});
const wire=(id,a,port,b,q=0)=>({id,a:{id:a,port},b:{id:b,port:q}});
test('M78.4 · noms, synonymes anglais, types de bornes et codes',()=>{
  const index=symbolIndex('electric',groups),codes=new Set();
  for(const key of entries){
    const {name,component:c,ports}=mountSymbols.get(key);
    for(const word of [name,c.alias,c.family]) assert.ok(index.find(word).includes(key),word);
    if(c.code){
      assert.ok(!codes.has(foldSymbol(c.code)),key);
      codes.add(foldSymbol(c.code));
      assert.ok(index.find(c.code).includes(key));
    }
    assert.ok(ports.every(p=>p[2]===c.kind),key);
    assert.ok(c.reference.startsWith('https://www.allaboutcircuits.com/textbook/'));
  }
  assert.equal(index.find('thermocouple')[0],'ecTC');
  assert.equal(index.find('multiplexer mux 8')[0],'ecMux8');
  assert.ok(index.find('passifs résistance').includes('resistor'));
});
test('M78.4 · rotation, réouverture et connexion de chaque borne sans perte du graphe',()=>{
  for(const key of entries){
    const spec=mountSymbols.get(key),n=part(key,'n'),links=[],nodes=[n];
    for(const [i,[x,y,kind]] of spec.ports.entries()){
      const target=part(kind==='electric'?'junction':'bus','p'+i);
      target.x+=120;target.y+=24*i;
      nodes.push(target);links.push(wire('l'+i,'n',i,target.id));
      for(const turn of [0,1,2,3]){
        const p=mountPort({...n,turn},i);
        assert.equal(p.kind,kind);
        assert.ok(Math.abs(Math.hypot(p.x-n.x,p.y-n.y)-Math.hypot(x,y))<1e-6,key);
      }
    }
    const graph=validateMount({subject:'electric',nodes,links});
    assert.deepEqual(validateMount(JSON.parse(JSON.stringify(graph))),graph,key);
    if(spec.component.kind==='electric'){
      assert.equal(numberCircuit(graph).networks.length,spec.ports.length,key);
      if(!supportsCircuitModel(key)) assert.throws(()=>solveCircuit(graph),/indisponible/,key);
    }
  }
});
test('M78.4 · le filtre reflète le solveur et conserve un diviseur v78.3',()=>{
  const expected='resistor variable shunt fuse ntcResistor photoresistor capacitor polarcap inductor battery dc generator cellSupply current ac open closed switcher ammeter voltmeter meter scopeProbe opamp opampTriangle opampEuropeanPlus opampPower'.split(' ');
  assert.deepEqual(entries.filter(supportsCircuitModel).sort(),expected.sort());
  const old={nodes:[part('terminalIn','E'),part('resistor','R1'),part('resistor','R2'),part('earth','G')],
    links:[wire('a','E',0,'R1'),wire('b','R1',1,'R2'),wire('c','R2',1,'G')],subject:'electric'};
  const data=validateMount(old);
  assert.deepEqual(solveCircuit(data,{regime:'dc'}).values,solveCircuit(old,{regime:'dc'}).values);
  assert.ok(!JSON.stringify(data).includes('component'));
});
