import test from 'node:test';
import assert from 'node:assert/strict';
import {fromSmiles} from '../dist/formats.js';
import {huckel,orbitalProfile,energyGroups} from '../dist/huckel.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9);
test('ethylene has opposite bond symmetries and a phase-independent density',()=>{
  const r=huckel(fromSmiles('C=C'),-10,-2);
  assert.deepEqual(r.levels.map(l=>l.occupation),[2,0]);
  for(const i of [0,1]) {
    const a=orbitalProfile(r,i),b=orbitalProfile(r,i,-1);
    close(a.energy,i?-8:-12);
    assert.equal(a.energy,b.energy);
    assert.equal(a.crossings.length,i);
    assert.deepEqual(a.crossings,b.crossings);
    assert.deepEqual(a.weights,b.weights);
    a.weights.forEach(w=>close(w,.5));
    a.coefficients.forEach((v,k)=>close(v,-b.coefficients[k]));
  }
});
test('benzene degeneracies depend on eigenvalues even for small beta',()=>{
  const r=huckel(fromSmiles('c1ccccc1'),0,-1e-10);
  assert.deepEqual(energyGroups(r).map(g=>g.indices.length),[1,2,2,1]);
  for(const [i,l] of r.levels.entries()) {
    const a=orbitalProfile(r,i);
    close(a.weights.reduce((x,y)=>x+y),1);
    assert.equal(l.occupation,i<3?2:0);
  }
});
test('model limits and invalid phase are explicit',()=>{
  for(const s of ['C=C=C','C=O','C=C.C=C']) assert.throws(()=>huckel(fromSmiles(s)));
  const r=huckel(fromSmiles('C=C'));
  assert.throws(()=>orbitalProfile(r,2));
  assert.throws(()=>orbitalProfile(r,0,0));
});
