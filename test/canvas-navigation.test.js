import test from 'node:test';
import assert from 'node:assert/strict';
import {bindCanvasZoom} from '../dist/canvascontrols.js';

function setup() {
  const handlers={},calls=[];
  bindCanvasZoom({clientHeight:512,addEventListener:(key,fn)=>handlers[key]=fn},{
    zoom:k=>calls.push(['zoom',k]),pan:x=>calls.push(['pan',x])
  });
  function fire(type,props={}) {
    const event={preventDefault(){this.defaultPrevented=true;},...props};
    handlers[type](event);
    return event.defaultPrevented;
  }
  return {calls,fire};
}

test('Molette en pixels, lignes et pages, axe unique et bornes',()=>{
  const {calls,fire}=setup();
  fire('wheel',{deltaY:2,deltaMode:1});
  fire('wheel',{deltaY:32});
  fire('wheel',{deltaMode:2,deltaY:1,shiftKey:true});
  fire('wheel',{deltaX:3,deltaY:2,shiftKey:true});
  fire('wheel',{deltaY:-1e6,ctrlKey:true});
  assert.deepEqual(calls,[['zoom',Math.exp(-.08)],['zoom',Math.exp(-.08)],['pan',512],['pan',3],['zoom',Math.exp(.84)]]);
});

test('Un pincement ne compte pas aussi sa molette',()=>{
  const {calls,fire}=setup();
  fire('gesturestart',{scale:1});
  fire('gesturechange',{scale:1.5});
  fire('wheel',{ctrlKey:true,deltaY:-12});
  fire('gesturechange',{scale:0});
  fire('gesturechange',{scale:1});
  fire('gestureend');
  fire('wheel',{deltaX:6});
  assert.deepEqual(calls,[['zoom',1.5],['zoom',1/1.5],['pan',6]]);
});

test('Champs et événements déjà traités gardent la main',()=>{
  const {calls,fire}=setup();
  const target={closest:()=>({})};
  for(const type of ['wheel','gesturestart','gesturechange','gestureend'])
    assert.ok(!fire(type,{target,deltaY:1,scale:2}));
  fire('wheel',{defaultPrevented:true,deltaY:1});
  assert.deepEqual(calls,[]);
});
