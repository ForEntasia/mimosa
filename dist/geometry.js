import {atom,bond,components,graph,valence,itemPivot,mapItemGeometry,rotateItemGeometry} from './model.js';

export const bondLength=42;
const tau=Math.PI*2;
const offset=(a,d,t)=>({x:a.x+d*Math.cos(t),y:a.y+d*Math.sin(t)});
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const angularDistance=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));

export function bondDirections(a,neighbors,linear=false) {
  if(!neighbors.length) return [-Math.PI/6,Math.PI/6,Math.PI/2,5*Math.PI/6,-5*Math.PI/6,-Math.PI/2];
  const occupied=neighbors.map(b=>(angle(a,b)+tau)%tau).sort((a,b)=>a-b);
  if(occupied.length===1) {
    const t=occupied[0];
    if(linear) return [t+Math.PI];
    return [t+2*Math.PI/3,t-2*Math.PI/3].sort((a,b)=>Math.cos(b)-Math.cos(a)||Math.sin(a)-Math.sin(b));
  }
  return occupied.map((start,i)=>{
    const end=occupied[i+1]??occupied[0]+tau;
    return {size:end-start,angle:(start+end)/2};
  }).sort((a,b)=>b.size-a.size||Math.cos(b.angle)-Math.cos(a.angle)).map(gap=>gap.angle);
}
export function nextBond(a,neighbors,{linear=false,avoid=[]}={}) {
  const points=bondDirections(a,neighbors,linear).map(t=>offset(a,bondLength,t));
  return points.find(p=>avoid.every(z=>Math.hypot(p.x-z.x,p.y-z.y)>bondLength*.38))??points[0];
}
export function constrainedBond(a,p,free=false) {
  const d=Math.hypot(p.x-a.x,p.y-a.y);
  if(free&&d>=7) return p;
  const t=angle(a,p),step=Math.PI/6;
  return offset(a,bondLength,Math.round(t/step)*step);
}
export function chainPoints(a,p) {
  const t=Math.round(angle(a,p)/(Math.PI/6))*(Math.PI/6);
  const distance=Math.hypot(p.x-a.x,p.y-a.y),step=bondLength*Math.sqrt(3)/2;
  const count=Math.max(1,Math.min(40,Math.round(distance/step)));
  const points=[];
  let start=a;
  for(let i=0;i<count;i++) {
    start=offset(start,bondLength,t+(i%2===0?-1:1)*Math.PI/6);
    points.push(start);
  }
  return points;
}
export function addHydrogens(doc,ids) {
  const g=graph(doc);
  for(const a of [...doc.atoms]) {
    if(ids&&!ids.has(a.id)||a.el==='H') continue;
    const adj=g.adj.get(a.id),count=valence(a,adj).h;
    if(!count) continue;
    const neighbors=adj.map(({other})=>g.atoms.get(other));
    for(let i=0;i<count;i++) {
      const p=nextBond(a,neighbors);
      const h=atom(p.x,p.y,'H',{h:0});
      doc.atoms.push(h); doc.bonds.push(bond(a,h)); neighbors.push(h);
    }
    a.h=0;
  }
}
export function collapseHydrogens(doc,ids) {
  const g=graph(doc),removed=new Set(),edges=new Set(),attached=new Map();
  for(const h of doc.atoms) {
    if(h.el!=='H'||h.isotope||h.map||h.charge||h.radical||h.lonePairs!=null) continue;
    const adj=g.adj.get(h.id);
    if(adj.length!==1||adj[0].b.order!==1||adj[0].b.stereo) continue;
    const {other,b}=adj[0], parent=g.atoms.get(other);
    if(parent.el==='H'||ids&&!ids.has(parent.id)&&!ids.has(h.id)) continue;
    removed.add(h.id);edges.add(b.id);
    attached.set(parent,(attached.get(parent)??0)+1);
  }
  for(const [a,count] of attached) a.h=Math.min(9,valence(a,g.adj.get(a.id)).h+count);
  doc.atoms=doc.atoms.filter(a=>!removed.has(a.id));
  doc.bonds=doc.bonds.filter(b=>!edges.has(b.id));
}
export function normalizeBonds(doc) {
  for(const part of components(doc)) {
    if(!part.bonds.length) continue;
    const g=graph(part),n=part.atoms.length;
    const cx=part.atoms.reduce((s,a)=>s+a.x,0)/n,cy=part.atoms.reduce((s,a)=>s+a.y,0)/n;
    for(let pass=0;pass<22;pass++) {
      for(const b of part.bonds) {
        const a=g.atoms.get(b.a),z=g.atoms.get(b.b);
        const dx=(z.x-a.x)||.0001,dy=z.y-a.y,len=Math.hypot(dx,dy);
        const amount=(len-bondLength)*.3/len;
        a.x+=dx*amount;a.y+=dy*amount;z.x-=dx*amount;z.y-=dy*amount;
      }
    }
    const tx=cx-part.atoms.reduce((s,a)=>s+a.x,0)/n,ty=cy-part.atoms.reduce((s,a)=>s+a.y,0)/n;
    for(const a of part.atoms) { a.x+=tx;a.y+=ty; }
  }
}
export function selectionPivot(doc) {
  const points=[...doc.atoms,...doc.items.map(itemPivot)];
  if(!points.length) return null;
  return {x:points.reduce((sum,p)=>sum+p.x,0)/points.length,
    y:points.reduce((sum,p)=>sum+p.y,0)/points.length};
}

export function transformObjects(doc,kind) {
  const points=[...doc.atoms,...doc.items];
  if(!points.length) return;
  const {x:cx,y:cy}=selectionPivot(doc);
  const apply=(x,y)=>kind==='flipX'?[2*cx-x,y]:kind==='flipY'?[x,2*cy-y]:[cx-(y-cy),cy+(x-cx)];
  const [ox,oy]=apply(0,0);
  for(const p of points) {
    if(p.type) {
      if(kind==='rotate') rotateItemGeometry(p,apply,90);
      else mapItemGeometry(p,apply);
    }
    if(p.type==='arrow') for(const ref of [p.startRef,p.endRef]) {
      if(!ref||ref.dx==null&&ref.dy==null) continue;
      const [x,y]=apply(ref.dx??0,ref.dy??0);
      ref.dx=x-ox;ref.dy=y-oy;
    }
    if(!p.type) [p.x,p.y]=apply(p.x,p.y);
  }
  if(kind==='flipX'||kind==='flipY') for(const i of doc.items) {
    if(i.type==='arrow'&&['curved','fishhook'].includes(i.style)) i.curve=-(i.curve??.45);
  }
  if(kind==='flipX'||kind==='flipY') for(const b of doc.bonds) {
    if(b.stereo==='up') b.stereo='down'; else if(b.stereo==='down') b.stereo='up';
  }
}
export function electronPositions(a,neighbors,side,count,width) {
  const occupied=neighbors.map(b=>angle(a,b));
  const angles=[-90,-150,150,90,30,-30,180,0,-60,60,-120,120].map(d=>d*Math.PI/180);
  if(a.charge) occupied.push(-Math.PI/4);
  if(a.map) occupied.push(Math.PI/4);
  if(side) occupied.push(side===1?0:Math.PI);
  const result=[];
  for(let i=0;i<count;i++) {
    const score=t=>occupied.length?Math.min(...occupied.map(o=>angularDistance(t,o))):Math.PI;
    let best=angles[0];
    for(const t of angles) if(score(t)>score(best)+1e-9) best=t;
    angles.splice(angles.indexOf(best),1);occupied.push(best);
    const d=Math.min(35,12+Math.max(0,width-6)*Math.abs(Math.cos(best)));
    result.push({x:a.x+d*Math.cos(best),y:a.y+d*Math.sin(best),angle:best});
  }
  return result;
}
