import test from 'node:test';
import assert from 'node:assert/strict';
import {analyseBode,unwrapPhase} from '../dist/bode.js';
const near=(x,y,tol=1e-6)=>assert(Math.abs(x-y)<tol*Math.max(1,Math.abs(y)),x+' ≠ '+y);
const analyse=(a,b)=>analyseBode({a,b});
const tau=2*Math.PI;
test('RC · pôle, fréquence à demi-puissance et asymptotes',()=>{
  const r=analyse([2],[1,.001]);
  assert.equal(r.type,'passe-bas');near(r.poles[0].re,-1000);
  near(r.cuts[0],1000/tau);near(r.asym(10000/tau),20*Math.log10(.2));
  assert.equal(analyse([0,1],[1,1]).type,'passe-haut');
});
test('Deuxième ordre · résonance, bande et qualité',()=>{
  const r=analyse([0,.1],[1,.1,1]);
  assert.equal(r.type,'passe-bande');near(r.peakHz,1/tau);
  near(r.bandwidth,.1/tau);near(r.q,10);
  near(analyse([1],[1,.1,1]).peakHz,Math.sqrt(.995)/tau);
  const notch=analyse([1,0,1],[1,.1,1]);
  assert.equal(notch.type,'réjecteur');near(notch.cuts[1]-notch.cuts[0],.1/tau);
});
test('Passe-tout, dérivateur, intégrateur et transfert nul',()=>{
  assert.equal(analyse([1,-1],[1,1]).type,'passe-tout');
  assert.equal(analyse([0,1],[1]).type,'dérivateur');
  assert.equal(analyse([1],[0,1]).type,'intégrateur');
  assert.equal(analyse([0],[1,1]).type,'nul');
});
test('Trois ruptures distinctes, pôle triple et déroulement de phase',()=>{
  const r=analyse([1],[1,1.11,.111,.001]);
  assert.deepEqual(r.breaks.map(v=>Math.round(v.hz*tau)),[1,10,100]);
  assert.deepEqual(r.breaks.map(v=>v.slope),[-20,-40,-60]);
  near(analyse([1],[1,3,3,1]).cuts[0],Math.sqrt(2**(1/3)-1)/tau);
  assert.deepEqual(unwrapPhase([-175,179,161,null,173]),[-175,-181,-199,null,173]);
});
test('Réduction des facteurs communs et stabilité',()=>{
  const reduced=analyse([1,1],[1,3,2]);
  assert.equal(reduced.zeros.length,0);near(reduced.poles[0].re,-.5);
  near(analyse([1],[1,2,1]).q,.5);
  assert.deepEqual(analyse([1],[1,-1]).cuts,[]);
});
test('Ordre quatre · deux paires complexes et asymptote à −80 dB/décade',()=>{
  const r=analyse([1],[1,1.5,2.5,1.5,1]);
  assert.equal(r.poles.length,4);assert(r.poles.every(z=>z.re<0));
  assert.equal(r.breaks.at(-1).slope,-80);near(r.asym(10/tau),-80);
});
