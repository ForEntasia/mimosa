import {blank,merge,getBounds,item} from './model.js';
import {fromSmiles} from './formats.js';
import {matchGraph} from './catalog.js';

export const criteria={family:'Fonction',change:'Transformation',medium:'Milieu',selectivity:'Sélectivité',level:'Niveau'};
// Exemples rédigés pour Mimosa. Ordre : critères, substrat, produit, conditions, quand l’employer, autre voie, limite.
const rows=[
  ['Halogénoalcane','Substitution','Aprotique polaire','SN2','PCSI','CCCCBr','CCCCI','NaI · acétone','Carbone primaire peu encombré. NaBr précipite et entraîne la réaction.','Tosylate de l’alcool, puis NaI.','Un carbone tertiaire ne réagit pas de cette façon.'],
  ['Halogénoalcane','Élimination','Basique à chaud','E2','PCSI','CCCCBr','CCC=C','t-BuOK · t-BuOH · Δ','Base trop volumineuse pour attaquer le carbone : elle arrache un H voisin.','Déshydratation du butan-1-ol en milieu acide.','Avec l’éthanolate, moins encombré, la substitution l’emporte.'],
  ['Halogénoalcane','Substitution','Aqueux','SN1','PCSI','CCC(C)(C)Cl','CCC(C)(C)O','Eau · acétone','Le carbocation tertiaire est stabilisé et le solvant sépare les ions.','Hydratation acide du 2-méthylbut-2-ène.','Chauffer favorise l’alcène.'],
  ['Alcène','Hydratation','Acide aqueux','Markovnikov','PCSI','CCC=C','CCC(C)O','H₂O · H₂SO₄','L’eau se fixe sur le carbone le plus substitué, là où la charge + est la plus stable.','Hydroboration si l’on veut l’alcool primaire.','Un carbocation peut se réarranger : vérifier le squelette obtenu.'],
  ['Alcène','Hydratation','Éthéré puis aqueux','Anti-Markovnikov','PC','CCC=C','CCCCO','1) BH₃ · THF  2) H₂O₂ · HO⁻','Le bore, volumineux, choisit le bout de chaîne. OH prend ensuite sa place.','Hydratation acide si l’on veut l’alcool secondaire.','Deux carbones aussi encombrés l’un que l’autre donnent un mélange.'],
  ['Alcène','Hydrogénation','Catalytique','Addition syn','PCSI','CC1=C(C)CCCC1','CC1C(C)CCCC1','H₂ · Pd sur charbon','Les deux H arrivent par la même face : les méthyles se retrouvent en cis.','Aucune réaction sans catalyseur.','Un alcyne ou un éther benzylique de la molécule réagirait aussi.'],
  ['Alcool','Oxydation','Anhydre','Oxydation ménagée','PCSI','CCCCO','CCCC=O','PCC · CH₂Cl₂','Sans eau, l’aldéhyde n’est pas oxydé à son tour.','Distiller l’aldéhyde au fur et à mesure.','Dans l’eau, on obtient l’acide butanoïque.'],
  ['Alcool','Oxydation','Acide aqueux','Oxydation ménagée','PCSI','OC1CCCCC1','O=C1CCCCC1','NaClO · acide éthanoïque','Un alcool secondaire s’arrête à la cétone, même dans l’eau.','Oxydant au chrome(VI), à éviter car cancérogène.','Un alcool tertiaire n’a pas de H à perdre.'],
  ['Cétone','Réduction','Alcoolique','Carbonyle','PCSI','O=C1CCCCC1','OC1CCCCC1','NaBH₄ · éthanol','Réducteur doux, facile à manipuler, sans effet sur un ester.','LiAlH₄ dans l’éther sec, puis hydrolyse.','Un aldéhyde de la même molécule serait réduit en premier.'],
  ['Aldéhyde','Réduction','Alcoolique','Carbonyle','PCSI','O=Cc1ccccc1','OCc1ccccc1','NaBH₄ · éthanol','L’hydrure attaque le carbone du C=O, le solvant apporte le proton.','LiAlH₄, inutilement puissant ici.','Protéger l’aldéhyde en acétal si l’on veut le garder.'],
  ['Acide carboxylique','Estérification','Acide alcoolique','Substitution acyle','PC','CC(=O)O','CC(=O)OCCC(C)C','3-méthylbutan-1-ol · H⁺ · Δ','L’acide sert de catalyseur. Un excès d’un réactif déplace l’équilibre. Odeur de banane.','Anhydride éthanoïque : réaction totale.','Environ deux tiers de conversion avec un mélange 1 pour 1.'],
  ['Ester','Hydrolyse','Basique aqueux','Substitution acyle','PC','CC(=O)OCCC(C)C','CC(=O)[O-]','NaOH · eau · Δ','Le carboxylate ne réagit plus avec l’alcool : la réaction est totale.','Hydrolyse acide, qui reste un équilibre.','Il faut acidifier à la fin pour récupérer l’acide.']
];
export const examples=rows.map(([family,change,medium,selectivity,level,start,end,conditions,hypothesis,alternative,exception])=>
  ({family,change,medium,selectivity,level,start,end,conditions,hypothesis,alternative,exception,reference:'Exemple Mimosa'}));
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
