// Une description commune à tous les objets de Mimosa : atomes, liaisons, tracés, pièces, fils et constructions.
// Ce module ne dépend d’aucun autre : les validateurs s’en servent pour ne perdre aucune information inconnue.
const words=text=>text.split(' ');
export const knownFields={
  document:words('version title atoms bonds items mechanism nmrLinks'),
  atom:words('role sdfId sdfData sdfTitle showCarbon id x y el charge aromatic h isotope xyz pairAngles lonePairs radical map displayLabel color abbreviation'),
  bond:words('id a b order stereo ezUnspecified color appearance'),
  item:words('id type x y x2 y2 style text textBelow rotation curve curveScale startRef endRef color group points tips pathArrow rows image contactKind plate mount fill strokeSize dash textSize font align bold italic underline'),
  mount:words('domain subject nodes links groups layers guides netColors potentials loops numbered readings'),
  node:words('id key x y turn label layer group angle pendulumAngle scale value note study vector provenance paint labelSide optics jointSize callouts portType contents hideHighlights flipX flipY electricStyle netScope realModel sense netOffset'),
  link:words('id a b layer group mark hose ray opticStyle simulated rigid bends mechanical'),
  guide:words('id type refs layer group height topView angularMode t circle oriented label subtract'),
  shelf:words('id name parent hidden locked'),
  project:words('format version name pages active trash')
};
const fieldSets=Object.fromEntries(Object.entries(knownFields).map(([kind,list])=>[kind,new Set(list)]));
const refused=new Set(['__proto__','constructor','prototype','toJSON']);

// Champs qu’une autre version de Mimosa a pu ajouter. Ils sont gardés tels quels, sans jamais être interprétés.
// Un champ connu mais invalide n’en fait pas partie : le validateur décide.
export function unknownFields(input,kind) {
  const kept={},known=fieldSets[kind];
  let count=0;
  for(const key of Object.keys(input??{})) {
    if(known.has(key)||refused.has(key)||key.length>64||input[key]===undefined) continue;
    let text;
    try {text=JSON.stringify(input[key]);} catch {continue;}
    if(text===undefined||text.length>20000||++count>32) continue;
    kept[key]=JSON.parse(text);
  }
  return kept;
}

const middle=(a,b)=>(a+(b??a))/2;
const itemNames={text:'texte',node:'étape',arrow:'flèche',plus:'séparateur +'};
const own=(row,shared)=>Object.fromEntries(Object.entries(row).filter(([key])=>!shared.has(key)));
const sharedKeys=new Set(words('id x y x2 y2 turn angle rotation scale paint color layer group label text note'));

// Mêmes informations de base pour chaque objet : numéro, type, place, angle, taille, couleur, calque, nom, note.
// « propre » garde ce qui n’a de sens que pour la chimie, les circuits, l’optique ou le dessin.
export function describeObjects(document,{symbolName=key=>key,shapeName=key=>key}={}) {
  const rows=[],push=row=>rows.push({angle:0,size:null,color:null,layer:null,group:null,name:'',note:'',...row});
  const atoms=new Map(document.atoms.map(a=>[a.id,a]));
  for(const a of document.atoms) push({id:a.id,type:'atome',kind:'atome '+a.el,home:'structure',x:a.x,y:a.y,color:a.color??null,name:a.displayLabel??'',propre:own(a,sharedKeys)});
  for(const b of document.bonds) {
    const a=atoms.get(b.a),z=atoms.get(b.b);
    push({id:b.id,type:'liaison',kind:'liaison',home:'structure',x:middle(a.x,z.x),y:middle(a.y,z.y),angle:Math.atan2(z.y-a.y,z.x-a.x)*180/Math.PI,color:b.color??null,propre:own(b,sharedKeys)});
  }
  for(const i of document.items) {
    if(i.mount) {describeMount(i.mount,symbolName).forEach(row=>push({...row,container:i.id}));continue;}
    const long=i.x2!==undefined;
    push({id:i.id,type:'tracé',kind:itemNames[i.type]??shapeName(i.style)?.toLowerCase()??'tracé',home:'draw',x:middle(i.x,i.x2),y:middle(i.y,i.y2),angle:i.rotation??0,
      size:long?[Math.abs(i.x2-i.x),Math.abs(i.y2-i.y)]:null,color:i.color??null,group:i.group??null,name:i.text??'',propre:own(i,sharedKeys)});
  }
  return rows;
}
export function describeMount(mount,symbolName=key=>key) {
  const home=mount.domain==='chemistry'?'chemistry':mount.subject??'general',nodes=new Map(mount.nodes.map(n=>[n.id,n]));
  const common=row=>({id:row.id,layer:row.layer??null,group:row.group??null,home,propre:own(row,sharedKeys)});
  return [
    ...mount.nodes.map(n=>({...common(n),type:'pièce',kind:symbolName(n.key),x:n.x,y:n.y,angle:90*(n.turn??0)+(n.angle??0),size:(n.scale??1)*(n.paint?.scale??1),color:n.paint?.color??null,name:n.label??'',note:n.note??''})),
    ...mount.links.map(l=>{
      const a=nodes.get(l.a.id),b=nodes.get(l.b.id);
      return {...common(l),type:'liaison',kind:l.mechanical?'tracé mécanique':'liaison',x:middle(a.x,b.x),y:middle(a.y,b.y),color:l.hose?.color??null,name:l.mechanical?.label??l.mark?.text??''};
    }),
    ...(mount.guides??[]).map(g=>({...common(g),type:'construction',kind:'construction',x:null,y:null,name:g.label??''}))
  ];
}
