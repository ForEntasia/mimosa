import test from 'node:test';
import assert from 'node:assert/strict';
import {logicTable,sequence,convert,fromDrawing} from '../dist/digital.js';

test('Majorité · table exhaustive, réduction et ordre Gray',()=>{
  const t=logicTable('A&B | A&C | B&C');
  assert.deepEqual(t.rows.map(r=>r.y),[0,0,0,1,0,1,1,1]);
  assert.deepEqual(t.columns,['00','01','11','10']);
  assert.deepEqual(t.map,[[0,0,1,0],[0,1,1,1]]);
  assert.equal(logicTable('A&B | A&!B').reduced,'A');
});
test('Compteur 2 bits · débordement, remise à zéro, reprise et propagation',()=>{
  const rows=sequence('up',2,'00000000','00000100',10,2);
  assert.deepEqual(rows.map(r=>r.q),['01','10','11','00','01','00','01','10']);
  assert.deepEqual(rows.map(r=>r.time),[7,17,27,37,47,57,67,77]);
});
