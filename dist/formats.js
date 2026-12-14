import {blank,atom,bond,item,elements,components,graph,getBounds,merge,validateDoc} from './model.js';

const symbols={'-':1,'=':2,'#':3,':':1.5};
const orders={1:'',2:'=',3:'#',1.5:':'};
const aromaticSymbol=/^[bcnops]$/;
const error=message=>{ throw Error(message); };

export function fromSmiles(text) {
  const tokens=text.trim().match(/\[[^\]]+\]|Br|Cl|%\d{2}|./g)??[];
  const doc=blank('Structure importée');
  const branches=[],closures=new Map();
  let current=null,pending=null;
  for(const token of tokens) {
    if(Object.hasOwn(symbols,token)) {
      if(!current || pending!==null) error('Liaison SMILES mal placée.');
      pending=symbols[token]; continue;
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
        const [start,order]=closures.get(token);
        if(start===current || (order&&pending&&order!==pending)) error('Fermeture de cycle incohérente.');
        doc.bonds.push(bond(start,current,pending??order??(start.aromatic&&current.aromatic?1.5:1))); closures.delete(token);
      } else closures.set(token,[current,pending]);
      pending=null; continue;
    }
    let symbol=token,charge=0,isotope=null,h=null;
    if(token.startsWith('[')) {
      const m=token.match(/^\[(\d{1,3})?([A-Z][a-z]?|[bcnops])(H[1-9]?)?([+-]\d{0,2}|\+{2,3}|-{2,3})?\]$/);
      if(!m) error(`Atome SMILES non pris en charge (${token}). Les marqueurs chiraux, radicaux explicites et correspondances atomiques ne sont pas interprétés.`);
      symbol=m[2]; isotope=m[1]?Number(m[1]):null;
      h=m[3]?Number(m[3].slice(1)||1):0;
      if(m[4]) charge=(m[4][0]==='-'?-1:1)*(Number(m[4].slice(1))||m[4].length);
    } else if(!/^(?:Br|Cl|[BCNOPSFIbcnops])$/.test(token)) error(`Symbole SMILES non pris en charge (${token}).`);
    const aromatic=aromaticSymbol.test(symbol),el=aromatic?symbol.toUpperCase():symbol;
    if(!Object.hasOwn(elements,el)) error(`Élément non pris en charge (${el}).`);
    const a=atom(0,0,el,{charge,isotope,h,aromatic});
    doc.atoms.push(a);
    if(doc.atoms.length>999) error('Limite SMILES de 999 atomes par structure.');
    if(current) doc.bonds.push(bond(current,a,pending??(current.aromatic&&a.aromatic?1.5:1)));
    pending=null; current=a;
  }
  if(!current || branches.length || closures.size || pending!==null) error('SMILES incomplet.');
  validateDoc(doc);
  layout(doc);
  return doc;
}

function layout(doc) {
  let offset=0;
  for(const part of components(doc)) {
    const {atoms,adj}=graph(part);
    const visited=new Set(),queue=[];
    const isRing=part.atoms.length>=3&&part.atoms.every(a=>adj.get(a.id).length===2);
    if(isRing) {
      let a=part.atoms[0];
      const r=28/(2*Math.sin(Math.PI/part.atoms.length));
      for(let i=0;i<part.atoms.length;i++) {
        const t=-Math.PI/2+i*2*Math.PI/part.atoms.length;
        a.x=r*Math.cos(t); a.y=r*Math.sin(t); visited.add(a.id);
        a=atoms.get(adj.get(a.id).find(e=>!visited.has(e.other))?.other);
      }
    } else {
      queue.push([part.atoms[0],0]); visited.add(part.atoms[0].id);
      for(let i=0;i<queue.length;i++) {
        const [a,t]=queue[i];
        const next=adj.get(a.id).filter(e=>!visited.has(e.other));
        next.forEach(({other},j)=>{
          if(visited.has(other)) return;
          const b=atoms.get(other);
          const turn=t+(i===0?0:(i%2===0?-1:1)*Math.PI/3)+(j-(next.length-1)/2)*1.5;
          b.x=a.x+28*Math.cos(turn); b.y=a.y+28*Math.sin(turn); visited.add(other); queue.push([b,turn]);
        });
      }
      if(part.atoms.length<=240) {
        for(let pass=0;pass<70;pass++) {
          for(const b of part.bonds) relax(atoms.get(b.a),atoms.get(b.b),28,.17);
          for(let i=0;i<part.atoms.length;i++) for(let j=i+1;j<part.atoms.length;j++) {
            const a=part.atoms[i], b=part.atoms[j];
            if(Math.abs(a.x-b.x)<23 && Math.abs(a.y-b.y)<23) relax(a,b,23,.09,true);
          }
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
  a.x+=dx*f; a.y+=dy*f; b.x-=dx*f; b.y-=dy*f;
}

export function toSmiles(doc) {
  if(!doc.atoms.length) error('Aucun atome à exporter.');
  if(doc.atoms.length>999) error('Limite SMILES de 999 atomes par structure.');
  if(doc.bonds.some(b=>b.stereo)) error('Choisis MOL, SDF ou Orbital pour conserver les liaisons stéréochimiques.');
  const {atoms,adj}=graph(doc), visited=new Set(),usedEdges=new Set(),branches=new Map(),rings=new Map(),roots=[];
  let number=0;
  function walk(id) {
    visited.add(id); branches.set(id,[]);
    for(const {other,b} of adj.get(id)) {
      if(usedEdges.has(b.id)) continue;
      usedEdges.add(b.id);
      if(!visited.has(other)) { branches.get(id).push({other,b}); walk(other); continue; }
      number++;
      if(number>99) error('Limite de 99 fermetures de cycles SMILES.');
      const tag=(number>9?'%':'')+number;
      rings.set(other,(rings.get(other)??'')+orders[b.order]+tag);
      rings.set(id,(rings.get(id)??'')+tag);
    }
  }
  function encode(id) {
    const a=atoms.get(id);
    const ar=(a.aromatic||adj.get(id).some(e=>e.b.order===1.5))&&aromaticSymbol.test(a.el.toLowerCase());
    const symbol=ar?a.el.toLowerCase():a.el;
    const unbracketed=/^(?:Br|Cl|[BCNOPSFIbcnops])$/.test(symbol);
    const charge=a.charge?(a.charge>0?'+':'-')+(Math.abs(a.charge)>1?Math.abs(a.charge):''):'';
    const hyd=a.h?'H'+(a.h===1?'':a.h):'';
    const name=a.isotope||charge||a.h!=null||!unbracketed?`[${a.isotope??''}${symbol}${hyd}${charge}]`:symbol;
    return name+(rings.get(id)??'')+branches.get(id).map(({other,b},i,arr)=>{
      const next=orders[b.order]+encode(other);
      return i===arr.length-1?next:`(${next})`;
    }).join('');
  }
  for(const a of doc.atoms) if(!visited.has(a.id)) { roots.push(a.id); walk(a.id); }
  return roots.map(encode).join('.');
}

const field=(value,width)=>String(value).padStart(width,' ');
const stereoCodes={up:1,down:6,either:4,'':0};
export function toMol(doc) {
  if(!doc.atoms.length) error('Aucun atome à exporter.');
  if(doc.atoms.length>999 || doc.bonds.length>999) error('V2000 est limité à 999 atomes et 999 liaisons.');
  if(doc.atoms.some(a=>a.h>4)) error('Ce MOL V2000 accepte au plus quatre hydrogènes spécifiés par atome.');
  const center=doc.atoms[0];
  const pos=new Map(doc.atoms.map((a,i)=>[a.id,i+1]));
  const lines=[(doc.title||'Orbital Studio').replace(/[\r\n]/g,' '),'  Orbital Studio    2D','',
    field(doc.atoms.length,3)+field(doc.bonds.length,3)+'  0  0  '+(doc.bonds.some(b=>b.stereo)?'1':'0')+'  0            999 V2000'];
  for(const a of doc.atoms) {
    const coords=[(a.x-center.x)/32,(center.y-a.y)/32,0].map(x=>x.toFixed(4));
    if(coords.some(x=>x.length>10)) error('Coordonnées hors plage V2000.');
    lines.push(coords.map(x=>field(x,10)).join('')+' '+a.el.padEnd(3)+' 0  0  0'+field(a.h==null?0:a.h+1,3)+'  0  0  0  0  0  0  0  0');
  }
  for(const b of doc.bonds) lines.push(field(pos.get(b.a),3)+field(pos.get(b.b),3)+field(b.order===1.5?4:b.order,3)+field(stereoCodes[b.stereo||''],3)+'  0  0  0');
  for(const [key,code] of [['charge','CHG'],['isotope','ISO']]) {
    const records=doc.atoms.filter(a=>a[key]);
    for(let i=0;i<records.length;i+=8) {
      const row=records.slice(i,i+8);
      lines.push('M  '+code+field(row.length,3)+row.map(a=>field(pos.get(a.id),4)+field(a[key],4)).join(''));
    }
  }
  return lines.concat('M  END','').join('\n');
}
export function fromMol(text) {
  const lines=text.replace(/\r/g,'').split('\n');
  while(lines[0]==='' && !/V2000/.test(lines[3]??'')) lines.shift();
  if(!/V2000/.test(lines[3]??'')) error('Ce lecteur accepte les fichiers CTfile MOL V2000.');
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
    const charge=chargeCodes[Number(row.slice(36,39))],h=Number(row.slice(42,45));
    if(charge===undefined||!Number.isInteger(h)||h<0||h>5) error('Charge, radical ou hydrogène V2000 non pris en charge.');
    doc.atoms.push(atom(x*32,-y*32,el,{charge,h:h?h-1:null}));
  }
  for(let j=0;j<m;j++) {
    const row=lines[4+n+j],a=doc.atoms[Number(row.slice(0,3))-1],b=doc.atoms[Number(row.slice(3,6))-1];
    const raw=Number(row.slice(6,9)),code=Number(row.slice(9,12));
    const stereo=Object.keys(stereoCodes).find(k=>stereoCodes[k]===code);
    if(!a||!b||![1,2,3,4].includes(raw)||stereo===undefined) error('Type de liaison MOL non pris en charge.');
    if(raw===4) { a.aromatic=true; b.aromatic=true; }
    doc.bonds.push(bond(a,b,raw===4?1.5:raw,stereo));
  }
  let ended=false;
  for(const row of lines.slice(4+n+m)) {
    if(/^M  END\b/.test(row)) { ended=true; break; }
    if(!row.trim()) continue;
    const vals=row.trim().split(/\s+/);
    const key={CHG:'charge',ISO:'isotope'}[vals[1]];
    if(vals[0]!=='M'||!key) error(`Enregistrement MOL non pris en charge (${vals.slice(0,2).join(' ')}).`);
    const count=Number(vals[2]);
    if(!Number.isInteger(count)||vals.length!==3+count*2) error('Enregistrement MOL incomplet.');
    for(let i=0;i<count;i++) {
      const a=doc.atoms[Number(vals[3+i*2])-1];
      if(!a) error('Indice atomique MOL invalide.');
      a[key]=Number(vals[4+i*2]);
    }
  }
  if(!ended) error('Le fichier MOL est incomplet.');
  validateDoc(doc);
  if(doc.atoms.length>1 && doc.atoms.every(a=>a.x===doc.atoms[0].x&&a.y===doc.atoms[0].y)) layout(doc);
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
  return arrange(text.replace(/\r/g,'').split(/^\$\$\$\$[ \t]*$/m).filter(s=>s.trim()).map(part=>fromMol(part.replace(/^\n/,'').split(/(?<=M  END)\n/)[0])), 'Collection SDF');
}
export function toSdf(doc) {
  if(!doc.atoms.length) error('Aucun atome à exporter.');
  return components(doc).map((part,i)=>toMol({...part,title:doc.title+' '+(i+1)})+'$$$$\n').join('');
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
  return ['$RXN',doc.title.replace(/[\r\n]/g,' '),'  Orbital Studio','',field(sides[0].length,3)+field(sides[1].length,3),
    ...sides.flat().map(part=>'$MOL\n'+toMol({...part,title:'Structure'}).trimEnd()),''].join('\n');
}
export function importText(text,ext='') {
  if(text.length>8e6 || !text.trim()) error('Le fichier est vide ou dépasse 8 Mo.');
  if(ext==='json'||ext==='orbital'||text.trimStart().startsWith('{')) return validateDoc(JSON.parse(text));
  if(ext==='rxn'||text.trimStart().startsWith('$RXN')) return fromRxn(text);
  if(ext==='sdf'||/^\$\$\$\$/m.test(text)) return fromSdf(text);
  if(ext==='mol'||/V(?:2000|3000)/.test(text.split('\n')[3]??'')) return fromMol(text);
  const rows=text.trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  if(rows.length===1) return fromSmiles(rows[0].split(/\s+/)[0]);
  return arrange(rows.map(row=>fromSmiles(row.split(/\s+/)[0])),'Collection SMILES');
}
