import test from 'node:test';
import assert from 'node:assert/strict';
import {orderEntries} from '../dist/contextmenu.js';
test('M74 · le clic droit garde toutes les commandes et suit le même ordre',()=>{
  const names=['Supprimer','Cadrer la sélection','Charge formelle','Copier','Tourner de 30°','Modifier…','Coller'];
  const entries=names.map(name=>[name,()=>{}]),result=orderEntries([...entries,null]);
  assert.deepEqual(result.map(e=>e?.[0]??'—'),
    ['Modifier…','Charge formelle','—','Copier','Coller','—','Tourner de 30°','—','Cadrer la sélection','—','Supprimer']);
  for(const entry of entries) assert.ok(result.includes(entry));
  assert.deepEqual(orderEntries([]),[]);
});
