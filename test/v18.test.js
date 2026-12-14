import test from 'node:test';
import assert from 'node:assert/strict';
import {chromatogram,parseLanePlate,plateRows,validateLanePlate} from '../dist/chromatography.js';
import {blank,item,merge,validateDoc} from '../dist/model.js';
import {dataPairs,gelCalibration,vanTHoffFit} from '../dist/workbench.js';

const close=(actual,expected,tol=1e-8)=>assert.ok(Math.abs(actual-expected)<tol,`${actual} ≠ ${expected}`);

test('a blank-corrected triangular chromatographic peak has its analytic height, area and width',()=>{
  const data=dataPairs('temps;signal\n0;2\n1;3\n2;8\n3;5\n4;6');
  const r=chromatogram(data,{minimum:1,deadTime:1});
  assert.equal(r.peaks.length,1);
  assert.deepEqual(r.baseline,[[0,2],[4,6]]);
  const [p]=r.peaks;
  close(p.time,2);close(p.height,4);close(p.area,4);close(p.width,1);close(p.k,1);close(p.plates,22.16);
  assert.equal(p.resolution,null);
  assert.equal(chromatogram(data,{minimum:4.01}).peaks.length,0);
});

test('paired peaks are separated at their valley and report resolution and selectivity',()=>{
  const r=chromatogram([[0,0],[1,0],[2,4],[3,0],[4,0],[5,4],[6,0],[7,0]],
    {minimum:1,deadTime:1,baseline:'zero'});
  const [a,b]=r.peaks;
  close(a.area,4);close(b.area,4);close(b.resolution,1.77);close(b.selectivity,4);
  assert.equal(a.to,b.from);
  const clipped=chromatogram([[0,-2],[1,0],[2,2],[3,1],[4,-1]],{minimum:.5,baseline:'zero'}).peaks[0];
  close(clipped.area,2.75);
  const unresolved=chromatogram([[0,0],[1,0],[2,10],[3,8],[4,10],[5,0],[6,0]],{minimum:1,baseline:'zero'});
  assert.equal(unresolved.peaks[0].width,null);
  assert.equal(unresolved.peaks[1].resolution,null);
});

test('chromatography rejects duplicated times and reports a flat summit only once',()=>{
  const points=[[0,0],[1,0],[2,4],[3,4],[4,0],[5,0]];
  assert.equal(chromatogram(points,{minimum:1,baseline:'zero'}).peaks.length,1);
  assert.throws(()=>chromatogram([[0,0],[0,1],[1,7],[2,2],[3,0]],{minimum:1}),/strictement croissants/);
  assert.throws(()=>chromatogram(points,{minimum:'',baseline:'zero'}),/Hauteur minimale/);
});

const plateInput={width:'75',height:'100',start:'84',end:'14',lanes:'Référence\nMélange',
  marks:'1;0,58;5;4;0,8;#8045a1\n2;0,25;5;6;0,7;#306788'};

test('TLC reports Rf and distance from deposit and saves and duplicates its full data',()=>{
  const plate=parseLanePlate(plateInput,'tlc');
  const rows=plateRows(plate);
  close(rows[0].ratio,.58);close(rows[0].distance,40.6);close(rows[0].y,43.4);
  assert.equal(rows[1].name,'Mélange');
  const d=blank();
  d.items.push(item('shape',0,0,{x2:75,y2:100,style:'laneplate',plate}));
  const loaded=validateDoc(JSON.parse(JSON.stringify(d)));
  assert.deepEqual(loaded.items[0].plate,plate);
  const copy=blank();merge(copy,loaded,200,100);
  assert.deepEqual(copy.items[0].plate,plate);
  assert.notEqual(copy.items[0].id,loaded.items[0].id);
  assert.throws(()=>validateLanePlate({...plate,end:85}),/sens de migration/);
  assert.throws(()=>parseLanePlate({...plateInput,marks:'3;0,4;5;4;0,8;#8045a1'},'tlc'),/Piste/);
});

test('gel calibration recovers an exponential ladder and refuses extrapolation',()=>{
  const gel=parseLanePlate({width:75,height:100,start:12,end:86,unit:'pb',lanes:'Marqueur\nÉchantillon',
    marks:'1;0,2;15;2;0,8;#334477;1000\n1;0,4;15;2;0,8;#334477;100\n1;0,6;15;2;0,8;#334477;10\n2;0,5;12;2;0,9;#222222\n2;0,8;12;2;0,9;#222222'},'gel');
  const response=gelCalibration(gel,1);
  close(response.r2,1);close(response.slope,-5);
  close(response.estimates[0].estimate,Math.sqrt(100*10));
  assert.equal(response.estimates[1].estimate,null);
  assert.throws(()=>gelCalibration(gel,2),/trois marqueurs/);
});

test('Van ’t Hoff fit recovers enthalpy, entropy and the target equilibrium constant',()=>{
  const H=30000,S=95,R=8.31446261815324;
  const lnK=t=>S/R-H/(R*t);
  const points=[280,300,330,350].map(t=>[t,Math.exp(lnK(t))]);
  const fit=vanTHoffFit(points,320);
  close(fit.enthalpy,30);close(fit.entropy,95);
  close(fit.lnK,lnK(320));close(fit.equilibrium,Math.exp(lnK(320)));
  close(fit.freeEnergy,(H-320*S)/1000);
  assert.equal(fit.extrapolated,false);
  assert.equal(vanTHoffFit(points,360).extrapolated,true);
  assert.throws(()=>vanTHoffFit([[280,1],[300,0],[330,2]]),/positives/);
});
