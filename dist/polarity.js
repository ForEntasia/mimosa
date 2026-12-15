import {automaticLonePairs,components,graph,valence} from './model.js';
import {periodicBySymbol} from './periodic.js';

const radii={H:.31,B:.85,C:.76,N:.71,O:.66,F:.57,Si:1.11,P:1.07,S:1.05,Cl:1.02,Br:1.20,I:1.39,Xe:1.40,Se:1.20};
const bondLengths={'H-O':.958,'H-N':1.012,'C-H':1.09,'C-O-2':1.20,'C-N-3':1.16,'C-C-1.5':1.40};
const ringPositions=(n,z=0)=>Array.from({length:n},(_,i)=>[Math.cos(i*2*Math.PI/n),Math.sin(i*2*Math.PI/n),z]);
const plus=(a,b)=>a.map((x,i)=>x+b[i]);
const scale=(v,s)=>v.map(x=>s*x);
const norm=v=>Math.hypot(...v);

function length(a,b,order) {
  return bondLengths[[a,b].sort().join('-')+(order===1?'':'-'+order)] ??
    (radii[a]&&radii[b]?(radii[a]+radii[b])*(order===3?.85:order===2?.90:order===1.5?.95:1):null);
}

function localDirections(n,p,element) {
  const planar=ringPositions(3),axis=[[0,0,1],[0,0,-1]];
  const tetra=ringPositions(3,1/3).map(([x,y,z])=>[x*Math.sqrt(8/9),y*Math.sqrt(8/9),z]);
  if(n===4&&p===0) return [...tetra,axis[1]];
  if(n===3&&p===1) return tetra;
  if(n===3&&p===0) return planar;
  if(n===2&&(p===0||p===3)) return axis;
  if(n===2&&(p===1||p===2)) {
    const halfAngle=(p===1?120:element==='O'?104.5:109.47)*Math.PI/360;
    return [-1,1].map(s=>[s*Math.sin(halfAngle),0,Math.cos(halfAngle)]);
  }
  if(n===5&&p===0) return [...planar,...axis];
  if(n===4&&p===1) return [...planar.slice(0,2),...axis];
  if(n===3&&p===2) return [planar[0],...axis];
  if(n===6&&p===0) return [...ringPositions(4),...axis];
  if(n===5&&p===1) return [...ringPositions(4),axis[0]];
  if(n===4&&p===2) return ringPositions(4);
  return null;
}

function localGeometry(doc,g,implicit) {
  const center=doc.atoms.find(a=>g.adj.get(a.id).length===doc.atoms.length-1 &&
    doc.atoms.every(b=>b===a||g.adj.get(b.id).length===1&&!implicit.get(b.id)));
  if(!center||center.radical||doc.bonds.some(b=>b.order===1.5)) return null;
  const links=g.adj.get(center.id),count=implicit.get(center.id);
  const ligands=links.map(({other,b})=>({id:other,el:g.atoms.get(other).el,order:b.order}));
  for(let i=0;i<count;i++) ligands.push({id:hydrogenId(center.id,i),el:'H',order:1});
  if(!ligands.length) return null;
  const lengths=ligands.map(l=>length(center.el,l.el,l.order));
  const pairs=automaticLonePairs(center,links);
  if(ligands.length+pairs>=5&&new Set(ligands.map(l=>l.el+':'+l.order)).size>1) return null;
  const directions=ligands.length===1?[[1,0,0]]:localDirections(ligands.length,pairs,center.el);
  if(!directions||lengths.some(r=>r===null)) return null;
  return new Map([[center.id,[0,0,0]],...ligands.map((l,i)=>[l.id,scale(directions[i],lengths[i])])]);
}

function acyclicGeometry(doc,g,implicit) {
  if(doc.bonds.length!==doc.atoms.length-1||doc.bonds.some(b=>b.order===1.5||b.stereo)||
    doc.atoms.some(a=>a.radical)) return null;
  // Do not invent alkene stereochemistry or a conformation for an explicitly stereochemical drawing.
  if(doc.bonds.some(b=>b.order===2&&[b.a,b.b].every(id=>g.adj.get(id).some(l=>l.b!==b&&g.atoms.get(l.other).el!=='H')))) return null;
  const root=doc.atoms[0].id,coordinates=new Map([[root,[0,0,0]]]);
  const queue=[{id:root,parent:null,grandparent:null}];
  const unit=v=>scale(v,1/norm(v));
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const subtract=(a,b)=>plus(a,scale(b,-1));
  const frame=(along,reference)=>{
    let side=cross(along,reference);
    if(norm(side)<1e-6) side=cross(along,Math.abs(along[0])<.9?[1,0,0]:[0,1,0]);
    const y=unit(side);
    return [along,y,cross(along,y)];
  };
  const dot=(a,b)=>a.reduce((sum,n,i)=>sum+n*b[i],0);
  for(const {id,parent,grandparent} of queue) {
    const center=g.atoms.get(id),links=g.adj.get(id);
    const ligands=links.map(({other,b})=>({id:other,el:g.atoms.get(other).el,order:b.order}));
    for(let i=0;i<implicit.get(id);i++) ligands.push({id:hydrogenId(id,i),el:'H',order:1});
    if(ligands.length===0) return null;
    const pairs=automaticLonePairs(center,links);
    if(ligands.length+pairs>=5) return null;
    const dirs=ligands.length===1?[[1,0,0]]:localDirections(ligands.length,pairs,center.el);
    if(!dirs) return null;
    if(parent) {
      const i=ligands.findIndex(l=>l.id===parent);
      [ligands[0],ligands[i]]=[ligands[i],ligands[0]];
    }
    const p=coordinates.get(id);
    const local=frame(dirs[0],[0,0,1]);
    const global=parent?frame(unit(subtract(coordinates.get(parent),p)),
      grandparent?subtract(coordinates.get(grandparent),coordinates.get(parent)):[0,0,1]):local;
    for(const [i,l] of ligands.entries()) {
      if(l.id===parent) continue;
      const r=length(center.el,l.el,l.order);
      if(r===null) return null;
      const orientation=global.reduce((v,axis,k)=>plus(v,scale(axis,dot(local[k],dirs[i]))),[0,0,0]);
      coordinates.set(l.id,plus(p,scale(orientation,r)));
      if(g.atoms.has(l.id)) queue.push({id:l.id,parent:id,grandparent:parent});
    }
  }
  return coordinates;
}

const hydrogenId=(id,i)=>JSON.stringify([id,'H',i]);

function paulingValue(element) {
  const value=periodicBySymbol[element]?.en;
  return value==null||String(value).trim()===''||!Number.isFinite(Number(value))?null:Number(value);
}

export function partialCharges(doc,g=graph(doc)) {
  const implicit=new Map(doc.atoms.map(a=>[a.id,valence(a,g.adj.get(a.id)).h]));
  const rows=doc.atoms.map(a=>({atom:a,partial:0,implicit:implicit.get(a.id),hydrogen:null}));
  const rowById=new Map(rows.map(row=>[row.atom.id,row]));
  const links=doc.bonds.map(b=>({a:g.atoms.get(b.a),b:g.atoms.get(b.b),bond:b}));
  for(const row of rows) {
    for(let i=0;i<row.implicit;i++) links.push({a:row.atom,b:{id:hydrogenId(row.atom.id,i),el:'H'},bond:null,hIndex:i+1});
  }
  const dipoles=links.map(link=>{
    const {a,b,bond}=link;
    const enA=paulingValue(a.el),enB=paulingValue(b.el);
    const diff=enA===null||enB===null?NaN:enB-enA;
    // Pauling's empirical fraction of ionic character, used as an effective bond-charge model.
    const q=a.el===b.el?0:Number.isFinite(diff)?Math.sign(diff)*(-Math.expm1(-diff*diff/4)):null;
    const from=rowById.get(a.id),to=rowById.get(b.id);
    from.partial=from.partial===null||q===null?null:from.partial+q;
    if(to) to.partial=to.partial===null||q===null?null:to.partial-q;
    if(!bond) from.hydrogen=q===null?null:-q;
    return {...link,q,enA,enB,distance:null,debye:null,vector:null};
  });
  const partialTotal=dipoles.some(d=>d.q===null)?null:
    rows.reduce((sum,r)=>sum+r.partial+r.implicit*(r.hydrogen??0),0);
  return {rows,dipoles,partialTotal};
}

function triatomicAngle(dipoles,coords) {
  if(dipoles.length!==2) return null;
  const [first,second]=dipoles;
  const center=[first.a,first.b].find(a=>a===second.a||a===second.b);
  if(!center) return null;
  const [u,v]=dipoles.map(({a,b,distance})=>
    scale(plus(coords.get((a===center?b:a).id),scale(coords.get(center.id),-1)),1/distance));
  const cosine=u.reduce((sum,x,i)=>sum+x*v[i],0);
  return Math.acos(Math.max(-1,Math.min(1,cosine)))*180/Math.PI;
}

export function analyzePolarity(doc) {
  const g=graph(doc),charges=partialCharges(doc,g),{rows,dipoles}=charges;
  const implicit=new Map(rows.map(r=>[r.atom.id,r.implicit]));
  const result={...charges,angle:null,classification:'indéterminée',geometry:null,vector:null,debye:null,reason:''};
  if(!doc.atoms.length||components(doc,g).length!==1) {
    result.reason='Choisis une seule molécule connectée pour calculer son moment.';
  } else if(doc.atoms.reduce((sum,a)=>sum+(a.charge??0),0)!==0) {
    result.reason='Espèce chargée. Son moment dépend du choix de l’origine.';
  } else if(dipoles.some(d=>d.q===null)) {
    result.reason='Électronégativité de Pauling indisponible pour au moins une liaison.';
  } else if(doc.atoms.some(a=>a.charge)) {
    result.reason='Charges formelles internes. Il faut un modèle de densité électronique pour cette espèce.';
  } else {
    const actual=doc.atoms.every(a=>a.xyz)&&[...implicit.values()].every(h=>!h);
    const local=actual?null:localGeometry(doc,g,implicit);
    const coords=actual?new Map(doc.atoms.map(a=>[a.id,a.xyz])):local??acyclicGeometry(doc,g,implicit);
    // The usual benzene scaffold has an inversion center with H (or its isotopes) at every vertex.
    const benzene=doc.atoms.filter(a=>a.el==='C');
    const aromaticBenzene=benzene.length===6&&doc.atoms.every(a=>['C','H'].includes(a.el))&&benzene.every(a=>{
      const neighbors=g.adj.get(a.id);
      const ring=neighbors.filter(l=>g.atoms.get(l.other).el==='C');
      return ring.length===2 && (ring.every(l=>l.b.order===1.5)||ring[0].b.order+ring[1].b.order===3&&ring[0].b.order!==ring[1].b.order) &&
        neighbors.filter(l=>g.atoms.get(l.other).el==='H').length+implicit.get(a.id)===1;
    });
    if(coords&&[...coords.values()].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))&&dipoles.every(({a,b})=>norm(plus(coords.get(a.id),scale(coords.get(b.id),-1)))>1e-6)) {
      result.geometry=actual?'Coordonnées 3D du document':local?'Géométrie VSEPR idéalisée':'Un conformère acyclique idéalisé';
      // SI dipole points from negative to positive. 1 e⋅Å = 4.8032047 D.
      for(const d of dipoles) {
        const displacement=plus(coords.get(d.a.id),scale(coords.get(d.b.id),-1));
        d.distance=norm(displacement);
        d.vector=scale(displacement,4.8032047*d.q);
        d.debye=norm(d.vector);
      }
      result.angle=triatomicAngle(dipoles,coords);
      result.vector=dipoles.reduce((v,d)=>plus(v,d.vector),[0,0,0]);
    } else if(!coords&&(dipoles.every(d=>d.q===0)||aromaticBenzene)) {
      result.geometry=aromaticBenzene?'Symétrie du benzène':'Liaisons sans polarisation dans le modèle';
      result.vector=[0,0,0];
    }
    if(result.vector) {
      result.debye=norm(result.vector);
      result.classification=result.debye>=.05?'polaire':'apolaire dans le modèle';
    } else result.reason='Géométrie 3D insuffisante. Importe les coordonnées XYZ de la molécule avec ses hydrogènes explicites.';
  }
  return result;
}
