import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateStudy,lensImage,normalizeStudy,opticalStudies,opticalStudyCsv,projectLensConstruction,resolveOpticalStudy,snellRefraction,studyDefaults,traceOpticalRay} from '../dist/optics.js';
import {cleanOpticProvenance,cleanOpticVector,opticSources} from '../dist/opticassets.js';
import {instantiateMount,mountPort,mountOrientation,moveMountNode,updateOpticalProperty,validateMount} from '../dist/mounts.js';
import {opticsExamples,physicsSectionFor} from '../dist/mountlibrary.js';

const run=(key,params={})=>evaluateStudy({key,params:{...studyDefaults(key),...params}});
const numerical=(result,label)=>Number(result.rows.find(row=>row[0].includes(label))[1].split(' ')[0].replace(',','.'));
const near=(actual,expected,tol=1e-5)=>assert.ok(Math.abs(actual-expected)<tol,actual+' ≠ '+expected);
const node=(id,key,x,y,optics)=>({id,key,x,y,turn:0,label:'',optics});

test('thin lens recovers unit inverted magnification, virtual divergence and focal-plane infinity',()=>{
  assert.deepEqual(lensImage(100,-200),{q:200,m:-1,nature:'Image réelle'});
  assert.equal(lensImage(-100,-200).nature,'Image virtuelle');
  assert.equal(lensImage(100,-100).q,Infinity);
  assert.ok(run('lens',{f:-100}).lines.some(line=>line.dashed&&line.label==='Prolongements'));
});

test('Snell and total internal reflection match reference angles',()=>{
  near(snellRefraction(1,1.5,30),19.471220634,1e-7);
  assert.equal(snellRefraction(1.5,1,50),null);
  assert.ok(!run('snell',{n1:1.5,n2:1,theta:50}).lines.some(l=>l.label==='Réfracté'));
  near(numerical(run('slabRay',{theta:0}),'Déplacement'),0);
});

test('delay translates the train, envelope and phase together',()=>{
  const result=run('train',{duration:40,period:5,delay:0,phase:180});
  const sum=result.lines.find(l=>l.label==='Somme').points;
  assert.ok(sum.every(([,value])=>Math.abs(value)<1e-12));
  near(numerical(run('train',{duration:40,delay:16}),'Recouvrement'),24);
  near(numerical(run('train',{duration:40,delay:52,envelope:'rectangulaire'}),'Recouvrement'),0);
});

test('coherence models start at unity and predict the expected zeros',()=>{
  for(const name of ['gaussien','lorentzien','rectangulaire','doublet']) near(numerical(run('coherence',{profile:name,delta:0}),'Contraste'),1);
  near(numerical(run('coherence',{profile:'rectangulaire',width:10,delta:29.9792458}),'Contraste'),0);
  near(numerical(run('coherence',{profile:'doublet',width:10,delta:14.9896229}),'Contraste'),0);
  assert.match(run('coherence').note,/largeur à mi-hauteur/);
});

test('Young exact and paraxial results have matching signs and 1.2 mm fringe spacing',()=>{
  const result=run('young',{lambda:600,a:0.5,D:1,x:1.2});
  near(numerical(result,'Interfrange'),1.2);
  near(numerical(result,'Différence de marche'),-.0006,1e-8);
  assert.equal(run('youngSymbolic').rows.at(-2)[1],'−a·x/D');
});

test('optical paths combine symbolic terms and count traversals',()=>{
  const symbolic=run('path',{one:'n*D;1*e',two:'D*n;m*e'});
  assert.equal(symbolic.rows[2][1],'−1·e + e·m');
  near(numerical(run('slab',{e:1,n:1.5,n0:1,passes:1}),'Différence de marche'),0.5);
  near(numerical(run('michelson',{e:1,theta:0}),'Différence de marche'),2);
});

test('Fraunhofer central width and numeric aperture integrals match baseline',()=>{
  const result=run('slit',{lambda:500,a:100,D:1});
  near(numerical(result,'Largeur centrale'),10);
  near(result.lines[0].points.find(([x])=>Math.abs(x)<1e-8)[1],1);
  assert.ok(run('near').lines[0].points.every(([,I])=>I>=0&&I<=1));
});

test('Malus and Fresnel phasors recover their reference limits',()=>{
  near(numerical(run('malus',{I:1,theta:60}),'Éclairement'),.25);
  near(numerical(run('fresnel',{phasors:'1:0;1:180'}),'Amplitude'),0);
  assert.equal(run('fresnel').rows[1][1],'indéfinie');
  const polarization=run('jones').lines[0].points;
  assert.ok(polarization.every(([x,y])=>Math.abs(Math.hypot(x,y)-Math.SQRT1_2)<1e-12));
});

test('lens construction updates after changes to scene geometry, and ray ports follow rotations',()=>{
  const lens=node('lens','converge',300,200,{focal:100}),object=node('ab','rayObject',100,200,{height:24});
  near(projectLensConstruction(lens,object).q,200);
  const study={key:'lens',params:studyDefaults('lens'),refs:['lens','ab']};
  const data={domain:'physics',subject:'optics',nodes:[lens,object],links:[]};
  const moved=moveMountNode(data,'ab',{x:150}).nodes;
  near(numerical(evaluateStudy(resolveOpticalStudy(study,moved)),'Position'),300);
  const symbolic={...lens,...updateOpticalProperty(lens,'focal','f′')};
  assert.equal(validateMount({...data,nodes:[symbolic,object]}).nodes[0].optics.focal,'f′');
  const rotated={...lens,...mountOrientation(90)};
  assert.deepEqual([mountPort(rotated,6).x,mountPort(rotated,6).y],[300,300]);
  near(mountPort(symbolic,6).x,348);
});

test('ray tracing with a plane dioptre follows refraction to the detector',()=>{
  const nodes=[node('surface','planeInterface',0,0,{n1:1,n2:1.5}),node('screen','screen',100,20)];
  const result=traceOpticalRay({start:[-40,-40/Math.sqrt(3)],end:[0,0],nodes});
  assert.equal(result.segments[0].component,'surface');
  assert.equal(result.segments[1].component,'screen');
  near(result.segments[1].index,1.5);
  const ray=result.segments[1],t=Math.atan2(ray.to[1]-ray.from[1],ray.to[0]-ray.from[0])*180/Math.PI;
  near(t,19.471220634,1e-7);
});

test('all optical studies and editable templates instantiate, evaluate and retain their parameters',()=>{
  for(const key of Object.keys(opticalStudies)) {
    const result=run(key);
    assert.ok(result.rows.length,key);
    assert.ok(result.lines?.every(line=>line.points.every(p=>p.every(Number.isFinite)))??true,key);
    assert.ok(opticalStudyCsv(result).includes('\n'),key);
  }
  for(const template of opticsExamples()) {
    let count=0;
    const mount=instantiateMount(template,()=>String(++count));
    const graph=mount.nodes.find(n=>n.study);
    assert.equal(physicsSectionFor(template),'optics',template.name);
    assert.ok(evaluateStudy(resolveOpticalStudy(graph.study,mount.nodes)).rows.length);
  }
});

test('vector resources have provenance and enforce limits on stored geometry and imported license',()=>{
  assert.equal(opticSources.converge.license,'Apache-2.0');
  assert.match(opticSources.beam.page,/BeamSplitter\.svg$/);
  assert.throws(()=>cleanOpticVector([[[0,0],[Infinity,0]]]),/tracé/);
  assert.throws(()=>cleanOpticProvenance({title:'T',author:'A',license:'inconnue'}),/licence/);
  assert.throws(()=>normalizeStudy({key:'slit',params:{a:'texte'}}),/Valeur/);
});

test('spherical mirrors use the local normal and only intersect the intended cap',()=>{
  const concave=node('mirror','concave',0,0,{radius:100,diameter:40});
  const ray=traceOpticalRay({start:[-40,4],end:[0,4],nodes:[concave]});
  assert.equal(ray.segments[0].event,'Réflexion');
  const next=ray.segments[1],t=next.from[1]/(next.from[1]-next.to[1]);
  near(next.from[0]+t*(next.to[0]-next.from[0]),-50,.05);
  const convex={...concave,key:'convexMirror'};
  const reflected=traceOpticalRay({start:[-40,4],end:[0,4],nodes:[convex]});
  assert.ok(reflected.segments[1].to[1]>4);
  const missed=traceOpticalRay({start:[-40,22],end:[0,22],nodes:[concave]});
  assert.equal(missed.segments[0].component,null);
});

test('spherical refraction uses a signed radius and preserves the incident medium on total reflection',()=>{
  const interfaceNode=node('surface','sphereInterface',0,0,{n1:1,n2:1.5,radius:100,diameter:80});
  const ray=traceOpticalRay({start:[-60,18],end:[20,18],nodes:[interfaceNode]});
  assert.equal(ray.segments[0].event,'Réfraction');
  near(ray.segments[1].index,1.5);
  assert.ok(ray.segments[1].to[1]<18);
  const inverted={...interfaceNode,optics:{...interfaceNode.optics,radius:-100}};
  const reversed=traceOpticalRay({start:[-60,18],end:[20,18],nodes:[inverted]});
  assert.ok(reversed.segments[1].to[1]>18);
  const tir=traceOpticalRay({start:[-20,-25],end:[0,0],nodes:[{...interfaceNode,optics:{n1:1.5,n2:1,radius:100}}]});
  assert.equal(tir.segments[0].event,'Réflexion totale');
  near(tir.segments[1].index,1.5);
});

test('parallel beam widths are measured normal to propagation',async()=>{
  const {parallelOpticalBeam}=await import('../dist/optics.js');
  const rays=parallelOpticalBeam({x:1,y:2},{x:31,y:42},5,24);
  near(Math.hypot(rays[0][0].x-rays[4][0].x,rays[0][0].y-rays[4][0].y),24);
  assert.deepEqual(rays[2],[{x:1,y:2},{x:31,y:42}]);
  for(const [a,b] of rays) {near(b.x-a.x,30);near(b.y-a.y,40);}
  assert.throws(()=>parallelOpticalBeam({x:0,y:0},{x:1,y:1},16,12));
});
