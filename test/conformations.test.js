import test from 'node:test';
import assert from 'node:assert/strict';
import {fromSmiles} from '../dist/formats.js';
import {newmanGroups,newmanFrame,chairModel,flipChair,geometry3d} from '../dist/conformations.js';

test('butane anti and both gauche views keep the same reference IDs',()=>{
  const d=fromSmiles('CCCC'),before=structuredClone(d),axis=newmanGroups(d,d.bonds[1].id);
  for(const angle of [180,60,-60,0]) for(const reversed of [false,true]){
    const f=newmanFrame(axis,angle,reversed);
    const ids=d.atoms.map(a=>a.id);
    assert.deepEqual(f.references,reversed?ids.reverse():ids);
    assert.ok(Math.abs(geometry3d(f.doc,f.references).value-angle)<1e-6);
  }
  assert.deepEqual(d,before);
});
test('XYZ dihedral survives implicit H and reversal, missing or degenerate axes fail',()=>{
  const d=fromSmiles('CCCC'),id=d.bonds[1].id;
  assert.throws(()=>newmanGroups(d,'missing'));
  d.atoms.forEach((a,i)=>a.xyz=[[0,1,0],[0,0,0],[1,0,0],[1,0,-1]][i]);
  const axis=newmanGroups(d,id);
  assert.equal(axis.dihedral,-90);
  assert.equal(newmanFrame(axis,-90,true).angle,-90);
  d.atoms[2].xyz=[0,0,0];
  assert.throws(()=>newmanGroups(d,id),/confondu/);
  d.atoms[2].xyz=[1,0,0];d.atoms[3].xyz=[2,0,0];
  assert.throws(()=>newmanGroups(d,id),/colinéaire/);
});
test('chair inversion preserves identity, face and configuration twice',()=>{
  for(const position of [1,2,3,4]) for(const cis of [true,false]){
    const a=chairModel(position,cis),b=flipChair(a),c=flipChair(b);
    assert.equal(a.doc.atoms.length,position===1?7:8);
    assert.deepEqual(a.doc.atoms.map(x=>x.id),b.doc.atoms.map(x=>x.id));
    assert.deepEqual(b.doc.bonds,a.doc.bonds);
    assert.deepEqual(a.faces,b.faces);
    assert.ok(a.kinds.every((k,i)=>k!==b.kinds[i]));
    assert.deepEqual(c,a);
  }
});
