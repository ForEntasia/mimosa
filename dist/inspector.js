import {mountLayerState,opticalProperties} from './mounts.js';
import {scientificArt} from './scientificcatalog.js';

// Les unités électriques indiquent la grandeur. La valeur reste un libellé libre.
const electricalUnits={resistor:'Ω',capacitor:'F',inductor:'H',dc:'V',ac:'V'};
const fields={
  color:{label:'Couleur',type:'color'},
  label:{label:'Nom',type:'text'},
  scale:{label:'Échelle',type:'number',min:.25,max:4,unit:'×'},
  note:{label:'Note',type:'text'},
  value:{label:'Valeur',type:'text'},
  charge:{label:'Charge formelle',type:'number',min:-15,max:15,integer:true,unit:'e'},
  textSize:{label:'Corps du texte',type:'number',min:8,max:60,unit:'unité SVG'}
};

function properties(group,row,doc,connected) {
  if(group==='nodes') {
    const keys=[];
    if(opticalProperties[row.key]||scientificArt.get(row.key)?.usage==='object') keys.push('color');
    keys.push('label');
    // La mise à l'échelle d'un raccord exige un recalcul des ancrages.
    if(!connected.has(row.id)) keys.push('scale');
    if(doc.domain!=='chemistry') keys.push('note','value');
    return keys;
  }
  if(group==='atoms'&&!row.abbreviation) return ['color','charge'];
  if(group==='items'&&row.type==='text') return ['color','textSize'];
  return ['color'];
}

function readValue(group,row,key) {
  if(key==='color') return (group==='nodes'?row.paint?.color:row.color)?.toLowerCase()??null;
  return row[key]??({charge:0,textSize:15,scale:1}[key]??'');
}

export function inspectSelection(doc,selection) {
  const ids=new Set(selection),groups=doc.nodes?['nodes']:['atoms','bonds','items'];
  const empty={doc,ids,fields:[]};
  if(!ids.size) return empty;
  const layer=doc.nodes?mountLayerState(doc):null;
  const connected=new Set((doc.links??[]).flatMap(link=>[link.a.id,link.b.id]));
  const rows=[];
  for(const group of groups) for(const row of doc[group]) {
    if(!ids.has(row.id)) continue;
    const state=layer?.(row);
    if(state?.hidden||state?.locked) return empty;
    rows.push({row,group,keys:properties(group,row,doc,connected)});
  }
  // Ne jamais appliquer une opération au seul sous-ensemble reconnu.
  if(!rows.length||rows.length!==ids.size) return empty;
  const first=rows[0].row;
  const common=rows[0].keys.filter(key=>rows.every(r=>r.keys.includes(key))&&
    (key!=='value'||rows.every(r=>r.row.key===first.key)));
  const descriptors=common.map(key=>{
    const values=rows.map(({row,group})=>readValue(group,row,key));
    const mixed=values.some(v=>v!==values[0]);
    return {key,...fields[key],...(key==='value'?{unit:electricalUnits[first.key]??''}:{}),
      mixed,value:mixed?null:values[0],placeholder:mixed?'valeurs multiples':''};
  });
  return {doc,ids,fields:descriptors};
}

function parseField(field,input) {
  if(field.type==='number') {
    const raw=typeof input==='string'?input.trim().replace(',','.'):String(input);
    if(!['number','string'].includes(typeof input)||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw))
      throw Error('Nombre attendu.');
    const n=Number(raw);
    if(n<field.min||n>field.max||(field.integer&&!Number.isInteger(n))) throw Error('Valeur hors limites.');
    return n;
  }
  if(typeof input!=='string'||input.trim().toLowerCase()==='valeurs multiples') throw Error('Saisie invalide.');
  if(field.type==='color') {
    if(!/^#[0-9a-f]{6}$/i.test(input)) throw Error('Couleur invalide.');
    return input.toLowerCase();
  }
  if(input.length>100||/[\x00-\x1f]/.test(input)) throw Error('Texte invalide.');
  return input;
}

// Toujours repartir de la version initiale. Un aperçu ne crée aucune entrée d'historique.
export function previewField(view,doc,selection,key,input) {
  const ids=Array.from(selection);
  if(view.doc!==doc||ids.length!==view.ids.size||new Set(ids).size!==ids.length||
      ids.some(id=>!view.ids.has(id))) throw Error('Sélection modifiée.');
  const field=inspectSelection(doc,ids).fields.find(f=>f.key===key);
  if(!field||!view.fields.some(f=>f.key===key)) throw Error('Propriété indisponible.');
  const value=parseField(field,input);
  if(!field.mixed&&value===field.value) return doc;
  const next={...doc};
  for(const group of doc.nodes?['nodes']:['atoms','bonds','items']) {
    next[group]=doc[group].map(row=>{
      if(!view.ids.has(row.id)||readValue(group,row,key)===value) return row;
      if(group==='nodes'&&key==='color')
        return {...row,paint:{weight:1,opacity:1,scale:1,...row.paint,color:value}};
      return {...row,[key]:value};
    });
  }
  return next;
}
