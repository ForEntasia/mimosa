import {photonicsArt,photonicsKeys,photonicsRevision} from './opticcatalog.js';
const commit='79cd50c1d89ae093a65d4b0fc13c5ea4843068e8';
const repository='https://github.com/ricktu288/ray-optics';
const license='https://www.apache.org/licenses/LICENSE-2.0';
const source=file=>({
  author:'Yi-Ting Tu et les contributeurs de Ray Optics Simulation',
  title:file,license:'Apache-2.0',licenseUrl:license,
  page:repository+'/blob/'+commit+'/src/img/'+file,
  url:'https://raw.githubusercontent.com/ricktu288/ray-optics/'+commit+'/src/img/'+file,
  version:commit,retrieved:'2026-12-11',
  changes:'Isolé du dessin source, redressé, orienté, remis à l’échelle et recoloré. Les rayons et le fond de l’icône ont été écartés.'
});
export const opticSources={converge:source('IdealLens.svg'),beam:source('BeamSplitter.svg')};
export const lensVector=[[[0,-28],[0,28]],[[0,-32],[5,-23],[-5,-23],[0,-32]],[[0,32],[5,23],[-5,23],[0,32]]];
export const splitterVector=[[[-20,20],[20,-20]]];
export const opticVectors={converge:lensVector,beam:splitterVector};
const photonicsRepo='https://github.com/itgall/photonics-component-library';
export function catalogOptic(key) {
  const name=photonicsKeys[key];
  return name?photonicsArt[name]:null;
}
export function catalogProvenance(key) {
  const asset=catalogOptic(key);
  if(!asset) return null;
  return {title:asset.path.split('/').at(-1),author:'Photonics Component Library Contributors (2025)',license:'CC-BY-4.0',
    licenseUrl:'https://creativecommons.org/licenses/by/4.0/',page:photonicsRepo+'/blob/'+photonicsRevision+'/'+asset.path,
    version:photonicsRevision,changes:'Vue 2D du SVG source. Recentrage, normalisation d’échelle et retrait des rayons indicatifs et du titre source.'};
}
export function cleanOpticVector(strokes) {
  if(!Array.isArray(strokes)||!strokes.length||strokes.length>40||
    strokes.some(s=>!Array.isArray(s)||s.length<2||s.length>80||s.some(p=>
      !Array.isArray(p)||p.length!==2||p.some(x=>typeof x!=='number'||!Number.isFinite(x)||Math.abs(x)>200)))) {
    throw Error('Un tracé doit contenir 2 à 80 points [x, y] entre −200 et 200.');
  }
  return strokes.map(s=>s.map(p=>[...p]));
}

export function cleanOpticProvenance(value) {
  const clean=(input,max)=>{
    const text=String(input??'').trim();
    if(!text||text.length>max||/[\x00-\x1f]/.test(text)) throw Error('Renseigne le titre, l’auteur et la licence de la ressource.');
    return text;
  };
  if(!['CC0-1.0','CC-BY-4.0','CC-BY-SA-4.0','Apache-2.0','Travail personnel'].includes(value?.license)) {
    throw Error('Utilise une création personnelle ou une licence de redistribution proposée.');
  }
  const page=String(value.page??'').trim();
  if(page&&(!/^https:\/\/[^\s]+$/i.test(page)||page.length>400)) throw Error('Indique un lien source HTTPS.');
  return {title:clean(value.title,120),author:clean(value.author,120),license:value.license,page};
}

function simplePaths(value) {
  const tokens=value.match(/[A-Za-z]|[+-]?(?:\d*\.\d+|\d+\.?)(?:e[+-]?\d+)?/gi)??[];
  const result=[];
  let path=[],command='',i=0,x=0,y=0;
  const coordinate=()=>{const v=Number(tokens[i++]);if(!Number.isFinite(v)) throw Error('Coordonnée SVG mal formée.');return v;};
  const push=()=>{if(path.length>=2) result.push(path);path=[];};
  while(i<tokens.length) {
    if(/^[a-z]$/i.test(tokens[i])) command=tokens[i++];
    const absolute=command===command.toUpperCase();
    const nx=()=>coordinate()+(absolute?0:x),ny=()=>coordinate()+(absolute?0:y);
    switch(command.toUpperCase()) {
      case 'M':{
        push();const a=nx(),b=ny();x=a;y=b;path.push([x,y]);command=absolute?'L':'l';break;
      }
      case 'L': {const a=nx(),b=ny();x=a;y=b;path.push([x,y]);break;}
      case 'H': x=nx();path.push([x,y]);break;
      case 'V': y=ny();path.push([x,y]);break;
      case 'Z': if(path.length) {path.push(path[0]);[x,y]=path[0];}command='';break;
      case 'Q':case 'C':{
        const control=[[x,y],[nx(),ny()],[nx(),ny()]];
        if(command.toUpperCase()==='C') control.push([nx(),ny()]);
        for(let j=1;j<=10;j++) {
          const t=j/10;
          const point=(d)=>control.length===3?
            (1-t)**2*control[0][d]+2*t*(1-t)*control[1][d]+t*t*control[2][d]:
            (1-t)**3*control[0][d]+3*t*(1-t)**2*control[1][d]+3*t*t*(1-t)*control[2][d]+t**3*control[3][d];
          path.push([point(0),point(1)]);
        }
        [x,y]=control.at(-1);break;
      }
      default:throw Error('Ce chemin SVG contient un type de segment non géré. Convertis les arcs en courbes de Bézier.');
    }
  }
  push();return result;
}
export function localOpticSvg(source) {
  if(typeof source!=='string'||source.length>150000) throw Error('Choisis un SVG de 150 ko maximum.');
  const document=new DOMParser().parseFromString(source,'image/svg+xml'),root=document.documentElement;
  if(root.localName!=='svg'||document.querySelector('parsererror')) throw Error('Fichier SVG illisible.');
  const strokes=[];
  for(const node of root.querySelectorAll('path,line,polyline,polygon,rect,circle,ellipse')) {
    if(node.closest('defs,clipPath,mask,pattern,marker,symbol,script,foreignObject')) continue;
    if(node.closest('[transform]')) throw Error('Aplatis d’abord les transformations SVG.');
    const num=name=>Number(node.getAttribute(name)??0);
    const text=name=>node.getAttribute(name)??'';
    const kind=node.localName;
    if(kind==='path') strokes.push(...simplePaths(text('d')));
    else if(kind==='line') strokes.push([[num('x1'),num('y1')],[num('x2'),num('y2')]]);
    else if(kind==='rect') {
      const x=num('x'),y=num('y'),w=num('width'),h=num('height');
      strokes.push([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]]);
    } else if(kind==='circle'||kind==='ellipse') {
      const cx=num('cx'),cy=num('cy'),rx=num(kind==='circle'?'r':'rx'),ry=num(kind==='circle'?'r':'ry');
      strokes.push(Array.from({length:41},(_,i)=>[cx+rx*Math.cos(i*Math.PI/20),cy+ry*Math.sin(i*Math.PI/20)]));
    } else {
      const values=text('points').trim().split(/[ ,\s]+/).map(Number);
      if(values.length<4||values.length%2) throw Error('Polyligne SVG invalide.');
      const points=[];for(let i=0;i<values.length;i+=2) points.push(values.slice(i,i+2));
      if(kind==='polygon') points.push(points[0]);strokes.push(points);
    }
  }
  if(!strokes.length) throw Error('Ce fichier ne contient aucun tracé vectoriel importable.');
  if(strokes.length>40||strokes.some(s=>s.length>80)) throw Error('Le SVG dépasse 40 tracés ou 80 points par tracé après conversion.');
  const points=strokes.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),X=Math.min(...xs),Y=Math.min(...ys);
  const W=Math.max(...xs)-X,H=Math.max(...ys)-Y,f=60/Math.max(W,H);
  if(!Number.isFinite(f)||points.some(p=>p.some(n=>!Number.isFinite(n)))) throw Error('Dimensions SVG invalides.');
  return cleanOpticVector(strokes.map(s=>s.map(([x,y])=>[(x-X-W/2)*f,(y-Y-H/2)*f])));
}
