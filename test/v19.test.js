import test from 'node:test';
import assert from 'node:assert/strict';
import {blank,atom,bond,item,graph,validateDoc} from '../dist/model.js';
import {fromSmiles} from '../dist/formats.js';
import {fuseAtoms,overlapPairs,reflectDrawing} from '../dist/editing.js';
import {matchGraph,substructureSelection} from '../dist/catalog.js';
import {splitReactionDrawing,reactionFromDrawing} from '../dist/reactions.js';
import {labResult,ionicStrength,uncertaintyBudget} from '../dist/lab.js';

const close=(actual,expected,tol=1e-8)=>assert.ok(Math.abs(actual-expected)<tol,`${actual} ≠ ${expected}`);

test('fusing carbon nodes preserves compatible bonds and remaps attached annotations',()=>{
  const d=fromSmiles('CC.CC'),[a,b,c,e]=d.atoms;
  const before=structuredClone(d);
  const marker=item('arrow',c.x,c.y,{x2:e.x,y2:e.y,style:'curved',
    startRef:{kind:'atom',id:c.id},endRef:{kind:'bond',id:d.bonds[1].id}});
  d.items.push(marker);
  const fused=fuseAtoms(d,[[a.id,c.id]]);
  assert.equal(fused.atoms.length,3);
  assert.equal(fused.bonds.length,2);
  assert.equal(graph(fused).adj.get(a.id).length,2);
  assert.equal(fused.items[0].startRef.id,a.id);
  assert.equal(fused.items[0].endRef.id,d.bonds[1].id);
  assert.deepEqual(d.atoms,before.atoms);
  assert.deepEqual(d.items[0],marker);
  assert.ok(validateDoc(fused));
});

test('overlapping bonds retain the first bond and anchors to its duplicate are redirected',()=>{
  const d=fromSmiles('CC.CC'),[a,b,c,e]=d.atoms;
  Object.assign(c,{x:a.x+1,y:a.y});Object.assign(e,{x:b.x+1,y:b.y});
  const first=d.bonds[0],second=d.bonds[1];
  d.items.push(item('arrow',a.x,a.y,{x2:b.x,y2:b.y,style:'curved',
    startRef:{kind:'bond',id:second.id},endRef:{kind:'atom',id:e.id}}));
  const pairs=overlapPairs(d,a.id,c.id,3);
  assert.deepEqual(pairs,[[a.id,c.id],[b.id,e.id]]);
  const fused=fuseAtoms(d,pairs);
  assert.deepEqual(fused.bonds.map(link=>link.id),[first.id]);
  assert.equal(fused.items[0].startRef.id,first.id);
  assert.equal(fused.items[0].endRef.id,b.id);
  const double=fromSmiles('C=O.C=O');
  const [x,y,z,t]=double.atoms;
  const combined=fuseAtoms(double,[[x.id,z.id],[y.id,t.id]]);
  assert.equal(combined.bonds.length,1);assert.equal(combined.bonds[0].order,2);
  Object.assign(e,{x:c.x,y:c.y});
  assert.throws(()=>overlapPairs(d,a.id,c.id,3),/ambiguë/);
});

test('fusion rejects invalid valence, different atoms and structures with stereochemistry before mutation',()=>{
  const d=fromSmiles('CC(C)C.CC(C)C');
  const g=graph(d),centers=d.atoms.filter(a=>g.adj.get(a.id).length===3);
  const before=JSON.stringify(d);
  assert.throws(()=>fuseAtoms(d,[[centers[0].id,centers[1].id]]),/valence/);
  assert.equal(JSON.stringify(d),before);
  const different=fromSmiles('C.O');
  assert.throws(()=>fuseAtoms(different,[different.atoms.map(a=>a.id)]),/incompatibles/);
  const stereo=fromSmiles('C[C@@H](O)Cl.C');
  assert.throws(()=>fuseAtoms(stereo,[[stereo.atoms[0].id,stereo.atoms.at(-1).id]]),/stéréochimie/);
});

test('a reflection about an oblique axis mirrors the drawing and reverses directional stereo glyphs',()=>{
  const d=blank(),a=atom(1,1),b=atom(3,3),c=atom(4,2,'O',{pairAngles:[0,null]});
  d.atoms=[a,b,c];
  d.bonds=[bond(a,b),bond(b,c,1,'up')];
  d.items=[item('arrow',4,2,{style:'curved',x2:5,y2:5,curve:.55,startRef:{kind:'atom',id:c.id,dx:1,dy:0}})];
  reflectDrawing(d,a,b);
  close(a.x,1);close(b.y,3);close(c.x,2);close(c.y,4);close(c.pairAngles[0],Math.PI/2);
  assert.equal(d.bonds[1].stereo,'down');
  close(d.items[0].curve,-.55);
  close(d.items[0].startRef.dx,0);close(d.items[0].startRef.dy,1);
});

test('substructure selection finds all connected motif occurrences without unrelated neighbors',()=>{
  const d=fromSmiles('CC(=O)OC.CC(=O)N.CCO');
  const q=fromSmiles('C=O');
  assert.equal(matchGraph(q,d),true);
  const ids=substructureSelection(q,d);
  assert.equal(ids.size,6);
  assert.equal(d.bonds.filter(b=>ids.has(b.id)).length,2);
  assert.ok(d.bonds.filter(b=>ids.has(b.id)).every(b=>b.order===2));
  assert.throws(()=>substructureSelection(fromSmiles('C.O'),d),/connexe/);
});

test('reaction drawing selection follows a reverse arrow independently of valence validation',()=>{
  const a=atom(-100,0,'O'),b=atom(100,0,'N');
  const d={...blank(),atoms:[a,b],items:[item('arrow',-25,0,{style:'reverse',x2:25,y2:0})]};
  const result=splitReactionDrawing(d);
  assert.equal(result.sides[0][0].document.atoms[0].id,b.id);
  assert.equal(result.sides[1][0].document.atoms[0].id,a.id);
  d.atoms[0].h=9;
  assert.equal(splitReactionDrawing(d).sides[1].length,1);
  assert.throws(()=>reactionFromDrawing(d),/valences/);
});

test('acid and base pH include water, with weak and amphiprotic results satisfying the charge balance',()=>{
  const calc=(key,values)=>labResult(key,{pkw:14,...values})[1];
  close(calc('strongAcid',{concentration:1e-10}),6.999782852768096);
  close(calc('strongBase',{concentration:.01}),12,1e-7);
  const pka=4.75,c=.1,ph=calc('weakAcid',{concentration:c,pka}),h=10**-ph,ka=10**-pka;
  close(h-1e-14/h,c*ka/(ka+h),1e-12);
  close(calc('weakBase',{concentration:c,pkb:pka}),14-ph);
  const p=calc('amphiprotic',{concentration:.2,pka:3,pka2:7}),a=10**-p,k1=1e-3,k2=1e-7;
  close(a-1e-14/a+.2*(a*a-k1*k2)/(a*a+k1*a+k1*k2),0,1e-12);
  assert.throws(()=>calc('amphiprotic',{concentration:.2,pka:7,pka2:3}),/second pKa/);
});

test('solution units round-trip, and ionic strength uses charge squared',()=>{
  const m=labResult('toMolarity',{molality:2,density:1.04,mass:60})[1];
  close(labResult('toMolality',{concentration:m,density:1.04,mass:60})[1],2);
  close(labResult('ppm',{portion:.001,total:1000})[1],1);
  close(labResult('ppb',{portion:.001,total:1000})[1],1000);
  assert.throws(()=>labResult('toMolality',{concentration:2,density:.9,mass:900}),/solvant/);
  const r=ionicStrength([[2,.1],[-1,.2]]);
  close(r.strength,.3);close(r.imbalance,0);
  assert.throws(()=>ionicStrength([[0,.1]]),/non nulle/);
});

test('photo calibration projects perpendicular offsets from a tilted migration axis',async()=>{
  const {migrationFromPhoto}=await import('../dist/chromatography.js');
  const origin={x:20,y:60},front={x:80,y:140};
  const r=migrationFromPhoto(origin,front,[{x:42,y:106},{x:92,y:156},{x:20,y:60}],50);
  // First point is 50 px on the axis and 10 px off it.
  close(r[0].pixels,50);close(r[0].ratio,.5);close(r[0].millimeters,25);
  assert.equal(r[0].inRange,true);assert.equal(r[1].inRange,false);
  close(r[2].ratio,0);
  assert.throws(()=>migrationFromPhoto(origin,{x:20,y:61},[]),/éloignés/);
});

test('the uncertainty budget combines independent Type A and rectangular Type B contributions',()=>{
  const r=uncertaintyBudget([10,12,14],[.3,.4],2);
  close(r.mean,12);close(r.standardDeviation,2);close(r.typeA,2/Math.sqrt(3));
  close(r.typeB,.5/Math.sqrt(3));close(r.combined,Math.sqrt(4.25/3));close(r.expanded,2*Math.sqrt(4.25/3));
  assert.equal(uncertaintyBudget([1,1],[]).expanded,0);
  assert.throws(()=>uncertaintyBudget([1],[]),/mesures/);
  assert.throws(()=>uncertaintyBudget([1,2],[-1]),/valides/);
});
