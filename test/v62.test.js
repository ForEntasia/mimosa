import test from 'node:test';
import assert from 'node:assert/strict';
import {fromSmiles} from '../dist/formats.js';
import {generateResonance,resonanceRoute,resonanceChain} from '../dist/resonance.js';

test('seven contributors in an actual electronic sequence',()=>{
  const {forms,directedSteps}=generateResonance(fromSmiles('[O-]C=CC=O'));
  const route=resonanceRoute(forms.length,directedSteps);
  assert.equal(route.length,7);
  assert.equal(route[0].id,0);
  assert.equal(new Set(route.map(r=>r.id)).size,7);
  for(let i=1;i<7;i++) assert.ok(directedSteps.some(s=>s.from===route[i-1].id&&s.to===route[i].id));
});
test('four columns, alternating rows, two vertical equivalences',()=>{
  const {drawing}=resonanceChain(Array.from({length:9},()=>fromSmiles('CO')),Array.from({length:8},(_,from)=>({from,to:from+1})));
  const tags=drawing.items.filter(i=>i.text?.startsWith('Forme ')),links=drawing.items.filter(i=>i.style==='resonance');
  assert.deepEqual(tags.map(i=>i.text),Array.from({length:9},(_,i)=>'Forme '+i));
  assert.equal(links.length,8);
  assert.deepEqual(links.map(a=>Math.sign(a.x2-a.x)),[1,1,1,0,-1,-1,-1,0]);
  for(const i of [3,7]) {assert.equal(tags[i].x,tags[i+1].x);assert.ok(links[i].y2>links[i].y);}
});
test('fork uses a real return move or a marked restart',()=>{
  const edges=[{from:0,to:1},{from:0,to:2}];
  assert.ok(resonanceRoute(3,edges)[2].restart);
  assert.deepEqual(resonanceRoute(3,[...edges,{from:1,to:0},{from:2,to:0}]).map(n=>n.id),[0,1,0,2]);
});

import {examples,organicDrawing,organicMatches} from '../dist/organic.js';
import {validateDoc} from '../dist/model.js';
test('documented organic models are independent editable copies',()=>{
  for(const e of examples) {
    assert.ok(e.reference&&e.hypothesis&&e.exception&&e.alternative);
    const d=validateDoc(organicDrawing(e));
    assert.equal(d.atoms.length,fromSmiles(e.start).atoms.length+fromSmiles(e.end).atoms.length);
    assert.notEqual(d.atoms[0].id,organicDrawing(e).atoms[0].id);
    assert.ok(organicMatches(e,fromSmiles(e.start)).includes(e));
  }
});
test('context changes for a primary halide, unknown remains unknown',()=>{
  const substrate=fromSmiles('BrCCC');
  assert.equal(organicMatches({medium:'Basique à chaud'},substrate)[0].selectivity,'E2');
  assert.equal(organicMatches({medium:'Aprotique polaire'},substrate)[0].selectivity,'SN2');
  assert.equal(organicMatches({level:'PC'},substrate).length,0);
  assert.equal(organicMatches({},fromSmiles('CCCCBr')).length,0);
});
