import test from 'node:test';
import assert from 'node:assert/strict';
import {copyMountSelection,pasteMountSelection,selectionInArea,transformMountSelection} from '../dist/mountselection.js';
import {nearestTrajectoryParameter,spatialCoordinates,trajectoryFrame} from '../dist/mechanics.js';
import {explainedMountTemplates} from '../dist/mountlibrary.js';
import {instantiateMount,mountBounds,mountGuides,mountLinkPath,mountPort,mountOrientation,moveMountNode,validateMount} from '../dist/mounts.js';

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

test('the polar basis tracks both points and keeps direct orientation in screen coordinates',()=>{
  let data=example('Repère polaire ·');
  const [o,m]=data.nodes;
  data=validateMount(moveMountNode(data,m.id,{x:o.x,y:o.y-100}));
  let [guide]=mountGuides(data);
  assert.deepEqual(guide.paths.map(({a,b})=>[a,b]),[
    [[o.x,o.y],[o.x,o.y-100]],[[o.x,o.y-100],[o.x,o.y-154]],[[o.x,o.y-100],[o.x-54,o.y-100]]
  ]);
  data=moveMountNode(data,o.id,{x:m.x,y:data.nodes[1].y});
  [guide]=mountGuides(data);
  assert.ok(guide.paths.some(p=>p.arrow));
  data=moveMountNode(data,o.id,{x:data.nodes[1].x,y:data.nodes[1].y});
  assert.equal(mountGuides(data).length,0);
});

test('the Frenet frame follows the curve, with the osculating radius perpendicular to the tangent',()=>{
  const data=example('Repère de Frenet ·'),guide=data.guides[0];
  const [a,b]=data.nodes.map(n=>[n.x,n.y]),bend=data.links[0].mechanical.curve;
  for(const t of [.1,.5,.82]) {
    const [frame]=mountGuides({...data,guides:[{...guide,t}]});
    const {point,tangent,center,radius}=trajectoryFrame(a,b,bend,t);
    assert.deepEqual(frame.marker,point);
    close(nearestTrajectoryParameter(a,b,bend,point),t,5e-6);
    close((center[0]-point[0])*tangent[0]+(center[1]-point[1])*tangent[1],0);
    close(frame.circles[0].radius,radius);
    assert.deepEqual(frame.circles[0].point,center);
    const reverse=trajectoryFrame(b,a,-bend,1-t);
    close(reverse.point[0],point[0]);close(reverse.point[1],point[1]);
    close(reverse.tangent[0],-tangent[0]);close(reverse.tangent[1],-tangent[1]);
  }
  const straight={...data,links:[{...data.links[0],mechanical:{style:'segment'}}]};
  const [frame]=mountGuides(straight);
  assert.equal(frame.circles.length,0);
  assert.equal(frame.paths.filter(p=>p.arrow).length,1);
});

test('the orthogonal components reconstruct the vector and sum and difference follow both operands',()=>{
  const data=example('Projections dans');
  const projection=mountGuides(data).find(g=>g.guide.type==='projection');
  const [p,q]=projection.paths.filter(p=>p.arrow);
  const x=p.b.map((v,i)=>v-p.a[i]),y=q.b.map((v,i)=>v-q.a[i]);
  close(x[0]*y[0]+x[1]*y[1],0);
  const [a,b]=route(data,'vector');
  for(const i of [0,1]) close(x[i]+y[i],b[i]-a[i]);
  const sumData=example('Somme de vecteurs');
  const moved=moveMountNode(sumData,sumData.nodes[3].id,{x:250,y:306});
  const difference={...moved,guides:[{...moved.guides[0],subtract:true}]};
  const resultant=drawing=>mountGuides(drawing)[0].paths.at(-1).b;
  assert.deepEqual(resultant(moved),[363,203]);
  assert.deepEqual(resultant(difference),[209,267]);
  assert.deepEqual(validateMount(JSON.parse(JSON.stringify(difference))),difference);
  assert.throws(()=>validateMount({...difference,guides:[{...difference.guides[0],refs:['missing',difference.links[0].id]}]}));
});

test('a rotated and resized block keeps its spring, tangent fil, force and dimension on distinct anchors',()=>{
  let n=0;
  const data=instantiateMount({
    nodes:[
      ['block',200,220,0,'m'],['fulcrum',45,220,0,'Bâti'],['pulley',330,110,0,'P'],
      ['mechanicalPoint',403,250,0,'B'],['mechanicalEnd',200,285,0,''],['mechanicalPoint',160,340,0,'C']
    ],
    links:[
      [0,5,1,1,false,null,false,{style:'spring'}],
      [0,6,3,0,false,null,false,{style:'rope',pulley:2,clockwise:true}],
      [0,2,4,0,false,null,false,{style:'force',follow:'fixed'}],
      [0,7,5,0,false,null,false,{style:'dimension'}]
    ]
  },()=>String(++n));
  const moved=validateMount(moveMountNode(data,data.nodes[0].id,{x:245,y:247,scale:1.55,...mountOrientation(27)}));
  for(const link of moved.links) {
    const {x,y}=mountPort(moved.nodes[0],link.a.port),path=mountLinkPath(link,moved);
    assert.deepEqual(path[0],[x,y]);
    assert.ok(path.every(point=>point.every(Number.isFinite)));
  }
  assert.ok(route(moved,'rope').length>4);
  const [start,end]=route(moved,'force');
  close(start[0],end[0]);close(end[1]-start[1],65);
});

test('angular dimensions measure the interior or oriented angle after a side is moved',()=>{
  let data=example('Cotation angulaire ·');
  const [o,a,b]=data.nodes;
  data=validateMount(moveMountNode(data,b.id,{x:o.x,y:o.y+100}));
  let [geometry]=mountGuides(data);
  assert.equal(geometry.labels[0].text,'90°');
  const oriented={...data.guides[0],oriented:true};
  [geometry]=mountGuides({...data,guides:[oriented]});
  assert.equal(geometry.labels[0].text,'270°');
  assert.ok(geometry.paths.at(-1).arrow);
  data=moveMountNode(data,a.id,{x:o.x+17,y:o.y+17});
  [geometry]=mountGuides({...data,guides:[oriented]});
  assert.equal(geometry.labels[0].text,'315°');
});

test('cylindrical guides keep H fixed when z changes and show the same azimuth in both views',()=>{
  let model=example('Repère cylindrique ·');
  const [o,h]=model.nodes,[g]=model.guides;
  const [geometry]=mountGuides(model);
  close(geometry.marker[0],h.x);close(geometry.marker[1],h.y-g.height);
  assert.ok(geometry.labels.some(label=>label.text==='Vue de dessus'));
  assert.ok(geometry.labels.some(label=>label.text==='e_{z}'));
  const changed=validateMount({...model,guides:[{...g,height:-45,topView:false}]});
  const [moved]=mountGuides(changed);
  close(moved.marker[0],h.x);close(moved.marker[1],h.y+45);
  assert.ok(!moved.labels.some(l=>l.text==='Vue de dessus'));
  const coords=spatialCoordinates([o.x,o.y],[h.x,h.y],g.height);
  close(o.x+coords.x-.6*coords.y,h.x);
  close(o.y+.3*coords.x+.56*coords.y,h.y);
  close(coords.r,Math.hypot(coords.x,coords.y));
  assert.throws(()=>validateMount({...model,guides:[{...g,height:Infinity}]}));
  model=moveMountNode(model,h.id,{x:o.x,y:o.y});
  const [pole]=mountGuides(model);
  assert.ok(pole.labels.some(l=>l.text==='e_{z}'));
  assert.ok(!pole.labels.some(l=>l.text==='e_{θ}'));
});

test('spherical elevation and colatitude keep M fixed and reverse the meridional basis direction',()=>{
  const model=example('Repère sphérique ·'),[g]=model.guides;
  const [first]=mountGuides(model);
  const [second]=mountGuides(validateMount({...model,guides:[{...g,angularMode:'elevation'}]}));
  assert.deepEqual(first.marker,second.marker);
  const directions=geometry=>geometry.paths.filter(p=>p.arrow&&p.a===geometry.marker)
    .map(p=>p.b.map((x,i)=>x-p.a[i]));
  const [radial,phi,azimuth]=directions(first),[sameRadial,reversePhi,sameAzimuth]=directions(second);
  assert.deepEqual(radial,sameRadial);assert.deepEqual(azimuth,sameAzimuth);
  phi.forEach((v,i)=>close(v,-reversePhi[i]));
  const coords=spatialCoordinates([0,0],[30,12],g.height);
  close(coords.colatitude+coords.elevation,Math.PI/2);
  assert.ok(mountBounds(model).w>100);
});

test('group transforms keep supports assembled and respect indirectly locked pieces',()=>{
  const model=example('Bloc sur pente ·');
  const rigid=model.links.find(l=>l.rigid);
  const a=model.nodes.find(n=>n.id===rigid.a.id),b=model.nodes.find(n=>n.id===rigid.b.id);
  const moved=validateMount(transformMountSelection(model,new Map([[a.id,{x:a.x+42,y:a.y-31}]])));
  assert.equal(moved.nodes.find(n=>n.id===b.id).x,b.x+42);
  const mirrored=validateMount(transformMountSelection(moved,new Map([[a.id,a]]),{mirror:{axis:'x',value:420}}));
  for(const reference of [rigid.a,rigid.b]) {
    const start=mountPort(moved.nodes.find(n=>n.id===reference.id),reference.port);
    const end=mountPort(mirrored.nodes.find(n=>n.id===reference.id),reference.port);
    close(end.x,840-start.x);close(end.y,start.y);close(end.dx,-start.dx);close(end.dy,start.dy);
  }
  const locked={...model,layers:[{id:'support',name:'Support',locked:true}],
    nodes:model.nodes.map(n=>n.id===b.id?{...n,layer:'support'}:n)};
  assert.throws(()=>transformMountSelection(locked,new Map([[a.id,{x:a.x+1,y:a.y}]])),/verrouill/);
});

test('clipboard copies an Atwood rope with its pulley and renews all references',()=>{
  const original=example('Atwood · fil');
  const rope=original.links.find(l=>l.mechanical?.pulley);
  const sample=copyMountSelection(original,[rope.id]);
  let id=150;
  const pasted=validateMount(pasteMountSelection(original,sample,()=>String(++id),{x:70,y:42}).data);
  const other=pasted.links.at(-1),wheel=pasted.nodes.find(n=>n.id===other.mechanical.pulley);
  assert.notEqual(wheel.id,rope.mechanical.pulley);
  assert.notEqual(other.a.id,rope.a.id);
  const old=mountLinkPath(rope,original),next=mountLinkPath(other,pasted);
  assert.equal(old.length,next.length);
  old.forEach(([x,y],i)=>{close(next[i][0],x+70);close(next[i][1],y+42);});
});

test('area selection honours visibility and locking for inherited mechanical layers',()=>{
  const model=example('Bloc sur pente ·');
  const area=[[-1000,-1000],[1300,-1000],[1300,1300],[-1000,1300]];
  const concealed=validateMount({...model,layers:[{id:'forces',name:'Charges',hidden:true},{id:'objects',name:'Pièces',locked:true}]});
  const ids=selectionInArea(concealed,area);
  assert.equal(ids.length,0);
  assert.ok(selectionInArea(model,area).length>2);
  assert.deepEqual(concealed.layers,[{id:'forces',name:'Charges',hidden:true},{id:'objects',name:'Pièces',locked:true}]);
  assert.ok(mountBounds(concealed,{visible:true}).h<=mountBounds(concealed).h);
});
