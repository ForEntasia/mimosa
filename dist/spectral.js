import {matchGraph} from './catalog.js';
import {intervalArea} from './chromatography.js';
import {graph,valence,nmrShift} from './model.js';

export function tracePeaks(points,minima=false,minimum=.02,limit=30) {
  const sign=minima?-1:1;
  let min=Infinity,max=-Infinity;
  for(const [,v] of points) {min=Math.min(v,min);max=Math.max(v,max);}
  const threshold=minimum*(max-min);
  const candidates=[];
  for(let i=1;i<points.length-1;i++) {
    const [x,y]=points[i],left=points[i-1][1],right=points[i+1][1];
    if(sign*(y-left)<0||sign*(y-right)<=0) continue;
    const radius=Math.max(2,Math.min(15,Math.round(points.length/40)));
    const lo=points.slice(Math.max(0,i-radius),i).map(p=>sign*p[1]);
    const hi=points.slice(i+1,i+radius+1).map(p=>sign*p[1]);
    const prominence=sign*y-Math.max(Math.min(...lo),Math.min(...hi));
    if(prominence>0&&prominence>=threshold) candidates.push({x,y,prominence});
  }
  return candidates.sort((a,b)=>b.prominence-a.prominence||a.x-b.x).slice(0,limit);
}

// Equivalence of graph sites, independent of the empirical shift model.
export function carbonEnvironments(doc){
  const groups=[];
  if(doc.atoms.length>60) throw Error('Équivalence topologique limitée à 60 atomes.');
  for(const [i,a] of doc.atoms.entries()){
    if(a.el!=='C') continue;
    const match=groups.find(row=>matchGraph(doc,doc,true,(x,y)=>x.id!==a.id||y.id===row[0].id));
    const site={id:a.id,index:i+1};
    if(match) match.push(site);else groups.push([site]);
  }
  return groups;
}
export function physicalNmr(doc) {
  const g=graph(doc);
  return doc.atoms.flatMap((atom,i)=>{
    if(atom.el!=='C') return [];
    const edges=g.adj.get(atom.id);
    const h=valence(atom,edges).h+edges.filter(l=>g.atoms.get(l.other).el==='H').length;
    const [proton,carbon]=nmrShift(atom,edges,g);
    return [{proton,carbon,label:`C·${i+1}`,type:h===0?'C sans H':h===1?'CH':`CH${h}`,h}];
  });
}

export function correlationPeaks(text) {
  const lines=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!x.startsWith('#'));
  if(!lines.length||lines.length>2001) throw Error('Colle de 1 à 2 000 corrélations.');
  const points=[];
  for(const [index,line] of lines.entries()) {
    const cells=line.split(line.includes(';')?';':line.includes('\t')?'\t':',').map(s=>s.trim());
    if(index===0&&/^(x|f2|ppm2|δ2)$/i.test(cells[0])&&/^(y|f1|ppm1|δ1)$/i.test(cells[1])) continue;
    if(cells.length<2||cells.length>4||!cells[0]||!cells[1]) throw Error(`Ligne ${index+1} : deux déplacements, une intensité et un libellé facultatifs.`);
    const [x,y,intensity]=[cells[0],cells[1],cells[2]||'1'].map(s=>Number(s.replace(',','.')));
    if(![x,y,intensity].every(Number.isFinite)) throw Error(`Ligne ${index+1} : coordonnées ou intensité invalides.`);
    points.push({x,y,intensity,label:(cells[3]??'').slice(0,120)});
  }
  if(!points.length) throw Error('Aucun pic trouvé.');
  return points;
}

// Points are sorted by the importers. Reversing a plot never changes the data.
export function spectrumInfo(raw,choice='auto',{limit=30,minimum=.02}={}) {
  const {points,xUnit='',yUnit='',kind=''}=raw;
  const unit=xUnit.toUpperCase().replace(/\s/g,'');
  const axes={
    ir:['IR','Nombre d’onde (cm⁻¹)','Transmittance'],
    absorbance:['IR','Nombre d’onde (cm⁻¹)','Absorbance'],
    nmr:['RMN','Déplacement (ppm)','Intensité'],
    ms:['Masse','m/z','Intensité']
  };
  const declared=/NMR|RMN/i.test(kind)?'nmr':/MASS/i.test(kind)?'ms':/INFRARED|\bIR\b/i.test(kind)?'ir':null;
  const family=unit==='PPM'?'nmr':unit==='M/Z'?'ms':
    /^(1\/CM|CM\^?-1|CM⁻¹|WAVENUMBERS)$/.test(unit)?'ir':null;
  if(unit&&!family) throw Error('Unité non prise en charge. Convertis l’axe en ppm, cm⁻¹ ou m/z avant import.');
  const ordinate=/ABSORB/i.test(yUnit)?'absorbance':/TRANSMIT|^%T$/i.test(yUnit)?'ir':null;
  const type=choice!=='auto'?choice:ordinate??([family,declared].find(t=>t&&t!=='ir'));
  if(!axes[type]) throw Error('Précise le type de spectre et son ordonnée. Unités ou métadonnées manquantes.');
  const expected=type==='absorbance'?'ir':type;
  if([family,declared].some(t=>t&&t!==expected)||ordinate&&ordinate!==type)
    throw Error('Type de spectre incompatible avec les unités ou les métadonnées.');
  if(points.length<2||points.some(([x,y],i)=>!Number.isFinite(x)||!Number.isFinite(y)||(i&&x<=points[i-1][0])))
    throw Error('Axe incomplet ou abscisses répétées. Vérifie les points.');
  const warnings=[];
  if(!unit||!yUnit) warnings.push('Unité ou ordonnée absente. Vérifie les axes supposés avant interprétation.');
  if(raw.samples>points.length) warnings.push('Trace incomplète. Des points manquent, intégration désactivée.');
  const [label,x,yName]=axes[type];
  const y=yUnit&&yUnit.toLowerCase()!==yName.toLowerCase()?yName+' ('+yUnit+')':yName;
  const segments=[];
  let start=0;
  for(const gap of raw.missing??[]) {
    let end=start;
    while(end<points.length&&points[end][0]<gap) end++;
    if(end>start) segments.push(points.slice(start,end));
    start=end;
  }
  if(start<points.length) segments.push(points.slice(start));
  if(!Number.isInteger(limit)||limit<1||limit>2000||!Number.isFinite(minimum)||minimum<0||minimum>1) throw Error('Seuil ou nombre de pics incorrect.');
  const candidates=raw.peakTable?points.map(([x,y])=>({x,y})):segments.flatMap(part=>tracePeaks(part,type==='ir',minimum,Infinity))
    .sort((a,b)=>b.prominence-a.prominence||a.x-b.x);
  const peaks=raw.peakTable?candidates:candidates.slice(0,limit);
  const origin='Import '+('samples' in raw?'JCAMP-DX':'CSV/TSV');
  return {type,label,x,y,peaks,discarded:candidates.length-peaks.length,segments,origin,reverse:type!=='ms',warning:warnings.join(' ')};
}

export const zoneArea=intervalArea;

export function nmrCandidates(doc,nucleus) {
  const proton=nucleus==='H';
  return physicalNmr(doc).filter(c=>!proton||c.h).map(c=>{
    const ppm=proton?c.proton:c.carbon;
    const tolerance=proton ? .4 : 8;
    return {ppm,lo:ppm-tolerance,hi:ppm+tolerance,label:c.label+' · '+c.type+' ≈ '+ppm+' ± '+tolerance+' ppm (indicatif)'};
  });
}
