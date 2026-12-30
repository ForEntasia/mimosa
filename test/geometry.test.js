import test from 'node:test';
import assert from 'node:assert/strict';
import {atom,bond,ring,blank,graph} from '../dist/model.js';
import * as geo from '../dist/geometry.js';

function chain(coords,orders=[]) {
  const d=blank();
  d.atoms=coords.map(([x,y])=>atom(x,y));
  d.bonds=d.atoms.slice(1).map((a,i)=>bond(d.atoms[i],a,orders[i]??1));
  return d;
}
test('rotated chains alternate turns at 120 degrees without drifting',()=>{
  const d=chain([[0,0],[0,42],[-21*Math.sqrt(3),63]]);
  const p=geo.extensionPlan(d,d.atoms[2]).point;
  assert.ok(Math.abs(p.x-d.atoms[2].x)<1e-8&&Math.abs(p.y-105)<1e-8);
});
test('existing and incoming triple bonds and cumulative doubles are linear',()=>{
  for(const [prior,order] of [[1,3],[3,1],[2,2]]) {
    const d=chain([[0,0],[42,0]],[prior]);
    const p=geo.extensionPlan(d,d.atoms[1],order).point;
    assert.ok(Math.abs(p.x-84)<1e-8&&Math.abs(p.y)<1e-8);
  }
  const d=chain([[0,0],[42,0]],[3]);
  d.atoms.push(atom(84,0));
  assert.equal(geo.extensionPlan(d,d.atoms[1]).error,'crowded');
  assert.equal(geo.extensionPlan(d,d.atoms[1],2).error,'valence');
});
test('a crossing changes the chosen side without distorting the angle',()=>{
  const d=chain([[-42,0],[0,0]]);
  const root=d.atoms[1],first=geo.extensionPlan(d,root).point;
  const left=atom(-20,first.y/2),right=atom(50,first.y/2);
  d.atoms.push(left,right);d.bonds.push(bond(left,right));
  const other=geo.extensionPlan(d,root).point;
  assert.ok(other.y*first.y<0&&Math.abs(other.x-21)<1e-8);
});
test('ring fusion chooses the unused face and rejects a third overlapping ring',()=>{
  const d=ring(6,false,0,0,42),shared=d.bonds[0];
  const addition=geo.fusedRingPlan(d,shared,6,false,{x:0,y:0});
  assert.equal(addition.atoms.length,4);assert.equal(addition.bonds.length,5);
  d.atoms.push(...addition.atoms);d.bonds.push(...addition.bonds);
  assert.equal(geo.cycleAtoms(d).size,10);
  assert.equal(geo.fusedRingPlan(d,shared,6,false,{x:0,y:0}).error,'crowded');
  assert.ok([...graph(d).adj.values()].every(group=>group.length<=3));
});
test('aromatic fusion gives two shared carbons with no extra free valence',()=>{
  const d=ring(6,true,0,0,42),shared=d.bonds[0];
  const addition=geo.fusedRingPlan(d,shared,6,true,{x:0,y:0});
  assert.equal(addition.error,undefined);
  d.atoms.push(...addition.atoms);d.bonds.push(...addition.bonds);
  assert.equal(geo.extensionPlan(d,d.atoms[0]).error,'valence');
});

import {cleanDrawing} from '../dist/inspection.js';
import {stereoDescriptors} from '../dist/stereo.js';
import {fromSmiles} from '../dist/formats.js';

test('local cleanup fixes the ring and the rest of the same connected component',()=>{
  const d=ring(6,false,0,0,38,0),root=d.atoms[0],tail=atom(125,0),outside=atom(0,200);
  d.atoms.push(tail,outside);d.bonds.push(bond(root,tail));
  const before=structuredClone(d.atoms);
  cleanDrawing(d,new Set([tail.id,root.id]));
  assert.deepEqual(d.atoms.slice(0,6),before.slice(0,6));
  assert.deepEqual(outside,before.at(-1));
  assert.ok(Math.abs(tail.x-80)<.1);
});
test('a selected bond can move its ends only, keeping stereochemical descriptors',()=>{
  const d=fromSmiles('N[C@@H](C)C(=O)O'),edge=d.bonds[0],chosen=new Set([edge.a,edge.b]);
  const before=structuredClone(d),stereo=stereoDescriptors(d);
  cleanDrawing(d,new Set([edge.id]));
  assert.deepEqual(d.atoms.filter(a=>!chosen.has(a.id)),before.atoms.filter(a=>!chosen.has(a.id)));
  assert.deepEqual(stereoDescriptors(d).atoms,stereo.atoms);
  assert.deepEqual(d.bonds,before.bonds);
});
