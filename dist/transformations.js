import {blank,atom,bond,graph,valence,merge,getBounds,components,item} from './model.js';
import {fromSmiles,toSmiles} from './formats.js';
import {matchGraph} from './catalog.js';
import {bondDirections,bondLength} from './geometry.js';
import {speciesDrawing} from './reactiontypes.js';

// Transformer sa propre molécule : motif reconnu >> motif obtenu, atomes numérotés.
// Conditions sur un atome numéroté : h1 (au moins un H), H1 (exactement un H), s (tétraédrique), n (voisins C ou H seulement hors motif).
// « + » : préférer l’atome le plus substitué ; « − » : le moins substitué.
const lines=`
Alcools|Oxydation ménagée en aldéhyde|[CH2:1][OH:2]>>[CH:1]=[O:2]|1h2 1s 2h1||PCC|CH₂Cl₂|alcool primaire
Alcools|Oxydation en acide carboxylique|[CH2:1][OH:2]>>[C:1](=[O:2])O|1h2 1s 2h1||KMnO₄ ou CrO₃|H⁺|alcool primaire
Alcools|Oxydation en cétone|[CH:1][OH:2]>>[C:1]=[O:2]|1H1 1s 1n 2h1||CrO₃ · H₂SO₄|acétone|alcool secondaire Jones
Alcools|Bromation par HBr|[C:1][OH:2]>>[C:1]Br|1s 1n 2h1||HBr concentré|Δ|halogénoalcane
Alcools|Chloration|[C:1][OH:2]>>[C:1]Cl|1s 1n 2h1||SOCl₂|pyridine|halogénoalcane
Alcools|Tosylation|[C:1][OH:2]>>[C:1][O:2]S(=O)(=O)c1ccc(C)cc1|1s 1n 2h1||TsCl|pyridine|activation
Alcools|Déshydratation|[C:1]([OH:2])[C:3]>>[C:1]=[C:3]|1s 1n 2h1 3h1 3s|3+|H₂SO₄|Δ · – H₂O|élimination Zaïtsev
Alcools|Alcoolate|[C:1][OH:2]>>[C:1][O-:2]|1s 1n 2h1||NaH|THF|base
Alcools|Acétylation|[C:1][OH:2]>>[C:1][O:2]C(C)=O|1s 1n 2h1||Ac₂O|pyridine|ester protection
Alcools|Synthèse de Williamson (méthylation)|[C:1][OH:2]>>[C:1][O:2]C|1n 2h1||1) NaH|2) CH₃I|éther-oxyde
Alcools|Williamson depuis l’alcoolate|[C:1][O-:2]>>[C:1][O:2]C|1n||CH₃I|THF|éther-oxyde
Halogénoalcanes|Substitution par HO⁻|[C:1][X:2]>>[C:1]O|1s 1n 1h1||NaOH|eau · acétone|SN2 alcool
Halogénoalcanes|Substitution par CN⁻|[C:1][X:2]>>[C:1]C#N|1s 1n 1h1||NaCN|DMSO|SN2 nitrile
Halogénoalcanes|Substitution par EtO⁻|[C:1][X:2]>>[C:1]OCC|1s 1n 1h2||EtONa|EtOH|SN2 Williamson éther
Halogénoalcanes|Substitution par une amine|[C:1][X:2]>>[C:1]NCC|1s 1n 1h1||CH₃CH₂NH₂|éthanol|SN2 Hofmann amine
Halogénoalcanes|Hydrolyse SN1|[C:1][X:2]>>[C:1]O|1s 1n 1H0||H₂O|acétone|tertiaire solvolyse
Halogénoalcanes|Élimination E2|[C:1]([X:2])[C:3]>>[C:1]=[C:3]|1s 1n 3h1 3s|3+|EtONa|EtOH · Δ|Zaïtsev alcène
Halogénoalcanes|Organomagnésien|[C:1][X:2]>>[C:1][Mg][X:2]|1n||Mg|Et₂O anhydre|Grignard
Tosylates|Substitution par CN⁻|[C:1][O:2][S:3]>>[C:1]C#N|1s 1h1||NaCN|DMSO|SN2 tosylate
Tosylates|Substitution par I⁻|[C:1][O:2][S:3]>>[C:1]I|1s 1h1||NaI|acétone|SN2 tosylate
Organomagnésiens|Addition sur le méthanal|[C:1][Mg:2]>>[C:1]CO|||1) HCHO|2) H₃O⁺|Grignard alcool primaire
Organomagnésiens|Addition sur l’éthanal|[C:1][Mg:2]>>[C:1]C(C)O|||1) CH₃CHO|2) H₃O⁺|Grignard alcool secondaire
Organomagnésiens|Addition sur l’acétone|[C:1][Mg:2]>>[C:1]C(C)(C)O|||1) CH₃COCH₃|2) H₃O⁺|Grignard alcool tertiaire
Organomagnésiens|Carboxylation|[C:1][Mg:2]>>[C:1]C(=O)O|||1) CO₂|2) H₃O⁺|Grignard acide carboxylique
Organomagnésiens|Ouverture de l’oxirane|[C:1][Mg:2]>>[C:1]CCO|||1) oxirane|2) H₃O⁺|Grignard époxyde
Organomagnésiens|Hydrolyse|[C:1][Mg:2]>>[C:1]|||H₃O⁺||Grignard alcane
Carbonyles|Réduction par NaBH₄|[C:1]=[O:2]>>[C:1][OH:2]|1n||1) NaBH₄ · EtOH|2) H₃O⁺|aldéhyde cétone alcool hydrure
Carbonyles|Addition de CH₃MgBr|[C:1]=[O:2]>>[C:1](C)[OH:2]|1n||1) CH₃MgBr · Et₂O|2) H₃O⁺|Grignard aldéhyde cétone
Carbonyles|Réaction de Wittig|[C:1]=[O:2]>>[C:1]=C|1n||Ph₃P=CH₂|THF|alcène aldéhyde cétone
Carbonyles|Acétalisation|[C:1]=[O:2]>>[C:1]1OCC[O:2]1|1n||HOCH₂CH₂OH|APTS · – H₂O|protection dioxolane
Carbonyles|Oxydation de l’aldéhyde|[C:1]=[O:2]>>[C:1](=[O:2])O|1n 1H1||KMnO₄|H⁺|acide carboxylique
Carbonyles|Alkylation de l’énolate|[C:3][C:1]=[O:2]>>[C:3](C)[C:1]=[O:2]|1n 3h1 3s||1) LDA|2) CH₃I|énolate méthylation
Carbonyles|Crotonisation avec le benzaldéhyde|[C:3][C:1]=[O:2]>>[C:3](=Cc1ccccc1)[C:1]=[O:2]|1n 3h2 3s||PhCHO · NaOH|Δ · – H₂O|aldolisation énone
Acides|Estérification de Fischer|[C:1](=[O:2])[OH:3]>>[C:1](=[O:2])[O:3]CC|3h1||EtOH · H⁺|Δ|ester
Acides|Chlorure d’acyle|[C:1](=[O:2])[OH:3]>>[C:1](=[O:2])Cl|3h1||SOCl₂||activation
Acides|Réduction par LiAlH₄|[C:1](=[O:2])[OH:3]>>[C:1][OH:2]|3h1||1) LiAlH₄ · Et₂O|2) H₃O⁺|alcool primaire
Acides|Carboxylate|[C:1](=[O:2])[OH:3]>>[C:1](=[O:2])[O-:3]|3h1||NaOH|eau|acide-base
Esters|Saponification|[C:1](=[O:2])[O:3][C:4]>>[C:1](=[O:2])[O-:3]|4s||NaOH|eau · Δ|hydrolyse carboxylate
Esters|Réduction par LiAlH₄|[C:1](=[O:2])[O:3][C:4]>>[C:1][OH:2]|4s||1) LiAlH₄ · Et₂O|2) H₃O⁺|alcool primaire
Esters|Réduction par DIBAL-H|[C:1](=[O:2])[O:3][C:4]>>[C:1]=[O:2]|4s||1) DIBAL-H · – 78 °C|2) H₃O⁺|aldéhyde
Esters|Double addition de CH₃MgBr|[C:1](=[O:2])[O:3][C:4]>>[C:1](C)(C)[OH:2]|4s||1) 2 CH₃MgBr · Et₂O|2) H₃O⁺|Grignard alcool tertiaire
Chlorures d’acyle|Alcoolyse|[C:1](=[O:2])[Cl:3]>>[C:1](=[O:2])OCC|||EtOH|pyridine|ester
Chlorures d’acyle|Aminolyse|[C:1](=[O:2])[Cl:3]>>[C:1](=[O:2])NCC|||2 CH₃CH₂NH₂|CH₂Cl₂|amide
Amides et nitriles|Hydrolyse de l’amide|[C:1](=[O:2])[N:3]>>[C:1](=[O:2])O|||H₂SO₄ · H₂O|Δ|acide carboxylique
Amides et nitriles|Hydrolyse du nitrile|[C:1]#[N:2]>>[C:1](=O)O|||H₂SO₄ · H₂O|Δ|acide carboxylique
Amides et nitriles|Réduction du nitrile|[C:1]#[N:2]>>[C:1][N:2]|||1) LiAlH₄ · Et₂O|2) H₂O|amine primaire
Alcènes|Hydrogénation|[C:1]=[C:2]>>[C:1][C:2]|||H₂ · Pd/C|EtOH|alcane réduction
Alcènes|Hydratation acide|[C:1]=[C:2]>>[C:1](O)[C:2]|1n 2n|1+|H₂O|H₂SO₄|Markovnikov alcool
Alcènes|Hydroboration-oxydation|[C:1]=[C:2]>>[C:1](O)[C:2]|1n 2n|1−|1) BH₃ · THF|2) H₂O₂ · NaOH|anti-Markovnikov alcool
Alcènes|Addition de HBr|[C:1]=[C:2]>>[C:1](Br)[C:2]|1n 2n|1+|HBr||Markovnikov halogénoalcane
Alcènes|Époxydation|[C:1]=[C:2]>>[C:1]1[C:2]O1|1n 2n||mCPBA|CH₂Cl₂|époxyde peracide
Alcènes|Dihydroxylation syn|[C:1]=[C:2]>>[C:1](O)[C:2]O|1n 2n||OsO₄ cat. · NMO|eau · acétone|diol
Alcènes|Coupure oxydante|[C:1]=[C:2]>>[C:1]=O.[C:2]=O|1n 2n||1) O₃|2) Zn · AcOH|ozonolyse carbonyle
Alcynes|Hydrogénation de Lindlar|[C:1]#[C:2]>>[C:1]=[C:2]|||H₂|Pd · Lindlar|alcène Z
Alcynes|Hydrogénation totale|[C:1]#[C:2]>>[C:1][C:2]|||H₂ · Pd/C|EtOH|alcane`;
export const transformations=lines.trim().split('\n').flatMap(line=>{
  const [family,name,rule,tests,prefer,above,below,words]=line.split('|'),rules=/X/.test(rule)?['Br','Cl','I']:[''];
  return rules.map(x=>{
    const [from,to]=rule.replaceAll('[X:',`[${x}:`).replaceAll('[X:',`[${x}:`).split('>>');
    return {family,name,from,to,tests:tests.split(' ').filter(Boolean),prefer,above,below:below??'',words:words??''};
  });
});
const read=smiles=>{
  const d=fromSmiles(smiles);
  for(const a of d.atoms) a.h=null;
  return d;
};
const single=(d,g,a)=>g.adj.get(a.id).every(({b})=>b.order===1);
function passes(rule,d,g,at,inside) {
  return rule.tests.every(test=>{
    const [,map,kind,n]=test.match(/^(\d)([hHsn])(\d?)$/),a=at.get(Number(map)),near=g.adj.get(a.id);
    const h=valence(a,near).h+near.filter(({other})=>g.atoms.get(other).el==='H').length;
    if(kind==='h') return h>=Number(n);
    if(kind==='H') return h===Number(n);
    if(kind==='s') return !a.aromatic&&single(d,g,a);
    return near.every(({other,b})=>inside.has(other)||(['C','H'].includes(g.atoms.get(other).el)&&b.order!==2));
  });
}
function crowded(d) {
  const linked=new Set(d.bonds.flatMap(b=>[b.a+b.b,b.b+b.a]));
  return d.atoms.some((a,i)=>d.atoms.slice(i+1).some(b=>!linked.has(a.id+b.id)&&Math.hypot(a.x-b.x,a.y-b.y)<24));
}
// Double liaison créée entre deux atomes déjà dessinés : ses deux chaînes se placent du même côté (cis) ou de part et d’autre.
function settle(d,p,q,cis) {
  const g=graph(d),ends=[p,q].map(id=>g.adj.get(id).filter(({other})=>other!==p&&other!==q));
  if(ends.some(list=>list.length!==1)) return;
  const [a,b]=[p,q].map(id=>g.atoms.get(id)),axis=Math.atan2(b.y-a.y,b.x-a.x),turned=[];
  for(const [end,link,base,side] of [[a,ends[0][0],axis+Math.PI,1],[b,ends[1][0],axis,cis?-1:1]]) {
    const branch=new Set([link.other]);
    for(const id of branch) for(const {other} of g.adj.get(id)) if(other!==end.id) branch.add(other);
    if(branch.has(p)&&branch.has(q)||branch.has(end===a?q:p)) return;
    const first=g.atoms.get(link.other),angle=base+side*Math.PI/3-Math.atan2(first.y-end.y,first.x-end.x);
    turned.push([end,branch,angle]);
  }
  for(const [end,branch,angle] of turned) for(const id of branch) {
    const c=g.atoms.get(id),x=c.x-end.x,y=c.y-end.y;
    c.x=end.x+x*Math.cos(angle)-y*Math.sin(angle);c.y=end.y+x*Math.sin(angle)+y*Math.cos(angle);
  }
}
// Dessin neuf : cycles réguliers, chaînes en zigzag, double liaison E sauf demande contraire.
function redraw(smiles,cis) {
  if(smiles.includes('@')) return speciesDrawing(smiles);
  const one=speciesDrawing(smiles.replace(/[/\\]/g,''));
  for(const b of one.bonds) if(b.order===2) settle(one,b.a,b.b,cis);
  return one;
}
function apply(source,rule,at) {
  const d=structuredClone(source),to=read(rule.to),kept=new Map(),from=read(rule.from);
  d.items=[];
  const byId=()=>new Map(d.atoms.map(a=>[a.id,a]));
  const wanted=new Map(to.atoms.filter(a=>a.map).map(a=>[a.map,a]));
  // Les liaisons du motif disparaissent, puis celles du produit sont posées.
  const pairs=from.bonds.map(b=>[b.a,b.b].map(id=>at.get(from.atoms.find(a=>a.id===id).map).id));
  d.bonds=d.bonds.filter(b=>!pairs.some(p=>p.includes(b.a)&&p.includes(b.b)));
  for(const [map,target] of at) if(wanted.has(map)) kept.set(wanted.get(map).id,target.id);
  // Un groupe partant emporte tout ce qu’il porte encore.
  const lost=new Set([...at].filter(([map])=>!wanted.has(map)).map(([,a])=>a.id));
  for(const id of lost) for(const b of d.bonds) if(b.a===id||b.b===id) {const other=b.a===id?b.b:b.a;if([...kept.values()].includes(other)) return null;lost.add(other);}
  d.atoms=d.atoms.filter(a=>!lost.has(a.id));d.bonds=d.bonds.filter(b=>!lost.has(b.a)&&!lost.has(b.b));
  const live=byId(),changed=new Set(kept.values());
  for(const [id,target] of kept) {
    const pattern=to.atoms.find(a=>a.id===id),a=live.get(target);
    Object.assign(a,{h:null,charge:pattern.charge,lonePairs:null,pairAngles:null,xyz:null});
  }
  for(const b of d.bonds) if(changed.has(b.a)||changed.has(b.b)) b.stereo='';
  for(const b of to.bonds) if(kept.has(b.a)&&kept.has(b.b)) d.bonds.push(bond(kept.get(b.a),kept.get(b.b),b.order));
  // Les atomes nouveaux se placent de proche en proche ; un cycle aromatique garde sa forme.
  const g=graph(to),todo=[...kept.keys()];let ring=false;
  for(const id of todo) for(const {other,b} of g.adj.get(id)) {
    if(kept.has(other)) {
      const p=kept.get(id),q=kept.get(other);
      if(!d.bonds.some(e=>[e.a,e.b].includes(p)&&[e.a,e.b].includes(q))) {d.bonds.push(bond(p,q,b.order));ring=true;}
      continue;
    }
    const model=g.atoms.get(other),here=graph(d),host=here.atoms.get(kept.get(id));
    // La direction qui s’écarte le plus du reste : la double liaison formée est alors E.
    const far=q=>d.atoms.reduce((sum,a)=>sum+(a===host?0:Math.min(200,Math.hypot(a.x-q.x,a.y-q.y))-(Math.hypot(a.x-q.x,a.y-q.y)<20?500:0)),0);
    const spot=bondDirections(host,here.adj.get(host.id).map(e=>here.atoms.get(e.other))).map(t=>({x:host.x+bondLength*Math.cos(t),y:host.y+bondLength*Math.sin(t)})).sort((p,q)=>far(q)-far(p))[0];
    const a=atom(spot.x,spot.y,model.el,{charge:model.charge,h:model.el==='C'&&!model.map?null:model.h??null,...(model.aromatic?{aromatic:true}:{})});
    d.atoms.push(a);d.bonds.push(bond(host,a,b.order));kept.set(other,a.id);todo.push(other);
  }
  for(const b of to.bonds) if(b.order===2&&[b.a,b.b].every(id=>to.atoms.some(a=>a.id===id&&a.map&&a.el==='C'))) settle(d,kept.get(b.a),kept.get(b.b),/Lindlar/.test(rule.name));
  if(components(d).length>1||rule.from.includes('#')) ring=true;
  if(ring||crowded(d)) {
    const redone=blank(d.title);let x=0;
    for(const part of components(d)) {const one=redraw(toSmiles({...part,items:[]}),/Lindlar/.test(rule.name)),b=getBounds(one,0);merge(redone,one,x+b.w/2,0);x+=b.w+16;}
    return redone;
  }
  return d;
}
// Toutes les transformations possibles de la molécule, sans répétition, la voie majoritaire d’abord.
export function transform(source,{family='',query=''}={}) {
  const molecule={...structuredClone(source),items:[],atoms:source.atoms.map(a=>({...a,map:null}))},g=graph(molecule),out=[];
  if(!molecule.atoms.length||molecule.atoms.length>120) return out;
  const wanted=query.toLowerCase().trim();
  for(const rule of transformations) {
    if(family&&rule.family!==family||wanted&&![rule.family,rule.name,rule.above,rule.below,rule.words].join(' ').toLowerCase().includes(wanted)) continue;
    const pattern=read(rule.from),found=[];
    for(const a of pattern.atoms) a.number=a.map;
    for(const a of pattern.atoms) a.map=null;
    matchGraph(pattern,molecule,false,null,null,mapping=>{
      const at=new Map(pattern.atoms.map(a=>[a.number,g.atoms.get(mapping.get(a.id)?.id??mapping.get(a.id))])),inside=new Set([...at.values()].map(a=>a.id));
      if(passes(rule,molecule,g,at,inside)) found.push(new Map(at));
      return found.length>=24;
    });
    const degree=a=>g.adj.get(a.id).filter(({other})=>g.atoms.get(other).el!=='H').length;
    const score=at=>!rule.prefer?0:degree(at.get(Number(rule.prefer[0])))*(rule.prefer[1]==='+'?-1:1);
    const products=[];
    for(const at of found.sort((a,b)=>score(a)-score(b))) {
      const made=apply(molecule,rule,at);
      if(!made||products.some(p=>p.score!==undefined&&same(p.product,made))) continue;
      products.push({rule,product:made,score:score(at)});
      if(products.length>=4) break;
    }
    const lead=products[0]?.score;
    out.push(...products.map(p=>({...p,minor:Boolean(rule.prefer)&&p.score>lead})));
  }
  return out;
}
function same(a,b) {
  if(a.atoms.length!==b.atoms.length||a.bonds.length!==b.bonds.length) return false;
  const [p,q]=[components(a),components(b)];
  try {return p.length===q.length&&p.every(x=>q.some(y=>matchGraph(x,y,true)));} catch {return false;}
}
// Flèche et produit, à droite de la molécule de départ.
export function nextStep(result,box) {
  const d=blank(result.rule.name),{above,below}=result.rule,width=Math.max(80,Math.max(above.length,below.length)*7.4+22);
  const y=box.y+box.h/2,x=box.x+box.w+16,b=getBounds(result.product,0);
  d.items.push(item('arrow',x,y,{style:'forward',x2:x+width,y2:y,...(above?{text:above}:{}),...(below?{textBelow:below}:{})}));
  const product=structuredClone(result.product);
  for(const a of product.atoms) {a.x+=x+width+16-b.x;a.y+=y-b.y-b.h/2;}
  d.atoms=product.atoms;d.bonds=product.bonds;
  return d;
}
