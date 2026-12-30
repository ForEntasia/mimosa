import test from 'node:test';
import assert from 'node:assert/strict';
import {instantiateMount} from '../dist/mounts.js';
import {explainedMountTemplates} from '../dist/mountlibrary.js';
import {solveCircuit} from '../dist/circuitsolve.js';
import {response,stepResponse,frequency,readSI} from '../dist/bode.js';
test('RC dessiné, 1 kΩ et 1 µF',()=>{
  let id=0;
  const t=explainedMountTemplates('physics').find(t=>t.name==='Filtre RC passe-bas, sortie sur C');
  const {transfer}=solveCircuit(instantiateMount(t,()=>String(++id)));
  const h=response(transfer,1,transfer.outputs.find(o=>o.name==='uₛ').id,[0,1,readSI('1 kΩ'),readSI('1 µF')]);
  const f=frequency(h,1/(2*Math.PI*.001));
  assert.ok(Math.abs(f.db+3.0103)<1e-4);
  assert.ok(Math.abs(f.phase+45)<1e-8);
  assert.ok(Math.abs(stepResponse(h,.001)-.63212)<1e-5);
});
test('Zéro, pôle et réponse du second ordre',()=>{
  assert.equal(frequency({a:[0],b:[1]},1),null);
  assert.equal(frequency({a:[1],b:[1,0,1]},1/(2*Math.PI)),null);
  assert.ok(Math.abs(stepResponse({a:[1],b:[1,2,1]},1)-(1-2/Math.E))<1e-8);
  assert.ok(Math.abs(stepResponse({a:[0,1],b:[1,1]},1)-1/Math.E)<1e-8);
  assert.ok(Number.isNaN(readSI("1 F","Ω")));
  assert.ok(Math.abs(readSI('4,7 nF')-4.7e-9)<1e-22);
});
