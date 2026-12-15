import {graph,valence} from './model.js';
import {analyzeStereo,stereoDescriptors} from './stereo.js';

function split(g,b) {
  const part=new Set([b.b]),queue=[b.b];
  for(const id of queue) for(const {other,b:edge} of g.adj.get(id)) {
    if(edge.id!==b.id&&!part.has(other)) {part.add(other);queue.push(other);}
  }
  return part.has(b.a)?null:part;
}
function reflect(d,g,b,part) {
  const a=g.atoms.get(b.a),z=g.atoms.get(b.b);
  const x=z.x-a.x,y=z.y-a.y,len=Math.hypot(x,y);
  if(len<.01) return false;
  const u=x/len,v=y/len;
  for(const id of part) {
    const p=g.atoms.get(id),dx=p.x-a.x,dy=p.y-a.y,k=2*(dx*u+dy*v);
    p.x=a.x+k*u-dx;p.y=a.y+k*v-dy;p.xyz=null;
  }
  for(const e of d.bonds) if(part.has(e.a)&&part.has(e.b)) {
    if(e.stereo==='up') e.stereo='down';
    else if(e.stereo==='down') e.stereo='up';
  }
  return true;
}
function checker(doc,g,index) {
  const edges=doc.atoms.map(a=>new Map(g.adj.get(a.id).map(e=>[index.get(e.other),e.b])));
  const compress=keys=>{
    const codes=new Map();
    return keys.map(k=>{if(!codes.has(k)) codes.set(k,codes.size);return codes.get(k);});
  };
  let color=compress(doc.atoms.map(a=>[a.el,a.isotope??0,a.charge,a.radical??0,valence(a,g.adj.get(a.id)).h].join(':')));
  for(let i=0;i<doc.atoms.length;i++) {
    const next=compress(edges.map((row,j)=>color[j]+'|'+[...row].map(([k,b])=>b.order+':'+color[k]).sort().join(',')));
    if(next.every((c,j)=>c===color[j])) break;
    color=next;
  }
  let budget=60000;
  return (left,right)=>{
    const used=new Set(),mapped=new Map();
    const options=doc.atoms.map((a,i)=>doc.atoms.flatMap((b,j)=>color[i]===color[j]&&left.atoms.get(a.id)===right.atoms.get(b.id)?[j]:[]));
    const order=options.map((_,i)=>i).sort((a,b)=>options[a].length-options[b].length||edges[b].size-edges[a].size);
    const visit=depth=>{
      if(--budget<0) return null;
      if(depth===order.length) return true;
      const i=order[depth];
      for(const j of options[i]) {
        if(used.has(j)) continue;
        if([...mapped].some(([a,b])=>{
          const e=edges[i].get(a),f=edges[j].get(b);
          return e?.order!==f?.order||left.bonds.get(e?.id)!==right.bonds.get(f?.id);
        })) continue;
        mapped.set(i,j);used.add(j);
        const hit=visit(depth+1);
        if(hit!==false) return hit;
        mapped.delete(i);used.delete(j);
      }
      return false;
    };
    return visit(0);
  };
}
export function generateStereoisomers(source,limit=64) {
  const seed=structuredClone({...source,items:[]}),g=graph(seed),forms=[];
  let duplicates=0,examined=0,unresolved=0,failed=0,symmetryLimited=false;
  if(seed.atoms.length>180) return {forms,count:0,limited:true,duplicates,examined};
  const units=[];
  for(const r of analyzeStereo(seed,g).reports) {
    if(r.kind==='tetra'&&!r.ranked.reason) units.push({id:r.id,options:['R','S']});
    else if(r.kind==='alkene'&&r.sides.every(s=>!s.ranked.reason)) {
      const part=split(g,r.bond);
      if(!part) unresolved++;
      else units.push({id:r.id,part,options:['E','Z']});
    } else if(r.reason!=='equivalent') unresolved++;
  }
  const count=units.length,total=2**count;
  if(!count) return {forms,count,unresolved,duplicates,examined};
  const alkene=new Set(units.filter(u=>u.part).map(u=>u.id));
  const tetra=new Set(units.filter(u=>!u.part).map(u=>u.id));
  for(const b of seed.bonds) {
    if(alkene.has(b.id)) {delete b.ezUnspecified;b.stereo='';}
    else if(tetra.has(b.a)) b.stereo='';
  }
  const index=new Map(seed.atoms.map((a,i)=>[a.id,i])),same=checker(seed,g,index),previous=[];
  for(let n=0;n<Math.min(total,limit);n++) {
    examined++;
    const assignment=units.map((u,i)=>u.options[Math.floor(n/2**i)%2]);
    const d=structuredClone(seed),f=graph(d),fb=new Map(d.bonds.map(b=>[b.id,b]));
    let valid=true;
    for(const [i,u] of units.entries()) if(u.part) {
      const now=stereoDescriptors(d,f).bonds.get(u.id);
      if(!now||now!==assignment[i]&&!reflect(d,f,fb.get(u.id),u.part)) {valid=false;break;}
    }
    if(!valid) {failed++;continue;}
    for(const [i,u] of units.entries()) if(!u.part) {
      const candidates=[...f.adj.get(u.id)].filter(e=>!e.b.stereo)
        .sort((a,b)=>f.adj.get(a.other).length-f.adj.get(b.other).length);
      let placed=false;
      for(const {b} of candidates) {
        if(b.a!==u.id) [b.a,b.b]=[b.b,b.a];
        b.stereo='up';
        const now=stereoDescriptors(d,f).atoms.get(u.id);
        if(!now) { b.stereo='';continue; }
        b.stereo=now===assignment[i]?'up':'down';placed=true;break;
      }
      if(!placed) {valid=false;break;}
    }
    const current=stereoDescriptors(d,f);
    if(!valid||!units.every((u,i)=>(u.part?current.bonds:current.atoms).get(u.id)===assignment[i])) {failed++;continue;}
    const signature=assignment.slice().sort().join('');
    let duplicate=false;
    for(const old of previous) if(old.signature===signature) {
      const result=same(old.current,current);
      if(result===null) {symmetryLimited=true;break;}
      if(result) {duplicate=true;break;}
    }
    if(duplicate) {duplicates++;continue;}
    const label=units.map((u,i)=>{
      if(!u.part) return 'C'+(index.get(u.id)+1)+' '+assignment[i];
      const b=fb.get(u.id);
      return 'C'+(index.get(b.a)+1)+'=C'+(index.get(b.b)+1)+' '+assignment[i];
    }).join(' · ');
    forms.push({document:d,label});previous.push({signature,current});
  }
  return {forms,count,theoretical:total,duplicates,examined,unresolved,failed,limited:total>limit,symmetryLimited};
}
