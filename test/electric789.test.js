import test from 'node:test';
import assert from 'node:assert/strict';
import {energyStep,powerBalance,powerText,powerSvg} from '../dist/energy.js';
import {instantiateMount,mountTemplates} from '../dist/mounts.js';
const near=(x,y,tol=1e-10)=>assert.ok(Math.abs(x-y)<=tol*Math.max(1,Math.abs(y)),x+' ≠ '+y);
const rc={E:10,R:1000,C:1e-6,L:0,u0:0,i0:0};
test('78.9 · conservation du RC en charge entre zéro et le régime établi',()=>{
  for(const time of [0,.0001,.001,.005,.1]){
    const x=energyStep(rc,time);
    near(x.supplied,1e-4*(1-Math.exp(-time/.001)));
    near(x.loss,5e-5*(1-Math.exp(-2*time/.001)));
    near(x.capacitor,5e-5*(1-Math.exp(-time/.001))**2);
    near(x.residual,0,1e-17);
  }
});
function rlc(){
  let count=0;
  const d=instantiateMount(mountTemplates.find(t=>t.name==='Circuit RLC série'),()=>String(++count));
  for(const n of d.nodes) if(n.key!=='earth') n.value=({ac:'10 V',resistor:'3 Ω',inductor:'5 mH',capacitor:'1 mF'})[n.key];
  return d;
}
const hz=1000/(2*Math.PI);
test('78.9 · RLC, Z = 3 + 4j Ω, bilan complexe et triangle',()=>{
  const d=rlc(),before=structuredClone(d);
  const x=powerBalance(d,{hz}),t=x.totals;
  near(t.P,12);near(t.Q,16);near(t.S,20);near(t.pf,.6);near(t.joule,12);
  near(x.rows[0].P,-12);near(x.rows[0].Q,-16);
  near(x.rows.find(n=>n.kind==='L').Q,20);near(x.rows.find(n=>n.kind==='C').Q,-4);
  near(x.residual.P,0);near(x.residual.Q,0);near(x.residual.p,0);
  assert.match(powerText(x),/ΣP/);assert.match(powerSvg(t),/Triangle/);
  assert.deepEqual(d,before);
});
test('78.9 · moyenne sur une période, puissances instantanées et stockage',()=>{
  const d=rlc();let mean=0;
  for(let j=0;j<40;j++){
    const r=powerBalance(d,{hz,time:j/(40*hz)});
    near(r.residual.p,0);mean+=r.totals.p/40;
    const c=r.rows.find(n=>n.kind==='C'),l=r.rows.find(n=>n.kind==='L');
    near(r.totals.capacitor,.0005*c.u*c.u);near(r.totals.inductor,.0025*l.i*l.i);
  }
  near(mean,12);
});
test('78.9 · convention indépendante des flèches et régime capacitif',()=>{
  const d=rlc(),before=powerBalance(d,{hz});
  d.nodes[1].sense=[-1,1];d.nodes[0].sense=[1,-1];
  assert.deepEqual(powerBalance(d,{hz}),before);
  const low=powerBalance(d,{hz:hz/10});
  assert.ok(low.totals.Q<0);near(low.residual.Q,0);
});
test('78.9 · continu, courant nul et facteur indéfini',()=>{
  const x=powerBalance(rlc(),{hz:0});
  near(x.totals.capacitor,.05);near(x.totals.joule,0);
  assert.equal(x.totals.pf,null);assert.equal(powerSvg(x.totals),'');
  assert.doesNotMatch(powerText(x),/NaN|Infinity/);
});
test('78.9 · décharge RC et bilan de la bobine initialement alimentée',()=>{
  const discharge=energyStep({...rc,E:0,u0:10},1);
  near(discharge.loss,5e-5);near(discharge.supplied,0);
  for(const t of [0,.001,.01,.1]){
    const x=energyStep({R:10,E:5,L:.01,i0:-.3},t);
    near(x.residual,0,1e-15);assert.ok(x.loss>=0);
    near(x.inductor,.005*(.5-.8*Math.exp(-t/.001))**2);
  }
});
test('78.9 · RLC transitoire comparé à la quadrature de Ri²',()=>{
  const cfg={E:5,R:10,L:.01,C:.0001,u0:2,i0:-.1};
  const end=.003,dt=end/500;
  let integral=0;
  for(let k=0;k<=500;k++) integral+=(k===0||k===500?1:k%2?4:2)*energyStep(cfg,k*dt).joule*dt/3;
  const x=energyStep(cfg,end);near(x.loss,integral,1e-12);near(x.residual,0);
});
test('78.9 · diagnostic en cas de bilan impossible',()=>{
  const d=rlc();assert.throws(()=>powerBalance(d,{time:-1}),/Instant/);
  d.nodes[1].key='opamp';assert.throws(()=>powerBalance(d),/alimentations/);
  assert.throws(()=>energyStep(rc,-1),/temps/);
});
