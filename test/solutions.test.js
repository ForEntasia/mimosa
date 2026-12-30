import test from 'node:test';
import assert from 'node:assert/strict';
import {activityLog,solutionCurve,solutionMeasurements} from '../dist/workbench.js';

const strong={model:'strong',ca:.1,va:10,cb:.1,pkw:14,temp:25,marker:10};
const redox={model:'redox',standard:.77,n:1,temp:25,marker:0,min:-3,max:3};
const close=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<tol,a+' ≠ '+b);
test('HCl with NaOH includes exact equivalence and stable excess-base pH',()=>{
  const r=solutionCurve(strong);
  assert.deepEqual(r.equivalents,[10]);
  close(r.at[0],7);
  close(r.rows.find(row=>row[0]===10)[1],7);
  close(solutionCurve({...strong,marker:20}).at[0],14+Math.log10(1/30));
  close(solutionCurve({...strong,cb:.2,marker:5,pkw:13}).at[0],6.5);
  close(solutionCurve({...strong,ca:1e-10,marker:0}).at[0],6.99978285,1e-7);
});
test('distribution exports percentages and weak acid retains its charge balance',()=>{
  const r=solutionCurve({model:'distribution',pka:[4.76],temp:25,marker:4.76,min:0,max:14});
  assert.deepEqual(r.at,[50,50]);
  for(const [,a,b] of r.rows) close(a+b,100);
  const weak=solutionCurve({...strong,model:'weak',pka:[4.76]});
  assert.ok(weak.at[0]>8&&weak.at[0]<10);
});
test('reduction potential uses log10 Q and absolute temperature',()=>{
  close(solutionCurve(redox).at[0],.77);
  close(solutionCurve({...redox,marker:1}).at[0],.77-.05916,1e-5);
  close(solutionCurve({...redox,marker:2,n:2}).at[0],.77-.05916,1e-5);
});
test('invalid inputs never yield points',()=>{
  for(const k of ['ca','va','cb','pkw','temp','marker']) assert.throws(()=>solutionCurve({...strong,[k]:undefined}));
  for(const opts of [{va:-1},{marker:-1},{cb:0},{temp:-273.15}]) assert.throws(()=>solutionCurve({...strong,...opts}));
  for(const opts of [{min:3},{n:0},{n:1.5},{standard:NaN}]) assert.throws(()=>solutionCurve({...redox,...opts}));
});
test('measurements accept a single point and reject invalid units or missing ordinates',()=>{
  assert.deepEqual(solutionMeasurements('10;6,97','strong'),[[10,6.97]]);
  assert.throws(()=>solutionMeasurements('-1;7','weak'));
  assert.throws(()=>solutionMeasurements('2;101','distribution'));
  assert.throws(()=>solutionMeasurements('1;','redox'));
});
test('a quotient is strictly positive even though log Q can be zero or negative',()=>{
  for(const q of [-1,0,Infinity,NaN]) assert.throws(()=>activityLog(q));
  close(activityLog(.1),-1);
  close(activityLog(1),0);
});
