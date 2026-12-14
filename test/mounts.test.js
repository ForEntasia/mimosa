import assert from 'node:assert/strict';
import test from 'node:test';
import {blank,item,validateDoc} from '../dist/model.js';
import {chemistryFamilies,chemistryTemplates,connectMount,instantiateMount,mountBounds,mountFamilies,mountLinkPath,mountPort,mountSymbols,mountTemplates,routeMount,snapMount,validateMount} from '../dist/mounts.js';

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

test('chemistry has its own equipment registry and independently valid laboratory models',()=>{
  const chemistry=[...mountSymbols.values()].filter(s=>s.domain==='chemistry');
  assert.ok(chemistry.length>=200);
  assert.ok(chemistryFamilies.every((_,i)=>chemistry.some(s=>s.family===i)));
  let id=0;
  for(const template of chemistryTemplates) {
    const diagram=instantiateMount(template,()=>String(++id),'chemistry');
    assert.equal(diagram.domain,'chemistry');
    assert.ok(diagram.nodes.length>=2,template.name);
    assert.deepEqual(validateMount(diagram),diagram);
    assert.throws(()=>validateMount({...diagram,domain:'physics'}),/Montage invalide/);
  }
  for(const name of ['chemHplc','chemNmr','chemFTIR','chemGC','chemKitasato','chemLyophilizer','chemXrd']) {
    assert.equal(mountSymbols.get(name).domain,'chemistry');
  }
});
test('a joint snaps with a joint, while water and vacuum stay distinct in chemistry',()=>{
  const k=node('k','chemKitasato',240,240),f=node('f','chemBuchner',243,166);
  const data={domain:'chemistry',nodes:[k],links:[]},plan=snapMount(data,f);
  assert.ok(plan.a&&plan.b);
  const filtered=connectMount({...data,nodes:[k,plan.node]},plan.a,plan.b,'joint');
  assert.equal(validateMount(filtered).links.length,1);
  const tap=node('w','chemWaterTap',166,240);
  assert.throws(()=>connectMount({...data,nodes:[k,tap]},{id:'w',port:0},{id:'k',port:1},'bad'),/même type/);
  const doc=blank();
  doc.items.push(item('shape',5,0,{x2:350,y2:300,style:'physics',mount:filtered}));
  assert.deepEqual(validateDoc(structuredClone(doc)).items[0].mount,filtered);
  const reflux=instantiateMount(chemistryTemplates.find(t=>t.name==='Chauffage à reflux'),(()=>{let id=0;return ()=>String(++id);})(),'chemistry');
  for(const l of reflux.links) {
    const path=mountLinkPath(l,reflux);
    assert.ok(path.slice(1).every(([x,y],i)=>x===path[i][0]||y===path[i][1]));
  }
});

test('rigid glass joints attach independent necks and move together without link geometry',async()=>{
  const {detachMountNode,moveMountNode,rigidMembers}=await import('../dist/mounts.js');
  const ball=node('b','chemTwoNeck',300,300),cap=node('c','chemStopper',120,84),probe=node('p','chemProbeAdapter',444,240);
  let d={domain:'chemistry',nodes:[ball,cap,probe],links:[]};
  const ref=(id,port)=>({id,port});
  d=connectMount(d,ref('b',0),ref('c',0),'top');
  d=connectMount(d,ref('b',1),ref('p',0),'side');
  assert.equal(d.links.length,2);
  assert.ok(d.links.every(l=>l.rigid));
  assert.deepEqual(rigidMembers(d,'c'),new Set(['c','b','p']));
  const before=d.nodes.map(n=>[n.x,n.y]);
  const m=moveMountNode(d,'b',{x:360,y:372,turn:1});
  assert.deepEqual(m.nodes.map(n=>n.turn),d.nodes.map(n=>(n.turn+1)%4));
  assert.notDeepEqual(before,m.nodes.map(n=>[n.x,n.y]));
  assert.deepEqual(validateMount(m),m);
  for(const l of m.links) {
    const path=mountLinkPath(l,m);
    assert.equal(path.length,1);
  }
  const detached=detachMountNode(m,'c');
  assert.equal(detached.links.length,1);
  assert.deepEqual(rigidMembers(detached,'b'),new Set(['b','p']));
  assert.throws(()=>connectMount({...m,nodes:[...m.nodes,node('new','chemStopper',0,0)]},ref('b',0),ref('new',0),'extra'),/déjà occupé/);
});

test('all explained templates produce validated assemblies, including every op amp topology',async()=>{
  const {explainedMountTemplates}=await import('../dist/mountlibrary.js');
  let id=0;
  for(const domain of ['physics','chemistry']) {
    const templates=explainedMountTemplates(domain);
    assert.ok(templates.length>(domain==='physics'?75:20));
    assert.equal(new Set(templates.map(t=>t.name)).size,templates.length);
    for(const t of templates) {
      assert.ok(t.purpose&&t.law&&t.notes,t.name);
      let d;
      assert.doesNotThrow(()=>{d=instantiateMount(t,()=>String(++id),domain);},t.name);
      if(t.category==='Amplificateurs opérationnels') {
        const amps=d.nodes.filter(n=>['opamp','opampPower','opampEuropeanPlus'].includes(n.key));
        assert.ok(amps.length,t.name);
        for(const n of amps) {
          for(const [index] of mountSymbols.get(n.key).ports.entries()) {
            assert.ok(d.links.some(l=>[l.a,l.b].some(p=>p.id===n.id&&p.port===index)),t.name+' port '+index);
          }
        }
      }
    }
  }
});

test('junction markers are located at the actual split of a shared wire',async()=>{
  const {firstBranch}=await import('../dist/mountview.js');
  assert.deepEqual(firstBranch([[0,0],[24,0],[24,24]],[[0,0],[40,0],[40,-12]]),[24,0]);
  assert.deepEqual(firstBranch([[24,0],[12,0],[12,36]],[[24,0],[24,-18]]),[24,0]);
});


test('teaching diagrams distinguish free-falling liquids, closed tubing and seated glass',async()=>{
  const {explainedMountTemplates}=await import('../dist/mountlibrary.js');
  const templates=explainedMountTemplates('chemistry');
  const build=name=>{
    let id=0;
    return instantiateMount(templates.find(t=>t.name===name),()=>String(++id),'chemistry');
  };
  const get=(d,key)=>d.nodes.find(n=>n.key===key);
  const has=(d,a,ap,b,bp,rigid=false)=>d.links.some(l=>{
    const ends=[l.a,l.b];
    return !!l.rigid===rigid&&ends.some(p=>p.id===get(d,a)?.id&&p.port===ap)&&
      ends.some(p=>p.id===get(d,b)?.id&&p.port===bp);
  });
  assert.equal(templates.length,38);
  for(const name of ['Titrage à la burette','Filtration gravitaire','Extraction liquide-liquide','Chromatographie sur colonne']) {
    const d=build(name);
    assert.ok(get(d,'chemDrops'),name);
    assert.equal(d.links.length,0,name);
  }
  for(const [name,condenser] of [
    ['Chauffage à reflux','chemReflux'],['Extraction Soxhlet','chemCondenser'],
    ['Distillation simple','chemSlopedCondenser'],['Distillation fractionnée','chemSlopedCondenser'],
    ['Ballon tricol, réfrigérant et deux prises','chemCondenser'],['Reflux avec ampoule d’addition','chemRefluxLeft']
  ]) {
    const d=build(name);
    const suffix=condenser==='chemRefluxLeft'?'Left':'';
    assert.ok(has(d,'chemColdFeed'+suffix,0,condenser,3),name);
    assert.ok(has(d,condenser,2,'chemColdDrain'+suffix,0),name);
    const n=get(d,condenser);
    assert.ok(mountPort(n,3).y>mountPort(n,2).y,name);
    assert.ok(d.links.filter(l=>l.rigid).every(l=>mountLinkPath(l,d).length===1),name);
  }
  for(const [name,stack] of [['Distillation simple','chemFilledRound'],['Distillation fractionnée','chemLongVigreux']]) {
    const d=build(name);
    assert.ok(has(d,stack,0,'chemSlopedHead',1,true),name);
    assert.ok(has(d,'chemSlopedHead',2,'chemSlopedCondenser',0,true),name);
    assert.ok(has(d,'chemSlopedCondenser',1,'chemReceivingBend',0,true),name);
    const bulbY=get(d,'chemInsetThermometer').y+33;
    assert.equal(bulbY,mountPort(get(d,'chemSlopedHead'),2).y+1,name);
    assert.ok(get(d,'chemDrops').y>mountPort(get(d,'chemReceivingBend'),1).y,name);
  }
  const vacuum=build('Extraction avec montage sous vide et garde');
  assert.ok(has(vacuum,'chemBuchner',1,'chemHeavyKitasato',0,true));
  assert.ok(has(vacuum,'chemHeavyKitasato',1,'chemVacGuard',0));
  assert.ok(has(vacuum,'chemVacGuard',1,'chemVacPump',0));
  const hplc=build('Chaîne HPLC–UV');
  assert.ok(has(hplc,'chemDADLiquid',2,'chemWasteBottle',0));
  assert.ok(has(hplc,'chemDADLiquid',1,'chemLogger',0));
});

test('free-angle mounting rotates the assembled group, and a right-angle wire stays orthogonal',async()=>{
  const {moveMountNode,mountOrientation,mountAngle}=await import('../dist/mounts.js');
  const ball=node('b','chemTwoNeck',176,240),stopper=node('s','chemStopper',176,160);
  const a={id:ball.id,port:0},b={id:stopper.id,port:0};
  let connected=connectMount({domain:'chemistry',nodes:[ball,stopper],links:[]},a,b,'joint');
  connected=validateMount(moveMountNode(connected,ball.id,mountOrientation(32)));
  for(const component of connected.nodes) assert.ok(Math.abs(mountAngle(component)-32)<1e-8);
  const [p,q]=connected.nodes.map(n=>mountPort(n,0));
  assert.ok(Math.hypot(p.x-q.x,p.y-q.y)<1e-8);
  assert.equal(mountLinkPath(connected.links[0],connected).length,1);
  const parts=[node('a','resistor',120,192),node('z','capacitor',390,330)];
  const d=connectMount({nodes:parts,links:[]},{id:'a',port:1},{id:'z',port:0},'wire');
  const rotated=validateMount(moveMountNode(d,'a',mountOrientation(27)));
  const path=mountLinkPath(rotated.links[0],rotated);
  assert.ok(path.slice(1).every(([x,y],i)=>path[i][0]===x||path[i][1]===y));
});

test('Dean–Stark model has a continuous glass stack and separately connected cooling water',async()=>{
  const {explainedMountTemplates}=await import('../dist/mountlibrary.js');
  const template=explainedMountTemplates('chemistry').find(t=>t.name.startsWith('Dean–Stark'));
  let i=0;
  const mount=instantiateMount(template,()=>String(++i),'chemistry');
  const trap=mount.nodes.find(n=>n.key==='chemDean');
  assert.equal(mount.links.filter(l=>l.rigid&&(l.a.id===trap.id||l.b.id===trap.id)).length,2);
  assert.equal(mount.links.filter(l=>!l.rigid).length,2);
});
