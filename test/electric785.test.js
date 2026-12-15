import test from 'node:test';
import assert from 'node:assert/strict';
import {solveMeasured,compareModels} from '../dist/measured.js';
import {validateMount} from '../dist/mounts.js';
import {replaceDipole} from '../dist/electric.js';
const part=(key,id,value='',realModel)=>({key,id,label:id,x:48,y:36,turn:0,value,...(realModel?{realModel}:{})});
const link=(a,port,b,q=0)=>({id:a+port+b+q,a:{id:a,port},b:{id:b,port:q}});
const divider=()=>({subject:'electric',nodes:[part('terminalIn','E','10 V'),part('resistor','R1','10 kΩ'),part('resistor','R2','10 kΩ'),
  part('earth','G'),part('voltmeter','V','',{inputR:10000})],links:[link('E',0,'R1'),link('R1',1,'R2'),link('R2',1,'G'),link('R2',0,'V'),link('V',1,'G')]});
const value=(result,id)=>result.values.find(v=>v.id===id);
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8*Math.max(1,Math.abs(y)),x+' ≠ '+y);
test('78.5 · charge du diviseur et limite idéale sans modification du document',()=>{
  const d=divider(),saved=structuredClone(d);
  near(value(solveMeasured(d),'V').u,5);
  const study=compareModels(d);
  near(value(study.real,'V').u,10/3);
  near(value(study.real,'V').i,1/3000);
  assert.deepEqual(d,saved);
  delete d.nodes[4].realModel;
  assert.deepEqual(solveMeasured(d,{real:true}).values,solveMeasured(d).values);
});
const unloaded=()=>{const d=divider();delete d.nodes[4].realModel;return d;};
const measured=(d,options={})=>value(solveMeasured(d,{real:true,...options}),'V');
test('78.5 · tolérances indépendantes et coefficient thermique',()=>{
  const d=unloaded();
  d.nodes[1].realModel={tolerance:10,alpha:1000};
  d.nodes[2].realModel={tolerance:10};
  const {ranges,count}=compareModels(d);
  assert.equal(count,4);
  near(ranges.at(-1).min,4.5);near(ranges.at(-1).max,5.5);
  near(measured(d,{temperature:120}).u,10/2.1);
});
test('78.5 · source de tension et ampèremètre résistifs',()=>{
  const d=unloaded();
  d.nodes[0].realModel={seriesR:10000};
  near(measured(d).u,10/3);
  Object.assign(d.nodes[2],{key:'ammeter',realModel:{seriesR:1000}});
  near(measured(d).u,10/21);
});
test('78.5 · source de courant avec impédance de sortie',()=>{
  const d=unloaded();
  Object.assign(d.nodes[0],{key:'current',value:'1 mA',realModel:{outputR:20000}});
  d.links.push(link('E',1,'G'));
  near(measured(d).u,-5);
});
test('78.5 · filtre RC à la coupure, fuite et pertes série',()=>{
  const d=unloaded();d.nodes[0].value='1 V';d.nodes[1].value='1 kΩ';
  Object.assign(d.nodes[2],{key:'capacitor',value:'1 µF'});
  const ac=measured(d,{hz:1000/(2*Math.PI)});
  near(ac.u,Math.SQRT1_2);near(ac.phaseU,-45);
  d.nodes[2].realModel={leakR:1000,seriesR:100};
  near(measured(d).u,11/21);
});
test('78.5 · bobine avec résistance de fil et capacité parallèle',()=>{
  const d=unloaded();d.nodes[1].value='1 Ω';
  Object.assign(d.nodes[2],{key:'inductor',value:'1 H',realModel:{seriesR:1,strayC:1}});
  near(measured(d).u,5);
  near(measured(d,{hz:1/(2*Math.PI)}).u,10/Math.sqrt(2.5));
});
test('78.5 · diode passante, bloquée et hors domaine',()=>{
  const d=unloaded();d.nodes[1].value='1 kΩ';
  Object.assign(d.nodes[2],{key:'diode',realModel:{drop:0.7,seriesR:100,reverseR:10000}});
  near(measured(d).u,1.7/1.1);
  d.nodes[0].value='−10 V';near(measured(d).u,-100/11);
  assert.throws(()=>measured(d,{hz:50}),/continu/);
});
test('78.5 · suiveur à gain fini',()=>{
  const d=unloaded();
  d.nodes[1]=part('opamp','A','',{gain:99});
  d.links=[link('E',0,'A',1),link('A',0,'R2'),link('A',2,'R2'),...d.links.slice(2)];
  near(measured(d).u,9.9);near(value(solveMeasured(d),'V').u,10);
});
test('78.5 · validation des corrections et remplacement de composant',()=>{
  const d=unloaded();d.nodes[1].realModel={alpha:50};
  assert.equal(replaceDipole(d,'R1','capacitor').nodes[1].realModel,undefined);
  d.nodes[1].realModel={inputR:5};assert.throws(()=>validateMount(d),/incompatible/);
  d.nodes[1].realModel={tolerance:100};assert.throws(()=>validateMount(d),/Tolérance/);
});
