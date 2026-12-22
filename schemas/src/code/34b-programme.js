/* ---------- Classes concernées ---------- */
// Repères indicatifs. S : MPSI, C : PCSI, M : MP, P : PC, I : PSI, T : TSI. Sans repère, l'objet est montré à toutes les classes.
let classe = '';
try {
  classe = localStorage.getItem(CLE + '-classe') || '';
} catch (_) {}
const SUIT = { MPSI: 'S', PCSI: 'C', MP: 'SM', PC: 'CP', PSI: 'CI', TSI: 'T' },
  NCL = { S: 'MPSI', C: 'PCSI', M: 'MP', P: 'PC', I: 'PSI', T: 'TSI' };
if (!SUIT[classe]) classe = '';
const PROG = Object.fromEntries(
  Object.entries({
    MP: 'michel lameair reseau malus cannele puits diffu battem paliers stern plateau rayond franges',
    P: 'gauss cavite',
    PI: 'conduite torri profil obst aile siphon coude tuyere',
    SCTI: 'bac paroi flott tubeU presse',
    MPIT: 'mur serre champ sonde sym surf tore',
    IT: 'hach ondu msyn mccs cmag',
    SCT: 'rails cadre fresnel',
    SC: 'part hall cyclo orbite ep traj niveaux corde2',
    MPI: 'foucault em inter2 plasma coax guide',
    M: 'gyro',
    ITM: 'liais',
  }).flatMap(([c, l]) => l.split(' ').map(k => [k, c])),
);
const PROGM = [
  [/torsion|pesant|treuil/i, 'SCT'],
  [/gyroscope/i, 'M'],
  [
    /michelson|réseau|polarisation|malus|jones|quart d’onde|cohérence|contraste|brouillage|fizeau|fabry|lloyd|mach.zehnder|trains d’ondes|cannelé|spectromètre|lame retardatrice/i,
    'MP',
  ],
  [/gaussien|cavité|laser : niv/i, 'P'],
  [/young|interférences|diffraction|fraunhofer|deux fentes/i, 'SCMP'],
  [/puits|barrière|marche de p|paliers|superposition de deux|stern/i, 'MP'],
  [/venturi|poiseuille|torricelli|volume de contrôle|autour d’un cylindre|siphon|coude|aile|couche limite|reynolds/i, 'PI'],
  [/mur isolé|effet de serre|résistance thermique|conduction|convection|diffusion/i, 'MPIT'],
  [/hacheur|onduleur|machine synchrone|machine à courant|circuit magn|rétroaction|redress/i, 'IT'],
  [/dipôle élec|charges iden|condensateur plan|champ d’un fil|champ d’une spire|torique/i, 'MPIT'],
  [/foucault|plasma|guide d’onde|coaxial|à une interface|électromagnétique|polarisée circ/i, 'MPI'],
  [/rayonnement dip|coriolis|tournant et/i, 'MP'],
  [/rails|cadre tour/i, 'SCT'],
  [/orbite|énergie potentielle eff|particule|effet hall|cyclotron/i, 'SC'],
  [/^logique|bascule|compteur|numérique/i, 'IT'],
  [/\bALI\b|amplificateur|intégrateur|suiveur|comparateur/i, 'CIT'],
];
const codes = (k, c) => CPGE.get(k)?.[1] ?? (PROG[k] || PROGM.find(q => q[0].test(k))?.[1] || (c == 'Numérique' ? 'IT' : '')),
  auProg = (k, c) => {
    const q = classe && codes(k, c);
    return !q || [...SUIT[classe]].some(x => q.includes(x));
  },
  classesDe = (k, c) => {
    const q = codes(k, c);
    return q ? 'Classes, à titre indicatif : ' + [...q].map(x => NCL[x]).join(', ') : '';
  };
/* ---------- Fiches des études d'optique à régler ---------- */
// clé : [principe, loi, à savoir]
const FOPT = {
  lens: [
    'Trois rayons suffisent pour trouver l’image : celui qui passe par le centre, celui qui arrive parallèle à l’axe, celui qui passe par le foyer objet.',
    '1/OA′ − 1/OA = 1/f′ ; γ = OA′/OA',
    'Conditions de Gauss : rayons peu inclinés et proches de l’axe. OA est négative pour un objet réel.',
  ],
  doubleLens: [
    'L’image donnée par la première lentille sert d’objet à la seconde.',
    'Système afocal si la distance des lentilles vaut f′₁ + f′₂ ; grossissement |G| = |f′₁/f′₂|',
    'Dans un système afocal, un objet à l’infini donne une image à l’infini : l’œil n’accommode pas.',
  ],
  snell: [
    'À la traversée d’une surface, le rayon change de direction et une partie est réfléchie.',
    'n₁ sin i₁ = n₂ sin i₂ ; angle réfléchi = angle incident',
    'Réflexion totale si n₁ > n₂ et sin i₁ > n₂/n₁. Les angles se mesurent depuis la normale.',
  ],
  slabRay: [
    'Les deux faces sont parallèles : le rayon ressort parallèle à lui-même, mais décalé.',
    'd = e·sin(i − r)/cos r',
    'Le décalage est nul en incidence normale et croît avec l’épaisseur.',
  ],
  prismRay: [
    'Le rayon est dévié deux fois vers la base du prisme.',
    'r + r′ = A ; D = i + i′ − A',
    'Au minimum de déviation, i = i′ et n = sin((A + Dₘ)/2)/sin(A/2) : c’est une méthode de mesure de n.',
  ],
  fermat: [
    'Entre deux points, la lumière suit un trajet dont le chemin optique est stationnaire.',
    '(AB) = n₁·AI + n₂·IB, minimal pour n₁ sin i₁ = n₂ sin i₂',
    'On retrouve la loi de Descartes en annulant la dérivée du chemin optique par rapport à la position de I.',
  ],
  train: [
    'Une source réelle émet des trains d’ondes de durée finie. Deux trains n’interfèrent que s’ils se recouvrent.',
    'Longueur de cohérence ℓc = c·τc',
    'Si le retard dépasse la durée du train, les franges disparaissent.',
  ],
  fronts: [
    'Une surface d’onde réunit les points dont la phase est la même.',
    'Théorème de Malus : les rayons sont perpendiculaires aux surfaces d’onde',
    'Source ponctuelle : surfaces sphériques. Source à l’infini : surfaces planes.',
  ],
  coherence: [
    'Une raie n’est jamais parfaitement fine : chaque fréquence donne ses franges, et leur somme se brouille quand la différence de marche augmente.',
    'ℓc = c/Δν, de l’ordre de λ²/Δλ',
    'Pour un doublet, le contraste s’annule puis revient périodiquement.',
  ],
  spatial: [
    'Chaque point d’une source large donne ses propres franges, décalées. Leur superposition réduit le contraste.',
    'Pour une fente source de largeur b : contraste = |sinc(π·a·b/(λ·d))|',
    'Premier brouillage pour b = λd/a. Il faut une source fine devant cette largeur.',
  ],
  beats: [
    'Deux ondes de fréquences voisines donnent une onde rapide modulée par une enveloppe lente.',
    'vφ = ω/k ; v_g = Δω/Δk, soit dω/dk',
    'L’enveloppe se déplace à la vitesse de groupe. Sans dispersion, vφ = v_g.',
  ],
  standing: [
    'Deux ondes identiques de sens opposés se superposent : l’énergie ne se propage plus.',
    's(x,t) = 2A·cos(kx)·cos(ωt)',
    'Deux nœuds voisins sont distants de λ/2, un nœud et un ventre de λ/4.',
  ],
  em: [
    'Dans le vide, E, B et la direction de propagation u forment un trièdre direct. E et B vibrent en phase.',
    'B = u ∧ E/c ; ⟨Π⟩ = ε₀cE₀²/2',
    'Relation valable pour une onde plane progressive, pas pour une onde stationnaire.',
  ],
  spectrum: [
    'Chaque raie correspond à une transition entre deux niveaux d’énergie.',
    'ΔE = hc/λ',
    'Visible : de 400 nm (violet) à 750 nm (rouge) environ.',
  ],
  young: [
    'Les deux trous, éclairés par la même source, se comportent comme deux sources cohérentes.',
    'δ = a·x/D ; interfrange i = λD/a',
    'Déplacer la source décale les franges en sens inverse sans changer l’interfrange. La largeur des fentes ajoute une enveloppe de diffraction.',
  ],
  youngSymbolic: [
    'Pour un écran éloigné, la différence de marche devient proportionnelle à x.',
    'δ = S₂M − S₁M ≈ a·x/D',
    'Développement limité au premier ordre, valable si a et x sont petits devant D.',
  ],
  path: [
    'Ce qui compte pour la phase est le chemin optique n·L, pas la longueur géométrique.',
    'δ = Σ(nL)₂ − Σ(nL)₁ ; φ = 2πδ/λ₀',
    'Une réflexion sur un milieu plus réfringent ajoute un déphasage de π, soit λ₀/2.',
  ],
  slab: [
    'Une lame placée sur un trajet y augmente le chemin optique.',
    'δ = (n − n₀)·e par traversée',
    'Dans un Michelson, la lumière traverse la lame deux fois : δ = 2(n − 1)e.',
  ],
  michelson: [
    'La séparatrice divise la lumière en deux voies, qui se recombinent après réflexion sur les miroirs.',
    'Lame d’air : δ = 2e·cos i. Coin d’air : δ ≈ 2αx',
    'Lame d’air : anneaux localisés à l’infini. Coin d’air : franges rectilignes localisées près des miroirs.',
  ],
  fizeau: [
    'Les deux faces d’un coin d’air renvoient deux ondes qui interfèrent.',
    'δ = 2e(x) + λ/2 ; interfrange i = λ/(2α)',
    'Des franges d’égale épaisseur dessinent les défauts de planéité d’une surface.',
  ],
  lloyd: [
    'Le miroir donne de la source une image virtuelle : on retrouve deux sources, comme avec les trous d’Young.',
    'a = 2h ; i = λD/(2h)',
    'La réflexion ajoute λ/2 : la frange au contact du miroir est sombre.',
  ],
  airy: [
    'Entre deux miroirs, une infinité d’ondes interfèrent. Seules certaines longueurs d’onde sont transmises.',
    'T = 1/(1 + F·sin²(φ/2)), avec F = 4R/(1 − R)²',
    'Plus R est proche de 1, plus les pics sont fins : c’est la finesse, π√R/(1 − R).',
  ],
  fresnel: [
    'Chaque vibration est représentée par un vecteur : sa longueur est l’amplitude, son angle la phase. On les met bout à bout.',
    'a_tot = Σ aₖ·e^{jφₖ}',
    'Un polygone qui se referme correspond à une interférence destructive.',
  ],
  twoWaves: [
    'L’éclairement total n’est pas la somme des éclairements : un terme d’interférence s’ajoute.',
    'I = I₁ + I₂ + 2√(I₁I₂)·|γ|·cos φ',
    'Contraste maximal pour I₁ = I₂ et une cohérence parfaite. Deux sources indépendantes : pas de terme d’interférence.',
  ],
  slit: [
    'Une fente étroite étale la lumière d’autant plus qu’elle est fine.',
    'I = I₀·sinc²(πa·sin θ/λ) ; demi-largeur angulaire λ/a',
    'Observation à l’infini, ou dans le plan focal d’une lentille. La tache centrale est deux fois plus large que les autres.',
  ],
  doubleSlit: [
    'Les franges d’Young sont modulées par la figure de diffraction de chaque fente.',
    'I ∝ sinc²(πb·sin θ/λ)·cos²(πa·sin θ/λ)',
    'L’écart des fentes fixe l’interfrange, leur largeur fixe l’enveloppe.',
  ],
  rectangle: [
    'La figure de diffraction est le produit de deux figures de fentes, une par direction.',
    'I ∝ sinc²(πa·x/(λD))·sinc²(πb·y/(λD))',
    'La figure est la plus étalée dans la direction où l’ouverture est la plus étroite.',
  ],
  circle: [
    'Une ouverture circulaire donne une tache centrale entourée d’anneaux.',
    'Premier anneau sombre : sin θ = 1,22·λ/d',
    'Fixe la résolution des instruments : deux points sont séparés si leur écart dépasse 1,22·λ/d (critère de Rayleigh).',
  ],
  near: [
    'Près de l’ouverture, on ne peut plus supposer les rayons parallèles : la figure change avec la distance.',
    'Nombre de Fresnel N = (a/2)²/(λD)',
    'N ≫ 1 : on voit l’ombre géométrique. N ≪ 1 : on retrouve Fraunhofer.',
  ],
  grating: [
    'Un grand nombre de fentes régulières renforce la lumière dans quelques directions seulement.',
    'sin θₚ − sin θ₀ = p·n·λ, avec n le nombre de traits par unité de longueur',
    'Plus il y a de traits éclairés, plus les pics sont fins : pouvoir de résolution p·N.',
  ],
  malus: [
    'Un analyseur ne laisse passer que la composante du champ parallèle à son axe.',
    'I = I₀·cos²θ',
    'I₀ est l’éclairement polarisé qui arrive. Une lumière naturelle perd la moitié de son éclairement au premier polariseur.',
  ],
  jones: [
    'La lame retarde une composante du champ par rapport à l’autre et change l’état de polarisation.',
    'Retard φ = 2π(nₗ − n_r)e/λ',
    'Quart d’onde à 45° : polarisation circulaire. Demi-onde : la direction tourne de deux fois l’angle avec l’axe.',
  ],
  measured: [
    'La droite de régression passe au plus près des points de mesure.',
    'Pente = Σ(x − x̄)(y − ȳ)/Σ(x − x̄)²',
    'Un coefficient de corrélation proche de 1 ne suffit pas : vérifiez que les écarts à la droite n’ont pas de tendance.',
  ],
};
function ficheOpt(t) {
  const n = t.nodes?.find?.(q => q[0] == 'opticStudy'),
    f = n && FOPT[n[5]?.study?.key];
  if (!f || t.purpose) return {};
  return { purpose: f[0], law: f[1], notes: f[2] };
}
