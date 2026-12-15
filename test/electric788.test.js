import test from 'node:test';
import assert from 'node:assert/strict';
import {stepResponse,seriesLoop,stepText,stepSvg} from '../dist/transient.js';
const near=(x,y,tol=1e-9)=>assert.ok(Math.abs(x-y)<=tol*Math.max(1,Math.abs(y)),x+' ≠ '+y);
const base={R:10,L:.01,C:.0001,E:5,u0:1,i0:.2,output:'uC'};
test('78.8 · trois régimes, conditions initiales et limite',()=>{
  for(const [R,mode] of [[10,'under'],[20,'critical'],[40,'over']]){
    const r=stepResponse({...base,R});
    assert.equal(r.mode,mode);assert.equal(r.order,2);
    near(r.omega,1000);near(r.zeta,R/20);near(r.Q,10/R);
    near(r.at(0),1);near(r.slope,2000);near(r.at(1),5);
    near((r.at(1e-8)-r.at(0))/1e-8,2000,2e-5);
  }
});
