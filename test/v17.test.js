import test from 'node:test';
import assert from 'node:assert/strict';
import {fromSmiles} from '../dist/formats.js';
import {analyze,blank,bondAppearance,graph,item,merge,validateDoc} from '../dist/model.js';
import {syncAnchors} from '../dist/anchors.js';
import {alignBond,polygonContains,selectChemical,transformPrecisely,topologicalDescriptors} from '../dist/editorplus.js';
import {huckel} from '../dist/huckel.js';
import {labResult} from '../dist/lab.js';
import {arrheniusFit,dataPairs,linearCalibration} from '../dist/workbench.js';

const close=(actual,expected,tol=1e-8)=>assert.ok(Math.abs(actual-expected)<tol,`${actual} ≠ ${expected}`);

test('Hückel gives analytic levels for ethylene, butadiene and benzene',()=>{
  const ethylene=huckel(fromSmiles('C=C'),-10,-2);
  assert.deepEqual(ethylene.levels.map(l=>l.energy),[-12,-8]);
  close(ethylene.energy,-24);close(ethylene.indices[0].value,1);close(ethylene.gap,4);
  const butadiene=huckel(fromSmiles('C=CC=C'));
  const golden=(1+Math.sqrt(5))/2;
  [-golden,-1/golden,1/golden,golden].forEach((value,i)=>close(butadiene.levels[i].energy,value));
  const doc=fromSmiles('c1ccccc1'),benzene=huckel(doc);
  close(benzene.gap,2);
  close(benzene.energy,-8);
  benzene.population.forEach(p=>close(p,1));
  benzene.indices.forEach(b=>close(b.value,2/3));
  const g=graph(doc);
  for(const {coefficients,lambda} of benzene.levels) {
    close(coefficients.reduce((sum,c)=>sum+c*c,0),1);
    for(const [i,atom] of doc.atoms.entries()) {
      const expected=g.adj.get(atom.id).reduce((sum,{other})=>sum+coefficients[doc.atoms.findIndex(a=>a.id===other)],0);
      close(lambda*coefficients[i],expected);
    }
  }
});

test('Hückel rejects cumulenes, disconnected π systems and carbonyls',()=>{
  for(const text of ['C=C=C','C=C.C=C','C=O','o1cccc1']) assert.throws(()=>huckel(fromSmiles(text)),/Choisis/,text);
  const d=fromSmiles('C=C');
  d.atoms[0].charge=1;
  assert.throws(()=>huckel(d),/neutre/);
  assert.throws(()=>huckel(fromSmiles('C=C'),0,2),/négatif/);
});

test('graphical contacts follow atoms, survive copying and leave the covalent graph intact',()=>{
  const d=fromSmiles('O.N'),[a,b]=d.atoms;
  const old=analyze(d);
  d.items.push(item('shape',a.x,a.y,{x2:b.x,y2:b.y,style:'contact',contactKind:'coordination',
    startRef:{kind:'atom',id:a.id},endRef:{kind:'atom',id:b.id}}));
  const loaded=validateDoc(JSON.parse(JSON.stringify(d)));
  assert.equal(loaded.items[0].contactKind,'coordination');
  assert.equal(analyze(loaded).formula,old.formula);
  assert.equal(analyze(loaded).cycles,old.cycles);
  assert.equal(graph(loaded).adj.get(a.id).length,0);
  loaded.atoms[0].x+=20;
  syncAnchors(loaded);
  close(loaded.items[0].x,loaded.atoms[0].x);
  const copy=blank();
  merge(copy,loaded,200,100);syncAnchors(copy);
  assert.notEqual(copy.atoms[0].id,a.id);
  assert.equal(copy.items[0].startRef.id,copy.atoms[0].id);
  close(copy.items[0].x,copy.atoms[0].x);
  copy.atoms.shift();syncAnchors(copy,true);
  assert.equal(copy.items[0].startRef,undefined);
  assert.equal(validateDoc(copy).items[0].style,'contact');
  loaded.items[0].contactKind='inconnu';
  assert.throws(()=>validateDoc(loaded),/invalide/);
});

test('per-bond graphical style validates, round-trips and does not change order',()=>{
  const d=fromSmiles('CC=O'),b=d.bonds[1];
  b.appearance=bondAppearance({width:2.2,spacing:6,wedge:7,hatches:9,opacity:.6,side:'left',stroke:'dash'});
  const loaded=validateDoc(d);
  assert.equal(loaded.bonds[1].order,2);
  assert.deepEqual(loaded.bonds[1].appearance,b.appearance);
  assert.equal(validateDoc(fromSmiles('C=C')).bonds[0].appearance,undefined);
  assert.throws(()=>bondAppearance({...b.appearance,hatches:1}),/hors limites/);
  assert.throws(()=>bondAppearance({...b.appearance,stroke:'wrong'}),/invalide/);
});

test('lasso handles a concave outline and chemical filters pick the right IDs',()=>{
  const points=[[0,0],[4,0],[4,4],[2,2],[0,4]].map(([x,y])=>({x,y}));
  assert.equal(polygonContains({x:1,y:1},points),true);
  assert.equal(polygonContains({x:2,y:3},points),false);
  assert.equal(polygonContains({x:4,y:3},points),true);
  const doc=fromSmiles('c1ccccc1.CC(=O)[O-]');
  assert.equal(selectChemical(doc,'aromatic').size,6);
  assert.deepEqual([...selectChemical(doc,'charged')],[doc.atoms.at(-1).id]);
  assert.equal(selectChemical(doc,'element','O').size,2);
  assert.equal(selectChemical(doc,'order','2').size,1);
});

test('precise transformation preserves wedges, moves anchor offsets and aligns to an axis',()=>{
  const d=fromSmiles('CC'),[a,b]=d.atoms;
  Object.assign(a,{x:0,y:0,pairAngles:[0,null]});Object.assign(b,{x:2,y:0});
  d.bonds[0].stereo='up';
  d.items.push(item('arrow',1,0,{x2:2,y2:0,style:'forward',startRef:{kind:'atom',id:a.id,dx:1,dy:0}}));
  transformPrecisely(d,{dx:10,dy:15,angle:90,factor:3,pivot:{x:0,y:0}});
  close(b.x,10);close(b.y,21);close(a.pairAngles[0],Math.PI/2);
  close(d.items[0].startRef.dx,0);close(d.items[0].startRef.dy,3);
  assert.equal(d.bonds[0].stereo,'up');
  alignBond(d,d.bonds[0]);
  close(a.y,b.y);close(b.x-a.x,6);
  assert.throws(()=>transformPrecisely(d,{factor:-1}),/invalide/);
});

test('buffer and precipitation thresholds use the supplied equilibrium constants',()=>{
  close(labResult('buffer',{pka:'4,76',acid:'0,1',base:'0,2'})[1],4.76+Math.log10(2));
  close(labResult('precipitation',{pksp:10,known:.01,knownCoeff:1,targetCoeff:2})[1],1e-4);
  assert.throws(()=>labResult('precipitation',{pksp:10,known:.01,knownCoeff:1.2,targetCoeff:2}),/entiers/);
  assert.throws(()=>labResult('buffer',{pka:4,acid:0,base:.3}),/valides/);
});

test('calibration shows residuals and extrapolation and Arrhenius recovers Ea and A',()=>{
  const points=dataPairs('concentration;signal\n0; 0,1\n1; 0,3\n2; 0,5');
  const fit=linearCalibration(points,.8);
  close(fit.slope,.2);close(fit.offset,.1);close(fit.r2,1);close(fit.inverted,3.5);
  assert.equal(fit.extrapolated,true);
  fit.residuals.forEach(([, ,r])=>close(r,0));
  const flat=linearCalibration([[0,1],[1,1],[2,1]],5);
  assert.equal(flat.r2,null);assert.equal(flat.inverted,null);
  assert.throws(()=>linearCalibration([[2,1],[2,3],[2,4]]),/distinctes/);
  const energies=[280,300,320,350].map(t=>[t,2e10*Math.exp(-58000/(8.31446261815324*t))]);
  const arrhenius=arrheniusFit(energies);
  close(arrhenius.energy,58);
  close(arrhenius.preexponential/2e10,1);
  assert.throws(()=>arrheniusFit([[0,1],[300,2],[320,3]]),/positives/);
});

test('topological counts and the Zagreb index use the hydrogen-suppressed graph',()=>{
  assert.deepEqual(topologicalDescriptors(fromSmiles('CCO')),{heavy:3,hetero:1,fractionSp3:1,zagreb:6});
  assert.deepEqual(topologicalDescriptors(fromSmiles('C=CC')),{heavy:3,hetero:0,fractionSp3:1/3,zagreb:6});
  assert.deepEqual(topologicalDescriptors(fromSmiles('O([2H])[H]')),{heavy:1,hetero:1,fractionSp3:null,zagreb:0});
});

test('solution mixing, conversions and successive dilutions preserve the expected amounts',()=>{
  close(labResult('toMassConcentration',{concentration:.5,mass:60})[1],30);
  close(labResult('toMolarConcentration',{massConcentration:30,mass:60})[1],.5);
  close(labResult('solutionMixture',{first:.9,firstMl:10,second:0,secondMl:20})[1],.3);
  close(labResult('successiveDilution',{stock:.1,taken1:10,final1:100,taken2:5,final2:50})[1],.001);
  assert.throws(()=>labResult('successiveDilution',{stock:.1,taken1:10,final1:20,taken2:40,final2:50}),/volumes/);
});
