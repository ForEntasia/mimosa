import test from 'node:test';
import assert from 'node:assert/strict';
import {rfValue,calibrateArea,windowMeasurement} from '../dist/chromatography.js';

test('Rf is invariant under scaling, translation and axis reversal',()=>{
  assert.equal(rfValue(0,60,24),.4);
  assert.equal(rfValue(150,30,102),.4);
  assert.throws(()=>rfValue(3,3,3),/indéfini/);
  assert.throws(()=>rfValue('',60,24),/dépôt/i);
});
test('calibration flags extrapolation and rejects degenerate standards',()=>{
  const refs=[[0,1],[1,3],[2,5]];
  assert.equal(calibrateArea(refs,4).value,1.5);
  assert.equal(calibrateArea(refs,5).outside,false);
  assert.equal(calibrateArea(refs,6).outside,true);
  for(const rows of [[],[[1,2],[1,3]],[[1,2],[2,2]]]) assert.throws(()=>calibrateArea(rows,2));
});
test('overlapping peaks, clipped bounds and reversible background',()=>{
  const points=[[0,1],[1,5],[2,4],[3,5],[4,1]],copy=structuredClone(points);
  const a=windowMeasurement(points,0,4,'linear');
  assert.equal(a.area,11);
  assert.equal(a.unresolved,true);
  assert.equal(windowMeasurement(points,0,4,'zero').area,15);
  assert.equal(windowMeasurement(points,.5,1.5,'linear').area,3.375);
  assert.deepEqual(points,copy);
});
