import {imageSvg} from './render.js';
import {detailedAnalysis} from './chemistry.js';
import {calculateOxidation} from './oxidation.js';
import {analyzePolarity} from './polarity.js';
import {stereoDescriptors} from './stereo.js';
import {formulaSpecies} from './reactions.js';

const escape=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const number=n=>n===null?'Indéterminé':n.toLocaleString('fr-FR',{maximumFractionDigits:4});
function species(text) {
  const match=/^([1-9]\d*)\s+(.+)$/.exec(text.trim());
  const label=match?match[2]:text.trim();
  return {coefficient:match?match[1]:'',species:formulaSpecies(label)};
}
export function equationText(text,format) {
  const source=text.trim().replace(/\s*(?:→|->|=)\s*/g,' → ');
  const sides=source.split(' → ').map(side=>side.split(/\s+\+\s+/).map(species));
  if(sides.length>2||sides.some(side=>!side.length)) throw Error('Saisis une formule ou une seule équation.');
  const convert=({coefficient,species:{label,charge}})=>{
    const bare=charge?label.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻]$|\^(\d+)?[+−–-]$|[+−–-]$/,''):label;
    const normalized=bare.replace(/[₀-₉]/g,ch=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(ch));
    const q=charge?`${Math.abs(charge)>1?Math.abs(charge):''}${charge>0?'+':'-'}`:'';
    if(format==='latex') return (coefficient?coefficient+' ':'')+normalized+(q?'^{'+q+'}':'');
    const tokens=normalized.match(/[A-Za-z]+\d*|[()[\]\u00b7.]\d*|\d+/g)??[];
    const math=tokens.map(token=>{
      const m=/^(.*?)(\d+)$/.exec(token);
      if(!m||!m[1]) return /^\d+$/.test(token)?token:`"${token}"`;
      return `"${m[1]}"_{${m[2]}}`;
    }).join(' ');
    return (coefficient?coefficient+' ~ ':'')+`{${math}}`+(q?`^{"${q}"}`:'');
  };
  if(format==='latex') return '\\ce{'+sides.map(side=>side.map(convert).join(' + ')).join(' -> ')+'}';
  return sides.map(side=>side.map(convert).join(' + ')).join(' rightarrow ');
}

export function moleculeReport(doc,options={}) {
  const d=detailedAnalysis(doc),ox=calculateOxidation(doc),polar=analyzePolarity(doc),st=stereoDescriptors(doc);
  const image=imageSvg(doc,false,{...options,expandAbbreviations:true});
  const metrics=[
    ['Formule',d.formula],['Masse molaire',number(d.mass)+' g/mol · '+d.massNote],['Charge',number(d.charge)],
    ['Masse isotopique de référence',number(d.exactMass)+' Da'],['Indice d’insaturation',number(d.dbe)],
    ['Polarité (modèle)',polar.classification],['Moment dipolaire',polar.debye===null?'Indéterminé · '+polar.reason:`${number(polar.debye)} D · ${polar.geometry}`]
  ];
  const table=(headers,data)=>`<table><thead><tr>${headers.map(h=>`<th>${escape(h)}</th>`).join('')}</tr></thead><tbody>${data.map(row=>`<tr>${row.map(c=>`<td>${escape(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const stereochemistry=doc.atoms.flatMap((a,i)=>st.atoms.has(a.id)?[[`${a.el}·${i+1}`,st.atoms.get(a.id)]]:[]);
  for(const [id,value] of st.bonds) {
    const b=doc.bonds.find(b=>b.id===id);
    stereochemistry.push([['a','b'].map(key=>doc.atoms.findIndex(a=>a.id===b[key])+1).join('–'),value]);
  }
  return `<!doctype html><html lang="fr"><meta charset="utf-8"><title>${escape(doc.title)}</title>
  <style>body{font:15px system-ui;margin:32px auto;max-width:780px;padding:0 12px;color:#213245}svg{max-width:100%;height:auto}table{border-collapse:collapse;width:100%}td,th{padding:5px 8px;border-bottom:1px solid #d5dee4;text-align:left}h2{font-size:1.15rem}@media print{body{margin:0}}</style>
  <h1>${escape(doc.title)}</h1>${image.svg}<h2>Propriétés</h2>${table(['Propriété','Valeur'],metrics)}
  <h2>Nombres d’oxydation moyens</h2>${table(['Élément','Effectif','Moyenne'],ox.averages.map(a=>[a.element,a.count,number(a.mean)]))}
  <h2>Stéréodescripteurs</h2>${stereochemistry.length?table(['Site','Configuration'],stereochemistry):'<p>Aucun descripteur attribué.</p>'}
  <p>Résultats d’Mimosa. Les valeurs modélisées dépendent du graphe et de la géométrie fournis.</p></html>`;
}
