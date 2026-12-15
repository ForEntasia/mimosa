import test from 'node:test';
import assert from 'node:assert/strict';
import {blankMount,validateMount,mountLocal,mountCallouts} from '../dist/mounts.js';
import {interiors,contentsBands} from '../dist/contents.js';

const contents={level:50,upper:30,deposit:10,colors:['#654321','#3099ee','#ff9900'],gravity:true};
const node={id:'a',key:'chemErlen',label:'Verre',x:0,y:0,turn:0,angle:30,contents};
const check=n=>validateMount({...blankMount('chemistry'),nodes:[n]}).nodes[0];
test('v71 · une coupe horizontale par phase dans le repère de la feuille',()=>{
  const xy=(x,y)=>mountLocal(node,x,y);
  const bands=contentsBands(interiors.Erlen,xy,contents);
  assert.equal(bands.length,3);
  const heights=interiors.Erlen.map(p=>xy(...p)[1]);
  const surface=(Math.min(...heights)+Math.max(...heights))/2;
  assert.equal(bands[2].points.filter(p=>Math.abs(p[1]-surface)<1e-8).length,2);
  assert.ok(bands.every(b=>b.points.every(p=>p[1]>=surface-1e-8)));
  assert.deepEqual(contentsBands(interiors.Erlen,xy,{...contents,level:0}),[]);
  assert.deepEqual(contentsBands(interiors.Erlen,xy,{...contents,level:100,upper:0,deposit:0})[0].points,interiors.Erlen.map(p=>xy(...p)));
});
test('v71 · persistance, limites et annotations indépendantes',()=>{
  const callouts=['Verre','10 mmol'].map((text,i)=>({text,x:0,y:i*10,side:'right',offset:i*30}));
  const saved=check({...node,callouts});
  assert.deepEqual(saved.contents,contents);
  assert.equal(mountCallouts({nodes:[saved]})[1].box.top,10*Math.cos(Math.PI/6)+6);
  assert.equal(check({...node,contents:undefined}).contents,undefined);
  for(const patch of [{level:101},{upper:95},{deposit:-1},{colors:['red']},{gravity:1}])
    assert.throws(()=>check({...node,contents:{...contents,...patch}}));
  assert.throws(()=>check({...node,key:'chemBenchStand'}));
});
