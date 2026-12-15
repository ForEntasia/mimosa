import test from 'node:test';
import assert from 'node:assert/strict';
const part=(key,id,value='',realModel)=>({key,id,label:id,x:48,y:36,turn:0,value,...(realModel?{realModel}:{})});
const link=(a,port,b,q=0)=>({id:a+port+b+q,a:{id:a,port},b:{id:b,port:q}});
const divider=()=>({subject:'electric',nodes:[part('terminalIn','E','10 V'),part('resistor','R1','10 kΩ'),part('resistor','R2','10 kΩ'),
  part('earth','G'),part('voltmeter','V','',{inputR:10000})],links:[link('E',0,'R1'),link('R1',1,'R2'),link('R2',1,'G'),link('R2',0,'V'),link('V',1,'G')]});
import {studyPort,transformResistors} from '../dist/theorems.js';
import {numberCircuit} from '../dist/electric.js';
const port=(d,id='R2')=>{
  const {byPin}=numberCircuit(d);
  return {a:byPin.get(id+':0').number,b:byPin.get(id+':1').number};
};
const circuit=()=>{const d=divider();delete d.nodes[4].realModel;return d;};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9*Math.max(1,Math.abs(b)),a+' ≠ '+b);
test('78.6 · Thévenin et Norton vérifiés sur le circuit en charge',()=>{
  const d=circuit(),before=structuredClone(d);
  const t=studyPort(d,{...port(d),ohms:5000});
  close(t.emf,5);close(t.resistance,5000);close(t.norton,.001);
  close(t.voltage,2.5);close(t.current,.0005);close(t.maxPower,.00125);
  close(t.direct,t.current);assert.deepEqual(d,before);
});
