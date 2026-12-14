import test from 'node:test';
import assert from 'node:assert/strict';
import {explainedMountTemplates} from '../dist/mountlibrary.js';
import {instantiateMount,mountBounds,mountLinkPath,mountPort,mountOrientation,moveMountNode,validateMount} from '../dist/mounts.js';

function example(title) {
  let seq=0;
  const recipe=explainedMountTemplates('physics').find(entry=>entry.name.startsWith(title));
  assert.ok(recipe,title);
  return instantiateMount(recipe,()=>String(++seq));
}
const close=(a,b,tolerance=1e-7)=>assert.ok(Math.abs(a-b)<tolerance,`${a} vs ${b}`);
const route=(data,style)=>mountLinkPath(data.links.find(link=>link.mechanical?.style===style),data);

test('on an incline the block follows the slope, weight stays vertical and the normal turns',()=>{
  let data=example('Bloc sur pente ·');
  const [incline,block]=data.nodes;
  data=validateMount(moveMountNode(data,incline.id,mountOrientation(31)));
  const [plane,solid]=data.nodes;
  const a=mountPort(plane,1),b=mountPort(solid,4);
  close(a.x,b.x);close(a.y,b.y);close(a.dx,-b.dx);close(a.dy,-b.dy);
  const vectors=data.links.filter(l=>l.mechanical?.style==='force').map(l=>mountLinkPath(l,data));
  const [[p,q],[u,v]]=vectors;
  close(p[0],q[0]);assert.ok(q[1]>p[1]);
  const norm=Math.hypot(v[0]-u[0],v[1]-u[1]);
  close((v[0]-u[0])/norm,a.dx);close((v[1]-u[1])/norm,a.dy);
  assert.notEqual(solid.x,block.x);
});

test('spring and damper remain attached to independent anchors after moving, rotating and scaling the block',()=>{
  const data=example('Ressort et amortisseur en parallèle');
  const [support,block]=data.nodes,spring=route(data,'spring');
  const after=validateMount(moveMountNode(data,block.id,{x:520,y:251,scale:1.35,...mountOrientation(27)}));
  const extended=route(after,'spring');
  assert.equal(extended.length,spring.length);
  assert.notDeepEqual(extended[3],spring[3]);
  const anchor=mountPort(after.nodes[1],5);
  assert.deepEqual(extended.at(-1),[anchor.x,anchor.y]);
  const damper=route(after,'damper'),source=mountPort(support,3);
  assert.deepEqual(damper[0],[source.x,source.y]);
  assert.ok(mountBounds(after).w>300);
});

test('both rope segments are tangent at the contacts before and after the pulley moves',()=>{
  let data=example('Atwood ·');
  const wheel=data.nodes[0];
  for(const delta of [0,35]) {
    data=validateMount(moveMountNode(data,wheel.id,{x:wheel.x+delta,y:wheel.y-delta/3,scale:1+delta/100}));
    const path=route(data,'rope'),n=data.nodes[0];
    for(const [end,contact] of [[path[0],path[1]],[path.at(-1),path.at(-2)]]) {
      const [x,y]=[contact[0]-n.x,contact[1]-n.y];
      close(Math.hypot(x,y),22*(n.scale??1));
      close(x*(end[0]-contact[0])+y*(end[1]-contact[1]),0);
    }
    assert.ok(path.length>20);
  }
  assert.deepEqual(validateMount(JSON.parse(JSON.stringify(data))),data);
});

test('changing the pendulum angle moves the mass along the pivot circle and carries the weight',()=>{
  const data=example('Pendule simple ·'),node=data.nodes[0];
  const distance=n=>{const a=mountPort(n,1),b=mountPort(n,2); return Math.hypot(b.x-a.x,b.y-a.y);};
  const moved=validateMount(moveMountNode(data,node.id,{pendulumAngle:-62}));
  close(distance(node),distance(moved.nodes[0]));
  const [a,b]=route(moved,'force');
  close(a[0],mountPort(moved.nodes[0],2).x);
  close(a[0],b[0]);assert.ok(b[1]>a[1]);
});
