import test from 'node:test';
import assert from 'node:assert/strict';
import {fromSmiles} from '../dist/formats.js';
import {generateResonance,resonanceKey,sameNuclei} from '../dist/resonance.js';
import {electronProduct} from '../dist/mechanism.js';

function acetate(){
  const d=fromSmiles('CC(=O)[O-]');
  d.atoms[2].map=7;d.atoms[3].map=8;
  return d;
}
test('labelled acetate: exactly two states and two reversible paths',()=>{
  const d=acetate(),before=structuredClone(d),r=generateResonance(d);
  assert.equal(r.forms.length,2);
  assert.equal(r.directedSteps.length,2);
  assert.deepEqual(r.forms.map(({document:q})=>q.atoms.find(a=>a.charge===-1).map),[8,7]);
  for(const {from,to,arrows,changes} of r.directedSteps){
    const q=r.forms[from].document,z=r.forms[to].document;
    assert.equal(q.atoms.length,new Set(q.atoms.map(a=>a.id)).size);
    assert.equal(q.atoms.reduce((s,a)=>s+a.charge,0),-1);
    assert.ok(sameNuclei(d,q));
    assert.deepEqual(changes.charges.map(a=>a.map),[7,8]);
    assert.equal(changes.bonds.length,2);
    assert.deepEqual(arrows.map(a=>a.startRef.kind),['pair','bond']);
    const product=electronProduct({...q,items:arrows},new Set(arrows.map(a=>a.id)));
    assert.equal(resonanceKey(product),resonanceKey(z));
  }
  assert.deepEqual(d,before);
});
test('canonical state ignores storage order, keeps mapping, rejects nuclear changes',()=>{
  const d=acetate(),q=structuredClone(d);
  q.atoms.reverse();q.bonds.reverse();
  assert.equal(resonanceKey(q),resonanceKey(d));
  assert.ok(sameNuclei(d,q));
  for(const edit of [x=>x.atoms[0].x++,x=>x.atoms[2].map=8,x=>x.atoms[0].h=1,
    x=>x.atoms[2].isotope=18,x=>x.bonds[0].a=x.atoms[3].id,x=>x.atoms.push(x.atoms[0])]){
    const z=structuredClone(d);edit(z);assert.equal(sameNuclei(d,z),false);
  }
  q.atoms[0].map=9;assert.notEqual(resonanceKey(q),resonanceKey(d));
});
test('bounded search explains truncation and handles branching without duplicate paths',()=>{
  const r=generateResonance(acetate(),{limit:1});
  assert.equal(r.limited,true);assert.ok(r.limits.includes('forms'));assert.equal(r.forms.length,1);
  const a=generateResonance(fromSmiles('NC=O'));
  assert.ok(a.directedSteps.filter(t=>t.from===0).length>=2);
  assert.equal(new Set(a.directedSteps.map(t=>t.from+'>'+t.to)).size,a.directedSteps.length);
  assert.ok(a.forms.every(f=>sameNuclei(a.forms[0].document,f.document)));
});

import {graph,arrowGeometry} from '../dist/model.js';
import {electronLayout} from '../dist/render.js';
test('the donor arrow leaves a pair on the same side as the arc',()=>{
  const r=generateResonance(acetate());
  for(const step of r.directedSteps){
    const d=r.forms[step.from].document,g=graph(d);
    const arrow=step.arrows.find(i=>i.startRef.kind==='pair');
    const donor=g.atoms.get(arrow.startRef.id);
    const pair=electronLayout(donor,g)[arrow.startRef.index];
    const {cx,cy}=arrowGeometry(arrow);
    assert.ok((pair.x-donor.x)*(cx-donor.x)+(pair.y-donor.y)*(cy-donor.y)>0);
  }
});
