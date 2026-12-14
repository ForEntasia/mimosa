import {referenceData} from './reference.js';

export const referenceSources={essential:'Les essentiels',esol:'ESOL · Delaney',nci:'NCI · RDKit'};
const sourceOrder=Object.keys(referenceSources);
const entries=[];

export function foldReference(value) {
  return String(value??'').normalize('NFKD').replace(/\p{Diacritic}/gu,'').toLowerCase()
    .replace(/[’‘]/g,"'").replace(/[‐‑–—−]/g,'-').trim();
}

for(const source of sourceOrder) {
  for(const [id,name,formula,smiles,aliases] of referenceData[source]) {
    const label=foldReference(name),rawFormula=foldReference(formula);
    const searchable=[label,foldReference(aliases),rawFormula,foldReference(smiles),foldReference(id)].join(' ');
    entries.push({source,id,name,formula,smiles,aliases,label,rawFormula,searchable});
  }
}

export const referenceCount=entries.length;

export function searchReference(query='',source='all') {
  const tokens=foldReference(query).split(/\s+/).filter(Boolean);
  const hits=entries.filter(entry=>(source==='all'||entry.source===source)&&tokens.every(token=>entry.searchable.includes(token)));
  if(!tokens.length) return hits;
  const text=tokens.join(' ');
  // A recognized formula is matched as a whole, not as the prefix of a larger formula.
  const possibleFormula=String(query??'').normalize('NFKC').trim();
  if(tokens.length===1&&(/^[A-Z][A-Z0-9]*$/.test(possibleFormula)||/^[A-Za-z]+\d[A-Za-z0-9]*$/.test(possibleFormula))) {
    const exact=hits.filter(entry=>entry.rawFormula===text);
    if(exact.length) return exact;
  }
  const rank=entry=>{
    if(entry.label===text||entry.rawFormula===text||foldReference(entry.aliases).split(';').some(a=>a.trim()===text)) return 0;
    if(entry.label.startsWith(text)) return 1;
    return 2;
  };
  return hits.sort((a,b)=>rank(a)-rank(b)||sourceOrder.indexOf(a.source)-sourceOrder.indexOf(b.source));
}
