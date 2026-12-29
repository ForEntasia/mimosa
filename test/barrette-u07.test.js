import test from 'node:test';
import assert from 'node:assert/strict';
import {freeArea,placeBar} from '../dist/barrette.js';
import {blankMount,paintable,validateMount} from '../dist/mounts.js';

const area={x:0,y:0,w:800,h:600},size={w:200,h:40},apart=(a,b)=>a.x+size.w<=b.x||b.x+b.w<=a.x||a.y+size.h<=b.y||b.y+b.h<=a.y;
test('M19 · la barre se pose au-dessus, sinon ailleurs, et ne couvre jamais l’objet',()=>{
  assert.deepEqual(placeBar({x:300,y:300,w:60,h:40},size,area),{x:230,y:250});
  for(const x of [0,370,740]) for(const y of [0,280,560]) {
    const target={x,y,w:60,h:40},spot=placeBar(target,size,area);
    assert.ok(spot&&apart(spot,target));
    assert.ok(spot.x>=0&&spot.y>=0&&spot.x+size.w<=area.w&&spot.y+size.h<=area.h);
  }
});
test('M19 · elle évite les panneaux, gêne le moins de voisins et disparaît sans place libre',()=>{
  const target={x:300,y:300,w:60,h:40};
  assert.equal(placeBar(target,size,area,[{x:200,y:200,w:300,h:90}]).y,350);
  assert.equal(placeBar(target,size,area,[],[{x:300,y:260,w:20,h:20}]).y,350);
  assert.equal(placeBar({x:5,y:5,w:790,h:590},size,area),null);
  assert.deepEqual(freeArea(area,[{x:600,y:0,w:200,h:600},{x:10,y:10,w:50,h:20}]),{x:0,y:0,w:600,h:600});
});
test('M19 · la couleur d’un symbole électrique se conserve',()=>{
  const data={...blankMount('physics'),nodes:[{id:'r',key:'resistor',x:0,y:0,turn:0,label:'R1',paint:{color:'#007657',opacity:1,scale:1,weight:1}}]};
  assert.equal(validateMount(data).nodes[0].paint.color,'#007657');
  data.nodes[0].key='mechanicalEnd';assert.ok(!paintable('mechanicalEnd'));assert.throws(()=>validateMount(data));
});
