import {graph,valence,automaticLonePairs,item} from './model.js';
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
function electronArrow(doc,g,from,to,curve) {
  const edges=new Map(doc.bonds.map(b=>[b.id,b]));
  const point=ref=>{
    if(ref.kind!=='bond') return g.atoms.get(ref.id);
    const b=edges.get(ref.id),a=g.atoms.get(b.a),z=g.atoms.get(b.b);
    return {x:(a.x+z.x)/2,y:(a.y+z.y)/2};
  };
  const a=point(from),b=point(to);
  return item('arrow',a.x,a.y,{x2:b.x,y2:b.y,style:'curved',curve,startRef:from,endRef:to});
}
export function generateResonance(source,{limit=64}={}) {
  const base={...source,items:[]},original=graph(base),count=base.atoms.length;
  if(count>240||base.atoms.some(a=>a.radical)) return {forms:[],steps:[],limited:false,unsupported:true,localized:false};
  const {cycles,limited:cycleLimit}=cyclesOf(base,original);
  const initial=localized(base,original,cycles);
  const seed=initial.copy,forms=[{document:seed,label:'Forme 1'}],steps=[];
  const baseCharges=seed.atoms.reduce((n,a)=>n+Math.abs(a.charge),0);
  const stateKey=d=>d.atoms.map(a=>a.charge).join(',')+'|'+d.bonds.map(b=>b.order).join(',');
  const known=new Map([[stateKey(seed),0]]),knownSteps=new Set();
  let budget=4500,limited=cycleLimit;
  for(let n=0;n<forms.length;n++) {
    const doc=forms[n].document,g=graph(doc),edges=new Map(doc.bonds.map(b=>[b.id,b]));
    const connect=(label,edits)=>{
      if(--budget<0) {limited=true;return;}
      const arrows=edits.map(([from,to],i)=>electronArrow(doc,g,from,to,i%2?-.62:.62));
      let next;
      try {next=electronProduct({...doc,items:arrows},new Set(arrows.map(a=>a.id)));} catch {return;}
      if(next.bonds.length!==seed.bonds.length||next.atoms.reduce((sum,a)=>sum+Math.abs(a.charge),0)>baseCharges+2) return;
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
      const key=stateKey(next);
      let to=known.get(key);
      if(to===undefined) {
        if(forms.length>=limit) {limited=true;return;}
        to=forms.length;known.set(key,to);forms.push({label:'Forme '+(to+1),document:next});
      }
      const pair=n<to?n+':'+to:to+':'+n;
      if(to!==n&&!knownSteps.has(pair)) {knownSteps.add(pair);steps.push({from:n,to,label,arrows});}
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
        if(b.order===2&&a.el==='C'&&['N','O','S'].includes(center.el)&&!a.charge&&!center.charge) {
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
  return {forms,steps,limited,localized:initial.localized,unsupported:initial.unsupported};
}
