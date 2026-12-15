import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bank,findReactions,reactionDrawing} from '../dist/reactionbank.js';

const records=bank.filter(e=>e.pages.length);
test('Inventaire indépendant par fiche et page imprimée',()=>{
  const expected=new Map();
  for(const row of readFileSync(new URL('../reports/v68.1/inventaire.txt',import.meta.url),'utf8').trim().split('\n')){
    const [pages,ids]=row.split(' | ');
    for(const id of ids.split(' ')){
      assert(!expected.has(id),id);
      expected.set(id,pages.split(' ').map(Number));
    }
  }
  assert.equal(new Set(bank.map(e=>e.id)).size,bank.length);
  assert.deepEqual(new Map(records.map(e=>[e.id,e.pages])),expected);
  assert.equal(bank.length-records.length,12);
});
test('Consultation et insertion de toutes les fiches',()=>{
  for(const e of bank){
    for(const k of ['name','family','domain','mechanism','conditions','note']) assert(e[k],e.id+' '+k);
    const d=reactionDrawing(e);
    assert(d.items.length && (!e.start||d.atoms.length),e.id);
    for(const p of e.pages) assert(findReactions(String(p)).includes(e));
  }
});
test('Filtres du formulaire',()=>{
  for(const [q,id] of [['Lindlar','lindlar'],['NaBH4 cetone','bhcet'],['CO2 301','mgco2'],['saponification','savon'],['Diels Alder','diels']])
    assert(findReactions(q).some(e=>e.id===id),q);
  assert.deepEqual(findReactions('inexistant'),[]);
});
