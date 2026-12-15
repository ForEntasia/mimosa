import {blank,bond,item,graph,components,valence} from './model.js';
import {fromSmiles} from './formats.js';
import {tetraProjection} from './stereo.js';

export const aldohexoses={
  allose:'RRRR',altrose:'LRRR',glucose:'RLRR',mannose:'LLRR',
  gulose:'RRLR',idose:'LRLR',galactose:'RLLR',talose:'LLLR'
};

export function sugarPattern(name,series='D') {
  if(!Object.hasOwn(aldohexoses,name)||!['D','L'].includes(series)) throw Error('Aldohexose ou série inconnus.');
  return (series==='D'?aldohexoses[name]:aldohexoses[name].replace(/[RL]/g,c=>c==='R'?'L':'R')).split('');
}

function inspect(d) {
  const g=graph(d);
  const c=d.atoms.filter(a=>a.el==='C'),o=d.atoms.filter(a=>a.el==='O');
  if(c.length!==6||o.length!==6||d.atoms.length!==c.length+o.length||
    d.atoms.some(a=>a.charge||a.aromatic||a.radical)||components(d,g).length!==1) {
    throw Error('Sélectionne un aldohexose neutre ouvert, avec six carbones et six oxygènes. Les hydrogènes doivent être implicites.');
  }
  const linkCount=(a,el)=>g.adj.get(a.id).filter(l=>g.atoms.get(l.other).el===el).length;
  const start=c.find(a=>linkCount(a,'C')===1&&g.adj.get(a.id).some(l=>l.b.order===2&&g.atoms.get(l.other).el==='O'));
  if(!start) throw Error('Le carbone aldéhydique de départ est introuvable.');
  const chain=[start],oxygen=[];
  for(let i=0;i<6;i++) {
    const a=chain[i];
    if(!a) throw Error('La chaîne carbonée doit être linéaire et complète.');
    const links=g.adj.get(a.id),matches=links.filter(l=>g.atoms.get(l.other).el==='O');
    if(matches.length!==1||matches[0].b.order!==(i===0?2:1)||linkCount(a,'C')!==(i===0||i===5?1:2)) {
      throw Error('La formule dessinée ne correspond pas à un aldohexose linéaire.');
    }
    const ol=matches[0],ox=g.atoms.get(ol.other);
    if(g.adj.get(ox.id).length!==1||valence(ox,g.adj.get(ox.id)).h!==(i===0?0:1)) {
      throw Error('Chaque oxygène doit appartenir à l’aldéhyde ou à un hydroxyle libre.');
    }
    oxygen.push(ox);
    const next=links.find(l=>l.b.order===1&&g.atoms.get(l.other).el==='C'&&!chain.some(x=>x.id===l.other));
    if(next) chain.push(g.atoms.get(next.other));
  }
  if(chain.length!==6) throw Error('La chaîne doit contenir exactement six carbones.');
  return {g,chain,oxygen};
}

const fisherRight=tetraProjection({id:'c',x:0,y:0},[
  {atom:{x:0,y:-1},bond:{a:'c',stereo:'down'}},
  {atom:{x:1,y:0},bond:{a:'c',stereo:'up'}},
  {atom:{x:0,y:1},bond:{a:'c',stereo:'down'}},
  {atom:{x:-1,y:0},bond:{a:'c',stereo:'up'}}
]).descriptor;

export function readFischer(d) {
  const {g,chain,oxygen}=inspect(d),pattern=[];
  for(let i=1;i<=4;i++) {
    const a=chain[i],links=g.adj.get(a.id);
    if(valence(a,links).h!==1||!links.some(l=>l.b.a===a.id&&['up','down'].includes(l.b.stereo))||
      links.some(l=>l.b.a===a.id&&l.b.stereo==='either')) {
      throw Error(`La configuration du carbone C${i+1} doit être précisée par un coin.`);
    }
    const ordered=[chain[i-1],oxygen[i],chain[i+1]].map(atom=>({atom,bond:links.find(l=>l.other===atom.id).b}));
    const orientation=tetraProjection(a,[...ordered,{atom:null}]);
    if(!orientation) throw Error(`La géométrie autour de C${i+1} est ambiguë.`);
    pattern.push(orientation.descriptor===fisherRight?'R':'L');
  }
  return pattern;
}

export function openSugar(pattern) {
  if(!Array.isArray(pattern)||pattern.length!==4||pattern.some(p=>!['L','R'].includes(p))) throw Error('Indique le côté de chaque hydroxyle de C2 à C5.');
  // The token with hydroxyl to Fischer-right for this incoming / branch order is calibrated below.
  const test=fromSmiles('O=C[C@H](O)[C@H](O)[C@H](O)[C@H](O)CO');
  const same=readFischer(test);
  const d=fromSmiles('O=C'+pattern.map((side,i)=>side===same[i]?'[C@H](O)':'[C@@H](O)').join('')+'CO');
  d.title='Aldohexose · chaîne ouverte';
  return d;
}

function pen(d) {
  const line=(x,y,x2,y2,strokeSize=1.65)=>d.items.push(item('shape',x,y,{style:'line',x2,y2,strokeSize}));
  const text=(x,y,label,size=16)=>d.items.push(item('text',x,y,{text:label,textSize:size,align:'middle'}));
  const centered=(x,y,label,size=16)=>text(x-label.length*size*.30,y,label,size);
  return {line,text,centered};
}

export function fischerDrawing(pattern) {
  const d=blank('Projection de Fischer'),{line,text,centered}=pen(d);
  centered(0,0,'CHO');
  line(0,16,0,248);
  for(const [i,p] of pattern.entries()) {
    const y=44+52*i;
    line(-33,y,33,y);
    text(-65,y,p==='L'?'OH':'H');text(39,y,p==='R'?'OH':'H');
    text(90,y,`C${i+2}`,11);
  }
  centered(0,265,'CH₂OH');
  return d;
}

const ring=[[65,-33],[105,6],[61,54],[-28,55],[-78,8],[-44,-38]];
export function haworthDrawing(pattern,anomer='alpha') {
  const d=blank(`Haworth · ${anomer==='alpha'?'α':'β'}`),{line,text,centered}=pen(d);
  const up=pattern[3]==='R';
  const face=[anomer==='alpha'?!up:up,...pattern.slice(0,3).map(p=>p==='L'),up];
  for(let i=0;i<6;i++) {
    const [x,y]=ring[i],[nx,ny]=ring[(i+1)%6];
    if(i===0) line(x+10,y+10,nx,ny);
    else if(i===5) line(x,y,nx-12,ny);
    else line(x,y,nx,ny,i===2||i===3?4:1.6);
  }
  centered(ring[0][0],ring[0][1],'O');
  for(let i=0;i<5;i++) {
    const [x,y]=ring[i+1],dir=face[i]?-1:1;
    const label=i===4?'CH₂OH':'OH';
    line(x,y+dir*4,x,y+dir*36);
    centered(x,y+dir*49,label);
    text(x+(i===0?7:-18),y-6,`C${i+1}`,10);
  }
  return d;
}

export function pyranoseGraph(pattern,anomer='alpha') {
  const d=openSugar(pattern),{g,chain,oxygen}=inspect(d);
  const up=pattern[3]==='R';
  const face=[anomer==='alpha'?!up:up,...pattern.slice(0,3).map(p=>p==='L'),up];
  for(const b of d.bonds) b.stereo='';
  const carbonyl=g.adj.get(chain[0].id).find(l=>l.other===oxygen[0].id).b;
  carbonyl.order=1;delete carbonyl.ezUnspecified;
  d.bonds.push(bond(chain[0],oxygen[4]));
  [oxygen[4].x,oxygen[4].y]=ring[0];
  for(let i=0;i<5;i++) {
    const a=chain[i];
    [a.x,a.y]=ring[i+1];
    const branch=i===4?chain[5]:oxygen[i];
    const b=g.adj.get(a.id).find(l=>l.other===branch.id).b;
    b.a=a.id;b.b=branch.id;b.stereo=face[i]?'up':'down';
    branch.x=a.x+(a.x>20?29:a.x<-20?-29:0);
    branch.y=a.y+(a.y>15?34:a.y<-15?-34:-40);
  }
  oxygen[5].x=chain[5].x-34;oxygen[5].y=chain[5].y-15;
  d.title=`Aldohexopyranose ${anomer==='alpha'?'α':'β'}`;
  return d;
}

export const ketohexoses={fructose:'LRR',psicose:'RRR',sorbose:'RLR',tagatose:'LLR'};
export function furanoseToFischer({oh,c6}){
  if(oh.length!==3||![...oh,c6].every(v=>v===1||v===-1)) throw Error('Orientation manquante.');
  return {pattern:[oh[1],oh[2],-c6].map(v=>v===1?'R':'L').join(''),anomer:oh[0]===c6?'beta':'alpha'};
}
export function ketoseViews(name,series='D',anomer='alpha'){
  if(!Object.hasOwn(ketohexoses,name)||!['D','L'].includes(series)||!['alpha','beta'].includes(anomer)) throw Error('Cétohexose inconnu.');
  const pattern=[...ketohexoses[name]].map(v=>series==='D'?v:v==='R'?'L':'R');
  const fischer=blank('Fischer · '+name),haworth=blank('Furanose · '+name);
  const f=pen(fischer),h=pen(haworth);
  f.centered(0,0,'CH₂OH');f.centered(0,260,'CH₂OH');
  f.line(0,12,0,241);f.line(0,48,38,48);f.line(0,52,38,52);f.text(42,56,'O');
  pattern.forEach((v,i)=>{
    const y=100+50*i;
    f.line(-35,y,35,y);f.text(-62,y+5,v==='R'?'H':'HO');f.text(40,y+5,v==='R'?'OH':'H');
  });
  // y grows down the page. C2 is anomeric, C5 supplies the ring oxygen.
  const c6=series==='D'?-1:1,oh=[anomer==='alpha'?-c6:c6,...pattern.slice(0,2).map(v=>v==='R'?1:-1)];
  h.centered(0,-52,'O');h.line(12,-54,108,0);h.line(108,0,49,60,3);
  h.line(49,60,-49,60,5);h.line(-49,60,-108,0,3);h.line(-108,0,-12,-54);
  for(const [x,y,v,label] of [[108,0,oh[0],'OH'],[108,0,-oh[0],'CH₂OH'],[49,60,oh[1],'OH'],[-49,60,oh[2],'OH'],[-108,0,c6,'CH₂OH']]){
    h.line(x,y,x,y+v*34);h.centered(x,y+v*48+5,label);
  }
  h.text(117,5,'C2',12);
  return {fischer,haworth,oh,c6,pattern:pattern.join('')};
}
