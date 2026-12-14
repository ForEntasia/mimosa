import {components,elements} from './model.js';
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
export function reactionFromDrawing(doc,arrowId=null) {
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
    const analysis=detailedAnalysis(molecule);
    if(analysis.issues.length) throw Error('Vérifie les valences des espèces avant de calculer le bilan.');
    sides[side].push({label:analysis.formula,charge:analysis.charge,counts:composition(molecule,true),mass:analysis.mass,
      position:distances.reduce((x,y)=>x+y,0)/distances.length});
  }
  return sides.map(side=>side.sort((a,b)=>a.position-b.position));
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
