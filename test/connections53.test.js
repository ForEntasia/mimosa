import test from 'node:test';
import assert from 'node:assert/strict';
import * as mount from '../dist/mounts.js';

const node=(id,x,key='pump')=>({id,key,x,y:120,turn:0,label:''});
const ref=(id,port=0)=>({id,port});
const hose={id:'h',a:ref('a',1),b:ref('b'),hose:{color:'#7531ab',diameter:5}};
const data={nodes:[node('a',100),node('b',300),node('c',500),node('r',600,'resistor')],links:[hose]};

test('a hose keeps its colour and diameter in the native format',()=>{
  assert.deepEqual(mount.validateMount(data),data);
  for(const field of [{diameter:-1},{diameter:Infinity},{color:'red'}])
    assert.throws(()=>mount.validateMount({...data,links:[{...hose,hose:{...hose.hose,...field}}]}));
});
test('both ends reconnect independently and stale, duplicate or incompatible destinations cancel',()=>{
  const next=mount.rewireMount(data,hose,'b',ref('c'));
  assert.deepEqual(next.links[0],{...hose,b:ref('c')});
  assert.deepEqual(mount.rewireMount(next,next.links[0],'a',ref('b')).links[0],{...hose,a:ref('b'),b:ref('c')});
  for(const r of [null,ref('r'),ref('a'),ref('lost'),ref('c',9)]) assert.equal(mount.rewireMount(data,hose,'b',r),data);
  const duplicate={...data,links:[hose,{...hose,id:'other',b:ref('c')}]};
  assert.equal(mount.rewireMount(duplicate,hose,'b',ref('c')),duplicate);
  assert.equal(mount.rewireMount(next,hose,'b',ref('b')),next);
});
test('deliberate release creates a separate point and reattachment removes it',()=>{
  const loose=mount.releaseMountEnd(data,hose,'b',{x:256,y:285},'end');
  assert.deepEqual(loose.links[0].b,ref('end'));
  assert.deepEqual(mount.mountLinkPath(loose.links[0],loose).at(-1),[256,285]);
  const read=mount.validateMount(loose);
  assert.deepEqual(mount.rewireMount(read,read.links[0],'b',ref('b')),data);
});
test('electric bends survive port rotation, rigid joints cannot be rewired as hoses',()=>{
  const nodes=[node('a',100,'resistor'),node('b',300,'resistor'),{...node('c',500,'resistor'),turn:1}];
  const wire={id:'w',a:ref('a',1),b:ref('b'),bends:[[200,175],[264,175]]};
  const next=mount.rewireMount({nodes,links:[wire]},wire,'b',ref('c'));
  assert.deepEqual(next.links[0].bends,wire.bends);
  assert.deepEqual(mount.mountLinkPath(next.links[0],next).at(-1),[500,84]);
  const rigid=mount.connectMount({nodes:[node('a',100,'block'),node('b',172,'block')],links:[]},ref('a',1),ref('b'),'j');
  assert.equal(mount.releaseMountEnd(rigid,rigid.links[0],'a',{x:0,y:0},'e'),rigid);
});
