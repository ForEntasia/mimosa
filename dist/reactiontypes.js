import {blank,merge,getBounds,item,graph,atom,bond} from './model.js';
import {fromSmiles} from './formats.js';
import {stereoDescriptors} from './stereo.js';

// Réactions types de PCSI (option PC) et de PC, PC*, d’après les programmes de 2021.
// Chaque ligne : nom | équation | au-dessus de la flèche | au-dessous | à retenir | autres mots de recherche.
// « → » et « ⇌ » : équation ajustée, vérifiée par les tests. « ⇒ » : schéma de synthèse, sous-produits non dessinés.
// Une espèce est un SMILES, un texte après « ~ », ou un motif de polymère entre accolades.
export const reactionLevels=['PCSI','PC · PC*','Complément'];
export const reactionTypes=[];
function chapter(name,level,rows) {
  for(const line of rows.trim().split('\n')) {
    const [title,equation,above='',below='',note='',words='']=line.split('|').map(s=>s.trim());
    const [,left,sign,right]=equation.match(/^(.+) (→|⇌|⇒) (.+)$/u);
    const side=text=>text.split(' + ').map(part=>{
      const [,count,species]=part.match(/^(?:(\d+) )?(.+)$/u);
      return {count:Number(count??1),species};
    });
    reactionTypes.push({name:title,chapter:name,level,left:side(left),right:side(right),sign,above,below,note,words});
  }
}

chapter('Substitutions et éliminations','PCSI',`
SN2 · inversion de Walden|CC[C@H](C)Br + ~CN⁻ → CC[C@@H](C)C#N + ~Br⁻|NaCN|DMSO|Un seul acte, v = k[RX][Nu⁻], inversion de configuration.|substitution nucléophile stéréospécifique cyanure nitrile
SN2 · halogénure par halogénure|CCCBr + ~NaI → CCCI + ~NaBr(s)|acétone||NaBr précipite dans l’acétone, ce qui déplace la réaction.|Finkelstein iodure
SN2 · thiolate sur halogénoalcane|CCBr + C[S-] → CCSC + ~Br⁻|éthanol||Le soufre, très polarisable, est un bon nucléophile.|thioéther
SN2 · alkylation d’une amine|CCBr + 2 CCN → CCNCC + CC[NH3+] + ~Br⁻|éthanol||L’amine en excès limite les polyalkylations.|Hofmann amine secondaire
SN1 · halogénoalcane tertiaire|CC(C)(C)Cl + 2 ~H₂O → CC(C)(C)O + ~H₃O⁺ + ~Cl⁻|eau · acétone||Carbocation tertiaire, v = k[RX].|solvolyse carbocation
SN1 · racémisation|CC[C@](C)(Br)c1ccccc1 ⇒ CC[C@](C)(O)c1ccccc1 + CC[C@@](C)(O)c1ccccc1|H₂O · acétone|– HBr|Le carbocation plan est attaqué par ses deux faces : mélange racémique.|substitution stéréochimie
E2 · règle de Zaïtsev|CCC(C)Br + CC[O-] → C/C=C/C + CCO + ~Br⁻|EtONa · EtOH|Δ|L’alcène le plus substitué, de configuration E, est majoritaire.|élimination régiosélectivité Zaitsev
E2 · élimination anti stéréospécifique|C[C@H](c1ccccc1)[C@@H](C)Br ⇒ C/C=C(\\C)c1ccccc1|EtONa · EtOH|Δ|H et Br antipériplanaires : l’isomère (2R,3R) donne l’alcène E.|stéréospécificité phénylbutène
E2 · base encombrée|CCCCBr + CC(C)(C)[O-] → CCC=C + CC(C)(C)O + ~Br⁻|t-BuOK · t-BuOH|Δ|Une base forte et encombrée favorise l’élimination.|tert-butylate`);

chapter('Organomagnésiens','PCSI',`
Préparation d’un organomagnésien|CCBr + ~Mg → CC[Mg]Br|Et₂O anhydre||Inversion de polarité du carbone (Umpolung).|Grignard bromure d’éthylmagnésium
Organomagnésien et méthanal|CC[Mg]Br + C=O ⇒ CCCO|1) Et₂O|2) H₃O⁺|Alcool primaire, chaîne allongée d’un carbone.|Grignard formaldéhyde
Organomagnésien et aldéhyde|CC[Mg]Br + CC=O ⇒ CCC(C)O|1) Et₂O|2) H₃O⁺|Alcool secondaire, racémique.|Grignard addition nucléophile
Organomagnésien et cétone|CC[Mg]Br + CC(C)=O ⇒ CCC(C)(C)O|1) Et₂O|2) H₃O⁺|Alcool tertiaire.|Grignard addition nucléophile
Organomagnésien et dioxyde de carbone|CC[Mg]Br + O=C=O ⇒ CCC(=O)O|1) Et₂O|2) H₃O⁺|Acide carboxylique, chaîne allongée d’un carbone.|Grignard carboxylation carboglace CO2
Hydrolyse parasite|CC[Mg]Br + ~H₂O → CC + ~HOMgBr|||Le milieu doit être anhydre : RMgX est une base forte.|Grignard eau
Couplage de Wurtz parasite|CCBr + CC[Mg]Br → CCCC + ~MgBr₂|||Limité par l’addition goutte à goutte de l’halogénoalcane.|Grignard`);
chapter('Organomagnésiens','PC · PC*',`
Organomagnésien et époxyde|CC[Mg]Br + C1CO1 ⇒ CCCCO|1) Et₂O|2) H₃O⁺|Attaque SN2 du carbone le moins encombré, chaîne allongée de deux carbones.|Grignard oxirane
Organomagnésien et ester|2 CC[Mg]Br + CC(=O)OC ⇒ CCC(C)(O)CC + CO|1) Et₂O|2) H₃O⁺|Deux additions : la cétone intermédiaire est plus réactive que l’ester.|Grignard alcool tertiaire
Organomagnésien et alcyne terminal|CCC#C + CC[Mg]Br → CCC#C[Mg]Br + CC|Et₂O anhydre||Réaction acide-base donnant un alcynylmagnésien.|Grignard acétylure`);

chapter('Alcools et éthers','PCSI',`
Alcoolate par l’hydrure de sodium|CCO + ~NaH → CC[O-] + ~Na⁺ + ~H₂|THF||Réaction acide-base totale.|activation nucléophile éthanolate
Alcoolate par le sodium|2 CCO + 2 ~Na → 2 CC[O-] + 2 ~Na⁺ + ~H₂|||Réaction d’oxydo-réduction.|activation nucléophile éthanolate
Phénolate|Oc1ccccc1 + ~HO⁻ → [O-]c1ccccc1 + ~H₂O|NaOH · eau||Le phénol (pKa ≈ 10) est déprotoné par la soude.|activation phénol
Synthèse de Williamson|CC[O-] + CI → CCOC + ~I⁻|THF||SN2 : choisir l’halogénoalcane le moins encombré.|éther-oxyde
Williamson à partir du phénol|[O-]c1ccccc1 + CCBr → CCOc1ccccc1 + ~Br⁻|acétone|Δ|SN2 sur l’halogénoalcane primaire.|éther-oxyde phénétole
Déshydratation d’un alcool tertiaire|CCC(C)(C)O → CC=C(C)C + ~H₂O|H₂SO₄|Δ|E1, alcène le plus substitué majoritaire.|élimination Zaïtsev carbocation
Alcool tertiaire en halogénoalcane|CC(C)(C)O + ~HCl → CC(C)(C)Cl + ~H₂O|HCl concentré||SN1 après protonation de l’alcool.|chlorure de tert-butyle
Alcool primaire en halogénoalcane|CCCCO + ~HBr → CCCCBr + ~H₂O|HBr concentré|Δ|SN2 sur l’ion alkyloxonium.|bromobutane
Tosylation d’un alcool|CCCO + Cc1ccc(cc1)S(=O)(=O)Cl ⇒ CCCOS(=O)(=O)c1ccc(C)cc1|pyridine||Le groupe hydroxyle devient un bon nucléofuge, configuration conservée.|tosylate TsCl ester sulfonique activation électrophile
Mésylation d’un alcool|CCCO + CS(=O)(=O)Cl ⇒ CCCOS(C)(=O)=O|Et₃N · CH₂Cl₂||Le groupe hydroxyle devient un bon nucléofuge.|mésylate MsCl ester sulfonique activation électrophile
Substitution sur un tosylate|CCCOS(=O)(=O)c1ccc(C)cc1 + ~I⁻ → CCCI + Cc1ccc(cc1)S(=O)(=O)[O-]|NaI · acétone||SN2 avec TsO⁻ comme nucléofuge.|ester sulfonique
Élimination sur un tosylate|CC(C)OS(=O)(=O)c1ccc(C)cc1 + CC(C)(C)[O-] → CC=C + CC(C)(C)O + Cc1ccc(cc1)S(=O)(=O)[O-]|t-BuOK|Δ|E2 évitant les réarrangements du milieu acide.|ester sulfonique alcène`);

chapter('Oxydation et réduction','PCSI',`
Alcool primaire en aldéhyde|CCCO ⇒ CCC=O|PCC|CH₂Cl₂ anhydre|Oxydation contrôlée : sans eau, l’aldéhyde n’est pas oxydé.|pyridinium chlorochromate ménagée
Alcool primaire en acide carboxylique|CCCO ⇒ CCC(=O)O|CrO₃ · H₂SO₄|acétone · eau|Passe par l’aldéhyde puis son hydrate.|Jones oxydation permanganate
Alcool secondaire en cétone|CCC(C)O ⇒ CCC(C)=O|CrO₃ · H₂SO₄|acétone · eau|Un alcool tertiaire n’est pas oxydé dans ces conditions.|Jones oxydation
Aldéhyde en acide carboxylique|CCC=O ⇒ CCC(=O)O|KMnO₄|H₂O|L’aldéhyde s’oxyde très facilement.|oxydation
Réduction d’un aldéhyde|CCC=O ⇒ CCCO|1) NaBH₄ · EtOH|2) H₂O|Addition nucléophile de l’hydrure.|borohydrure tétrahydroborate
Réduction d’une cétone|CCC(C)=O ⇒ CCC(C)O|1) NaBH₄ · EtOH|2) H₂O|Mélange racémique : attaque des deux faces.|borohydrure tétrahydroborate
Réduction chimiosélective d’un céto-ester|CC(=O)CCC(=O)OCC ⇒ CC(O)CCC(=O)OCC|1) NaBH₄ · EtOH|2) H₂O|NaBH₄ réduit la cétone et laisse l’ester.|borohydrure sélectivité`);

chapter('Acétals et protection','PCSI',`
Hémiacétalisation|CC=O + CO ⇌ CC(O)OC|H⁺||Première étape de l’acétalisation.|hémiacétal
Acétalisation d’un aldéhyde|CC=O + 2 CO ⇌ CC(OC)OC + ~H₂O|APTS||Alcool en excès ou élimination de l’eau.|acétal
Protection d’une cétone par un diol|O=C1CCCCC1 + OCCO ⇌ C1CCC2(CC1)OCCO2 + ~H₂O|APTS · toluène|Dean-Stark, Δ|Le Dean-Stark élimine l’eau et déplace l’équilibre.|acétalisation éthane-1,2-diol dioxolane cyclohexanone
Déprotection d’un acétal|C1CCC2(CC1)OCCO2 + ~H₂O ⇌ O=C1CCCCC1 + OCCO|H₃O⁺|eau en excès|Un acétal résiste aux bases, aux hydrures et aux organomagnésiens.|hydrolyse acide
Cyclisation du glucose|C([C@H]([C@H]([C@@H]([C@H](C=O)O)O)O)O)O ⇌ C([C@@H]1[C@H]([C@@H]([C@H]([C@@H](O1)O)O)O)O)O|H⁺||Hémiacétalisation intramoléculaire, ici le β-D-glucopyranose.|hémiacétal D-glucose mutarotation
Protection d’un diol par l’acétone|OCC(O)CO + CC(C)=O ⇌ OCC1COC(C)(C)O1 + ~H₂O|APTS|– H₂O|Acétonide du glycérol, solketal.|acétal glycérol
Protection d’un alcool en éther silylé|CCCO + CC(C)(C)[Si](C)(C)Cl ⇒ CCCO[Si](C)(C)C(C)(C)C|imidazole|DMF|Stable en milieu basique, clivé par les fluorures.|TBDMS TBS
Déprotection d’un éther silylé|CCCO[Si](C)(C)C(C)(C)C ⇒ CCCO|Bu₄N⁺F⁻|THF|La force de la liaison Si–F est motrice.|TBDMS TBAF
Protection d’un alcool en éther benzylique|CCCO + BrCc1ccccc1 ⇒ CCCOCc1ccccc1|NaH|THF|Synthèse de Williamson.|benzyle Bn
Déprotection d’un éther benzylique|CCCOCc1ccccc1 + ~H₂ → CCCO + Cc1ccccc1|H₂ · Pd/C||Hydrogénolyse.|benzyle débenzylation`);

chapter('Alcènes et alcynes','PC · PC*',`
Hydratation acide d’un alcène|CC(C)=C + ~H₂O ⇌ CC(C)(C)O|H₂SO₄||Carbocation le plus stable : règle de Markovnikov.|addition électrophile Markovnikov
Hydroboration suivie d’oxydation|CCCC=C ⇒ CCCCCO|1) BH₃ · THF|2) H₂O₂ · HO⁻|Alcool anti-Markovnikov, le bore va sur le carbone le moins encombré.|Brown borane alcool primaire
Hydroboration|3 CC=C + ~BH₃ → CCCB(CCC)CCC|THF||Addition syn concertée, régiosélectivité stérique.|borane trialkylborane
Oxydation d’un trialkylborane|CCCB(CCC)CCC + 3 ~H₂O₂ + ~HO⁻ → 3 CCCO + ~B(OH)₄⁻|NaOH · eau||Rétention de configuration du carbone.|hydrolyse oxydante
Hydroboration syn d’un alcène cyclique|CC1=CCCCC1 ⇒ C[C@@H]1CCCC[C@H]1O|1) BH₃ · THF|2) H₂O₂ · HO⁻|H et OH du même côté : méthyle et OH en trans, racémique.|stéréochimie méthylcyclohexanol
Hydrogénation d’un alcène|CCC=C + ~H₂ → CCCC|Pd/C||Catalyse hétérogène.|réduction nickel platine
Hydrogénation syn|CC1=C(C)CCCC1 + ~H₂ → C[C@H]1CCCC[C@H]1C|PtO₂||Les deux H arrivent du même côté : produit cis.|stéréochimie catalyse hétérogène
Hydrogénation totale d’un alcyne|CC#CC + 2 ~H₂ → CCCC|Pd/C||L’alcène intermédiaire est réduit à son tour.|réduction
Hydrogénation de Lindlar|CC#CC + ~H₂ → C/C=C\\C|Pd/CaCO₃ empoisonné|quinoléine|Addition syn, alcène Z.|alcyne semi-hydrogénation
Hydrogénation homogène de Wilkinson|CCCC=C + ~H₂ → CCCCC|RhCl(PPh₃)₃||Addition oxydante, insertion, élimination réductrice.|catalyse homogène complexe
Époxydation par un peroxyacide|C1=CCCCC1 + O=C(OO)c1cccc(Cl)c1 → C1CCC2OC2C1 + O=C(O)c1cccc(Cl)c1|CH₂Cl₂||Addition syn, configuration de l’alcène conservée.|mCPBA époxyde cyclohexène
Époxydation régiosélective d’un diène|CC(C)=CCCC=C ⇒ CC1(C)OC1CCC=C|mCPBA (1 éq.)|CH₂Cl₂|L’alcène le plus substitué, donc le plus riche, réagit d’abord.|peroxyacide polyène
Ouverture d’un époxyde en diol anti|C1CCC2OC2C1 + ~H₂O → O[C@@H]1CCCC[C@H]1O|HO⁻|Δ|SN2 : diol trans, racémique.|dihydroxylation
Ouverture d’un époxyde par un alcoolate|CC1CO1 + CO → CC(O)COC|CH₃ONa||Attaque du carbone le moins substitué.|méthanolate régiosélectivité`);

chapter('Acides, esters et amides','PC · PC*',`
Chlorure d’acyle par le chlorure de thionyle|CCC(=O)O + ~SOCl₂ → CCC(=O)Cl + ~SO₂ + ~HCl|Δ||Activation ex situ, les gaz s’échappent.|SOCl2
Chlorure d’acyle par le pentachlorure de phosphore|CCC(=O)O + ~PCl₅ → CCC(=O)Cl + ~POCl₃ + ~HCl|||Activation ex situ.|PCl5
Synthèse d’un anhydride d’acide|CC(=O)Cl + CC(=O)[O-] → CC(=O)OC(C)=O + ~Cl⁻|||Carboxylate sur chlorure d’acyle.|anhydride éthanoïque
Estérification de Fischer|CC(=O)O + CCO ⇌ CC(=O)OCC + ~H₂O|H₂SO₄|Δ|Activation in situ par protonation, équilibre quasi athermique.|ester acide sulfurique
Ester par un chlorure d’acyle|CC(=O)Cl + CCO ⇒ CC(=O)OCC|pyridine|CH₂Cl₂|Totale et rapide, la pyridine piège HCl.|estérification
Ester par un anhydride|CC(=O)OC(C)=O + CCO → CC(=O)OCC + CC(=O)O|DMAP||Totale, même avec un alcool encombré.|estérification
Synthèse de l’aspirine|OC(=O)c1ccccc1O + CC(=O)OC(C)=O → CC(=O)Oc1ccccc1C(=O)O + CC(=O)O|H₂SO₄|60 °C|Acylation du phénol de l’acide salicylique.|acide acétylsalicylique estérification
Hydrolyse acide d’un ester|CC(=O)OCC + ~H₂O ⇌ CC(=O)O + CCO|H₃O⁺|Δ|Inverse de l’estérification de Fischer.|hydrolyse
Saponification|CC(=O)OCC + ~HO⁻ → CC(=O)[O-] + CCO|NaOH · eau|Δ|Totale grâce à la réaction acide-base finale.|hydrolyse basique ester
Amide par un chlorure d’acyle|CC(=O)Cl + 2 CCN → CC(=O)NCC + CC[NH3+] + ~Cl⁻|CH₂Cl₂||Deux équivalents d’amine, ou une base auxiliaire.|amidation
Amide par un anhydride|CC(=O)OC(C)=O + 2 CCN → CC(=O)NCC + CC(=O)[O-] + CC[NH3+]|CH₂Cl₂||L’amine est un meilleur nucléophile que l’alcool.|amidation
Amide directement depuis l’acide|CC(=O)O + CCN → CC(=O)NCC + ~H₂O|200 °C||Le sel se forme d’abord, il faut chauffer fortement.|amidation
Synthèse du paracétamol|Nc1ccc(O)cc1 + CC(=O)OC(C)=O → CC(=O)Nc1ccc(O)cc1 + CC(=O)O|eau|Δ|Chimiosélective : l’azote est plus nucléophile que l’oxygène.|amide acylation
Hydrolyse acide d’un amide|CC(=O)NCC + ~H₃O⁺ → CC(=O)O + CC[NH3+]|H₂SO₄ concentré|Δ|Conditions dures : l’amide est peu électrophile.|hydrolyse
Hydrolyse basique d’un amide|CC(=O)NCC + ~HO⁻ → CC(=O)[O-] + CCN|NaOH concentrée|Δ|Conditions dures, reflux prolongé.|hydrolyse
Couplage peptidique|CC(C)(C)OC(=O)NCC(=O)O + NC(C)C(=O)OC ⇒ CC(C)(C)OC(=O)NCC(=O)NC(C)C(=O)OC|DCC|CH₂Cl₂|Un amino et un carboxyle protégés donnent un seul dipeptide.|peptide liaison acide aminé Boc
Protection d’une amine par Boc|NCC(=O)OC ⇒ CC(C)(C)OC(=O)NCC(=O)OC|Boc₂O|Et₃N|Carbamate stable en milieu basique.|amino protection
Déprotection d’un groupe Boc|CC(C)(C)OC(=O)NCC(=O)OC ⇒ NCC(=O)OC|1) CF₃CO₂H|2) NaHCO₃|Libère CO₂ et le 2-méthylpropène.|amino acide trifluoroacétique
Ester en alcool primaire|CCC(=O)OC ⇒ CCCO + CO|1) LiAlH₄ · THF|2) H₃O⁺|Double addition d’hydrure.|réduction aluminohydrure
Ester en aldéhyde|CCC(=O)OC ⇒ CCC=O + CO|1) DIBAL-H · –78 °C|2) H₃O⁺|À froid, l’intermédiaire tétraédrique reste stable.|réduction diisobutylaluminium`);

chapter('Diels-Alder','PC · PC*',`
Diels-Alder · butadiène et éthène|C=CC=C + C=C → C1=CCCCC1|Δ · pression||Cycloaddition [4+2] concertée, suprafaciale.|cyclohexène
Diels-Alder · anhydride maléique|C=CC=C + O=C1OC(=O)C=C1 → O=C1OC(=O)C2CC=CCC12|toluène|Δ|Diénophile appauvri : réaction rapide, jonction de cycle cis.|règle d’Alder cycloaddition
Diels-Alder · approche endo|C1=CCC=C1 + O=C1OC(=O)C=C1 → C1=CC2CC1C1C2C(=O)OC1=O|20 °C||Sous contrôle cinétique, l’adduit endo est majoritaire : l’anhydride se place sous la double liaison.|cyclopentadiène norbornène cycloaddition
Diels-Alder · diénophile Z|C=CC=C + COC(=O)/C=C\\C(=O)OC → COC(=O)[C@H]1CC=CC[C@H]1C(=O)OC|Δ||Stéréospécifique : les groupes cis restent cis.|maléate cycloaddition
Diels-Alder · diénophile E|C=CC=C + COC(=O)/C=C/C(=O)OC → COC(=O)[C@@H]1CC=CC[C@H]1C(=O)OC|Δ||Stéréospécifique : les groupes trans restent trans, racémique.|fumarate cycloaddition
Diels-Alder · orientation « para »|C=C(C)C=C + C=CC(=O)OC → CC1=CCC(CC1)C(=O)OC|Δ||Les plus gros coefficients orbitalaires se lient.|isoprène régiosélectivité acrylate 1,4
Diels-Alder · orientation « ortho »|CO/C=C/C=C + C=CC=O → COC1C=CCCC1C=O|Δ||Diène enrichi en position 1.|régiosélectivité acroléine 1,2
Rétro-Diels-Alder|C1C=CC2C1C1CC2C=C1 → 2 C1=CCC=C1|170 °C||Craquage du dicyclopentadiène, favorisé par l’entropie.|cycloréversion`);

chapter('Énolates','PC · PC*',`
Tautomérie céto-énolique|CC(C)=O ⇌ CC(O)=C|H⁺ ou HO⁻||La cétone est en général très majoritaire.|énol
Formation totale d’un énolate|CC(C)=O + CC(C)[N-]C(C)C → CC([O-])=C + CC(C)NC(C)C|THF|–78 °C|Base forte, encombrée et peu nucléophile.|LDA déprotonation
C-alkylation d’une cétone|O=C1CCCCC1 ⇒ CC1CCCCC1=O|1) LDA · THF · –78 °C|2) CH₃I|SN2 : le carbone de l’énolate attaque l’halogénoalcane.|énolate cyclohexanone alkylation
Alkylation d’un malonate|CCOC(=O)CC(=O)OCC ⇒ CCOC(=O)C(CC)C(=O)OCC|1) EtONa · EtOH|2) CH₃CH₂Br|H très acide entre les deux esters (pKa ≈ 13).|malonique énolate
Aldolisation|2 CC=O ⇌ CC(O)CC=O|HO⁻ dilué|5 °C|Addition de l’énolate sur l’aldéhyde.|aldol éthanal
Cétolisation|2 CC(C)=O ⇌ CC(=O)CC(C)(C)O|HO⁻||Peu avancée : on extrait le produit au fur et à mesure.|cétol propanone acétone
Aldolisation croisée dirigée|CC(C)=O + O=Cc1ccccc1 ⇒ CC(=O)CC(O)c1ccccc1|1) LDA · THF · –78 °C|2) PhCHO, puis H₂O|Énolate formé totalement avant l’ajout de l’aldéhyde.|benzaldéhyde cétol énolate
Crotonisation basique|CC(O)CC=O → C/C=C/C=O + ~H₂O|HO⁻|Δ|E1cb, énal conjugué.|déshydratation aldol
Aldolisation-crotonisation du benzaldéhyde|CC(C)=O + O=Cc1ccccc1 → CC(=O)/C=C/c1ccccc1 + ~H₂O|NaOH|EtOH · eau|Le benzaldéhyde n’est pas énolisable : un seul énolate possible.|Claisen-Schmidt condensation benzalacétone
Addition de Michael|CCOC(=O)CC(=O)OCC + C=CC(C)=O → CCOC(=O)C(CCC(C)=O)C(=O)OCC|EtONa cat.|EtOH|Addition 1,4 sur l’α-énone.|conjuguée malonate énolate`);

chapter('Polymères','PC · PC*',`
Polyaddition de l’éthène|~n + C=C ⇒ {CCCC}|Ziegler-Natta||Polyéthylène, polymérisation par coordination.|polymère PE polymérisation
Polyaddition du styrène|~n + C=Cc1ccccc1 ⇒ {CCC(c1ccccc1)C}|catalyseur||Polystyrène.|polymère PS polymérisation
Polyaddition du chlorure de vinyle|~n + C=CCl ⇒ {CCC(Cl)C}|catalyseur||PVC.|polymère polymérisation
Polyester · PET|~n + OC(=O)c1ccc(cc1)C(=O)O + ~n + OCCO ⇒ {CC(=O)c1ccc(cc1)C(=O)OCCOC}|cat. · Δ|– 2n H₂O|Polycondensation, eau éliminée sous vide.|polymère téréphtalate polycondensation
Polyamide · nylon 6,6|~n + OC(=O)CCCCC(=O)O + ~n + NCCCCCCN ⇒ {CC(=O)CCCCC(=O)NCCCCCCNC}|Δ|– 2n H₂O|Polycondensation du diacide et de la diamine.|polymère polycondensation`);

chapter('Autres synthèses classiques','Complément',`
Addition de HBr sur un alcène|CC=C + ~HBr → CC(C)Br|||Règle de Markovnikov.|hydrohalogénation addition électrophile
Dibromation anti|C1=CCCCC1 + ~Br₂ → Br[C@@H]1CCCC[C@H]1Br|CH₂Cl₂||Ion bromonium ponté, produit trans racémique.|addition électrophile brome
Dihydroxylation syn|C1=CCCCC1 ⇒ O[C@H]1CCCC[C@H]1O|OsO₄ cat. · NMO|acétone · eau|Diol cis.|tétroxyde d’osmium
Ozonolyse|CC(C)=CC ⇒ CC(C)=O + CC=O|1) O₃ · –78 °C|2) Me₂S|Coupure de la double liaison, conditions réductrices.|coupure oxydante ozone
Coupure par le periodate|O[C@H]1CCCC[C@H]1O + ~IO₄⁻ → O=CCCCCC=O + ~IO₃⁻ + ~H₂O|eau · THF||Coupure oxydante d’un 1,2-diol.|Malaprade Lemieux-Johnson
Réaction de Wittig|O=C1CCCCC1 + C=P(c1ccccc1)(c1ccccc1)c1ccccc1 → C=C1CCCCC1 + O=P(c1ccccc1)(c1ccccc1)c1ccccc1|THF||La force de la liaison P=O est motrice.|ylure alcène
Métathèse des alcènes|2 CC=C ⇌ C/C=C/C + C=C|cat. de Grubbs||L’éthène gazeux s’échappe.|ruthénium
Métathèse cyclisante|C=CCCCCC=C → C1=CCCCC1 + C=C|cat. de Grubbs|CH₂Cl₂|Fermeture de cycle.|RCM ruthénium
Couplage de Suzuki|Cc1ccc(Br)cc1 + OB(O)c1ccccc1 ⇒ Cc1ccc(cc1)c1ccccc1|Pd(PPh₃)₄|K₂CO₃ · Δ|Addition oxydante, transmétallation, élimination réductrice.|palladium biaryle acide boronique
Réaction de Heck|Ic1ccccc1 + C=CC(=O)OC ⇒ COC(=O)/C=C/c1ccccc1|Pd(OAc)₂ · PPh₃|Et₃N · Δ|Addition oxydante, insertion, β-élimination.|palladium cinnamate
Hydroformylation|CC=C + ~CO + ~H₂ → CCCC=O|HCo(CO)₄|Δ · pression|Procédé oxo, aldéhyde linéaire majoritaire.|catalyse homogène butanal
Procédé Monsanto|CO + ~CO → CC(=O)O|[RhI₂(CO)₂]⁻|HI · 180 °C|Carbonylation du méthanol.|acide éthanoïque catalyse homogène
Procédé Wacker|2 C=C + ~O₂ → 2 CC=O|PdCl₂ · CuCl₂|eau|Oxydation de l’éthène en éthanal.|palladium catalyse homogène
Annélation de Robinson|CC1C(=O)CCCC1=O + C=CC(C)=O → CC12CCC(=O)C=C1CCCC2=O + ~H₂O|base|Δ|Michael, puis aldolisation-crotonisation.|Wieland-Miescher
Décarboxylation d’un β-cétoacide|CC(=O)CC(=O)O → CC(C)=O + O=C=O|Δ||Suit la synthèse acétylacétique.|malonique
Réduction d’un acide carboxylique|CCC(=O)O ⇒ CCCO|1) LiAlH₄ · THF|2) H₃O⁺|NaBH₄ ne réduit pas les acides.|aluminohydrure
Réduction d’un amide en amine|CC(=O)NCC ⇒ CCNCC|1) LiAlH₄ · THF|2) H₂O|La liaison C=O devient CH₂.|aluminohydrure
Formation d’une imine|O=C1CCCCC1 + CCN ⇌ CCN=C1CCCCC1 + ~H₂O|H⁺ · tamis moléculaire||Addition puis élimination d’eau.|base de Schiff amine primaire
Hydrolyse acide d’un nitrile|CCC#N + 2 ~H₂O + ~H⁺ → CCC(=O)O + ~NH₄⁺|H₂SO₄|Δ|Passe par l’amide.|acide carboxylique
Acylation de Friedel-Crafts|c1ccccc1 + CC(=O)Cl → CC(=O)c1ccccc1 + ~HCl|AlCl₃||Substitution électrophile aromatique.|SEAr acétophénone
Nitration du benzène|c1ccccc1 + ~HNO₃ → O=[N+]([O-])c1ccccc1 + ~H₂O|H₂SO₄|50 °C|L’électrophile est NO₂⁺.|SEAr nitrobenzène aromatique`);

// Chimie générale : toutes les espèces sont des formules.
const general=rows=>rows.trim().split('\n').map(line=>{
  const [name,equation,...rest]=line.split('|');
  return [name,equation.trim().replace(/(^| (?:\+|→|⇌) )(\d+ )?/gu,'$1$2~'),...rest].join('|');
}).join('\n');
chapter('Acides et bases','PCSI',general(`
Autoprotolyse de l’eau|2 H₂O ⇌ H₃O⁺ + HO⁻|||Ke = 10⁻¹⁴ à 25 °C.|
Acide fort et base forte|H₃O⁺ + HO⁻ → 2 H₂O|||K = 10¹⁴ à 25 °C.|neutralisation titrage dosage
Dosage de l’acide éthanoïque par la soude|CH₃COOH + HO⁻ → CH₃COO⁻ + H₂O|||K = 10^(14 – 4,8).|titrage acide faible
Acide éthanoïque dans l’eau|CH₃COOH + H₂O ⇌ CH₃COO⁻ + H₃O⁺|||pKa = 4,8.|acide faible acétique
Ammoniac dans l’eau|NH₃ + H₂O ⇌ NH₄⁺ + HO⁻|||pKa(NH₄⁺/NH₃) = 9,2.|base faible
Dioxyde de carbone et base|CO₂ + HO⁻ → HCO₃⁻|||Carbonatation des solutions de soude.|hydrogénocarbonate
Dismutation de l’hydrogénocarbonate|2 HCO₃⁻ ⇌ CO₂ + CO₃²⁻ + H₂O|||HCO₃⁻ est amphotère.|ampholyte`));
chapter('Précipitation et complexation','PCSI',general(`
Précipitation du chlorure d’argent|Ag⁺ + Cl⁻ ⇌ AgCl(s)|||pKs = 9,7.|dosage argentimétrie
Dosage de Mohr|2 Ag⁺ + CrO₄²⁻ ⇌ Ag₂CrO₄(s)|||Précipité rouge brique marquant l’équivalence.|chromate d’argent indicateur
Hydroxyde de fer(III)|Fe³⁺ + 3 HO⁻ ⇌ Fe(OH)₃(s)|||Précipité rouille.|
Hydroxyde de cuivre(II)|Cu²⁺ + 2 HO⁻ ⇌ Cu(OH)₂(s)|||Précipité bleu.|
Redissolution de l’hydroxyde d’aluminium|Al(OH)₃(s) + HO⁻ ⇌ [Al(OH)₄]⁻|||Hydroxyde amphotère.|complexe
Iodure de plomb(II)|Pb²⁺ + 2 I⁻ ⇌ PbI₂(s)|||Pluie d’or, précipité jaune.|
Sulfate de baryum|Ba²⁺ + SO₄²⁻ ⇌ BaSO₄(s)|||Test des ions sulfate.|
Dissolution du calcaire en milieu acide|CaCO₃(s) + 2 H₃O⁺ → Ca²⁺ + CO₂ + 3 H₂O|||Dégagement gazeux.|carbonate
Thiocyanatofer(III)|Fe³⁺ + SCN⁻ ⇌ [Fe(SCN)]²⁺|||Complexe rouge sang.|complexation
Diamminargent(I)|AgCl(s) + 2 NH₃ ⇌ [Ag(NH₃)₂]⁺ + Cl⁻|||Redissolution par complexation.|Tollens
Tétraamminecuivre(II)|Cu²⁺ + 4 NH₃ ⇌ [Cu(NH₃)₄]²⁺|||Bleu céleste.|complexation
Dosage complexométrique du calcium|Ca²⁺ + H₂Y²⁻ ⇌ CaY²⁻ + 2 H⁺|||H₂Y²⁻ désigne l’EDTA. Milieu tamponné à pH 10.|dureté de l’eau EDTA`));
chapter('Oxydo-réduction','PCSI',general(`
Permanganate et fer(II)|MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O|H₂SO₄||Dosage autoindicateur.|manganimétrie titrage
Permanganate et acide oxalique|2 MnO₄⁻ + 5 H₂C₂O₄ + 6 H⁺ → 2 Mn²⁺ + 10 CO₂ + 8 H₂O|H₂SO₄||Autocatalysée par Mn²⁺.|titrage
Permanganate et eau oxygénée|2 MnO₄⁻ + 5 H₂O₂ + 6 H⁺ → 2 Mn²⁺ + 5 O₂ + 8 H₂O|H₂SO₄||H₂O₂ joue le rôle de réducteur.|titrage
Diiode et thiosulfate|I₂ + 2 S₂O₃²⁻ → 2 I⁻ + S₄O₆²⁻|||Fin repérée à l’empois d’amidon.|iodométrie titrage
Hypochlorite et iodure|ClO⁻ + 2 I⁻ + 2 H⁺ → I₂ + Cl⁻ + H₂O|||Dosage indirect de l’eau de Javel.|iodométrie
Peroxodisulfate et iodure|S₂O₈²⁻ + 2 I⁻ → 2 SO₄²⁻ + I₂|||Suivi cinétique classique.|cinétique
Dichromate et fer(II)|Cr₂O₇²⁻ + 6 Fe²⁺ + 14 H⁺ → 2 Cr³⁺ + 6 Fe³⁺ + 7 H₂O|||Passage de l’orange au vert.|titrage
Pile Daniell|Zn + Cu²⁺ → Zn²⁺ + Cu|||E° = 1,10 V.|zinc cuivre
Zinc et acide|Zn + 2 H⁺ → Zn²⁺ + H₂|||Dégagement de dihydrogène.|attaque métal
Dismutation du cuivre(I)|2 Cu⁺ → Cu²⁺ + Cu|||Cu⁺ est instable dans l’eau.|
Dismutation de l’eau oxygénée|2 H₂O₂ → 2 H₂O + O₂|Fe³⁺, Pt ou catalase||Exemple de catalyse homogène, hétérogène et enzymatique.|peroxyde
Médiamutation de l’eau de Javel|ClO⁻ + Cl⁻ + 2 H⁺ → Cl₂ + H₂O|||Dégagement toxique en milieu acide.|dichlore`));
chapter('Thermochimie et procédés','PC · PC*',general(`
Synthèse de l’ammoniac|N₂ + 3 H₂ ⇌ 2 NH₃|Fe|450 °C · 200 bar|Exothermique, favorisée par la pression.|Haber-Bosch
Oxydation du dioxyde de soufre|2 SO₂ + O₂ ⇌ 2 SO₃|V₂O₅|450 °C|Procédé de contact.|acide sulfurique
Vaporeformage du méthane|CH₄ + H₂O ⇌ CO + 3 H₂|Ni|850 °C|Endothermique.|dihydrogène gaz de synthèse
Conversion du gaz à l’eau|CO + H₂O ⇌ CO₂ + H₂|Fe₃O₄||Sans effet de la pression.|water gas shift dihydrogène
Synthèse du méthanol|CO + 2 H₂ ⇌ CH₃OH|Cu · ZnO|250 °C · 70 bar|Exothermique.|
Équilibre de Boudouard|C(s) + CO₂ ⇌ 2 CO|||Le monoxyde domine à haute température.|haut fourneau
Réduction de l’hématite|Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂|Δ||Haut fourneau.|fer métallurgie
Aluminothermie|2 Al + Fe₂O₃ → Al₂O₃ + 2 Fe|||Très exothermique.|thermite
Calcination du calcaire|CaCO₃(s) ⇌ CaO(s) + CO₂|Δ||Système monovariant.|chaux
Dimérisation du dioxyde d’azote|2 NO₂ ⇌ N₂O₄|||Le brun s’éclaircit à froid.|
Combustion du méthane|CH₄ + 2 O₂ → CO₂ + 2 H₂O|||Température de flamme adiabatique.|`));
chapter('Électrochimie','PC · PC*',general(`
Électrolyse de l’eau|2 H₂O → 2 H₂ + O₂|électrolyse||Réaction forcée.|hydrogène
Pile à dihydrogène|2 H₂ + O₂ → 2 H₂O|||E° = 1,23 V.|combustible
Accumulateur au plomb|Pb + PbO₂ + 4 H⁺ + 2 SO₄²⁻ → 2 PbSO₄(s) + 2 H₂O|décharge||Sens inverse à la charge.|batterie
Électrolyse de la saumure|2 Cl⁻ + 2 H₂O → Cl₂ + H₂ + 2 HO⁻|électrolyse||Procédé chlore-soude.|chlorure de sodium
Électrozingage|2 Zn²⁺ + 2 H₂O → 2 Zn + O₂ + 4 H⁺|électrolyse||Possible grâce aux surtensions.|zinc dépôt
Corrosion humide du fer|2 Fe + O₂ + 2 H₂O → 2 Fe²⁺ + 4 HO⁻|||Suivie de la formation de la rouille.|corrosion`));

export const reactionChapters=[...new Set(reactionTypes.map(e=>e.chapter))];

const span=48;
function turn(doc,angle) {
  const c=Math.cos(angle),s=Math.sin(angle);
  for(const a of doc.atoms) [a.x,a.y]=[a.x*c-a.y*s,a.x*s+a.y*c];
}
function smallRings(doc,adj) {
  const found=new Map();
  for(const {a,b} of doc.bonds) {
    const before=new Map([[a,null]]),queue=[a];
    while(queue.length&&!before.has(b)) {
      const at=queue.shift();
      for(const next of adj.get(at)) if(!before.has(next)&&!(at===a&&next===b)) {before.set(next,at);queue.push(next);}
    }
    if(!before.has(b)) continue;
    const path=[];
    for(let at=b;at!==null;at=before.get(at)) path.push(at);
    if(path.length<9) found.set([...path].sort().join(),path);
  }
  return [...found.values()];
}
// Place à plat une molécule à plusieurs cycles : polygones réguliers, chaînes en zigzag.
export function arrange(doc,chain=null) {
  const atoms=new Map(doc.atoms.map(a=>[a.id,a])),g=graph(doc);
  const adj=new Map(doc.atoms.map(a=>[a.id,g.adj.get(a.id).map(({other})=>other)]));
  const orders=new Map(doc.atoms.map(a=>[a.id,g.adj.get(a.id).map(({b})=>b.order)]));
  let rings=smallRings(doc,adj);
  const bridges=[];
  // Un pont, comme dans le norbornène : dessiner l’enveloppe à six, puis le pont au milieu.
  for(let i=0;i<rings.length;i++) for(let j=i+1;j<rings.length;j++) {
    const shared=rings[i].filter(id=>rings[j].includes(id));
    if(shared.length!==3) continue;
    const middle=shared.find(id=>shared.every(o=>o===id||adj.get(id).includes(o)));
    const ends=shared.filter(id=>id!==middle),walk=ring=>{
      const k=ring.indexOf(ends[0]),order=[...ring.slice(k),...ring.slice(0,k)];
      const way=order[1]===middle?[order[0],...order.slice(1).reverse()]:order;
      return way.slice(0,way.indexOf(ends[1])+1);
    };
    bridges.push([middle,...ends]);
    const joined=[...walk(rings[i]),...walk(rings[j]).slice(1,-1).reverse()];
    rings=[...rings.filter((_,k)=>k!==i&&k!==j),joined];
  }
  const at=new Map(),done=new Set(),centers=[];
  // Pour un polymère, la chaîne principale garde le zigzag et les substituants s’en écartent.
  const steps=new Map(chain?[[chain,0]]:[]);
  for(const [id,n] of steps) for(const o of adj.get(id)) if(!steps.has(o)) steps.set(o,n+1);
  const free=(x,y)=>Math.min(1e9,...[...at.values()].map(p=>Math.hypot(p.x-x,p.y-y)));
  const heading=id=>{
    const p=at.get(id),near=adj.get(id).filter(o=>at.has(o)).map(o=>at.get(o));
    return Math.atan2(near.reduce((s,q)=>s+p.y-q.y,0),near.reduce((s,q)=>s+p.x-q.x,0)||1e-9);
  };
  // Milieu du plus grand angle libre autour d’un atome déjà bien entouré.
  const opening=id=>{
    const p=at.get(id),turns=adj.get(id).filter(o=>at.has(o)).map(o=>Math.atan2(at.get(o).y-p.y,at.get(o).x-p.x)).sort((a,b)=>a-b);
    const gaps=turns.map((t,i)=>[(turns[i+1]??turns[0]+2*Math.PI)-t,t]).sort((a,b)=>b[0]-a[0])[0];
    return gaps[1]+gaps[0]/2;
  };
  function placeRing(ring) {
    done.add(ring);
    const n=ring.length,radius=span/2/Math.sin(Math.PI/n),known=ring.filter(id=>at.has(id));
    let cx=0,cy=0,start=-Math.PI/2,order=ring,way=1;
    if(known.length>1) {
      let k=ring.findIndex((id,i)=>at.has(id)&&at.has(ring[(i+1)%n]));
      order=[...ring.slice(k),...ring.slice(0,k)];
      const p=at.get(order[0]),q=at.get(order[1]),mx=(p.x+q.x)/2,my=(p.y+q.y)/2,d=Math.hypot(q.x-p.x,q.y-p.y);
      const h=radius*Math.cos(Math.PI/n),nx=-(q.y-p.y)/d,ny=(q.x-p.x)/d;
      [cx,cy]=[[mx+nx*h,my+ny*h],[mx-nx*h,my-ny*h]].sort((u,v)=>Math.min(...centers.map(c=>Math.hypot(c[0]-v[0],c[1]-v[1])))-Math.min(...centers.map(c=>Math.hypot(c[0]-u[0],c[1]-u[1]))))[0];
      start=Math.atan2(p.y-cy,p.x-cx);
      way=Math.sin(Math.atan2(q.y-cy,q.x-cx)-start)>0?1:-1;
    } else if(known.length) {
      const k=ring.indexOf(known[0]),p=at.get(known[0]),out=heading(known[0]);
      order=[...ring.slice(k),...ring.slice(0,k)];cx=p.x+radius*Math.cos(out);cy=p.y+radius*Math.sin(out);start=out+Math.PI;
    } else if(n%2===0) start=-Math.PI/2;
    centers.push([cx,cy]);
    order.forEach((id,i)=>{if(!at.has(id)) at.set(id,{x:cx+radius*Math.cos(start+way*i*2*Math.PI/n),y:cy+radius*Math.sin(start+way*i*2*Math.PI/n)});});
    for(const [middle,a,b] of bridges) if(at.has(a)&&at.has(b)) {
      const p=at.get(a),q=at.get(b);at.set(middle,{x:(p.x+q.x)/2+(q.y-p.y)*.16,y:(p.y+q.y)/2-(q.x-p.x)*.16});
    }
  }
  const ringed=new Set(rings.flat()),bends=new Map();
  if(rings.length&&!chain) placeRing(rings[0]);else at.set(doc.atoms[0].id,{x:0,y:0});
  while(at.size<doc.atoms.length) {
    const next=rings.find(r=>!done.has(r)&&r.some(id=>at.has(id)));
    if(next) {placeRing(next);continue;}
    const id=[...at.keys()].find(k=>adj.get(k).some(o=>!at.has(o)));
    if(!id) {const lost=doc.atoms.find(a=>!at.has(a.id));at.set(lost.id,{x:Math.max(...[...at.values()].map(p=>p.x))+80,y:0});continue;}
    const p=at.get(id),todo=adj.get(id).filter(o=>!at.has(o)),placed=adj.get(id).length-todo.length;
    const out=placed>2?opening(id):placed?heading(id):-Math.PI/6,straight=adj.get(id).length===2&&(orders.get(id).includes(3)||orders.get(id).filter(o=>o===2).length===2);
    const spread=ringed.has(id)?(todo.length>1?[-.6,.6]:[0]):straight?[0]:placed+todo.length===4?[0,-Math.PI/2,Math.PI/2]:[(bends.get(id)??1)*Math.PI/3,-(bends.get(id)??1)*Math.PI/3];
    // Le voisin le plus ramifié prend la direction qui prolonge le zigzag.
    todo.sort((a,b)=>chain?steps.get(a)-steps.get(b):adj.get(b).length-adj.get(a).length);
    for(const o of todo) {
      const best=spread.map((v,i)=>{const x=p.x+span*Math.cos(out+v),y=p.y+span*Math.sin(out+v);return {x,y,v,score:Math.min(free(x,y),span*.98)-i*.5};}).sort((a,b)=>b.score-a.score)[0];
      at.set(o,{x:best.x,y:best.y});bends.set(o,best.v>0?-1:1);spread.splice(spread.indexOf(best.v),1);
    }
  }
  for(const [id,p] of at) Object.assign(atoms.get(id),p);
  return doc;
}
// Relief porté par les substituants plutôt que par les cycles, configuration inchangée.
function clearWedges(doc) {
  const wanted=stereoDescriptors(doc).atoms;
  const code=id=>{const v=stereoDescriptors(doc).atoms.get(id);return v?.descriptor??v;};
  const g=graph(doc),adj=new Map(doc.atoms.map(a=>[a.id,g.adj.get(a.id).map(({other})=>other)])),ringed=new Set(smallRings(doc,adj).flat());
  for(const a of doc.atoms) if(a.el==='C'&&!a.charge&&adj.get(a.id).length) a.h=null;
  for(const [id,value] of wanted) {
    const target=value.descriptor??value,links=g.adj.get(id);
    const saved=links.map(({b})=>[b,b.a,b.b,b.stereo]);
    const chiral=o=>wanted.has(o)?1:0;
    const choices=links.filter(({b,other})=>b.order===1&&!(ringed.has(id)&&ringed.has(other))&&!chiral(other))
      .sort((p,q)=>g.adj.get(p.other).length-g.adj.get(q.other).length);
    let fixed=false;
    for(const {b,other} of choices) {
      for(const [bond,,,mark] of saved) if(mark&&bond.a===id) bond.stereo='';
      b.a=id;b.b=other;
      for(const mark of ['up','down']) {b.stereo=mark;if(code(id)===target) {fixed=true;break;}}
      if(fixed) break;
      for(const [bond,from,to,mark] of saved) Object.assign(bond,{a:from,b:to,stereo:mark});
    }
  }
  return doc;
}
// Adduit endo en perspective : pont en haut, double liaison derrière, anhydride replié dessous.
const reliefs={'C1=CC2CC1C1C2C(=O)OC1=O':{at:[[30,22],[92,22],[128,-4],[64,-62],[0,-4],[8,50],[86,50],[96,100],[124,122],[56,122],[18,100],[-14,122]],front:[5,6],hydrogens:[[5,-30,40],[6,124,40]]}};
export function speciesDrawing(smiles,shaped=false) {
  const relief=shaped&&reliefs[smiles];
  if(relief) {
    const d=fromSmiles(smiles),atoms=[...d.atoms];
    atoms.forEach((a,i)=>{[a.x,a.y]=relief.at[i];});
    const front=d.bonds.find(b=>relief.front.every(i=>[b.a,b.b].includes(atoms[i].id)));
    front.appearance={width:4.5,spacing:5,wedge:7,hatches:7,side:'auto',stroke:'solid',opacity:1};
    for(const [i,x,y] of relief.hydrogens) {const h=atom(x,y,'H',{h:0});d.atoms.push(h);d.bonds.push(bond(atoms[i],h));}
    return d;
  }
  const d=fromSmiles(smiles),g=graph(d);
  if(d.bonds.length-d.atoms.length>=1&&!/[@/\\]/.test(smiles)) arrange(d);
  return smiles.includes('@')?clearWedges(d):d;
}

// Chaînes linéaires CH₃(CH₂)ₙ₋₁– au bout de la molécule, celles qu’on peut écrire R.
function endChains(d) {
  const g=graph(d),found=[];
  for(const end of d.atoms) {
    const plain=a=>a.el==='C'&&!a.charge&&g.adj.get(a.id).every(({b})=>b.order===1);
    if(!plain(end)||g.adj.get(end.id).length!==1) continue;
    const chain=[end];let last=null,here=end;
    while(true) {
      const next=g.adj.get(here.id).map(({other})=>g.atoms.get(other)).find(a=>a!==last);
      if(!next||!plain(next)||g.adj.get(next.id).length!==2) {if(next) found.push({chain,root:next.id});break;}
      last=here;here=next;chain.push(here);
    }
  }
  return found;
}
// Choix des chaînes à remplacer. Il faut autant de R de chaque sorte des deux côtés, sinon la chaîne participe à la réaction.
const plans=new WeakMap();
export function generalPlan(entry) {
  if(plans.has(entry)) return plans.get(entry);
  // Une synthèse désignée par son produit garde ses vraies chaînes.
  if(/aspirine|paracétamol|Monsanto|Wurtz|céto|peptidique|silylé/i.test(entry.name)) {plans.set(entry,null);return null;}
  let best=null;
  const sides=['left','right'].map(key=>entry[key].map(({count,species})=>/^[~{]/.test(species)||/[@/\\]/.test(species)?{count,ends:[]}:{count,ends:endChains(speciesDrawing(species))}));
  const lengths=[...new Set(sides[0].flatMap(s=>s.ends.map(e=>e.chain.length)))].slice(0,4);
  for(let mask=1;mask<2**lengths.length;mask++) {
    const used=lengths.filter((_,i)=>mask>>i&1).sort((a,b)=>b-a);
    const cut=sides.map(list=>list.map(s=>s.ends.map(e=>({ids:e.chain.map(a=>a.id),n:used.find(n=>n<=e.chain.length),root:e.root})).filter(c=>c.n)));
    const total=i=>used.map(n=>sides[i].reduce((sum,s,k)=>sum+s.count*cut[i][k].filter(c=>c.n===n).length,0));
    let [a,b]=[total(0),total(1)];
    // Deux chaînes identiques sur le même atome sont équivalentes : une seule peut devenir R.
    used.forEach((n,k)=>{for(const list of cut[1]) while(b[k]>a[k]) {
      const twin=list.findIndex((c,i)=>c.n===n&&list.some((o,j)=>j<i&&o.n===n&&o.root===c.root));
      if(twin<0) break;
      list.splice(twin,1);b=total(1);
    }});
    if(a.some((v,k)=>!v||v!==b[k])) continue;
    const size=used.reduce((sum,n,k)=>sum+n*a[k],0);
    if(!best||size>best.size) best={size,used,left:cut[0].map(list=>list.map(c=>c.n)),right:cut[1].map(list=>list.map(c=>c.n)),kept:cut};
  }
  if(best) {
    const order=best.left.flat().filter((n,i,all)=>all.indexOf(n)===i);
    // Rang de chaque chaîne dans la molécule : le dessin est refait à l’identique, seuls les identifiants changent.
    const ranks=(key,i)=>best.kept[i].map((list,k)=>list.map(c=>({n:c.n,rank:sides[i][k].ends.findIndex(e=>e.chain.some(a=>a.id===c.ids[0]))})));
    best={left:ranks('left',0),right:ranks('right',1),names:new Map(order.map((n,i)=>[n,'R'+'′'.repeat(i)]))};
  }
  plans.set(entry,best);return best;
}
function collapseChains(d,cuts,names) {
  const ends=endChains(d),gone=new Set();
  for(const {n,rank} of cuts) {
    const chain=ends[rank].chain;
    chain.slice(0,n-1).forEach(a=>gone.add(a.id));
    Object.assign(chain[n-1],{displayLabel:names.get(n),h:null});
  }
  d.atoms=d.atoms.filter(a=>!gone.has(a.id));d.bonds=d.bonds.filter(b=>!gone.has(b.a)&&!gone.has(b.b));
  return d;
}

// Dessin complet, prêt à poser : espèces, signes plus, flèche et conditions.
export function typeDrawing(entry,{product=true,general=false,reagent=true}={}) {
  const d=blank(entry.name),plan=general?generalPlan(entry):null;
  let x=0;
  const word=(text,size=18)=>{
    const t=item('text',x,0,{text,textSize:size});
    // Largeur propre aux formules : indices et exposants sont étroits.
    d.items.push(t);x+=[...text].reduce((w,c)=>w+(/[₀-₉⁰-⁺⁻¹²³]/u.test(c)?.36:/[()[\]\sIil]/.test(c)?.34:/[A-Z]/.test(c)?.72:.56),0)*size+6;
  };
  const picture=(source,extra=0)=>{
    const b=getBounds(source,0);
    x+=extra;merge(d,source,x+b.w/2,0);x+=b.w+extra;
  };
  const side=(list,key)=>list.forEach(({count,species},i)=>{
    // « n » se place devant le monomère, sans signe plus.
    const factor=i&&list[i-1].species==='~n';
    if(i&&!factor) {x+=14;d.items.push(item('plus',x,0));x+=20;}
    if(count>1) word(String(count));
    if(species.startsWith('~')) word(species.slice(1));
    else if(species.startsWith('{')) polymer(species.slice(1,-1));
    else picture(plan?collapseChains(speciesDrawing(species),plan[key][i],plan.names):speciesDrawing(species,entry.name.includes('endo')));
  });
  function polymer(smiles) {
    // Le premier et le dernier atome représentent les liaisons vers les motifs voisins.
    const source=fromSmiles(smiles),unit=arrange(source,source.atoms.at(-1).id),ends=graph(unit).adj,first=unit.atoms[0],last=unit.atoms.at(-1);
    turn(unit,-Math.atan2(last.y-first.y,last.x-first.x));
    const near=a=>unit.atoms.find(c=>c.id===ends.get(a.id)[0].other);
    const middle=a=>(a.x+near(a).x)/2,axis=(first.y+last.y)/2,top=axis-36,bottom=axis+36;
    for(const [at,hook] of [[middle(first),8],[middle(last),-8]])
      unit.items.push(item('shape',at+hook,top,{style:'polyline',x2:at+hook,y2:bottom,points:[[at+hook,top],[at,top],[at,bottom],[at+hook,bottom]]}));
    unit.items.push(item('text',middle(last)+5,bottom,{text:'n',textSize:15,italic:true}));
    picture(unit);
  }
  side(entry.left,'left');
  const above=reagent?entry.above:'?',below=reagent?entry.below:'';
  const width=Math.max(80,Math.max(above.length,below.length)*7.4+22);
  x+=14;
  d.items.push(item('arrow',x,0,{style:entry.sign==='⇌'?'equilibrium':'forward',x2:x+width,y2:0,
    ...(above?{text:above}:{}),...(below?{textBelow:below}:{})}));
  x+=width+16;
  if(product) side(entry.right,'right');else word('?',24);
  return d;
}
