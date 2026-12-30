import {mountMechanicalPaths,mountPort,mountSymbols} from './mounts.js';

// M38 : bilan des forces d’un solide, du choix du système aux équations.
const bodies={block:{center:2,contact:4},mechanicalPoint:{center:0},pendulum:{center:2}};
const unit=([x,y])=>{const n=Math.hypot(x,y)||1;return [x/n,y/n];},dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
export const isBody=node=>Object.hasOwn(bodies,node?.key);
export const bodyMass=node=>node.label&&node.key!=='mechanicalPoint'&&node.key!=='pendulum'?node.label:'m';

// Le support posé contre le solide : sa normale vers le solide, sa pente et le nom de l’angle.
export function bodySupport(d,body) {
  for(const link of d.links.filter(l=>l.rigid)) for(const [own,other] of [[link.a,link.b],[link.b,link.a]]) {
    if(own.id!==body.id) continue;
    const node=d.nodes.find(n=>n.id===other.id);
    if(!['incline','mechanicalGround'].includes(node?.key)) continue;
    const {dx,dy}=mountPort(node,other.port),normal=unit([dx,dy]);
    const tilted=Math.abs(normal[0])>.02&&Math.abs(normal[1])>.02;
    return {node,port:own.port,normal,tilted,angle:tilted?(node.key==='incline'&&node.label||'α'):''};
  }
  return null;
}
// +x descend la pente, ou va vers la droite ; +y suit la normale, ou monte.
export function bodyAxes(support,frame) {
  if(!support?.tilted||frame==='flat') return {frame:'flat',x:[1,0],y:[0,-1]};
  let x=[-support.normal[1],support.normal[0]];
  if(x[1]<0) x=[-x[0],-x[1]];
  return {frame:'slope',x,y:support.normal};
}
export function proposeForces(d,body) {
  const {center,contact}=bodies[body.key],known=new Map(d.nodes.map(n=>[n.id,n])),support=bodySupport(d,body),mark=bodyMass(body).match(/_\{?([^}]+)/)?.[1];
  const named=letter=>mark?letter+'_{'+mark+'}':letter,list=[];
  const add=(id,name,label,port,direction,size,more={})=>list.push({id,name,label:named(label),port,direction:unit(direction),size,on:true,follow:'local',...more});
  add('weight','Poids','P',center,[0,1],80,{follow:'fixed',relation:'vertical',weight:true});
  if(support) {
    const slope=Math.abs(support.normal[0]),{x}=bodyAxes(support,'slope');
    add('normal','Réaction normale du support','N',support.port??contact,support.normal,80*Math.max(.35,Math.abs(support.normal[1])),{relation:'normal'});
    add('friction','Frottement du support','f',support.port??contact,[-x[0],-x[1]],support.tilted?80*Math.max(.3,slope):40,{relation:'tangent',on:false});
  } else if(body.key==='block') add('normal','Réaction normale d’un support horizontal','N',contact,[0,-1],80,{relation:'normal',on:false});
  if(body.key==='pendulum') {
    const a=mountPort(body,2),b=mountPort(body,1);add('tension','Tension du fil','T',2,[b.x-a.x,b.y-a.y],80,{relation:'free'});
  }
  const pulls={rope:['Tension du fil','T'],rod:['Action de la tige','T'],spring:['Force du ressort étiré','F'],damper:['Force de l’amortisseur','h']};
  const counts={};
  for(const link of d.links) {
    const [title,letter]=pulls[link.mechanical?.style]??[],own=link.a.id===body.id?link.a:link.b.id===body.id?link.b:null;
    if(!title||!own) continue;
    let path=mountMechanicalPaths(link,known).flat().filter(p=>Array.isArray(p));
    const start=mountPort(body,own.port);
    if(path.length<2) path=[link.a,link.b].map(ref=>{const p=mountPort(known.get(ref.id),ref.port);return [p.x,p.y];});
    if(own===link.b) path=[...path].reverse();
    // Un ressort serpente : seule la direction de l’autre extrémité compte. Un fil part tangent à sa poulie.
    const other=own===link.a?link.b:link.a,far=mountPort(known.get(other.id),other.port);
    const target=link.mechanical.pulley?path.find(([x,y])=>Math.hypot(x-start.x,y-start.y)>12)??[far.x,far.y]:[far.x,far.y];
    const number=counts[letter]=(counts[letter]??0)+1;
    add('pull:'+link.id,title,number>1?letter+'′'.repeat(number-1):letter,own.port,[target[0]-start.x,target[1]-start.y],60,{relation:'free'});
  }
  // Les forces déjà dessinées sont reprises telles quelles, avec leur nom.
  for(const link of d.links.filter(l=>l.mechanical?.style==='force'&&l.a.id===body.id)) {
    const from=mountPort(body,link.a.port),end=known.get(link.b.id),to=mountPort(end,link.b.port),direction=unit([to.x-from.x,to.y-from.y]);
    const same=list.find(f=>!f.link&&dot(f.direction,direction)>.998&&(!link.mechanical.label||link.mechanical.label[0]===f.label[0]||f.id==='normal'&&link.mechanical.label[0]==='R'));
    const label=link.mechanical.label||same?.label||'F';
    if(same) Object.assign(same,{link:link.id,label,on:true,direction});
    else list.push({id:'drawn:'+link.id,name:'Force dessinée',label,port:link.a.port,direction,size:60,on:true,link:link.id,relation:'free'});
  }
  // Une force le long de la pente se projette avec l’angle du support, pas avec une valeur en degrés.
  if(support) for(const force of list) if(force.relation==='free') {
    if(Math.abs(dot(force.direction,support.normal))<.02) force.relation='tangent';
    else if(Math.abs(dot(force.direction,support.normal))>.9998) force.relation='normal';
  }
  return list;
}
function term(force,axis,{axes,support,mass}) {
  const c=dot(force.direction,axes[axis]),name=force.weight?mass+' g':force.label;
  if(Math.abs(c)<.015) return null;
  let factor='';
  if(Math.abs(c)<.9995) {
    const oblique=axes.frame==='slope'?force.relation==='vertical':['normal','tangent'].includes(force.relation);
    if(oblique&&support?.tilted) factor=((axes.frame==='slope'||force.relation==='normal')===(axis==='x')?'sin ':'cos ')+support.angle;
    else {const angle=Math.round(Math.acos(Math.min(1,Math.abs(dot(force.direction,axes.x))))*180/Math.PI);factor=(axis==='x'?'cos ':'sin ')+angle+'°';}
  }
  return {sign:c<0?-1:1,text:name+(factor?' '+factor:'')};
}
const sum=terms=>terms.length?terms.map((t,i)=>(t.sign<0?i?' − ':'−':i?' + ':'')+t.text).join(''):'0';
// « Vecteurs » en toutes lettres : beaucoup de polices ne savent pas dessiner une flèche au-dessus d’une lettre.
export function forceBalance(d,body,forces,{frame='slope',still=false}={}) {
  const support=bodySupport(d,body),axes=bodyAxes(support,frame),mass=bodyMass(body),chosen=forces.filter(f=>f.on);
  const context={axes,support,mass},side=axis=>chosen.map(f=>term(f,axis,context)).filter(Boolean);
  // Contre un support, le solide ne décolle pas : pas d’accélération suivant la normale.
  const held=still||Boolean(support)&&(axes.frame==='slope'||!support.tilted);
  const lines=['Système · '+(body.label||mountSymbols.get(body.key).name)+', référentiel terrestre supposé galiléen',
    'Vecteurs · '+(still?'0':mass+' a')+' = '+(chosen.map(f=>f.label).join(' + ')||'0'),
    'Sur x · '+(still?'0':mass+' a_{x}')+' = '+sum(side('x')),'Sur y · '+(held?'0':mass+' a_{y}')+' = '+sum(side('y'))];
  const normal=chosen.find(f=>f.relation==='normal'&&f.id==='normal'),vertical=side('y');
  if(held&&normal) {
    const own=term(normal,'y',context),rest=vertical.filter(t=>t.text!==own?.text);
    if(own&&own.text===normal.label) lines.push('Donc '+normal.label+' = '+sum(rest.map(t=>({...t,sign:-t.sign*own.sign})).sort((a,b)=>b.sign-a.sign)));
  }
  return {lines,axes};
}
// Ajoute les flèches qui manquent, puis le repère. Tout reste modifiable à la main.
export function drawBalance(d,body,forces,newId,{axes=null,text=''}={}) {
  const nodes=[...d.nodes],links=[...d.links];
  const vector=(from,port,x,y,mechanical)=>{
    const id=newId();nodes.push({id,key:'mechanicalEnd',x,y,turn:0,label:''});
    links.push({id:newId(),a:{id:from,port},b:{id,port:0},mechanical});
  };
  for(const force of forces) if(force.on&&!force.link) {
    const {x,y}=mountPort(body,force.port),[u,v]=force.direction;
    vector(body.id,force.port,x+u*force.size,y+v*force.size,{style:'force',label:force.label,follow:force.follow});
  }
  if(axes) {
    const origin=newId(),x=body.x-150,y=body.y-90;
    nodes.push({id:origin,key:'mechanicalEnd',x,y,turn:0,label:''});
    for(const name of ['x','y']) vector(origin,0,x+48*axes[name][0],y+48*axes[name][1],{style:'vector',label:name});
  }
  const at=nodes.findIndex(n=>n.id===body.id);
  if(text&&(body.callouts?.length??0)<16) nodes[at]={...nodes[at],callouts:[...(body.callouts??[]),{x:0,y:0,text,side:'right',offset:-70}]};
  return {...d,nodes,links};
}
