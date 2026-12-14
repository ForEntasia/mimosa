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
