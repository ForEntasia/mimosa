import test from 'node:test';
import assert from 'node:assert/strict';
import {blankMount,mountLinkPath,moveMountNode,validateMount} from '../dist/mounts.js';
import {inspectCircuit,insertDipole,joinCrossing} from '../dist/electric.js';
const node=(id,x,y,turn=0)=>({id,key:'terminalIn',label:id,x,y,turn});
const wire=(id,a,b)=>({id,a:{id:a,port:0},b:{id:b,port:0},bends:[]});
const model={...blankMount(),nodes:[node('a',0,120),node('b',384,120,2),node('c',168,0,1),node('d',168,300,3)],
  links:[wire('h','a','b'),wire('v','c','d')]};
let count=0;
const uid=()=>'id'+(++count);
test('Croisement isolé, jonction explicite et persistance',()=>{
  const joined=joinCrossing(model,'h',{x:169,y:119},uid);
  assert.equal(inspectCircuit(model).networks.length,2);
  assert.equal(inspectCircuit(validateMount(joined.data)).networks.length,1);
  assert.equal(joined.data.links.length,4);
});
test('Insertion et déplacement sur une branche sans contact parasite',()=>{
  for(const id of ['h','v']){
    const {data,ref}=insertDipole(model,id,{x:168,y:120},'resistor',uid);
    assert.equal(inspectCircuit(data).networks.length,3);
    const moved=moveMountNode(data,ref.id,{x:220,y:168});
    assert.deepEqual(moved.links,data.links);
    for(const l of moved.links) mountLinkPath(l,moved).forEach(([x,y],i,path)=>{
      if(i)assert(x===path[i-1][0]||y===path[i-1][1]);
    });
  }
});
