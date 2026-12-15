import test from 'node:test';
import assert from 'node:assert/strict';
import {smartMountSnap} from '../dist/mounts.js';

const node=(id,x,y,key='block')=>({id,key,x,y,turn:0,label:''});
const snap=(nodes,x,y,opts={})=>smartMountSnap({nodes,links:[]},node('moving',x,y),{ports:false,...opts});

test('equal distances use stable ids and a small movement does not switch targets',()=>{
  const a=node('a',100,100),b=node('b',110,100);
  for(const order of [[a,b],[b,a]]) {
    const first=snap(order,105,100);
    assert.equal(first.node.x,100);
    assert.equal(snap(order,106,100,{previous:first.target.id}).node.x,100);
    assert.equal(snap(order,109,100,{previous:first.target.id}).node.x,110);
  }
});
test('screen distance is measured before grid rounding and ports win over centres',()=>{
  for(const scale of [.5,2]) {
    const source=node('r',100,100,'resistor'),nodes=[source,node('near',172,100)];
    const run=px=>smartMountSnap({nodes,links:[]},node('c',172+px/scale,100,'capacitor'),{scale,radius:8});
    assert.equal(run(7).b.id,'r');
    assert.equal(run(7).node.x,172);
    assert.ok(!run(9)?.a);
  }
});
test('corners, pivots, independent axes and their intersections',()=>{
  const n=node('a',100,100);
  assert.equal(snap([n],123,118).target.kind,'corner');
  assert.equal(snap([node('p',100,100,'pivot')],102,102).target.kind,'pivot');
  assert.equal(snap([n],101,200).target.kind,'axis');
  const cross=snap([n,node('b',200,200)],102,197);
  assert.equal(cross.target.kind,'intersection');
  assert.deepEqual([cross.node.x,cross.node.y],[100,200]);
});
test('the foot of a rotated block follows a scaled support without adding a link',()=>{
  const floor={...node('s',100,100,'mechanicalGround'),turn:1,scale:2};
  const move={...node('b',120,150),turn:1};
  const result=smartMountSnap({nodes:[floor],links:[]},move,{ports:false});
  assert.equal(result.target.kind,'surface');
  assert.deepEqual([result.node.x,result.node.y],[117,150]);
  assert.ok(!result.a);
  assert.equal(snap([{...floor,group:'hidden'}],103,102,{exclude:()=>true}),null);
  assert.equal(snap([],100,100),null);
});
test('hidden targets are ignored and diagonal corrections respect the pixel budget',()=>{
  const hidden={...node('h',100,100),group:'g'};
  assert.equal(smartMountSnap({groups:[{id:'g',hidden:true}],nodes:[hidden],links:[]},node('m',101,101)),null);
  const p=snap([node('a',100,100),node('b',200,200)],107,207);
  assert.equal(p.target.kind,'axis');
  assert.ok(Math.hypot(p.node.x-107,p.node.y-207)<=8);
});
