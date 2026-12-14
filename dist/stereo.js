import {atomicNumbers,graph,valence} from './model.js';

const defaultIsotope={H:1,Li:7,Be:9,B:11,C:12,N:14,O:16,F:19,Ne:20,Na:23,Mg:24,Al:27,Si:28,P:31,S:32,
  Cl:35,Ar:40,K:39,Ca:40,Ti:48,V:51,Cr:52,Mn:55,Fe:56,Co:59,Ni:58,Cu:63,Zn:64,As:75,Se:80,Br:79,
  Kr:84,Sr:88,Mo:98,Pd:106,Ag:107,Cd:114,Sn:120,I:127,Xe:132,Ba:138,W:184,Pt:195,Au:197,Hg:202,Pb:208,Bi:209};
const priorityOf=a=>[atomicNumbers[a.el],a.isotope??defaultIsotope[a.el]];
const ligand=(atom,root,g)=>{
  if(!atom) return {head:[1,1],shell:[]};
  const adj=g.adj.get(atom.id),shell=[];
  for(const {other,b} of adj) {
    if(b.order===1.5) return null;
    const a=g.atoms.get(other);
    const copies=b.order-(other===root.id?1:0);
    for(let i=0;i<copies;i++) shell.push(priorityOf(a));
  }
  for(let i=0;i<valence(atom,adj).h;i++) shell.push([1,1]);
  shell.sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
  return {head:priorityOf(atom),shell};
};
function rank(left,right) {
  const compared=left.head[0]-right.head[0]||left.head[1]-right.head[1];
  if(compared) return compared;
  const length=Math.max(left.shell.length,right.shell.length);
  for(let i=0;i<length;i++) {
    const a=left.shell[i]??[0,0],b=right.shell[i]??[0,0];
    const result=a[0]-b[0]||a[1]-b[1];
    if(result) return result;
  }
  return 0;
}
function ranked(ligands,root,g) {
  const ranked=ligands.map(entry=>({...entry,priority:ligand(entry.atom,root,g)}));
  if(ranked.some(x=>x.priority==null)) return null;
  ranked.sort((a,b)=>rank(b.priority,a.priority));
  return ranked.some((x,i)=>i>0&&rank(ranked[i-1].priority,x.priority)===0)?null:ranked;
}
const cross=(x1,y1,x2,y2)=>x1*y2-y1*x2;
export function stereoDescriptors(doc,g=graph(doc)) {
  const atoms=new Map(),bonds=new Map();
  for(const b of doc.bonds) {
    if(b.order!==2||b.stereo) continue;
    const a=g.atoms.get(b.a),z=g.atoms.get(b.b);
    if(a.el!=='C'||z.el!=='C') continue;
    const dx=z.x-a.x,dy=z.y-a.y,len=Math.hypot(dx,dy);
    if(len<.01) continue;
    const side=(node,other)=>{
      const adj=g.adj.get(node.id);
      if(valence(node,adj).over) return 0;
      const connected=adj.filter(({other:id})=>id!==other.id);
      if(connected.some(({b})=>b.order!==1||b.stereo)) return 0;
      const entries=connected.map(({other})=>({atom:g.atoms.get(other)}));
      const implicit=valence(node,adj).h;
      for(let i=0;i<implicit;i++) entries.push({atom:null});
      if(entries.length!==2) return 0;
      const order=ranked(entries,node,g);
      if(!order) return 0;
      const signs=order.map(({atom})=>atom?cross(dx,dy,atom.x-node.x,atom.y-node.y)/len:null);
      if(signs.some(s=>s!==null&&Math.abs(s)<.1)||signs[0]*signs[1]>0) return 0;
      return Math.sign(signs[0]??-signs[1]);
    };
    const left=side(a,z),right=side(z,a);
    if(left&&right) bonds.set(b.id,left===right?'Z':'E');
  }
  for(const a of doc.atoms) {
    if(a.el!=='C'||a.radical||a.charge) continue;
    const adj=g.adj.get(a.id);
    const h=valence(a,adj).h;
    if(adj.length+h!==4||h>1||adj.some(({b})=>b.order!==1)) continue;
    const wedges=adj.filter(({b})=>b.stereo);
    if(wedges.length!==1||wedges[0].b.a!==a.id||!['up','down'].includes(wedges[0].b.stereo)) continue;
    const entries=adj.map(({other,b})=>({atom:g.atoms.get(other),depth:{up:1,down:-1}[b.stereo]??0}));
    if(h) entries.push({atom:null,depth:0});
    const order=ranked(entries,a,g);
    if(!order) continue;
    const vectors=order.map(({atom,depth})=>{
      if(!atom) return null;
      const dx=atom.x-a.x,dy=a.y-atom.y,len=Math.hypot(dx,dy);
      return len>0?[dx/len,dy/len,depth]:null;
    });
    if(order.some((x,i)=>x.atom&&!vectors[i])) continue;
    const generated=vectors.reduce((v,p)=>p?v.map((x,k)=>x-p[k]):v,[0,0,0]);
    const [u,v,w,t]=vectors.map(p=>p??generated);
    const diff=p=>p.map((x,i)=>x-t[i]);
    const A=diff(u),B=diff(v),C=diff(w);
    const determinant=A[0]*(B[1]*C[2]-B[2]*C[1])+A[1]*(B[2]*C[0]-B[0]*C[2])+A[2]*(B[0]*C[1]-B[1]*C[0]);
    if(Math.abs(determinant)>.01) atoms.set(a.id,determinant<0?'R':'S');
  }
  return {atoms,bonds};
}
