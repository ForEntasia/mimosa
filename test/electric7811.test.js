import test from 'node:test';
import assert from 'node:assert/strict';
import {acquireScope,scopeSvg,scopeReadings,scopeSources,scopeCursors} from '../dist/oscilloscope.js';
const near=(x,y,tol=1e-8)=>assert.ok(Number.isFinite(x)&&Math.abs(x-y)<=tol,x+' ≠ '+y);
const wave=(phase=0)=>t=>2*Math.sin(2000*Math.PI*t+phase);
const pair=[{sample:wave()},{sample:wave(Math.PI/2)}];
test('78.11 · deux sinusoïdes en quadrature, mesure sur les échantillons',()=>{
  const r=acquireScope(pair,{division:.0005});
  const [a,b]=r.channels;
  near(a.amplitude,2);near(a.pp,4);near(a.mean,0);near(a.rms,Math.SQRT2);
  near(a.frequency,1000);near(a.period,.001);near(b.phase,90);
  near(a.duty,50);near(a.rise,Math.asin(.8)/(Math.PI*1000),1e-8);
});
import {instantiateMount} from '../dist/mounts.js';
import {explainedMountTemplates} from '../dist/mountlibrary.js';
import {numberCircuit} from '../dist/electric.js';
const example=name=>{
  let i=0;
  return instantiateMount(explainedMountTemplates('physics').find(t=>t.name===name),()=>String(++i));
};
test('78.11 · créneau, crête à crête, moyenne, RMS et rapport cyclique',()=>{
  const s=scopeSources(null),r=acquireScope([{sample:s.get('sin')},{sample:s.get('square')}]);
  const v=r.channels[1];near(v.pp,4);near(v.mean,1);near(v.rms,2);near(v.duty,25);near(v.frequency,1000);
  assert.ok(v.rise<=r.dt);assert.match(scopeReadings(r),/≤ 2,5 µs/);
});
test('78.11 · couplages, quatre voies, référence et position de la trace',()=>{
  const sample=scopeSources(null).get('bias');
  const r=acquireScope([{sample,scale:.5,offset:8},{sample,coupling:'ac'},{sample,coupling:'ground'},{sample,reference:()=>1}]);
  near(r.channels[0].mean,1);near(r.channels[0].rms,Math.sqrt(1.5));
  near(r.channels[1].mean,0);near(r.channels[1].rms,Math.SQRT1_2);
  near(r.channels[2].rms,0);assert.equal(r.channels[2].frequency,null);
  near(r.channels[3].mean,0);near(r.channels[3].amplitude,1);
});
test('78.11 · front descendant, seuil inaccessible et régime libre',()=>{
  const r=acquireScope(pair,{edge:'down',threshold:1,trigger:1});
  assert.ok(r.locked);const v=r.channels[1].samples;
  near(v[400],1,.02);assert.ok(v[401]<v[399]);
  assert.throws(()=>acquireScope(pair,{edge:'up',threshold:3}),/front/);
  assert.equal(acquireScope(pair,{threshold:3}).locked,false);
  assert.throws(()=>acquireScope(pair,{trigger:3}),/Déclenchement/);
  assert.throws(()=>acquireScope(pair.slice(0,1)),/voies/);
});
test('78.11 · curseurs, cercle XY et persistance',()=>{
  const r=acquireScope(pair,{edge:'free'}),v=scopeCursors(r,0,.05);
  near(v.delta,.00025);near(v.values[0].delta,2);near(v.values[1].delta,-2);
  const svg=scopeSvg(r,{xy:true,history:[r,r]});
  assert.equal(svg.match(/<polyline/g).length,3);assert.doesNotMatch(svg,/NaN|Infinity/);
  for(const point of svg.match(/points="([^"]+)"/)[1].split(' ')){
    const [x,y]=point.split(',').map(Number);near(Math.hypot(x-342,y-274),120,.01);
  }
  assert.throws(()=>scopeCursors(r,-1,.1),/Curseurs/);
});
test('78.11 · phase du filtre RC à la coupure calculée depuis les nœuds',()=>{
  const d=example('Filtre RC passe-bas, sortie sur C');
  for(const n of d.nodes) n.value=({terminalIn:'1 V',resistor:'1 kΩ',capacitor:'1 µF'})[n.key];
  const before=structuredClone(d),hz=1000/(2*Math.PI),division=.5/hz;
  const {byPin}=numberCircuit(d),res=d.nodes.find(n=>n.key==='resistor');
  const s=scopeSources(d,{mode:'steady',hz});
  const r=acquireScope([0,1].map(p=>({sample:s.get(byPin.get(res.id+':'+p).number)})),{division});
  near(r.channels[0].rms,1);near(r.channels[1].rms,Math.SQRT1_2);near(r.channels[1].phase,-45);
  assert.deepEqual(d,before);
});
test('78.11 · schéma transitoire et continu à la sortie du RC',()=>{
  const d=example('Filtre RC passe-bas, sortie sur C');
  for(const n of d.nodes) n.value=({terminalIn:'5 V',resistor:'1 kΩ',capacitor:'1 µF'})[n.key];
  const out=numberCircuit(d).byPin.get(d.nodes.find(n=>n.key==='capacitor').id+':0').number;
  const step=scopeSources(d,{mode:'step',division:.0005}).get(out);
  near(step(0),0);near(step(.001),5*(1-1/Math.E),.00001);
  const dc=scopeSources(d,{mode:'steady',hz:0}).get(out);
  near(dc(.001),5);
});
