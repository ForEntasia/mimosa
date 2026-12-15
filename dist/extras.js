import {atom,bond,blank,elements,components,merge,getBounds,validateDoc} from './model.js';
import {detailedAnalysis} from './chemistry.js';

const escapeXml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
export function fromXyz(text) {
  const lines=text.replace(/\r/g,'').trimEnd().split('\n'),n=Number(lines[0]);
  if(!Number.isInteger(n)||n<1||n>25000||lines.length!==n+2) throw Error('Le lecteur XYZ accepte une géométrie par fichier, jusqu’à 25 000 atomes.');
  const doc=blank(lines[1].trim()||'Géométrie XYZ');
  for(const row of lines.slice(2)) {
    const [el,...coordinates]=row.trim().split(/\s+/);
    const xyz=coordinates.slice(0,3).map(Number);
    if(!Object.hasOwn(elements,el)||xyz.length!==3||!xyz.every(Number.isFinite)) throw Error('Élément ou coordonnée XYZ non pris en charge.');
    doc.atoms.push(atom(xyz[0]*32,-xyz[1]*32,el,{xyz,h:0}));
  }
  return validateDoc(doc);
}
export function attachXyz(doc,text) {
  const xyz=fromXyz(text);
  if(doc.atoms.length!==xyz.atoms.length) throw Error('Effectifs différents.');
  return {...doc,atoms:doc.atoms.map((a,i)=>{
    if(a.el!==xyz.atoms[i].el) throw Error('Ordre des éléments incompatible au site '+(i+1));
    return {...a,xyz:xyz.atoms[i].xyz};
  })};
}
export function toXyz(doc) {
  if(!doc.atoms.length||doc.atoms.some(a=>!a.xyz)) throw Error('Il faut des coordonnées 3D importées ou un modèle VSEPR pour chaque atome.');
  return [doc.atoms.length,doc.title.replace(/[\r\n]/g,' '),...doc.atoms.map(a=>[a.el,...a.xyz.map(x=>x.toFixed(7))].join(' ')),''].join('\n');
}
const cmlOrders={S:1,D:2,T:3,A:1.5,1:1,2:2,3:3,1.5:1.5};
export function toCml(doc) {
  if(!doc.atoms.length) throw Error('Aucun atome à exporter.');
  const molecules=components(doc);
  return ['<?xml version="1.0" encoding="UTF-8"?>','<cml xmlns="http://www.xml-cml.org/schema">',...molecules.map((m,i)=>{
    const ids=new Map(m.atoms.map((a,j)=>[a.id,`m${i+1}a${j+1}`]));
    const lines=[`<molecule id="m${i+1}" title="${escapeXml(doc.title)}"><atomArray>`];
    for(const a of m.atoms) {
      const pairs=[['id',ids.get(a.id)],['elementType',a.el],['x2',(a.x/32).toFixed(5)],['y2',(-a.y/32).toFixed(5)]];
      if(a.xyz) a.xyz.forEach((v,j)=>pairs.push([['x3','y3','z3'][j],String(v)]));
      if(a.charge) pairs.push(['formalCharge',a.charge]);
      if(a.isotope) pairs.push(['isotopeNumber',a.isotope]);
      if(a.radical) pairs.push(['spinMultiplicity',a.radical+1]);
      if(a.h!=null) pairs.push(['hydrogenCount',a.h]);
      lines.push('<atom '+pairs.map(([key,value])=>`${key}="${value}"`).join(' ')+'/>');
    }
    lines.push('</atomArray><bondArray>');
    for(const b of m.bonds) {
      const order=b.order===1.5?'A':b.order,base=`<bond atomRefs2="${ids.get(b.a)} ${ids.get(b.b)}" order="${order}"`;
      if(b.stereo==='either') throw Error('Utilise Mimosa pour conserver les liaisons ondulées.');
      if(b.stereo) lines.push(base+`><bondStereo>${b.stereo==='up'?'W':'H'}</bondStereo></bond>`);
      else lines.push(base+'/>');
    }
    lines.push('</bondArray></molecule>');
    return lines.join('\n');
  }),'</cml>',''].join('\n');
}
export function fromCml(text) {
  if(/<!ENTITY/i.test(text)) throw Error('Les entités XML personnalisées ne sont pas prises en charge.');
  const root=new DOMParser().parseFromString(text,'application/xml');
  if(root.getElementsByTagNameNS('*','parsererror').length) throw Error('Le document CML est invalide.');
  const molecules=[...root.getElementsByTagNameNS('*','molecule')].filter(n=>n.getElementsByTagNameNS('*','atom').length);
  if(!molecules.length) throw Error('Aucune structure CML sous forme de liste d’atomes.');
  const doc=blank(molecules[0].getAttribute('title')||'Structures CML');
  let offset=0;
  const number=(node,key,otherwise=null)=>node.hasAttribute(key)?Number(node.getAttribute(key)):otherwise;
  for(const mol of molecules) {
    const part=blank(),ids=new Map();
    if(mol.getElementsByTagNameNS('*','molecule').length) throw Error('Les molécules CML imbriquées ne sont pas prises en charge.');
    let index=0;
    for(const n of mol.getElementsByTagNameNS('*','atom')) {
      const id=n.getAttribute('id'),el=n.getAttribute('elementType');
      if(!id||ids.has(id)||!Object.hasOwn(elements,el)) throw Error('Atome CML non pris en charge.');
      const xyz=['x3','y3','z3'].map(key=>number(n,key));
      const has3D=xyz.every(Number.isFinite);
      const x=number(n,'x2',has3D?xyz[0]:index*1.3),y=number(n,'y2',has3D?xyz[1]:0);
      const spin=number(n,'spinMultiplicity',1);
      if(![1,2,3].includes(spin)) throw Error('Multiplicité CML non prise en charge.');
      const a=atom(x*32,-y*32,el,{xyz:has3D?xyz:null,charge:number(n,'formalCharge',0),
        isotope:number(n,'isotopeNumber',number(n,'isotope')),h:number(n,'hydrogenCount'),radical:spin-1});
      ids.set(id,a);part.atoms.push(a);index++;
    }
    for(const n of mol.getElementsByTagNameNS('*','bond')) {
      const refs=n.getAttribute('atomRefs2')?.trim().split(/\s+/)??[];
      const [a,z]=refs.map(key=>ids.get(key)),order=cmlOrders[n.getAttribute('order')??'1'];
      const marker=n.getElementsByTagNameNS('*','bondStereo')[0]?.textContent?.trim()??'';
      if(refs.length!==2||!a||!z||!order||!['','W','H'].includes(marker)) throw Error('Liaison CML non prise en charge.');
      if(order===1.5) { a.aromatic=true;z.aromatic=true; }
      part.bonds.push(bond(a,z,order,{W:'up',H:'down','':''}[marker]));
    }
    if(molecules.length===1) { doc.atoms=part.atoms;doc.bonds=part.bonds; }
    else {
      const bounds=getBounds(part,0);
      merge(doc,part,offset+bounds.w/2,0);offset+=bounds.w+50;
    }
  }
  return validateDoc(doc);
}
const csvCell=v=>{
  const value=String(v??'');
  return '"'+value.replace(/"/g,'""')+'"';
};
export function csv(rows) { return rows.map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n'; }
export function propertyCsv(doc) {
  const rows=[['Composant','Formule','Masse moyenne (g/mol)','Masse monoisotopique (Da)','Charge','DBE','Fonctions détectées','Base de masse']];
  for(const [index,part] of components(doc).entries()) {
    const a=detailedAnalysis(part);
    rows.push([index+1,a.formula,a.mass.toFixed(4),a.exactMass?.toFixed(6),a.charge,a.dbe,a.groupsFound.map(x=>x.name).join(' | '),a.massNote]);
  }
  if(rows.length===1) throw Error('Aucune molécule à exporter.');
  return csv(rows);
}
