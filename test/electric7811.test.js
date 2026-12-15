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
