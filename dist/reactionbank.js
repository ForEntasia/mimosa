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
    key.startsWith('hg1 ')?'Charge incohérente dans le tableau. Écriture corrigée avec le dimère du mercure(I).':
    key.includes('387')?'Sens inverse pour l’oxydation.':'Écriture déduite du couple cité.');
}
for(const row of ['thymol1|Bleu de thymol I|rouge|jaune','bromophenol|Bleu de bromophénol|jaune|bleu','methyle|Rouge de méthyle|rouge|jaune','bromothymol|Bleu de bromothymol|jaune|bleu','phenolred|Rouge de phénol|jaune|rouge','thymol2|Bleu de thymol II|jaune|bleu','phenolp|Phénolphtaléine|incolore|rose']){
  const [key,name,a,b]=row.split('|');
  add('Solutions','Indicateur',key+' 388',name,'Virage','Forme acide ('+a+') ⇌ forme basique ('+b+') + H⁺','pH croissant','Modèle de virage déduit des couleurs. Charges des formes omises.');
}
function organic(family,rows){section('Organique',family,rows);}
organic('Classes générales',`
substitution 288|Substitution|Substitution|R–X + Y → R–Y + X|Schéma formel|Remplacement de X.
addition 288|Addition|Addition|C=A + X–Y → X–C–A–Y|Schéma formel|Consommation d’une liaison π.
elimination 288|Élimination|Élimination|X–C–A–Y → C=A + X–Y|Schéma formel|Formation d’une liaison π.
oxorg 288|Oxydation du carbone|Oxydation|–CH₂– → –C(O)–|Schéma partiel|Gain d’oxygène ou perte d’hydrogène.
redorg 288|Réduction du carbone|Réduction|–C(O)– → –CH₂–|Schéma partiel|Diminution du degré d’oxydation.`);
organic('Halogénoalcane',`
sn2 296 297 299|2-bromobutane en butan-2-ol|SN2|CH₃CHBrEt + HO⁻ → CH₃CH(OH)Et + Br⁻|HO⁻|Attaque arrière concertée. Inversion de Walden (R vers S ici). E2 concurrente.|CC(Br)CC|CC(O)CC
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
