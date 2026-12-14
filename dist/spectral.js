import {graph,valence} from './model.js';

export function tracePeaks(points,minima=false) {
  const sign=minima?-1:1,ys=points.map(([,v])=>v),threshold=.02*(Math.max(...ys)-Math.min(...ys));
  const candidates=[];
  for(let i=1;i<points.length-1;i++) {
    const [x,y]=points[i],left=points[i-1][1],right=points[i+1][1];
    if(sign*(y-left)<0||sign*(y-right)<=0) continue;
    const radius=Math.max(2,Math.min(15,Math.round(points.length/40)));
    const lo=points.slice(Math.max(0,i-radius),i).map(p=>sign*p[1]);
    const hi=points.slice(i+1,i+radius+1).map(p=>sign*p[1]);
    const prominence=sign*y-Math.max(Math.min(...lo),Math.min(...hi));
    if(prominence>0&&prominence>=threshold) candidates.push({x,y,prominence});
  }
  return candidates.sort((a,b)=>b.prominence-a.prominence||a.x-b.x).slice(0,30);
}

export function physicalNmr(doc) {
  const g=graph(doc);
  return doc.atoms.flatMap((atom,i)=>{
    if(atom.el!=='C') return [];
    const edges=g.adj.get(atom.id);
    const h=valence(atom,edges).h+edges.filter(l=>g.atoms.get(l.other).el==='H').length;
    return [{label:`C·${i+1}`,type:h===0?'C sans H':h===1?'CH':`CH${h}`,h}];
  });
}
