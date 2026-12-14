import {opticalStudies,studyDefaults} from './optics.js';
import {prepCircuits,revisedCircuits} from './circuits.js';
import {mountProfile,mountSymbols} from './mounts.js';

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

const experiments=[
  montage('Oscillateur mécanique vertical','Mécanique',
    [['fulcrum',300,96,0,'Appui'],['spring',300,240,1,'k'],['block',300,384,1,'m'],['weight',396,384,0,'P']],
    [[0,3,1,0,true],[1,1,2,0,true]],
    'La masse se déplace verticalement. Le poids change la position d’équilibre sans changer la raideur du ressort.',
    'Autour de l’équilibre, ω₀=√(k/m) si le ressort est linéaire et sans frottements.',
    'Pour l’équation en déplacement relatif, mesure l’élongation depuis l’équilibre chargé.'),
  montage('Oscillateur mécanique forcé et amorti','Mécanique',
    [['force',132,204,0,'F(t)'],['block',312,204,0,'m'],['spring',504,132,0,'k'],['damper',504,276,0,'α'],['fulcrum',660,204,0,'Bâti']],
    [[1,1,2,0],[1,1,3,0],[2,1,4,2],[3,1,4,3]],
    'Une force variable excite une masse reliée au bâti par un ressort et un amortisseur.',
    'mẍ + αẋ + kx = F(t).',
    'La résonance du déplacement dépend de l’amortissement, contrairement à la pulsation propre non amortie √(k/m).'),
  montage('Machine d’Atwood','Mécanique',
    [['pulley',300,132,0,'Poulie'],['block',204,312,1,'m₁'],['block',396,312,1,'m₂'],['fulcrum',300,48,0,'Appui']],
    [[0,0,1,0],[0,1,2,0],[3,3,0,2,true]],
    'Deux masses sont reliées par un fil passant sur une poulie. La longueur du fil impose des accélérations de même norme.',
    'Si la poulie et le fil sont idéaux, |a|=g|m₂−m₁|/(m₁+m₂).',
    'Fais un bilan des forces sur chacune des masses. Une poulie inertielle peut avoir deux tensions différentes.'),
  montage('Plan incliné avec traction','Mécanique',
    [['incline',300,252,0,'α'],['block',300,192,0,'m'],['force',420,168,0,'Traction'],['weight',252,192,0,'Poids']],
    [],'Le solide repose sur un plan incliné. Décompose le poids dans la direction du plan et sa normale.',
    'Composante tangentielle de norme mg sin α ; composante normale de norme mg cos α.',
    'Les vecteurs sont des annotations à orienter selon le problème. La réaction comprend une composante tangentielle s’il y a frottement.'),
  montage('Pendule simple et repère de mesure','Mécanique',
    [['pendulum',300,156,0,'ℓ'],['weight',348,204,0,'mg'],['axes',192,252,0,'']],
    [],'La tension du fil est radiale ; la composante tangentielle du poids ramène la masse vers l’équilibre.',
    'Pour petites oscillations, T≈2π√(ℓ/g).',
    'La période dépend de l’amplitude lorsque l’approximation sin θ≈θ cesse d’être valable.'),
  montage('Pour un levier en équilibre','Mécanique',
    [['lever',324,204,0,'Levier'],['pivot',324,324,0,'Pivot'],['weight',180,132,0,'F₁'],['weight',468,132,0,'F₂']],
    [],'Pour un solide en équilibre, la résultante des forces et la somme de leurs moments s’annulent.',
    'Pour deux forces perpendiculaires au levier et des sens de moments opposés, F₁d₁=F₂d₂.',
    'Le bras de levier est la distance à la droite d’action de la force, pas toujours la distance au point d’application.'),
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
    ['Interférences et diffraction','slit doubleSlit grating apertureRound apertureRect iris opaque interferometer opticMachZehnder opticFizeau opticReflectiveGrating'],
    ['Polarisation','polarizer analyzer wavePlate jonesPrism opticFilter opticNeutralDensity'],
    ['Instruments, écrans et détection','screen detectorLight fringeScreen beamPower collimator microscope telescope ccd photodiode opticGoniometer opticSpectrometer opticAutocollimator opticBeamProfile benchOptic opticMirrorMount'],
    ['Études et graphiques','opticStudy'],['Bibliothèque personnelle','opticImported']
  ],
  mechanics:[
    ['Corps et supports','fulcrum block bench incline projectile'],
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
    if(spec.domain!=='physics'||['opticalAxisPoint','opticalRayPoint'].includes(key)) continue;
    if(commonSymbols.includes(key)) groups.get('Annotations et conventions').push(key);
    else if(nativeSymbolSection(key)===subject) {
      const label=symbolCategories.get(key)?.label??symbolGroups[subject].at(-1)[0];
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
  const diffractionRefs=study.group==='Diffraction'&&nodes.length?{source:0,aperture:1,screen:2}:undefined;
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
  workedOptics('Fizeau : contrôle d’un coin d’air','fizeau',{},'La différence de marche due aux deux réflexions varie avec l’épaisseur locale.',
    [['laser',96,216,0,''],['opticFizeau',320,216,0,'Fizeau'],['ccd',580,216,0,'Caméra']],[[0,0,1,0],[1,1,2,0]]),
  workedOptics('Lunette spectrométrique et réseau','grating',{},'Le réseau diffracte la lumière et le cercle gradué sert à mesurer les directions.',
    [['laser',96,216,0,''],['grating',280,216,0,'Réseau'],['opticGoniometer',492,216,0,'Goniomètre']],[[0,0,1,0],[1,1,2,0]]),
  workedOptics('Michelson au contact optique','michelson',{e:0,theta:0},'Les deux images des miroirs coïncident et la différence de marche géométrique est nulle.'),
  workedOptics('Mach–Zehnder : deux bras et une lame','path',{},'La recombinaison relève de deux trajets optiques distincts.',
    [['laser',72,240,0,''],['beam',240,240,0,'S₁'],['mirror',240,96,0,'M₁',{angle:45}],['mirror',480,240,0,'M₂',{angle:45}],
      ['beam',480,96,0,'S₂'],['screen',660,96,0,'Écran']],[[0,0,1,0],[1,2,2,2],[2,2,4,0],[1,1,3,2],[3,2,4,3],[4,1,5,0]]),
  workedOptics('Fabry–Pérot : transmission','airy',{theta:0},'Interférences à plusieurs ondes dans une cavité idéale symétrique.',
    [['laser',96,216,0,''],['beam',280,216,0,'Face 1'],['beam',460,216,0,'Face 2'],['detectorLight',648,216,0,'Détection']],[[0,0,1,0],[1,1,2,0],[2,1,3,0]]),
  workedOptics('Diffraction de Fraunhofer : fente et profil','slit',{},'Le profil calculé donne la tache centrale et ses minima.',
    [['laser',96,216,0,''],['slit',270,216,0,'a',{optics:{width:100}}],['screen',612,216,0,'Écran']],[[0,0,1,0],[1,1,2,0]]),
  workedOptics('Diffraction par deux fentes : franges et enveloppe','doubleSlit',{},'Les franges d’interférence sont modulées par l’enveloppe de diffraction.',
    [['laser',96,216,0,''],['doubleSlit',270,216,0,'Deux fentes',{optics:{width:80,spacing:300}}],['screen',612,216,0,'Écran']],[[0,0,1,0],[1,1,2,0]]),
  workedOptics('Diffraction rectangulaire : figure 2D et coupe','rectangle',{},'Les deux dimensions de l’ouverture déterminent les étalements suivant x et y.',
    [['laser',96,216,0,''],['apertureRect',270,216,0,'Ouverture',{optics:{width:100,apertureHeight:80}}],['screen',612,216,0,'Écran']],[[0,0,1,0],[1,1,2,0]]),
  workedOptics('Diffraction circulaire : coupe d’Airy','circle',{},'Le premier anneau noir délimite la tache centrale.',
    [['laser',96,216,0,''],['apertureRound',270,216,0,'D'],['screen',612,216,0,'Écran']],[[0,0,1,0],[1,1,2,0]]),
  workedOptics('Lame quart d’onde et polarisation circulaire','jones',{},'Les deux composantes orthogonales ont la même amplitude et sont en quadrature.',
    [['laser',96,216,0,''],['polarizer',264,216,0,'Polariseur'],['wavePlate',396,216,0,'λ/4'],['analyzer',528,216,0,'Analyseur'],
      ['detectorLight',660,216,0,'Détection']],[[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,4,0]])
];
export function opticsExamples() {
  const specialized=new Set(opticalMountExamples.flatMap(t=>t.nodes.filter(node=>node[0]==='opticStudy').map(node=>node[5].study.key)));
  const generic=Object.entries(opticalStudies).filter(([key])=>!specialized.has(key)).map(([key,definition])=>
    workedOptics(definition.title,key,{},'Étude autonome à paramétrer et compléter sur la page.'));
  return [...opticalMountExamples,...generic];
}
export function explainedMountTemplates(domain) {
  const base=mountProfile(domain).templates.map(template=>{
    const help=existingNotes[template.name];
    if(!help) throw Error('Notice manquante pour '+template.name);
    const category=mountSymbols.get(template.nodes[0][0]).family;
    const nodes=template.name==='Diffraction par une fente'?[...template.nodes,graphNode('slit',{},null,[360,400],
      {source:0,aperture:1,screen:2})]:template.nodes;
    return {...template,nodes,category:mountProfile(domain).families[category],purpose:help[0],law:help[1],notes:help[2]};
  });
  if(domain==='chemistry') return [...base,...laboratory];
  const revised=new Map(revisedCircuits.map(t=>[t.name,t]));
  return [...base,...amplifiers,...passive,...experiments].map(t=>revised.get(t.name)??t).concat(prepCircuits,opticsExamples());
}
