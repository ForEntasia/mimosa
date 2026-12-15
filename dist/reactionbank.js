import {textReaction,balanceMatrix} from './reactions.js';
import {blank,item} from './model.js';
import {examples,organicDrawing} from './organic.js';
import {foldReference} from './referenceview.js';
import {matchGraph} from './catalog.js';
import {fromSmiles} from './formats.js';

export const bank=[];
function add(domain,family,key,name,mechanism,equation,conditions,note,start,end){
  const [id,...refs]=key.split(' '),pages=refs.map(Number);
  bank.push({id,pages,domain,family,name,mechanism,equation,conditions,note,start,end,
    reference:'Formulaire PCSI-PC-PSI · 9ᵉ éd. · p. '+pages.join(', ')});
}
// Une section partage sa famille. Les deux derniers champs facultatifs illustrent le substrat et le produit.
function section(domain,family,rows){
  for(const line of rows.trim().split('\n')) add(domain,family,...line.split('|'));
}
section('Modèles','Thermodynamique',`
bilan 225 226 227 237|Avancement et équilibre|Bilan|α A + β B ⇌ γ C + δ D|Système fermé|Comparer Q à K pour choisir le sens.
formation 229|Formation standard|Bilan|Corps simples → 1 mol de composé|États de référence|Ajuster les coefficients élémentaires.
rupture 229|Dissociation de liaison|Dissociation|A–B(g) → A(g) + B(g)|Phase gazeuse|Fragments isolés.`);
section('Modèles','Cinétique',`
simple 237 238|Consommation d’un réactif|Loi de vitesse|α A → produits|Volume constant|Ordres 0, 1 ou 2 selon la loi mesurée.
decay 238|Décroissance radioactive|Désintégration|Noyau parent → noyau fils + émission|Ordre 1|Analogie nucléaire.
double 238 239|Deux réactifs|Loi de vitesse|α A + β B → produits|Mélange homogène|Un excès de B permet un pseudo-ordre.
jumelles 240|Réactions jumelles|Parallèle|A + B → C  /  A + B → D|Deux voies|Réactifs communs.
concurrentes 240|Réactions concurrentes|Parallèle|A + B → D  /  A + C → E|Deux voies|Compétition pour A.
inverses 240|Réactions opposées|Réversible|A ⇌ B|Deux sens|À l’équilibre les vitesses sont égales.
suite 240|Réactions successives|Séquence|A + B → C  puis  C + D → E|Deux étapes|C est intermédiaire.
aer 242|Prééquilibre rapide|Séquence|A ⇌ IR → B|Équilibre initial rapide|La seconde étape consomme IR.
enzyme 243|Complexe enzyme-substrat|Catalyse|E + S ⇌ ES → E + P|Modèle déduit|L’enzyme est régénérée.`);
section('Coordination','Complexe',`
chelate 259 260|Chélation|Échange|ML₂ + L′ ⇌ ML′ + 2 L|Modèle déduit|L′ bidente remplace deux monodentes.
complexe 261|Formation globale|Association|M + n L ⇌ MLₙ|Solution|Constante βₙ.
dissociation 261|Dissociation globale|Dissociation|MLₙ ⇌ M + n L|Solution|Constante inverse de βₙ.
palier 261|Dissociation successive|Dissociation|MLᵢ ⇌ MLᵢ₋₁ + L|Solution|Un ligand à la fois.
rhodium 262 263|Hydrogénation homogène de l’éthène|Catalyse|CH₂=CH₂ + H₂ → CH₃CH₃|RhCl(PPh₃)₃|Échange phosphine-solvant, addition oxydante de H₂, coordination de l’alcène, insertion puis élimination réductrice de l’éthane.|C=C|CC
associatif 263|Échange associatif|Échange|ML + Y → MLY → MY + L|Catalyse homogène|Fixation avant départ.
dissociatif 263|Échange dissociatif|Échange|ML → M + L puis M + Y → MY|Catalyse homogène|Départ avant fixation.
addox 263|Addition oxydante|Addition|M + X–Y → X–M–Y|Métal de transition|Augmentation du degré d’oxydation.
elimred 263|Élimination réductrice|Élimination|X–M–Y → M + X–Y|Métal de transition|Couplage des ligands.
insertion 263|Insertion migratoire|Insertion|M(R)(CO) → M–C(O)R|Exemple carbonyle|Degré d’oxydation inchangé.
alpha 263|α-élimination|Élimination|M–CH₂R → H–M=CHR|Modèle hydrure|Transfert depuis le carbone α.
beta 263|β-élimination|Élimination|M–CH₂CH₂R → M–H + CH₂=CHR|Modèle hydrure|Hydrogène en β requis.`);
section('Solutions','Acide et base',`
proton 267|Couple protonique|Demi-équation|HA ⇌ A⁻ + H⁺|Notation formelle|Proton libre conventionnel.
transfert 267|Transfert de proton|Protonation|HA + B ⇌ A⁻ + BH⁺|Solution|Comparer les pKa.
eau 267|Autoprotolyse de l’eau|Protonation|2 H₂O ⇌ H₃O⁺ + HO⁻|Eau|Équilibre déduit du produit ionique.
acidite 268 269|Dissociation d’un acide|Protonation|HA + H₂O ⇌ A⁻ + H₃O⁺|Eau|Couple tampon autour du pKa.
sulfurique 269|Acide sulfurique|Protonation|H₂SO₄ + H₂O → HSO₄⁻ + H₃O⁺|Eau|Première acidité forte.
sulfate 269|Hydrogénosulfate|Protonation|HSO₄⁻ + H₂O ⇌ SO₄²⁻ + H₃O⁺|Eau|Seconde acidité.
nitrique 269|Acide nitrique|Protonation|HNO₃ + H₂O → NO₃⁻ + H₃O⁺|Eau|Acide fort.
chlorhydrique 269|Chlorure d’hydrogène|Protonation|HCl + H₂O → Cl⁻ + H₃O⁺|Eau|Acide chlorhydrique.
soude 269|Soude|Dissolution|NaOH(s) → Na⁺ + HO⁻|Eau|Hydroxyde de sodium.
potasse 269|Potasse|Dissolution|KOH(s) → K⁺ + HO⁻|Eau|Hydroxyde de potassium.
ammoniaque 269|Ammoniac|Protonation|NH₃ + H₂O ⇌ NH₄⁺ + HO⁻|Eau|Base faible.
bicarbonate 269|Hydrogénocarbonate comme base|Protonation|HCO₃⁻ + H₂O ⇌ H₂CO₃ + HO⁻|Eau|Espèce amphotère.`);
section('Solutions','Solubilité',`
sel 251 270 271|Dissolution et précipitation|Dissolution|AₐBᵦ(s) ⇌ a Aⁿ⁺ + b Bᵐ⁻|Solvant polaire|Paire ionique, dissociation puis solvatation. Précipitation favorisée si Q dépasse Ks.
agi 271|Iodure d’argent|Précipitation|Ag⁺ + I⁻ ⇌ AgI(s)|Eau|Déduit du diagramme d’existence.
calcaire 271|Calcaire|Dissolution|CaCO₃(s) ⇌ Ca²⁺ + CO₃²⁻|Eau|Modèle du carbonate de calcium.
solph 271|Dissolution et pH|Protonation|A ⇌ B + C  /  B + H⁺ ⇌ BH⁺|Milieu acide|La consommation de B déplace le premier équilibre.
sollig 271|Dissolution et complexation|Association|MX(s) + n L ⇌ MLₙ⁺ + X⁻|Ligand L neutre|Modèle pour un cation monovalent.`);
section('Électrochimie','Oxydoréduction',`
electron 272 275 279 280|Transfert électronique|Demi-équation|α Ox + n e⁻ ⇌ β Red|Électrode|Réduction dans le sens direct.
pile 272 273 276 278 281 282|Pile, électrolyse et accumulateur|Bilan|Ox₂ + Red₁ ⇌ Red₂ + Ox₁|Même nombre d’électrons|Oxydation à l’anode, réduction à la cathode. Recharge en sens inverse.
dismutation 273|Dismutation|Bilan|2 X → Ox + Red|Modèle à degrés équidistants|X joue les deux rôles.
mediation 273|Médiamutation|Bilan|Ox + Red → 2 X|Modèle à degrés équidistants|Formation du degré intermédiaire.`);
const couples=`
hs|Hydrogénosulfure|HS⁻|S²⁻
hpo4 269|Hydrogénophosphate|HPO₄²⁻|PO₄³⁻
hco3 269|Hydrogénocarbonate|HCO₃⁻|CO₃²⁻
hcn|Acide cyanhydrique|HCN|CN⁻
nh4 269|Ammonium et ammoniac|NH₄⁺|NH₃
hclo|Acide hypochloreux|HClO|ClO⁻
h2po4 269|Dihydrogénophosphate|H₂PO₄⁻|HPO₄²⁻
h2s|Sulfure d’hydrogène|H₂S|HS⁻
co2 269|Dioxyde de carbone dissous|CO₂|HCO₃⁻
acetate 269|Acide acétique ou éthanoïque|CH₃COOH|CH₃COO⁻
hox|Hydrogénooxalate|HC₂O₄⁻|C₂O₄²⁻
benzo|Acide benzoïque|C₆H₅COOH|C₆H₅COO⁻
hno2|Acide nitreux|HNO₂|NO₂⁻
hf|Fluorure d’hydrogène|HF|F⁻
h3po4 269|Acide phosphorique|H₃PO₄|H₂PO₄⁻
h2so3|Acide sulfureux|H₂SO₃|HSO₃⁻
oxalique|Acide oxalique|H₂C₂O₄|HC₂O₄⁻`;
for(const line of couples.trim().split('\n')){
  const [key,name,a,b]=line.split('|');
  add('Solutions','Couple acide-base',key+' 386',name,'Protonation',a+' + '+(a==='CO₂'?'2 ':'')+'H₂O ⇌ '+b+' + H₃O⁺','Eau','Équilibre déduit du couple de l’annexe F.');
}
const half=`
thiosulfate 273|Thiosulfate et soufre|S₂O₃²⁻ + 6 H⁺ + 4 e⁻ ⇌ 2 S + 3 H₂O
tetrathionate 273|Tétrathionate et thiosulfate|S₄O₆²⁻ + 2 e⁻ ⇌ 2 S₂O₃²⁻
peroxyde 273|Eau oxygénée et eau|H₂O₂ + 2 H⁺ + 2 e⁻ ⇌ 2 H₂O
dioxygene 273|Dioxygène et peroxyde d’hydrogène|O₂ + 2 H⁺ + 2 e⁻ ⇌ H₂O₂
chlore 273|Dichlore et chlorure|Cl₂ + 2 e⁻ ⇌ 2 Cl⁻
murh 277 281|Eau et dihydrogène|2 H₂O + 2 e⁻ ⇌ H₂ + 2 HO⁻
muro 277 281|Dioxygène et eau|O₂ + 4 H⁺ + 4 e⁻ ⇌ 2 H₂O
mn74 387|Permanganate et dioxyde de manganèse|MnO₄⁻ + 4 H⁺ + 3 e⁻ ⇌ MnO₂ + 2 H₂O
mn72 273 387|Permanganate et manganèse(II)|MnO₄⁻ + 8 H⁺ + 5 e⁻ ⇌ Mn²⁺ + 4 H₂O
cr63 387|Dichromate et chrome(III)|Cr₂O₇²⁻ + 14 H⁺ + 6 e⁻ ⇌ 2 Cr³⁺ + 7 H₂O
mn42 387|Dioxyde de manganèse et manganèse(II)|MnO₂ + 4 H⁺ + 2 e⁻ ⇌ Mn²⁺ + 2 H₂O
br 387|Dibrome et bromure|Br₂ + 2 e⁻ ⇌ 2 Br⁻
hg2 387|Mercure(II)|Hg²⁺ + 2 e⁻ ⇌ Hg
ag 387|Argent(I)|Ag⁺ + e⁻ ⇌ Ag
hg1 387|Mercure(I)|Hg₂²⁺ + 2 e⁻ ⇌ 2 Hg
fe32 387|Fer(III) et fer(II)|Fe³⁺ + e⁻ ⇌ Fe²⁺
mn76 387|Permanganate et manganate|MnO₄⁻ + e⁻ ⇌ MnO₄²⁻
i 387|Diiode et iodure|I₂ + 2 e⁻ ⇌ 2 I⁻
cu20 387|Cuivre(II) et cuivre|Cu²⁺ + 2 e⁻ ⇌ Cu
cu21 387|Cuivre(II) et cuivre(I)|Cu²⁺ + e⁻ ⇌ Cu⁺
h2 274 387|Électrode standard à hydrogène|2 H⁺ + 2 e⁻ ⇌ H₂
fe30 387|Fer(III) et fer|Fe³⁺ + 3 e⁻ ⇌ Fe
pb 387|Plomb(II)|Pb²⁺ + 2 e⁻ ⇌ Pb
sn 387|Étain(II)|Sn²⁺ + 2 e⁻ ⇌ Sn
fe20 387|Fer(II) et fer|Fe²⁺ + 2 e⁻ ⇌ Fe
zn 387|Zinc(II)|Zn²⁺ + 2 e⁻ ⇌ Zn
mn20 387|Manganèse(II) et manganèse|Mn²⁺ + 2 e⁻ ⇌ Mn
al 387|Aluminium|Al³⁺ + 3 e⁻ ⇌ Al
na 273 387|Sodium|Na⁺ + e⁻ ⇌ Na
ca 387|Calcium|Ca²⁺ + 2 e⁻ ⇌ Ca
ba 387|Baryum|Ba²⁺ + 2 e⁻ ⇌ Ba
k 387|Potassium|K⁺ + e⁻ ⇌ K`;
for(const line of half.trim().split('\n')){
  const [key,name,eq]=line.split('|');
  add('Électrochimie','Couple rédox',key,name,'Demi-équation',eq,'Convention de réduction',
    key.startsWith('hg1 ')?'Notation de la source à vérifier. Écriture équilibrée avec le dimère du mercure(I).':
    key.includes('387')?'Sens inverse pour l’oxydation.':'Écriture déduite du couple cité.');
}
for(const row of ['thymol1|1,2–2,8|Bleu de thymol I|rouge|jaune','bromophenol|3,0–4,6|Bleu de bromophénol|jaune|bleu','methyle|4,2–6,2|Rouge de méthyle|rouge|jaune','bromothymol|6,0–7,6|Bleu de bromothymol|jaune|bleu','phenolred|6,4–8,0|Rouge de phénol|jaune|rouge','thymol2|8,0–9,6|Bleu de thymol II|jaune|bleu','phenolp|8,0–9,9|Phénolphtaléine|incolore|rose']){
  const [key,interval,name,a,b]=row.split('|');
  add('Solutions','Indicateur',key+' 388',name,'Virage','Forme acide ('+a+') ⇌ forme basique ('+b+') + H⁺','Zone de virage · pH '+interval,'Modèle de virage déduit des couleurs. Charges des formes omises.');
}
function organic(family,rows){section('Organique',family,rows);}
organic('Classes générales',`
substitution 288|Substitution|Substitution|R–X + Y → R–Y + X|Schéma formel|Remplacement de X.
addition 288|Addition|Addition|C=A + X–Y → X–C–A–Y|Schéma formel|Consommation d’une liaison π.
elimination 288|Élimination|Élimination|X–C–A–Y → C=A + X–Y|Schéma formel|Formation d’une liaison π.
oxorg 288|Oxydation du carbone|Oxydation|–CH₂– → –C(O)–|Schéma partiel|Gain d’oxygène ou perte d’hydrogène.
redorg 288|Réduction du carbone|Réduction|–C(O)– → –CH₂–|Schéma partiel|Diminution du degré d’oxydation.`);
organic('Halogénoalcane',`
sn2 296 297 299|2-bromobutane en butan-2-ol|SN2|CH₃CHBrEt + HO⁻ → CH₃CH(OH)Et + Br⁻|HO⁻|Attaque arrière concertée. Inversion de Walden. La vue 2D ne précise pas la configuration. E2 concurrente.|CC(Br)CC|CC(O)CC
sn1 297 298 299|Substitution via un carbocation|SN1|R₃CBr + HO⁻ → R₃COH + Br⁻|Milieu protique|Ionisation puis capture sur les deux faces. Racémisation limite si le centre est chiral.|CC(C)(C)Br|CC(C)(C)O
e2 298 299 306|Déshydrohalogénation par l’éthanolate|E2|EtCH(CH₃)CHClCH₃ + EtO⁻ → EtC(CH₃)=CHCH₃ + EtOH + Cl⁻|Éthanolate · Δ|Départ anti-périplanaire. Zaïtsev, alcène E illustré dans le livre. Compétition SN2.|CCC(C)C(Cl)C|CCC(C)=CC
carbanion 299|Allongement par substitution|SN2|R–X + R′⁻ → R–R′ + X⁻|Carbanion formel|Carbone électrophile accessible.
grignard 299|Formation du réactif de Grignard|Insertion|R–X + Mg → RMgX|Éther anhydre|Organomagnésien mixte sensible aux protons.
wurtz 299|Couplage de Wurtz parasite|Couplage|R–X + RMgX → R–R + MgX₂|Formation de RMgX|Voie concurrente de couplage dans le contexte magnésien.`);
organic('Organomagnésien',`
acetylure 300|Alcyne terminal en acétylure|Déprotonation|RC≡CH + R′MgBr → RC≡CMgBr + R′H|Et₂O anhydre|Le proton terminal consomme le réactif de Grignard.
mgald 300|Grignard sur aldéhyde|Addition nucléophile|RCHO + R′MgX → RCH(OMgX)R′ → RCH(OH)R′|RMgX puis H₃O⁺|Alcool secondaire, primaire avec méthanal. Attaque des deux faces possible.|CC=O|CC(O)C
mgcet 300|Grignard sur cétone|Addition nucléophile|RC(O)R′ + R″MgX → RR′R″COMgX → RR′R″COH|RMgX puis H₃O⁺|Protonation de l’alcoolate en alcool tertiaire.|CC(=O)C|CC(C)(C)O
mgco2 300 301|Carboxylation par le dioxyde de carbone|Addition nucléophile|RMgX + CO₂ → RCO₂MgX → RCOOH|CO₂ puis H₃O⁺|Un carbone supplémentaire après acidification du carboxylate.
mgepo 323|Grignard sur époxyde|SN2|Oxirane + RMgX → RCH₂CH₂OMgX → RCH₂CH₂OH|RMgX puis eau|Ouverture au carbone le moins encombré puis protonation.|C1CO1|CCCO
mgester 324|Grignard sur ester|Double addition|RCOOR′ + 2 R″MgX → RC(O)R″ → RC(OH)(R″)₂ + R′OH|2 RMgX puis H₃O⁺|Schéma par étapes. Départ d’alcoolate puis seconde attaque sur la cétone. Alcool tertiaire pour R alkyle.|CC(=O)OC|CC(C)(C)O`);
organic('Alcool',`
oxprim 301 302|Alcool primaire en aldéhyde|Oxydation|RCH₂OH → RCHO + 2 H⁺ + 2 e⁻|Oxydation ménagée|Éviter la suroxydation. Éthanol vers éthanal.|CCO|CC=O
oxsec 301 302|Alcool secondaire en cétone|Oxydation|RCH(OH)R′ → RC(O)R′ + 2 H⁺ + 2 e⁻|Oxydation ménagée|Pas de suite sans rupture C–C. Alcool tertiaire inerte dans ce modèle.|CC(O)C|CC(=O)C
oxacide 301 302|Alcool primaire en acide|Oxydation|RCH₂OH + H₂O → RCOOH + 4 H⁺ + 4 e⁻|Oxydation poussée|Passage par un aldéhyde.|CCO|CC(=O)O
amidure 305|Alcoolate par amidure|Déprotonation|ROH + NH₂⁻ → RO⁻ + NH₃|Base forte|Applicable aussi aux phénols.|CCO|CC[O-]
hydrure 305 306|Alcoolate par hydrure|Déprotonation|ROH + H⁻ → RO⁻ + H₂|NaH|Formation de dihydrogène avant Williamson.|CCO|CC[O-]
phenol 305|Phénol en phénolate|Déprotonation|PhOH + HO⁻ ⇌ PhO⁻ + H₂O|Hydroxyde|Phénol plus acide qu’un alcool aliphatique.|Oc1ccccc1|[O-]c1ccccc1
metal 305|Alcoolate par métal alcalin|Oxydoréduction|2 ROH + 2 M → 2 RO⁻ + 2 M⁺ + H₂|Li, Na ou K|Oxydation du métal et libération de dihydrogène.|CCO|CC[O-]
williamson 306|Synthèse de Williamson|SN2|RO⁻ + R′CH₂X → ROCH₂R′ + X⁻|Milieu anhydre|Éther-oxyde. Préférer un halogénure primaire, E2 concurrente.|CCBr|CCOCC
e1 306 307|Déshydratation tertiaire|E1|R₂C(OH)CH₂R′ → R₂C=CHR′ + H₂O|H₂SO₄ · Δ|Protonation, départ d’eau puis perte de H en β. Zaïtsev.|CC(C)(C)O|CC(=C)C
deshyd 307|Déshydratation primaire ou secondaire|E2|RCH₂CH₂OH → RCH=CH₂ + H₂O|Acide · Δ|Élimination concertée possible après protonation. Substitution concurrente.|CCCO|CC=C
hx1 307|Alcool tertiaire en halogénure|SN1|R₃COH + HX → R₃CX + H₂O|HX|Départ de l’eau puis capture du carbocation.|CC(C)(C)O|CC(C)(C)Br
hx2 307|Alcool en halogénure par attaque arrière|SN2|RCH(OH)R′ + HX → RCHXR′ + H₂O|HX|Voie possible sur alcool secondaire, favorisée sur primaire.|CC(O)C|CC(Br)C
ms 307 308|Mésylation|Sulfonylation|ROH + MsCl + Et₃N → ROMs + Et₃NH⁺ + Cl⁻|MsCl · Et₃N|Activation en mésylate sans rompre C–O.|CCO|CCOS(=O)(=O)C
ts 307 308|Tosylation|Sulfonylation|ROH + TsCl + Et₃N → ROTs + Et₃NH⁺ + Cl⁻|TsCl · Et₃N|Attaque sur le soufre puis perte de chlorure. Pyridine possible.|CCO|CCOS(=O)(=O)c1ccc(C)cc1
benzyl 312|Protection par éther benzylique|SN2|RO⁻ + PhCH₂Br → ROCH₂Ph + Br⁻|Bromure de benzyle|Substitution au carbone benzylique.|CC[O-]|CCOCc1ccccc1`);
organic('Sulfonate',`
elims 308|Mésylate en nitroalcène|E1cb|RCH(OMs)CH₂NO₂ + Et₃N → RCH=CHNO₂ + MsO⁻ + Et₃NH⁺|Triéthylamine|Anion stabilisé par le groupe nitro avant élimination.
snms 308|Sulfonate en halogénure|SN1 ou SN2|ROSO₂R′ + X⁻ → RX + R′SO₃⁻|Halogénure|La classe du carbone portant le groupe partant oriente le mécanisme.|CCOS(=O)(=O)C|CCBr`);
organic('Carbonyle',`
oxald 301|Aldéhyde en acide carboxylique|Oxydation|RCHO + H₂O → RCOOH + 2 H⁺ + 2 e⁻|Oxydant aqueux|Seconde étape de l’oxydation primaire.|CC=O|CC(=O)O
bhald 302|Aldéhyde en alcool primaire|Réduction|4 RCHO + NaBH₄ + 4 EtOH → 4 RCH₂OH + NaB(OEt)₄|NaBH₄ · éthanol|Transfert d’hydrure et protonation.|CC=O|CCO
bhcet 302|Cétone en alcool secondaire|Réduction|4 RC(O)R′ + NaBH₄ + 4 EtOH → 4 RCH(OH)R′ + NaB(OEt)₄|NaBH₄ · éthanol|Jusqu’à quatre transferts par borohydrure.|CC(=O)C|CC(O)C
acetal 309 311|Acétalisation cyclique et protection|Addition et élimination|RC(O)R′ + HOCH₂CH₂OH ⇌ acétal cyclique + H₂O|APTS · Dean-Stark|Hémiacétal puis cyclisation. Retirer l’eau favorise la protection.|CC=O|CC1OCCO1
glucose 309 310|Hémiacétalisation du D-glucose|Addition intramoléculaire|D-glucose ouvert ⇌ α- ou β-D-glucopyranose|Catalyse acide|Attaque de C1 par OH en C5. Deux anomères à cycle de six atomes.
deacetal 311|Déprotection d’un acétal|Hydrolyse|Acétal cyclique + H₂O ⇌ carbonyle + diol|H⁺ · eau|Ouverture puis libération de l’aldéhyde ou de la cétone.|CC1OCCO1|CC=O`);

organic('Alcène et alcyne',`
hydrene 302 303|Hydrogénation d’un alcène|Réduction|RCH=CH₂ + H₂ → RCH₂CH₃|H₂ · Pd/C|Addition syn à la surface du métal.|CC=C|CCC
hydryne 302 303|Hydrogénation totale d’un alcyne|Réduction|RC≡CR′ + 2 H₂ → RCH₂CH₂R′|H₂ en excès · nickel de Raney|L’alcène intermédiaire est également réduit.|CC#CC|CCCC
lindlar 302 303|Hydrogénation de Lindlar|Réduction|RC≡CR′ + H₂ → (Z)-RCH=CHR′|H₂ · catalyseur de Lindlar|Addition syn sur un alcyne interne. La configuration Z est précisée dans le bilan uniquement.|CC#CC|CC=CC
epoxy 303|Époxydation d’un alcène|Oxydation|Alcène + RCO₃H → époxyde + RCO₂H|Peracide · mCPBA|Transfert concerté d’oxygène avec conservation de la configuration relative.|CC=C|CC1CO1
diol 304|Ouverture d’un époxyde en diol|SN2|Époxyde + H₂O → diol vicinal|HO⁻ · eau|Attaque arrière au carbone le moins encombré, puis protonation. Ouverture anti.|CC1CO1|CC(O)CO
markov 312|Hydratation de Markovnikov|Addition électrophile|RCH=CH₂ + H₂O ⇌ RCH(OH)CH₃|H⁺ · eau|Orientation usuelle sans réarrangement du carbocation.|CC=C|CC(O)C
borane 313|Hydroboration d’un alcène|Addition concertée|3 RCH=CH₂ + BH₃ → (RCH₂CH₂)₃B|BH₃ · THF|Addition syn. Le bore se fixe préférentiellement au carbone le moins substitué.
oxbor 313|Oxydation du trialkylborane|Oxydation|R₃B + 3 H₂O₂ + HO⁻ → 3 ROH + B(OH)₄⁻|Peroxyde d’hydrogène · base|Migration avec rétention. Après hydroboration, l’alcool suit l’orientation anti-Markovnikov.`);
organic('Ester',`
lial 304|Réduction totale d’un ester|Réduction|RCOOR′ + 4 [H] → RCH₂OH + R′OH|LiAlH₄ puis hydrolyse|[H] représente un équivalent formel de réduction. L’aldéhyde intermédiaire est réduit.|CC(=O)OC|CCO
dibal 305|Réduction partielle d’un ester|Réduction|RCOOR′ + 2 [H] → RCHO + R′OH|DIBAL-H à basse température puis hydrolyse|Bilan formel en [H]. L’hydrolyse libère l’aldéhyde.|CC(=O)OC|CC=O
fischer 313|Estérification de Fischer|Addition et élimination|RCOOH + R′OH ⇌ RCOOR′ + H₂O|H⁺ · chauffage|Retirer l’eau déplace l’équilibre vers l’ester.|CC(=O)O|CC(=O)OCC
estercl 314|Estérification par chlorure d’acyle|Substitution acyle|RCOCl + R′OH → RCOOR′ + HCl|Alcool · pyridine|Bilan avant capture de HCl par la base.|CC(=O)Cl|CC(=O)OC
esteranh 314|Estérification par anhydride|Substitution acyle|(RCO)₂O + R′OH → RCOOR′ + RCOOH|Alcool · anhydride symétrique|Un seul groupe acyle est transféré.|CC(=O)OC(=O)C|CC(=O)OC
hydroester 316|Hydrolyse acide d’un ester|Hydrolyse|RCOOR′ + H₂O ⇌ RCOOH + R′OH|H⁺ · excès d’eau|Réaction inverse de l’estérification de Fischer.|CC(=O)OCC|CC(=O)O
savon 317|Saponification d’un ester|Hydrolyse|RCOOR′ + HO⁻ → RCOO⁻ + R′OH|Soude aqueuse|La formation du carboxylate rend la transformation quasi totale.|CC(=O)OCC|CC(=O)[O-]`);
organic('Acide carboxylique',`
protonco 310|Protonation du carboxyle|Protonation|RCOOH + H⁺ ⇌ RC(=OH⁺)OH|Milieu acide|La protonation de l’oxygène du carbonyle augmente l’électrophilie du carbone.
thionyle 310|Chlorure d’acyle par le chlorure de thionyle|Substitution acyle|RCOOH + SOCl₂ → RCOCl + SO₂ + HCl|SOCl₂|Les deux coproduits sont gazeux.|CC(=O)O|CC(=O)Cl
pcl 310|Chlorure d’acyle par le pentachlorure de phosphore|Substitution acyle|RCOOH + PCl₅ → RCOCl + POCl₃ + HCl|PCl₅|Formation de trichlorure de phosphoryle.|CC(=O)O|CC(=O)Cl
anhydride 310|Formation d’un anhydride|Déshydratation|2 RCOOH → (RCO)₂O + H₂O|P₂O₅|Bilan formel avant capture de l’eau.|CC(=O)O|CC(=O)OC(=O)C
dcc 310 311|Activation par le DCC|Addition nucléophile|RCOOH + CyN=C=NCy → RCOO–C(=NCy)–NHCy|Dicyclohexylcarbodiimide|Cy désigne le cyclohexyle. L’O-acylisourée est un intermédiaire de couplage.`);
organic('Éther',`
debenzyl 312|Débenzylation d’un éther|Hydrogénolyse|ROCH₂Ph + H₂ → ROH + PhCH₃|H₂ · Pd/C|L’alcool est régénéré avec formation de toluène.|COCc1ccccc1|CO`);
organic('Amide',`
amidation 315|Amidation directe|Condensation|RCOOH + R′NH₂ → RCONHR′ + H₂O|Chauffage du sel|La réaction acide-base précède la déshydratation.|CC(=O)O|CC(=O)NC
nylonbase 315|Sel du nylon 6,6|Protonation|HOOC(CH₂)₄COOH + H₂N(CH₂)₆NH₂ → ⁻OOC(CH₂)₄COO⁻ + ⁺H₃N(CH₂)₆NH₃⁺|Acide adipique et hexaméthylènediamine|Transfert de deux protons sans perte d’eau.
nylon 315|Polycondensation du nylon 6,6|Condensation|n sels du nylon → [–CO(CH₂)₄CONH(CH₂)₆NH–]ₙ + 2n H₂O|Chauffage|Modèle par motif sans extrémités. Une chaîne ouverte issue de 2n monomères libère 2n − 1 eaux.
amidecl 315|Amide par chlorure d’acyle|Substitution acyle|RCOCl + 2 R′NH₂ → RCONHR′ + R′NH₃⁺ + Cl⁻|Amine en excès|La seconde amine capte un proton.|CC(=O)Cl|CC(=O)NC
amideanh 316|Amide par anhydride|Substitution acyle|(RCO)₂O + R′NH₂ → RCONHR′ + RCOOH|Amine primaire|Bilan avant neutralisation de l’acide coproduit.|CC(=O)OC(=O)C|CC(=O)NC
hydroamide 317|Hydrolyse acide d’un amide|Hydrolyse|RCONHR′ + H₂O + H⁺ → RCOOH + R′NH₃⁺|Acide aqueux · chauffage|L’amine libérée est protonée.|CC(=O)NC|CC(=O)O
baseamide 318|Hydrolyse basique d’un amide|Hydrolyse|RCONHR′ + HO⁻ → RCOO⁻ + R′NH₂|Base aqueuse · chauffage|Le produit acylé est un carboxylate.|CC(=O)NC|CC(=O)[O-]
peptide 318|Formation d’une liaison peptidique|Condensation|H₂NCHRCOOH + H₂NCHR′COOH → H₂NCHRCONHCHR′COOH + H₂O|Bilan formel de couplage|La synthèse sélective demande une activation et des protections adaptées.|NCC(=O)O|NCC(=O)NCC(=O)O`);
organic('Diène',`
diels 319|Diels–Alder|Cycloaddition|Butadiène + éthène → cyclohexène|Diène conjugué s-cis · diénophile|Exemple modèle de cycloaddition concertée [4+2].|C=CC=C|C1=CCCCC1
retro 319|Rétro-Diels–Alder|Cycloréversion|Cyclohexène → butadiène + éthène|Chauffage|Modèle inverse de la cycloaddition [4+2].|C1=CCCCC1|C=CC=C`);
organic('Carbonyle',`
enolate 319|Formation d’un énolate|Déprotonation|RCOCH₃ + B⁻ ⇌ RCOCH₂⁻ + BH|Base forte · LDA|La charge est délocalisée entre le carbone α et l’oxygène.
enol 320|Tautomérie céto-énolique|Prototropie|RCOCH₃ ⇌ RC(OH)=CH₂|Catalyse acide ou basique|Les tautomères diffèrent par la position d’un proton.|CC(=O)C|CC(O)=C
alkyl 320|C-alkylation d’un énolate|SN2|RCOCH₂⁻ + R′X → RCOCH₂R′ + X⁻|Halogénoalcane primaire|L’énolate est ambident. Le bilan décrit l’attaque par le carbone.
aldol 321|Aldolisation de l’éthanal|Addition nucléophile|2 CH₃CHO ⇌ CH₃CH(OH)CH₂CHO|Base diluée|Formation de 3-hydroxybutanal, un β-hydroxyaldéhyde.|CC=O|CC(O)CC=O
cetol 321|Cétolisation de l’acétone|Addition nucléophile|2 CH₃COCH₃ ⇌ CH₃COCH₂C(OH)(CH₃)₂|Catalyse basique|Formation d’une β-hydroxycétone.|CC(=O)C|CC(=O)CC(O)(C)C
croiseald 322|Aldolisation croisée entre aldéhydes|Addition nucléophile|CH₃CHO + PhCHO → PhCH(OH)CH₂CHO|Énolate dirigé puis hydrolyse|Le benzaldéhyde ne possède pas de proton en α.|CC=O|O=CCC(O)c1ccccc1
croisecet 322|Aldolisation croisée cétone et aldéhyde|Addition nucléophile|CH₃COCH₃ + PhCHO → PhCH(OH)CH₂COCH₃|Énolate d’acétone puis hydrolyse|Exemple déduit du cas général, avant déshydratation.|CC(=O)C|CC(=O)CC(O)c1ccccc1
crotonh 322|Crotonisation acide|Déshydratation|CH₃CH(OH)CH₂CHO → CH₃CH=CHCHO + H₂O|H⁺ · chauffage|La protonation transforme OH en groupe partant.|CC(O)CC=O|CC=CC=O
crotonb 322|Crotonisation basique|E1cb|CH₃CH(OH)CH₂CHO → CH₃CH=CHCHO + H₂O|HO⁻ · chauffage|Déprotonation en α puis élimination donnant un système conjugué.|CC(O)CC=O|CC=CC=O
michael 323|Addition de Michael|Addition conjuguée|CH₃COCH₃ + CH₂=CHCOCH₃ → CH₃CO(CH₂)₃COCH₃|Énolate puis protonation|Exemple modèle d’addition 1,4 au carbone β d’une énone.|CC(=O)C|CC(=O)CCCC(=O)C`);

examples.forEach((e,i)=>bank.push({...e,id:'legacy-'+i,pages:[],domain:'Organique',
  name:e.change+' · '+e.selectivity,mechanism:e.selectivity,note:e.hypothesis,equation:''}));

const models=new Set(['associatif','dissociatif','addox','elimred','insertion','alpha','beta','diels','retro','michael','nylon']);
for(const e of bank){
  e.derived=models.has(e.id)||/déduit/i.test(e.conditions+' '+e.note);
}
const searchIndex=new Map(bank.map(e=>[e,foldReference([e.name,e.family,e.mechanism,e.domain,e.equation,e.conditions,e.note,e.reference,e.medium,e.level,e.alternative,e.exception,e.start,e.end].join(' '))]));
export function findReactions(query='',filters={},substrate=null){
  const words=foldReference(query).split(/\s+|(?<=[a-z])-(?=[a-z])/).filter(Boolean);
  return bank.filter(e=>Object.entries(filters).every(([k,v])=>!v||e[k]===v)
    && words.every(w=>/^\d{3}$/.test(w)?e.pages.includes(Number(w)):searchIndex.get(e).includes(w))
    && (!substrate||(e.start&&matchGraph(fromSmiles(e.start),substrate,true))));
}
export function reactionDrawing(e,illustrate=!!e.start){
  if(illustrate&&e.start) return organicDrawing(e.pages.length?
    {...e,change:e.name,selectivity:'illustration partielle'}:e);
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
