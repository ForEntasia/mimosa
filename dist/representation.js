import {graph,valence,abbreviationView} from './model.js';
import {nextBond} from './geometry.js';

// A stroke is a drawing instruction only. No atom, bond or persistent ID is created.
export function chemicalView(doc,mode,g=graph(doc),expand=false) {
  const aliases=new Map(),hydrogens=[],strokes=[];
  const folded=expand||mode==='developed'||!doc.atoms.some(a=>a.abbreviation)?null:abbreviationView(doc,g);
  const cells=new Map();
  function nearby(p,insert=false) {
    const x=Math.floor(p.x/48),y=Math.floor(p.y/48),key=x+':'+y;
    if(insert){
      if(!cells.has(key)) cells.set(key,[]);
      cells.get(key).push(p);
      return;
    }
    const result=[];
    for(let i=x-1;i<=x+1;i++) for(let j=y-1;j<=y+1;j++)
      result.push(...(cells.get(i+':'+j)??[]));
    return result;
  }
  if(mode==='developed') for(const a of doc.atoms) nearby(a,true);
  for(const a of doc.atoms){
    if(a.displayLabel) aliases.set(a.id,a.displayLabel);
    if(a.el==='H') continue;
    const adj=g.adj.get(a.id),neighbors=adj.map(e=>g.atoms.get(e.other));
    const count=valence(a,adj).h;
    hydrogens.push({id:a.id,count,fixed:a.h!=null,explicit:neighbors.filter(z=>z.el==='H').map(z=>z.id)});
    if(mode!=='developed'||!count) continue;
    const avoid=nearby(a);
    for(let i=0;i<count;i++){
      const end=nextBond(a,neighbors,{avoid,linear:!i&&adj.some(e=>e.b.order===3)});
      strokes.push({parent:a.id,x:end.x,y:end.y});
      neighbors.push(end);avoid.push(end);nearby(end,true);
    }
  }
  return {aliases,hydrogens,strokes,folded};
}
