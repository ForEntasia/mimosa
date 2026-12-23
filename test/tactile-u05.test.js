import test from 'node:test';
import assert from 'node:assert/strict';
import {bindCanvasZoom} from '../dist/canvascontrols.js';

function setup() {
  const handlers={},events=[];
  const canvas={
    ownerDocument:{defaultView:{PointerEvent:class {},addEventListener(){}}},
    setPointerCapture(){},addEventListener(type,fn){handlers[type]=fn;}
  };
  bindCanvasZoom(canvas,{
    press:e=>events.push(['press',e.clientX]),cancel:()=>events.push(['cancel']),
    zoom:(ratio,point)=>events.push([ratio,point.clientX,point.clientY])
  });
  const send=(type,id,x)=>{
    let stopped=false;
    handlers['pointer'+type]({type:'pointer'+type,pointerId:id,pointerType:'touch',
      clientX:x,clientY:100,preventDefault(){},stopImmediatePropagation(){stopped=true;}});
    return stopped;
  };
  return {events,send};
}
test('M22 · pincer sans poser, ignorer le doigt restant et reprendre au toucher suivant',()=>{
  const {events,send}=setup();
  send('down',1,20);send('down',2,100);
  send('move',2,180);send('move',2,100);
  assert.ok(send('up',2,100));
  assert.ok(send('move',1,30));
  assert.ok(send('up',1,30));
  assert.deepEqual(events,[[2,100,100],[.5,60,100]]);
  send('down',3,50);send('move',3,51);
  assert.equal(send('up',3,51),false);
  assert.deepEqual(events.at(-1),['press',50]);
});
test('M22 · annuler le déplacement en cours et ne pas diviser par zéro',()=>{
  const {events,send}=setup();
  send('down',1,20);send('move',1,60);send('down',2,60);
  send('move',2,90);send('move',2,120);
  send('cancel',2,120);send('cancel',1,60);
  send('down',3,55);send('cancel',3,55);
  assert.deepEqual(events,[['press',20],['cancel'],[2,90,100]]);
});
