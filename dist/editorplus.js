import {graph,rotateItemGeometry} from './model.js';
import {analyzeStereo} from './stereo.js';
import {functionalGroups} from './chemistry.js';

export function polygonContains(point,polygon) {
  let inside=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++) {
    const a=polygon[j],b=polygon[i],dx=b.x-a.x,dy=b.y-a.y;
    const cross=dx*(point.y-a.y)-dy*(point.x-a.x);
    if(Math.abs(cross)<1e-8&&point.x>=Math.min(a.x,b.x)&&point.x<=Math.max(a.x,b.x)&&
      point.y>=Math.min(a.y,b.y)&&point.y<=Math.max(a.y,b.y)) return true;
    if((a.y>point.y)!==(b.y>point.y)&&point.x<(b.x-a.x)*(point.y-a.y)/(b.y-a.y)+a.x) inside=!inside;
  }
  return inside;
}

export function selectChemical(d,mode,value='') {
  const g=graph(d);
  switch(mode) {
    case 'element':return new Set(d.atoms.filter(a=>a.el===value).map(a=>a.id));
    case 'order':return new Set(d.bonds.filter(b=>b.order===Number(value)).map(b=>b.id));
    case 'charged':return new Set(d.atoms.filter(a=>a.charge!==0).map(a=>a.id));
    case 'aromatic':return new Set(d.atoms.filter(a=>a.aromatic||g.adj.get(a.id).some(({b})=>b.order===1.5)).map(a=>a.id));
    case 'groups':return new Set(functionalGroups(d).get(value)??[]);
    case 'stereo':return new Set(analyzeStereo(d,g).reports.filter(r=>!['branches','equivalent'].includes(r.reason)).map(r=>r.id));
    default:throw Error('Critère de sélection inconnu.');
  }
}

// The affine map is limited to positive uniform scales and rotations so it preserves handedness.
export function transformPrecisely(d,{dx=0,dy=0,angle=0,factor=1,pivot=null}={}) {
  if(![dx,dy,angle,factor].every(Number.isFinite)||factor<=0||factor>10) throw Error('Transformation numérique invalide.');
  const points=[...d.atoms,...d.items];
  if(!points.length) throw Error('Sélectionne des objets à transformer.');
  const center=pivot??{x:points.reduce((s,p)=>s+p.x,0)/points.length,y:points.reduce((s,p)=>s+p.y,0)/points.length};
  if(!Number.isFinite(center.x)||!Number.isFinite(center.y)) throw Error('Pivot invalide.');
  const radians=angle*Math.PI/180,c=Math.cos(radians)*factor,s=Math.sin(radians)*factor;
  const linear=(x,y)=>[c*x-s*y,s*x+c*y];
  const apply=(x,y)=>{
    const [a,b]=linear(x-center.x,y-center.y);
    return [a+center.x+dx,b+center.y+dy];
  };
  for(const a of d.atoms) {
    [a.x,a.y]=apply(a.x,a.y);
    if(a.pairAngles) a.pairAngles=a.pairAngles.map(t=>t==null?t:((t+radians)%(2*Math.PI)));
  }
  for(const i of d.items) {
    rotateItemGeometry(i,apply,angle,factor);
    for(const ref of [i.startRef,i.endRef]) if(ref&&(ref.dx!=null||ref.dy!=null)) {
      [ref.dx,ref.dy]=linear(ref.dx??0,ref.dy??0);
    }
    if(i.curveScale!=null) i.curveScale=Math.max(25,Math.min(190,i.curveScale*factor));
  }
}

export function alignBond(d,b,vertical=false) {
  const a=d.atoms.find(a=>a.id===b.a),z=d.atoms.find(a=>a.id===b.b);
  if(!a||!z||Math.hypot(a.x-z.x,a.y-z.y)<1e-8) throw Error('Liaison de référence invalide.');
  transformPrecisely(d,{angle:(vertical?90:0)-Math.atan2(z.y-a.y,z.x-a.x)*180/Math.PI,pivot:a});
}

export function topologicalDescriptors(doc) {
  const g=graph(doc);
  const heavy=doc.atoms.filter(atom=>atom.el!=='H');
  const degree=new Map(heavy.map(atom=>[atom.id,g.adj.get(atom.id).filter(n=>g.atoms.get(n.other).el!=='H').length]));
  const carbons=heavy.filter(atom=>atom.el==='C');
  const sp3=carbons.filter(atom=>!atom.aromatic&&!atom.charge&&!atom.radical&&
    g.adj.get(atom.id).every(({b})=>b.order===1)).length;
  return {heavy:heavy.length,hetero:heavy.length-carbons.length,
    fractionSp3:carbons.length?sp3/carbons.length:null,
    zagreb:[...degree.values()].reduce((sum,d)=>sum+d*d,0)};
}
