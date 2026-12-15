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
test('78.6 · retrait de la charge dessinée, orientation et Millman',()=>{
  const d=circuit(),{a,b}=port(d);
  const x=studyPort(d,{a,b,load:'R2'});
  close(x.emf,10);close(x.resistance,10000);close(x.voltage,5);close(x.direct,.0005);
  close(studyPort(d,{a:b,b:a,load:'R2'}).current,-.0005);
  close(studyPort(d,{a,b}).millman,5);
  assert.throws(()=>studyPort(d,{a,b,load:'R1'}),/raccordée/);
});
test('78.6 · superposition avec deux sources et contribution choisie',()=>{
  const d=circuit();d.nodes.push(part('current','J','1 mA'));
  d.links.push(link('J',0,'G'),link('J',1,'R2'));
  const r=studyPort(d,port(d));close(r.emf,10);
  close(r.contributions.reduce((s,n)=>s+n.i,0),r.direct);
  const single=studyPort(d,{...port(d),focus:'J'});
  assert.equal(single.contributions.length,1);close(single.contributions[0].u,5);
});
test('78.6 · transconductance maintenue lorsque E est éteinte',()=>{
  const d=circuit(),{a,b}=port(d);
  d.nodes.push(part('current','J',''));
  d.links.push(link('J',0,'R2'),link('J',1,'G'));
  const controls=new Map([['J',{plus:a,minus:b,gain:.0001}]]);
  const x=studyPort(d,{a,b,controls});
  close(x.resistance,10000/3);close(x.emf,10/3);close(x.norton,.001);
  assert.deepEqual(x.commanded,['J']);assert.equal(x.contributions.length,1);
});
test('78.6 · source de tension commandée avec rétroaction',()=>{
  const d=circuit(),{a,b}=port(d);
  const controls=new Map([['E',{plus:a,minus:b,gain:.5}]]);
  const x=studyPort(d,{a,b,controls});
  close(x.resistance,10000/1.5);close(x.emf,0);
});
test('78.6 · suiveur à gain fini et résistance de sortie',()=>{
  const d=circuit();d.nodes[1]=part('opamp','A','',{gain:99,seriesR:100});
  d.links=[link('E',0,'A',1),link('A',0,'R2'),link('A',2,'R2'),...d.links.slice(2)];
  const r=studyPort(d,{...port(d),load:'R2',real:true});
  close(r.emf,9.9);close(r.resistance,1);close(r.direct,9.9/10001);
});
test('78.6 · limite de tension imposée, aucun Norton fini',()=>{
  const d=circuit(),p=port(d),a=numberCircuit(d).byPin.get('E:0').number;
  const r=studyPort(d,{...p,a});
  assert.equal(r.norton,null);assert.equal(r.maxPower,null);close(r.voltage,10);
});
test('78.6 · associations et aller-retour étoile triangle asymétrique',()=>{
  const x=transformResistors([1,2,3]);close(x.series,6);close(x.parallel,6/11);
  close(x.converted[0],11/3);close(x.converted[1],11);close(x.converted[2],11/2);
  transformResistors(x.converted,true).converted.forEach((v,i)=>close(v,i+1));
  assert.throws(()=>transformResistors([0,2,3]),/positives/);
});
test('78.6 · refus des bornes confondues et des modèles non linéaires',()=>{
  const d=circuit();assert.throws(()=>studyPort(d,{a:'0',b:'0'}),/distinctes/);
  d.nodes[2].key='diode';assert.throws(()=>studyPort(d,port(d)),/diodes/);
});
