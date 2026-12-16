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
test('ALI · non-inverseur, intégrateur, dérivateur et Sallen–Key à la pulsation RC',()=>{
  near(out(model('non-inverseur')),2);
  const at=name=>analyseAmps(model(name),{hz:1000/(2*Math.PI),gbw:1e9}).ac[0];
  near(at('intégrateur inverseur').u,1);near(at('intégrateur inverseur').phaseU,90,.01);
  near(at('dérivateur inverseur').phaseU,-90,.01);
  near(at('Sallen–Key passe-bas, gain unité').u,.5);
  near(at('Sallen–Key passe-haut, gain unité').u,.5);
});
test('ALI · relaxation et pont de Wien après perturbation',()=>{
  const capture=(name,rf)=>ampTrace(model('oscillateur à '+name,{Rf:rf}),{initial:.1,steps:1800,dt:1e-5}).flat();
  const relaxation=capture('relaxation RC',1000);
  near(Math.min(...relaxation),-15);near(Math.max(...relaxation),15);
  const edges=relaxation.flatMap((x,i)=>x>=0&&relaxation[i-1]<0?[i]:[]);
  near((edges[2]-edges[1])*1e-5,.002*Math.log(3),.0001);
  const wien=capture('pont de Wien',2200);
  const changes=wien.flatMap((x,i)=>x>=0&&wien[i-1]<0?[i]:[]);
  near((changes[2]-changes[1])*1e-5,.002*Math.PI,.0004);
});
test('ALI · sortie en conflit avec une source idéale, aucun régime compatible',()=>{
  const d=model('suiveur de tension');
  const amp=d.nodes.find(n=>n.key==='opampEuropeanPlus');
  d.nodes.push({id:'extra',key:'terminalIn',label:'E',value:'2',x:10,y:12,turn:0});
  d.links.push({id:'linkExtra',a:{id:'extra',port:0},b:{id:amp.id,port:2}});
  const r=analyseAmps(d);assert.equal(r.solutions.length,0);assert(r.singular);
});
test('ALI · saturation isolée du dernier étage et seuils non-inverseurs',()=>{
  const d=model('amplificateur d’instrumentation à trois étages',{'u₁':0,'u₂':6});
  const copy=structuredClone(d);
  const r=analyseAmps(d);
  assert.deepEqual(r.solutions[0].map(v=>v.state),['linéaire','linéaire','haut']);
  [-6,12,15].forEach((v,i)=>near(r.solutions[0][i].u,v));
  assert.deepEqual(d,copy);
  const schmitt=analyseAmps(model('Schmitt non-inverseur',{'uₑ':0}));
  near(schmitt.stages[0].thresholds[0],-15);near(schmitt.stages[0].thresholds[1],15);
});
