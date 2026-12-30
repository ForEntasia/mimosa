import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {solveCircuit} from '../dist/circuitsolve.js';
import * as measured from '../dist/measured.js';
import {createHarness as harness} from './harness.js';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

function divider(){
  const doc=JSON.parse(fs.readFileSync(new URL('./u01/circuit.orbital',import.meta.url)));
  doc.items[0].mount.nodes.slice(0,3).forEach((n,i)=>n.value=i?'1 kΩ':'10 V');
  return doc;
}
const calculate=d=>measured.circuitNumbers(d,solveCircuit(d));
test('M2 · formule, substitution en SI, résultats et sens du diviseur',()=>{
  const d=divider().items[0].mount;
  const row=calculate(d).find(r=>r.name==='R₂');
  assert.match(row.u,/E·R₂/);
  assert.equal(row.subU,'10·1000 / (1000 + 1000)');
  assert.equal(row.subI,'10 / (1000 + 1000)');
  assert.equal(row.answer,'U = 5 V · I = 5 mA');
  d.nodes[2].sense=[-1,-1];
  assert.equal(calculate(d)[2].answer,'U = −5 V · I = −5 mA');
  d.nodes[2].value='3 kΩ';
  assert.equal(calculate(d)[2].answer,'U = −7,5 V · I = −2,5 mA');
});
test('M2 · valeurs manquantes, étiquettes communes et régime dynamique',()=>{
  const d=divider().items[0].mount;
  delete d.nodes[2].value;
  assert.throws(()=>calculate(d),/R₂.*Ω/);
  d.nodes[2].value='3 kΩ';
  d.nodes[2].label=d.nodes[1].label;
  assert.throws(()=>calculate(d),/R₁.*différentes/);
  d.nodes[2].key='capacitor';d.nodes[2].value='2 µF';
  assert.throws(()=>calculate(d),/Continu établi/);
});
test('M2 · le bouton ajoute une légende au bon composant et Annuler la retire',async t=>{
  const dir=fs.mkdtempSync(join(tmpdir(),'mimosa-m2-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const path=join(dir,'controle.html');
  execFileSync('python3',['scripts/offline.py',path]);
  const ui=harness(fs.readFileSync(path,'utf8')),id=k=>ui.ids.get(k);
  const doc=divider(),json=JSON.stringify(doc);
  await id('fileInput').onchange({target:{files:[{name:'diviseur.orbital',size:json.length,text:async()=>json}]}});
  id('mountMode').click();id('mountElectrical').click();ui.paint();
  id('mountSolveCircuit').click();
  const body=id('dialogBody');
  assert.ok(body.querySelectorAll('strong').some(e=>e.textContent==='U = 5 V · I = 5 mA'));
  const button=body.querySelectorAll('button').find(b=>b.getAttribute('data-result-node')===doc.items[0].mount.nodes[2].id);
  assert.equal(button.textContent,'Écrire sur le schéma');
  button.click();ui.paint();
  const nodes=()=>ui.save().items[0].mount.nodes;
  assert.equal(nodes()[2].callouts[0].text,'U = 5 V · I = 5 mA');
  assert.equal(nodes()[1].callouts,undefined);
  id('undo').click();ui.paint();assert.equal(nodes()[2].callouts,undefined);
});
