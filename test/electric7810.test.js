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
