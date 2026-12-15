import {atomicNumbers,elements,graph,valence} from './model.js';

// IUPAC Blue Book P-92. This engine uses constitutional and isotopic
// comparisons. Auxiliary stereodescriptors and delocalized duplicate nodes
// require further sequence rules and are reported as unresolved.
const hydrogen={el:'H',isotope:null};
const node=(atom,extra={})=>({...extra,atom,z:atomicNumbers[atom.el],mass:atom.isotope??Math.round(elements[atom.el][0]),children:[]});
const compareNumber=(a,b)=>a-b;
const rules=[
  {id:'1a',label:'Numéro atomique Z',value:n=>n?.z??0},
  {id:'1b',label:'Distance de l’original à la racine',value:n=>n?.duplicateDepth==null?0:100-n.duplicateDepth},
  {id:'2',label:'Nombre de masse isotopique',value:n=>n?.duplicateDepth!=null?0:n?.mass??0}
];

function compareSpheres(left,right,rule,trace=false) {
  let front=[[left,right]],sphere=1;
  while(front.length) {
    const next=[];
    for(const [a,b,parent] of front) {
      const bothDuplicates=a?.duplicateDepth!=null&&b?.duplicateDepth!=null;
      const first=rule.id==='1b'&&!bothDuplicates?0:rule.value(a);
      const second=rule.id==='1b'&&!bothDuplicates?0:rule.value(b);
      // Keep ancestry only for the final adjacent comparisons, never for sorting.
      const step=trace?{left:a,right:b,parent}:null;
      if(first!==second||a?.blocked||b?.blocked) {
        const path=[];
        for(let n=step;n;n=n.parent) path.push({left:n.left,right:n.right});
        path.reverse();
        if(first===second) return {sign:0,blocked:true,sphere,path};
        return {sign:Math.sign(compareNumber(first,second)),sphere,rule:rule.id,first,second,left:a,right:b,path};
      }
      const l=a?.children??[],r=b?.children??[];
      for(let i=0;i<Math.max(l.length,r.length);i++) next.push([l[i],r[i],step]);
    }
    front=next;sphere++;
  }
  return {sign:0};
}
function compareBranches(a,b,max=rules.length) {
  for(const rule of rules.slice(0,max)) {
    const result=compareSpheres(a,b,rule);
    if(result.sign||result.blocked) return result;
  }
  return {sign:0};
}
function ligandTree(atom,root,g,budget) {
  if(!atom) return rules.map(()=>node(hydrogen,{implicit:true}));
  let remaining=2400;
  const path=new Map([[root.id,0]]);
  function unfold(center,parent,depth) {
    const branch=node(center);
    const links=g.adj.get(center.id),state=valence(center,links);
    const aromatic=links.filter(({b})=>b.order===1.5);
    // A carbon in a simple all-carbon aromatic ring contributes one duplicate carbon.
    const simpleAryl=aromatic.length===2&&center.el==='C'&&aromatic.every(e=>g.atoms.get(e.other).el==='C');
    if(--remaining<0||--budget.left<0||depth>48||aromatic.length&&!simpleAryl||state.over) {
      branch.blocked=true;
      return branch;
    }
    path.set(center.id,depth);
    for(const {b,other} of links) {
      const atom=g.atoms.get(other),previous=path.get(other);
      if(other!==parent) {
        branch.children.push(previous===undefined?unfold(atom,center.id,depth+1):
          node(atom,{duplicateDepth:previous,duplicate:'cycle'}));
      }
      for(let i=1;i<Math.floor(b.order);i++) branch.children.push(node(atom,{duplicateDepth:previous??depth+1,duplicate:'multiple'}));
    }
    if(simpleAryl) branch.children.push(node({el:'C'},{duplicateDepth:depth+1,duplicate:'multiple'}));
    path.delete(center.id);
    for(let i=0;i<state.h;i++) branch.children.push(node(hydrogen,{implicit:true}));
    return branch;
  }
  const tree=unfold(atom,root.id,1);
  // Each rule sees branches sorted only by that rule and the rules above it.
  function sorted(tree,count) {
    const children=tree.children.map(child=>sorted(child,count));
    children.sort((a,b)=>compareBranches(b,a,count).sign);
    return {...tree,children};
  }
  return rules.map((_,i)=>sorted(tree,i+1));
}

function rankLigands(entries,root,g,budget) {
  const values=entries.map(entry=>({...entry,trees:ligandTree(entry.atom,root,g,budget)}));
  const compare=(a,b,trace=false)=>{
    for(let i=0;i<rules.length;i++) {
      const result=compareSpheres(a.trees[i],b.trees[i],rules[i],trace);
      if(result.sign||result.blocked) return result;
    }
    return {sign:0};
  };
  values.sort((a,b)=>compare(b,a).sign);
  const comparisons=values.slice(0,-1).map((value,index)=>compare(value,values[index+1],budget.trace));
  const otherPairs=values.flatMap((left,i)=>values.slice(i+2).map(right=>compare(left,right)));
  const checks=[...comparisons,...otherPairs];
  const blocked=checks.some(c=>c.blocked);
  return {ligands:values.map((entry,i)=>({...entry,rank:i+1})),comparisons,
    reason:blocked?'branches':checks.some(c=>c.sign<=0)?'equivalent':null};
}

const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const minus=(a,b)=>a.map((v,i)=>v-b[i]);
const unit=v=>{
  const length=Math.hypot(...v);
  return length>1e-8?v.map(x=>x/length):null;
};

export function tetraProjection(a,order) {
  const vectors=order.map(({atom,bond})=>{
    if(!atom) return null;
    const dx=atom.x-a.x,dy=a.y-atom.y,len=Math.hypot(dx,dy);
    if(len<.01) return null;
    const z=bond.a===a.id?({up:1,down:-1}[bond.stereo]??0):0;
    return unit([dx/len,dy/len,z]);
  });
  if(order.some((x,i)=>x.atom&&!vectors[i])) return null;
  const generated=unit(vectors.reduce((v,p)=>p?minus(v,p):v,[0,0,0]));
  const [a1,a2,a3,a4]=vectors.map(v=>v??generated);
  if(!a4||!a1||!a2||!a3) return null;
  const towardsViewer=a4.map(v=>-v);
  const up=unit(a1.map((v,i)=>v-dot(a1,towardsViewer)*towardsViewer[i]));
  if(!up) return null;
  const right=cross(up,towardsViewer);
  const points=[a1,a2,a3].map(p=>unit([dot(p,right),-dot(p,up)]));
  if(points.some(p=>!p)) return null;
  // SVG coordinates have y increasing downward. Positive area is clockwise.
  const [p,q,r]=points;
  const area=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
  if(Math.abs(area)<.025) return null;
  return {descriptor:area>0?'R':'S',clockwise:area>0,points};
}
function endsOfAlkene(b,g) {
  const a=g.atoms.get(b.a),z=g.atoms.get(b.b);
  if(a.el!=='C'||z.el!=='C'||a.radical||z.radical||a.charge||z.charge) return null;
  return [a,z].map((center,index)=>{
    const edges=g.adj.get(center.id),other=index===0?z:a;
    if(valence(center,edges).over) return null;
    const connected=edges.filter(edge=>edge.other!==other.id);
    if(connected.some(({b})=>b.order!==1)) return null;
    const ligands=connected.map(({other,b})=>({atom:g.atoms.get(other),bond:b}));
    for(let i=0;i<valence(center,edges).h;i++) ligands.push({atom:null});
    return ligands.length===2?{center,ligands}:null;
  });
}
function alkeneProjection(left,right) {
  const dx=right.center.x-left.center.x,dy=right.center.y-left.center.y,len=Math.hypot(dx,dy);
  if(len<.01) return null;
  const side=({center,ranked})=>{
    const signs=ranked.ligands.map(({atom})=>atom?(dx*(atom.y-center.y)-dy*(atom.x-center.x))/len:null);
    if(signs.some(s=>s!==null&&Math.abs(s)<.1)||signs[0]*signs[1]>0) return 0;
    return Math.sign(signs[0]??-signs[1]);
  };
  const signs=[side(left),side(right)];
  if(signs.includes(0)) return null;
  return {descriptor:signs[0]===signs[1]?'Z':'E',signs};
}

export const stereoReasons={
  equivalent:'Le classement reste à égalité avec les règles constitutionnelles et isotopiques. Les ligands peuvent être équivalents ou nécessiter des règles CIP complémentaires.',
  branches:'La comparaison atteint une branche aromatique délocalisée, une valence incohérente ou la limite de calcul.',
  wedge:'La configuration spatiale est absente ou indéterminée. Ajoute un coin plein ou hachuré dont l’extrémité étroite est sur ce carbone.',
  unspecified:'La géométrie E/Z est indéterminée. Les coordonnées générées depuis un SMILES sans stéréochimie ne codent aucune configuration.',
  geometry:'La géométrie du dessin ne permet pas de lire la configuration. Vérifie l’orientation des liaisons et les chevauchements.'
};

export function analyzeStereo(doc,g=graph(doc),explain=true) {
  const atoms=new Map(),bonds=new Map(),reports=[],budget={trace:explain,left:explain?150000:50000};
  for(const a of doc.atoms) {
    const adj=g.adj.get(a.id);
    if(a.el!=='C'||a.radical||a.charge||a.aromatic||adj.length<3||adj.length>4||adj.some(({b})=>b.order!==1)) continue;
    const state=valence(a,adj);
    if(state.over||adj.length+state.h!==4||state.h>1) continue;
    const outgoing=adj.filter(({b})=>b.a===a.id&&b.stereo);
    const hasDepth=outgoing.some(({b})=>['up','down'].includes(b.stereo))&&!outgoing.some(({b})=>b.stereo==='either');
    if(!hasDepth&&!explain) continue;
    const entries=adj.map(({other,b})=>({atom:g.atoms.get(other),bond:b}));
    if(state.h) entries.push({atom:null});
    if(entries.filter(e=>!e.atom||e.atom.el==='H'&&(e.atom.isotope??1)===1).length>1) continue;
    const ranked=rankLigands(entries,a,g,budget);
    const projection=!ranked.reason&&hasDepth?tetraProjection(a,ranked.ligands):null;
    const reason=ranked.reason??(!hasDepth?'wedge':projection?null:'geometry');
    if(projection) atoms.set(a.id,projection.descriptor);
    if(explain) reports.push({kind:'tetra',id:a.id,center:a,ranked,projection,reason});
  }
  for(const b of doc.bonds) {
    if(b.order!==2||!explain&&(b.stereo||b.ezUnspecified)) continue;
    const ends=endsOfAlkene(b,g);
    if(!ends||ends.some(end=>!end)) continue;
    if(ends.some(({ligands})=>ligands.every(e=>!e.atom||e.atom.el==='H'&&(e.atom.isotope??1)===1))) continue;
    const sides=ends.map(({center,ligands})=>({center,ranked:rankLigands(ligands,center,g,budget)}));
    const problem=sides.find(({ranked})=>ranked.reason)?.ranked.reason;
    const projection=!problem&&!b.ezUnspecified&&!b.stereo?alkeneProjection(...sides):null;
    const reason=problem??(b.ezUnspecified||b.stereo?'unspecified':projection?null:'geometry');
    if(projection) bonds.set(b.id,projection.descriptor);
    if(explain) reports.push({kind:'alkene',id:b.id,bond:b,sides,projection,reason});
  }
  return {atoms,bonds,reports};
}
export function stereoDescriptors(doc,g=graph(doc)) {
  const {atoms,bonds}=analyzeStereo(doc,g,false);
  return {atoms,bonds};
}
