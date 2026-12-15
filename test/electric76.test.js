import test from 'node:test';
import assert from 'node:assert/strict';
import {instantiateMount,validateMount} from '../dist/mounts.js';
import {explainedMountTemplates,isElectricTemplate} from '../dist/mountlibrary.js';
import {inspectCircuit,numberCircuit,renewCircuitReferences} from '../dist/electric.js';
const templates=explainedMountTemplates('physics').filter(isElectricTemplate);
let n=0;
const build=t=>instantiateMount(t,()=>String(++n));
test('89 modèles avec fiche et bornes raccordées',()=>{
  assert.equal(templates.length,89);
  for(const t of templates){
    assert.deepEqual(inspectCircuit(build(t)).open,[],t.name);
    assert.ok(t.electrical.level&&t.electrical.ports,t.name);
  }
});
test('Collage de deux RLC avec références locales indépendantes',()=>{
  const t=templates.find(t=>t.name==='Circuit RLC série'),a=build(t),b=build(t);
  renewCircuitReferences(a.nodes,b.nodes);
  const d=validateMount({...a,nodes:a.nodes.concat(b.nodes),links:a.links.concat(b.links)});
  assert.equal(inspectCircuit(d).networks.length,inspectCircuit(a).networks.length*2);
  assert.equal(new Set(numberCircuit(d).networks.map(n=>n.number)).size,numberCircuit(d).networks.length);
  d.nodes.find(n=>n.key==='capacitor').label='Essai';
  assert.equal(d.nodes.filter(n=>n.label==='Essai').length,1);
});
