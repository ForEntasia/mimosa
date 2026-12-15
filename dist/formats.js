import {blank,atom,bond,item,elements,atomicNumbers,components,graph,getBounds,merge,validateDoc,valence} from './model.js';

import {bondLength,nextBond} from './geometry.js';
import {tetraProjection,stereoDescriptors} from './stereo.js';

const symbols={'-':1,'=':2,'#':3,':':1.5};
const orders={1:'',2:'=',3:'#',1.5:':'};
const aromaticSymbol=/^[bcnops]$/;
const error=message=>{ throw Error(message); };

const directions={'/':1,'\\':-1};

export function fromSmiles(text) {
  const tokens=text.trim().match(/\[[^\]]+\]|Br|Cl|%\d{2}|./g)??[];
  const doc=blank('Structure importée');
  const branches=[],closures=new Map(),sequence=new Map(),tetra=new Map(),directed=new Map();
  let current=null,pending=null,direction=0;
  const connect=(a,b,order,dir)=>{
    const edge=bond(a,b,order??(a.aromatic&&b.aromatic?1.5:1));
    doc.bonds.push(edge);
    if(dir) directed.set(edge.id,dir);
    return edge;
  };
  for(const token of tokens) {
    if(Object.hasOwn(symbols,token)||Object.hasOwn(directions,token)) {
      if(!current || pending!==null) error('Liaison SMILES mal placée.');
      direction=directions[token]??0;pending=symbols[token]??1;continue;
    }
    if(token==='(') { if(!current || pending!==null) error('Branche SMILES invalide.'); branches.push([current,doc.atoms.length]); continue; }
    if(token===')') {
      const branch=branches.pop();
      if(!branch || branch[1]===doc.atoms.length || pending!==null || !current) error('Branche SMILES invalide.');
      current=branch[0]; continue;
    }
    if(token==='.') { if(!current || pending!==null || branches.length) error('Séparateur SMILES mal placé.'); current=null; continue; }
    if(/^(?:%\d\d|\d)$/.test(token)) {
      if(!current) error('Fermeture de cycle sans atome.');
      if(closures.has(token)) {
        const {start,order,dir,slot}=closures.get(token);
        if(start===current || (order&&pending&&order!==pending) || (dir&&direction&&dir!==-direction)) error('Fermeture de cycle incohérente.');
        const edge=connect(start,current,pending??order,dir||-direction);
        sequence.get(start.id)[slot]=edge.id;sequence.get(current.id).push(edge.id);
        closures.delete(token);
      } else {
        const path=sequence.get(current.id);
        closures.set(token,{start:current,order:pending,dir:direction,slot:path.length});path.push(null);
      }
      pending=null;direction=0;continue;
    }
    let symbol=token,charge=0,isotope=null,h=null,chiral='',map=null;
    if(token.startsWith('[')) {
      const m=token.match(/^\[(\d{1,3})?([A-Z][a-z]?|[bcnops])(@@?)?(H[1-9]?)?([+-]\d{0,2}|\+{2,3}|-{2,3})?(?::([1-9]\d{0,2}))?\]$/);
      if(!m) error(`Atome SMILES non pris en charge (${token}).`);
      symbol=m[2];isotope=m[1]?Number(m[1]):null;chiral=m[3]??'';
      h=m[4]?Number(m[4].slice(1)||1):0;map=m[6]?Number(m[6]):null;
      if(m[5]) charge=(m[5][0]==='-'?-1:1)*(Number(m[5].slice(1))||m[5].length);
    } else if(!/^(?:Br|Cl|[BCNOPSFIbcnops])$/.test(token)) error(`Symbole SMILES non pris en charge (${token}).`);
    const aromatic=aromaticSymbol.test(symbol),el=aromatic?symbol.toUpperCase():symbol;
    if(!Object.hasOwn(elements,el)) error(`Élément non pris en charge (${el}).`);
    const a=atom(0,0,el,{charge,isotope,h,aromatic,...(map?{map}:{})});
    doc.atoms.push(a);
    if(doc.atoms.length>999) error('Limite SMILES de 999 atomes par structure.');
    sequence.set(a.id,[]);
    if(chiral) tetra.set(a.id,{chiral,root:!current});
    if(current) {
      const edge=connect(current,a,pending,direction);
      sequence.get(current.id).push(edge.id);sequence.get(a.id).push(edge.id);
    }
    current=a;pending=null;direction=0;
  }
  if(!current || branches.length || closures.size || pending!==null) error('SMILES incomplet.');
  validateDoc(doc);
  layout(doc);
  if(directed.size) readAlkenes(doc,directed);
  if(tetra.size) readTetra(doc,sequence,tetra);
  return doc;
}

const sideOf=(a,b,z)=>(b.x-a.x)*(z.y-a.y)-(b.y-a.y)*(z.x-a.x);
const outgoing=(edge,center,dir)=>edge.a===center?dir:-dir;

function orderedLigands(g,center,sequence,root) {
  const links=g.adj.get(center.id),state=valence(center,links);
  const ligands=sequence.map(id=>{
    const {b,other}=links.find(edge=>edge.b.id===id);
    return {atom:g.atoms.get(other),bond:b};
  });
  if(state.h===1) root?ligands.unshift({atom:null}):ligands.push({atom:null});
  return !state.over&&ligands.length===4&&links.every(({b})=>b.order===1)?ligands:null;
}

function readTetra(doc,sequence,tetra) {
  const g=graph(doc);
  for(const [id,{chiral,root}] of tetra) {
    const center=g.atoms.get(id),ligands=orderedLigands(g,center,sequence.get(id),root);
    if(center.el!=='C'||center.charge||center.aromatic||!ligands) error('Le SMILES tétraédrique est pris en charge pour les carbones neutres.');
    const candidates=ligands.filter(({atom,bond})=>atom&&!bond.stereo&&!tetra.has(atom.id));
    const links=candidates.length?candidates:ligands.filter(({bond})=>bond&&!bond.stereo);
    let assigned=false;
    for(const {bond:b} of links) {
      const [a,z]=[b.a,b.b];
      if(b.a!==id) [b.a,b.b]=[b.b,b.a];
      b.stereo='up';
      const projected=tetraProjection(center,ligands);
      if(projected) {
        if(projected.descriptor!==(chiral==='@@'?'R':'S')) b.stereo='down';
        assigned=true;break;
      }
      b.a=a;b.b=z;b.stereo='';
    }
    if(!assigned) error('Impossible de placer un coin stéréochimique pour ce carbone.');
  }
}

function placeAlkeneLeg(a,b,center,seed,sign,g) {
  const ligand=g.atoms.get(seed);
  if(Math.sign(sideOf(a,b,ligand))===sign&&Math.abs(sideOf(a,b,ligand))>1) return true;
  const seen=new Set([seed]),queue=[seed];
  const opposite=center===a?b:a;
  for(let i=0;i<queue.length;i++) {
    for(const {other} of g.adj.get(queue[i])) {
      if(other===center.id) continue;
      if(other===opposite.id) return false;
      if(!seen.has(other)) {seen.add(other);queue.push(other);}
    }
  }
  const axis=Math.atan2(b.y-a.y,b.x-a.x);
  const desired=axis+(center===a?2:1)*sign*Math.PI/3;
  const turn=desired-Math.atan2(ligand.y-center.y,ligand.x-center.x);
  const c=Math.cos(turn),s=Math.sin(turn);
  for(const id of queue) {
    const atom=g.atoms.get(id),x=atom.x-center.x,y=atom.y-center.y;
    atom.x=center.x+c*x-s*y;atom.y=center.y+s*x+c*y;
  }
  return true;
}

function readAlkenes(doc,directed) {
  const g=graph(doc),used=new Set();
  for(const edge of doc.bonds.filter(b=>b.order===2)) {
    const a=g.atoms.get(edge.a),b=g.atoms.get(edge.b);
    const legs=[a,b].map(center=>g.adj.get(center.id).filter(l=>directed.has(l.b.id)));
    if(legs.some(list=>!list.length)) continue;
    if([a,b].some(c=>c.el!=='C'||c.charge)) error('La géométrie directionnelle est prise en charge pour les doubles liaisons C=C neutres.');
    const sides=legs.map((list,i)=>list.map(l=>outgoing(l.b,i?b.id:a.id,directed.get(l.b.id))));
    if(sides.some(list=>list.length>2||list.length===2&&list[0]===list[1])) error('Directions SMILES contradictoires autour de la double liaison.');
    for(const [index,center] of [a,b].entries()) {
      const first=legs[index][0],sign=sides[index][0];
      const neighbors=g.adj.get(center.id).filter(l=>l.b!==edge);
      for(const leg of neighbors) {
        if(!placeAlkeneLeg(a,b,center,leg.other,leg===first?sign:-sign,g)) {
          error('Impossible de représenter cette géométrie E/Z avec le dessin généré.');
        }
      }
    }
    edge.ezUnspecified=false;
    legs.flat().forEach(l=>used.add(l.b.id));
  }
  if(used.size!==directed.size) error('Directions SMILES incomplètes ou non prises en charge.');
  for(const edge of doc.bonds.filter(b=>b.order===2&&b.ezUnspecified===false)) {
    const a=g.atoms.get(edge.a),b=g.atoms.get(edge.b);
    for(const center of [a,b]) for(const leg of g.adj.get(center.id).filter(l=>directed.has(l.b.id))) {
      if(Math.sign(sideOf(a,b,g.atoms.get(leg.other)))!==outgoing(leg.b,center.id,directed.get(leg.b.id))) {
        error('Impossible de représenter toutes les directions SMILES simultanément.');
      }
    }
  }
}

function layout(doc) {
  for(const b of doc.bonds) if(b.order===2) b.ezUnspecified=true;
  let offset=0;
  for(const part of components(doc)) {
    const {atoms,adj}=graph(part);
    const placed=new Set(),queue=[];
    const seed=a=>{placed.add(a.id);queue.push(a);};
    if(part.bonds.length===part.atoms.length) {
      // Strip terminal branches to recover the single ordered cycle.
      const degree=new Map(part.atoms.map(a=>[a.id,adj.get(a.id).length]));
      const leaves=part.atoms.filter(a=>degree.get(a.id)===1);
      for(const leaf of leaves) {
        degree.set(leaf.id,0);
        for(const {other} of adj.get(leaf.id)) {
          if(degree.get(other)<=1) continue;
          degree.set(other,degree.get(other)-1);
          if(degree.get(other)===1) leaves.push(atoms.get(other));
        }
      }
      const cycle=part.atoms.filter(a=>degree.get(a.id)===2);
      const n=cycle.length,r=bondLength/(2*Math.sin(Math.PI/n));
      let a=cycle[0];
      for(let i=0;i<n;i++) {
        const t=-Math.PI/2+Math.PI/n+i*2*Math.PI/n;
        a.x=r*Math.cos(t);a.y=r*Math.sin(t);seed(a);
        a=atoms.get(adj.get(a.id).find(({other})=>degree.get(other)===2&&!placed.has(other))?.other);
      }
    }
    if(!queue.length) seed(part.atoms[0]);
    for(const a of queue) {
      const links=adj.get(a.id),linear=links.some(({b})=>b.order===3)||links.filter(({b})=>b.order===2).length===2;
      for(const {other} of links) {
        if(placed.has(other)) continue;
        const z=atoms.get(other);
        const neighbors=links.filter(link=>placed.has(link.other)).map(link=>atoms.get(link.other));
        // Reserve three evenly spaced rays at the start of branched fragments.
        const first=neighbors.length===0&&links.length>=3 ? -Math.PI/2 : null;
        const p=first==null?nextBond(a,neighbors,{linear,avoid:queue}):
          {x:a.x+bondLength*Math.cos(first),y:a.y+bondLength*Math.sin(first)};
        z.x=p.x;z.y=p.y;seed(z);
      }
    }
    if(part.bonds.length>part.atoms.length&&part.atoms.length<=240) {
      // Reconcile extra closures in fused or bridged rings.
      for(let pass=0;pass<70;pass++) {
        for(const b of part.bonds) relax(atoms.get(b.a),atoms.get(b.b),bondLength,.17);
        for(let i=0;i<part.atoms.length;i++) for(let j=i+1;j<part.atoms.length;j++) {
          const a=part.atoms[i], b=part.atoms[j];
          if(Math.abs(a.x-b.x)<32 && Math.abs(a.y-b.y)<32) relax(a,b,32,.09,true);
        }
      }
    }
    const bounds=getBounds(part,0);
    for(const a of part.atoms) a.x+=offset-bounds.x;
    offset+=bounds.w+34;
  }
}
function relax(a,b,target,strength,repel=false) {
  const dx=b.x-a.x || .001,dy=b.y-a.y, d=Math.hypot(dx,dy);
  if(repel && d>=target) return;
  const f=(d-target)*strength/d;
  a.x+=dx*f;a.y+=dy*f;b.x-=dx*f;b.y-=dy*f;
}

export function toSmiles(doc) {
  if(!doc.atoms.length) error('Aucun atome à exporter.');
  if(doc.atoms.length>999) error('Limite SMILES de 999 atomes par structure.');
  if(doc.atoms.some(a=>a.radical)) error('Choisis MOL ou Mimosa pour conserver les radicaux explicites.');
  const g=graph(doc),{atoms,adj}=g,visited=new Set(),usedEdges=new Set(),branches=new Map(),rings=new Map(),roots=[];
  const directed=new Map(),encodedWedges=new Set(),geometry=stereoDescriptors(doc,g);
  for(const b of doc.bonds) {
    if(!geometry.bonds.has(b.id)&&!(b.order===2&&b.ezUnspecified===false)) continue;
    const a=atoms.get(b.a),z=atoms.get(b.b);
    const [left,right]=[a,z].map(c=>adj.get(c.id).find(l=>l.b.order===1));
    if(!left||!right) continue;
    const side=Math.sign(sideOf(a,z,atoms.get(left.other))*sideOf(a,z,atoms.get(right.other)));
    if(!side) error('Impossible de lire la direction de cette double liaison.');
    const l=directed.get(left.b.id),r=directed.get(right.b.id);
    const d1=l?outgoing(left.b,a.id,l):r?side*outgoing(right.b,z.id,r):1;
    const d2=side*d1;
    if(r&&d2!==outgoing(right.b,z.id,r)) error('Les directions des doubles liaisons conjuguées sont incompatibles avec cet ordre SMILES.');
    directed.set(left.b.id,outgoing(left.b,a.id,d1));directed.set(right.b.id,outgoing(right.b,z.id,d2));
  }
  const bondText=(b,from)=>directed.has(b.id)?outgoing(b,from,directed.get(b.id))>0?'/':'\\':orders[b.order];
  let number=0;
  function walk(id) {
    visited.add(id);branches.set(id,[]);
    for(const {other,b} of adj.get(id)) {
      if(usedEdges.has(b.id)) continue;
      usedEdges.add(b.id);
      if(!visited.has(other)) {branches.get(id).push({other,b});walk(other);continue;}
      number++;
      if(number>99) error('Limite de 99 fermetures de cycles SMILES.');
      const tag=(number>9?'%':'')+number;
      if(!rings.has(other)) rings.set(other,[]);
      if(!rings.has(id)) rings.set(id,[]);
      rings.get(other).push({b,tag});
      rings.get(id).push({b,tag:bondText(b,id)+tag});
    }
  }
  function encode(id,incoming=null) {
    const a=atoms.get(id),edges=adj.get(id);
    const ar=(a.aromatic||edges.some(e=>e.b.order===1.5))&&aromaticSymbol.test(a.el.toLowerCase());
    const symbol=ar?a.el.toLowerCase():a.el;
    const unbracketed=/^(?:Br|Cl|[BCNOPSFIbcnops])$/.test(symbol);
    const charge=a.charge?(a.charge>0?'+':'-')+(Math.abs(a.charge)>1?Math.abs(a.charge):''):'';
    const ringEdges=rings.get(id)??[],children=branches.get(id),wedges=edges.filter(({b})=>b.a===id&&b.stereo);
    let chirality='';
    if(wedges.length) {
      const sequence=[...(incoming?[incoming.id]:[]),...ringEdges.map(r=>r.b.id),...children.map(r=>r.b.id)];
      const ligands=orderedLigands(g,a,sequence,!incoming);
      const projection=a.el==='C'&&!a.charge&&ligands&&!wedges.some(({b})=>b.stereo==='either')&&tetraProjection(a,ligands);
      if(!projection) error('Choisis MOL ou Mimosa pour conserver les liaisons stéréochimiques ambiguës.');
      chirality=projection.descriptor==='R'?'@@':'@';
      wedges.forEach(({b})=>encodedWedges.add(b.id));
    }
    const h=chirality||a.map?valence(a,edges).h:a.h;
    const hyd=h?'H'+(h===1?'':h):'';
    const name=a.isotope||charge||chirality||a.map||a.h!=null||!unbracketed?`[${a.isotope??''}${symbol}${chirality}${hyd}${charge}${a.map?':'+a.map:''}]`:symbol;
    return name+ringEdges.map(r=>r.tag).join('')+children.map(({other,b},i,arr)=>{
      const next=bondText(b,id)+encode(other,b);
      return i===arr.length-1?next:`(${next})`;
    }).join('');
  }
  for(const a of doc.atoms) if(!visited.has(a.id)) {roots.push(a.id);walk(a.id);}
  const result=roots.map(id=>encode(id)).join('.');
  if(doc.bonds.some(b=>b.stereo&&!encodedWedges.has(b.id))) error('Choisis MOL ou Mimosa pour conserver les liaisons stéréochimiques ambiguës.');
  return result;
}

const field=(value,width)=>String(value).padStart(width,' ');
const stereoCodes={up:1,down:6,either:4,'':0};
export function toMol(doc) {
  if(!doc.atoms.length) error('Aucun atome à exporter.');
  if(doc.atoms.length>999 || doc.bonds.length>999) error('V2000 est limité à 999 atomes et 999 liaisons.');
  if(doc.atoms.some(a=>a.h>4)) error('Ce MOL V2000 accepte au plus quatre hydrogènes spécifiés par atome.');
  const center=doc.atoms[0];
  const pos=new Map(doc.atoms.map((a,i)=>[a.id,i+1]));
  const lines=[(doc.title||'Mimosa').replace(/[\r\n]/g,' '),'  Mimosa    2D','',
    field(doc.atoms.length,3)+field(doc.bonds.length,3)+'  0  0  '+(doc.bonds.some(b=>b.stereo)?'1':'0')+'  0            999 V2000'];
  for(const a of doc.atoms) {
    const coords=[(a.x-center.x)/32,(center.y-a.y)/32,0].map(x=>x.toFixed(4));
    if(coords.some(x=>x.length>10)) error('Coordonnées hors plage V2000.');
    lines.push(coords.map(x=>field(x,10)).join('')+' '+a.el.padEnd(3)+' 0  0  0'+field(a.h==null?0:a.h+1,3)+'  0  0  0  0  0'+field(a.map??0,3)+'  0  0');
  }
  for(const b of doc.bonds) lines.push(field(pos.get(b.a),3)+field(pos.get(b.b),3)+field(b.order===1.5?4:b.order,3)+field(b.order===2&&(b.ezUnspecified||b.stereo==='either')?3:stereoCodes[b.stereo||''],3)+'  0  0  0');
  for(const [key,code] of [['charge','CHG'],['isotope','ISO'],['radical','RAD']]) {
    const records=doc.atoms.filter(a=>a[key]);
    for(let i=0;i<records.length;i+=8) {
      const row=records.slice(i,i+8);
      lines.push('M  '+code+field(row.length,3)+row.map(a=>field(pos.get(a.id),4)+field(key==='radical'?a[key]+1:a[key],4)).join(''));
    }
  }
  return lines.concat('M  END','').join('\n');
}
export function fromMol(text) {
  const lines=text.replace(/\r/g,'').split('\n');
  while(lines[0]==='' && !/V(?:2000|3000)/.test(lines[3]??'')) lines.shift();
  if(/V3000/.test(lines[3]??'')) return fromV3000(lines);
  if(!/V2000/.test(lines[3]??'')) error('Ce lecteur accepte les fichiers CTfile MOL V2000 et V3000.');
  const n=Number(lines[3].slice(0,3)),m=Number(lines[3].slice(3,6));
  if(!Number.isInteger(n)||n<1||!Number.isInteger(m)||m<0||lines.length<n+m+5) error('En-tête MOL V2000 invalide.');
  const doc=blank(lines[0].trim()||'Structure importée');
  const chargeCodes={0:0,1:3,2:2,3:1,5:-1,6:-2,7:-3};
  for(let i=0;i<n;i++) {
    const row=lines[4+i],el=row.slice(31,34).trim();
    if(!Object.hasOwn(elements,el)) error(`Élément MOL non pris en charge (${el}).`);
    const x=Number(row.slice(0,10)),y=Number(row.slice(10,20));
    if(!row.slice(0,10).trim()||!row.slice(10,20).trim()) error('Coordonnées MOL manquantes.');
    if(Number(row.slice(34,36))) error('Les écarts isotopiques MOL historiques ne sont pas pris en charge. Utilise M ISO.');
    const chargeCode=Number(row.slice(36,39));
    const charge=chargeCode===4?0:chargeCodes[chargeCode],h=Number(row.slice(42,45)),map=Number(row.slice(60,63));
    if(charge===undefined||!Number.isInteger(h)||h<0||h>5) error('Charge, radical ou hydrogène V2000 non pris en charge.');
    doc.atoms.push(atom(x*32,-y*32,el,{charge,h:h?h-1:null,map:map||null,radical:chargeCode===4?1:0}));
  }
  for(let j=0;j<m;j++) {
    const row=lines[4+n+j],a=doc.atoms[Number(row.slice(0,3))-1],b=doc.atoms[Number(row.slice(3,6))-1];
    const raw=Number(row.slice(6,9)),code=Number(row.slice(9,12));
    const ezUnspecified=raw===2&&code===3;
    const stereo=ezUnspecified?'':Object.keys(stereoCodes).find(k=>stereoCodes[k]===code);
    if(!a||!b||![1,2,3,4].includes(raw)||stereo===undefined) error('Type de liaison MOL non pris en charge.');
    if(raw===4) { a.aromatic=true; b.aromatic=true; }
    doc.bonds.push({...bond(a,b,raw===4?1.5:raw,stereo),...(ezUnspecified?{ezUnspecified:true}:{})});
  }
  let ended=false;
  for(const row of lines.slice(4+n+m)) {
    if(/^M  END\b/.test(row)) { ended=true; break; }
    if(!row.trim()) continue;
    const vals=row.trim().split(/\s+/);
    const key={CHG:'charge',ISO:'isotope',RAD:'radical'}[vals[1]];
    if(vals[0]!=='M'||!key) error(`Enregistrement MOL non pris en charge (${vals.slice(0,2).join(' ')}).`);
    const count=Number(vals[2]);
    if(!Number.isInteger(count)||vals.length!==3+count*2) error('Enregistrement MOL incomplet.');
    for(let i=0;i<count;i++) {
      const a=doc.atoms[Number(vals[3+i*2])-1];
      if(!a) error('Indice atomique MOL invalide.');
      const value=Number(vals[4+i*2]);
      if(key==='radical' && ![2,3].includes(value)) error('Multiplicité radicalaire MOL non prise en charge.');
      a[key]=key==='radical'?value-1:value;
    }
  }
  if(!ended) error('Le fichier MOL est incomplet.');
  validateDoc(doc);
  if(doc.atoms.length>1 && doc.atoms.every(a=>a.x===doc.atoms[0].x&&a.y===doc.atoms[0].y)) layout(doc);
  return doc;
}
export function toV3000(doc) {
  if(!doc.atoms.length) error('Aucun atome à exporter.');
  const center=doc.atoms[0],ids=new Map(doc.atoms.map((a,i)=>[a.id,i+1]));
  const lines=[doc.title.replace(/[\r\n]/g,' '),'  Mimosa    2D','',
    '  0  0  0     0  0            999 V3000','M  V30 BEGIN CTAB',
    `M  V30 COUNTS ${doc.atoms.length} ${doc.bonds.length} 0 0 ${doc.bonds.some(b=>b.stereo)?1:0}`,'M  V30 BEGIN ATOM'];
  for(const a of doc.atoms) {
    const attributes=[];
    if(a.charge) attributes.push('CHG='+a.charge);
    if(a.isotope) attributes.push('MASS='+a.isotope);
    if(a.radical) attributes.push('RAD='+(a.radical+1));
    if(a.h!=null) attributes.push('HCOUNT='+(a.h||-1));
    lines.push(`M  V30 ${ids.get(a.id)} ${a.el} ${((a.x-center.x)/32).toFixed(4)} ${((center.y-a.y)/32).toFixed(4)} 0 ${a.map??0}${attributes.length?' '+attributes.join(' '):''}`);
  }
  lines.push('M  V30 END ATOM','M  V30 BEGIN BOND');
  const stereo={up:1,either:2,down:3};
  doc.bonds.forEach((b,i)=>{
    const cfg=b.order===2&&b.ezUnspecified?' CFG=2':b.stereo?' CFG='+stereo[b.stereo]:'';
    lines.push(`M  V30 ${i+1} ${b.order===1.5?4:b.order} ${ids.get(b.a)} ${ids.get(b.b)}${cfg}`);
  });
  lines.push('M  V30 END BOND','M  V30 END CTAB','M  END','');
  return lines.join('\n');
}
function fromV3000(lines) {
  const doc=blank(lines[0].trim()||'Structure importée');
  const atomIds=new Map(),edges=[];
  let block='',counts=null,ended=false,ctab=false,buffer='';
  const props=(parts,allowed)=>{
    const result={};
    for(const entry of parts) {
      const match=entry.match(/^([A-Z]+)=(-?\d+)$/);
      if(!match||!allowed.includes(match[1])) error('Attribut CTfile V3000 non pris en charge.');
      result[match[1]]=Number(match[2]);
    }
    return result;
  };
  for(const line of lines.slice(4)) {
    if(/^M  END\b/.test(line)) { ended=true;break; }
    if(!line.trim()) continue;
    if(!line.startsWith('M  V30 ')) error('Ligne CTfile V3000 invalide.');
    const content=line.slice(7).trim();
    if(content.endsWith('-')) { buffer+=content.slice(0,-1);continue; }
    const parts=(buffer+content).trim().split(/\s+/);buffer='';
    if(parts[0]==='BEGIN'||parts[0]==='END') {
      const name=parts[1];
      if(!['CTAB','ATOM','BOND'].includes(name)) error('Bloc CTfile V3000 non pris en charge ('+name+').');
      if(name==='CTAB') {
        if(block) error('Blocs V3000 non équilibrés.');
        ctab=parts[0]==='BEGIN';
      } else {
        if(!ctab||parts[0]==='BEGIN'&&block||parts[0]==='END'&&block!==name) error('Blocs V3000 non équilibrés.');
        block=parts[0]==='BEGIN'?name:'';
      }
      continue;
    }
    if(parts[0]==='COUNTS') {
      counts=parts.slice(1).map(Number);
      if(counts.length!==5||counts.some(n=>!Number.isInteger(n)||n<0)||counts[2]||counts[3]) error('Groupes V3000 non pris en charge.');
      continue;
    }
    if(!ctab||!block) error('Bloc V3000 inattendu.');
    if(block==='ATOM') {
      const [id,el,x,y,z,map,...extra]=parts;
      if(!/^\d+$/.test(id)||atomIds.has(id)||!Object.hasOwn(elements,el)||map===undefined||
        ![x,y,z,map].every(v=>Number.isFinite(Number(v)))) error('Atome V3000 non pris en charge.');
      const attributes=props(extra,['CHG','MASS','RAD','HCOUNT']);
      if(attributes.RAD!=null&&![2,3].includes(attributes.RAD)) error('Multiplicité radicalaire V3000 non prise en charge.');
      const a=atom(Number(x)*32,-Number(y)*32,el,{charge:attributes.CHG??0,isotope:attributes.MASS??null,
        radical:attributes.RAD?attributes.RAD-1:0,h:attributes.HCOUNT===-1?0:attributes.HCOUNT??null,map:Number(map)||null});
      doc.atoms.push(a);atomIds.set(id,a);
    } else edges.push(parts);
  }
  if(!ended||ctab||block||buffer||!counts||counts[0]!==doc.atoms.length||counts[1]!==edges.length) error('Document V3000 incomplet.');
  for(const [id,type,from,to,...extra] of edges) {
    const a=atomIds.get(from),b=atomIds.get(to),raw=Number(type);
    const {CFG=0}=props(extra,['CFG']),ezUnspecified=raw===2&&CFG===2;
    const stereo=ezUnspecified?'':{0:'',1:'up',2:'either',3:'down'}[CFG];
    if(!/^\d+$/.test(id)||!a||!b||![1,2,3,4].includes(raw)||stereo===undefined) error('Liaison V3000 non prise en charge.');
    if(raw===4) { a.aromatic=true;b.aromatic=true; }
    doc.bonds.push({...bond(a,b,raw===4?1.5:raw,stereo),...(ezUnspecified?{ezUnspecified:true}:{})});
  }
  validateDoc(doc);
  if(doc.atoms.length>1&&doc.atoms.every(a=>a.x===doc.atoms[0].x&&a.y===doc.atoms[0].y)) layout(doc);
  return doc;
}

function arrange(docs,title) {
  const result=blank(title); let x=0;
  for(const doc of docs) {
    const b=getBounds(doc,0);
    merge(result,doc,x+b.w/2,0); x+=b.w+45;
  }
  return result;
}
export function fromSdf(text) {
  const blocks=text.replace(/\r/g,'').split(/^\$\$\$\$[ \t]*$/m).filter(s=>s.trim());
  if(!blocks.length) error('Aucune fiche SDF.');
  const docs=blocks.map(block=>{
    const end=/^M  END[ \t]*$/m.exec(block);
    if(!end) error('Fin de structure SDF absente.');
    const pos=end.index+end[0].length;
    const d=fromMol(block.slice(0,pos)),first=d.atoms[0];
    if(!first) error('Fiche sans atomes.');
    for(const a of d.atoms) a.sdfId=first.id;
    first.sdfData=block.slice(pos).replace(/^\n/,'');first.sdfTitle=d.title;
    return d;
  });
  return validateDoc(arrange(docs,'Collection SDF'));
}
export function toSdf(doc) {
  if(!doc.atoms.length) error('Aucun atome à exporter.');
  const records=new Map();
  for(const part of components(doc)){
    const tags=new Set(part.atoms.map(a=>a.sdfId).filter(Boolean));
    if(tags.size>1) error('Deux fiches SDF reliées. Sauvegarder au format Mimosa avant de séparer les fiches.');
    const id=[...tags][0]??null;
    if(!records.has(id)) records.set(id,{atoms:[],bonds:[],title:doc.title});
    const group=records.get(id);
    group.atoms.push(...part.atoms);group.bonds.push(...part.bonds);
  }
  return [...records].map(([id,part])=>{
    const header=part.atoms.find(a=>a.sdfData!==undefined);
    if(id&&!header) error('En-tête SDF absent de la sélection. Exporter la fiche entière ou choisir MOL.');
    const data=header?.sdfData??'';
    return toMol({...part,title:header?.sdfTitle||doc.title})+data+(data&&!data.endsWith('\n')?'\n':'')+'$$$$\n';
  }).join('');
}
export function fromRxn(text) {
  const lines=text.replace(/\r/g,'').trimStart().split(/\n\$MOL[ \t]*\n/);
  const header=lines.shift().split('\n');
  if(header[0].trim()!=='$RXN') error('Ce lecteur accepte les fichiers RXN V2000.');
  const row=header[4]??'',left=Number(row.slice(0,3)),right=Number(row.slice(3,6)),agents=Number(row.slice(6,9));
  if(!Number.isInteger(left)||!Number.isInteger(right)||left<1||right<1||left+right!==lines.length||agents) error('RXN invalide ou contenant des agents séparés.');
  const sides=[arrange(lines.slice(0,left).map(fromMol),''),arrange(lines.slice(left).map(fromMol),'')];
  const doc=blank(header[1]||'Réaction importée');
  const lw=getBounds(sides[0],0).w,rw=getBounds(sides[1],0).w;
  merge(doc,sides[0],-72-lw/2,0); merge(doc,sides[1],72+rw/2,0);
  doc.items.push(item('arrow',-50,0,{x2:50,y2:0,style:'forward'}));
  return doc;
}
export function toRxn(doc) {
  const arrows=doc.items.filter(i=>i.type==='arrow');
  if(arrows.length!==1||arrows[0].style!=='forward') error('L’export RXN exige une seule flèche de réaction directe.');
  const a=arrows[0],dx=a.x2-a.x,dy=a.y2-a.y,midX=(a.x+a.x2)/2,midY=(a.y+a.y2)/2;
  const sides=[[],[]];
  for(const part of components(doc)) {
    const projection=part.atoms.map(p=>(p.x-midX)*dx+(p.y-midY)*dy);
    if(projection.every(v=>v<0)) sides[0].push(part);
    else if(projection.every(v=>v>0)) sides[1].push(part);
    else error('Chaque molécule doit être entièrement située d’un côté de la flèche RXN.');
  }
  if(sides.some(s=>!s.length||s.length>999)) error('Dispose au moins une molécule de chaque côté de la flèche.');
  return ['$RXN',doc.title.replace(/[\r\n]/g,' '),'  Mimosa','',field(sides[0].length,3)+field(sides[1].length,3),
    ...sides.flat().map(part=>'$MOL\n'+toMol({...part,title:'Structure'}).trimEnd()),''].join('\n');
}
export function importText(text,ext='') {
  if(text.length>8e6 || !text.trim()) error('Le fichier est vide ou dépasse 8 Mo.');
  if(ext==='json'||ext==='orbital'||text.trimStart().startsWith('{')) return validateDoc(JSON.parse(text));
  if(ext==='cdxml'||/<CDXML(?:\s|>)/.test(text.slice(0,2000))) return fromCdxml(text);
  if(ext==='rxn'||text.trimStart().startsWith('$RXN')) return fromRxn(text);
  if(ext==='sdf'||/^\$\$\$\$/m.test(text)) return fromSdf(text);
  if(ext==='mol'||/V(?:2000|3000)/.test(text.split('\n')[3]??'')) return fromMol(text);
  const rows=text.trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  if(rows.length===1) return fromSmiles(rows[0].split(/\s+/)[0]);
  return arrange(rows.map(row=>fromSmiles(row.split(/\s+/)[0])),'Collection SMILES');
}

const chemicalSymbols=new Map(Object.entries(atomicNumbers).map(([el,n])=>[n,el]));
const cdxmlDisplay={WedgeBegin:'up',WedgeEnd:'up',WedgedHashBegin:'down',WedgedHashEnd:'down',Wavy:'either',Solid:''};
const xmlEscape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[char]);

export function toCdxml(doc) {
  if(!doc.atoms.length) error('Aucun atome à exporter.');
  if(doc.atoms.some(a=>a.map||a.radical)) error('Choisis MOL ou Mimosa pour conserver radicaux et numéros de correspondance.');
  let count=1;
  const fragments=[];
  for(const part of components(doc)) {
    const id=count++,ids=new Map(part.atoms.map(a=>[a.id,count++]));
    const lines=part.atoms.map(a=>{
      let extra='';
      if(a.charge) extra+=` Charge="${a.charge}"`;
      if(a.isotope) extra+=` Isotope="${a.isotope}"`;
      if(a.h!=null) extra+=` NumHydrogens="${a.h}"`;
      return `<n id="${ids.get(a.id)}" p="${(a.x*.5).toFixed(3)} ${(a.y*.5).toFixed(3)}" Element="${atomicNumbers[a.el]}"${extra}/>`;
    });
    const display={up:'WedgeBegin',down:'WedgedHashBegin',either:'Wavy'};
    for(const b of part.bonds) lines.push(`<b id="${count++}" B="${ids.get(b.a)}" E="${ids.get(b.b)}" Order="${b.order}"${b.stereo?` Display="${display[b.stereo]}"`:''}/>`);
    fragments.push(`<fragment id="${id}">\n${lines.join('\n')}\n</fragment>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<CDXML Name="${xmlEscape(doc.title)}">\n<page>\n${fragments.join('\n')}\n</page>\n</CDXML>\n`;
}

export function fromCdxml(text) {
  if(/<!ENTITY/i.test(text)) error('Les entités XML personnalisées ne sont pas prises en charge.');
  const xml=new DOMParser().parseFromString(text,'application/xml');
  if(xml.querySelector('parsererror')||xml.documentElement.localName!=='CDXML') error('Document CDXML invalide.');
  const doc=blank(xml.documentElement.getAttribute('Name')||'Structure CDXML');
  const ids=new Map();
  const number=(node,name,fallback)=>node.hasAttribute(name)?Number(node.getAttribute(name)):fallback;
  for(const n of xml.querySelectorAll('fragment > n')) {
    if(n.querySelector('fragment')||!['Element','Unspecified'].includes(n.getAttribute('NodeType')||'Element')) {
      error('Ce CDXML contient un nœud générique ou un groupe condensé.');
    }
    const el=chemicalSymbols.get(number(n,'Element',6));
    const id=n.getAttribute('id'),position=n.getAttribute('p')?.trim().split(/\s+/).map(Number);
    if(!id||ids.has(id)||!el||position?.length!==2||!position.every(Number.isFinite)) error('Atome CDXML non pris en charge.');
    const a=atom(position[0]*2,position[1]*2,el,{charge:number(n,'Charge',0),isotope:number(n,'Isotope',null),
      h:number(n,'NumHydrogens',null)});
    ids.set(id,a);doc.atoms.push(a);
  }
  if(!doc.atoms.length) error('Aucun atome CDXML pris en charge.');
  for(const b of xml.querySelectorAll('fragment > b')) {
    let a=ids.get(b.getAttribute('B')),z=ids.get(b.getAttribute('E'));
    const order=number(b,'Order',1),display=b.getAttribute('Display')||'Solid';
    if(!a||!z||![1,1.5,2,3].includes(order)||!Object.hasOwn(cdxmlDisplay,display)) error('Liaison CDXML non prise en charge.');
    if(display.endsWith('End')) [a,z]=[z,a];
    if(order===1.5) { a.aromatic=true;z.aromatic=true; }
    doc.bonds.push(bond(a,z,order,cdxmlDisplay[display]));
  }
  return validateDoc(doc);
}
