import test from 'node:test';
import assert from 'node:assert/strict';
import {instantiateMount} from '../dist/mounts.js';
import {explainedMountTemplates} from '../dist/mountlibrary.js';
import {createSimulation} from '../dist/simulation.js';
const example=(name='Trois cellules RC en cascade')=>{
  let id=0;
  return instantiateMount(explainedMountTemplates('physics').find(t=>t.name===name),()=>String(++id));
};
const near=(x,y,tol=1e-10)=>assert.ok(Math.abs(x-y)<tol,x+' ≠ '+y);
test('78.10 · convergence quadratique sur trois cellules RC chargées',()=>{
  const d=example(),caps=d.nodes.filter(n=>n.key==='capacitor');
  assert.equal(caps.length,3);
  const theta=5*Math.PI/7,lambda=2-2*Math.cos(theta);
  const initial=new Map(caps.map((n,j)=>[n.id,5+Math.sin((j+1)*theta)]));
  const exact=5+Math.sin(3*theta)*Math.exp(-lambda);
  const errors=[4,8,16].map(count=>{
    const sim=createSimulation(d,{initial,step:.001/count});
    for(let i=0;i<count;i++) sim.step();
    return Math.abs(sim.snapshot().states.get(caps[2].id)-exact);
  });
  assert.ok(errors[0]/errors[1]>3.9&&errors[1]/errors[2]>3.9,errors.join(', '));
});
test('78.10 · pause, cadence et reprise sans rattrapage',()=>{
  const d=example(),a=createSimulation(d),b=createSimulation(d);
  a.play();a.tick(.05);a.pause();
  const stopped=a.snapshot();assert.deepEqual(a.tick(100),stopped);
  a.speed(2);a.play();a.tick(.05);a.pause();
  for(let j=0;j<9;j++) b.step();
  assert.deepEqual(a.snapshot().states,b.snapshot().states);near(a.snapshot().time,.00009);
  assert.equal(a.reset().time,0);assert.equal(a.snapshot().running,false);
});
test('78.10 · fermeture, changement de valeur et charge sur la troisième cellule',()=>{
  const d=example(),before=structuredClone(d),sim=createSimulation(d);
  const c=d.nodes.filter(n=>n.key==='capacitor').at(-1),k=d.nodes.find(n=>n.key==='open');
  sim.play();for(let j=0;j<8;j++) sim.tick(.1);
  const s=sim.snapshot(),closed=sim.change(new Map(),new Map([[k.id,true]]));
  near(closed.time,s.time);near(closed.states.get(c.id),s.states.get(c.id));
  assert.ok(closed.rows.find(n=>n.id===k.id).i>0);
  const changed=sim.change(new Map([[c.id,'2 µF']]));
  near(changed.states.get(c.id),s.states.get(c.id));near(changed.charges.get(c.id),2*s.charges.get(c.id),1e-18);
  assert.equal(changed.running,true);assert.deepEqual(d,before);
  assert.throws(()=>sim.change(new Map([[c.id,'-2 F']])),/renseigner/);
  assert.deepEqual(sim.snapshot(),changed);
});
test('78.10 · RLC, tension et courant initiaux non nuls, bilan LC',()=>{
  const d=example('Circuit RLC série');
  for(const n of d.nodes) n.value=({ac:'0 V',resistor:'1 Ω',capacitor:'100 µF',inductor:'10 mH'})[n.key];
  const c=d.nodes.find(n=>n.key==='capacitor'),l=d.nodes.find(n=>n.key==='inductor');
  const sim=createSimulation(d,{step:1e-5,initial:new Map([[c.id,2],[l.id,.1]])});
  const s=sim.snapshot();near(s.states.get(c.id),2);near(s.states.get(l.id),.1);
  near(s.charges.get(c.id),.0002);
  const next=sim.step();
  assert.ok(next.states.get(c.id)>2&&next.states.get(l.id)<.1);
  assert.ok(next.errorV>0&&next.errorA>0);
  const e=x=>.5*(1e-4*x.states.get(c.id)**2+.01*x.states.get(l.id)**2);
  assert.ok(e(next)<e(s));assert.deepEqual(sim.reset().states,s.states);
});
test('78.10 · commutation incompatible refusée sans perte de l’état',()=>{
  const d=example('Échelon appliqué au RLC série');
  for(const n of d.nodes){
    if(n.key==='open') n.key='closed';
    n.value=({cellSupply:'5 V',resistor:'10 Ω',capacitor:'100 µF',inductor:'10 mH'})[n.key];
  }
  const sim=createSimulation(d),k=d.nodes.find(n=>n.key==='closed');
  const before=sim.step();
  assert.throws(()=>sim.change(new Map(),new Map([[k.id,false]])));
  assert.deepEqual(sim.snapshot(),before);
});
test('78.10 · entrées invalides et instantanés indépendants',()=>{
  const d=example();assert.throws(()=>createSimulation(d,{step:0}),/pas/);
  assert.throws(()=>createSimulation(example('Diviseur de tension')),/condensateur/);
  const sim=createSimulation(d),s=sim.snapshot();s.states.clear();s.rows[0].u=1234;
  assert.equal(sim.snapshot().states.size,3);assert.notEqual(sim.snapshot().rows[0].u,1234);
  assert.throws(()=>sim.speed(-1));assert.throws(()=>sim.setStep(Infinity));
});
test('78.10 · régime permanent à 5 V puis diviseur à 1,25 V après fermeture',()=>{
  const d=example(),caps=d.nodes.filter(n=>n.key==='capacitor'),k=d.nodes.find(n=>n.key==='open');
  const sim=createSimulation(d,{step:.00025,initial:new Map(caps.map(n=>[n.id,5]))});
  near(sim.step().states.get(caps[2].id),5);
  sim.change(new Map(),new Map([[k.id,true]]));
  for(let i=0;i<180;i++) sim.step();
  near(sim.snapshot().states.get(caps[2].id),1.25,1e-9);
  near(sim.snapshot().rows.find(r=>r.id===k.id).i,.00125);
});
