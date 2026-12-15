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
test('developed water reserves H directions and manually fixed pairs',()=>{
  const doc=fromSmiles('O'),g=graph(doc),a=doc.atoms[0];
  const options={representation:'developed'},marks=electronLayout(a,g,options);
  const directions=chemicalView(doc,'developed').strokes;
  for(const p of marks) for(const q of directions)
    assert.ok(Math.cos(p.angle-Math.atan2(q.y-a.y,q.x-a.x))<.85);
  a.pairAngles=[marks[1].angle];
  const fixed=electronLayout(a,g,options);
  assert.equal(fixed[0].angle,a.pairAngles[0]);
  assert.ok(Math.cos(fixed[0].angle-fixed[1].angle)<.8);
  assert.deepEqual(validateDoc(doc).atoms[0].pairAngles,a.pairAngles);
});
test('rotating a bond leaves both oxygen pairs away from the bond',()=>{
  const a=atom(0,0,'O'),b=atom(42,0),g=graph({atoms:[a,b],bonds:[bond(a,b)]});
  for(let i=0;i<24;i++){
    const t=i*Math.PI/12;b.x=42*Math.cos(t);b.y=42*Math.sin(t);
    const marks=electronLayout(a,g);
    assert.equal(marks.length,2);
    for(const m of marks) assert.ok(Math.cos(m.angle-t)<.9);
  }
});
