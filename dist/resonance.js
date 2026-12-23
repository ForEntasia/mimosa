import {blank,merge,getBounds,graph,valence,automaticLonePairs,item,arrowGeometry} from './model.js';
import {electronPositions} from './geometry.js';
import {electronProduct} from './mechanism.js';

const pairsElectrons={B:3,C:4,N:5,O:6,F:7,Si:4,P:5,S:6,Cl:7,Br:7,I:7,Se:6};
function cyclesOf(doc,g,limit=384) {
  const pos=new Map(doc.atoms.map((a,i)=>[a.id,i])),cycles=[];
  let budget=18000,limited=false;
  for(const a of doc.atoms) {
    const visit=(path,edges)=>{
      if(--budget<0||cycles.length>=limit) {limited=true;return;}
      const last=path.at(-1);
      for(const {other,b} of g.adj.get(last)) {
        if(other===a.id&&path.length>=4&&path.length%2===0&&pos.get(path[1])<pos.get(last)) cycles.push([...edges,b.id]);
        else if(path.length<12&&pos.get(other)>pos.get(a.id)&&!path.includes(other)) visit([...path,other],[...edges,b.id]);
        if(limited) return;
      }
    };
    visit([a.id],[]);
    if(limited) break;
  }
  return {cycles,limited};
}
function localized(doc,g,cycles) {
  const copy=structuredClone(doc),edges=new Map(copy.bonds.map(b=>[b.id,b])),unresolved=new Set();
  for(const b of doc.bonds) if(b.order===1.5) unresolved.add(b.id);
  const aromaticCount=unresolved.size;
  for(const cycle of cycles) {
    if(!cycle.every(id=>unresolved.has(id))) continue;
    if(!cycle.every(id=>{
      const b=edges.get(id);
      return [b.a,b.b].every(atom=>g.atoms.get(atom).el==='C'&&g.adj.get(atom).filter(e=>e.b.order===1.5).length===2);
    })) continue;
    cycle.forEach((id,i)=>{edges.get(id).order=i%2?1:2;unresolved.delete(id);});
  }
  return {copy,localized:unresolved.size<aromaticCount,unsupported:unresolved.size>0};
}
function pointOnSegment(p,a,b) {
  const x=b.x-a.x,y=b.y-a.y,d=x*x+y*y;
  const t=d?Math.max(0,Math.min(1,((p.x-a.x)*x+(p.y-a.y)*y)/d)):0;
  return Math.hypot(p.x-a.x-t*x,p.y-a.y-t*y);
}
export function curveSample(arrow,{cx,cy},t) {
  const u=1-t;
  return {x:u*u*arrow.x+2*u*t*cx+t*t*arrow.x2,y:u*u*arrow.y+2*u*t*cy+t*t*arrow.y2};
}
export function routeArrow(doc,g,edges,from,to,previous) {
  const point=ref=>{
    if(ref.kind!=='bond') return g.atoms.get(ref.id);
    const b=edges.get(ref.id),a=g.atoms.get(b.a),z=g.atoms.get(b.b);
    return {x:(a.x+z.x)/2,y:(a.y+z.y)/2};
  };
  const a=point(from),b=point(to),origin={x:a.x,y:a.y,x2:b.x,y2:b.y,curveScale:86};
  const near=doc.atoms.filter(p=>Math.hypot(p.x-(a.x+b.x)/2,p.y-(a.y+b.y)/2)<135);
  const links=doc.bonds.filter(e=>near.includes(g.atoms.get(e.a))||near.includes(g.atoms.get(e.b)));
  const samples=[.18,.27,.39,.5,.61,.73,.82];
  const occupied=previous.flatMap(i=>samples.map(t=>curveSample(i,arrowGeometry(i),t)));
  // The chosen curve must leave a real pair on the same side of the label.
  const pairs=from.kind==='pair'?electronPositions(a,g.adj.get(a.id).map(e=>g.atoms.get(e.other)),
    0,automaticLonePairs(a,g.adj.get(a.id)),6,a.pairAngles??[]):[];
  let best=null,lowest=Infinity,bestIndex=0;
  for(const curve of [1,-1,1.3,-1.3,1.65,-1.65]) {
    const candidate={...origin,curve},geometry=arrowGeometry(candidate);
    let cost=(Math.abs(curve)-1)*2.5;
    for(const t of samples) {
      const p=curveSample(candidate,geometry,t);
      for(const q of near) {
        const radius=q.el==='C'&&!q.charge&&!q.map&&!q.isotope?14:23;
        if(q.displayLabel||q.map||q.charge||q.isotope) {
          const half=Math.max(12,(q.displayLabel?.length??0)*5.2)+(q.map||q.charge?13:0);
          const gap=Math.hypot(Math.max(0,Math.abs(p.x-q.x)-half),Math.max(0,Math.abs(p.y-q.y)-17));
          cost+=Math.max(0,9-gap)*1.2;
        }
        cost+=Math.max(0,radius-Math.hypot(p.x-q.x,p.y-q.y))*.65;
      }
      for(const e of links) cost+=Math.max(0,9-pointOnSegment(p,g.atoms.get(e.a),g.atoms.get(e.b)))*.32;
      for(const q of occupied) cost+=Math.max(0,12-Math.hypot(p.x-q.x,p.y-q.y))*.3;
    }
    let index=0;
    if(pairs.length) {
      const t=Math.atan2(geometry.cy-a.y,geometry.cx-a.x);
      const scores=pairs.map(p=>Math.cos(p.angle-t));
      const alignment=Math.max(...scores);
      index=scores.indexOf(alignment);
      cost+=100*(1-alignment);
    }
    if(cost<lowest) {lowest=cost;best=candidate;bestIndex=index;}
  }
  const {nx,ny}=arrowGeometry(best),sign=Math.sign(best.curve);
  // Trim the visual endpoints, keeping their chemical attachments intact.
  const shift=(ref,distance)=>({...ref,dx:nx*sign*distance,dy:ny*sign*distance});
  const startRef=from.kind==='pair'?{...from,index:bestIndex}:shift(from,5);
  const endRef=shift(to,to.kind==='atom'?10:5);
  return item('arrow',a.x+(startRef.dx??0),a.y+(startRef.dy??0),{
    x2:b.x+endRef.dx,y2:b.y+endRef.dy,style:'curved',curve:best.curve,curveScale:best.curveScale,
    strokeSize:3,color:'#086d86',startRef,endRef
  });
}
// Canonical within one labelled skeleton. Never identify symmetry-related sites.
export function resonanceKey(d) {
  const atoms=d.atoms.map(a=>[a.id,a.el,a.isotope??0,a.map??0,a.charge,a.radical??0]);
  const bonds=d.bonds.map(b=>[...([b.a,b.b].sort()),b.order]);
  return JSON.stringify([atoms.map(a=>JSON.stringify(a)).sort(),bonds.map(b=>JSON.stringify(b)).sort()]);
}
export function sameNuclei(source,target) {
  if(source.atoms.length!==target.atoms.length||source.bonds.length!==target.bonds.length) return false;
  const g=graph(source),next=graph(target);
  if(g.atoms.size!==source.atoms.length||next.atoms.size!==target.atoms.length) return false;
  for(const a of source.atoms) {
    const z=next.atoms.get(a.id);
    if(!z||['el','isotope','map','x','y','radical'].some(k=>a[k]!==z[k])||
      JSON.stringify(a.xyz)!==JSON.stringify(z.xyz)||
      valence(a,g.adj.get(a.id)).h!==valence(z,next.adj.get(a.id)).h) return false;
  }
  const edges=new Map(source.bonds.map(b=>[b.id,b]));
  for(const b of target.bonds) {
    const old=edges.get(b.id);
    if(!old||old.a!==b.a||old.b!==b.b) return false;
    edges.delete(b.id);
  }
  return !edges.size;
}
function electronicChanges(before,after) {
  const g=graph(after),edges=new Map(after.bonds.map(b=>[b.id,b]));
  const charges=[],bonds=[];
  for(const a of before.atoms){
    const to=g.atoms.get(a.id).charge;
    if(to!==a.charge) charges.push({id:a.id,map:a.map,from:a.charge,to});
  }
  for(const b of before.bonds){
    const to=edges.get(b.id).order;
    if(to!==b.order) bonds.push({id:b.id,a:b.a,b:b.b,from:b.order,to});
  }
  return {charges,bonds};
}
export function generateResonance(source,{limit=64}={}) {
  limit=Number.isInteger(limit)?Math.max(1,Math.min(64,limit)):64;
  const base={...source,items:[]},original=graph(base),count=base.atoms.length;
  if(count>240||base.atoms.some(a=>a.radical)) return {forms:[],steps:[],directedSteps:[],limited:count>240,limits:count>240?['atoms']:[],unsupported:true,localized:false};
  const {cycles,limited:cycleLimit}=cyclesOf(base,original);
  const initial=localized(base,original,cycles);
  const seed=initial.copy,forms=[{document:seed,label:'Forme 0'}],steps=[],directedSteps=[],knownDirections=new Set();
  const baseCharges=seed.atoms.reduce((n,a)=>n+Math.abs(a.charge),0);
  const limits=new Set(cycleLimit?['cycles']:[]);
  const netCharge=d=>d.atoms.reduce((n,a)=>n+a.charge,0);
  const charge=netCharge(seed);
  const known=new Map([[resonanceKey(seed),0]]),knownSteps=new Set();
  let budget=4500;
  for(let n=0;n<forms.length;n++) {
    const doc=forms[n].document,g=graph(doc),edges=new Map(doc.bonds.map(b=>[b.id,b]));
    const connect=(label,edits)=>{
      if(--budget<0) {limits.add('budget');return;}
      const arrows=edits.map(([startRef,endRef])=>item('arrow',0,0,{style:'curved',startRef,endRef}));
      let next;
      try {next=electronProduct({...doc,items:arrows},new Set(arrows.map(a=>a.id)));} catch {return;}
      if(netCharge(next)!==charge||!sameNuclei(seed,next)||next.atoms.reduce((sum,a)=>sum+Math.abs(a.charge),0)>baseCharges+2) return;
      const after=graph(next);
      for(const a of next.atoms) {
        const prior=g.atoms.get(a.id),adj=after.adj.get(a.id);
        const beforeBond=g.adj.get(a.id).reduce((s,e)=>s+e.b.order,0),afterBond=adj.reduce((s,e)=>s+e.b.order,0);
        if(a.charge!==prior.charge||beforeBond!==afterBond) {
          const hydrogen=valence(a,adj).h,occupancy=afterBond+hydrogen;
          const free=pairsElectrons[a.el]-a.charge-occupancy;
          if(Math.abs(a.charge)>1||!Number.isInteger(free)||free<0||free%2||(['B','C','N','O','F'].includes(a.el)&&occupancy*2+free>8)) return;
        }
        // Keep hydrogens implicit when the new graph still infers the same count.
        if(prior.h==null&&a.h!=null&&valence({...a,h:null},adj).h===a.h) a.h=null;
      }
      const key=resonanceKey(next);
      let to=known.get(key);
      if(to===undefined) {
        if(forms.length>=limit) {limits.add('forms');return;}
        to=forms.length;known.set(key,to);forms.push({label:'Forme '+to,document:next});
      }
      const pair=n<to?n+':'+to:to+':'+n;
      const direction=n+':'+to;
      if(to!==n&&!knownDirections.has(direction)) {
        const routed=[];
        for(const [from,to] of edits) routed.push(routeArrow(doc,g,edges,from,to,routed));
        knownDirections.add(direction);
        const step={from:n,to,label,arrows:routed,changes:electronicChanges(doc,next)};directedSteps.push(step);
        if(!knownSteps.has(pair)) {knownSteps.add(pair);steps.push(step);}
      }
    };
    const br=b=>({kind:'bond',id:b.id}),ar=a=>({kind:'atom',id:a.id}),lp=a=>({kind:'pair',id:a.id,index:0});
    for(const a of doc.atoms) {
      if(budget<0) break;
      for(const {other,b} of g.adj.get(a.id)) {
        const center=g.atoms.get(other);
        if(b.order===1&&automaticLonePairs(a,g.adj.get(a.id))&&pairsElectrons[a.el]!=null) {
          if(center.charge===1&&['B','C','N','O'].includes(center.el)) connect('Donation vers un centre positif',[[lp(a),ar(center)]]);
          if(a.charge<0||a.charge===0&&['N','O','S','Se'].includes(a.el)) {
            for(const {other:id,b:pi} of g.adj.get(center.id)) {
              if(pi.order!==2||id===a.id) continue;
              const acceptor=g.atoms.get(id);
              if(pairsElectrons[acceptor.el]!=null) connect('Doublet conjugué et déplacement π',[[lp(a),ar(center)],[br(pi),ar(acceptor)]]);
            }
          }
        }
        if(b.order===2&&a.el==='C'&&['N','O','S'].includes(center.el)&&!a.charge&&!center.charge&&g.adj.get(a.id).every(e=>g.atoms.get(e.other).charge>=0)) {
          connect('Polarisation de la liaison π',[[br(b),ar(center)]]);
        }
        if(b.order===2&&!b.stereo) {
          for(const {other:id,b:neighbor} of g.adj.get(center.id)) {
            const c=g.atoms.get(id);
            if(neighbor.order===1&&c.charge===1&&['B','C','N','O'].includes(c.el)) connect('Déplacement π vers le centre positif',[[br(b),br(neighbor)]]);
          }
        }
      }
    }
    for(const ids of cycles) {
      if(budget<0) break;
      const bonds=ids.map(id=>edges.get(id));
      if(!bonds.every((b,i)=>[1,2].includes(b.order)&&b.order!==bonds[(i+1)%bonds.length].order)) continue;
      connect('Déplacement cyclique concerté',bonds.flatMap((b,i)=>b.order===2?[[br(b),br(bonds[(i+1)%bonds.length])]]:[]));
    }
    if(budget<0) break;
  }
  return {forms,steps,directedSteps,limited:limits.size>0,limits:[...limits],localized:initial.localized,unsupported:initial.unsupported};
}

// Prefer a simple path. On a fork, replay the shortest validated route
// to an unvisited contributor. Never invent the reverse of an electron move.
export function resonanceRoute(count,steps) {
  const edges=Array.from({length:count},()=>[]);
  for(const s of steps) edges[s.from].push(s);
  const seen=new Set([0]),path=[0];
  let best=[0],budget=3000;
  function search(n) {
    if(path.length>best.length) best=path.slice();
    const degree=i=>edges[i].filter(s=>!seen.has(s.to)).length;
    for(const {to} of edges[n].slice().sort((a,b)=>degree(a.to)-degree(b.to))) {
      if(best.length===count||--budget<0) return;
      if(seen.has(to)) continue;
      seen.add(to);path.push(to);search(to);path.pop();seen.delete(to);
    }
  }
  search(0);
  const visited=new Set(best),route=best.map(id=>({id}));
  while(visited.size<count) {
    const start=route.at(-1).id,queue=[[start]],marked=new Set([start]);
    let extension;
    for(const branch of queue) {
      if(!visited.has(branch.at(-1))) {extension=branch.slice(1);break;}
      for(const {to} of edges[branch.at(-1)]) if(!marked.has(to)) {
        marked.add(to);queue.push([...branch,to]);
      }
    }
    if(!extension) {
      const fork=steps.find(s=>visited.has(s.from)&&!visited.has(s.to));
      if(!fork) break;
      route.push({id:fork.from,restart:true});extension=[fork.to];
    }
    for(const id of extension) {route.push({id});visited.add(id);}
  }
  return route;
}

export function resonanceChain(pictures,steps) {
  const route=resonanceRoute(pictures.length,steps),numbers=new Map(),drawing=blank('Mésomérie');
  const cells=route.map(({id,restart},i)=>{
    if(!numbers.has(id)) numbers.set(id,numbers.size);
    const next=route[i+1];
    const move=next&&!next.restart&&steps.find(s=>s.from===id&&s.to===next.id);
    const picture={...pictures[id],items:move?.arrows??[]};
    return {picture,move,restart,number:numbers.get(id),box:getBounds(picture,0)};
  });
  const w=Math.max(100,...cells.map(c=>c.box.w))+64,h=Math.max(...cells.map(c=>c.box.h))+66;
  for(const [i,c] of cells.entries()) {
    const row=Math.floor(i/4),dir=row%2?-1:1;
    const x=(dir===1?i%4:3-i%4)*(w+82),y=row*(h+116);
    merge(drawing,c.picture,x,y);
    drawing.items.push(item('text',x,y+h/2,{text:(c.restart?'Reprise · ':'')+'Forme '+c.number,align:'middle',textSize:14}));
    if(!c.move) continue;
    const vertical=i%4===3;
    const ax=vertical?x:x+dir*(w/2+8),ay=vertical?y+h/2+34:y;
    drawing.items.push(item('arrow',ax,ay,{style:'resonance',x2:vertical?x:ax+dir*66,y2:vertical?ay+64:y}));
  }
  return {drawing,numbers,repeated:cells.length>numbers.size};
}

// Qualitative teaching filter, not an energy or population calculation.
export function simplifiedResonance(result) {
  const {forms,directedSteps}=result;
  if(forms.length<=2) return result;
  const stats=forms.map(({document:d},id)=>{
    const g=graph(d);
    let deficit=0,charges=0,polar=false;
    for(const a of d.atoms) {
      charges+=Math.abs(a.charge);
      if(a.charge<0&&['N','O','S','F','Cl','Br','I'].includes(a.el)) polar=true;
      if(!['B','C','N','O','F'].includes(a.el)) continue;
      const adj=g.adj.get(a.id);
      const shared=valence(a,adj).h+adj.reduce((n,e)=>n+e.b.order,0);
      deficit+=Math.max(0,8-(pairsElectrons[a.el]-a.charge+shared));
    }
    return {id,charges,deficit,polar};
  });
  const min=Math.min(...stats.map(s=>s.charges));
  const octet=Math.min(...stats.filter(s=>s.charges===min).map(s=>s.deficit));
  // Allow a donor/acceptor pair with complete octets. If that model
  // has no alternative, show carbonyl polarization and its conjugation.
  const primary=stats.filter(s=>s.deficit<=octet&&(s.charges===min||
    (min===0&&s.charges===2&&s.deficit===0)));
  const candidates=primary.some(s=>s.id!==0)?primary:
    stats.filter(s=>s.charges<=min+2&&s.polar);
  const rank=(a,b)=>a.deficit-b.deficit||a.charges-b.charges||Number(b.polar)-Number(a.polar)||a.id-b.id;
  // Breadth-first predecessors keep every selected form reachable from 0.
  const paths=new Map([[0,[0]]]);
  for(const [id,path] of paths) for(const step of directedSteps)
    if(step.from===id&&!paths.has(step.to)) paths.set(step.to,[...path,step.to]);
  const keep=new Set([0]);
  for(const {id} of candidates.sort(rank)) {
    const path=paths.get(id);
    if(path&&new Set([...keep,...path]).size<=8) for(const n of path) keep.add(n);
  }
  if(keep.size===1) {
    const next=stats.filter(s=>paths.get(s.id)?.length===2).sort(rank)[0];
    if(next) keep.add(next.id);
  }
  const ids=stats.filter(s=>keep.has(s.id)).map(s=>s.id);
  const remap=steps=>steps.filter(s=>keep.has(s.from)&&keep.has(s.to))
    .map(s=>({...s,from:ids.indexOf(s.from),to:ids.indexOf(s.to)}));
  const targets=new Set(candidates.map(s=>s.id));
  const selectionInfo={omitted:stats.filter(s=>!keep.has(s.id)).map(s=>s.id),
    intermediates:ids.flatMap((id,i)=>id&&!targets.has(id)&&ids.some(j=>j!==id&&paths.get(j)?.includes(id))?[i]:[])};
  return {...result,selectionInfo,forms:ids.map(i=>forms[i]),steps:remap(result.steps),directedSteps:remap(directedSteps)};
}
