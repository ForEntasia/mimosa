import test from 'node:test';
import assert from 'node:assert/strict';
import {fromSmiles} from '../dist/formats.js';
import {item,validateDoc} from '../dist/model.js';
import {syncAnchors} from '../dist/anchors.js';
import {mechanismStep,mechanismBalance,recordStep,openStep} from '../dist/mechanism.js';

function arrows(d,donor,leaver){
  const c=d.atoms.find(a=>a.el==='C'),x=d.atoms.find(a=>a.el===donor),y=d.atoms.find(a=>a.el===leaver);
  const b=d.bonds.find(b=>[b.a,b.b].includes(y.id));
  const push=(startRef,endRef)=>item('arrow',0,0,{style:'curved',x2:1,y2:1,startRef,endRef});
  d.items.push(push({kind:'pair',id:x.id,index:0},{kind:'atom',id:c.id}),
    push({kind:'bond',id:b.id},{kind:'atom',id:y.id}));
  syncAnchors(d);return d;
}
function example(){
  const d=fromSmiles('[Cl-].CBr.[Na+]');
  d.atoms.forEach((a,i)=>a.map=i+1);
  return arrows(d,'Cl','Br');
}
test('substitution counts spectator, keeps IDs, charge and anchored arrows after motion',()=>{
  const d=example(),before=structuredClone(d);
  const s=mechanismStep(d,{medium:'eau',note:'étape 1'});
  assert.deepEqual(d,before);
  assert.deepEqual(s.product.atoms.map(a=>a.charge),[0,0,-1,1]);
  assert.deepEqual(s.product.atoms.map(a=>a.id),d.atoms.map(a=>a.id));
  assert.equal(mechanismBalance(d,s.product).complete,true);
  s.product.atoms.pop();
  assert.equal(mechanismBalance(d,s.product).complete,false);
  d.atoms[0].x+=50;syncAnchors(d);
  assert.equal(d.items[0].x,d.atoms[0].x);
  assert.equal(s.source.atoms[0].x,before.atoms[0].x);
});
test('editing earlier step marks successors, snapshots round-trip without nesting',()=>{
  const d=recordStep(example(),0,{medium:'eau',note:'substitution'});
  const next=recordStep(arrows(d,'Br','Cl'),1,{});
  const loaded=validateDoc(JSON.parse(JSON.stringify(next)));
  const edit=openStep(loaded,0);
  assert.equal(edit.mechanism.steps[0].medium,'eau');
  assert.equal(edit.items.length,2);
  edit.atoms[0].y+=10;syncAnchors(edit);
  const revised=recordStep(edit,0,{note:'révisée'});
  assert.equal(revised.mechanism.steps[1].stale,true);
  assert.equal(revised.mechanism.steps[0].source.mechanism,undefined);
  const wrong=openStep(revised,1);wrong.atoms.pop();
  assert.throws(()=>recordStep(wrong,1,{}),/incomplet/i);
  const corrected=recordStep(openStep(revised,1),1,{});
  assert.equal(corrected.mechanism.steps[1].stale,false);
  const bad=structuredClone(next);bad.mechanism.steps[0].source.mechanism={steps:[]};
  assert.throws(()=>validateDoc(bad));
});
test('rejects detached arrows, invalid source indices and missing leaving arrows',()=>{
  const d=example();d.items[0].startRef.index=-1;
  assert.throws(()=>mechanismStep(d));
  delete d.items[0].startRef;
  assert.throws(()=>mechanismStep(d));
  const q=example();q.items.pop();assert.throws(()=>mechanismStep(q));
});
test('leaving group is separated and drawn curves keep the chosen bend',()=>{
  const d=example();
  d.atoms.forEach((a,i)=>{a.x=[0,80,122,205][i];a.y=0;});
  d.items[0].curve=.71;
  const {source,product}=mechanismStep(d);
  assert.equal(source.items[0].curve,.71);
  assert.equal(source.items[1].curveScale,76);
  assert.ok(product.atoms[2].x-product.atoms[1].x>70);
  assert.equal(d.atoms[2].x,122);
});
