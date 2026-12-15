import {graph,components} from './model.js';

// Symmetric Jacobi eigensolver, with the largest off-diagonal entry as pivot.
function diagonalize(matrix) {
  const n=matrix.length,a=matrix.map(r=>[...r]),v=matrix.map((r,i)=>r.map((_,j)=>i===j?1:0));
  for(let step=0;step<80*n*n;step++) {
    let p=0,q=1,big=0;
    for(let i=0;i<n;i++) for(let j=i+1;j<n;j++) {
      if(Math.abs(a[i][j])>big) {big=Math.abs(a[i][j]);p=i;q=j;}
    }
    if(big<1e-11) return a.map((r,i)=>({lambda:r[i],coefficients:v.map(row=>row[i])}));
    const theta=.5*Math.atan2(2*a[p][q],a[q][q]-a[p][p]),c=Math.cos(theta),s=Math.sin(theta);
    const x=a[p][p],y=a[q][q],z=a[p][q];
    a[p][p]=c*c*x-2*s*c*z+s*s*y;
    a[q][q]=s*s*x+2*s*c*z+c*c*y;
    a[p][q]=a[q][p]=0;
    for(let i=0;i<n;i++) {
      if(i!==p&&i!==q) {
        const u=a[i][p],w=a[i][q];
        a[p][i]=a[i][p]=c*u-s*w;
        a[q][i]=a[i][q]=s*u+c*w;
      }
      const u=v[i][p],w=v[i][q];
      v[i][p]=c*u-s*w;v[i][q]=s*u+c*w;
    }
  }
  throw Error('La diagonalisation n’a pas convergé.');
}

export function huckel(doc,alpha=0,beta=-1,oxygen=null) {
  const g=graph(doc);
  const carbonyl=a=>a.el==='O'&&g.adj.get(a.id).length===1&&g.adj.get(a.id).some(e=>e.b.order===2&&g.atoms.get(e.other).el==='C');
  if(oxygen&&(!Number.isFinite(oxygen.h)||Math.abs(oxygen.h)>10||!(oxygen.k>0&&oxygen.k<=10))) throw Error('Paramètres C=O hors limites.');
  if(!oxygen&&doc.atoms.some(carbonyl)) throw Error('Choisis le modèle C=O pour inclure l’oxygène nº '+(doc.atoms.findIndex(carbonyl)+1)+'.');
  const atoms=doc.atoms.filter(a=>(a.el==='C'||oxygen&&carbonyl(a))&&g.adj.get(a.id).some(({b})=>b.order===1.5||b.order===2));
  if(atoms.length<2||atoms.length>24||![alpha,beta].every(Number.isFinite)||beta>=0||Math.abs(alpha)>1e6||Math.abs(beta)>1e6) {
    throw Error('Choisis 2 à 24 carbones π, un α fini et un β négatif.');
  }
  const ids=new Map(atoms.map((a,i)=>[a.id,i]));
  const bonds=doc.bonds.filter(b=>ids.has(b.a)&&ids.has(b.b));
  if(doc.atoms.some(a=>a.charge||a.radical)||atoms.some(a=>g.adj.get(a.id).filter(({b})=>b.order===2).length>1||
    g.adj.get(a.id).some(({b,other})=>b.order>=1.5&&!ids.has(other)))||
    components({atoms,bonds}).length!==1) {
    throw Error('Choisis un seul système π carboné neutre et connecté, sans cumulène ni hétéroatome lié par liaison multiple.');
  }
  const matrix=atoms.map(()=>Array(atoms.length).fill(0));
  for(const [i,a] of atoms.entries()) if(a.el==='O') matrix[i][i]=oxygen.h;
  for(const b of bonds) {
    const i=ids.get(b.a),j=ids.get(b.b);
    matrix[i][j]=matrix[j][i]=atoms[i].el==='O'||atoms[j].el==='O'?oxygen.k:1;
  }
  const levels=diagonalize(matrix).map(level=>({...level,energy:alpha+beta*level.lambda})).sort((a,b)=>b.lambda-a.lambda);
  let electrons=atoms.length;
  for(let i=0;i<levels.length;) {
    let j=i+1;
    while(j<levels.length&&Math.abs(levels[i].lambda-levels[j].lambda)<1e-8) j++;
    const used=Math.min(electrons,2*(j-i));
    for(let k=i;k<j;k++) levels[k].occupation=used/(j-i);
    electrons-=used;i=j;
  }
  const population=atoms.map((_,i)=>levels.reduce((sum,o)=>sum+o.occupation*o.coefficients[i]**2,0));
  const indices=bonds.map(b=>({a:ids.get(b.a),b:ids.get(b.b),value:levels.reduce((sum,o)=>
    sum+o.occupation*o.coefficients[ids.get(b.a)]*o.coefficients[ids.get(b.b)],0)}));
  const ho=levels.findLastIndex(o=>o.occupation>0),bv=levels.findIndex(o=>o.occupation<2);
  return {atoms,levels,population,indices,ho,bv,gap:bv<0?null:levels[bv].energy-levels[ho].energy,
    energy:levels.reduce((sum,o)=>sum+o.occupation*o.energy,0)};
}

export function energyGroups(result) {
  const groups=[];
  for(const [i,l] of result.levels.entries()) {
    const last=groups.at(-1);
    if(last&&Math.abs(last.lambda-l.lambda)<1e-8) last.indices.push(i);
    else groups.push({lambda:l.lambda,energy:l.energy,indices:[i]});
  }
  return groups;
}

export function orbitalProfile(result,index,phase=1) {
  const level=result.levels[index];
  if(!Number.isInteger(index)||!level||![1,-1].includes(phase)) throw Error('Niveau ou phase invalide.');
  const coefficients=level.coefficients.map(c=>phase*c);
  const weights=coefficients.map(c=>c*c);
  const crossings=result.indices.filter(({a,b})=>Math.abs(coefficients[a])>1e-9&&
    Math.abs(coefficients[b])>1e-9&&coefficients[a]*coefficients[b]<0).map(({a,b})=>[a,b]);
  return {energy:level.energy,occupation:level.occupation,coefficients,weights,crossings};
}
