import test from 'node:test';
import assert from 'node:assert/strict';
import {proposeForces,forceBalance,drawBalance,isBody} from '../dist/bilan.js';
import {explainedMountTemplates} from '../dist/mountlibrary.js';
import {instantiateMount,validateMount,mountPort,moveMountNode} from '../dist/mounts.js';

const load=name=>{let n=0;return instantiateMount(explainedMountTemplates('physics').find(t=>t.name===name),()=>'n'+(++n),'physics');};
const body=(d,label='m')=>d.nodes.find(n=>isBody(n)&&(n.label===label||n.key==='pendulum'));
const law=(d,b,options,extra=[])=>forceBalance(d,b,proposeForces(d,b).map(f=>({...f,on:f.on||extra.includes(f.id)})),options).lines.slice(1);
test('M38 · plan incliné : loi, projections et réaction, dans les deux repères',()=>{
  const d=load('Bloc sur pente · poids et normale'),b=body(d);
  assert.deepEqual(law(d,b),['Vecteurs · m a = P + N','Sur x · m a_{x} = m g sin α','Sur y · 0 = −m g cos α + N','Donc N = m g cos α']);
  assert.deepEqual(law(d,b,{still:true},['friction']),['Vecteurs · 0 = P + N + f','Sur x · 0 = m g sin α − f','Sur y · 0 = −m g cos α + N','Donc N = m g cos α']);
  assert.deepEqual(law(d,b,{frame:'flat',still:true},['friction']).slice(1),['Sur x · 0 = −N sin α + f cos α','Sur y · 0 = −m g + N cos α + f sin α']);
});
test('M38 · les noms du schéma passent dans les équations',()=>{
  const d=load('Machine d’Atwood');
  assert.deepEqual(law(d,body(d,'m_{2}')),['Vecteurs · m_{2} a = P_{2} + T_{2}','Sur x · m_{2} a_{x} = 0','Sur y · m_{2} a_{y} = −m_{2} g + T_{2}']);
  const slope=load('Plan incliné avec traction');assert.match(law(slope,body(slope),{frame:'flat'})[1],/T cos α$/);
});
test('M38 · chaque force part du bon point : poids au centre, réaction au contact',()=>{
  const d=load('Bloc sur pente · poids et normale'),b=body(d);
  const bare={...d,nodes:d.nodes.filter(n=>n.key!=='mechanicalEnd'),links:d.links.filter(l=>l.rigid)};
  let k=0;const forces=proposeForces(bare,b),next=validateMount(drawBalance(bare,b,forces,()=>'z'+(++k)));
  assert.deepEqual(next.links.filter(l=>l.mechanical).map(l=>[l.mechanical.label,l.a.port,l.mechanical.follow]),[['P',2,'fixed'],['N',4,'local']]);
  const start=mountPort(b,4),end=next.nodes.at(-1),incline=d.nodes.find(n=>n.key==='incline'),n=mountPort(incline,1);
  assert.ok(Math.abs((end.x-start.x)*n.dy-(end.y-start.y)*n.dx)<1e-6&&(end.x-start.x)*n.dx>0);
  // Refaire le bilan ne double rien, et le poids suit le solide.
  assert.ok(proposeForces(next,next.nodes.find(n=>n.id===b.id)).filter(f=>f.on).every(f=>f.link));
  const again=drawBalance(next,b,proposeForces(next,b),()=>'y');assert.equal(again.links.length,next.links.length);
});
test('M38 · repère et équations restent des objets ordinaires',()=>{
  const d=load('Pendule simple · angle réglable'),b=body(d),forces=proposeForces(d,b),{axes,lines}=forceBalance(d,b,forces);
  assert.deepEqual(forces.map(f=>f.id),['weight','tension']);
  let k=0;const next=validateMount(drawBalance(d,b,forces,()=>'z'+(++k),{axes,text:lines.slice(1).join('\n')}));
  assert.deepEqual(next.links.filter(l=>l.mechanical?.style==='vector').map(l=>l.mechanical.label),['x','y']);assert.equal(next.nodes.find(n=>n.id===b.id).callouts[0].text.split('\n')[0],'Vecteurs · m a = P + T');
});
