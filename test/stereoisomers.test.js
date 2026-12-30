import test from 'node:test';
import assert from 'node:assert/strict';
import {fromSmiles} from '../dist/formats.js';
import {analyzeStereo} from '../dist/stereo.js';
import {generateStereoisomers} from '../dist/stereoisomers.js';

const report=doc=>analyzeStereo(doc).reports[0];
test('CIP follows both paths to the first difference, even beyond sphere 2',()=>{
  const d=fromSmiles('FCCC[C@H](O)CCCCl');
  const decision=report(d).ranked.comparisons.find(c=>c.sphere===4);
  assert.equal(decision.rule,'1a');
  assert.deepEqual(decision.path.map(p=>p.left.atom.el),['C','C','C','Cl']);
  assert.deepEqual(decision.path.map(p=>p.right.atom.el),['C','C','C','F']);
});
test('rotation is invariant, a single inverted wedge inverts the descriptor',()=>{
  const d=fromSmiles('C[C@H](O)F');
  for(let i=0;i<12;i++){
    for(const a of d.atoms) [a.x,a.y]=[a.x*.8660254037844386-a.y*.5,a.x*.5+a.y*.8660254037844386];
    assert.equal(report(d).projection.descriptor,'R');
  }
  const b=d.bonds.find(b=>b.stereo);
  b.stereo=b.stereo==='up'?'down':'up';
  assert.equal(report(d).projection.descriptor,'S');
});
test('but-2-enes, missing geometry and equal substituents',()=>{
  for(const [s,k] of [['C/C=C/C','E'],['C/C=C\\C','Z']]){
    const r=report(fromSmiles(s));
    assert.equal(r.projection.descriptor,k);
    assert.deepEqual(r.sides.map(x=>x.ranked.ligands[0].atom.el),['C','C']);
  }
  for(const [s,reason] of [['CC=CC','unspecified'],['CC(C)=CC','equivalent'],['CC(O)C','equivalent'],['CC(O)F','wedge']]){
    const r=report(fromSmiles(s));assert.equal(r.reason,reason);assert.equal(r.projection,null);
  }
});
test('2,3-butanediol has one meso form and two enantiomers',()=>{
  const d=fromSmiles('CC(O)C(O)C'),before=structuredClone(d);
  const x=generateStereoisomers(d);
  assert.equal(x.forms.length,3);assert.equal(x.duplicates,1);assert.equal(x.examined,4);
  assert.equal(x.forms.filter(f=>f.label.includes('R')&&f.label.includes('S')).length,1);
  assert.equal(generateStereoisomers(d,2).limited,true);
  assert.deepEqual(d,before);
});
