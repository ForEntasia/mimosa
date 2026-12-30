import test from 'node:test';
import assert from 'node:assert/strict';
import {fromSmiles} from '../dist/formats.js';
import {analyze,foldAbbreviation} from '../dist/model.js';
import {chemicalView} from '../dist/representation.js';

test('ethanol: two display cycles leave graph, charge and formula untouched',()=>{
  const doc=fromSmiles('CCO'),before=structuredClone(doc);
  for(const mode of ['developed','semi','topological','developed','semi','developed']){
    const view=chemicalView(doc,mode);
    assert.deepEqual(view.hydrogens.map(h=>h.count),[3,2,1]);
    assert.equal(view.strokes.length,mode==='developed'?6:0);
    assert.equal(analyze(doc).formula,'C2H6O');
    assert.deepEqual(doc,before);
  }
});
test('deuterium stays explicit, charged sites retain their hydrogen count',()=>{
  const d=fromSmiles('[2H]OCC'),before=structuredClone(d);
  for(const mode of ['developed','semi','developed']){
    const v=chemicalView(d,mode);
    assert.equal(v.strokes.length,mode==='developed'?5:0);
    assert.equal(v.hydrogens[0].explicit[0],d.atoms[0].id);
    assert.deepEqual(d,before);
  }
  const salt=fromSmiles('[NH4+]');
  assert.equal(chemicalView(salt,'developed').strokes.length,4);
  assert.equal(salt.atoms[0].charge,1);
});
test('alias and fold are distinct from elements and temporary expansion',()=>{
  const doc=fromSmiles('CCO');
  doc.atoms[2].displayLabel='Xx';
  foldAbbreviation(doc,new Set(doc.atoms.slice(0,2).map(a=>a.id)),'Et');
  const before=structuredClone(doc);
  assert.equal(chemicalView(doc,'semi').folded.hidden.size,1);
  const v=chemicalView(doc,'developed');
  assert.equal(v.folded,null);
  assert.equal(v.aliases.get(doc.atoms[2].id),'Xx');
  assert.equal(analyze(doc).formula,'C2H6O');
  assert.deepEqual(doc,before);
});

import {paint} from '../dist/render.js';
test('developed rendering adds six inert strokes without extra selectable atoms',()=>{
  const node=name=>({name,attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v;},
    append(...items){this.children.push(...items);},replaceChildren(f){this.children=f.children;}});
  const old=globalThis.document;
  globalThis.document={createElementNS:(_,name)=>node(name),createDocumentFragment:()=>node('fragment')};
  try {
    const target=node('svg'),doc=fromSmiles('CCO'),before=structuredClone(doc);
    for(const mode of ['developed','semi','topological','developed']){
      paint(target,doc,{representation:mode,ink:'black',paper:'white'});
      assert.equal(target.children.filter(c=>c.attrs['data-kind']==='atom').length,3);
      assert.equal(target.children.filter(c=>c.attrs['data-kind']==='bond').length,2);
      assert.equal(target.children.filter(c=>c.attrs['data-view-h']).length,mode==='developed'?6:0);
      assert.deepEqual(doc,before);
    }
  } finally {globalThis.document=old;}
});
