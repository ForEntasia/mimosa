import test from 'node:test';
import assert from 'node:assert/strict';
import {bench} from '../dist/generator.js';
const near=(x,y)=>assert(Math.abs(x-y)<1e-8,x+' ≠ '+y);
test('GBF · tension à vide et adaptation de charge',()=>{
  const open=bench({load:Infinity}),r=bench({load:50,rs:50});
  near(open.rms,Math.SQRT2);near(open.current,0);near(r.rms,Math.SQRT1_2);
  near(r.current,Math.SQRT1_2/50);near(r.power,.01);near(r.frequency,1000);
  near(r.spectrum[8],1);
});
test('GBF · carré asymétrique et décalage continu',()=>{
  const r=bench({shape:'square',offset:2,duty:25,rs:0});
  near(r.mean,1);near(r.rms,2);near(r.spectrum[0],1);
});
test('GBF · bruit reproductible et signaux non périodiques',()=>{
  const noise=seed=>bench({shape:'noise',seed}).volts;
  assert.deepEqual(noise(123),noise(123));assert.notDeepEqual(noise(123),noise(124));
  for(const shape of ['noise','step','pulse','sweep']) assert.equal(bench({shape}).frequency,null);
});
test('GBF · phase, formes et contrôles de saisie',()=>{
  near(bench({phase:90,rs:0}).volts[0],2);
  for(const shape of ['triangle','saw','custom']) near(bench({shape}).frequency,1000);
  for(const input of [{hz:0},{rs:-1},{load:0},{duty:100},{shape:'custom',points:[2,0]}]) assert.throws(()=>bench(input));
});
test('GBF · source du dessin et charge de 50 Ω sans mutation',()=>{
  const d={nodes:[{id:'E',key:'ac',label:'E'},{id:'R',key:'resistor',label:'R',value:'50 Ω'}].map(n=>({...n,x:0,y:0,turn:0})),
    links:[0,1].map(port=>({id:'l'+port,a:{id:'E',port},b:{id:'R',port}}))};
  const copy=structuredClone(d),r=bench({drawing:d,probe:'R'});
  near(r.rms,Math.SQRT1_2);near(r.power,.01);assert.deepEqual(d,copy);
});
test('GBF · continu nul sans effacer un faible décalage réel',()=>{
  const r=bench();
  assert.equal(r.mean,0);assert.equal(r.dcCurrent,0);assert.equal(r.spectrum[0],0);
  assert(Math.abs(bench({rs:0,offset:1e-9}).mean-1e-9)<1e-14);
});
test('GBF · condensateur idéal en quadrature, puissance active nulle',()=>{
  const drawing={nodes:[{id:'E',key:'ac',label:'E'},{id:'C',key:'capacitor',label:'C',value:'1 µF'}].map(n=>({...n,x:0,y:0,turn:0})),
    links:[0,1].map(port=>({id:'l'+port,a:{id:'E',port},b:{id:'C',port}}))};
  const r=bench({drawing,probe:'C',rs:0});
  near(r.current,2*Math.PI*1000*1e-6*Math.SQRT2);
  assert.equal(r.power,0);
});
