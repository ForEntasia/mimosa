import test from 'node:test';
import assert from 'node:assert/strict';
import * as mount from '../dist/mounts.js';
import {explainedMountTemplates} from '../dist/mountlibrary.js';
const {blankMount,connectMount,detachMountNode,instantiateMount,mountPort,moveMountNode,rigidMembers,validateMount}=mount;
const node=(id,key,x=180,y=240)=>({id,key,x,y,turn:0,label:''});
const assembly=(a,b)=>({...blankMount('chemistry'),nodes:[node('a',a),node('b',b,420,120)]});
const choices=d=>mount.mountConnectionOptions(d,{id:'a'},{id:'b'});
function example(name){
  let i=0;
  const t=explainedMountTemplates('chemistry').find(t=>t.name.startsWith(name));
  return instantiateMount(t,()=>String(++i),'chemistry');
}
test('Un seul col libéré sur un reflux, sans couper les tuyaux',()=>{
  const d=example('Reflux avec ampoule');
  const ball=d.nodes.find(n=>n.key==='chemTwoNeck');
  const out=detachMountNode(d,ball.id,0);
  assert.equal(out.links.length,d.links.length-1);
  assert.deepEqual(out.links,d.links.filter(l=>![l.a,l.b].some(r=>r.id===ball.id&&r.port===0)));
  assert.equal(rigidMembers(out,ball.id).size,3);
  assert.deepEqual(out.nodes,d.nodes);
  assert.deepEqual(validateMount(JSON.parse(JSON.stringify(out))),out);
});

test('Dean–Stark déplacé et tourné, réfrigérant libéré sans rompre son circuit d’eau',()=>{
  const d=example('Dean–Stark'),get=(data,key)=>data.nodes.find(n=>n.key===key);
  const ball=get(d,'chemFilledRound'),trap=get(d,'chemDean'),cooler=get(d,'chemCondenser');
  const moved=moveMountNode(d,ball.id,{x:400,y:400,angle:30});
  assert.equal(rigidMembers(moved,ball.id).size,3);
  assert.notEqual(get(moved,'chemCondenser').x,cooler.x);
  assert.deepEqual(get(moved,'chemColdFeed'),get(d,'chemColdFeed'));
  const detached=detachMountNode(moved,trap.id,0);
  assert.deepEqual(detached.links.filter(l=>!l.rigid),d.links.filter(l=>!l.rigid));
  assert.deepEqual([...rigidMembers(detached,ball.id)],[ball.id,trap.id]);
  const again=moveMountNode(detached,ball.id,{x:580});
  assert.deepEqual(get(again,'chemCondenser'),get(moved,'chemCondenser'));
  assert.deepEqual(validateMount(JSON.parse(JSON.stringify(again))),again);
});

test('Deux cols et deux embouts donnent quatre choix sans modification avant confirmation',()=>{
  const d=assembly('chemTwoNeck','chemCondenser'),saved=structuredClone(d);
  const options=choices(d);
  assert.equal(options.length,4);
  for(const {a,b,rigid,kind} of options){
    assert(rigid&&kind==='joint');
    const next=connectMount(d,a,b,'r');
    assert.deepEqual(d,saved);
    const q=mountPort(next.nodes[1],b.port);
    assert(Math.hypot(a.x-q.x,a.y-q.y,a.dx+q.dx,a.dy+q.dy)<1e-8);
    assert.equal(choices(next).length,0);
    const extra={...next,nodes:[...next.nodes,node('c','chemStopper')]};
    assert.throws(()=>connectMount(extra,a,{id:'c',port:0},'bad'),/occupé/);
    assert.equal(mount.mountConnectionOptions(extra,a,{id:'c'}).length,0);
    assert.deepEqual(validateMount(next),next);
  }
});

test('Pince rigide, eau flexible et raccords incompatibles',()=>{
  const stand=assembly('chemStand','chemClamp'),water=assembly('chemWaterTap','chemCondenser');
  for(const [d,kind,rigid] of [[stand,'support',true],[water,'coolant',false]]){
    const options=choices(d);
    assert(options.length>1);
    for(const o of options){
      assert.equal(o.kind,kind);assert.equal(o.rigid,rigid);
      const next=connectMount(d,o.a,o.b,'r');
      assert.equal(Boolean(next.links[0].rigid),rigid);
      if(!rigid) assert.deepEqual(next.nodes,d.nodes);
      assert.deepEqual(validateMount(next),next);
    }
  }
  assert.deepEqual(choices(assembly('chemClamp','chemTwoNeck')),[]);
});
