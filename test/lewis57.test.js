import test from 'node:test';
import assert from 'node:assert/strict';
import {atom,bond,graph,lewisState,displayedLonePairs,validateDoc} from '../dist/model.js';
import {fromSmiles} from '../dist/formats.js';
import {electronLayout} from '../dist/render.js';
import {chemicalView} from '../dist/representation.js';

test('formal charge, vacancies and nonbonding electrons are independent',()=>{
  for(const [smiles,counts] of [['O',[2]],['[NH4+]',[0]],['[Cl-]',[4]],['CC(=O)[O-]',[0,0,2,3]]]){
    const doc=fromSmiles(smiles),g=graph(doc),before=structuredClone(doc);
    assert.deepEqual(doc.atoms.map(a=>lewisState(a,g.adj.get(a.id)).pairs),counts);
    assert.deepEqual(doc,before);
  }
  assert.equal(lewisState(atom(0,0,'C',{charge:1}),[]).vacancy,true);
  assert.equal(lewisState(atom(0,0,'B'),[]).vacancy,true);
  const radical=lewisState(atom(0,0,'O',{radical:1}),[]);
  assert.equal(radical.pairs,2);assert.equal(radical.radicals,1);
});
test('unknown, odd and excessive valences never silently become calculated pairs',()=>{
  for(const a of [atom(0,0,'Fe'),atom(0,0,'O',{h:1}),atom(0,0,'O',{h:4})]){
    const state=lewisState(a,[]);
    assert.equal(state.pairs,null);assert.ok(state.reason);
    a.lonePairs=3;assert.equal(displayedLonePairs(a,[]),3);
  }
});
