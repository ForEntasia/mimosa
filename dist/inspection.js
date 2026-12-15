import {graph,valence,components} from './model.js';
import {stereoDescriptors,analyzeStereo} from './stereo.js';
import {cycleAtoms,normalizeBonds} from './geometry.js';

export function checkDrawing(doc) {
  const issues=[],g=graph(doc),cells=new Map();
  for(const [index,a] of doc.atoms.entries()) {
    const edges=g.adj.get(a.id),name=`${a.el}·${index+1}`;
    if(valence(a,edges).over) issues.push({ids:[a.id],text:`${name} · valence apparente dépassée`});
    if(!edges.length&&doc.atoms.length>1) issues.push({ids:[a.id],text:`${name} · atome isolé`});
    const i=Math.floor(a.x/12),j=Math.floor(a.y/12);
    for(let x=i-1;x<=i+1;x++) for(let y=j-1;y<=j+1;y++) for(const b of cells.get(`${x},${y}`)??[]) {
      if(issues.length>=300) break;
      if(Math.hypot(a.x-b.x,a.y-b.y)<8) issues.push({ids:[a.id,b.id],text:`${name} · chevauchement avec un atome voisin`});
    }
    const key=`${i},${j}`,group=cells.get(key)??[];
    group.push(a);cells.set(key,group);
    if(issues.length>=300) break;
  }
  if(issues.length<300) for(const report of analyzeStereo(doc,g).reports) {
    if(['wedge','unspecified','geometry'].includes(report.reason)) {
      issues.push({ids:[report.id],text:report.kind==='tetra'?'Carbone tétraédrique · configuration à préciser':'Double liaison · géométrie à préciser'});
    }
    if(issues.length>=300) break;
  }
  return issues;
}

export function cleanDrawing(doc,ids=null) {
  const same=(a,b)=>a.size===b.size&&[...a].every(([id,label])=>b.get(id)===label);
  let kept=0,skipped=0;
  for(const part of components(doc)) {
    if(ids&&!part.atoms.some(a=>ids.has(a.id))&&!part.bonds.some(b=>ids.has(b.id))) continue;
    if(!part.bonds.length) continue;
    if(part.atoms.length>250) {skipped++;continue;}
    const before=stereoDescriptors(part),working=structuredClone(part);
    const movable=new Set(working.atoms.filter(a=>!ids||ids.has(a.id)).map(a=>a.id));
    if(ids) {
      for(const b of working.bonds) if(ids.has(b.id)) {movable.add(b.a);movable.add(b.b);}
      for(const id of cycleAtoms(working)) movable.delete(id);
    }
    if(!movable.size) {skipped++;continue;}
    normalizeBonds(working,movable);
    const g=graph(working),direct=new Set(working.bonds.map(b=>[b.a,b.b].sort().join('\u0000')));
    for(let pass=0;pass<12;pass++) {
      for(const [i,a] of working.atoms.entries()) for(const b of working.atoms.slice(i+1)) {
        const dx=b.x-a.x||.001,dy=b.y-a.y,d=Math.hypot(dx,dy);
        if(d>22||direct.has([a.id,b.id].sort().join('\u0000'))) continue;
        const k=(22-d)*.13/d;
        if(movable.has(a.id)) {a.x-=dx*k;a.y-=dy*k;}
        if(movable.has(b.id)) {b.x+=dx*k;b.y+=dy*k;}
      }
    }
    const after=stereoDescriptors(working,g);
    if(!same(before.atoms,after.atoms)||!same(before.bonds,after.bonds)) {skipped++;continue;}
    for(const [i,a] of part.atoms.entries()) {
      if(!movable.has(a.id)) continue;
      a.x=working.atoms[i].x;a.y=working.atoms[i].y;
    }
    kept++;
  }
  return {kept,skipped};
}
