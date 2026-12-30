import test from 'node:test';
import assert from 'node:assert/strict';
import {amplifier} from '../dist/analog.js';
const params={input:1,low:-15,high:15,r:10,f:20,previous:'high'};
test('ALI linéaire et limites de sortie',()=>{
  assert.equal(amplifier('inverse',params).out,-2);
  assert.equal(amplifier('inverse',{...params,input:10}).out,-15);
  assert.equal(amplifier('follower',params).out,1);
  assert.equal(amplifier('compare',params).out,15);
  assert.throws(()=>amplifier('schmitt',{...params,low:NaN}),/rails/);
});
test('Deux seuils et mémoire de Schmitt',()=>{
  assert.deepEqual(amplifier('schmitt',params).thresholds,[-5,5]);
  assert.equal(amplifier('schmitt',params).out,15);
  assert.equal(amplifier('schmitt',{...params,previous:'low'}).out,-15);
  assert.equal(amplifier('schmitt',{...params,input:6}).out,-15);
});
