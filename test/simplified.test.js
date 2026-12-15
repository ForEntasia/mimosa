import test from 'node:test';
import assert from 'node:assert/strict';
import {generateResonance,simplifiedResonance,resonanceRoute} from '../dist/resonance.js';
import {fromSmiles} from '../dist/formats.js';

function select(smiles) {
  const full=generateResonance(fromSmiles(smiles)),before=structuredClone(full);
  const result=simplifiedResonance(full);
  assert.deepEqual(full,before);
  assert.equal(result.forms[0],full.forms[0]);
  const ids=result.forms.map(f=>full.forms.indexOf(f));
  const route=resonanceRoute(ids.length,result.directedSteps);
  assert.equal(new Set(route.map(r=>r.id)).size,ids.length);
  for(const s of result.directedSteps)
    assert.ok(full.directedSteps.some(t=>t.from===ids[s.from]&&t.to===ids[s.to]&&t.arrows===s.arrows));
  return result.forms;
}
test('conjugated anion retains both oxygen sites and the carbon bridge',()=>{
  const forms=select('[O-]C=CC=O');
  assert.equal(forms.length,3);
  assert.deepEqual(forms.map(f=>f.document.atoms.findIndex(a=>a.charge===-1)),[0,2,4]);
});
test('amide retains donation, excludes carbon sextet',()=>{
  const forms=select('NC=O');
  assert.equal(forms.length,2);
  assert.deepEqual(forms[1].document.atoms.map(a=>a.charge),[1,0,-1]);
});
test('equivalent and polarized forms remain available',()=>{
  for(const m of ['CC(=O)[O-]','c1ccccc1','C=O']) assert.equal(select(m).length,2);
  assert.equal(select('C=CC=O').length,3);
  assert.equal(select('CC').length,1);
});
test('large conjugated systems keep a connected selection of at most eight forms',()=>{
  assert.equal(select('NC(=O)NC(=O)NC(=O)NC=O').length,8);
});
