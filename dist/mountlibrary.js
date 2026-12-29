import {opticalStudies,studyDefaults} from './optics.js';
import {prepCircuits,revisedCircuits} from './circuits.js';
import {mountProfile,mountSymbols,mountKinds} from './mounts.js';

const input=(x=96,y=192,label='uₑ')=>['terminalIn',x,y,0,label];
const output=(x=660,y=204,label='uₛ')=>['terminalOut',x,y,0,label];
const a=(x=396,y=204)=>['opamp',x,y,0,'ALI'];
const r=(x,y,label='R',turn=0)=>['resistor',x,y,turn,label];
const cp=(x,y,label='C',turn=0)=>['capacitor',x,y,turn,label];
const earth=(x=288,y=336)=>['earth',x,y,0,''];
const ref=(x,y,label='Vref')=>['refV',x,y,0,label];
const refNode=(x,y)=>['node',x,y,0,''];
const ali=(name,nodes,links,purpose,law,notes)=>({name,nodes,links,category:'Amplificateurs opérationnels',purpose,law,notes});
const montage=(name,category,nodes,links,purpose,law,notes)=>({name,category,nodes,links,purpose,law,notes});

const amplifiers=[
  ali('ALI · inverseur', [input(),r(240,192,'R₁'),a(),r(396,84,'R₂'),earth(300,336),output()],
    [[0,0,1,0],[1,1,2,0],[2,0,3,0],[3,1,2,2],[2,1,4,0],[2,2,5,0]],
    'Amplifie le signal avec inversion de signe. R₂ ramène une fraction de la sortie vers l’entrée inverseuse.',
    'uₛ/uₑ = −R₂/R₁.',
    'En régime linéaire idéal, V₋ ≈ V₊ = 0 et les courants d’entrée sont nuls. Le modèle cesse de s’appliquer quand la sortie sature.'),
  ali('ALI · non-inverseur',[input(108,216),a(),output(),r(288,120,'R₂'),r(240,300,'R₁',1),earth(240,396)],
    [[0,0,1,1],[1,2,2,0],[1,2,3,1],[3,0,1,0],[1,0,4,0],[4,1,5,0]],
    'Conserve le signe du signal. Le diviseur R₂–R₁ applique une fraction de la sortie à l’entrée −.',
    'uₛ/uₑ = 1 + R₂/R₁.',
    'La source attaque directement l’entrée +. La tension de sortie disponible dépend de l’alimentation.'),
  ali('ALI · suiveur de tension',[input(108,216),a(),output()],
    [[0,0,1,1],[1,2,2,0],[1,0,2,0]],
    'Isole la source de la charge. L’entrée du suiveur prélève très peu de courant.',
    'uₛ ≈ uₑ.',
    'La sortie et l’entrée − sont sur un même nœud. Un composant réel limite le courant de sortie et la plage de tensions admissibles.'),
  ali('ALI · sommateur inverseur',[input(108,132,'u₁'),input(108,252,'u₂'),r(240,132,'R₁'),r(240,252,'R₂'),a(444,204),r(444,84,'Rf'),earth(324,372),output(696,204)],
    [[0,0,2,0],[1,0,3,0],[2,1,4,0],[3,1,4,0],[4,0,5,0],[5,1,4,2],[4,1,6,0],[4,2,7,0]],
    'Combine deux voies en pondérant chaque entrée par sa résistance.',
    'uₛ = −Rf × (u₁/R₁ + u₂/R₂).',
    'Applique la loi des nœuds à l’entrée −, qui est au potentiel de masse virtuelle.'),
  ali('ALI · soustracteur / amplificateur différentiel',[input(96,132,'u₁'),input(96,264,'u₂'),r(216,132,'R₁'),r(216,264,'R₃'),a(444,204),r(444,84,'R₂'),r(324,336,'R₄',1),earth(324,432),output(696,204)],
    [[0,0,2,0],[1,0,3,0],[2,1,4,0],[3,1,4,1],[4,0,5,0],[5,1,4,2],[4,1,6,0],[6,1,7,0],[4,2,8,0]],
    'Amplifie la différence entre les entrées. Le diviseur R₃–R₄ fixe la tension de l’entrée +.',
    'Si R₂/R₁ = R₄/R₃ = k, alors uₛ = k(u₂ − u₁).',
    'L’appariement des rapports de résistances détermine en grande partie le rejet du mode commun.'),
  ali('ALI · intégrateur inverseur',[input(),r(240,192,'R'),a(),cp(396,84,'C'),earth(300,336),output()],
    [[0,0,1,0],[1,1,2,0],[2,0,3,0],[3,1,2,2],[2,1,4,0],[2,2,5,0]],
    'Le courant imposé par uₑ et R charge le condensateur de contre-réaction.',
    'duₛ/dt = −uₑ/(RC), avec une condition initiale sur uₛ.',
    'Une composante continue fait dériver un intégrateur idéal jusqu’à la saturation.'),
  ali('ALI · intégrateur pratique',[input(),r(240,192,'R'),a(432,216),cp(420,108,'C'),r(420,48,'Rf'),earth(324,360),output(684,216)],
    [[0,0,1,0],[1,1,2,0],[2,0,3,0],[2,0,4,0],[3,1,2,2],[4,1,2,2],[2,1,5,0],[2,2,6,0]],
    'Rf en parallèle sur C limite le gain continu et réduit la dérive.',
    'H(p) = −(Rf/R)/(1 + pRfC). Le comportement intégrateur apparaît pour |pRfC| ≫ 1.',
    'À basse fréquence, le montage se comporte comme un inverseur de gain −Rf/R.'),
  ali('ALI · dérivateur inverseur',[input(),cp(240,192,'C'),a(),r(396,84,'R'),earth(300,336),output()],
    [[0,0,1,0],[1,1,2,0],[2,0,3,0],[3,1,2,2],[2,1,4,0],[2,2,5,0]],
    'Le courant du condensateur d’entrée est proportionnel à la dérivée de uₑ.',
    'uₛ = −RC duₑ/dt.',
    'Le gain idéal augmente avec la fréquence. Le montage accentue le bruit et sert surtout de modèle de cours.'),
  ali('ALI · dérivateur compensé',[input(72,204),cp(180,204,'C₁'),r(312,204,'R₁'),a(480,216),r(480,84,'Rf'),cp(480,132,'Cf'),earth(372,348),output(720,216)],
    [[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,0,4,0],[3,0,5,0],[4,1,3,2],[5,1,3,2],[3,1,6,0],[3,2,7,0]],
    'R₁ et Cf limitent le gain aux fréquences élevées, où un dérivateur idéal amplifie fortement le bruit.',
    'H(p) = −Rf C₁ p / [(1+pR₁C₁)(1+pRfCf)].',
    'Le comportement dérivateur est obtenu en dessous des deux pulsations de coupure du modèle.'),
  ali('ALI · transimpédance pour photodiode',[['photo',204,252,1,'Iph'],a(408,204),r(408,84,'Rf'),earth(204,384),output(660,204)],
    [[0,0,1,0],[0,1,3,0],[1,1,3,0],[1,0,2,0],[2,1,1,2],[1,2,4,0]],
    'Convertit un courant injecté dans l’entrée inverseuse en tension. Le photocourant traverse Rf.',
    'uₛ = −Rf Iph pour Iph compté entrant dans le nœud −.',
    'La capacité de la photodiode affecte la bande passante. Le signe exact dépend de la convention de courant et de la polarité.'),
  ali('ALI · transimpédance compensée',[['photo',204,288,1,'Iph'],a(408,228),r(408,84,'Rf'),cp(408,132,'Cf'),earth(204,420),output(660,228)],
    [[0,0,1,0],[0,1,4,0],[1,1,4,0],[1,0,2,0],[1,0,3,0],[2,1,1,2],[3,1,1,2],[1,2,5,0]],
    'Cf limite le gain de transimpédance aux hautes fréquences.',
    'Zt(p) = uₛ/Iph ≈ −Rf/(1 + pRfCf) dans le modèle idéal.',
    'Le choix réel de Cf dépend des capacités d’entrée, de la photodiode et du produit gain-bande de l’ALI.'),
  ali('ALI · comparateur non-inverseur',[input(96,216),ref(96,120),a(),output()],
    [[0,0,2,1],[1,0,2,0],[2,2,3,0]],
    'Compare uₑ à une référence en boucle ouverte.',
    'uₛ ≈ +Vsat si uₑ > Vref, et −Vsat si uₑ < Vref, pour saturations symétriques.',
    'Le modèle de masse virtuelle ne s’applique pas au comparateur en boucle ouverte.'),
  ali('ALI · comparateur inverseur',[input(96,132),ref(96,252),a(),output()],
    [[0,0,2,0],[1,0,2,1],[2,2,3,0]],
    'Compare uₑ à une référence tout en inversant le sens de commutation.',
    'uₛ ≈ +Vsat si uₑ < Vref, et −Vsat si uₑ > Vref.',
    'Une petite variation autour du seuil peut faire basculer la sortie plusieurs fois si le signal est bruité.'),
  ali('ALI · Schmitt inverseur',[input(96,192),a(),r(420,312,'Rf'),r(252,312,'Rg'),earth(156,408),output()],
    [[0,0,1,0],[1,1,2,0],[2,1,1,2],[1,1,3,1],[3,0,4,0],[1,2,5,0]],
    'La contre-réaction positive sur l’entrée + crée deux seuils selon l’état de la sortie.',
    'Pour des saturations ±Vsat, seuils ±Vsat Rg/(Rg+Rf).',
    'Au seuil haut la sortie descend ; au seuil bas elle monte. La largeur de la boucle est la différence entre les deux seuils.'),
  ali('ALI · Schmitt non-inverseur',[input(84,228),r(216,228,'R₁'),a(408,204),r(408,336,'R₂'),earth(300,108),output(660,204)],
    [[0,0,1,0],[1,1,2,1],[2,1,3,0],[3,1,2,2],[2,0,4,0],[2,2,5,0]],
    'Le signal et la sortie se combinent sur l’entrée + ; l’entrée − est référencée à zéro.',
    'Pour des saturations ±Vsat, les seuils en entrée sont ±(R₁/R₂)Vsat.',
    'Pour tracer l’hystérésis, calcule d’abord V₊ dans chacun des deux états de sortie.'),
  ali('ALI · filtre actif passe-bas du 1er ordre',[input(),r(240,192,'R₁'),a(432,216),r(432,84,'R₂'),cp(432,132,'C'),earth(300,348),output(672,216)],
    [[0,0,1,0],[1,1,2,0],[2,0,3,0],[2,0,4,0],[3,1,2,2],[4,1,2,2],[2,1,5,0],[2,2,6,0]],
    'L’impédance R₂ en parallèle avec C baisse quand la fréquence augmente.',
    'H(p) = −(R₂/R₁)/(1 + pR₂C) ; f_c = 1/(2πR₂C).',
    'Le gain continu est négatif. Au-delà de la coupure, la pente asymptotique vaut −20 dB/décade.'),
  ali('ALI · filtre actif passe-haut du 1er ordre',[input(84,192),cp(204,192,'C'),r(324,192,'R₁'),a(492,204),r(492,84,'R₂'),earth(384,324),output(744,204)],
    [[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,0,4,0],[4,1,3,2],[3,1,5,0],[3,2,6,0]],
    'Le condensateur en série avec R₁ bloque la composante continue.',
    'H(p) = −(R₂/R₁) × pR₁C/(1+pR₁C).',
    'Le gain du plateau haute fréquence est −R₂/R₁ dans le domaine où l’ALI reste linéaire.'),
  ali('ALI · filtre actif passe-bande',[input(72,204),cp(180,204,'C₁'),r(312,204,'R₁'),a(480,216),r(480,84,'R₂'),cp(480,132,'C₂'),earth(372,348),output(720,216)],
    [[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,0,4,0],[3,0,5,0],[4,1,3,2],[5,1,3,2],[3,1,6,0],[3,2,7,0]],
    'Le condensateur C₁ atténue les basses fréquences et C₂ atténue les hautes.',
    'H(p) = −pR₂C₁ / [(1+pR₁C₁)(1+pR₂C₂)].',
    'Un plateau intermédiaire apparaît surtout lorsque les deux pulsations caractéristiques sont suffisamment séparées.'),
  ali('ALI · Sallen–Key passe-bas, gain unité',[input(84,240),r(216,240,'R₁'),r(372,240,'R₂'),cp(300,108,'C₁'),cp(432,348,'C₂',1),a(528,228),earth(432,456),output(768,228)],
    [[0,0,1,0],[1,1,2,0],[1,1,3,0],[3,1,5,2],[2,1,5,1],[2,1,4,0],[4,1,6,0],[5,2,7,0],[5,0,7,0]],
    'R₁ et R₂ sont en série. C₁ relie leur jonction à la sortie et C₂ relie l’entrée + à la masse.',
    'Pour R₁ = R₂ = R et C₁ = C₂ = C, f₀ = 1/(2πRC) et Q = 1/2.',
    'Cette valeur de Q n’est pas celle d’une réponse Butterworth du second ordre.'),
  ali('ALI · Sallen–Key passe-haut, gain unité',[input(84,240),cp(216,240,'C₁'),cp(372,240,'C₂'),r(300,108,'R₁'),r(432,348,'R₂',1),a(528,228),earth(432,456),output(768,228)],
    [[0,0,1,0],[1,1,2,0],[1,1,3,0],[3,1,5,2],[2,1,5,1],[2,1,4,0],[4,1,6,0],[5,2,7,0],[5,0,7,0]],
    'Les deux condensateurs sont en série. Les résistances ramènent la sortie et la masse aux points du réseau.',
    'Pour R₁ = R₂ = R et C₁ = C₂ = C, f₀ = 1/(2πRC) et Q = 1/2.',
    'À basse fréquence, la pente asymptotique est de +40 dB/décade en gain.'),
  ali('ALI · redresseur de précision monoalternance',[input(84,216),a(),['diode',528,204,0,'D'],r(624,324,'RL',1),earth(624,420),output(756,204)],
    [[0,0,1,1],[1,2,2,0],[2,1,1,0],[2,1,3,0],[3,1,4,0],[2,1,5,0]],
    'La diode est incluse dans la boucle et le signal est repris après la diode.',
    'Pour une charge reliée à la masse et un modèle idéal, uₛ ≈ max(0,uₑ).',
    'Quand D est bloquée, l’ALI peut saturer. Le temps de récupération peut déformer le signal près de zéro.'),
  ali('ALI · source de courant à charge flottante',[input(84,216),a(),r(516,120,'Charge'),r(252,300,'Rs',1),earth(252,408)],
    [[0,0,1,1],[1,2,2,1],[2,0,1,0],[1,0,3,0],[3,1,4,0]],
    'L’ALI impose uₑ aux bornes de Rs. Le même courant traverse Rs et la charge connectée dans la boucle.',
    'I_charge = uₑ/Rs, compté de la sortie vers l’entrée −.',
    'La charge est flottante. La sortie doit pouvoir fournir le courant et la tension nécessaires.'),
  ali('ALI · oscillateur à pont de Wien',[a(564,240),r(660,108,'R'),cp(444,108,'C'),r(396,348,'R',1),cp(480,348,'C',1),r(432,36,'Rf'),r(300,180,'Rg',1),earth(360,492),output(816,240)],
    [[0,2,1,1],[1,0,2,1],[2,0,0,1],[0,1,3,0],[0,1,4,0],[3,1,7,0],[4,1,7,0],[0,2,5,1],[5,0,0,0],[0,0,6,0],[6,1,7,0],[0,2,8,0]],
    'Le réseau RC de Wien fournit une rétroaction sélective sans déphasage à sa fréquence centrale.',
    'Pour des R et C appariés, f₀ = 1/(2πRC). Le pont atténue alors d’un facteur 3.',
    'Le gain en boucle fermée doit dépasser légèrement 3 au démarrage puis être stabilisé près de 3 pour limiter la distorsion.'),
  ali('ALI · oscillateur à relaxation RC',[a(504,216),r(468,84,'R'),cp(276,168,'C',1),r(528,336,'Rf'),r(372,336,'Rg'),earth(288,444),output(756,216)],
    [[0,2,1,1],[1,0,0,0],[0,0,2,0],[2,1,5,0],[0,2,3,1],[3,0,0,1],[0,1,4,1],[4,0,5,0],[0,2,6,0]],
    'Le condensateur se charge vers la saturation courante de la sortie. Le Schmitt interne impose le basculement aux deux seuils.',
    'Pour des saturations ±Vsat, T = 2RC ln((1+β)/(1−β)), avec β = Rg/(Rg+Rf).',
    'La sortie est carrée et la tension du condensateur est faite de portions exponentielles.')
];

amplifiers.push(
  ali('ALI · amplificateur d’instrumentation à trois étages',
    [input(84,120,'u₁'),input(84,384,'u₂'),a(348,132),a(348,396),r(348,60,'R'),r(348,300,'R'),r(216,252,'Rg',1),
      r(528,132,'R₁'),r(528,396,'R₁'),a(732,264),r(732,120,'R₂'),r(624,468,'R₂',1),earth(624,576),output(972,264)],
    [[0,0,2,1],[1,0,3,1],[2,0,4,0],[4,1,2,2],[3,0,5,0],[5,1,3,2],[2,0,6,0],[3,0,6,1],[2,2,7,0],
      [3,2,8,0],[7,1,9,0],[8,1,9,1],[9,0,10,0],[10,1,9,2],[9,1,11,0],[11,1,12,0],[9,2,13,0]],
    'Les deux premiers ALI reçoivent directement les signaux. Le troisième soustrait leurs sorties.',
    'uₛ = (R₂/R₁)(1+2R/Rg)(u₂−u₁) avec deux résistances de retour identiques et des rapports appariés au soustracteur.',
    'Le mode commun doit rester dans la plage admissible des entrées. L’appariement du dernier étage est essentiel.'),
  ali('ALI · déphaseur passe-tout du 1er ordre',
    [input(96,264),r(240,156,'R₁'),r(240,312,'R'),cp(372,396,'C',1),a(504,252),r(504,108,'R₁'),earth(372,516),output(756,252)],
    [[0,0,1,0],[0,0,2,0],[1,1,4,0],[4,0,5,0],[5,1,4,2],[2,1,4,1],[2,1,3,0],[3,1,6,0],[4,2,7,0]],
    'Le signal direct est retranché à deux fois sa version filtrée par RC.',
    'H(p)=(1−pRC)/(1+pRC). Sur l’axe fréquentiel, le module vaut 1 et la phase vaut −2 arctan(ωRC).',
    'Les deux résistances de l’entrée inverseuse sont égales. À ω=1/(RC), le déphasage vaut −90°.'),
  ali('ALI · correcteur proportionnel–intégral inverseur',
    [input(96,216),r(240,216,'Rin'),a(444,228),r(348,108,'Rp'),cp(552,108,'Ci'),earth(336,360),output(708,228)],
    [[0,0,1,0],[1,1,2,0],[2,0,3,0],[3,1,4,0],[4,1,2,2],[2,1,5,0],[2,2,6,0]],
    'La branche de retour série Rp–Ci combine un terme proportionnel et un terme intégral.',
    'H(p)=−Rp/Rin − 1/(pRinCi).',
    'Une saturation prolongée rend le modèle linéaire inapplicable. Ce schéma ne comporte pas de dispositif anti-emballement intégral.'),
  ali('ALI · correcteur proportionnel–dérivé inverseur',
    [input(96,216),r(240,144,'Rin'),cp(240,300,'Cd'),a(444,228),r(444,84,'Rf'),earth(336,384),output(708,228)],
    [[0,0,1,0],[0,0,2,0],[1,1,3,0],[2,1,3,0],[3,0,4,0],[4,1,3,2],[3,1,5,0],[3,2,6,0]],
    'Le courant d’entrée est la somme des courants résistif et capacitif.',
    'H(p)=−Rf/Rin − pRfCd.',
    'Le terme dérivé idéal amplifie le bruit. En pratique son gain est limité aux hautes fréquences.')
);

const divider=(name,series,shunt,law,notes)=>montage(name,'Circuits et filtres passifs',
  [input(84,156),[series,240,156,0,{resistor:'R',capacitor:'C',inductor:'L'}[series]],
    [shunt,420,264,1,{resistor:'R',capacitor:'C',inductor:'L'}[shunt]],earth(420,420),output(648,156)],
  [[0,0,1,0],[1,1,2,0],[2,1,3,0],[1,1,4,0]],
  'Le premier dipôle est en série avec l’entrée ; la sortie est prélevée aux bornes du second, relié à la masse.',law,notes);
const passive=[
  divider('Filtre RC passe-haut','capacitor','resistor','H(p)=pRC/(1+pRC).','Le condensateur bloque le continu. La sortie se prend sur R.'),
  divider('Filtre RL passe-bas, sortie sur R','inductor','resistor','H(p)=R/(R+pL) ; f_c=R/(2πL).','La résistance de la bobine réelle modifie le plateau et la constante de temps.'),
  divider('Filtre RL passe-haut, sortie sur L','resistor','inductor','H(p)=pL/(R+pL).','À basse fréquence la tension sur L tend vers zéro.'),
  divider('Diviseur capacitif idéal','capacitor','capacitor','H=C₁/(C₁+C₂), où C₁ est en série côté entrée.','Valable pour une sortie non chargée et en régime variable. Identifie séparément les deux condensateurs.'),
  montage('Charge d’un condensateur par fermeture de K','Circuits et filtres passifs',
    [['cellSupply',120,264,3,'E'],['open',240,144,0,'K'],r(384,144,'R'),cp(516,264,'C',1),output(660,144,'uC'),earth(300,392)],
    [[0,1,1,0],[1,1,2,0],[2,1,3,0],[2,1,4,0],[0,0,5,0],[3,1,5,0]],
    'Fermer K relie la source au réseau RC. La tension du condensateur reste continue à la commutation.',
    'uC(t)=E+[uC(0)−E] exp(−t/RC) pendant la charge à source constante.',
    'Pour étudier la décharge, la source est remplacée par un court-circuit dans le modèle de calcul. Ouvrir K dans ce dessin isole le condensateur.'),
  montage('Courant dans un RL série','Circuits et filtres passifs',
    [['cellSupply',144,240,3,'E'],['open',276,120,0,'K'],r(444,120,'R'),['inductor',540,240,1,'L'],earth(324,372)],
    [[0,1,1,0],[1,1,2,0],[2,1,3,0],[3,1,4,0],[0,0,4,0]],
    'La bobine s’oppose aux variations rapides de courant.',
    'Pour i(0)=0 après fermeture, i(t)=(E/R)[1−exp(−tR/L)].',
    'L’ouverture d’une boucle inductive réelle peut entraîner une surtension. Le schéma représente l’étude après fermeture.'),
  montage('RLC série passe-bande, sortie sur R','Circuits et filtres passifs',
    [input(96,156),['inductor',240,156,0,'L'],cp(396,156,'C'),r(528,252,'R',1),earth(528,408),output(696,156,'uR')],
    [[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,4,0],[3,0,5,0]],
    'Prélève la tension sur R ; la sortie est proportionnelle au courant dans la branche série.',
    'H(p)=pRC/(1+pRC+p²LC), avec ω₀=1/√(LC).',
    'Près de la résonance, les réactances se compensent. Inclure la résistance de source si elle intervient.'),
  montage('RLC série passe-bas, sortie sur C','Circuits et filtres passifs',
    [input(96,156),r(240,156,'R'),['inductor',396,156,0,'L'],cp(528,252,'C',1),earth(528,408),output(696,156,'uC')],
    [[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,4,0],[3,0,5,0]],
    'La sortie se prend aux bornes du condensateur. Le réseau est du second ordre.',
    'H(p)=1/(1+pRC+p²LC).',
    'Un pic en tension n’est pas garanti. Son existence dépend de l’amortissement, donc du facteur de qualité.'),
  montage('RLC série passe-haut, sortie sur L','Circuits et filtres passifs',
    [input(96,156),r(240,156,'R'),cp(396,156,'C'),['inductor',528,252,1,'L'],earth(528,408),output(696,156,'uL')],
    [[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,4,0],[3,0,5,0]],
    'La sortie se prend aux bornes de la bobine.',
    'H(p)=p²LC/(1+pRC+p²LC).',
    'À basse fréquence, le gain tend vers zéro en ω² dans le modèle idéal.'),
  montage('Réjecteur série LC en dérivation','Circuits et filtres passifs',
    [input(84,132),r(228,132,'R'),['inductor',420,228,1,'L'],cp(420,360,'C',1),earth(420,480),output(648,132)],
    [[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,4,0],[1,1,5,0]],
    'La branche LC série dérive le signal vers la masse près de sa résonance.',
    'H(p)=(1+p²LC)/(1+pRC+p²LC) dans le modèle idéal.',
    'Les pertes de la bobine rendent la réjection finie en pratique.'),
  montage('Redressement simple alternance','Diodes et alimentation',
    [input(84,144),['diode',240,144,0,'D'],r(408,252,'RL',1),earth(408,396),output(612,144)],
    [[0,0,1,0],[1,1,2,0],[2,1,3,0],[1,1,4,0]],
    'La diode sélectionne les alternances compatibles avec sa polarité.',
    'Dans le modèle de diode idéale, uₛ = max(0,uₑ).',
    'Avec une diode réelle, la tension directe réduit la sortie en conduction.'),
  montage('Pont de Graetz à quatre diodes','Diodes et alimentation',
    [input(96,156,'AC A'),input(96,348,'AC B'),['diode',276,108,0,'D₁'],['diode',276,228,0,'D₂'],['diode',276,312,2,'D₃'],['diode',276,432,2,'D₄'],r(540,264,'RL',1)],
    [[0,0,2,0],[1,0,3,0],[2,1,6,0],[3,1,6,0],[6,1,4,0],[6,1,5,0],[4,1,0,0],[5,1,1,0]],
    'Deux diodes conduisent pendant chaque alternance, en gardant le courant de charge dans le même sens.',
    'Pour des diodes idéales, u_charge = |u_AB|.',
    'Les deux entrées AC constituent les bornes d’une source flottante sur ce schéma. Les chutes directes s’additionnent sur les deux diodes actives.'),
  montage('Redresseur avec condensateur de lissage','Diodes et alimentation',
    [input(72,144),['diode',228,144,0,'D'],cp(372,252,'C',1),r(528,252,'RL',1),earth(432,396),output(696,144)],
    [[0,0,1,0],[1,1,2,0],[1,1,3,0],[2,1,4,0],[3,1,4,0],[1,1,5,0]],
    'Le condensateur se recharge lorsque la diode conduit, puis alimente la charge entre les crêtes.',
    'Pour une faible ondulation, ΔU ≈ I_charge Δt/C.',
    'Δt est l’intervalle entre deux recharges. Il dépend du type de redressement.'),
  montage('Écrêteur Zener en polarisation inverse','Diodes et alimentation',
    [input(72,144),r(228,144,'Rs'),['zener',408,264,3,'DZ'],r(564,264,'RL',1),earth(456,420),output(720,144)],
    [[0,0,1,0],[1,1,2,1],[1,1,3,0],[2,0,4,0],[3,1,4,0],[1,1,5,0]],
    'Rs limite le courant. La Zener dérive le courant excédentaire lorsque la tension du nœud atteint sa tension inverse.',
    'uₛ ≈ VZ lorsque la Zener conduit dans son domaine utile.',
    'Vérifie la polarité. En dessous du seuil de conduction, la sortie dépend du diviseur formé par Rs et la charge.'),
  montage('Émetteur suiveur NPN','Transistors',
    [input(84,216,'uB'),['npn',300,216,0,'Q'],ref(396,96,'VCC'),r(432,324,'RE',1),earth(432,444),output(648,264,'uE')],
    [[0,0,1,0],[2,0,1,1],[1,2,3,0],[3,1,4,0],[1,2,5,0]],
    'L’entrée attaque la base, la sortie est prise sur l’émetteur. Le collecteur est relié à l’alimentation.',
    'En conduction et dans le modèle simplifié, uE ≈ uB − VBE.',
    'VBE dépend du courant et de la température. L’approximation ne s’applique plus en coupure ou lorsque la marge de fonctionnement disparaît.'),
  montage('Émetteur commun NPN','Transistors',
    [input(72,216,'uB'),['npn',300,216,0,'Q'],r(384,108,'RC',1),ref(504,60,'VCC'),r(420,336,'RE',1),earth(420,468),output(624,180,'uC')],
    [[0,0,1,0],[1,1,2,1],[2,0,3,0],[1,2,4,0],[4,1,5,0],[1,1,6,0]],
    'Une hausse du courant de base augmente le courant de collecteur et abaisse sa tension.',
    'En petit signal autour du point de repos, le gain de tension est inverseur.',
    'Le schéma représente la topologie. La polarisation et le niveau continu de la source doivent fixer un point de repos adapté.'),
  montage('MOSFET en interrupteur côté masse','Transistors',
    [input(72,216,'uG'),['mos',312,216,0,'Q'],r(420,120,'Charge',1),ref(564,60,'VCC'),earth(384,384),output(624,204,'uD')],
    [[0,0,1,0],[1,1,2,1],[2,0,3,0],[1,2,4,0],[1,1,5,0]],
    'La grille commande une branche de charge connectée entre l’alimentation et le drain.',
    'Quand Q est suffisamment passant, uD devient faible ; en coupure uD remonte vers l’alimentation.',
    'Le seuil VGS(th) ne garantit pas une faible résistance à l’état passant. Le type de charge détermine les protections additionnelles.'),
  montage('Mesure quatre fils (Kelvin)','Mesures électriques',
    [['current',108,240,3,'I'],r(372,240,'Rx'),['voltmeter',372,96,0,'V']],
    [[0,1,1,0],[0,0,1,1],[2,0,1,0],[2,1,1,1]],
    'Deux fils imposent le courant. Deux fils de mesure prennent la tension au plus près de la résistance.',
    'Rx = V/I si le voltmètre prélève un courant négligeable.',
    'La mesure de tension évite d’inclure la chute dans les fils de puissance.'),
  montage('Mesure I–V d’une diode','Mesures électriques',
    [['dc',120,252,3,'Source variable'],r(270,132,'Rp'),['ammeter',408,132,0,'I'],['diode',552,252,1,'D'],['voltmeter',690,252,1,'U'],earth(396,408)],
    [[0,1,1,0],[1,1,2,0],[2,1,3,0],[3,1,5,0],[0,0,5,0],[4,0,3,0],[4,1,3,1]],
    'L’ampèremètre est en série et le voltmètre est branché aux deux bornes de la diode.',
    'Les couples mesurés (U, I) permettent de tracer la caractéristique.',
    'Rp protège l’élément en limitant le courant. L’ampèremètre et le voltmètre ont des impédances non idéales.'),
  montage('Charge et mesure au potentiomètre','Mesures électriques',
    [['cellSupply',108,180,3,'E'],['pot',312,180,2,'P'],['voltmeter',540,216,1,'V'],earth(324,396)],
    [[0,1,1,1],[0,0,3,0],[1,0,3,0],[1,2,2,0],[2,1,3,0]],
    'Le curseur fournit une fraction réglable de la tension appliquée aux extrémités de la piste.',
    'À vide, u_curseur = E R_bas/(R_bas + R_haut).',
    'Une charge de résistance finie réduit la tension à certains réglages et modifie la loi de variation.')
];

const join=(a,from,b,to,style,settings={})=>[a,from,b,to,false,null,false,{style,...settings}];
const experiments=[
  montage('Trois cellules RC en cascade','Régimes transitoires',[
    ['dc',84,204,3,'E',{value:'5 V'}],['resistor',180,96,0,'R₁',{value:'1 kΩ'}],
    ['resistor',348,96,0,'R₂',{value:'1 kΩ'}],['resistor',516,96,0,'R₃',{value:'1 kΩ'}],
    ['capacitor',264,204,1,'C₁',{value:'1 µF'}],['capacitor',432,204,1,'C₂',{value:'1 µF'}],
    ['capacitor',600,204,1,'C₃',{value:'1 µF'}],['open',696,96,0,'K'],
    ['resistor',780,204,1,'R₄',{value:'1 kΩ'}],['earth',432,360,0,''],
    ['junction',264,96,0,''],['junction',432,96,0,''],['junction',600,96,0,''],
    ['junction',264,312,0,''],['junction',432,312,0,''],['junction',600,312,0,'']],
    [[0,1,1,0],[1,1,10,0],[10,0,2,0],[10,0,4,0],[2,1,11,0],[11,0,3,0],[11,0,5,0],
     [3,1,12,0],[12,0,6,0],[12,0,7,0],[7,1,8,0],[8,1,15,0],[6,1,15,0],[15,0,14,0],
     [5,1,14,0],[14,0,9,0],[14,0,13,0],[4,1,13,0],[13,0,0,0]],
    'Suivre la charge de trois condensateurs couplés dans Simulation temporelle.',
    'C du₃/dt = (u₂ − u₃)/R₃ quand K est ouvert.',
    'Fermer K pendant la lecture ajoute R₄ comme charge. Les tensions des condensateurs restent continues.'),
  montage('Charge du voltmètre','Mesures électriques',[
    ['dc',144,192,3,'E',{value:'10 V'}],['resistor',276,96,0,'R₁',{value:'10 kΩ'}],
    ['resistor',408,192,1,'R₂',{value:'10 kΩ'}],['earth',276,312,0,''],
    ['voltmeter',564,192,1,'V',{realModel:{inputR:10000}}]],
    [[0,1,1,0],[1,1,2,0],[2,1,3,0],[0,0,3,0],[4,0,2,0],[4,1,3,0]],
    'Comparer un voltmètre idéal et une entrée de 10 kΩ sur un diviseur symétrique.',
    'Rₚ = R₂ Rᵥ/(R₂ + Rᵥ), U = E Rₚ/(R₁ + Rₚ).',
    'Ouvrir Modèles idéaux et réels. La tension mesurée passe de 5 V à 3,33 V. Vider la résistance d’entrée rétablit la limite idéale.'),
  {
    ...montage('Repère polaire · point mobile','Mécanique',
      [['mechanicalPoint',150,260,0,'O'],['mechanicalPoint',274,207,0,'M']],[],
      'La base polaire est construite au point M.','La direction orthoradiale est le quart de tour direct de la direction radiale.',
      'Déplace O ou M pour réorienter les deux vecteurs unitaires.'),
    guides:[{type:'polar',refs:[0,1]}]
  },
  {
    ...montage('Repère de Frenet · trajectoire courbe','Mécanique',
      [['mechanicalPoint',160,270,0,'A'],['mechanicalPoint',416,270,0,'B']],
      [join(0,0,1,0,'trajectory',{curve:-.32})],
      'La tangente et la normale sont calculées au point M de la trajectoire.',
      'La normale pointe vers le centre de courbure.','Glisse M sur la courbe. Tire la poignée de la trajectoire pour changer sa forme.'),
    guides:[{type:'frenet',refs:[0],t:.55,circle:true}]
  },
  {
    ...montage('Projections dans un repère incliné','Mécanique',
      [['mechanicalPoint',165,228,0,'O'],['mechanicalPoint',253,247,0,''],
        ['mechanicalPoint',345,279,0,'A'],['mechanicalEnd',454,190,0,'']],
      [join(2,0,3,0,'vector',{label:'v'})],
      'Un vecteur est décomposé selon deux axes orthogonaux.','Les deux composantes s’additionnent pour reconstituer v.',
      'Déplace le point de direction près du repère, ou l’extrémité du vecteur.'),
    guides:[{type:'cartesian',refs:[0,1]},{type:'projection',refs:[0,0,1]}]
  },
  {
    ...montage('Somme de vecteurs · règle du triangle','Mécanique',
      [['mechanicalPoint',163,256,0,'A'],['mechanicalEnd',286,235,0,''],
        ['mechanicalPoint',173,338,0,'B'],['mechanicalEnd',224,280,0,'']],
      [join(0,0,1,0,'vector',{label:'u'}),join(2,0,3,0,'vector',{label:'v'})],
      'Le second vecteur est reporté à l’extrémité du premier.','La résultante joint l’origine du premier vecteur au point d’arrivée.',
      'Sélectionne la construction pour passer de la somme à la différence.'),
    guides:[{type:'sum',refs:[0,1]}]
  },
  {
    ...montage('Cotation angulaire · trois points','Mécanique',
      [['mechanicalPoint',180,255,0,'O'],['mechanicalPoint',330,255,0,'A'],['mechanicalPoint',278,153,0,'B']],[],
      'La cotation est attachée au sommet et aux deux côtés.','La mesure se met à jour quand les points se déplacent.',
      'Le menu de construction permet de choisir un angle intérieur, un angle orienté ou de saisir une annotation.'),
    guides:[{type:'angle',refs:[0,1,2]}]
  },
  {
    ...montage('Repère cylindrique · perspective et dessus','Mécanique',
      [['mechanicalPoint',180,278,0,'O'],['mechanicalPoint',270,340,0,'H']],[],
      'H est la projection horizontale de M.', 'La base au point M associe les directions radiale, orthoradiale et verticale.',
      'Déplace H pour modifier le rayon et l’azimut. Double-clique sur la construction pour modifier z.'),
    guides:[{type:'cylindrical',refs:[0,1],height:80,topView:true}]
  },
  {
    ...montage('Repère sphérique · colatitude et azimut','Mécanique',
      [['mechanicalPoint',177,290,0,'O'],['mechanicalPoint',265,348,0,'H']],[],
      'Le rayon OM fixe la direction de la base radiale.', 'L’azimut est mesuré dans le plan horizontal. La colatitude est mesurée depuis +z.',
      'La convention φ peut être changée pour afficher une élévation.'),
    guides:[{type:'spherical',refs:[0,1],height:107,topView:true}]
  },
  montage('Atwood · fil tangent éditable','Mécanique',
    [['pulley',300,132,0,'O'],['block',278,312,0,'m_{1}'],['block',322,260,0,'m_{2}']],
    [join(1,3,2,3,'rope',{pulley:0,clockwise:true})],
    'Schéma qualitatif pour isoler chaque masse.','Deux segments tangents et un arc suivent la poulie.',
    'Déplace la poulie ou une masse pour adapter la géométrie.'),
  montage('Bloc sur pente · poids et normale','Mécanique',
    [['incline',300,280,0,'α',{scale:2}],['block',300,230,0,'m'],['mechanicalEnd',300-17*41/Math.hypot(41,60),336,0,''],
      ['mechanicalEnd',300-72*41/Math.hypot(41,60),279-72*60/Math.hypot(41,60),0,'']],
    [[0,1,1,4,true],join(1,2,2,0,'force',{label:'P',follow:'fixed'}),join(1,2,3,0,'force',{label:'N',follow:'local'})],
    'Bilan de forces illustratif sur un support incliné.','Le poids reste vertical et la normale suit la pente.',
    'Tourne le support pour vérifier que les deux directions restent distinctes.'),
  montage('Ressort et amortisseur en parallèle','Mécanique',
    [['fulcrum',170,220,0,'Bâti'],['block',440,220,0,'m']],
    [join(0,2,1,5,'spring',{label:'k',coils:8}),join(0,3,1,7,'damper',{label:'c'})],
    'Deux connexions extensibles illustrent un oscillateur amorti.','Les valeurs de k et c restent des annotations.',
    'Déplace le bloc pour étirer les deux symboles.'),
  montage('Pendule simple · angle réglable','Mécanique',
    [['pendulum',280,220,0,'ℓ',{pendulumAngle:32,scale:2}],['mechanicalEnd',280+2*Math.hypot(20,44)*Math.sin(32*Math.PI/180),345,0,'']],
    [join(0,2,1,0,'force',{follow:'fixed',label:'P'})],
    'La masse se déplace sur un cercle centré au point de suspension.','La longueur du pendule reste constante.',
    'Sélectionne le pendule et modifie son angle.'),

  montage('Oscillateur mécanique vertical','Mécanique',
    [['mechanicalGround',300,112,2,''],['block',300,290,0,'m'],['mechanicalEnd',300,354,0,'']],
    [join(0,1,1,3,'spring',{label:'k'}),join(1,2,2,0,'force',{label:'P',follow:'fixed'})],
    'Ressort vertical et poids de la masse.','La force du ressort s’exerce le long du ressort.',
    'Déplace la masse pour étirer le ressort. Le poids garde sa direction verticale.'),
  montage('Oscillateur mécanique forcé et amorti','Mécanique',
    [['mechanicalGround',154,220,1,'',{scale:2}],['block',369,220,0,'m',{scale:1.55}],['mechanicalEnd',460,220,0,'']],
    [join(0,0,1,5,'spring',{label:'k'}),join(0,2,1,7,'damper',{label:'c'}),join(1,10,2,0,'force',{label:'F(t)',follow:'fixed'})],
    'Le ressort et l’amortisseur sont raccordés entre la masse et le bâti.', 'La force extérieure F(t) est appliquée à droite de la masse.',
    'Glisse le bloc pour vérifier que les deux liaisons suivent.'),
  montage('Machine d’Atwood','Mécanique',
    [['mechanicalGround',300,103,2,''],['pulley',300,139,0,''],['block',278,299,0,'m_{1}'],['block',322,252,0,'m_{2}']],
    [[0,1,1,2,true],join(2,3,3,3,'rope',{pulley:1,clockwise:true})],
    'Les deux masses sont reliées par un seul fil passant sur la poulie.', 'Le fil est tangent au bord de la poulie.',
    'Les masses, la poulie et le fil restent éditables séparément.'),
  montage('Plan incliné avec traction','Mécanique',
    [['incline',300,290,0,'α',{scale:2.4}],['block',300,247,0,'m'],
     ['mechanicalEnd',300-17*41/Math.hypot(41,60),356,0,''],
     ['mechanicalEnd',300+54*60/Math.hypot(41,60)-17*41/Math.hypot(41,60),288.8-54*41/Math.hypot(41,60)-17*60/Math.hypot(41,60),0,'']],
    [[0,1,1,4,true],join(1,2,2,0,'force',{label:'P',follow:'fixed'}),join(1,2,3,0,'force',{label:'T',follow:'local'})],
    'Le solide repose sur la pente. La traction est orientée le long de la pente.',
    'Le poids est vertical. La traction suit l’orientation du solide.',
    'Tourne le support pour comparer les deux comportements.'),
  montage('Pendule simple et repère de mesure','Mécanique',
    [['mechanicalGround',280,151,2,''],['pendulum',280,223,0,'ℓ',{pendulumAngle:30,scale:2}],
     ['mechanicalEnd',280+Math.hypot(20,44),335,0,''],['axes',174,276,0,'']],
    [[0,1,1,0,true],join(1,2,2,0,'force',{label:'P',follow:'fixed'})],
    'Le pendule est accroché au support. Le poids part du centre de la masse.',
    'Modifier l’angle déplace la masse le long d’un arc de cercle.',
    'Double-clique sur le pendule pour modifier sa position.'),
  montage('Pour un levier en équilibre','Mécanique',
    [['lever',300,223,0,''],['mechanicalGround',300,241,0,''],
     ['mechanicalEnd',264,157,0,''],['mechanicalEnd',336,275,0,'']],
    [join(0,0,2,0,'force',{label:'F_{1}',follow:'fixed'}),join(0,1,3,0,'force',{label:'F_{2}',follow:'fixed'})],
    'Deux forces sont appliquées aux extrémités d’un levier.', 'Les bras de levier sont mesurés à partir de l’appui.',
    'Déplace les extrémités des flèches pour modifier le bilan illustré.'),
  montage('Doublet de lentilles sur banc','Optique',
    [['rayObject',96,216,0,'AB'],['converge',264,216,0,'L₁'],['converge',420,216,0,'L₂'],['screen',636,216,0,'Écran']],
    [[0,0,1,0],[1,1,2,0],[2,1,3,0]],
    'La première image joue le rôle d’objet pour la seconde lentille.',
    'Applique la relation de conjugaison à chaque lentille avec des distances algébriques.',
    'La ligne représente l’axe du banc. Pour un tracé de rayons, ajoute les foyers et construis les rayons principaux.'),
  montage('Lentille convergente : trois rayons principaux','Optique',
    [['rayObject',96,228,0,'AB',{labelSide:'bas'}],['converge',336,228,0,'L',{optics:{focal:120},labelSide:'bas'}],['rayObject',576,228,2,'A′B′',{labelSide:'bas'}],
      ['opticalAxisPoint',48,228,0,''],['opticalAxisPoint',636,228,0,''],
      ['opticalRayPoint',96,204,0,''],['opticalRayPoint',336,204,0,''],['opticalRayPoint',336,228,0,''],
      ['opticalRayPoint',336,252,0,''],['opticalRayPoint',576,252,0,'']],
    [[3,0,4,0],[5,0,6,0],[6,0,9,0],[5,0,7,0],[7,0,9,0],[5,0,8,0],[8,0,9,0]],
    'Construis l’image en suivant un rayon parallèle à l’axe, un rayon passant par le centre optique et un rayon passant par le foyer objet.',
    'Pour un objet à deux distances focales de la lentille, l’image est à deux distances focales de l’autre côté et le grandissement vaut −1.',
    'Le dessin est un exemple de construction. Les rayons sont modifiables en déplaçant leurs extrémités.'),
  montage('Lunette afocale','Optique',
    [['rayObject',96,204,0,'Objet distant'],['converge',276,204,0,'Objectif'],['converge',480,204,0,'Oculaire']],
    [[0,0,1,0],[1,1,2,0]],
    'Le foyer image de l’objectif coïncide avec le foyer objet de l’oculaire. Un faisceau incident parallèle ressort parallèle.',
    'Pour une lunette de Kepler idéale, G = −f_objectif/f_oculaire.',
    'Le signe négatif correspond à l’image renversée. Les distances du schéma sont réglables et ne représentent pas une valeur mesurée.'),
  montage('Montage de Young à deux fentes','Optique',
    [['laser',96,216,0,''],['doubleSlit',264,216,0,'a'],['fringeScreen',564,216,0,'Écran']],
    [[0,0,1,0],[1,1,2,0]],
    'Les deux fentes éclairées par la même source contribuent aux interférences sur l’écran.',
    'Pour petits angles et écran lointain, interfrange i≈λD/a.',
    'a est l’écartement des fentes et D la distance fentes–écran. La diffraction d’une fente détermine l’enveloppe.'),
  montage('Interféromètre de Michelson','Optique',
    [['laser',84,252,0,''],['beam',312,252,0,'Séparatrice'],['mirror',552,252,0,'M₁'],['mirror',312,84,1,'M₂'],['fringeScreen',312,456,3,'Observation']],
    [[0,0,1,0],[1,1,2,0],[1,2,3,1],[1,3,4,0]],
    'La séparatrice crée deux bras, qui reviennent après réflexion sur les miroirs et interfèrent à la sortie.',
    'Un déplacement axial d’un miroir de δℓ modifie le chemin aller-retour du bras de 2δℓ.',
    'Le dessin est topologique. Un seul trait représente les chemins aller et retour superposés dans chaque bras.'),
  montage('Polariseurs et loi de Malus','Optique',
    [['laser',96,204,0,''],['polarizer',264,204,0,'P'],['polarizer',408,204,0,'Analyseur'],['detectorLight',612,204,0,'Détection']],
    [[0,0,1,0],[1,1,2,0],[2,1,3,0]],
    'Le premier polariseur prépare la polarisation. L’analyseur transmet la composante projetée sur son axe.',
    'I = I₀ cos² θ pour une lumière incidente polarisée et un analyseur idéal.',
    'I₀ désigne ici l’intensité avant l’analyseur, donc après le premier polariseur.'),
  montage('Réseau et mesure de longueur d’onde','Optique',
    [['laser',96,216,0,''],['grating',276,216,0,'Pas d'],['fringeScreen',564,216,0,'Écran']],
    [[0,0,1,0],[1,1,2,0]],
    'Un réseau sépare les directions des ordres diffractés.',
    'À incidence normale dans l’air, d sin θ_m = mλ.',
    'Le pas d est l’inverse du nombre de traits par unité de longueur. La direction de chaque ordre doit être mesurée.'),
  montage('Venturi avec deux prises de pression','Fluides',
    [['tank',132,120,0,'Réservoir'],['pressureTap',288,228,0,'p₁'],['venturi',432,228,0,'Col'],['pressureTap',576,228,0,'p₂'],['utube',432,120,0,'Δp']],
    [[0,0,1,0],[1,1,2,0],[2,1,3,0],[1,2,4,0],[3,2,4,1]],
    'Une différence de pression accompagne la variation de vitesse entre sections.',
    'Dans le modèle stationnaire incompressible idéal, Av est constant et p + ρv²/2 + ρgz se conserve le long d’une ligne de courant.',
    'Pour un débitmètre, place réellement les prises dans deux sections d’aires distinctes. Les pertes de charge modifient la relation.'),
  montage('Pitot statique et pression totale','Fluides',
    [['pipe',168,264,0,'Écoulement'],['pitot',360,264,0,'Pitot'],['manometer',552,132,0,'Mesure']],
    [[0,1,1,0],[1,1,2,0]],
    'À l’orifice d’arrêt, la vitesse locale devient nulle et la pression correspond à la pression totale dans le modèle idéal.',
    'p_totale − p_statique ≈ ρv²/2 à même altitude, pour un écoulement incompressible sans pertes.',
    'Le montage montre la mesure de pression totale ; une prise statique indépendante est nécessaire pour la différence.'),
  montage('Refroidissement de Newton','Thermique',
    [['thermoReservoir',156,216,0,'Text'],['thermalres',336,216,0,'Rth'],['heatcapacity',504,216,0,'Cth'],['thermocouple',648,288,0,'T(t)']],
    [[0,0,1,0],[1,1,2,0],[2,1,3,0]],
    'Un objet isotherme échange de la chaleur avec un environnement maintenu à température constante.',
    'T(t)−Text = [T(0)−Text] exp(−t/(Rth Cth)) si Rth et Cth sont constants.',
    'Ce modèle à capacité concentrée suppose des gradients internes négligeables.'),
  montage('Paroi plane et deux résistances thermiques','Thermique',
    [['thermoReservoir',120,216,0,'T₁'],['thermalres',276,216,0,'R₁'],['wall',432,216,0,'Paroi'],['thermalres',564,216,0,'R₂'],['thermoReservoir',720,216,2,'T₂']],
    [[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,4,0]],
    'En régime stationnaire unidimensionnel, le même flux traverse successivement les couches.',
    'Φ = (T₁−T₂)/ΣRth ; pour une couche plane de section S, Rth=e/(λS).',
    'Les températures intermédiaires se déduisent de chaque chute ΦRth.'),
  montage('Temps de vol ultrasonore en aller-retour','Ondes et acoustique',
    [['ultrasource',144,192,0,'Émetteur'],['drum',456,192,0,'Obstacle'],['ultrareceiver',144,324,2,'Récepteur'],['scopeSignal',612,312,0,'Lecture']],
    [[0,1,1,0],[1,0,2,0],[2,1,3,0]],
    'On repère le retard de l’écho après un court signal émis.',
    'Pour un aller-retour rectiligne, d ≈ cΔt/2.',
    'La vitesse c dépend du milieu et de sa température. Si l’émetteur et le récepteur sont séparés, corrige la géométrie des trajets.'),
  montage('Deux modes d’une corde vibrante','Ondes et acoustique',
    [['stringDriver',120,180,0,'Excitation'],['rope',276,180,0,'Corde'],['pulley',480,180,3,'Poulie'],['block',480,336,1,'m'],['standing',276,288,0,'Mode']],
    [[0,1,1,0],[1,1,2,0],[2,1,3,0]],
    'Une corde tendue présente des modes propres. Leur forme dépend des conditions aux extrémités.',
    'Pour une longueur L fixée aux deux extrémités, f_n=n v/(2L), avec v=√(T/μ).',
    'Le dessin comporte une excitation d’une extrémité. Les conditions aux limites exactes déterminent les fréquences observées.'),
  montage('Mesure de champ avec bobines de Helmholtz','Électromagnétisme',
    [['dc',120,192,0,'Source'],['helmholtz',324,192,0,'Bobines'],['hall',504,108,0,'Sonde Hall'],['daq',660,108,0,'Mesure']],
    [[0,1,1,0],[0,0,1,1],[1,2,2,0],[2,1,3,0]],
    'Deux bobines coaxiales identiques créent un champ presque uniforme autour du centre si leur séparation égale leur rayon.',
    'Au centre, B = (4/5)^(3/2) μ₀NI/R pour deux bobines idéales à N spires chacune.',
    'Les courants doivent engendrer des champs de même sens. Mesure la composante axiale avec la sonde.'),
  montage('Condensateur plan et champ uniforme','Électromagnétisme',
    [['dc',120,240,3,'U'],['parallelplates',360,204,0,'Plaques'],['probe',360,96,0,'Point M']],
    [[0,0,1,0],[0,1,1,1]],
    'Les deux armatures créent approximativement un champ uniforme loin des bords.',
    'Dans l’air et à l’approximation de plaques larges, E≈U/d et C≈ε₀S/d.',
    'La direction du champ va de la plaque au potentiel le plus élevé vers celle au potentiel le plus bas.')
];

const laboratory=[
  montage('Dean–Stark · entraînement de l’eau à reflux','TP PC et PC* · Synthèse et séparation',
    [['chemTallStand',90,283,0,''],['chemBenchClamp',171,179,0,''],['chemMantle',246,384,0,'Chauffe-ballon'],
      ['chemFilledRound',246,324,0,'Ballon de réaction'],['chemDean',246,252,0,'Récepteur gradué'],['chemCondenser',246,180,0,'Liebig'],
      ['chemColdFeed',470,220,0,'Eau froide'],['chemColdDrain',470,148,0,'Sortie d’eau']],
    [[3,0,4,1,true],[4,0,5,1,true],[6,0,5,3],[5,2,7,0]],
    'Les vapeurs montent du ballon au Liebig. Le condensat se sépare dans le récepteur Dean–Stark.',
    'Dans la version représentée, l’eau plus dense s’accumule sous la phase organique. Le solvant organique retourne au ballon par le trop-plein.',
    'Le dessin correspond à la variante pour solvant moins dense que l’eau. Source du principe : Chemistry Teaching Labs, University of York.'),
  montage('Hydrodistillation · collecte d’un distillat','TP PC et PC* · Synthèse et séparation',
    [['chemTallStand',110,310,0,''],['chemMantle',246,382,0,'Chauffe-ballon'],['chemFilledRound',246,322,0,'Eau et matière végétale'],
      ['chemSlopedHead',246,250,0,'Tête de distillation'],['chemInsetThermometer',246,230,0,'Thermomètre'],
      ['chemSlopedCondenser',354,281,0,'Liebig'],['chemReceivingBend',474,323,0,'Allonge ouverte'],
      ['chemSampleFlask',474,415,0,'Distillat'],['chemDrops',474,374,0,''],
      ['chemColdFeed',663,431,0,'Eau froide'],['chemColdDrain',605,205,0,'Sortie d’eau']],
    [[2,0,3,1,true],[3,2,5,0,true],[5,1,6,0,true],[9,0,5,3],[5,2,10,0]],
    'L’eau bouillante entraîne des composés volatils. Le Liebig condense les vapeurs dans le récepteur.',
    'Pour deux liquides peu miscibles, leurs pressions de vapeur s’additionnent dans l’approximation d’un mélange gazeux idéal.',
    'Une décantation ou une extraction liquide-liquide peut suivre la collecte du distillat.'),
  montage('Reflux puis CCM · suivi d’une transformation','TP PC et PC* · Synthèse et séparation',
    [['chemMantle',199,314,0,'Chauffe-ballon'],['chemFilledRound',199,254,0,'Milieu réactionnel'],['chemReflux',199,182,0,'Allihn'],
      ['chemStepArrow',340,265,0,''],['chemTlcDevelopment',475,265,0,'CCM : témoin et prélèvement']],
    [[1,0,2,1,true]],'Suivre une transformation par prélèvements et comparaison à un témoin.',
    'Pour une plaque donnée, R𝒻 = distance de la tache / distance du front.',
    'Le réfrigérant est représenté schématiquement. Les prélèvements et les dépôts sont des opérations successives.'),
  montage('Lavages successifs et séchage de la phase organique','TP PC et PC* · Synthèse et séparation',
    [['chemFunnelRing',140,204,0,''],['chemSepPhases',219,205,0,'Lavage'],['chemCollectBeaker',219,287,0,'Phase organique'],
      ['chemStepArrow',326,252,0,''],['chemSampleFlask',431,252,0,'Séchage'],['chemGravityFunnel',566,232,0,'Filtration'],
      ['chemSampleFlask',566,345,0,'Filtrat']],
    [],'L’ampoule sépare les phases. Le séchage élimine des traces d’eau dissoute dans la phase organique.',
    'La densité des phases dépend des solvants. Les positions des phases doivent être identifiées pour le système choisi.',
    'Le montage représente une succession d’opérations.'),
  montage('Contrôle de pureté par point de fusion','TP PC et PC* · Analyse',
    [['chemCrystallizingFlask',140,232,0,'Cristaux'],['chemStepArrow',237,232,0,''],['chemMp',364,232,0,'Point de fusion']],
    [],'Comparer l’intervalle de fusion mesuré à une référence.',
    'Une impureté peut abaisser et élargir l’intervalle de fusion.',
    'Le point de fusion complète l’identification, notamment avec CCM ou spectroscopie.'),
  montage('Titrage conductimétrique · burette et sonde','TP PC et PC* · Dosages',
    [['chemBenchStand',106,287,0,''],['chemBenchClamp',180,147,0,''],['chemLongBurette',260,150,0,'Titrant'],
      ['chemDrops',260,242,0,''],['chemSampleBeaker',260,285,0,'Solution titrée'],['chemFlatStirrer',260,332,0,'Agitation'],
      ['chemDippedCond',280,265,0,''],['chemCondMeter',487,227,2,'Conductimètre']],
    [[6,0,7,0]],'Enregistrer la conductivité en fonction du volume ajouté.',
    'L’équivalence se repère à partir de la rupture de pente. La dilution peut nécessiter une correction.',
    'Le capteur est distinct de la burette, qui délivre le titrant.'),
  montage('Iodométrie · titrage indirect','TP PC et PC* · Dosages',
    [['chemBenchStand',105,286,0,''],['chemBenchClamp',181,142,0,''],['chemLongBurette',260,153,0,'Thiosulfate'],
      ['chemDrops',260,245,0,''],['chemSampleFlask',260,288,0,'Diiode à doser'],['chemFlatStirrer',260,332,0,'Agitation']],
    [],'Relier la quantité de diiode titrée à la quantité de l’espèce recherchée.',
    'I₂ + 2 S₂O₃²⁻ → 2 I⁻ + S₄O₆²⁻.',
    'Le bilan dépend du protocole et de la réaction préalable qui produit ou consomme le diiode.'),
  montage('Suivi cinétique par spectrophotométrie','TP PC et PC* · Analyse',
    [['chemSampleBeaker',125,235,0,'Milieu réactionnel'],['chemStepArrow',219,235,0,''],['chemAnalyteCuvette',312,235,0,'Cuve'],
      ['chemStepArrow',407,235,0,''],['chemUvVis',535,235,0,'Absorbance A(t)'],['chemTimer',535,329,0,'Temps']],
    [],'Suivre l’absorbance à une longueur d’onde fixée pendant la réaction.',
    'A(t) = Σ εᵢℓcᵢ(t) dans le domaine de Beer–Lambert.',
    'La longueur d’onde est choisie en fonction des espèces qui absorbent.'),
  montage('Électrolyse · cellule et alimentation','TP PC et PC* · Électrochimie',
    [['chemPower',144,192,0,'Générateur'],['chemElectroCell',408,220,0,'Électrolyte']],
    [[0,0,1,0],[0,1,1,2]],'L’alimentation impose le sens du courant entre deux électrodes.',
    'À rendement faradique unitaire, la quantité d’électrons échangés vaut Q/F.',
    'L’électrode de gauche et celle de droite sont à identifier à partir de la polarité. La borne centrale de ce symbole reste libre.'),
  montage('Mesure de rotation optique · polarimétrie','TP PC et PC* · Analyse',
    [['chemAnalyteCuvette',132,224,0,'Échantillon'],['chemStepArrow',242,224,0,''],['chemPolarim',379,224,0,'Polarimètre']],
    [],'Mesurer la rotation du plan de polarisation d’une solution.',
    'Pour une espèce et des conditions données, la rotation est proportionnelle à la concentration et à la longueur de cuve.',
    'Le signe de la rotation et la configuration R/S sont deux informations distinctes.'),
  montage('Identification par spectroscopie infrarouge ATR','TP PC et PC* · Analyse',
    [['chemSampleFlask',137,224,0,'Échantillon'],['chemStepArrow',246,224,0,''],['chemATR',352,224,0,'ATR'],
      ['chemStepArrow',468,224,0,''],['chemFTIR',589,224,0,'FTIR']],
    [],'Établir un spectre et identifier des bandes caractéristiques.',
    'Les nombres d’onde des bandes aident à attribuer des groupes fonctionnels.',
    'Les flèches représentent le chemin de préparation et d’analyse de l’échantillon.'),
  montage('Dosage acide-base en retour','TP PC et PC* · Dosages',
    [['chemSampleFlask',128,253,0,'Échantillon'],['chemVolPipette',236,207,0,'Réactif en excès'],
      ['chemStepArrow',334,251,0,''],['chemLongBurette',470,156,0,'Titrant'],['chemDrops',470,245,0,''],
      ['chemSampleFlask',470,290,0,'Excès restant'],['chemFlatStirrer',470,336,0,'Agitation']],
    [],'Ajouter une quantité connue d’un réactif en excès, puis doser la quantité résiduelle.',
    'La quantité consommée est la différence entre les quantités introduite et résiduelle.',
    'Le calcul tient compte des coefficients stœchiométriques des deux réactions.'),

  montage('Ballon bicol et deux embouts','Assemblages de verrerie',
    [['chemBenchStand',112,269,0,''],['chemBenchClamp',180,202,0,''],['chemTwoNeck',254,238,0,'Ballon bicol'],
      ['chemStopper',254,184,0,'Bouchon rodé'],['chemProbeAdapter',305,214,1,'Adaptateur de sonde']],
    [[2,0,3,0,true],[2,1,4,0,true]],
    'Les deux cols reçoivent chacun un raccord. Le bouchon se place sur le col vertical et l’adaptateur sur le col latéral.',
    'Après pose, les raccords se déplacent et pivotent avec le ballon.',
    'La commande Détacher permet de remplacer un seul embout. Les tailles réelles de rodage ne sont pas modélisées.'),
  montage('Ballon tricol, réfrigérant et deux prises','Assemblages de verrerie',
    [['chemBenchStand',150,318,0,''],['chemBenchClamp',218,242,0,''],['chemThreeNeck',292,280,0,'Ballon tricol'],
      ['chemCondenser',292,208,0,'Réfrigérant'],['chemProbeAdapter',343,256,1,'Adaptateur'],['chemSeptumJoint',238,256,3,'Septum'],
      ['chemFlatStirrer',292,324,0,'Agitation'],['chemColdFeed',508,228,0,'Entrée d’eau'],['chemColdDrain',508,146,0,'Sortie d’eau']],
    [[2,0,3,1,true],[2,1,4,0,true],[2,2,5,0,true],[7,0,3,3],[3,2,8,0]],
    'Le col central reçoit le réfrigérant. Les cols latéraux reçoivent un adaptateur de sonde et un septum.',
    'L’eau entre par le raccord inférieur et ressort par le raccord supérieur du réfrigérant.',
    'Les trois rodages et le circuit d’eau se modifient séparément.'),
  montage('Reflux avec ampoule d’addition','Assemblages de verrerie',
    [['chemShortStand',397,307,0,''],['chemBenchClamp',326,267,2,''],['chemTwoNeck',254,273,0,'Ballon bicol'],
      ['chemRefluxLeft',254,201,0,'Réfrigérant'],['chemUpElbow',326,249,0,''],['chemAddition',326,177,0,'Ampoule d’addition'],
      ['chemMantle',254,333,0,'Chauffe-ballon'],['chemColdFeedLeft',98,237,0,'Entrée d’eau'],['chemColdDrainLeft',98,160,0,'Sortie d’eau']],
    [[2,0,3,1,true],[2,1,4,0,true],[4,1,5,1,true],[7,0,3,3],[3,2,8,0]],
    'Le col principal reçoit le réfrigérant. Le coude place l’ampoule d’addition à la verticale sur le second col.',
    'Le robinet de l’ampoule contrôle l’addition et le réfrigérant condense les vapeurs du ballon.',
    'Le sommet du réfrigérant reste ouvert dans ce montage à pression atmosphérique.'),
  montage('Rodage, allonge et bouchon démontables','Assemblages de verrerie',
    [['chemRound',260,282,0,'Ballon'],['chemJointNeck',260,210,0,'Allonge'],['chemStopper',260,156,0,'Bouchon']],
    [[0,0,1,1,true],[1,0,2,0,true]],
    'Une allonge prolonge le col du ballon et reçoit un bouchon amovible.',
    'Glisser une des pièces emboîtées déplace l’ensemble des deux raccords.',
    'Ce modèle montre les raccords de verrerie à froid. Il ne représente pas un montage chauffé.'),
  montage('Filtration gravitaire','Techniques de laboratoire',
    [['chemBenchStand',108,269,0,''],['chemFunnelRing',190,170,0,'Anneau'],['chemGravityFunnel',264,173,0,'Entonnoir et filtre'],
      ['chemDrops',264,234,0,''],['chemSampleFlask',264,278,0,'Filtrat']],
    [],'Le papier retient les particules et le liquide rejoint l’Erlenmeyer sous l’effet de la pesanteur.',
    'L’entonnoir repose dans un anneau fixé à la potence. Le liquide traverse le papier et s’écoule dans le récipient.',
    'Les gouttes indiquent un écoulement à l’air libre.'),
  montage('Préparation d’une dilution en fiole jaugée','Techniques de laboratoire',
    [['chemReagent',110,244,0,'Solution mère'],['chemStepArrow',184,244,0,''],['chemVolPipette',252,242,0,'Volume prélevé'],
      ['chemStepArrow',333,244,0,''],['chemMeasureFlask',424,244,0,'Fiole jaugée'],['chemWash',522,239,0,'Solvant']],
    [],'Une pipette jaugée prélève le volume de solution mère. La fiole jaugée fixe le volume de solution fille.',
    'Pour le même soluté, CₘVₘ = C𝒻V𝒻.',
    'La pissette sert à l’ajustement au trait. Les flèches indiquent l’ordre des opérations.'),
  montage('Calorimétrie avec sonde','Mesures de laboratoire',
    [['chemCalorimeter',270,250,0,'Enceinte isolée'],['chemProbeTemp',276,241,0,'Sonde thermique'],['chemThermMeter',474,190,2,'Température']],
    [[1,0,2,0]],'Une sonde thermique traverse le couvercle et plonge dans le liquide.',
    'Pour une capacité thermique C et un écart de température ΔT, Q = CΔT dans le modèle à capacité constante.',
    'La capacité du récipient et les pertes thermiques peuvent intervenir dans le bilan.'),
  montage('Spectrophotométrie UV-visible par comparaison','Analyse instrumentale',
    [['chemBlankCuvette',140,224,0,'Cuve du blanc'],['chemAnalyteCuvette',264,224,0,'Cuve d’échantillon'],
      ['chemStepArrow',359,224,0,''],['chemUvVis',474,224,0,'Spectrophotomètre UV-visible']],
    [],'Le blanc établit la référence. L’échantillon fournit l’absorbance à la longueur d’onde choisie.',
    'A = log₁₀(I₀/I). Dans le domaine de Beer–Lambert, A = εℓc.',
    'Les deux cuves passent successivement dans le même compartiment optique.'),
  montage('Séparation centrifuge et prélèvement','Techniques de laboratoire',
    [['chemCentrifugeTube',118,217,0,'Suspension'],['chemStepArrow',191,217,0,''],['chemCentrifuge',273,217,0,'Centrifugeuse'],
      ['chemStepArrow',362,217,0,''],['chemSeparatedTube',446,217,0,'Culot et surnageant'],['chemMicropipette',452,168,0,'Micropipette'],
      ['chemStepArrow',530,217,0,''],['chemMicrotube',612,217,0,'Fraction prélevée']],
    [],'La centrifugation sépare un culot du surnageant. La micropipette sert à transférer une fraction du surnageant.',
    'L’accélération relative dépend du rayon du rotor et du carré de la vitesse angulaire.',
    'Les tubes opposés doivent être équilibrés selon les instructions de la centrifugeuse.'),
  montage('Extraction avec montage sous vide et garde','Techniques de laboratoire',
    [['chemBenchStand',95,259,0,''],['chemBenchClamp',166,190,0,''],['chemBuchner',240,144,0,'Büchner + papier filtre'],
      ['chemHeavyKitasato',240,228,0,'Fiole à vide'],['chemVacGuard',423,228,0,'Flacon de garde'],['chemVacPump',605,228,0,'Pompe à vide']],
    [[2,1,3,0,true],[3,1,4,0],[4,1,5,0]],
    'Le flacon de garde est placé entre la fiole à vide et la pompe pour protéger le circuit d’aspiration.',
    'La différence de pression accélère la filtration. Le solide reste sur le papier et le filtrat rejoint la fiole.',
    'Le tuyau de vide part de la tubulure latérale. Le Büchner est emboîté sur le col supérieur.'),
  montage('Chromatographie sur couche mince (CCM)','Techniques de laboratoire',
    [['chemTlcDevelopment',252,227,0,'Cuve fermée : phase de développement']],
    [],'L’éluant monte par capillarité sur la plaque. La ligne de dépôt reste au-dessus du niveau de l’éluant.',
    'R𝒻 est le rapport entre la distance parcourue par la tache et celle parcourue par le front, depuis la ligne de dépôt.',
    'Le trait du bas marque la ligne de dépôt. Celui du haut indique le front de l’éluant à l’instant représenté.'),
  montage('Recristallisation : refroidissement et filtration','Techniques de laboratoire',
    [['chemIceBath',164,248,0,'Bain de glace'],['chemCrystallizingFlask',164,233,0,'Cristaux'],['chemStepArrow',291,223,0,''],
      ['chemBenchStand',373,259,0,''],['chemBenchClamp',441,190,0,''],['chemBuchner',515,144,0,'Büchner'],
      ['chemHeavyKitasato',515,228,0,'Fiole à vide'],['chemVacPump',684,223,0,'Pompe à vide']],
    [[5,1,6,0,true],[6,1,7,0]],
    'Après dissolution à chaud puis refroidissement progressif, les cristaux se forment. Le bain de glace représente la fin du refroidissement.',
    'La solubilité du produit diminue dans le solvant choisi lorsque la température baisse.',
    'La filtration sous vide sépare les cristaux des eaux mères. La flèche indique la succession des étapes.')

];
const existingNotes={
  'Diviseur de tension':['Mesure la fraction de tension aux bornes de R₂.','uₛ/E=R₂/(R₁+R₂) à vide.','Une charge en parallèle change la résistance équivalente de la branche basse.'],
  'Circuit RLC série':['Étudie l’intensité et le déphasage dans une boucle RLC.','ω₀=1/√(LC).','Les pertes déterminent la hauteur du pic de courant en régime sinusoïdal.'],
  'Masse–ressort–amortisseur':['Modélise une masse reliée au support par un ressort et un amortisseur.','mẍ+αẋ+kx=0 en régime libre.','Identifie la position d’équilibre avant d’écrire l’équation.'],
  'Banc avec lentille':['Observe une image sur l’écran après traversée de la lentille.','La mise au point se produit dans le plan de l’image réelle.','Déplace l’écran pour chercher la netteté. Les lignes montrent l’axe, pas les rayons principaux.'],
  'Boucle hydraulique':['Repère le réservoir, la pompe, la vanne et le manomètre.','En régime permanent et en série, le débit est commun aux éléments.','Le manomètre idéal indique la pression à la prise de mesure. Le dessin est schématique.'],
  'Chaîne de traitement':['Suis la mesure du capteur jusqu’à l’acquisition.','Pour des blocs linéaires en cascade, les fonctions de transfert se multiplient.','Le filtre sélectionne une bande de fréquences avant l’enregistrement.'],
  'Chaîne thermique':['Représente un échange traversant une résistance thermique.','Dans le modèle stationnaire, Φ=ΔT/Rth.','Repère quel milieu impose la température et où celle-ci est mesurée.'],
  'Filtre RC passe-bas':['Le condensateur est placé en dérivation sur la sortie.','H(p)=1/(1+pRC).','Le voltmètre indique uₛ. L’impédance de la charge doit être grande devant celle du filtre dans le modèle usuel.'],
  'Montage inverseur à ALI':['Une résistance d’entrée et une résistance de retour fixent le gain.','uₛ/uₑ=−R₂/R₁.','L’entrée + est à la masse et le régime linéaire exige une sortie non saturée.'],
  'Diffraction par une fente':['Projette la figure de diffraction sur l’écran.','Premier minimum θ avec a sin θ=λ.','Pour petits angles, la largeur de la tache centrale sur un écran distant de D vaut environ 2Dλ/a.'],
  'Distillation de laboratoire':['Sépare des composés par vaporisation suivie de condensation.','La tête de distillation amène les vapeurs au réfrigérant.','La distillation ne garantit pas une séparation idéale lorsque les compositions et équilibres de phase la limitent.'],
  'Mesure de vitesse du son':['Mesure le retard entre émission et réception.','c≈d/Δt une fois les délais instrumentaux pris en compte.','La distance entre transducteurs doit correspondre au trajet acoustique utile.'],
  'Tube de Kundt':['Explore une onde stationnaire dans un conduit.','Deux nœuds consécutifs de la même grandeur sont espacés de λ/2.','Vérifie si le capteur répond à la pression ou au déplacement de l’air.'],
  'Champ magnétique d’un solénoïde':['Mesure le champ avec une sonde Hall.','Au centre d’un solénoïde long idéal, B≈μ₀nI.','La formule néglige les effets de bord.'],
  'Induction et spire':['Déplace l’aimant pour faire varier le flux magnétique traversant la spire.','e=−dΦ/dt pour le flux total lié à la spire.','Un aimant fixe devant une spire fixe ne produit pas de f.é.m. d’induction durable.'],
  'Pont de Wheatstone':['Compare quatre résistances avec un voltmètre sur les points milieux.','À l’équilibre, les deux rapports des bras sont égaux.','L’indication du voltmètre est alors nulle.'],
  'Moteur et transmission':['Relie un moteur à un capteur de mouvement.','Dans un modèle simple, la force contre-électromotrice est proportionnelle à la vitesse.','Le codeur fournit une indication liée à l’angle, dont on peut déduire une vitesse.'],
  'Conduction et mesure thermique':['Suit le flux entre une source et un dissipateur avec un point de mesure.','En régime stationnaire unidimensionnel, Φ=ΔT/Rth.','La résistance de contact peut être importante.'],
  'Mesure de position sur un rail':['Le capteur mesure la position du mobile et l’acquisition l’enregistre.','La vitesse s’obtient par dérivation temporelle de x(t).','Une différentiation numérique amplifie le bruit.'],
  'Banc avec séparatrice et détection':['La séparatrice envoie la lumière dans deux branches.','Les intensités transmises et réfléchies dépendent de la séparatrice.','Le détecteur change un signal optique en signal exploitable électriquement.'],
  'Titrage à la burette':['La burette délivre un volume de solution titrante au récipient contenant le prélèvement.','À l’équivalence d’un titrage 1:1, c₁V₁=c₂V₂.','Adapte le calcul aux coefficients de la réaction.'],
  'Titrage pH-métrique':['Suis le pH en fonction du volume ajouté.','L’équivalence est estimée à partir du saut de pH ou de la dérivée de la courbe.','La sonde doit mesurer une solution homogène.'],
  'Chauffage à reflux':['Les vapeurs montent vers le réfrigérant, se condensent et retombent dans le ballon.','L’eau traverse la gaine de refroidissement du raccord bas vers le raccord haut.','Le dessin distingue le rodage emboîté du circuit d’eau.'],
  'Distillation simple':['Les vapeurs atteignent la tête, puis sont condensées avant d’être recueillies.','Récolte la fraction distillée dans le récipient prévu.','Le rendement de séparation dépend de l’équilibre liquide–vapeur.'],
  'Distillation fractionnée':['La colonne favorise les échanges liquide–vapeur avant la collecte du distillat.','Une colonne fournit plusieurs étages de séparation dans le modèle.','Le schéma représente les rodages entre la colonne, le ballon et la tête.'],
  'Filtration sur Büchner':['La dépression aide le liquide à traverser le filtre.','Le précipité est retenu sur le filtre et le filtrat gagne la fiole à vide.','Le raccord Büchner–fiole est emboîté ; la pompe est reliée par une ligne de vide.'],
  'Extraction liquide-liquide':['Les solutés se répartissent entre deux phases non miscibles.','Le coefficient de partage relie les concentrations dans les phases à l’équilibre.','L’ordre des couches dépend de leurs densités.'],
  'Extraction Soxhlet':['Le solvant se recycle au travers de l’échantillon solide.','La chambre d’extraction se vide périodiquement vers le ballon.','Le montage est représenté de manière schématique.'],
  'Chromatographie sur colonne':['Les espèces migrent différemment selon leurs interactions avec les phases.','Les fractions sont recueillies successivement à la sortie.','Les conditions d’élution influencent la séparation.'],
  'Chaîne HPLC–UV':['Une pompe alimente le système de séparation et un détecteur mesure le signal UV à la sortie.','Le chromatogramme représente la réponse du détecteur en fonction du temps.','La présence d’un pic ne suffit pas à identifier un composé sans référence.'],
  'Chaîne GC–MS':['La chromatographie gazeuse sépare les espèces et la spectrométrie de masse analyse la réponse de chaque fraction.','Interprète ensemble les temps de rétention et les spectres de masse.','Les lignes distinguent le gaz, l’échantillon et le vide.'],
  'Cellule à trois électrodes':['Le potentiostat contrôle le potentiel de travail par rapport à la référence.','Le courant passe via la contre-électrode dans le modèle usuel.','La référence sert à mesurer le potentiel et ne devrait pas débiter un courant important.'],
  'Cuve d’électrophorèse':['Un champ électrique entraîne la migration des espèces chargées.','Les distances sur le gel se comparent avec des marqueurs.','Les polarités et conditions dépendent de l’échantillon et du gel.'],
  'Suivi conductimétrique':['La cellule mesure une conductance liée à la composition ionique.','La conductivité se déduit de la conductance et de la constante de cellule.','La température et l’agitation peuvent influer sur le suivi.']
};
export function isElectricTemplate(template) {
  return template.nodes.some(([key])=>mountSymbols.get(key).ports.some(([, ,kind])=>kind==='electric'))&&
    template.nodes.every(([key])=>mountSymbols.get(key).family<2||['annotation','probe'].includes(key));
}

export const physicsSections={
  electric:{button:'mountElectrical',name:'Électricité',kinds:['electric','signal']},
  optics:{button:'mountOptics',name:'Optique',kinds:['optical','opticalAxis','signal']},
  mechanics:{button:'mountMechanics',name:'Mécanique',kinds:['support','electric','signal']},
  thermal:{button:'mountThermal',name:'Thermodynamique',kinds:['thermal','tube','signal']},
  fluids:{button:'mountFluids',name:'Fluides',kinds:['tube','thermal']},
  waves:{button:'mountWaves',name:'Ondes et acoustique',kinds:['sound','signal','electric']},
  magnetism:{button:'mountMagnetism',name:'Électromagnétisme',kinds:['field','electric','signal']},
  measurements:{button:'mountMeasurements',name:'Capteurs et mesures',kinds:['signal','electric','support']}
};

const physicsFamilies=['electric','electric','mechanics','optics','fluids','thermal',null,'waves','magnetism','measurements'];
const commonSymbols='arrow axes annotation custom'.split(' ');
const symbolGroups={
  electric:[
    ['Dipôles passifs et protections','resistor variable pot capacitor polarcap inductor fuse shunt ntcResistor photoresistor crystal'],
    ['Sources et actionneurs','battery cellpack dc ac current generator cellSupply functionElectric functionGenerator motor bulb switcher'],
    ['Connexions et repères','open closed earth node junction corner netLabel rail bus currentArrow voltageArrow terminalIn terminalOut refV'],
    ['Mesures électriques','ammeter voltmeter ohmmeter meter scopeProbe wattmeter'],
    ['Diodes, transistors et commutation','diode led zener photo npn pnp mos schottky transformer relay switchAnalog'],
    ['Amplification et traitement analogique','opamp opampPower opampEuropeanPlus opampTriangle multiplierXY gainBlockElectric voltageControlled integrator derivator gain filter transfer sum'],
    ['Logique et conversion numérique','dacBlock adcBlock counterIEC and or xor nand nor not']
  ],
  optics:[
    ['Sources, objets et propagation','laser pointLight extendedLight spectralLamp fiber rayObject'],
    ['Lentilles et objectifs','converge diverge objective thickConverge thickDiverge planoConvex planoConcave meniscusPlus meniscusMinus cylinderLens customLens'],
    ['Miroirs et séparatrices','mirror concave convexMirror parabolicMirror beam'],
    ['Réfraction et milieux','prism planeInterface sphereInterface plate medium'],
    ['Interférences et diffraction','slit doubleSlit grating apertureRound apertureRect iris opaque interferometer opticFizeau opticMachZehnder opticReflectiveGrating'],
    ['Polarisation','polarizer analyzer wavePlate jonesPrism opticFilter opticNeutralDensity'],
    ['Instruments, écrans et détection','screen detectorLight fringeScreen beamPower collimator microscope telescope ccd photodiode opticGoniometer opticSpectrometer opticAutocollimator opticBeamProfile benchOptic opticMirrorMount'],
    ['Études et graphiques','opticStudy'],['Bibliothèque personnelle','opticImported']
  ],
  mechanics:[
    ['Points matériels','mechanicalPoint'],
    ['Corps et supports','mechanicalGround fulcrum block bench incline projectile'],
    ['Liaisons et transmissions','spring damper rod rope lever pivot pulley pendulum gear'],
    ['Vecteurs et repères','axis force velocity weight']
  ],
  thermal:[
    ['Chauffage et échanges','heater bath thermalres wall exchanger condenser heatsink thermalJunction heatcapacity'],
    ['Récipients et accessoires','beaker flask burette stirrer retort thermoReservoir'],
    ['Mesures thermiques','thermometer thermocouple pt100 thermistor heatFlow']
  ],
  fluids:[
    ['Conduites et organes','tee pipe valve pump turbine filterfluid nozzle piston tank reservoirPair fluidT'],
    ['Mesure des écoulements','manometer utube pressureTap venturi rotameter pitot']
  ],
  waves:[
    ['Sources et récepteurs','speaker mic soundsource soundreceiver ultrasource ultrareceiver buzzer stringDriver tuningfork'],
    ['Propagation et résonance','wave standing kundt resonator drum waveguide']
  ],
  magnetism:[
    ['Charges et condensateurs','charge parallelplates'],
    ['Champs et induction','field magnet antenna solenoid helmholtz electromag magnetField inductionRing faraday'],
    ['Mesures électromagnétiques','hall hallPlate fluxmeter']
  ],
  measurements:[
    ['Capteurs de mouvement et d’effort','positionSensor speedSensor encoder newtonmeter weighing accelerometer balancePhysics gatePhysics rotor strain'],
    ['Acquisition et analyse des signaux','probe chronograph frequency daq multisensor scopeSignal counter']
  ]
};
const symbolCategories=new Map(Object.entries(symbolGroups).flatMap(([subject,groups])=>
  groups.flatMap(([label,keys])=>keys.split(' ').filter(Boolean).map(key=>[key,{subject,label}]))
));

function nativeSymbolSection(key) {
  return symbolCategories.get(key)?.subject??physicsFamilies[mountSymbols.get(key)?.family];
}

export function physicsSymbolGroups(subject) {
  const groups=new Map(symbolGroups[subject].map(([label])=>[label,[]]));
  groups.set('Annotations et conventions',[]);
  for(const [key,spec] of mountSymbols) {
    if(spec.domain!=='physics'||['opticalAxisPoint','opticalRayPoint','looseEnd'].includes(key)) continue;
    if(commonSymbols.includes(key)) groups.get('Annotations et conventions').push(key);
    else if(nativeSymbolSection(key)===subject) {
      const label=spec.component?spec.component.family:symbolCategories.get(key)?.label??symbolGroups[subject].at(-1)[0];
      if(!groups.has(label)) groups.set(label,[]);
      groups.get(label).push(key);
    }
  }
  return [...groups].filter(([,keys])=>keys.length);
}
const templateSection={
  'Moteur et transmission':'mechanics','Mesure de vitesse du son':'waves','Champ magnétique d’un solénoïde':'magnetism',
  'Effet Hall à quatre bornes':'magnetism','Chaîne de traitement':'measurements','Mesure de position sur un rail':'mechanics'
};
export function physicsSectionFor(template) {
  if(Object.hasOwn(templateSection,template.name)) return templateSection[template.name];
  if(isElectricTemplate(template)) return 'electric';
  const categories={'Optique':'optics','Mécanique':'mechanics','Thermique et laboratoire':'thermal',
    'Thermique':'thermal','Optique géométrique':'optics','Optique ondulatoire':'optics','Fluides':'fluids','Ondes et acoustique':'waves','Électromagnétisme':'magnetism'};
  return categories[template.category]??'measurements';
}

export function mountSubject(data) {
  if(data.domain==='chemistry') return 'chemistry';
  if(Object.hasOwn(physicsSections,data.subject)) return data.subject;

  const counts=new Map();
  for(const node of data.nodes) {
    const subject=nativeSymbolSection(node.key);
    if(subject) counts.set(subject,(counts.get(subject)??0)+1);
  }
  const main=[...counts].filter(([subject])=>subject!=='electric'&&subject!=='measurements');
  const ranked=(main.length?main:[...counts]).sort((a,b)=>b[1]-a[1]);
  return ranked[0]?.[0]??'measurements';
}

const graphNode=(key,params={},refs,position=[360,435],diffractionRefs)=>['opticStudy',...position,0,'',{
  study:{key,params:{...studyDefaults(key),...params},...(refs?{refs}:{}),...(diffractionRefs?{diffractionRefs}:{})}
}];
function workedOptics(name,key,params,description,nodes=[],links=[],refs) {
  const study=opticalStudies[key],category=study.group==='Géométrie'?'Optique géométrique':'Optique ondulatoire';
  const geometry=nodes.length?undefined:[360,290];
  const diffractionRefs=study.group==='Diffraction'&&nodes.length>=3?{source:0,aperture:1}:undefined;
  return montage(name,category,[...nodes,graphNode(key,params,refs,geometry,diffractionRefs)],links,description,
    'Les résultats et les hypothèses se consultent en sélectionnant l’étude puis « Résultats ».','Double-clique sur la carte pour modifier l’étude. Les composants et rayons sont éditables individuellement.');
}
function thinLensTemplate(name,f,p) {
  return workedOptics(name,'lens',{},'Construction liée à une lentille mince et à un objet graphique.',
    [['rayObject',360+p,216,0,'AB',{optics:{height:24}}],[f>0?'converge':'diverge',360,216,0,'L',{optics:{focal:f}}],
      ['opticalAxisPoint',60,216,0,''],['opticalAxisPoint',660,216,0,'']],[[2,0,3,0]],[1,0]);
}
const opticalMountExamples=[
  thinLensTemplate('Lentille convergente : image réelle animée par déplacement',100,-200),
  thinLensTemplate('Lentille convergente : image virtuelle (loupe)',100,-65),
  thinLensTemplate('Lentille divergente : prolongements virtuels',-100,-200),
  thinLensTemplate('Objet au foyer : image à l’infini',100,-100),
  workedOptics('Appareil photographique : mise au point','lens',{f:60,p:-300},'L’objectif est représenté par une lentille mince. Le capteur reçoit une image réelle.',
    [['rayObject',96,216,0,'AB'],['converge',396,216,0,'Objectif',{optics:{focal:60}}],['ccd',471,216,0,'CCD']],[],[1,0]),
  workedOptics('Focométrie par projection','lens',{f:100,p:-225},'La mesure de OA et de OA′ permet de retrouver la focale grâce à la relation de conjugaison.',
    [['rayObject',114,216,0,'AB'],['converge',339,216,0,'L',{optics:{focal:100}}],['screen',519,216,0,'Écran']],[],[1,0]),
  workedOptics('Microscope : objectif et oculaire','doubleLens',{f1:40,f2:60,gap:220,p:-50},'L’objectif crée une image intermédiaire agrandie. L’oculaire forme l’image finale suivant sa position.',
    [['rayObject',110,216,0,'AB'],['converge',160,216,0,'Objectif',{optics:{focal:40}}],['converge',380,216,0,'Oculaire',{optics:{focal:60}}]],[]),
  workedOptics('Œil réduit : correction de la myopie','doubleLens',{f1:-200,f2:50,gap:5,p:-1000},'Un verre divergent compense une vergence trop forte de l’œil réduit. Le tracé qualitatif illustre le principe.',
    [['rayObject',72,216,0,'Objet distant'],['diverge',226,216,0,'Correcteur'],['converge',375,216,0,'Œil'],['screen',520,216,0,'Rétine']],[[0,0,1,0],[1,1,2,0],[2,1,3,0]]),
  workedOptics('Œil réduit : correction de l’hypermétropie','doubleLens',{f1:220,f2:55,gap:5,p:-1000},'Un verre convergent augmente la vergence. Le tracé qualitatif illustre le principe.',
    [['rayObject',72,216,0,'Objet distant'],['converge',226,216,0,'Correcteur'],['converge',375,216,0,'Œil'],['screen',520,216,0,'Rétine']],[[0,0,1,0],[1,1,2,0],[2,1,3,0]]),
  workedOptics('Lunette de Galilée','doubleLens',{f1:170,f2:-50,gap:120},'Objectif convergent et oculaire divergent. Le système est afocal.',
    [['pointLight',96,216,0,'S'],['converge',300,216,0,'Objectif',{optics:{focal:170}}],['diverge',420,216,0,'Oculaire',{optics:{focal:-50}}]],[[0,1,1,0],[1,1,2,0]]),
  workedOptics('Réfraction dans le verre','snell',{},'Rayons incident, réfléchi et réfracté. Les angles sont mesurés depuis la normale.'),
  workedOptics('Réflexion totale verre–air','snell',{n1:1.5,n2:1,theta:50},'Au-delà de l’incidence critique, le rayon réfracté propagatif disparaît.'),
  workedOptics('Lame à faces parallèles et décalage latéral','slabRay',{},'Dans l’air, le rayon émergent est parallèle à l’incident.',
    [['laser',96,216,0,''],['plate',336,216,0,'Lame',{optics:{thickness:10,index:1.5}}],['screen',636,216,0,'Écran']],[[0,0,1,0],[1,1,2,0]]),
  workedOptics('Prisme proche du minimum de déviation','prismRay',{},'Réfraction sur deux faces. Le minimum de déviation correspond au trajet symétrique.',
    [['laser',120,216,0,''],['prism',336,216,0,'Prisme',{optics:{angle:60,index:1.5}}],['screen',612,276,0,'Écran']],[[0,0,1,0],[1,1,2,0]]),
  workedOptics('Young : franges, interfrange et différence de marche','young',{},'Montage et profil d’éclairement calculé à partir de la différence de marche.',
    [['laser',96,216,0,''],['doubleSlit',276,216,0,'a',{optics:{spacing:500}}],['fringeScreen',612,216,0,'Écran']],[[0,0,1,0],[1,1,2,0]]),
  workedOptics('Young : source décentrée et fentes de largeur finie','young',{source:1,width:90},'Le décentrage décale les franges et la largeur des fentes impose une enveloppe.'),
  workedOptics('Young : démonstration symbolique','youngSymbolic',{},'Développement limité des deux distances et calcul de la différence de marche algébrique.'),
  workedOptics('Trains d’ondes : recouvrement partiel','train',{},'Visualise l’enveloppe, la porteuse, les deux trains et leur somme.'),
  workedOptics('Trains d’ondes : décalage sans recouvrement','train',{envelope:'rectangulaire',delay:55},'Deux trains d’ondes de durée finie sans intersection temporelle.'),
  workedOptics('Trains d’ondes : superposition en opposition','train',{delay:0,phase:180},'Les porteuses d’amplitudes égales se compensent.'),
  workedOptics('Fronts d’onde d’une source ponctuelle','fronts',{},'Sections circulaires de fronts sphériques.'),
  workedOptics('Fronts d’onde plans','fronts',{geometry:'plans'},'Les fronts d’une onde plane sont parallèles.'),
  workedOptics('Contraste pour un doublet spectral','coherence',{profile:'doublet'},'La visibilité s’annule puis réapparaît périodiquement.'),
  workedOptics('Brouillage par largeur de source','spatial',{},'La visibilité dépend de la base et de la largeur apparente de la source.'),
  workedOptics('Michelson en lame d’air : chariotage','michelson',{theta:0},'L’aller-retour double la variation de différence de marche.',
    [['laser',84,252,0,''],['beam',312,252,0,'Séparatrice'],['mirror',552,252,0,'M₁'],['mirror',312,84,1,'M₂'],
      ['fringeScreen',312,392,3,'Observation']],[[0,0,1,0],[1,1,2,0],[1,2,3,1],[1,3,4,0]]),
  workedOptics('Michelson en coin d’air','michelson',{e:0,theta:0,tilt:1,x:0},'Au voisinage des miroirs, l’épaisseur varie avec la position transversale.'),
  workedOptics('Fizeau : contrôle d’un coin d’air','fizeau',{},'La différence de marche des deux rayons réfléchis dépend de l’épaisseur locale.',
    [['laser',96,216,0,''],['opticFizeau',320,216,0,'Fizeau'],['ccd',580,216,0,'Caméra']],[[0,0,1,0],[1,1,2,0]]),
  workedOptics('Michelson au contact optique','michelson',{e:0,theta:0},'Les deux images des miroirs coïncident et la différence de marche géométrique est nulle.'),
  workedOptics('Mach–Zehnder : deux bras et une lame','path',{},'La recombinaison relève de deux trajets optiques distincts.',
    [['laser',72,240,0,''],['beam',240,240,0,'S₁'],['mirror',240,96,0,'M₁',{angle:45}],['mirror',480,240,0,'M₂',{angle:45}],
      ['beam',480,96,0,'S₂'],['screen',660,96,0,'Écran']],[[0,0,1,0],[1,2,2,2],[2,2,4,0],[1,1,3,2],[3,2,4,3],[4,1,5,0]]),
  workedOptics('Fabry–Pérot : transmission','airy',{theta:0},'Interférences à plusieurs ondes dans une cavité idéale symétrique.',
    [['laser',96,216,0,''],['beam',280,216,0,'Face 1'],['beam',460,216,0,'Face 2'],['detectorLight',648,216,0,'Détection']],[[0,0,1,0],[1,1,2,0],[2,1,3,0]]),
  workedOptics('Diffraction de Fraunhofer : fente et profil','slit',{},'Le profil calculé donne la tache centrale et ses minima.',
    [['laser',96,216,0,''],['slit',270,216,0,'a',{optics:{width:100}}],['screen',612,216,0,'Écran']],[[0,0,1,0],[1,1,2,0]]),
  workedOptics('Diffraction par deux fentes : franges et enveloppe','doubleSlit',{},'Les franges sont modulées par l’enveloppe.',
    [['laser',96,216,0,''],['doubleSlit',270,216,0,'Deux fentes',{optics:{width:80,spacing:300}}],['screen',612,216,0,'Écran']],[[0,0,1,0],[1,1,2,0]]),
  workedOptics('Diffraction rectangulaire : figure 2D et coupe','rectangle',{},'Les deux dimensions de l’ouverture déterminent les étalements.',
    [['laser',96,216,0,''],['apertureRect',270,216,0,'Ouverture',{optics:{width:100,apertureHeight:80}}],['screen',612,216,0,'Écran']],[[0,0,1,0],[1,1,2,0]]),
  workedOptics('Spectromètre et réseau en transmission','grating',{},'Le réseau diffracte la lumière. Le goniomètre mesure les angles des ordres.',
    [['laser',96,216,0,''],['grating',280,216,0,'Réseau'],['opticGoniometer',492,216,0,'Goniomètre']],[[0,0,1,0],[1,1,2,0]]),
  workedOptics('Diffraction circulaire : coupe d’Airy','circle',{},'Le premier anneau noir délimite la tache centrale.',
    [['laser',96,216,0,''],['apertureRound',270,216,0,'D'],['screen',612,216,0,'Écran']],[[0,0,1,0],[1,1,2,0]]),
  workedOptics('Lame quart d’onde et polarisation circulaire','jones',{},'Les deux composantes orthogonales ont la même amplitude et sont en quadrature.',
    [['laser',96,216,0,''],['polarizer',264,216,0,'Polariseur'],['wavePlate',396,216,0,'λ/4'],['analyzer',528,216,0,'Analyseur'],
      ['detectorLight',660,216,0,'Détection']],[[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,4,0]])
];
function sphericalExample(name,key,properties,purpose,law) {
  const reflective=key!=='sphereInterface';
  const nodes=[[key,400,216,0,reflective?'Miroir':'Dioptre',{optics:properties}],
    ['screen',reflective?64:660,216,0,'Écran']];
  const links=[];
  for(const height of [-10,-5,0,5,10]) {
    const start=nodes.length;
    nodes.push(['opticalRayPoint',100,216+height,0,''],['opticalRayPoint',250,216+height,0,'']);
    links.push([start,0,start+1,0,false,null,true]);
  }
  return montage(name,'Optique géométrique',nodes,links,purpose,law,
    'Cinq rayons parallèles sont tracés. « Tracé… » détaille les segments et les rencontres pour chaque rayon.');
}
const sphericalExamples=[
  sphericalExample('Miroir concave : réflexion d’un faisceau','concave',{radius:360,diameter:50},
    'Comparer les intersections des rayons réfléchis avec l’axe aux différentes hauteurs.','Dans l’approximation paraxiale, la distance focale vaut R/2 en valeur absolue.'),
  sphericalExample('Miroir convexe : divergence après réflexion','convexMirror',{radius:460,diameter:50},
    'Observer la divergence des rayons réfléchis.','La réflexion se calcule avec la normale locale, orientée suivant le rayon de courbure.'),
  sphericalExample('Dioptre sphérique air–verre : réfraction','sphereInterface',{radius:95,diameter:50,n1:1,n2:1.5},
    'Observer comment un faisceau parallèle est dévié par un dioptre incurvé.','La loi de Snell–Descartes utilise la normale à la surface au point d’incidence.')
];
export function opticsExamples() {
  const specialized=new Set(opticalMountExamples.flatMap(t=>t.nodes.filter(node=>node[0]==='opticStudy').map(node=>node[5].study.key)));
  const generic=Object.entries(opticalStudies).filter(([key])=>!specialized.has(key)).map(([key,definition])=>
    workedOptics(definition.title,key,{},'Étude autonome à paramétrer et compléter sur la page.'));
  return [...opticalMountExamples,...generic];
}
const practicalRoles={
  "chemBenchStand": "Porte les pinces et les anneaux.",
  "chemTallStand": "Porte les pinces et les anneaux.",
  "chemShortStand": "Porte les pinces et les anneaux.",
  "chemBenchClamp": "Maintient la verrerie à la hauteur choisie.",
  "chemLongBurette": "Délivre le titrant et permet de lire le volume versé.",
  "chemDrops": "Repère la chute libre du liquide.",
  "chemSampleFlask": "Contient la solution indiquée sur le dessin.",
  "chemSampleBeaker": "Contient la solution indiquée sur le dessin.",
  "chemSamplePH": "Contient la solution indiquée sur le dessin.",
  "chemCollectBeaker": "Contient la solution indiquée sur le dessin.",
  "chemFlatStirrer": "Homogénéise le milieu.",
  "chemDippedPH": "Mesure le pH dans la solution.",
  "chemPhMeter": "Affiche le pH mesuré.",
  "chemMantle": "Chauffe le contenu du ballon.",
  "chemFilledRound": "Contient le mélange à transformer ou à séparer.",
  "chemRound": "Contient le mélange à transformer ou à séparer.",
  "chemReflux": "Condense les vapeurs par échange thermique.",
  "chemRefluxLeft": "Condense les vapeurs par échange thermique.",
  "chemCondenser": "Condense les vapeurs par échange thermique.",
  "chemSlopedCondenser": "Condense les vapeurs par échange thermique.",
  "chemColdFeed": "Alimente la gaine en eau froide.",
  "chemColdFeedLeft": "Alimente la gaine en eau froide.",
  "chemColdDrain": "Évacue l’eau de refroidissement.",
  "chemColdDrainLeft": "Évacue l’eau de refroidissement.",
  "chemSlopedHead": "Dirige les vapeurs vers le réfrigérant.",
  "chemInsetThermometer": "Indique la température en tête.",
  "chemReceivingBend": "Dirige le distillat vers le récipient collecteur.",
  "chemLongVigreux": "Multiplie les échanges entre vapeur et liquide.",
  "chemBuchner": "Soutient le filtre qui retient le solide.",
  "chemGravityFunnel": "Soutient le filtre qui retient le solide.",
  "chemHeavyKitasato": "Recueille le filtrat sous pression réduite.",
  "chemVacPump": "Crée la différence de pression.",
  "chemFunnelRing": "Soutient l’ampoule ou l’entonnoir.",
  "chemSepPhases": "Permet de séparer les deux phases par décantation.",
  "chemSoxhletFull": "Met le solide au contact du solvant condensé.",
  "chemPackedColumn": "Sépare les constituants par rétention différentielle.",
  "chemHplcColumn": "Sépare les constituants par rétention différentielle.",
  "chemTubeRackCollection": "Recueille les fractions successives.",
  "chemHplcBottle": "Contient la phase mobile.",
  "chemPistonPump": "Assure le débit de phase mobile.",
  "chemInjector": "Introduit la prise d’essai.",
  "chemDADLiquid": "Mesure l’absorbance en sortie de colonne.",
  "chemLogger": "Enregistre le signal au cours du temps.",
  "chemWasteBottle": "Collecte l’éluat.",
  "chemGasBottle": "Fournit le gaz vecteur.",
  "chemRegulator": "Règle la pression du gaz.",
  "chemGC": "Sépare les composés volatils.",
  "chemMs": "Analyse les ions par rapport masse sur charge.",
  "chemStat": "Contrôle le potentiel et mesure le courant.",
  "chemClearCell": "Réunit les électrodes et l’électrolyte.",
  "chemElectroCell": "Réunit les électrodes et l’électrolyte.",
  "chemElectropheresis": "Applique une différence de potentiel.",
  "chemPower": "Applique une différence de potentiel.",
  "chemClearGelTank": "Contient le support de migration.",
  "chemGelDoc": "Visualise les bandes séparées.",
  "chemDippedCond": "Sonde la conductivité du milieu.",
  "chemCondMeter": "Affiche la conductivité.",
  "chemDean": "Piège gradué et trop-plein de retour du solvant vers le ballon.",
  "chemStepArrow": "Indique le passage à l’étape suivante.",
  "chemTlcDevelopment": "Permet la migration de l’éluant sur la plaque.",
  "chemCrystallizingFlask": "Recueille le produit à cristalliser ou à analyser.",
  "chemMp": "Repère l’intervalle de fusion.",
  "chemAnalyteCuvette": "Présente la solution au faisceau lumineux.",
  "chemUvVis": "Mesure l’absorbance.",
  "chemTimer": "Repère les instants de mesure.",
  "chemPolarim": "Mesure la rotation du plan de polarisation.",
  "chemATR": "Met l’échantillon au contact du cristal.",
  "chemFTIR": "Enregistre le spectre infrarouge.",
  "chemVolPipette": "Prélève un volume fixé.",
  "chemTwoNeck": "Permet de raccorder plusieurs accessoires au ballon.",
  "chemThreeNeck": "Permet de raccorder plusieurs accessoires au ballon.",
  "chemStopper": "Ferme un col libre.",
  "chemProbeAdapter": "Maintient la sonde au col.",
  "chemSeptumJoint": "Offre un accès à travers une membrane.",
  "chemUpElbow": "Redresse la prise latérale.",
  "chemAddition": "Règle l’ajout de réactif.",
  "chemJointNeck": "Prolonge le col rodé.",
  "chemReagent": "Contient la solution mère.",
  "chemMeasureFlask": "Fixe le volume final au trait de jauge.",
  "chemWash": "Fournit le solvant.",
  "chemCalorimeter": "Limite les échanges thermiques avec l’extérieur.",
  "chemProbeTemp": "Détecte les variations de température.",
  "chemThermMeter": "Affiche la température.",
  "chemBlankCuvette": "Établit la référence optique.",
  "chemCentrifugeTube": "Contient la suspension initiale.",
  "chemCentrifuge": "Accélère la sédimentation.",
  "chemSeparatedTube": "Présente le culot et le surnageant.",
  "chemMicropipette": "Transfère un petit volume.",
  "chemMicrotube": "Recueille la fraction prélevée.",
  "chemVacGuard": "Intercepte les entraînements de liquide.",
  "chemIceBath": "Refroidit le récipient."
};
const practicalNotes={
  "Titrage à la burette": [
    "Burette au-dessus de la prise d’essai agitée, versement goutte à goutte.",
    "Suivi par sonde de pH ou de conductivité."
  ],
  "Titrage pH-métrique": [
    "Burette vers le bécher, électrode immergée reliée au pH-mètre.",
    "Remplacer la mesure de pH par la conductimétrie."
  ],
  "Chauffage à reflux": [
    "Vapeur du ballon vers le réfrigérant, condensat vers le ballon. Eau de bas en haut.",
    "Reflux avec ampoule d’addition."
  ],
  "Distillation simple": [
    "Ballon, tête, réfrigérant puis allonge au-dessus du collecteur. Eau à contre-courant.",
    "Intercaler une colonne de Vigreux."
  ],
  "Distillation fractionnée": [
    "Vapeurs du ballon à la tête par la Vigreux, puis condensation et collecte. Eau à contre-courant.",
    "Distillation simple sans colonne."
  ],
  "Filtration sur Büchner": [
    "Büchner sur fiole à vide, filtrat dans la fiole et aspiration par la tubulure latérale.",
    "Ajouter une garde ou choisir la filtration gravitaire."
  ],
  "Extraction liquide-liquide": [
    "Ampoule sur anneau, phase inférieure vers le bécher sous le robinet.",
    "Lavages successifs avec collecte séparée."
  ],
  "Extraction Soxhlet": [
    "Solvant vaporisé puis condensé sur la cartouche, retour par siphon au ballon.",
    "Comparer avec une extraction liquide-liquide."
  ],
  "Chromatographie sur colonne": [
    "Éluant du haut du lit vers les tubes de collecte.",
    "Comparer les fractions par CCM."
  ],
  "Chaîne HPLC–UV": [
    "Réservoir, pompe, injecteur, colonne, détection puis collecte de l’éluat.",
    "Comparer plusieurs compositions de phase mobile."
  ],
  "Chaîne GC–MS": [
    "Gaz vecteur du détendeur au chromatographe puis analyse en masse.",
    "Comparer les chromatogrammes à différentes températures."
  ],
  "Cellule à trois électrodes": [
    "Signal entre potentiostat et électrodes immergées dans la cellule.",
    "Comparer avec une cellule à deux électrodes."
  ],
  "Cuve d’électrophorèse": [
    "Migration sur gel sous champ électrique, puis lecture des bandes.",
    "Comparer plusieurs pistes avec un témoin."
  ],
  "Suivi conductimétrique": [
    "Sonde plongée dans le bécher agité, signal vers le conductimètre.",
    "Ajouter une burette pour suivre un titrage."
  ],
  "Dean–Stark · entraînement de l’eau à reflux": [
    "Vapeurs du ballon au Liebig. Condensat dans le piège gradué, retour du solvant léger par le trop-plein vers le ballon. Eau de refroidissement du bas vers le haut.",
    "Pour un solvant plus dense que l’eau, le retour nécessite un récepteur adapté."
  ],
  "Hydrodistillation · collecte d’un distillat": [
    "Vapeurs d’eau et de produit vers le réfrigérant puis le collecteur.",
    "Ajouter une étape de décantation du distillat."
  ],
  "Reflux puis CCM · suivi d’une transformation": [
    "Condensat vers le ballon, prélèvement du milieu vers la plaque.",
    "Comparer plusieurs temps de réaction."
  ],
  "Lavages successifs et séchage de la phase organique": [
    "Phase séparée dans l’ampoule puis transfert vers le récipient de séchage.",
    "Répéter le lavage avec une nouvelle fraction."
  ],
  "Contrôle de pureté par point de fusion": [
    "Cristaux transférés à l’appareil de mesure.",
    "Comparer avec une référence pure."
  ],
  "Titrage conductimétrique · burette et sonde": [
    "Titrant vers le bécher agité, sonde immergée reliée au conductimètre.",
    "Suivi pH-métrique."
  ],
  "Iodométrie · titrage indirect": [
    "Thiosulfate de la burette vers la solution de diiode agitée.",
    "Comparer avec un titrage direct du diiode."
  ],
  "Suivi cinétique par spectrophotométrie": [
    "Prélèvement du mélange vers la cuve, lecture horodatée de l’absorbance.",
    "Comparer plusieurs longueurs d’onde."
  ],
  "Électrolyse · cellule et alimentation": [
    "Courant dans les fils et transport ionique dans l’électrolyte.",
    "Comparer plusieurs durées à courant fixé."
  ],
  "Mesure de rotation optique · polarimétrie": [
    "Cuve placée sur le trajet du faisceau polarisé.",
    "Comparer plusieurs concentrations."
  ],
  "Identification par spectroscopie infrarouge ATR": [
    "Échantillon au contact du cristal ATR, signal vers le spectromètre.",
    "Comparer au spectre du produit de référence."
  ],
  "Dosage acide-base en retour": [
    "Réactif en excès vers l’échantillon, puis titrant vers le mélange agité.",
    "Comparer à un dosage direct."
  ],
  "Ballon bicol et deux embouts": [
    "Un embout par col, sans circulation imposée.",
    "Remplacer le bouchon par une prise adaptée."
  ],
  "Ballon tricol, réfrigérant et deux prises": [
    "Vapeurs dans le col central, condensat vers le ballon, eau de bas en haut.",
    "Remplacer le septum par un autre adaptateur."
  ],
  "Reflux avec ampoule d’addition": [
    "Ajout par le coude latéral et reflux dans le col principal. Eau de bas en haut.",
    "Reflux simple sans ampoule."
  ],
  "Rodage, allonge et bouchon démontables": [
    "Allonge entre le col et le bouchon, sans circulation à froid.",
    "Retirer l’allonge pour comparer les emboîtements."
  ],
  "Filtration gravitaire": [
    "Entonnoir dans l’anneau au-dessus de la fiole, filtrat par gravité.",
    "Filtration sur Büchner."
  ],
  "Préparation d’une dilution en fiole jaugée": [
    "Solution mère prélevée à la pipette puis transférée dans la fiole et complétée au trait.",
    "Préparer une gamme de dilutions."
  ],
  "Calorimétrie avec sonde": [
    "Sonde dans l’enceinte, mesure transmise au thermomètre.",
    "Comparer la courbe avec un essai à blanc."
  ],
  "Spectrophotométrie UV-visible par comparaison": [
    "Blanc puis échantillon dans le compartiment optique.",
    "Suivi cinétique à longueur d’onde fixe."
  ],
  "Séparation centrifuge et prélèvement": [
    "Tube vers la centrifugeuse, surnageant vers le microtube par micropipette.",
    "Comparer les fractions avant et après séparation."
  ],
  "Extraction avec montage sous vide et garde": [
    "Filtrat dans la fiole, aspiration par la garde vers la pompe.",
    "Comparer avec le schéma simplifié sur Büchner."
  ],
  "Chromatographie sur couche mince (CCM)": [
    "Plaque dans la cuve, migration de l’éluant du bas vers le haut.",
    "Comparer deux éluants ou plusieurs dépôts."
  ],
  "Recristallisation : refroidissement et filtration": [
    "Récipient dans le bain froid, cristaux transférés sur le filtre, filtrat dans la fiole.",
    "Ajouter un contrôle par point de fusion."
  ]
};
function withPractical(t) {
  const [flow,variant]=practicalNotes[t.name];
  const parts=t.nodes.map(([key,,,,label],i)=>({
    number:i+1,name:mountSymbols.get(key)?.name??key,label,role:practicalRoles[key]
  }));
  const connections=t.links.map(([a,p,b,q])=>{
    const kind=mountSymbols.get(t.nodes[a]?.[0])?.ports[p]?.[2];
    return (a+1)+' · P'+(p+1)+' ↔ '+(b+1)+' · P'+(q+1)+' ('+(mountKinds[kind]??'raccord')+')';
  });
  if(!connections.length) connections.push('Disposition libre, sans liaison imposée. Voir la circulation ci-dessous.');
  return {...t,practical:{parts,connections,flow,variant}};
}
function electricalGuide(t) {
  if(!isElectricTemplate(t)) return t;
  const keys=t.nodes.map(n=>n[0]);
  const level=/Schmitt|oscillateur|Sallen|acquisition|transistor/i.test(t.name+' '+t.category)?'Avancé':
    keys.length<=6&&!keys.some(k=>k.startsWith('opamp'))?'Initiation':'Intermédiaire';
  const family=/oscillateur|Wien|astable/i.test(t.name)?'Oscillateurs':
    /filtre|Sallen|passe-|résonance/i.test(t.name)?'Filtres':
    /mesure|pont|acquisition/i.test(t.category)?'Instrumentation':
    /transitoire/i.test(t.category)?'Transitoire':t.category==='Électricité'?'Circuits de base':t.category;
  const list=types=>t.nodes.filter(n=>types.includes(n[0])).map(n=>n[4]||mountSymbols.get(n[0]).name).join(', ');
  const source=list(['terminalIn','dc','ac','battery','cellSupply','current','generator','functionGenerator']);
  const target=list(['terminalOut','scopeProbe','voltmeter','ammeter','meter']);
  const ports='Entrée · '+(source||'excitation selon le montage')+'   Sortie · '+(target||'mesure aux bornes du dipôle étudié')+
    '   Référence · '+(keys.includes('earth')?'masse indiquée':'à choisir sur le schéma');
  const roles={voltmeter:'Voltmètre en parallèle',ammeter:'Ampèremètre en série',scopeProbe:'Sonde de tension référencée à la masse',
    functionGenerator:'GBF pour imposer le signal',opamp:'ALI idéal selon le régime indiqué'};
  const instruments=Object.keys(roles).filter(k=>keys.includes(k)).map(k=>roles[k]).join(' · ');
  return {...t,electrical:{level,family,ports,instruments}};
}

export function explainedMountTemplates(domain) {
  const base=mountProfile(domain).templates.map(template=>{
    const help=existingNotes[template.name];
    if(!help) throw Error('Notice manquante pour '+template.name);
    const category=mountSymbols.get(template.nodes[0][0])?.family??0;
    const nodes=template.name==='Diffraction par une fente'?[...template.nodes,graphNode('slit',{},null,[360,400],
      {source:0,aperture:1})]:template.nodes;
    return {...template,nodes,category:mountProfile(domain).families[category],purpose:help[0],law:help[1],notes:help[2]};
  });
  if(domain==='chemistry') return [...base,...laboratory].map(withPractical);
  const revised=new Map(revisedCircuits.map(t=>[t.name,t]));
  return [...base,...amplifiers,...passive,...experiments].map(t=>revised.get(t.name)??t).concat(prepCircuits,opticsExamples(),sphericalExamples).map(electricalGuide);
}

// Huit symboles proposés tant que la personne n’en a pas encore utilisé dans la discipline.
export const starterSymbols={
  chemistry:['chemBeaker','chemErlen','chemRound','chemReflux','chemBurette','chemSep','chemHotplate','chemStand'],
  electric:['resistor','capacitor','inductor','dc','ac','earth','voltmeter','ammeter'],
  optics:['converge','diverge','rayObject','screen','pointLight','laser','mirror','grating'],
  mechanics:['mechanicalPoint','block','incline','spring','pulley','pendulum','pivot','mechanicalGround'],
  thermal:['thermoReservoir','wall','thermalres','heater','thermometer','exchanger','beaker','heatFlow'],
  fluids:['pipe','tank','valve','pump','manometer','utube','pitot','venturi'],
  waves:['wave','standing','speaker','mic','ultrasource','ultrareceiver','tuningfork','kundt'],
  magnetism:['charge','field','solenoid','magnet','parallelplates','helmholtz','inductionRing','hall'],
  measurements:['multisensor','scopeSignal','daq','probe','positionSensor','chronograph','newtonmeter','gatePhysics']
};
// Tiroirs du haut de la liste : favoris, récents, puis de quoi arriver à huit symboles.
export function firstDrawers(scope,starred,recents) {
  const known=new Set([...starred,...recents]);
  const common=(starterSymbols[scope]??[]).filter(key=>!known.has(key)).slice(0,Math.max(0,8-recents.length));
  return [['Favoris',[...starred]],['Récents',recents],['Symboles courants',common]].filter(([,keys])=>keys.length);
}
