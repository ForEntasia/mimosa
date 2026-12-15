import {blank,merge,getBounds,item} from './model.js';
import {fromSmiles} from './formats.js';
import {matchGraph} from './catalog.js';

export const criteria={family:'Fonction',change:'Transformation',medium:'Milieu',selectivity:'Sélectivité',level:'Niveau'};
const rows=[
  ['Halogénoalcane','Substitution','Aprotique polaire','SN2','PCSI','CCCBr','CCCI','NaI · acétone','Bromure primaire accessible, précipitation de NaBr.','Une base encombrée favorise E2.','Centre tertiaire inaccessible en SN2.',11],
  ['Halogénoalcane','Élimination','Basique à chaud','E2','PCSI','CCCBr','C=CC','t-BuOK · t-BuOH · Δ','Base encombrée et hydrogène β accessible en anti.','Substitution concurrente sur ce carbone primaire.','Sans hydrogène β, pas de E2.',11],
  ['Halogénoalcane','Substitution','Aqueux','SN1','PCSI','CC(C)(C)Br','CC(C)(C)O','Eau','Centre tertiaire, solvant ionisant.','E1 concurrente à chaud.','Modèle inadapté au bromure de méthyle.',11],
  ['Alcène','Hydratation','Acide aqueux','Markovnikov','PCSI','C=CC','CC(O)C','H₂O · H⁺','Protonation donnant le cation secondaire.','Hydroboration puis oxydation pour l’alcool primaire.','Réarrangement possible sur un autre squelette.',8],
  ['Alcène','Hydratation','Éthéré puis aqueux','Anti-Markovnikov','PC','C=CC','CCCO','BH₃ · puis H₂O₂, HO⁻','Bore sur le carbone le moins encombré, addition syn.','Hydratation acide pour l’alcool secondaire.','Régiosélectivité parfois faible sur alcène interne.',8],
  ['Alcène','Hydrogénation','Catalytique','Addition syn','PCSI','C=CC','CCC','H₂ · Pd','Double liaison isolée et accessible.','Hydratation pour obtenir un alcool.','D’autres insaturations peuvent réagir.',8],
  ['Alcool','Oxydation','Anhydre','Oxydation ménagée','PCSI','CCO','CC=O','PCC · milieu sec','Alcool primaire, oxydation contrôlée.','En milieu aqueux oxydant, acide possible.','Un alcool secondaire donne une cétone.',17],
  ['Alcool','Oxydation','Acide aqueux','Oxydation ménagée','PCSI','CC(O)C','CC(=O)C','Dichromate · H⁺','Alcool secondaire portant un H sur le carbone fonctionnel.','Déshydratation en milieu acide chaud sans oxydant.','Ne se transpose pas aux alcools tertiaires.',17],
  ['Cétone','Réduction','Alcoolique','Carbonyle','PCSI','CC(=O)C','CC(O)C','NaBH₄ · éthanol','Cétone simple puis protonation de l’alcoolate.','LiAlH₄ en milieu sec puis hydrolyse.','Un aldéhyde présent peut aussi réagir.',19],
  ['Aldéhyde','Réduction','Alcoolique','Carbonyle','PCSI','CC=O','CCO','NaBH₄ · éthanol','Aldéhyde simple sans autre carbonyle.','Hydrogénation catalytique possible.','Une cétone voisine peut aussi être réduite.',19],
  ['Acide carboxylique','Estérification','Acide alcoolique','Substitution acyle','PC','CC(=O)O','CC(=O)OCC','EtOH · H⁺ · Δ','Éthanol en excès, équilibre de Fischer.','Hydrolyse inverse en présence d’eau.','Conversion limitée sans déplacement de l’équilibre.',21],
  ['Ester','Hydrolyse','Basique aqueux','Substitution acyle','PC','CC(=O)OCC','CC(=O)[O-]','HO⁻ · eau','Saponification, éthanol coproduit.','Hydrolyse acide réversible.','Après acidification, on obtient l’acide.',21]
];
export const examples=rows.map(([family,change,medium,selectivity,level,start,end,conditions,hypothesis,alternative,exception,chapter])=>
  ({family,change,medium,selectivity,level,start,end,conditions,hypothesis,alternative,exception,reference:'J. McMurry, Organic Chemistry, OpenStax, chap. '+chapter}));
export function organicMatches(filters,substrate=null) {
  return examples.filter(e=>Object.keys(criteria).every(k=>!filters[k]||filters[k]===e[k])&&
    (!substrate||matchGraph(fromSmiles(e.start),substrate,true)));
}
export function organicDrawing(e) {
  const d=blank(e.change),a=fromSmiles(e.start),b=fromSmiles(e.end);
  const x=getBounds(a).w/2,y=getBounds(b).w/2;
  merge(d,a,-100-x,0);merge(d,b,100+y,0);
  d.items.push(item('arrow',-90,0,{style:'forward',x2:90,y2:0}),
    item('text',0,-24,{text:e.conditions,align:'middle',textSize:13}),
    item('text',0,Math.max(getBounds(a).h,getBounds(b).h)/2+12,{text:e.change+' · '+e.selectivity,align:'middle',textSize:13}));
  return d;
}
