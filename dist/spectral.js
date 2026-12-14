import {graph,valence} from './model.js';

export function tracePeaks(points,minima=false) {
  const sign=minima?-1:1;
  let min=Infinity,max=-Infinity;
  for(const [,v] of points) {min=Math.min(v,min);max=Math.max(v,max);}
  const threshold=.02*(max-min);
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

export function correlationPeaks(text) {
  const lines=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!x.startsWith('#'));
  if(!lines.length||lines.length>2001) throw Error('Colle de 1 à 2 000 corrélations.');
  const points=[];
  for(const [index,line] of lines.entries()) {
    const cells=line.split(line.includes(';')?';':line.includes('\t')?'\t':',').map(s=>s.trim());
    if(index===0&&/^(x|f2|ppm2|δ2)$/i.test(cells[0])&&/^(y|f1|ppm1|δ1)$/i.test(cells[1])) continue;
    if(cells.length<2||cells.length>4||!cells[0]||!cells[1]) throw Error(`Ligne ${index+1} : deux déplacements, une intensité et un libellé facultatifs.`);
    const [x,y,intensity]=[cells[0],cells[1],cells[2]||'1'].map(s=>Number(s.replace(',','.')));
    if(![x,y,intensity].every(Number.isFinite)) throw Error(`Ligne ${index+1} : coordonnées ou intensité invalides.`);
    points.push({x,y,intensity,label:(cells[3]??'').slice(0,120)});
  }
  if(!points.length) throw Error('Aucun pic trouvé.');
  return points;
}
