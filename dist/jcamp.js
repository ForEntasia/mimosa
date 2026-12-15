// The one-block JCAMP-DX profiles implemented here follow the IR 4.24 line syntax.
const affn=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]\d+)?/;
const maxPoints=100000;
const compressedGroups=[
  ['@ABCDEFGHI','a','i','absolute'],
  ['%JKLMNOPQR','j','r','difference'],
  [' STUVWXYZs',null,null,'duplicate']
];

function tokens(text) {
  const values=[];
  let i=0;
  while(i<text.length) {
    if(/[\s,;]/.test(text[i])) {i++;continue;}
    const code=text[i],tail=text.slice(i+1).match(/^\d*/)[0];
    if(code==='?') {values.push({kind:'missing'});i++;continue;}
    let found=false;
    for(const [positive,first,last,kind] of compressedGroups) {
      const index=positive.indexOf(code);
      const negative=first&&code>=first&&code<=last?code.charCodeAt(0)-first.charCodeAt(0)+1:0;
      if(index<0&&!negative) continue;
      values.push({kind,value:Number(String(negative||index)+tail)*(negative?-1:1)});
      i+=tail.length+1;found=true;break;
    }
    if(found) continue;
    const match=text.slice(i).match(affn);
    if(!match) throw Error(`Donnée JCAMP-DX non reconnue près de « ${text.slice(i,i+12)} ».`);
    values.push({kind:'absolute',value:Number(match[0])});i+=match[0].length;
  }
  return values;
}

const numeric=(headers,key,fallback)=>{
  if(!headers.has(key)) return fallback;
  const n=Number(headers.get(key));
  if(!Number.isFinite(n)) throw Error(`En-tête ${key} invalide.`);
  return n;
};
const close=(a,b,tolerance)=>Math.abs(a-b)<=tolerance;

export function spectralBlocks(text){
  const blocks=text.replace(/\r/g,'').split(/(?=^##TITLE\s*=)/im)
    .filter(t=>/^##(?:XYDATA|XYPOINTS|PEAK\s*TABLE)\s*=/im.test(t));
  if(!blocks.length) return [text];
  return blocks.map(t=>t.replace(/(^##END\s*=.*$)[\s\S]*/im,'$1'));
}
export function readJcamp(text) {
  const headers=new Map(),lines=[];
  let peakTable=false,mode=null,ended=false,indata=false;
  for(const raw of text.replace(/^\uFEFF/,'').split(/\r?\n/)) {
    const line=raw.split('$$')[0].trim();
    if(!line) continue;
    if(!line.startsWith('##')) {if(indata) lines.push(line);continue;}
    const marker=line.indexOf('=');
    const label=(marker<0?line.slice(2):line.slice(2,marker)).toUpperCase().replace(/[\s_-]/g,'');
    const value=marker<0?'':line.slice(marker+1).trim();
    if(label==='END') {ended=true;indata=false;continue;}
    if(ended) throw Error('Les fichiers JCAMP-DX à plusieurs blocs ne sont pas pris en charge.');
    if(label==='NTUPLES'||label==='DATATABLE'||label==='BLOCKS'||label==='DATATYPE'&&/^LINK\b/i.test(value)) {
      throw Error('Ce profil JCAMP-DX exige un seul spectre XY. Les blocs LINK et NTUPLES nécessitent un lecteur spécialisé.');
    }
    indata=false;
    if(['XYDATA','XYPOINTS','PEAKTABLE'].includes(label)) {
      if(mode) throw Error('Le fichier contient plusieurs tables spectrales.');
      if(label==='XYDATA'&&!/X\+\+\s*\(Y/i.test(value)) throw Error('Les données XYDATA doivent utiliser la forme X++(Y..Y).');
      peakTable=label==='PEAKTABLE';
      mode=label==='XYDATA'?'incremental':'pairs';indata=true;
    } else headers.set(label,value);
  }
  if(!mode||!lines.length||!ended) throw Error('Spectre JCAMP-DX incomplet. Vérifie la table XY et la fin ##END=.');
  const xf=numeric(headers,'XFACTOR',1),yf=numeric(headers,'YFACTOR',1),expected=numeric(headers,'NPOINTS',null);
  if(!xf||!yf||expected!==null&&(!Number.isInteger(expected)||expected<2||expected>maxPoints)) throw Error('Facteurs ou nombre de points JCAMP-DX hors limites.');
  const points=[],missing=[];
  let samples=0;
  function add(x,y) {
    if(++samples>maxPoints||!Number.isFinite(x)||y!==null&&!Number.isFinite(y)) throw Error('Point JCAMP-DX hors limites.');
    if(y!==null) points.push([x,y*yf]);
    else missing.push(x);
  }
  if(mode==='pairs') {
    for(const line of lines) {
      const values=tokens(line.replace(/[()]/g,' '));
      if(values.length%2) throw Error('Une paire XY est incomplète.');
      for(let i=0;i<values.length;i+=2) {
        const [x,y]=values.slice(i,i+2);
        if(x.kind!=='absolute'||!['absolute','missing'].includes(y.kind)) throw Error('La table XY doit contenir des paires numériques absolues.');
        add(x.value*xf,y.kind==='missing'?null:y.value);
      }
    }
  } else {
    const first=numeric(headers,'FIRSTX',null),last=numeric(headers,'LASTX',null);
    const spacing=numeric(headers,'DELTAX',first!==null&&last!==null&&expected?(last-first)/(expected-1):null);
    if(!spacing) throw Error('Le pas DELTAX est manquant ou nul.');
    const tolerance=Math.max(Math.min(Math.abs(xf)*.501,Math.abs(spacing)*.49),Math.abs(spacing)*1e-5,1e-8);
    let nextX=null,lastY=null,priorDiff=false;
    for(const line of lines) {
      const xToken=line.match(affn);
      if(!xToken) throw Error('Abscisse de début de ligne manquante.');
      const x=Number(xToken[0])*xf,values=tokens(line.slice(xToken[0].length));
      if(!values.length) throw Error('Ligne JCAMP-DX sans ordonnée.');
      const checkpoint=priorDiff&&nextX!==null&&close(x,nextX-spacing,tolerance);
      const origin=checkpoint?nextX-spacing:nextX??x;
      if(nextX!==null&&!close(x,origin,tolerance)) throw Error('Le contrôle des abscisses JCAMP-DX a échoué.');
      if(priorDiff&&!checkpoint) throw Error('Point de contrôle DIF manquant entre deux lignes.');
      let at=origin,index=0,previous=null;
      for(const token of values) {
        if(token.kind==='duplicate'&&(!previous||token.value<1||token.value>maxPoints)) throw Error('Répétition DUP invalide.');
        const actual=token.kind==='duplicate'?previous:token;
        const repeats=token.kind==='duplicate'?token.value-1:1;
        for(let i=0;i<repeats;i++) {
          const y=actual.kind==='missing'?null:actual.kind==='difference'?
            (lastY===null?NaN:lastY+actual.value):actual.value;
          if(checkpoint&&index===0) {
            if(actual.kind!=='absolute'||lastY===null||!close(y,lastY,1e-8)) throw Error('Le contrôle des ordonnées DIF a échoué.');
          } else add(at,y);
          lastY=y;at+=spacing;index++;
        }
        previous=actual;
      }
      nextX=at;priorDiff=previous?.kind==='difference';
    }
  }
  if(expected!==null&&expected!==samples) throw Error(`Le fichier annonce ${expected} points et en contient ${samples}.`);
  if(points.length<2) throw Error('Au moins deux points valides sont nécessaires.');
  points.sort((a,b)=>a[0]-b[0]);
  return {points,missing:missing.sort((a,b)=>a-b),peakTable,title:headers.get('TITLE')??'',kind:headers.get('DATATYPE')??'',xUnit:headers.get('XUNITS')??'',yUnit:headers.get('YUNITS')??'',samples};
}
