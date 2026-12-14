import assert from 'node:assert/strict';
import test from 'node:test';
import {blank,item,validateDoc} from '../dist/model.js';
import {connectMount,instantiateMount,mountBounds,mountFamilies,mountLinkPath,mountPort,mountSymbols,mountTemplates,routeMount,snapMount,validateMount} from '../dist/mounts.js';

const node=(id,key,x,y,turn=0)=>({id,key,x,y,turn,label:''});

test('the physics library covers all families and all supplied assemblies have valid typed connections',()=>{
  const counts=mountFamilies.map((_,i)=>[...mountSymbols.values()].filter(s=>s.family===i).length);
  assert.ok(mountSymbols.size>=100);
  assert.ok(counts.every(count=>count>0));
  let sequence=0;
  for(const t of mountTemplates) {
    const sample=instantiateMount(t,()=>String(++sequence));
    assert.deepEqual(validateMount(sample),sample,t.name);
    assert.ok(sample.nodes.length>=3&&sample.links.length>0,t.name);
    const {w,h}=mountBounds(sample);
    assert.ok(w>0&&h>0);
  }
});

test('an opposite electrical connector snaps into place and is attached across moves and rotations',()=>{
  const r=node('r','resistor',144,168),c=node('c','capacitor',222,170);
  const base={nodes:[r],links:[]},plan=snapMount(base,c);
  assert.deepEqual([plan.node.x,plan.node.y],[216,168]);
  assert.deepEqual([plan.b.x,plan.b.y],[180,168]);
  const connected=connectMount({...base,nodes:[r,plan.node]},plan.a,plan.b,'wire');
  assert.deepEqual(mountLinkPath(connected.links[0],connected),[[180,168]]);
  const moved={...connected,nodes:[r,{...plan.node,turn:1,x:264,y:240}]};
  const points=mountLinkPath(moved.links[0],moved);
  assert.deepEqual(points[0],[264,204]);
  assert.deepEqual(points.at(-1),[180,168]);
  assert.ok(points.slice(1).every((p,i)=>p[0]===points[i][0]||p[1]===points[i][1]));
  assert.equal(connectMount(moved,plan.b,plan.a,'duplicate'),moved);
});

test('typed connectors ignore incompatible magnets and refuse invalid user connections',()=>{
  const r=node('r','resistor',144,168),p=node('p','pump',217,168),c=node('c','capacitor',222,170);
  assert.equal(snapMount({nodes:[r],links:[]},p).a,null);
  assert.equal(snapMount({nodes:[r],links:[]},c,false).a,null);
  assert.throws(()=>connectMount({nodes:[r,p],links:[]},{id:'r',port:1},{id:'p',port:0},'x'),/même type/);
  const custom={...node('u','custom',216,168),portType:'electric'};
  assert.equal(mountPort(custom,0).kind,'electric');
  const wire=connectMount({nodes:[r,custom],links:[]},{id:'r',port:1},{id:'u',port:0},'wire');
  assert.equal(validateMount(wire).links.length,1);
  assert.throws(()=>validateMount({...wire,nodes:[r,{...custom,portType:'tube'}]}),/invalide/);
});

test('orthogonal routing goes around a blocking component and optical rays stay straight',()=>{
  const a={x:120,y:200,dx:1,dy:0,kind:'electric'},b={x:400,y:200,dx:-1,dy:0,kind:'electric'};
  const obstacle=node('obstacle','opamp',252,200);
  const path=routeMount(a,b,[obstacle]);
  assert.ok(path.some(([,y])=>y!==200));
  assert.ok(path.slice(1).every((p,i)=>{
    const q=path[i];
    return p[1]!==200||q[1]!==200||Math.max(p[0],q[0])<220||Math.min(p[0],q[0])>284;
  }));
  assert.deepEqual(routeMount({...a,kind:'optical'},{...b,y:230}),[[120,200],[400,230]]);
});

test('a physics assembly round-trips with a chemical document and rejects dangling references',()=>{
  let id=0;
  const m=instantiateMount(mountTemplates[1],()=>`p${++id}`),doc=blank('Épreuve');
  doc.items.push(item('shape',5,10,{x2:500,y2:300,style:'physics',mount:m}));
  const read=validateDoc(JSON.parse(JSON.stringify(doc)));
  assert.deepEqual(read.items[0].mount,m);
  const damaged=structuredClone(doc);
  damaged.items[0].mount.nodes.pop();
  assert.throws(()=>validateDoc(damaged),/Montage invalide/);
});
