import {graph,valence,analyze} from './model.js';
import {analyzeStereo} from './stereo.js';
import {matchGraph} from './catalog.js';
import {fromSmiles,fromMol} from './formats.js';
import {searchReference} from './referenceview.js';

export function fingerprint(doc) {
  const {adj}=graph(doc),result=new Set();
  const hash=s=>{
    let n=2166136261;
    for(let i=0;i<s.length;i++) n=Math.imul(n^s.charCodeAt(i),16777619);
    return n>>>0;
  };
  let values=new Map(doc.atoms.map(a=>[a.id,hash([a.el,a.charge,a.isotope??0,a.aromatic?1:0,valence(a,adj.get(a.id)).h].join(':'))]));
  for(let depth=0;depth<=2;depth++) {
    for(const value of values.values()) result.add(value);
    if(depth===2) break;
    values=new Map([...values].map(([id,node])=>[id,hash(node+'|'+adj.get(id)
      .map(({other,b})=>b.order+':'+values.get(other)).sort().join(','))]));
  }
  return result;
}
export function tanimoto(a,b) {
  let shared=0;
  for(const key of a) if(b.has(key)) shared++;
  return shared/(a.size+b.size-shared||1);
}

export async function searchStructures(query,{source='all',mode='sub',minimum=.35,cancelled=()=>false,progress=()=>{}}={}) {
  if(!query.atoms.length||query.atoms.length>60) throw Error('Sélectionne un motif de 1 à 60 atomes.');
  const rows=searchReference('',source);
  const hits=[],fp=mode==='similar'?fingerprint(query):null,formula=mode==='exact'?analyze(query).formula:null;
  let skipped=0;
  for(let start=0;start<rows.length;start+=48) {
    if(cancelled()) return null;
    for(const entry of rows.slice(start,start+48)) {
      if(formula&&entry.formula!==formula) continue;
      try {
        const d=fromSmiles(entry.smiles);
        const score=fp?tanimoto(fp,fingerprint(d)):matchGraph(query,d,mode==='exact')?1:0;
        if(score>=(fp?minimum:1)) hits.push({...entry,score});
      } catch { skipped++; }
    }
    progress(Math.min(start+48,rows.length),rows.length);
    await new Promise(resolve=>setTimeout(resolve,0));
  }
  return {hits:fp?hits.sort((a,b)=>b.score-a.score):hits,skipped};
}

export function compareMolecules(a,b) {
  if(!matchGraph(a,b,true)) return {kind:'connectivity',label:'Connectivités différentes'};
  const x=analyzeStereo(a),y=analyzeStereo(b);
  const unknown=report=>report.reports.some(r=>r.reason&&r.reason!=='equivalent');
  const sameBonds=(p,q)=>x.bonds.get(p.id)===y.bonds.get(q.id);
  if(matchGraph(a,b,true,(p,q)=>x.atoms.get(p.id)===y.atoms.get(q.id),sameBonds)) {
    if(unknown(x)||unknown(y)) return {kind:'uncertain',label:'Même connectivité, configuration partiellement indéterminée'};
    return {kind:'same',label:'Même structure et mêmes configurations détectées'};
  }
  if(unknown(x)||unknown(y)) return {kind:'uncertain',label:'Même connectivité, configuration partiellement indéterminée'};
  const flip={R:'S',S:'R'};
  if(x.atoms.size&&matchGraph(a,b,true,(p,q)=>flip[x.atoms.get(p.id)]===y.atoms.get(q.id),sameBonds)) {
    return {kind:'enantiomers',label:'Énantiomères selon les centres détectés'};
  }
  return {kind:'diastereomers',label:'Diastéréoisomères selon les centres et doubles liaisons détectés'};
}

export function readSdfCollection(text) {
  const blocks=text.replace(/\r/g,'').split(/^\$\$\$\$\s*$/m).filter(block=>block.trim());
  if(!blocks.length||blocks.length>200) throw Error('Cette importation accepte entre 1 et 200 entrées SDF.');
  const entries=[],errors=[];
  for(const [index,block] of blocks.entries()) {
    try {
      const match=/^M  END\b.*$/m.exec(block);
      if(!match) throw Error('Fin de structure M END absente.');
      const split=match.index+match[0].length;
      const document=fromMol(block.slice(0,split)),fields={};
      const tail=block.slice(split);
      for(const field of tail.matchAll(/^>\s*<([^>]+)>[^\n]*\n([\s\S]*?)(?=\n[ \t]*\n|\n>|(?![\s\S]))/gm)) {
        const key=field[1].trim().slice(0,64);
        if(key&&fields[key]===undefined) Object.defineProperty(fields,key,{value:field[2].trim().slice(0,2000),enumerable:true});
      }
      entries.push({name:document.title,document,fields});
    } catch(error) { errors.push(`Entrée ${index+1} · ${error.message}`); }
  }
  return {entries,errors};
}
