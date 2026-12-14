import test from 'node:test';
import assert from 'node:assert/strict';
import {fromSmiles} from '../dist/formats.js';
import {arrowGeometry,getBounds,merge,blank,validateDoc} from '../dist/model.js';
import {anchoredGraph,anchoredItem} from '../dist/anchors.js';
import {electronProduct} from '../dist/mechanism.js';
import {generateResonance} from '../dist/resonance.js';
import {generateStereoisomers} from '../dist/stereoisomers.js';
import {infraredBands} from '../dist/infrared.js';

test('short resonance arrows have a large visible deviation and preserved chemical anchors',()=>{
  const mol=fromSmiles('CC(=O)[O-]'),r=generateResonance(mol);
  assert.equal(r.steps.length,1);
  const step=r.steps[0],source={...r.forms[step.from].document,items:step.arrows};
  const target=r.forms[step.to].document;
  const graph=anchoredGraph(source),bounds=getBounds(source,0);
  for(const i of step.arrows) {
    const final=anchoredItem(i,graph),g=arrowGeometry(final);
    assert.ok(Math.hypot(g.mx-g.x,g.my-g.y)>=40);
    assert.ok(Math.hypot(i.endRef.dx,i.endRef.dy)>=5);
    assert.ok(g.mx>=bounds.x&&g.mx<=bounds.x+bounds.w&&g.my>=bounds.y&&g.my<=bounds.y+bounds.h);
  }
  const copy=blank();
  merge(copy,source,260,150);
  const saved=validateDoc(copy);
  for(const i of saved.items) assert.equal(i.curveScale,86);
  const product=electronProduct(source,new Set(step.arrows.map(i=>i.id)));
  assert.deepEqual(product.bonds.map(b=>b.order),target.bonds.map(b=>b.order));
  assert.deepEqual(product.atoms.map(a=>a.charge),target.atoms.map(a=>a.charge));
});
test('Kekulé arrows go outside the benzene ring',()=>{
  const r=generateResonance(fromSmiles('c1ccccc1'));
  const d=r.forms[0].document,n=d.atoms.length;
  const x=d.atoms.reduce((s,a)=>s+a.x/n,0),y=d.atoms.reduce((s,a)=>s+a.y/n,0);
  const radius=Math.max(...d.atoms.map(a=>Math.hypot(a.x-x,a.y-y)));
  assert.equal(r.steps[0].arrows.length,3);
  assert.ok(r.steps[0].arrows.every(i=>{
    const g=arrowGeometry(i);
    return Math.hypot(g.mx-x,g.my-y)>radius+20;
  }));
});
test('IR and enumeration of stereo variants are available with the resonance update',()=>{
  assert.ok(infraredBands(fromSmiles('CC(=O)O')).some(b=>b.label==='O–H · acide'));
  assert.equal(generateStereoisomers(fromSmiles('CC(Cl)C(Cl)C')).forms.length,3);
  assert.equal(generateStereoisomers(fromSmiles('CC(O)C=CCl')).forms.length,4);
});
