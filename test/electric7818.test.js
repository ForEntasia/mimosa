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
test('Les 256 fonctions à trois entrées conservent leurs huit valeurs après réduction',()=>{
  const terms=Array.from({length:8},(_,i)=>['A','B','C'].map((v,j)=>i&(4>>j)?v:'!'+v).join('&'));
  for(let f=0;f<256;f++){
    const source=terms.filter((_,i)=>f&(1<<i)).join('|')||'0';
    const reduced=logicTable(logicTable(source).reduced);
    for(let i=0;i<8;i++){
      const bits=reduced.vars.map(v=>String((i>>(2-'ABC'.indexOf(v)))&1)).join('');
      assert.equal(Number(reduced.sample(bits)),(f>>i)&1);
    }
  }
});
test('MUX, décodeur, priorités et niveaux indéterminés',()=>{
  const mux=logicTable('!C&A | C&B');
  for(const {bits,y} of mux.rows) assert.equal(y,Number(bits[Number(bits[2])]));
  for(let i=0;i<4;i++){
    const t=logicTable((i&2?'':'!')+'A & '+(i&1?'':'!')+'B');
    assert.deepEqual(t.rows.map(r=>r.y),[0,1,2,3].map(j=>Number(i===j)));
  }
  assert.equal(logicTable('A | B & C').sample('1X0'),'1');
  assert.equal(logicTable('A & B').sample('X0'),'0');
  assert.equal(logicTable('A ^ B').sample('X0'),'X');
  assert.throws(()=>logicTable('!A + alert()'),/invalide/);
});
test('Portes du dessin · ordre des fils, inversion, boucle et double pilote',()=>{
  const nodes=[{id:'a',key:'and'},{id:'b',key:'not'}];
  const wire={b:{id:'a',port:2},a:{id:'b',port:0}};
  const read=links=>fromDrawing({nodes,links});
  assert.deepEqual(logicTable(read([wire]).text).rows.map(r=>r.y),[1,1,1,0]);
  assert.throws(()=>read([wire,wire]),/pilotée/);
  assert.throws(()=>read([wire,{a:{id:'b',port:1},b:{id:'a',port:0}}]),/boucle/);
});
test('Bascules D, T, JK et décalage · X, récupération et sens des bits',()=>{
  const run=(kind,d,k)=>sequence(kind,3,d,'0000',8,1,k).map(r=>r.q);
  assert.deepEqual(run('d','1X01'),['1','X','0','1']);
  assert.deepEqual(run('t','1101'),['1','0','0','1']);
  assert.deepEqual(run('jk','1X01','0101'),['1','0','0','1']);
  assert.deepEqual(run('shift','1010'),['001','010','101','010']);
  assert.deepEqual(sequence('down',2,'000','X01',10,0).map(r=>r.q),['XX','XX','00']);
  assert.throws(()=>sequence('up',2,'0','0',8,4),/retard/);
});
test('Conversion idéale · aller-retour sur chaque code 8 bits et saturation',()=>{
  for(let i=0;i<256;i++){
    const r=convert(8,4,i/64,i);
    assert.equal(r.adc,i);assert.equal(r.dac,i/64);
  }
  assert.equal(convert(8,4,4,0).adc,255);
  assert.equal(convert(8,4,-1,0).adc,0);
  assert.throws(()=>convert(8,4,0,256),/code/);
});
