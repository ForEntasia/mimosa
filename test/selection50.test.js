import test from 'node:test';
import assert from 'node:assert/strict';
import {selectionInArea} from '../dist/mountselection.js';
import {mountLabels} from '../dist/mounts.js';

const node=(id,x,y,extra={})=>({id,x,y,key:'resistor',turn:0,label:'',...extra});
const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const circuit={nodes:[node('a',-100,0),node('b',100,0)],
  links:[{id:'ab',a:{id:'a',port:1},b:{id:'b',port:0},bends:[]}]};

test('Un rectangle qui traverse un fil le touche sans le contenir',()=>{
  const area=box(-3,-8,6,16);
  assert.deepEqual(selectionInArea(circuit,area,'touch'),['ab']);
  assert.deepEqual(selectionInArea(circuit,area,'inside'),[]);
});

test('Le centre seul ne suffit pas pour inclure un symbole tourné',()=>{
  const d={nodes:[node('a',0,0,{angle:30})],links:[]};
  assert.deepEqual(selectionInArea(d,box(-1,-1,2,2),'inside'),[]);
  assert.deepEqual(selectionInArea(d,box(-1,-1,2,2),'touch'),['a']);
  assert.deepEqual(selectionInArea(d,box(-60,-60,120,120),'inside'),['a']);
});

test('Étiquette attachée et exclusion des calques protégés',()=>{
  const d={nodes:[node('a',0,0,{label:'R1',labelSide:'bas'})],links:[]};
  const {x,y}=mountLabels(d).get('a');
  assert.deepEqual(selectionInArea(d,box(x-1,y-1,2,2),'touch'),['a']);
  for(const flag of ['hidden','locked']) {
    d.layers=[{id:'objects',[flag]:true}];
    assert.deepEqual(selectionInArea(d,box(-200,-200,400,400),'touch'),[]);
  }
});

test('Un contour plat ne sélectionne rien, une encoche exclut le fil',()=>{
  assert.deepEqual(selectionInArea(circuit,[[-200,0],[0,0],[200,0]],'touch'),[]);
  const path=[[-200,-100],[200,-100],[200,100],[5,100],[5,-20],[-5,-20],[-5,100],[-200,100]];
  assert.deepEqual(selectionInArea(circuit,path,'inside'),['a','b']);
  assert.deepEqual(selectionInArea(circuit,path,'touch'),['a','b','ab']);
});

import {groupFrame,transformGroup} from '../dist/mountselection.js';
import {mountPort,mountAngle,validateMount} from '../dist/mounts.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} ≠ ${b}`);
const group={...circuit,nodes:[...circuit.nodes,node('c',90,110,{angle:30})],
  links:[{...circuit.links[0],bends:[[12,15],[24,15]]}]};
const ids=new Set(['a','b','c','ab']);

test('Douze rotations de groupe restituent les ports, les orientations et les coudes',()=>{
  let d=group;
  for(let i=0;i<12;i++) d=validateMount(transformGroup(d,groupFrame(d,ids),30,1));
  d.nodes.forEach((n,i)=>{
    const original=group.nodes[i];
    close(n.x,original.x);close(n.y,original.y);close(mountAngle(n),mountAngle(original));
    for(const port of [0,1]) {
      const a=mountPort(n,port),b=mountPort(original,port);
      close(a.x,b.x);close(a.y,b.y);
    }
  });
  d.links[0].bends.forEach((p,i)=>p.forEach((v,j)=>close(v,group.links[0].bends[i][j])));
});

test('Le groupe garde ses proportions et ses références avec une borne commune',()=>{
  const d={...group,nodes:group.nodes.map((n,i)=>i? n : {...n,scale:2})};
  const frame=groupFrame(d,ids),scaled=transformGroup(d,frame,0,3);
  assert.deepEqual(scaled.nodes.map(n=>n.scale),[4,2,2]);
  assert.deepEqual(scaled.links[0].a,group.links[0].a);
  close(scaled.nodes[1].x-scaled.nodes[0].x,400);
  close(scaled.links[0].bends[0][0],24-frame.x);
  assert.equal(d.nodes[0].scale,2);
  assert.throws(()=>transformGroup(d,frame,15,1));
  assert.throws(()=>transformGroup(d,frame,0,NaN));
});

test('Un calque protégé ne peut pas être entraîné dans une rotation',()=>{
  const d={...group,layers:[{id:'objects',locked:true}]};
  assert.throws(()=>transformGroup(d,groupFrame(d,ids),30,1),/protégé/);
});
