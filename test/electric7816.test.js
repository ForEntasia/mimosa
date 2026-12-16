import test from 'node:test';
import assert from 'node:assert/strict';
import {instantiateMount} from '../dist/mounts.js';
import {explainedMountTemplates} from '../dist/mountlibrary.js';
import {analyseAmps,ampTrace} from '../dist/ampnetwork.js';
const templates=explainedMountTemplates('physics');
function model(name,values={}){
  let i=0;
  const d=instantiateMount(templates.find(t=>t.name==='ALI · '+name),()=>String(++i));
  for(const n of d.nodes) n.value=String(values[n.label]??n.value??({terminalIn:1,refV:0,resistor:1000,capacitor:1e-6,photo:.001}[n.key]??''));
  return d;
}
const near=(x,y,tol=1e-3)=>assert(Math.abs(x-y)<tol,x+' ≠ '+y);
const out=d=>analyseAmps(d).solutions[0].at(-1).u;
test('ALI · écrêtage sur les rails câblés, inversion et gain fini',()=>{
  const d=model('inverseur avec rails ±15 V');
  near(out(d),-4.7);
  const r=analyseAmps(model('inverseur avec rails ±15 V',{'uₑ':5}),{low:-7,high:7});
  near(r.solutions[0][0].u,-15);
  assert.throws(()=>analyseAmps(model('inverseur avec rails ±15 V',{'+15 V':-20})),/rails/i);
  near(analyseAmps(model('suiveur de tension'),{gain:10}).solutions[0][0].u,10/11);
});
test('ALI · seuils et solutions multiples du Schmitt',()=>{
  const r=analyseAmps(model('Schmitt inverseur',{'uₑ':0}));
  assert.equal(r.solutions.length,3);near(r.stages[0].thresholds[0],-7.5);near(r.stages[0].thresholds[1],7.5);
  near(out(model('Schmitt inverseur',{'uₑ':9})),-15);
});
test('ALI · sommateur, différentiel, conversion et trois étages simultanés',()=>{
  near(out(model('sommateur inverseur')),-2);
  near(out(model('soustracteur / amplificateur différentiel',{'u₂':2})),1);
  near(out(model('transimpédance pour photodiode')),-1);
  const r=analyseAmps(model('amplificateur d’instrumentation à trois étages',{'u₂':2}));
  assert.equal(r.solutions.length,1);assert.equal(r.solutions[0].length,3);near(r.solutions[0][2].u,3);
});
test('ALI · bande du suiveur et vitesse de balayage',()=>{
  const d=model('suiveur de tension');
  near(analyseAmps(d,{hz:1e6,gbw:1e6}).ac[0].u,Math.SQRT1_2);
  const trace=ampTrace(d,{dt:1e-7,slew:1e6,steps:24});
  near(trace[1][0],.1);near(trace.at(-1)[0],1);
});
