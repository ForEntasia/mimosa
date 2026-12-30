import test from 'node:test';
import assert from 'node:assert/strict';
import {fromSmiles} from '../dist/formats.js';
import {calculateOxidation} from '../dist/oxidation.js';
import * as polarity from '../dist/polarity.js';

test('ethanol separates electron assignment from fractional bond charges',()=>{
  const doc=fromSmiles('CCO'),{rows,averages,total}=calculateOxidation(doc);
  assert.deepEqual(rows.map(r=>r.value),[-3,-1,-2]);
  assert.deepEqual(averages.map(g=>[g.element,g.count,g.mean]),[['C',2,-2],['H',6,1],['O',1,-2]]);
  assert.equal(total,0);
  assert.equal(rows[0].hydrogen.assigned,2);
  assert.deepEqual(rows[1].bonds.map(b=>b.assigned),[1,0]);
  const charges=polarity.partialCharges(doc);
  assert.ok(Math.abs(charges.partialTotal)<1e-12);
  assert.equal(charges.dipoles.length,8);
  assert.ok(charges.rows[2].partial<0&&charges.rows[2].partial>-1);
});

test('CO₂ cancels two nonzero contributions while water retains a resultant',()=>{
  for(const [smiles,angle] of [['O=C=O',180],['O',104.5]]) {
    const doc=fromSmiles(smiles),result=polarity.analyzePolarity(doc);
    assert.ok(Math.abs(result.angle-angle)<1e-8);
    assert.equal(result.dipoles.length,2);
    for(const d of result.dipoles) {
      assert.ok(d.debye>0);
      assert.ok(Math.abs(d.debye-4.8032047*d.distance*Math.abs(d.q))<1e-10);
    }
    assert.ok(result.vector.every((v,i)=>v===result.dipoles[0].vector[i]+result.dipoles[1].vector[i]));
    assert.ok(smiles==='O'?result.debye>1:result.debye<1e-10);
    doc.atoms.forEach(a=>{a.x=42;a.y=17;});
    assert.deepEqual(polarity.analyzePolarity(doc).vector,result.vector);
  }
});

test('unavailable geometries leave bond moments undefined',()=>{
  const invalid=fromSmiles('O=C=O');
  invalid.atoms.forEach(a=>{a.xyz=[0,0,0];});
  for(const doc of [invalid,fromSmiles('CC=CC'),fromSmiles('[NH4+]')]) {
    const report=polarity.analyzePolarity(doc);
    assert.equal(report.debye,null);
    assert.ok(report.dipoles.every(d=>d.debye===null&&d.vector===null));
  }
});
