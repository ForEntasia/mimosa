import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {diagnoseCircuit} from '../dist/circuitsolve.js';
import {createHarness as harness} from './harness.js';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const documentFixture=()=>JSON.parse(fs.readFileSync(new URL('./u01/circuit.orbital',import.meta.url)));
const divider=()=>documentFixture().items[0].mount;

test('M4 · court-circuit de la source, sans modification du dessin',()=>{
  const d=divider(),id=d.nodes[0].id;
  d.links.push({id:'bypass',a:{id,port:0},b:{id,port:1}});
  const before=structuredClone(d);
  const [fault]=diagnoseCircuit(d);
  assert.match(fault.message,/Court-circuit.*E/);
  assert.deepEqual(fault.ports,[0,1]);
  assert.equal(fault.id,id);
  assert.deepEqual(d,before);
});

test('M4 · circuit ouvert et localisation des deux bornes libres',()=>{
  const d=divider();
  d.links.splice(1,1);
  const faults=diagnoseCircuit(d);
  assert.ok(faults.some(f=>f.message.includes('Circuit ouvert')));
  assert.deepEqual(faults.filter(f=>f.message.includes('en l’air')).map(f=>[f.id,...f.ports]),
    [[d.nodes[1].id,1],[d.nodes[2].id,0]]);
});

test('M4 · interrupteur ouvert, fermé et dérivation parallèle',()=>{
  const d=divider();
  assert.deepEqual(diagnoseCircuit(d),[]);
  d.nodes[1].key='open';
  assert.match(diagnoseCircuit(d)[0].message,/Circuit ouvert/);
  d.links.push({id:'bridge',a:d.links[0].b,b:d.links[1].a});
  assert.deepEqual(diagnoseCircuit(d),[]);
  d.links.pop();
  d.nodes[1].key='closed';
  assert.deepEqual(diagnoseCircuit(d),[]);
  d.nodes[2].key='ammeter';
  assert.match(diagnoseCircuit(d)[0].message,/Court-circuit/);
});


test('M4 · Me montrer cadre les bornes du générateur court-circuité',async t=>{
  const dir=fs.mkdtempSync(join(tmpdir(),'mimosa-m4-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const path=join(dir,'controle.html');
  execFileSync('python3',['scripts/offline.py',path]);
  const ui=harness(fs.readFileSync(path,'utf8')),id=k=>ui.ids.get(k);
  const doc=documentFixture();
  const d=doc.items[0].mount;
  d.links.push({id:'bypass',a:d.links[0].b,b:d.links[2].a});
  const json=JSON.stringify(doc);
  await id('fileInput').onchange({target:{files:[{name:'defaut.orbital',size:json.length,text:async()=>json}]}});
  id('mountMode').click();id('mountElectrical').click();ui.paint();
  id('mountSolveCircuit').click();
  const body=id('dialogBody');
  assert.match(body.querySelectorAll('strong')[0].textContent,/Court-circuit/);
  assert.equal(body.querySelectorAll('summary')[0].textContent,'Détails');
  body.querySelectorAll('button').find(b=>b.textContent==='Me montrer').click();
  ui.paint();
  assert.match(id('statusText').textContent,/Court-circuit/);
  assert.equal(id('mountScene').querySelectorAll('[data-fault-port]').length,2);
});
