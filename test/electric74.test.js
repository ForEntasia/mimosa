import test from 'node:test';
import assert from 'node:assert/strict';
import {numberCircuit} from '../dist/electric.js';
import {blankMount,validateMount} from '../dist/mounts.js';
const part=(id,key,x,y)=>({id,key,x,y,label:id,turn:0});
const link=id=>({id:'w'+id,a:{id,port:0},b:{id:'j',port:0}});
test('Un nom pour trois dipôles distincts et conservation des sens',()=>{
  const d={...blankMount(),numbered:true,nodes:[part('j','junction',0,0),part('a','resistor',144,0),part('b','resistor',144,120)],
    links:[{...link('a'),bends:[[84,0],[84,12],[72,12],[72,24],[0,24]]},link('b')]};
  const names=()=>numberCircuit(d).networks.map(n=>n.branchName).filter(Boolean);
  assert.deepEqual(names(),[]);
  d.nodes.push({...part('c','inductor',144,-120),sense:[-1,1]});d.links.push(link('c'));
  assert.deepEqual(names(),['N1']);
  assert.deepEqual(validateMount(d).nodes.at(-1).sense,[-1,1]);
  d.links.pop();assert.deepEqual(names(),[]);
});
