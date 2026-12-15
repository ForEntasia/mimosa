import {graph,valence,components,modeledValences,atomLabelHalf} from './model.js';
import {stereoDescriptors,analyzeStereo} from './stereo.js';
import {cycleAtoms,normalizeBonds} from './geometry.js';

export function checkDrawing(doc) {
  const issues=[],g=graph(doc),cells=new Map();
  const signs=new Set(doc.atoms.map(a=>Math.sign(a.charge)));
  const boxes=[];
  for(const [index,a] of doc.atoms.entries()) {
    const edges=g.adj.get(a.id),name=`${a.el}·${index+1}`;
    if(valence(a,edges).over) issues.push({ids:[a.id],text:`${name} · valence apparente dépassée`});
    if(!modeledValences.has(a.el)) issues.push({ids:[a.id],text:name+' · valence non évaluée'});
    if(a.displayLabel||a.abbreviation||a.charge||a.lonePairs||a.showCarbon||a.el!=='C') {
      const w=atomLabelHalf(a.displayLabel||a.abbreviation?.label||a.el)+(a.charge||a.lonePairs?10:2);
      boxes.push({a,w,h:a.charge||a.lonePairs?19:9,name});
    }
    if(!edges.length&&doc.atoms.length>1&&!(a.charge&&signs.has(-Math.sign(a.charge)))) issues.push({ids:[a.id],text:`${name} · atome isolé`});
    const i=Math.floor(a.x/12),j=Math.floor(a.y/12);
    for(let x=i-1;x<=i+1;x++) for(let y=j-1;y<=j+1;y++) for(const b of cells.get(`${x},${y}`)??[]) {
      if(issues.length>=300) break;
      if(Math.hypot(a.x-b.x,a.y-b.y)<8) issues.push({ids:[a.id,b.id],text:`${name} · chevauchement avec un atome voisin`});
    }
    const key=`${i},${j}`,group=cells.get(key)??[];
    group.push(a);cells.set(key,group);
    if(issues.length>=300) break;
  }
  // Inspect label envelopes and segments in drawing coordinates. Cap work on large imports.
  const strokes=[...doc.bonds.map(b=>({id:b.id,p:g.atoms.get(b.a),q:g.atoms.get(b.b)})),
    ...(doc.items??[]).filter(i=>i.type==='arrow').map(i=>({id:i.id,p:i,q:{x:i.x2,y:i.y2}}))];
  for(const t of doc.items??[]) if(t.type==='text') boxes.push({a:t,w:atomLabelHalf(t.text),h:t.textSize??12,name:'Texte'});
  let budget=500000;
  outer:for(const [i,{a,w,h,name}] of boxes.entries()){
    for(let j=0;j<i;j++){
      if(--budget<0||issues.length>=300) break outer;
      const b=boxes[j];
      if(Math.abs(a.x-b.a.x)<w+b.w&&Math.abs(a.y-b.a.y)<h+b.h)
        issues.push({ids:[a.id,b.a.id],text:name+' · étiquettes proches ou superposées'});
    }
    for(const {id,p,q} of strokes){
      if(--budget<0||issues.length>=300) break outer;
      if(p.id===a.id||q.id===a.id) continue;
      const x=q.x-p.x,y=q.y-p.y,t=Math.max(0,Math.min(1,((a.x-p.x)*x+(a.y-p.y)*y)/(x*x+y*y||1)));
      if(Math.abs(a.x-p.x-t*x)<w&&Math.abs(a.y-p.y-t*y)<h)
        issues.push({ids:[a.id,id],text:name+' · trait sur une étiquette à vérifier'});
    }
  }
  if(budget<0) issues.push({ids:[],text:'Contrôle de proximité partiel · sélectionner une zone plus petite.'});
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
  let kept=0,skipped=0;const reasons=[];
  for(const part of components(doc)) {
    if(ids&&!part.atoms.some(a=>ids.has(a.id))&&!part.bonds.some(b=>ids.has(b.id))) continue;
    if(!part.bonds.length) continue;
    if(part.atoms.length>250) {reasons.push('Plus de 250 atomes');skipped++;continue;}
    const before=stereoDescriptors(part),working=structuredClone(part);
    const movable=new Set(working.atoms.filter(a=>!ids||ids.has(a.id)).map(a=>a.id));
    if(ids) {
      for(const b of working.bonds) if(ids.has(b.id)) {movable.add(b.a);movable.add(b.b);}
      for(const id of cycleAtoms(working)) movable.delete(id);
    }
    if(!movable.size) {reasons.push('Cycle ou sites fixes');skipped++;continue;}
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
    if(!same(before.atoms,after.atoms)||!same(before.bonds,after.bonds)) {reasons.push('Configuration stéréochimique à préserver');skipped++;continue;}
    for(const [i,a] of part.atoms.entries()) {
      if(!movable.has(a.id)) continue;
      a.x=working.atoms[i].x;a.y=working.atoms[i].y;
    }
    kept++;
  }
  return {kept,skipped,reasons};
}
