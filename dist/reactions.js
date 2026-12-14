import {components,elements} from './model.js';
import {calculateOxidation} from './oxidation.js';
import {composition,detailedAnalysis} from './chemistry.js';

const abs=n=>n<0n?-n:n;
function gcd(a,b) { for(a=abs(a),b=abs(b);b;) [a,b]=[b,a%b]; return a; }
function primitive(row) {
  const d=row.reduce(gcd,0n);
  return d>1n?row.map(x=>x/d):row;
}
export function balance(reactants,products) {
  const all=[...reactants,...products];
  if(!reactants.length||!products.length||all.length>25) throw Error('Prévoir les deux côtés de la réaction, avec 25 espèces au maximum.');
  const keys=new Set(all.flatMap(a=>[...a.counts.keys()]));
  const rows=[...keys].map(el=>all.map((a,i)=>BigInt(a.counts.get(el)??0)*(i<reactants.length?1n:-1n)));
  rows.push(all.map((a,i)=>BigInt(a.charge)*(i<reactants.length?1n:-1n)));
  const pivots=[];
  for(let col=0;col<all.length&&pivots.length<rows.length;col++) {
    const rank=pivots.length;
    const index=rows.findIndex((r,i)=>i>=rank&&r[col]!==0n);
    if(index<0) continue;
    [rows[rank],rows[index]]=[rows[index],rows[rank]];
    const pivot=rows[rank];
    for(let i=0;i<rows.length;i++) if(i!==rank&&rows[i][col]!==0n) {
      const row=rows[i];
      rows[i]=primitive(row.map((v,k)=>v*pivot[col]-pivot[k]*row[col]));
    }
    pivots.push(col);
  }
  const free=all.map((_,i)=>i).filter(i=>!pivots.includes(i));
  if(!free.length) throw Error('Aucun bilan conservant les atomes et la charge pour ces espèces.');
  if(free.length>1) throw Error('Plusieurs bilans indépendants sont possibles. Fournis une liste plus précise d’espèces.');
  const f=free[0],coeff=all.map(()=>0n);
  let multiplier=1n;
  pivots.forEach((col,i)=>{const d=abs(rows[i][col]);multiplier=multiplier*d/gcd(multiplier,d);});
  coeff[f]=multiplier;
  pivots.forEach((col,i)=>{coeff[col]=(-rows[i][f]*multiplier)/rows[i][col];});
  if(coeff.some(n=>n<=0n)) throw Error('Le bilan exige un coefficient nul ou une espèce de l’autre côté.');
  const result=primitive(coeff);
  if(result.some(n=>n>1000000n)) throw Error('Les coefficients sont trop grands pour ce calculateur.');
  return result.map(Number);
}
export function formulaSpecies(input) {
  const label=input.trim();
  const normalized=label.replace(/[₀-₉]/g,ch=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(ch))
    .replace(/[−–]/g,'-');
  const match=normalized.match(/\^(\d+)?([+-])$|([+-])$/);
  let body=normalized,charge=0;
  if(match) {
    charge=(match[2]||match[3])==='-'?-1:1;
    charge*=Number(match[1]??1);
    body=body.slice(0,match.index);
  }
  if(Math.abs(charge)>99||!body||body.length>200) throw Error('Formule ou charge non prise en charge : '+label);
  if(body==='e'&&charge===-1) return {label,charge,counts:new Map(),mass:null};
  const counts=new Map();
  for(let part of body.split(/[·.]/)) {
    const leading=part.match(/^([1-9]\d*)/);
    const multiplier=Number(leading?.[1]??1);
    if(leading) part=part.slice(leading[0].length);
    const tokens=part.match(/[A-Z][a-z]?|[()\[\]]|\d+/g)??[];
    if(!tokens.length||tokens.join('')!==part) throw Error('Formule non reconnue : '+label);
    const stack=[{open:'',counts:new Map()}];
    const add=(dest,el,n)=>{
      const sum=(dest.get(el)??0)+n;
      if(!Number.isInteger(sum)||sum<1||sum>10000) throw Error('Indice hors limites : '+label);
      dest.set(el,sum);
    };
    for(let i=0;i<tokens.length;i++) {
      const token=tokens[i],next=tokens[i+1];
      if(token==='('||token==='[') { stack.push({open:token,counts:new Map()});continue; }
      const n=/^\d+$/.test(next??'')?Number(tokens[++i]):1;
      if(token===')'||token===']') {
        const top=stack.pop();
        if(top?.open!==(token===')'?'(':'[')||!top.counts.size) throw Error('Groupement non fermé : '+label);
        for(const [el,count] of top.counts) add(stack.at(-1).counts,el,count*n);
      } else {
        if(!Object.hasOwn(elements,token)) throw Error('Élément non pris en charge dans '+label);
        add(stack.at(-1).counts,token,n);
      }
    }
    if(stack.length!==1) throw Error('Groupement non fermé : '+label);
    for(const [el,n] of stack[0].counts) add(counts,el,n*multiplier);
  }
  const mass=[...counts].reduce((sum,[el,n])=>sum+elements[el][0]*n,0);
  return {label,charge,counts,mass};
}
export function textReaction(text) {
  const sides=text.trim().split(/\s*(?:→|->|=)\s*/);
  if(sides.length!==2) throw Error('Sépare les deux côtés par →, -> ou =, et les espèces par « espace + espace ».');
  return sides.map(side=>side.split(/\s+\+\s+/).map(formulaSpecies));
}
export function splitReactionDrawing(doc,arrowId=null) {
  const arrows=doc.items.filter(i=>i.type==='arrow'&&['forward','equilibrium','reverse'].includes(i.style));
  const a=arrowId?arrows.find(i=>i.id===arrowId):arrows.length===1?arrows[0]:null;
  if(!a) throw Error('Sélectionne la flèche d’une étape de réaction, ou utilise une seule flèche sur la page.');
  const dx=(a.x2-a.x)*(a.style==='reverse'?-1:1),dy=(a.y2-a.y)*(a.style==='reverse'?-1:1);
  const midX=(a.x+a.x2)/2,midY=(a.y+a.y2)/2;
  const length=Math.hypot(dx,dy);
  if(length<2) throw Error('La flèche doit avoir une longueur non nulle.');
  const sides=[[],[]];
  for(const molecule of components(doc)) {
    const distances=molecule.atoms.map(p=>((p.x-midX)*dx+(p.y-midY)*dy)/length);
    const side=distances.every(v=>v<0)?0:distances.every(v=>v>0)?1:null;
    if(side==null) throw Error('Une molécule chevauche le milieu de la flèche. Place chaque réactif et produit d’un seul côté.');
    sides[side].push({position:distances.reduce((x,y)=>x+y,0)/distances.length,document:molecule});
  }
  return {arrow:a,sides:sides.map(side=>side.sort((a,b)=>a.position-b.position))};
}
export function reactionFromDrawing(doc,arrowId=null) {
  return splitReactionDrawing(doc,arrowId).sides.map(side=>side.map(({document,position})=>{
    const analysis=detailedAnalysis(document);
    if(analysis.issues.length) throw Error('Vérifie les valences des espèces avant de calculer le bilan.');
    return {label:analysis.formula,charge:analysis.charge,counts:composition(document,true),mass:analysis.mass,position,document};
  }));
}
export function reactionTable(sides,coefficients,molAmounts) {
  const [reactants,products]=sides;
  const all=[...reactants,...products];
  if(molAmounts.length!==reactants.length||molAmounts.some(n=>n==null||!Number.isFinite(n)||n<0)) throw Error('Renseigne la quantité de chaque réactif, en mol.');
  const extents=molAmounts.map((n,i)=>n/coefficients[i]);
  const extent=Math.min(...extents);
  const limiting=extents.flatMap((v,i)=>Math.abs(v-extent)<=1e-10*Math.max(Math.abs(extent),1e-20)?[i]:[]);
  return {extent,limiting,rows:all.map((a,i)=>{
    const consumed=coefficients[i]*extent;
    const moles=i<reactants.length?Math.max(0,molAmounts[i]-consumed):consumed;
    return {moles,grams:a.mass==null?null:moles*a.mass};
  })};
}

const redoxWater='H2O',redoxProton='H+',redoxHydroxide='OH-',redoxElectron='e-';

function redoxEquation(terms) {
  const formatSide=sign=>[...terms].filter(([,n])=>n*sign>0n).map(([label,n])=>{
    const magnitude=abs(n);
    return (magnitude===1n?'':magnitude+' ')+label;
  }).join(' + ')||'∅';
  return formatSide(1n)+' → '+formatSide(-1n);
}

function redoxKey(species) {
  return JSON.stringify([species.charge,[...species.counts].sort(([a],[b])=>a.localeCompare(b))]);
}

export function redoxHalf(text,medium='acid') {
  const [left,right]=textReaction(text);
  if(left.length!==1||right.length!==1) throw Error('Saisis une espèce de chaque côté, par exemple MnO4^- → Mn^2+.');
  const [a,b]=[left[0],right[0]];
  if([a,b].some(s=>!s.counts.size)) throw Error('Saisis le couple sans électrons. Les e⁻ sont ajoutés automatiquement.');
  if(redoxKey(a)===redoxKey(b)) throw Error('Choisis deux espèces différentes.');
  const elements=new Set([...a.counts.keys(),...b.counts.keys()]);
  elements.delete('O');elements.delete('H');
  const reference=[...elements][0]??['O','H'].find(el=>a.counts.has(el)&&b.counts.has(el));
  let n=1n,m=1n;
  if(reference) {
    m=BigInt(a.counts.get(reference)??0);n=BigInt(b.counts.get(reference)??0);
    if(!n||!m||[...elements].some(el=>n*BigInt(a.counts.get(el)??0)!==m*BigInt(b.counts.get(el)??0))) {
      throw Error('Les éléments autres que O et H doivent se conserver avec les mêmes proportions des deux côtés.');
    }
    const divisor=gcd(n,m);n/=divisor;m/=divisor;
  }
  const terms=new Map(),normalLabel=species=>[redoxWater,redoxProton,redoxHydroxide].find(label=>
    redoxKey(formulaSpecies(label))===redoxKey(species))??species.label;
  const add=(label,value)=>terms.set(label,(terms.get(label)??0n)+value);
  add(normalLabel(a),n);add(normalLabel(b),-m);
  const steps=[{label:elements.size?'Conserver les éléments autres que O et H':'Poser les coefficients du couple',equation:redoxEquation(terms)}];
  const water=m*BigInt(b.counts.get('O')??0)-n*BigInt(a.counts.get('O')??0);
  add(redoxWater,water);
  steps.push({label:'Équilibrer les O avec H₂O',equation:redoxEquation(terms)});
  const proton=m*BigInt(b.counts.get('H')??0)-n*BigInt(a.counts.get('H')??0)-2n*water;
  add(redoxProton,proton);
  steps.push({label:'Équilibrer les H avec H⁺',equation:redoxEquation(terms)});
  const electrons=n*BigInt(a.charge)-m*BigInt(b.charge)+proton;
  if(!electrons) throw Error('Aucun électron échangé pour ce couple dans la transformation saisie.');
  add(redoxElectron,electrons);
  steps.push({label:'Équilibrer les charges avec e⁻',equation:redoxEquation(terms)});
  if(medium==='base') {
    const acid=terms.get(redoxProton)??0n;
    add(redoxProton,-acid);
    add(redoxWater,acid);
    add(redoxHydroxide,-acid);
    steps.push({label:'Ajouter OH⁻ pour neutraliser H⁺, puis simplifier H₂O',equation:redoxEquation(terms)});
  }
  return {terms,steps,electrons,equation:redoxEquation(terms)};
}

export function redoxCombine(first,second) {
  if(first.electrons*second.electrons>=0n) throw Error('Indique une oxydation et une réduction, en orientant chaque demi-équation dans le sens souhaité.');
  const divisor=gcd(first.electrons,second.electrons);
  const a=abs(second.electrons)/divisor,b=abs(first.electrons)/divisor;
  const combined=new Map();
  for(const [half,factor] of [[first,a],[second,b]]) for(const [label,n] of half.terms) {
    if(!n) continue;
    const key=redoxKey(formulaSpecies(label)),entry=combined.get(key)??{label,n:0n};
    entry.n+=factor*n;combined.set(key,entry);
  }
  const divisorTotal=[...combined.values()].reduce((d,entry)=>gcd(d,entry.n),0n);
  if(!divisorTotal) throw Error('Les deux demi-équations se compensent entièrement.');
  const terms=new Map([...combined.values()].map(({label,n})=>[label,n/divisorTotal]));
  return {factors:[a,b],electrons:abs(first.electrons*a),equation:redoxEquation(terms)};
}

export function mappedReactionChanges(doc,arrowId=null) {
  const sides=reactionFromDrawing(doc,arrowId);
  function collect(side) {
    const atoms=new Map(),edges=new Map();
    for(const {document} of side) {
      for(const row of calculateOxidation(document).rows) {
        const a=row.atom;
        if(!a.map) continue;
        if(atoms.has(a.map)) throw Error(`La correspondance ${a.map} est utilisée plusieurs fois du même côté.`);
        atoms.set(a.map,{el:a.el,isotope:a.isotope??0,value:row.value,charge:a.charge,id:a.id});
      }
      const byId=new Map(document.atoms.map(a=>[a.id,a.map]));
      for(const b of document.bonds) {
        const a=byId.get(b.a),z=byId.get(b.b);
        if(!a||!z) continue;
        edges.set([a,z].sort((a,b)=>a-b).join('–'),b.order);
      }
    }
    return {atoms,edges,total:side.reduce((n,r)=>n+r.document.atoms.length,0)};
  }
  const [before,after]=sides.map(collect);
  const shared=[...before.atoms.keys()].filter(k=>after.atoms.has(k)).sort((a,b)=>a-b);
  if(!shared.length) throw Error('Numérote les atomes correspondants avec l’outil Correspondance atomique (J).');
  const sites=[];
  for(const k of shared) {
    const a=before.atoms.get(k),b=after.atoms.get(k);
    if(a.el!==b.el||a.isotope!==b.isotope) throw Error(`La correspondance ${k} relie deux éléments ou isotopes différents.`);
    const delta=a.value===null||b.value===null?null:b.value-a.value;
    sites.push({k,el:a.el,from:a.value,to:b.value,delta,before:a.id,after:b.id});
  }
  const matches=new Set(shared.map(String)),bonds=[];
  for(const key of new Set([...before.edges.keys(),...after.edges.keys()])) {
    if(!key.split('–').every(k=>matches.has(k))) continue;
    const from=before.edges.get(key)??0,to=after.edges.get(key)??0;
    if(from!==to) bonds.push({key,from,to});
  }
  return {sites,bonds,unmapped:before.total+after.total-2*shared.length};
}
