import {prepa} from './prepa.js';
import {pubchemData} from './pubchem.js';
import {referenceData} from './reference.js';

export const referenceSources={prepa:'Prépa · acides, bases, solvants et réactifs',essential:'Les essentiels',esol:'ESOL · Delaney',nci:'NCI · RDKit',pubchem:'PubChem · ChEDL'};
const sourceOrder=Object.keys(referenceSources);
const sources={...referenceData,prepa,pubchem:pubchemData};
const entries=[];
const french=new Map([
  ['vanillin','vanilline'],['melatonin','mélatonine'],['serotonin','sérotonine'],
  ['epinephrine','adrénaline'],['norepinephrine','noradrénaline'],['curcumin','curcumine'],
  ['capsaicin','capsaïcine'],['retinol','rétinol; vitamine A'],['alpha-tocopherol','alpha-tocophérol; vitamine E'],
  ['nicotinic acid','acide nicotinique; niacine; vitamine B3'],['folic acid','acide folique; vitamine B9'],
  ['oleic acid','acide oléique'],['malic acid','acide malique'],['stearic acid','acide stéarique'],
  ['butyric acid','acide butyrique'],['l-glutamic acid','acide glutamique'],
  ['adipic acid','acide adipique'],['glutaric acid','acide glutarique'],['azelaic acid','acide azélaïque'],
  ['zinc oxide','oxyde de zinc'],['magnesium oxide','oxyde de magnésium'],['titanium dioxide','dioxyde de titane'],
  ['methyl salicylate','salicylate de méthyle'],['ethyl acrylate','acrylate d’éthyle'],
  ['hydrogen sulfide','sulfure d’hydrogène'],['penicillin g','pénicilline G'],
  ['creatine','créatine'],['adenosine','adénosine'],['cortisone','cortisone'],
  ['cholesterol','cholestérol'],['theobromine','théobromine'],['theophylline','théophylline']
]);

export function foldReference(value) {
  return String(value??'').normalize('NFKD').replace(/\p{Diacritic}/gu,'').toLowerCase()
    .replace(/[’‘]/g,"'").replace(/[‐‑–—−]/g,'-').trim();
}

function buildIndex() {
  for(const source of sourceOrder) {
    for(const [id,name,formula,smiles,extra] of sources[source]) {
      const pub=source==='pubchem',cas=pub?extra:'';
      const aliases=pub?(french.get(name)??''):extra;
      const label=foldReference(name),rawFormula=foldReference(formula);
      const aliasKeys=foldReference(aliases).split(';').map(a=>a.trim()).filter(Boolean);
      const searchable=[label,...aliasKeys,rawFormula,foldReference(smiles),pub?'cid '+id+' '+cas:id].join(' ');
      entries.push({source,id,name,formula,smiles,aliases,cas,aliasKeys,label,rawFormula,searchable});
    }
  }
}

export const referenceCount=Object.values(sources).reduce((sum,rows)=>sum+rows.length,0);

export function searchReference(query='',source='all') {
  if(!entries.length) buildIndex();
  const cid=String(query).trim().match(/^(?:pubchem\s*)?cid[:\s]*(\d+)$/i);
  if(cid) return source==='all'||source==='pubchem'?entries.filter(e=>e.source==='pubchem'&&e.id===cid[1]):[];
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
    if(entry.label===text||entry.rawFormula===text||entry.aliasKeys.includes(text)||entry.cas===text) return 0;
    if(entry.label.startsWith(text)) return 1;
    return 2;
  };
  return hits.sort((a,b)=>rank(a)-rank(b)||sourceOrder.indexOf(a.source)-sourceOrder.indexOf(b.source));
}
