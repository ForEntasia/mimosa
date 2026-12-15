import test from 'node:test';
import assert from 'node:assert/strict';
import {kineticStudy,gasIsotherms,regressionRange} from '../dist/workbench.js';

const close=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<tol,a+' ≠ '+b);
const points=[[0,1],[1,.5],[2,.25]];
test('order one recovers ln 2 and a continuous exponential on the selected range',()=>{
  const r=kineticStudy([...points,[3,0]],{order:1,end:2});
  close(r.fit.k,Math.LN2);
  close(r.fit.initial,1);
  close(r.curve[r.curve.length/2-.5][1],.5);
  close(r.curve[(r.curve.length-1)/4][1],Math.sqrt(.5));
  assert.deepEqual(r.used,points);
  assert.deepEqual(r.excluded,[[3,0]]);
  assert.equal(r.unit,'s⁻¹');
  for(const [,v] of r.fit.residuals) close(v,0);
});
test('units follow the numerical input for each order',()=>{
  const r=kineticStudy(points.map(([t,c])=>[t/60,c*1000]),{order:1,time:'min',concentration:'mmol/L'});
  close(r.fit.k,60*Math.LN2);
  close(r.fit.initial,1000);
  assert.equal(r.unit,'min⁻¹');
  const zero=kineticStudy([[0,4],[1,3],[2,2]],{order:0});
  close(zero.fit.k,1);
  assert.equal(zero.unit,'mol·L⁻¹·s⁻¹');
  const two=kineticStudy([[0,1],[1,.5],[2,1/3]],{order:2,concentration:'mmol/L'});
  close(two.fit.k,1);
  assert.equal(two.unit,'L·mmol⁻¹·s⁻¹');
});
test('insufficient, nonpositive and degenerate series have no logarithmic fit',()=>{
  for(const p of [points.slice(1),[[0,1],[1,0],[2,.2]],[[0,1],[0,.5],[0,.25]]])
    assert.throws(()=>kineticStudy(p,{order:1}));
  assert.throws(()=>kineticStudy(points,{start:2,end:1}));
  assert.throws(()=>kineticStudy(points,{time:'unknown'}));
  assert.deepEqual(regressionRange([[280,1],[290,2],[300,3],[310,4]],290,310).used,[[290,2],[300,3],[310,4]]);
});
test('PV isotherms use kPa, L, K and preserve the temperature labels',()=>{
  const curves=gasIsotherms(1,[300,600],10,20);
  assert.equal(curves[0].temperature,300);
  close(curves[0].points[0][1],249.43387854,1e-6);
  close(curves[0].points.at(-1)[1]*2,curves[0].points[0][1]);
  close(curves[1].points.at(-1)[1],curves[0].points[0][1]);
  for(const args of [[1,[0],1,2],[1,[300],0,2],[0,[300],1,2],[1,[300],2,1]]) assert.throws(()=>gasIsotherms(...args));
});
