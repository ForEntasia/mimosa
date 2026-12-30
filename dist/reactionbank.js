import {textReaction,balanceMatrix} from './reactions.js';
import {blank,item} from './model.js';
import {examples,organicDrawing} from './organic.js';
import {foldReference} from './referenceview.js';
import {matchGraph} from './catalog.js';
import {fromSmiles} from './formats.js';

// Fiches rédigées pour Mimosa, rangées selon les programmes de PCSI et de PC.
// Chaque ligne : identifiant | nom | mécanisme | équation | conditions | à retenir | substrat et produit dessinés.
export const bank=[];
function section(domain,family,rows){
  for(const line of rows.trim().split('\n')){
    const [id,name,mechanism,equation,conditions,note,start,end]=line.split('|');
    bank.push({id,domain,family,name,mechanism,equation,conditions,note,start,end,reference:'Fiche Mimosa'});
  }
}
section('Équilibre et vitesse','Avancement',`
bilan|Sens d’évolution d’un système|Bilan|a A + b B ⇌ c C + d D|T et P fixées|Q < K : le système produit C et D. Q > K : il reforme A et B. Q = K : plus rien ne change à l’échelle macroscopique.
formation|Réaction de formation de l’eau|Bilan|2 H₂ + O₂ → 2 H₂O|Corps simples dans leur état de référence|Pour une mole d’eau, diviser tous les coefficients par deux.
rupture|Rupture homolytique de H₂|Dissociation|H₂ → 2 H|Phase gazeuse|L’énergie de liaison est toujours positive : casser une liaison coûte de l’énergie.`);
section('Équilibre et vitesse','Lois de vitesse',`
simple|Un seul réactif|Loi de vitesse|a A → produits|Volume et température constants|[A] linéaire en t : ordre 0. ln[A] linéaire : ordre 1. 1/[A] linéaire : ordre 2.
decay|Désintégration radioactive|Désintégration|noyau père → noyau fils + particule|Aucune influence de T ni de P|Toujours d’ordre 1 : la demi-vie ne dépend pas de la quantité de départ.
double|Deux réactifs, dégénérescence de l’ordre|Loi de vitesse|A + B → produits|B en large excès|[B] ne varie presque pas. On mesure l’ordre partiel en A et une constante apparente.
inverses|Réaction renversable|Réversible|A ⇌ B|Réacteur fermé|Les deux vitesses finissent par s’égaler. Pour deux actes d’ordre 1, K = k₁/k₋₁.`);
section('Équilibre et vitesse','Réactions composées',`
suite|Réactions en série|Séquence|A → B puis B → C|Deux étapes d’ordre 1|[B] passe par un maximum. L’étape la plus lente fixe la vitesse de formation de C.
jumelles|Réactions parallèles depuis les mêmes réactifs|Parallèle|A + B → C et A + B → D|Contrôle cinétique, mêmes ordres|Le rapport [C]/[D] reste égal au rapport des constantes de vitesse.
concurrentes|Deux réactifs pour une même cible|Parallèle|A + B → D et A + C → E|B et C en présence de A|A va surtout vers le partenaire qui réagit le plus vite.
aer|Équilibre rapidement établi|Séquence|A ⇌ X puis X → B|Première étape rapide dans les deux sens|Remplacer [X] par K[A] dans la vitesse de l’étape lente.
enzyme|Catalyse enzymatique|Catalyse|E + S ⇌ ES → E + P|Substrat en grand excès devant l’enzyme|À forte concentration en substrat, l’enzyme est saturée et la vitesse plafonne.`);
section('Métaux et complexes','Formation des complexes',`
complexe|Constante globale de formation|Association|M + n L ⇌ MLₙ|Solution aqueuse|βₙ est le produit des constantes des étapes successives.
dissociation|Dissociation complète du complexe|Dissociation|MLₙ ⇌ M + n L|Solution aqueuse|Sa constante vaut 1/βₙ : plus elle est petite, plus le complexe est stable.
palier|Perte d’un seul ligand|Dissociation|MLₙ ⇌ MLₙ₋₁ + L|Solution aqueuse|MLₙ domine quand pL est inférieur au pKd de cette étape.
chelate|Effet chélate|Échange|ML₂ + Z ⇌ MZ + 2 L|Z est un ligand bidente|Une espèce de plus est libérée : l’entropie favorise le complexe chélaté.
argent|Diamminoargent(I)|Association|Ag⁺ + 2 NH₃ ⇌ Ag(NH₃)₂⁺|Ammoniac en excès|Complexe incolore et linéaire, qui explique la dissolution de AgCl dans l’ammoniac.`);
section('Métaux et complexes','Étapes d’un cycle catalytique',`
associatif|Substitution associative|Échange|ML + Y → MLY puis MLY → MY + L|Centre métallique insaturé|Y entre avant que L parte. La vitesse dépend de Y.
dissociatif|Substitution dissociative|Échange|ML → M + L puis M + Y → MY|Complexe à 18 électrons|L part d’abord et libère un site. Le départ est l’étape lente.
addox|Addition oxydante|Addition|M + X–Y → X–M–Y|Métal riche en électrons, site libre|Le nombre d’oxydation du métal et sa coordinence augmentent de deux.
insertion|Insertion d’un ligand|Insertion|M(H)(C₂H₄) → M–C₂H₅|Ligands voisins, en position cis|Le nombre d’oxydation ne change pas. Un site se libère.
beta|β-élimination d’hydrure|Élimination|M–C₂H₅ → M(H)(C₂H₄)|Site libre et H sur le carbone β|C’est l’inverse de l’insertion d’un alcène dans une liaison M–H.
alpha|α-élimination d’hydrure|Élimination|M–CH₂R → M(H)(=CHR)|H sur le carbone α|Elle conduit à un carbène lié au métal.
elimred|Élimination réductrice|Élimination|X–M–Y → M + X–Y|X et Y en position cis|Étape inverse de l’addition oxydante : le produit part et le catalyseur se reforme.
rhodium|Hydrogénation par le catalyseur de Wilkinson|Catalyse|C₄H₈ + H₂ → C₄H₁₀|RhCl(PPh₃)₃ · toluène|Addition oxydante de H₂, coordination de l’alcène, insertion, puis élimination réductrice.|CCC=C|CCCC`);
section('Solutions','Acides et bases',`
proton|Couple acide-base|Demi-équation|AH ⇌ A⁻ + H⁺|Écriture formelle|H⁺ n’existe pas seul dans l’eau : une base le capte toujours.
transfert|Réaction acide-base|Protonation|A₁H + A₂⁻ ⇌ A₁⁻ + A₂H|Solution aqueuse|K = 10^(pKa₂ − pKa₁). La réaction est favorable si A₁H est l’acide le plus fort.
eau|Autoprotolyse de l’eau|Protonation|2 H₂O ⇌ H₃O⁺ + HO⁻|Eau à 25 °C|Ke = 10⁻¹⁴. L’eau joue à la fois l’acide et la base.
acidite|Acide faible dans l’eau|Protonation|AH + H₂O ⇌ A⁻ + H₃O⁺|Solution aqueuse|À pH = pKa, autant d’acide que de base conjuguée : c’est la composition d’un tampon.
chlorhydrique|Chlorure d’hydrogène dans l’eau|Protonation|HCl + H₂O → H₃O⁺ + Cl⁻|Gaz très soluble dans l’eau|Acide fort : HCl n’existe plus en solution. pH = −log C si C reste supérieure à 10⁻⁶ mol/L.
nitrique|Acide nitrique dans l’eau|Protonation|HNO₃ + H₂O → H₃O⁺ + NO₃⁻|Solution aqueuse diluée|Acide fort. Ses ions nitrate sont aussi oxydants, contrairement à Cl⁻.
sulfurique|Acide sulfurique, premier proton|Protonation|H₂SO₄ + H₂O → HSO₄⁻ + H₃O⁺|Verser l’acide dans l’eau, jamais l’inverse|Réaction totale et très exothermique.
sulfate|Acide sulfurique, second proton|Protonation|HSO₄⁻ + H₂O ⇌ SO₄²⁻ + H₃O⁺|Solution aqueuse|pKa ≈ 2,0 : la seconde acidité n’est pas forte.
ammoniaque|Ammoniac dans l’eau|Protonation|NH₃ + H₂O ⇌ NH₄⁺ + HO⁻|Solution aqueuse|Base faible, pKa du couple ≈ 9,2.
bicarbonate|Hydrogénocarbonate, espèce amphotère|Protonation|2 HCO₃⁻ ⇌ CO₂ + CO₃²⁻ + H₂O|Solution d’hydrogénocarbonate de sodium|Il réagit sur lui-même. pH proche de la moyenne des deux pKa, soit 8,3.
soude|Dissolution de la soude|Dissolution|NaOH(s) → Na⁺ + HO⁻|Eau, dissolution très exothermique|Base forte. La solution absorbe le CO₂ de l’air et doit être titrée avant usage.
potasse|Dissolution de la potasse|Dissolution|KOH(s) → K⁺ + HO⁻|Eau ou éthanol|Base forte, plus soluble que la soude dans l’éthanol.`);
section('Solutions','Précipitation',`
sel|Dissolution d’un solide ionique|Dissolution|AX(s) ⇌ A⁺ + X⁻|Solution saturée|Ks = [A⁺][X⁻] seulement s’il reste du solide. Sans solide, Q est inférieur à Ks.
agi|Iodure d’argent|Précipitation|Ag⁺ + I⁻ ⇌ AgI(s)|Solutions aqueuses|Précipité jaune, bien moins soluble que AgCl : pKs ≈ 16.
calcaire|Calcaire et eau gazeuse|Dissolution|CaCO₃(s) + CO₂ + H₂O ⇌ Ca²⁺ + 2 HCO₃⁻|Eau chargée en CO₂|Dans ce sens, la roche se creuse. Dans l’autre, les stalactites et le tartre se forment.
solph|Dissolution d’un hydroxyde par un acide|Protonation|Mg(OH)₂(s) + 2 H₃O⁺ ⇌ Mg²⁺ + 4 H₂O|Milieu acide|L’acide consomme HO⁻ : la solubilité augmente quand le pH baisse.
sollig|Dissolution par complexation|Association|AgCl(s) + 2 NH₃ ⇌ Ag(NH₃)₂⁺ + Cl⁻|Ammoniac concentré|Le ligand capte Ag⁺ : le solide se redissout. Test classique des ions chlorure.
commun|Effet d’ion commun|Précipitation|Ag⁺ + Cl⁻ ⇌ AgCl(s)|Présence de NaCl|Ajouter un ion déjà contenu dans le solide diminue sa solubilité.`);
for(const row of `
h3po4|Acide phosphorique|H₃PO₄|H₂PO₄⁻|2,1|Première des trois acidités.
h2po4|Dihydrogénophosphate|H₂PO₄⁻|HPO₄²⁻|7,2|Tampon courant au voisinage de la neutralité.
hpo4|Hydrogénophosphate|HPO₄²⁻|PO₄³⁻|12,3|Troisième acidité, invisible lors d’un titrage dans l’eau.
co2|Dioxyde de carbone dissous|CO₂|HCO₃⁻|6,4|Rend l’eau de pluie légèrement acide.
hco3|Hydrogénocarbonate|HCO₃⁻|CO₃²⁻|10,3|Couple des eaux dures et du bicarbonate.
oxalique|Acide oxalique|H₂C₂O₄|HC₂O₄⁻|1,2|Diacide, aussi réducteur face au permanganate.
hox|Hydrogénooxalate|HC₂O₄⁻|C₂O₄²⁻|4,3|L’ion oxalate est un ligand bidente.
h2so3|Acide sulfureux|H₂SO₃|HSO₃⁻|1,8|En solution, l’espèce présente est surtout SO₂ dissous.
h2s|Sulfure d’hydrogène|H₂S|HS⁻|7,0|Gaz très toxique, à l’odeur d’œuf pourri.
hs|Hydrogénosulfure|HS⁻|S²⁻|13|Valeur mal connue : les tables donnent de 12 à plus de 17.
hf|Fluorure d’hydrogène|HF|F⁻|3,2|Acide faible mais très dangereux pour la peau et les os.
hno2|Acide nitreux|HNO₂|NO₂⁻|3,3|Instable, préparé au moment de l’emploi.
benzo|Acide benzoïque|C₆H₅COOH|C₆H₅COO⁻|4,2|Peu soluble dans l’eau, contrairement à sa base conjuguée : on l’extrait ainsi.
acetate|Acide éthanoïque|CH₃COOH|CH₃COO⁻|4,8|Acide du vinaigre.
hclo|Acide hypochloreux|HClO|ClO⁻|7,5|HClO désinfecte bien mieux que ClO⁻. Acidifier l’eau de Javel libère du dichlore toxique.
hcn|Cyanure d’hydrogène|HCN|CN⁻|9,2|Ne jamais acidifier un cyanure : HCN est un gaz mortel.
nh4|Ion ammonium|NH₄⁺|NH₃|9,2|Avec NH₃, forme un tampon basique.`.trim().split('\n')){
  const [id,name,a,b,pka,note]=row.split('|');
  section('Solutions','Couple acide-base',[id,name,'Protonation',a+' + '+(a==='CO₂'?'2 ':'')+'H₂O ⇌ '+b+' + H₃O⁺','pKa ≈ '+pka+' à 25 °C',note].join('|'));
}
for(const row of `
thymol1|Bleu de thymol, premier virage|1,2–2,8|rouge|jaune|Acide fort concentré.
helianthine|Hélianthine|3,1–4,4|rouge|jaune|Titrage d’une base faible par un acide fort.
bromocresol|Vert de bromocrésol|3,8–5,4|jaune|bleu|Teinte verte au milieu de la zone.
methyle|Rouge de méthyle|4,2–6,3|rouge|jaune|Équivalence légèrement acide.
bromothymol|Bleu de bromothymol|6,0–7,6|jaune|bleu|Titrage d’un acide fort par une base forte.
cresol|Rouge de crésol|7,2–8,8|jaune|rouge|Équivalence légèrement basique.
thymol2|Bleu de thymol, second virage|8,0–9,6|jaune|bleu|Titrage d’un acide faible par une base forte.
phenolp|Phénolphtaléine|8,2–10,0|incolore|rose|Titrage d’un acide faible. Se décolore en milieu très basique.
alizarine|Jaune d’alizarine|10,1–12,0|jaune|rouge orangé|Milieu nettement basique.`.trim().split('\n')){
  const [id,name,range,a,b,note]=row.split('|');
  section('Solutions','Indicateur coloré',[id,name,'Virage','forme acide ('+a+') ⇌ forme basique ('+b+') + H⁺','Zone de virage · pH '+range,note+' L’équivalence doit tomber dans la zone.'].join('|'));
}
section('Oxydoréduction','Transferts d’électrons',`
electron|Demi-équation électronique|Demi-équation|Ox + n e⁻ ⇌ Red|À une électrode ou en solution|L’oxydant gagne des électrons, le réducteur en cède. Les électrons ne restent jamais libres dans l’eau.
pile|Pile Daniell|Bilan|Cu²⁺ + Zn → Cu + Zn²⁺|Deux compartiments et un pont salin|Le zinc est l’anode et le pôle négatif. Le cuivre se dépose à la cathode.
electrolyse|Électrolyse de l’eau|Bilan|2 H₂O → 2 H₂ + O₂|Générateur · électrolyte inerte|Réaction forcée. Il se forme deux fois plus de H₂ que de O₂.
plomb|Accumulateur au plomb|Bilan|Pb + PbO₂ + 2 HSO₄⁻ + 2 H⁺ ⇌ 2 PbSO₄ + 2 H₂O|Acide sulfurique|Sens direct à la décharge, sens inverse à la charge.
dismutation|Dismutation de l’eau oxygénée|Bilan|2 H₂O₂ → 2 H₂O + O₂|Catalyseur : MnO₂, Fe³⁺ ou catalase|H₂O₂ est à la fois l’oxydant et le réducteur.
mediation|Médiamutation du chlore|Bilan|ClO⁻ + Cl⁻ + 2 H⁺ → Cl₂ + H₂O|Milieu acide|Accident classique : eau de Javel et détartrant dégagent du dichlore toxique.
iodometrie|Titrage du diiode|Bilan|I₂ + 2 S₂O₃²⁻ → 2 I⁻ + S₄O₆²⁻|Empois d’amidon près de l’équivalence|La couleur bleue disparaît à l’équivalence.`);
for(const row of `
k|Potassium|K⁺ + e⁻ ⇌ K|−2,93|Réducteur violent, réagit avec l’eau.
ba|Baryum|Ba²⁺ + 2 e⁻ ⇌ Ba|−2,91|Alcalino-terreux très réducteur.
ca|Calcium|Ca²⁺ + 2 e⁻ ⇌ Ca|−2,87|Réduit l’eau à froid.
na|Sodium|Na⁺ + e⁻ ⇌ Na|−2,71|Se conserve sous huile.
al|Aluminium|Al³⁺ + 3 e⁻ ⇌ Al|−1,66|Protégé à l’air par une couche d’alumine.
mn20|Manganèse(II) et manganèse|Mn²⁺ + 2 e⁻ ⇌ Mn|−1,18|Métal attaqué par les acides.
murh|Eau et dihydrogène, milieu basique|2 H₂O + 2 e⁻ ⇌ H₂ + 2 HO⁻|−0,83|Valeur à pH 14. Limite basse du domaine de stabilité de l’eau.
zn|Zinc|Zn²⁺ + 2 e⁻ ⇌ Zn|−0,76|Protège le fer par corrosion sacrificielle.
fe20|Fer(II) et fer|Fe²⁺ + 2 e⁻ ⇌ Fe|−0,44|Première étape de la corrosion du fer.
sn|Étain|Sn²⁺ + 2 e⁻ ⇌ Sn|−0,14|Moins réducteur que le fer : une boîte rayée rouille.
pb|Plomb|Pb²⁺ + 2 e⁻ ⇌ Pb|−0,13|Souvent passivé par un sel insoluble.
fe30|Fer(III) et fer|Fe³⁺ + 3 e⁻ ⇌ Fe|−0,04|Se déduit des deux autres couples du fer en combinant nE°.
h2|Proton et dihydrogène|2 H⁺ + 2 e⁻ ⇌ H₂|0,00|Origine de l’échelle des potentiels, par convention.
tetrathionate|Tétrathionate et thiosulfate|S₄O₆²⁻ + 2 e⁻ ⇌ 2 S₂O₃²⁻|0,08|Réducteur des titrages du diiode.
cu21|Cuivre(II) et cuivre(I)|Cu²⁺ + e⁻ ⇌ Cu⁺|0,16|Cu⁺ se dismute dans l’eau.
cu20|Cuivre(II) et cuivre|Cu²⁺ + 2 e⁻ ⇌ Cu|0,34|Le cuivre n’est pas attaqué par H⁺ seul.
thiosulfate|Thiosulfate et soufre|S₂O₃²⁻ + 6 H⁺ + 4 e⁻ ⇌ 2 S + 3 H₂O|0,5|En milieu acide, le thiosulfate se dismute et la solution se trouble.
i|Diiode et iodure|I₂ + 2 e⁻ ⇌ 2 I⁻|0,54|Avec un excès d’iodure, I₂ passe en solution sous forme I₃⁻.
mn76|Permanganate et manganate|MnO₄⁻ + e⁻ ⇌ MnO₄²⁻|0,56|Milieu très basique : du violet au vert.
dioxygene|Dioxygène et eau oxygénée|O₂ + 2 H⁺ + 2 e⁻ ⇌ H₂O₂|0,70|Ici, H₂O₂ est le réducteur.
fe32|Fer(III) et fer(II)|Fe³⁺ + e⁻ ⇌ Fe²⁺|0,77|Titrage par le permanganate ou le cérium(IV).
hg1|Mercure(I)|Hg₂²⁺ + 2 e⁻ ⇌ 2 Hg|0,79|L’ion est un dimère, Hg₂²⁺.
ag|Argent|Ag⁺ + e⁻ ⇌ Ag|0,80|Électrode de mesure des titrages par précipitation.
hg2|Mercure(II)|Hg²⁺ + 2 e⁻ ⇌ Hg|0,85|Bilan global, sans passer par Hg₂²⁺.
br|Dibrome et bromure|Br₂ + 2 e⁻ ⇌ 2 Br⁻|1,07|Le dichlore oxyde les bromures.
mn42|Dioxyde de manganèse et manganèse(II)|MnO₂ + 4 H⁺ + 2 e⁻ ⇌ Mn²⁺ + 2 H₂O|1,23|Solide brun, qui disparaît en milieu acide réducteur.
muro|Dioxygène et eau|O₂ + 4 H⁺ + 4 e⁻ ⇌ 2 H₂O|1,23|Limite haute du domaine de stabilité de l’eau.
cr63|Dichromate et chrome(III)|Cr₂O₇²⁻ + 14 H⁺ + 6 e⁻ ⇌ 2 Cr³⁺ + 7 H₂O|1,33|De l’orange au vert. Le chrome(VI) est cancérogène.
chlore|Dichlore et chlorure|Cl₂ + 2 e⁻ ⇌ 2 Cl⁻|1,36|Se forme à l’anode d’une solution salée concentrée.
mn72|Permanganate et manganèse(II)|MnO₄⁻ + 8 H⁺ + 5 e⁻ ⇌ Mn²⁺ + 4 H₂O|1,51|Titrage auto-indicateur : la teinte violette persiste après l’équivalence.
mn74|Permanganate et dioxyde de manganèse|MnO₄⁻ + 4 H⁺ + 3 e⁻ ⇌ MnO₂ + 2 H₂O|1,69|Dépôt brun quand le milieu n’est pas assez acide.
peroxyde|Eau oxygénée et eau|H₂O₂ + 2 H⁺ + 2 e⁻ ⇌ 2 H₂O|1,77|Oxydant puissant dont le seul produit est l’eau.`.trim().split('\n')){
  const [id,name,equation,e0,note]=row.split('|');
  section('Oxydoréduction','Couple rédox',[id,name,'Demi-équation',equation,'E° ≈ '+e0+' V à 25 °C',note].join('|'));
}
const organic=(family,rows)=>section('Organique',family,rows);
organic('Lire une réaction',`
substitution|Substitution|Substitution|R–X + Nu⁻ → R–Nu + X⁻|Schéma général|Un groupe en remplace un autre : le nombre de liaisons π ne change pas.
addition|Addition|Addition|C=C + A–B → A–C–C–B|Schéma général|Une liaison π disparaît au profit de deux liaisons σ.
elimination|Élimination|Élimination|H–C–C–X + B → C=C + BH⁺ + X⁻|Schéma général|Deux atomes voisins perdent chacun un groupe et une liaison π apparaît.
oxorg|Oxydation d’un carbone|Oxydation|CH₃OH → HCHO + 2 H⁺ + 2 e⁻|Demi-équation|Le carbone gagne une liaison avec O ou perd une liaison avec H.
redorg|Réduction d’un carbone|Réduction|HCHO + 2 H⁺ + 2 e⁻ → CH₃OH|Demi-équation|Lecture inverse : le carbone gagne une liaison avec H.`);
organic('Halogénoalcane',`
sn2|Substitution bimoléculaire|SN2|CH₃CH₂CH₂I + CN⁻ → CH₃CH₂CH₂CN + I⁻|KCN · DMSO|Un seul acte, attaque à l’opposé du groupe partant. Un carbone asymétrique voit sa géométrie retournée.|CCCI|CCCC#N
sn1|Substitution par un carbocation|SN1|(CH₃)₃CCl + 2 H₂O → (CH₃)₃COH + H₃O⁺ + Cl⁻|Eau · acétone|L’étape lente ne fait pas intervenir le nucléophile. Le cation plan est attaqué des deux côtés.|CC(C)(C)Cl|CC(C)(C)O
e2|Élimination bimoléculaire|E2|CH₃CHBrCH₂CH₂CH₃ + HO⁻ → CH₃CHCHCH₂CH₃ + Br⁻ + H₂O|Base forte · Δ|H et Br s’éloignent de part et d’autre de la liaison C–C. L’alcène le plus substitué domine.|CCCC(C)Br|CCC=CC
carbanion|Création d’une liaison C–C|SN2|CH₃CH₂Br + HCC⁻ → CH₃CH₂CCH + Br⁻|Ion acétylure · THF|Un carbone nucléophile rencontre un carbone électrophile : la chaîne s’allonge.|CCBr|CCC#C`);
organic('Organomagnésien',`
grignard|Préparer un organomagnésien|Insertion|CH₃CH₂CH₂Br + Mg → CH₃CH₂CH₂MgBr|Éther anhydre · diazote|Le carbone devient nucléophile. Toute trace d’eau détruit le réactif.|CCCBr|CCC[Mg]Br
wurtz|Couplage parasite|Couplage|C₃H₇Br + C₃H₇MgBr → C₆H₁₄ + MgBr₂|Halogénoalcane trop concentré|On l’évite en versant l’halogénoalcane goutte à goutte.|CCCBr|CCCCCC
acetylure|Alcyne terminal|Déprotonation|CH₃CCH + C₂H₅MgBr → CH₃CCMgBr + C₂H₆|Éther anhydre|Le proton porté par un carbone sp est assez acide pour être arraché.|CC#C|CC#C[Mg]Br
mgald|Organomagnésien et aldéhyde|Addition nucléophile|CH₃CH₂CHO + CH₃MgBr + H⁺ → CH₃CH₂CH(OH)CH₃ + Mg²⁺ + Br⁻|1) éther · 2) hydrolyse acide|Alcool secondaire. Avec le méthanal, l’alcool est primaire.|CCC=O|CCC(C)O
mgcet|Organomagnésien et cétone|Addition nucléophile|CH₃COC₂H₅ + CH₃MgBr + H⁺ → (CH₃)₂C(OH)C₂H₅ + Mg²⁺ + Br⁻|1) éther · 2) hydrolyse acide|Alcool tertiaire. Hydrolyser à froid pour ne pas le déshydrater.|CCC(C)=O|CCC(C)(C)O
mgco2|Organomagnésien et carboglace|Addition nucléophile|C₃H₇MgBr + CO₂ + H⁺ → C₃H₇COOH + Mg²⁺ + Br⁻|1) CO₂ solide · 2) hydrolyse acide|L’acide obtenu compte un carbone de plus que l’halogénoalcane de départ.|CCC[Mg]Br|CCCC(=O)O
mgepo|Organomagnésien et oxirane|SN2|C₂H₄O + CH₃CH₂MgBr + H⁺ → CH₃CH₂CH₂CH₂OH + Mg²⁺ + Br⁻|1) éther · 2) hydrolyse acide|La tension du cycle permet l’ouverture. Deux carbones de plus et un alcool primaire.|C1CO1|CCCCO
mgester|Organomagnésien et ester|Double addition|CH₃COOCH₃ + 2 C₂H₅MgBr + 2 H⁺ → CH₃C(OH)(C₂H₅)₂ + CH₃OH + 2 Mg²⁺ + 2 Br⁻|Deux équivalents · puis hydrolyse acide|Une cétone se forme et réagit aussitôt : on ne peut pas l’isoler ainsi.|CC(=O)OC|CCC(C)(O)CC`);
organic('Alcool',`
hydrure|Alcoolate par l’hydrure de sodium|Déprotonation|CH₃CH₂CH₂OH + H⁻ → CH₃CH₂CH₂O⁻ + H₂|NaH · THF anhydre|H₂ s’échappe : la réaction est totale. Pas de flamme à proximité.|CCCO|CCC[O-]
amidure|Alcoolate par l’amidure|Déprotonation|CH₃CH₂CH₂OH + NH₂⁻ → CH₃CH₂CH₂O⁻ + NH₃|NaNH₂ · solvant sec|L’amidure est une base bien plus forte que l’alcoolate formé.|CCCO|CCC[O-]
metal|Alcoolate par le sodium|Oxydoréduction|2 CH₃OH + 2 Na → 2 CH₃O⁻ + 2 Na⁺ + H₂|Alcool sec|Ici le métal est oxydé : ce n’est pas une réaction acide-base.|CO|C[O-]
phenol|Phénolate|Déprotonation|C₆H₅OH + HO⁻ → C₆H₅O⁻ + H₂O|Soude aqueuse|La charge se répartit sur le cycle : la soude suffit, ce qui est faux pour l’éthanol.|Oc1ccccc1|[O-]c1ccccc1
williamson|Étheroxyde de Williamson|SN2|CH₃CH₂CH₂O⁻ + CH₃I → CH₃CH₂CH₂OCH₃ + I⁻|Solvant polaire aprotique|Placer l’halogène sur le carbone le moins encombré, sinon l’élimination gagne.|CCC[O-]|CCCOC
benzyl|Protéger un alcool en éther benzylique|SN2|CH₃CH₂CH₂O⁻ + C₆H₅CH₂Br → CH₃CH₂CH₂OCH₂C₆H₅ + Br⁻|NaH puis bromure de benzyle|Protection stable en milieu acide ou basique, retirée par H₂ et Pd.|CCC[O-]|CCCOCc1ccccc1
e1|Déshydratation d’un alcool tertiaire|E1|(CH₃)₂C(OH)CH₂CH₃ → (CH₃)₂CCHCH₃ + H₂O|H₂SO₄ · Δ|L’acide change OH en eau, bon groupe partant. Un carbocation se forme ensuite.|CCC(C)(C)O|CC=C(C)C
deshyd|Déshydratation d’un alcool primaire|E2|CH₃CH₂OH → C₂H₄ + H₂O|H₂SO₄ concentré · 170 °C|À température plus basse, l’étheroxyde se forme à la place.|CCO|C=C
hx1|Alcool tertiaire et acide chlorhydrique|SN1|(CH₃)₂C(OH)C₂H₅ + HCl → (CH₃)₂CClC₂H₅ + H₂O|HCl concentré · température ambiante|Le produit, peu soluble dans l’eau, forme une seconde phase.|CCC(C)(C)O|CCC(C)(C)Cl
hx2|Alcool primaire et acide bromhydrique|SN2|CH₃CH₂CH₂CH₂OH + HBr → CH₃CH₂CH₂CH₂Br + H₂O|HBr concentré · Δ|Sans acide, HO⁻ serait un trop mauvais groupe partant.|CCCCO|CCCCBr
ts|Activer un alcool en tosylate|Sulfonylation|C₂H₅OH + C₇H₇SO₂Cl + C₅H₅N → C₇H₇SO₃C₂H₅ + C₅H₆N⁺ + Cl⁻|TsCl · pyridine|La liaison C–O n’est pas rompue : la configuration du carbone est conservée.|CCO|CCOS(=O)(=O)c1ccc(C)cc1
ms|Activer un alcool en mésylate|Sulfonylation|C₃H₇OH + CH₃SO₂Cl + (C₂H₅)₃N → CH₃SO₃C₃H₇ + (C₂H₅)₃NH⁺ + Cl⁻|MsCl · Et₃N · 0 °C|OH devient un excellent groupe partant.|CCCO|CCCOS(C)(=O)=O
oxprim|Oxydation ménagée d’un alcool primaire|Oxydation|CH₃CH₂CH₂OH → CH₃CH₂CHO + 2 H⁺ + 2 e⁻|Oxydant doux · milieu sans eau|Sans eau, l’aldéhyde ne s’hydrate pas et l’oxydation s’arrête.|CCCO|CCC=O
oxacide|Oxydation complète d’un alcool primaire|Oxydation|CH₃CH₂CH₂OH + H₂O → CH₃CH₂COOH + 4 H⁺ + 4 e⁻|Oxydant fort · milieu aqueux|L’aldéhyde s’hydrate puis s’oxyde à son tour.|CCCO|CCC(=O)O
oxsec|Oxydation d’un alcool secondaire|Oxydation|CH₃CH(OH)C₂H₅ → CH₃COC₂H₅ + 2 H⁺ + 2 e⁻|Eau de Javel ou oxydant au chrome|La cétone résiste. Un alcool tertiaire, sans H sur le carbone, ne réagit pas.|CCC(C)O|CCC(C)=O`);
organic('Ester sulfonique',`
snms|Substituer un sulfonate|SN2|CH₃SO₃C₃H₇ + I⁻ → C₃H₇I + CH₃SO₃⁻|NaI · acétone|Avec l’activation préalable, on remplace OH par I en deux étapes douces.|CCCOS(C)(=O)=O|CCCI
elims|Éliminer un sulfonate|E1cb|CH₃SO₃CH(CH₃)CH₂NO₂ + (C₂H₅)₃N → CH₃CHCHNO₂ + CH₃SO₃⁻ + (C₂H₅)₃NH⁺|Triéthylamine|NO₂ stabilise le carbanion : la base arrache H avant le départ du sulfonate.`);
organic('Aldéhyde et cétone',`
oxald|Oxydation d’un aldéhyde|Oxydation|CH₃CH₂CHO + H₂O → CH₃CH₂COOH + 2 H⁺ + 2 e⁻|Réactif de Tollens ou de Fehling|Miroir d’argent ou précipité rouge : une cétone simple ne donne rien.|CCC=O|CCC(=O)O
bhald|Réduction d’un aldéhyde|Réduction|4 CH₃CH₂CHO + BH₄⁻ + 4 H₂O → 4 CH₃CH₂CH₂OH + B(OH)₄⁻|NaBH₄ · éthanol ou eau froide|Un ion borohydrure peut livrer quatre hydrures. Les esters ne réagissent presque pas.|CCC=O|CCCO
bhcet|Réduction d’une cétone par NaBH₄|Réduction|4 CH₃COC₂H₅ + BH₄⁻ + 4 H₂O → 4 CH₃CH(OH)C₂H₅ + B(OH)₄⁻|NaBH₄ · éthanol|Les deux faces sont attaquées : la butanone donne un mélange racémique.|CCC(C)=O|CCC(C)O
acetal|Protéger un carbonyle en acétal|Addition et élimination|CH₃COCH₃ + C₂H₆O₂ ⇌ C₅H₁₀O₂ + H₂O|Éthane-1,2-diol · APTS · Dean–Stark|L’acétal résiste aux bases et aux organomagnésiens. Il faut éliminer l’eau.|CC(C)=O|CC1(C)OCCO1
deacetal|Retirer l’acétal|Hydrolyse|C₅H₁₀O₂ + H₂O ⇌ CH₃COCH₃ + C₂H₆O₂|Acide aqueux en excès|Le même équilibre, déplacé cette fois par l’eau.|CC1(C)OCCO1|CC(C)=O
glucose|Cyclisation du glucose|Addition intramoléculaire|glucose ouvert ⇌ α-glucopyranose + β-glucopyranose|Eau, traces d’acide ou de base|OH de C5 attaque C1. Le passage d’un anomère à l’autre fait varier le pouvoir rotatoire.
enol|Équilibre céto-énolique|Prototropie|CH₃COCH₃ ⇌ CH₂C(OH)CH₃|Traces d’acide ou de base|La cétone simple domine très largement. Deux molécules distinctes, pas deux formes mésomères.|CC(C)=O|CC(O)=C
enolate|Former un énolate|Déprotonation|CH₃COCH₃ + (C₃H₇)₂N⁻ → CH₂COCH₃⁻ + (C₃H₇)₂NH|LDA · THF · −78 °C|Le carbonyle voisin stabilise la charge, portée surtout par O.|CC(C)=O|CC([O-])=C
alkyl|Alkyler un énolate|SN2|CH₃COCH₂⁻ + CH₃I → CH₃COCH₂CH₃ + I⁻|LDA puis iodométhane|L’énolate attaque par le carbone, son site le plus nucléophile vis-à-vis d’un iodure.|CC(C)=O|CCC(C)=O
aldol|Aldolisation du propanal|Addition nucléophile|2 CH₃CH₂CHO ⇌ CH₃CH₂CH(OH)CH(CH₃)CHO|HO⁻ dilué · à froid|Une molécule joue le nucléophile, l’autre l’électrophile. Produit β-hydroxylé.|CCC=O|CCC(O)C(C)C=O
cetol|Cétolisation de la propanone|Addition nucléophile|2 CH₃COCH₃ ⇌ CH₃COCH₂C(OH)(CH₃)₂|Base · extraction continue du produit|Équilibre défavorable : il faut soustraire le produit du milieu.|CC(C)=O|CC(=O)CC(C)(C)O
croiseald|Aldolisation croisée de deux aldéhydes|Addition nucléophile|C₆H₅CHO + CH₃CH₂CHO → C₆H₅CH(OH)CH(CH₃)CHO|Base diluée · ajout lent du propanal|Le benzaldéhyde n’a pas de H en α : il ne peut être que l’électrophile.|O=Cc1ccccc1|O=CC(C)C(O)c1ccccc1
croisecet|Aldolisation dirigée d’une cétone|Addition nucléophile|CH₃COCH₃ + CH₃CH₂CHO → CH₃COCH₂CH(OH)CH₂CH₃|1) LDA · 2) propanal · 3) hydrolyse|Former d’abord tout l’énolate évite le mélange des quatre produits.|CC(C)=O|CCC(O)CC(C)=O
crotonb|Crotonisation en milieu basique|E1cb|CH₃COCH₂C(OH)(CH₃)₂ → CH₃COCHC(CH₃)₂ + H₂O|Base · Δ|HO⁻ part d’un énolate. La conjugaison du produit rend la réaction favorable.|CC(=O)CC(C)(C)O|CC(=O)C=C(C)C
crotonh|Crotonisation en milieu acide|Déshydratation|CH₃COCH₂C(OH)(CH₃)₂ → CH₃COCHC(CH₃)₂ + H₂O|Acide · Δ|Passage par l’énol, puis départ d’une molécule d’eau.|CC(=O)CC(C)(C)O|CC(=O)C=C(C)C
michael|Addition de Michael|Addition conjuguée|C₅H₈O₂ + CH₂CHCOCH₃ → C₉H₁₄O₃|Pentane-2,4-dione · base catalytique|L’énolate stabilisé attaque l’α-énone en position 4 et non sur le carbonyle.|CC(=O)CC(C)=O|CC(=O)CCC(C(C)=O)C(C)=O`);
organic('Alcène et alcyne',`
hydrene|Hydrogéner un alcène|Réduction|C₆H₁₀ + H₂ → C₆H₁₂|H₂ · Pd sur charbon|Les deux H arrivent par la même face, celle fixée au métal.|C1=CCCCC1|C1CCCCC1
hydryne|Hydrogéner complètement un alcyne|Réduction|C₆H₁₀ + 2 H₂ → C₆H₁₄|H₂ en excès · Ni de Raney|L’alcène intermédiaire s’hydrogène lui aussi.|CCC#CCC|CCCCCC
lindlar|S’arrêter à l’alcène avec Lindlar|Réduction|C₆H₁₀ + H₂ → C₆H₁₂|H₂ · Pd désactivé|Le catalyseur empoisonné ne touche plus l’alcène, obtenu de configuration Z.|CCC#CCC|CC/C=C\\CC
markov|Hydrater un alcène en milieu acide|Addition électrophile|(CH₃)₂CCH₂ + H₂O ⇌ (CH₃)₃COH|H₂SO₄ dilué|H se fixe de façon à former le carbocation le plus stable.|CC(C)=C|CC(C)(C)O
borane|Hydroborer un alcène|Addition concertée|3 C₆H₁₂ + BH₃ → (C₆H₁₃)₃B|BH₃ · THF|Le bore va sur le carbone le moins encombré, H et B du même côté. Exemple : hex-1-ène.
oxbor|Oxyder le trialkylborane|Oxydation|(C₆H₁₃)₃B + 3 H₂O₂ + HO⁻ → 3 C₆H₁₃OH + B(OH)₄⁻|H₂O₂ · soude|OH prend exactement la place du bore. Bilan des deux étapes : hydratation anti-Markovnikov.|CCCCC=C|CCCCCCO
epoxy|Époxyder un alcène|Oxydation|C₆H₁₀ + C₇H₅ClO₃ → C₆H₁₀O + C₇H₅ClO₂|mCPBA · CH₂Cl₂|L’oxygène arrive en un seul acte : deux groupes cis dans l’alcène restent cis.|C1=CCCCC1|C1CCC2OC2C1
diol|Ouvrir un époxyde par la soude|SN2|C₆H₁₀O + H₂O → C₆H₁₂O₂|HO⁻ · eau · Δ|HO⁻ attaque à l’opposé de l’oxygène : les deux OH sont de part et d’autre du cycle.|C1CCC2OC2C1|OC1CCCCC1O
diels|Réaction de Diels–Alder|Cycloaddition|C₄H₆ + C₄H₂O₃ → C₈H₈O₃|Butadiène · anhydride maléique · Δ|Un seul acte, 4 + 2 électrons π. Le diène doit pouvoir prendre la forme s-cis.|C=CC=C|O=C1OC(=O)C2CC=CCC12
retro|Rétro-Diels–Alder|Cycloréversion|C₁₀H₁₂ → 2 C₅H₆|Distillation vers 170 °C|Le dicyclopentadiène redonne le cyclopentadiène, à utiliser aussitôt.|C1C=CC2C1C1CC2C=C1|C1C=CC=C1`);
organic('Acide carboxylique et dérivés',`
protonco|Activer un acide par protonation|Protonation|CH₃COOH + H⁺ ⇌ CH₃C(OH)₂⁺|Catalyse acide|L’oxygène du C=O se protone, car la charge obtenue est délocalisée. Le carbone devient plus électrophile.
thionyle|Chlorure d’acyle avec SOCl₂|Substitution acyle|C₂H₅COOH + SOCl₂ → C₂H₅COCl + SO₂ + HCl|SOCl₂ · reflux · piège à gaz|SO₂ et HCl s’échappent : purification facile, mais sous hotte.|CCC(=O)O|CCC(=O)Cl
pcl|Chlorure d’acyle avec PCl₅|Substitution acyle|C₂H₅COOH + PCl₅ → C₂H₅COCl + POCl₃ + HCl|PCl₅ · milieu sec|POCl₃ reste liquide : il faut le séparer par distillation.|CCC(=O)O|CCC(=O)Cl
anhydride|Anhydride par déshydratation|Déshydratation|2 C₂H₅COOH → (C₂H₅CO)₂O + H₂O|P₄O₁₀ · Δ|Le desséchant capte l’eau. Réaction plus facile quand un cycle à cinq atomes se forme.|CCC(=O)O|CCC(=O)OC(=O)CC
dcc|Activer un acide par le DCC|Addition nucléophile|CH₃COOH + C₁₃H₂₂N₂ → C₁₅H₂₆N₂O₂|DCC · température ambiante|L’acide activé réagit ensuite avec une amine. L’urée formée précipite.
fischer|Estérification de Fischer|Addition et élimination|CH₃COOH + CH₃CH₂CH₂OH ⇌ CH₃COOC₃H₇ + H₂O|H₂SO₄ catalytique · reflux|Lente et limitée. Un réactif en excès ou un Dean–Stark améliore le rendement.|CC(=O)O|CC(=O)OCCC
estercl|Ester par un chlorure d’acyle|Substitution acyle|CH₃COCl + C₃H₇OH + C₅H₅N → CH₃COOC₃H₇ + C₅H₆N⁺ + Cl⁻|Pyridine · 0 °C|Rapide et totale. La pyridine neutralise l’acide libéré.|CC(=O)Cl|CC(=O)OCCC
esteranh|Ester par un anhydride|Substitution acyle|(CH₃CO)₂O + C₃H₇OH → CH₃COOC₃H₇ + CH₃COOH|DMAP ou acide catalytique|Totale, plus douce qu’avec un chlorure d’acyle. C’est la voie de l’aspirine.|CC(=O)OC(C)=O|CC(=O)OCCC
hydroester|Hydrolyse acide d’un ester|Hydrolyse|CH₃COOC₃H₇ + H₂O ⇌ CH₃COOH + C₃H₇OH|H₂SO₄ dilué · reflux|Même équilibre que l’estérification, lu à l’envers.|CC(=O)OCCC|CC(=O)O
savon|Saponification d’un ester|Hydrolyse|CH₃COOC₃H₇ + HO⁻ → CH₃COO⁻ + C₃H₇OH|Soude · reflux|L’acide formé est aussitôt déprotoné, ce qui rend la réaction totale.|CC(=O)OCCC|CC(=O)[O-]
lial|Réduire un ester jusqu’à l’alcool|Réduction|CH₃COOC₃H₇ + 4 H⁺ + 4 e⁻ → CH₃CH₂OH + C₃H₇OH|1) LiAlH₄ · éther sec · 2) eau|L’aldéhyde intermédiaire est plus réactif que l’ester. LiAlH₄ s’enflamme avec l’eau.|CC(=O)OCCC|CCO
dibal|Réduire un ester en aldéhyde|Réduction|CH₃COOC₃H₇ + 2 H⁺ + 2 e⁻ → CH₃CHO + C₃H₇OH|1) DIBAL-H · −78 °C · 2) eau|À froid, l’intermédiaire tétraédrique survit jusqu’à l’hydrolyse.|CC(=O)OCCC|CC=O`);
organic('Éther-oxyde',`
debenzyl|Retirer un groupe benzyle|Hydrogénolyse|CH₃CH₂CH₂OCH₂C₆H₅ + H₂ → CH₃CH₂CH₂OH + C₆H₅CH₃|H₂ · Pd sur charbon|L’alcool est libéré sans acide ni base. Un alcène présent serait aussi réduit.|CCCOCc1ccccc1|CCCO`);
organic('Amide et polyamide',`
amidation|Acide et amine chauffés|Condensation|CH₃COOH + C₂H₅NH₂ → CH₃CONHC₂H₅ + H₂O|Δ forte · élimination de l’eau|Un sel se forme d’abord : l’amine protonée n’est plus nucléophile, d’où le chauffage.|CC(=O)O|CCNC(C)=O
amidecl|Amide par un chlorure d’acyle|Substitution acyle|CH₃COCl + 2 C₂H₅NH₂ → CH₃CONHC₂H₅ + C₂H₅NH₃⁺ + Cl⁻|Deux équivalents d’amine · 0 °C|La moitié de l’amine sert de base. Une base auxiliaire évite cette perte.|CC(=O)Cl|CCNC(C)=O
amideanh|Amide par un anhydride|Substitution acyle|(CH₃CO)₂O + C₆H₅NH₂ → CH₃CONHC₆H₅ + CH₃COOH|Eau · température ambiante|L’amine réagit bien plus vite que l’eau. Même principe que la synthèse du paracétamol.|CC(=O)OC(C)=O|CC(=O)Nc1ccccc1
hydroamide|Hydrolyse acide d’un amide|Hydrolyse|CH₃CONHC₂H₅ + H₂O + H⁺ → CH₃COOH + C₂H₅NH₃⁺|HCl concentré · reflux long|L’amine protonée ne peut plus réagir : la réaction devient totale.|CCNC(C)=O|CC(=O)O
baseamide|Hydrolyse basique d’un amide|Hydrolyse|CH₃CONHC₂H₅ + HO⁻ → CH₃COO⁻ + C₂H₅NH₂|Soude concentrée · reflux long|Plus difficile que pour un ester : l’amidure est un mauvais groupe partant.|CCNC(C)=O|CC(=O)[O-]
peptide|Dipeptide alanine–glycine|Condensation|C₃H₇NO₂ + C₂H₅NO₂ → C₅H₁₀N₂O₃ + H₂O|Bilan global|En pratique : protéger l’amine de l’un, l’acide de l’autre, puis activer.|CC(N)C(=O)O|CC(N)C(=O)NCC(=O)O
nylonbase|Sel de nylon|Protonation|C₆H₁₀O₄ + C₆H₁₆N₂ → C₆H₈O₄²⁻ + C₆H₁₈N₂²⁺|Acide hexanedioïque · hexane-1,6-diamine|Le sel assure une proportion exacte de 1 pour 1, indispensable à de longues chaînes.
nylon|Polycondensation du nylon 6,6|Condensation|n C₆H₁₀O₄ + n C₆H₁₆N₂ → (C₁₂H₂₂N₂O₂)ₙ + 2n H₂O|Environ 270 °C · départ de l’eau|Chaque liaison amide libère une molécule d’eau. Le motif répété compte douze carbones.`);
examples.forEach((e,i)=>bank.push({...e,id:'exemple-'+(i+1),example:true,domain:'Organique',
  name:e.change+' · '+e.selectivity,mechanism:e.selectivity,note:e.hypothesis,equation:''}));

const searchIndex=new Map(bank.map(e=>[e,foldReference([e.name,e.family,e.mechanism,e.domain,e.equation,e.conditions,e.note,e.reference,e.medium,e.level,e.alternative,e.exception,e.start,e.end].join(' '))]));
export function findReactions(query='',filters={},substrate=null){
  const words=foldReference(query).split(/\s+|(?<=[a-z])-(?=[a-z])/).filter(Boolean);
  return bank.filter(e=>Object.entries(filters).every(([k,v])=>!v||e[k]===v)
    && words.every(w=>searchIndex.get(e).includes(w))
    && (!substrate||(e.start&&matchGraph(fromSmiles(e.start),substrate,true))));
}
export function reactionDrawing(e,illustrate=!!e.start){
  if(illustrate&&e.start) return organicDrawing(e.example?e:
    {...e,change:e.name,selectivity:'illustration partielle'});
  if(!e.equation) return organicDrawing(e);
  const d=blank(e.name);
  d.items.push(item('text',0,0,{text:e.equation,align:'middle',textSize:16}));
  return d;
}

export function bankStatus(entry){
  if(entry.equation) try {
    const sides=textReaction(entry.equation.replace('⇌','→'));
    const factors=sides.flat().map(s=>s.coefficient??1);
    const failed=balanceMatrix(...sides).find(r=>r.values.reduce((sum,n,i)=>sum+n*factors[i],0)!==0);
    if(!failed) return 'Bilan éléments et charge vérifié';
    return 'Schéma partiel · écart sur '+failed.key;
  } catch { /* Formules génériques et notations condensées. */ }
  return 'Schéma abrégé · bilan non vérifié';
}
