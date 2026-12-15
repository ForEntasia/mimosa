import test from 'node:test';
import assert from 'node:assert/strict';
import {stepResponse,seriesLoop,stepText,stepSvg} from '../dist/transient.js';
const near=(x,y,tol=1e-9)=>assert.ok(Math.abs(x-y)<=tol*Math.max(1,Math.abs(y)),x+' ≠ '+y);
const base={R:10,L:.01,C:.0001,E:5,u0:1,i0:.2,output:'uC'};
test('78.8 · trois régimes, conditions initiales et limite',()=>{
  for(const [R,mode] of [[10,'under'],[20,'critical'],[40,'over']]){
    const r=stepResponse({...base,R});
    assert.equal(r.mode,mode);assert.equal(r.order,2);
    near(r.omega,1000);near(r.zeta,R/20);near(r.Q,10/R);
    near(r.at(0),1);near(r.slope,2000);near(r.at(1),5);
    near((r.at(1e-8)-r.at(0))/1e-8,2000,2e-5);
  }
});
import {instantiateMount} from '../dist/mounts.js';
import {explainedMountTemplates} from '../dist/mountlibrary.js';
function example(name){
  let i=0;
  return instantiateMount(explainedMountTemplates('physics').find(t=>t.name===name),()=>String(++i));
}
test('78.8 · solution critique indépendante et continuité au voisinage du seuil',()=>{
  const t=.001;
  for(const R of [20,20-1e-8,20+1e-8]){
    const r=stepResponse({...base,R,u0:0,i0:0});
    near(r.at(t),5*(1-2/Math.E));
    near(r.at(.002),5*(1-3*Math.exp(-2)));
    assert.doesNotMatch(stepText(r),/NaN|undefined|Infinity/);
  }
});
test('78.8 · tensions et courant satisfont la maille à chaque instant',()=>{
  for(const R of [10,20,40]){
    const [uC,i,uR,uL]=['uC','i','uR','uL'].map(output=>stepResponse({...base,R,output}));
    near(i.at(0),.2);near(uL.at(0),4-.2*R);
    for(const t of [0,.0001,.001,.005,.01,.05]){
      near(uC.at(t)+uR.at(t)+uL.at(t),base.E);
      near(uR.at(t),R*i.at(t));
      if(t>0) near((uC.at(t+1e-8)-uC.at(t-1e-8))*base.C/2e-8,i.at(t),1e-7);
    }
    near(i.at(1),0);near(uL.at(1),0);
  }
});
test('78.8 · premier ordre RC et RL avec énergie initiale',()=>{
  const rc=stepResponse({R:1000,C:1e-6,E:0,u0:4});
  near(rc.tau,.001);near(rc.at(.001),4/Math.E);near(rc.limit,0);
  const rl=stepResponse({R:10,L:.01,E:2,i0:-.1});
  near(rl.tau,.001);near(rl.at(.001),.2-.3/Math.E);near(rl.limit,.2);
  assert.match(stepText(rl),/L\/R/);
  near(stepResponse({R:1000,C:1e-6,E:0,u0:4,output:'i'}).at(0),-.004);
  near(stepResponse({R:10,L:.01,E:2,i0:-.1,output:'uL'}).at(0),3);
});
test('78.8 · régime oscillant, pic et racines réelles stables',()=>{
  const r=stepResponse({...base,u0:0,i0:0});
  near(r.beta,Math.sqrt(750000));
  near(r.at(Math.PI/r.beta),5*(1+Math.exp(-Math.PI/Math.sqrt(3))));
  const damped=stepResponse({...base,R:1e10});
  near(damped.roots[0]*damped.roots[1],1e6);
  near(damped.at(1e8),5);
});
test('78.8 · topologie série, fermeture virtuelle et somme des résistances',()=>{
  const d=example('Échelon appliqué au RLC série'),before=structuredClone(d);
  assert.equal(seriesLoop(d).switches,1);assert.deepEqual(d,before);
  d.links.pop();assert.throws(()=>seriesLoop(d),/boucle/);
  const rl=example('Échelon appliqué à une bobine réelle');
  for(const n of rl.nodes) if(n.key==='resistor') n.value='1 kΩ';
  assert.equal(seriesLoop(rl).R,2000);assert.equal(seriesLoop(rl).C,0);
  assert.equal(seriesLoop(example('Filtre RC passe-bas, sortie sur C')).L,0);
  assert.throws(()=>seriesLoop(example('Diviseur de tension')),/boucle/);
});
test('78.8 · rejet des entrées incohérentes et temps négatif',()=>{
  for(const options of [{R:0},{C:-1},{E:NaN},{output:'x'},{L:0,i0:1},{C:0,u0:1}]){
    assert.throws(()=>stepResponse({...base,...options}));
  }
  assert.throws(()=>stepResponse(base).at(-1),/temps/);
});
test('78.8 · comparaison sur axes communs et données nulles',()=>{
  const svg=stepSvg(stepResponse({...base,E:0,u0:0,i0:0}),true);
  assert.equal(svg.match(/<polyline/g).length,3);assert.doesNotMatch(svg,/NaN|Infinity/);
  for(const label of ['Critique','Apériodique','Pseudo-périodique']) assert.ok(svg.includes(label));
});
