import test from 'node:test';
import assert from 'node:assert/strict';
const part=(key,id,value='',realModel)=>({key,id,label:id,x:48,y:36,turn:0,value,...(realModel?{realModel}:{})});
const link=(a,port,b,q=0)=>({id:a+port+b+q,a:{id:a,port},b:{id:b,port:q}});
const divider=()=>({subject:'electric',nodes:[part('terminalIn','E','10 V'),part('resistor','R1','10 kΩ'),part('resistor','R2','10 kΩ'),
  part('earth','G'),part('voltmeter','V','',{inputR:10000})],links:[link('E',0,'R1'),link('R1',1,'R2'),link('R2',1,'G'),link('R2',0,'V'),link('V',1,'G')]});
import {circuitLesson,lessonLatex,lessonText} from '../dist/lesson.js';

test('78.7 · mêmes résultats et unités aux trois niveaux',()=>{
  const d=divider(),before=structuredClone(d);
  for(const level of ['quick','standard','detailed']){
    const lesson=circuitLesson(d,{id:'R2',level});
    assert.deepEqual(lesson.answers,[['U',5,'V'],['I',0.0005,'A'],['P',0.0025,'W']]);
    assert.match(lessonText(lesson),/U = 5 V/);
    assert.match(lessonLatex(lesson),/5.*mathrm\{V\}/);
  }
  assert.deepEqual(d,before);
});
