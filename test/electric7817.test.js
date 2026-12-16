import test from 'node:test';
import assert from 'node:assert/strict';
import {instantiateMount} from '../dist/mounts.js';
import {explainedMountTemplates} from '../dist/mountlibrary.js';
import {nonlinearCircuit} from '../dist/nonlinear.js';
const templates=explainedMountTemplates('physics');
function model(name){
  let i=0;
  const d=instantiateMount(templates.find(t=>t.name===name),()=>String(++i));
  for(const n of d.nodes) if(!n.value) n.value=({resistor:'1000',refV:'10',rail:'2',capacitor:'1e-4'}[n.key]??'');
  return d;
}
const near=(x,y,tol=1e-5)=>assert(Math.abs(x-y)<tol,x+' ≠ '+y);
const half='Redressement simple alternance';
test('Diode · point de repos, droite de charge et variation locale',()=>{
  const circuit=nonlinearCircuit(model(half)),r=circuit.point(5);
  near(r.u+r.device.v,5);near(r.device.i,r.u/1000);
  near(r.loadR,1000);assert(r.device.v>.5&&r.device.v<.8);
  near(r.gain,(circuit.point(5.0001).u-circuit.point(4.9999).u)/.0002);
  near(circuit.point(-5).u,0);
});
test('Graetz · deux chutes et même polarité pour les deux alternances',()=>{
  const circuit=nonlinearCircuit(model('Pont de Graetz à quatre diodes'));
  const r=circuit.point(6);near(r.u,circuit.point(-6).u);
  near(r.u+2*r.device.v,6);
});
test('Zener, écrêteur et redresseur de précision',()=>{
  const z=nonlinearCircuit(model('Écrêteur Zener en polarisation inverse'));
  near(z.point(4).u,2);near(z.point(14).u,5.1,.15);
  near(nonlinearCircuit(model('Écrêteur supérieur à diode référencée')).point(6).u,2.65,.1);
  const a=nonlinearCircuit(model('ALI · redresseur de précision monoalternance'));
  near(a.point(2).u,2,.001);near(a.point(-2).u,0);
});
test('Transistors · gain incrémental et interrupteur MOS',()=>{
  const b=nonlinearCircuit(model('Émetteur commun NPN'));
  const r=b.point(2);assert(r.gain<-.8&&r.gain> -1);
  near(r.gain,(b.point(2.001).u-b.point(1.999).u)/.002,.0001);
  const m=nonlinearCircuit(model('MOSFET en interrupteur côté masse'));
  near(m.point(0).u,10);assert(m.point(5).u<.2);
});
test('Convergence · refus d’un résultat non convergé',()=>{
  const d=model(half),copy=structuredClone(d);
  assert.throws(()=>nonlinearCircuit(d,{iterations:1}).point(5),/convergence/i);
  assert.deepEqual(d,copy);
});
