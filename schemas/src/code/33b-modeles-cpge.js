/* ---------- Modèles du programme de CPGE : outils et optique, circuits, puissance ---------- */
// Chaque modèle est un assemblage d'objets ordinaires : tout reste modifiable après insertion.
const CPGE = new Map(), // nom → [rayon, classes]
  aj = (cat, cl, nom, f) => {
    CPGE.set(nom, [cat, cl]);
    MD[nom] = f;
  };
const GRI = '#7a8794',
  ORA = '#b45309',
  TRA = {
    // texte centré en (x, y)
    t: (x, y, txt, z = 16, c) => mk('texte', { x: x - mixed(txt, z).w / 2, y, txt, z, ...(c && { c }) }),
    tg: (x, y, txt, z = 16, c) => mk('texte', { x, y, txt, z, ...(c && { c }) }),
    l: (x, y, x2, y2, c, w, st = 'plein') => mk('trait', { x, y, x2, y2, st, ...(c && { c }), ...(w && { w }) }),
    ti: (x, y, x2, y2, c = GRI, w = 1.3) => mk('trait', { x, y, x2, y2, st: 'tirets', c, w }),
    fl: (x, y, x2, y2, c, w = 1.8) => mk('trait', { x, y, x2, y2, fl: 'fin', w, ...(c && { c }) }),
    v: (x, y, dx, dy, lab = '', c = RG, side = false) =>
      mk('vec', { x, y, x2: x + dx, y2: y + dy, lab: lab && !/^\\|^-/.test(lab) ? `\\vec{${lab}}` : lab, c, side }),
    // courbe, polygone ou zone passant par des points
    co(P, o = {}) {
      const X = P.map(p => p[0]),
        Y = P.map(p => p[1]),
        x = Math.round((Math.min(...X) + Math.max(...X)) / 2),
        y = Math.round((Math.min(...Y) + Math.max(...Y)) / 2);
      return mk('lisse', { x, y, np: P.length, pts: P.map(p => N(p[0] - x) + ',' + N(p[1] - y)).join(' '), ...o });
    },
    po: (P, fond, o = {}) => TRA.co(P, { forme: 'droite', ferme: true, ...(fond && { rem: 'couleur', fond }), ...o }),
    re: (x, y, w2, h, fond, o = {}) => mk('rect', { x, y, w2, h, ...(fond && { plein: true, fond }), ...o }),
    el: (x, y, w2, h, fond, o = {}) => mk('ell', { x, y, w2, h, ...(fond && { plein: true, fond }), ...o }),
    pt: (x, y, lab = '', d = 8, o = {}) => mk('boule', { x, y, d, lab, ...o }),
    g: (x, y, w2, h, cb, bo, X, Y, o = {}) => mk('graphe', { x, y, w2, h, cb, bo, X, Y, ...o }),
    fi: (...p) => p.slice(1).map((q, i) => mk('fil', { x: p[i][0], y: p[i][1], x2: q[0], y2: q[1], route: 'direct' })),
    d: (t, x, y, x2, y2, lab, o = {}) => mk(t, { x, y, x2, y2, ...(lab != null && { lab }), ...o }),
    an: (x, y, a1, a2, lab, rr = 40, o = {}) => mk('angle', { x, y, a1, a2, lab, rr, or: false, ...o }),
    tn: (x, y, rr, a1, a2, lab, c = BL, ap = 100) => mk('tourne', { x, y, rr, a1, a2, lab, c, ap }),
    // points d'un arc : angles en degrés, sens direct
    arc: (x, y, rx, a, b, n = 12, ry = rx) => lin(a, b, n).map(u => [x + rx * Math.cos(rad(u)), y - ry * Math.sin(rad(u))]),
    // rectangle centré, tourné de a degrés
    rr: (x, y, w, h, a) =>
      [
        [-w / 2, -h / 2],
        [w / 2, -h / 2],
        [w / 2, h / 2],
        [-w / 2, h / 2],
      ].map(([u, v]) => [x + u * Math.cos(rad(a)) + v * Math.sin(rad(a)), y - u * Math.sin(rad(a)) + v * Math.cos(rad(a))]),
    tab: (f, a, b, n, nom = '', st = '') =>
      'ligne : ' +
      lin(a, b, n)
        .map(x => `(${x.toFixed(4)} ; ${f(x).toFixed(4)})`)
        .join(' ') +
      ` | ${nom}${st && ' | ' + st}`,
  };
{
  const { t, tg, l, ti, fl, v, co, po, re, el, pt, g, fi, d, an, tn, arc, rr, tab } = TRA;
  /* Optique */
  aj('Optique', '', 'Mirage : rayon courbé par l’air chaud', () => {
    const P = lin(-220, 220, 12).map(x => [x, 30 - 90 * (x / 220) ** 2]);
    return [
      re(0, -5, 520, 130, '#eef4fb', { c: '#eef4fb' }),
      re(0, 85, 520, 50, '#fde4dc', { c: '#fde4dc' }),
      d('sol', -260, 110, 260, 110),
      co(P, { c: RG, fl: true }),
      ti(220, -60, 0, 120, RG),
      pt(-220, -60, 'A'),
      mk('oeil', { x: 240, y: -62 }),
      t(-150, 84, 'air chaud, $n$ faible', 15),
      t(0, -88, 'air frais, $n$ plus grand', 15),
      v(-10, 5, 0, -58, '\\overrightarrow{\\text{grad}}\\,n', BL),
      t(110, 132, 'direction apparente', 14, RG),
    ];
  });
  aj('Optique', 'SCT', 'Appareil photo : profondeur de champ', () => [
    d('axe', -290, 0, 170, 0),
    mk('lentille', { x: 0, y: 0, f: 60, h: 130, F: "F'", Fo: '' }),
    l(-10, -75, -10, -44, null, 5),
    l(-10, 44, -10, 75, null, 5),
    t(-62, -84, 'diaphragme', 14),
    d('ecran', 80, -60, 80, 60),
    t(92, -84, 'capteur', 14),
    ...[-44, 44].flatMap(y => [
      l(-240, 0, 0, y, BL, 1.6),
      l(0, y, 80, 0, BL, 1.6),
      l(-150, 0, 0, y, RG, 1.6),
      l(0, y, 100, 0, RG, 1.6),
    ]),
    pt(-240, 0, 'A'),
    pt(-150, 0, 'B'),
    pt(100, 0, "B'"),
    tg(110, 40, 'B est flou : tache de', 14, RG),
    tg(110, 60, 'diamètre $\\epsilon$ sur le capteur', 14, RG),
    t(-60, 110, 'Diaphragme plus fermé : taches plus petites, profondeur de champ plus grande', 14),
  ]);
  aj('Optique', 'SCT', 'Fibre à saut d’indice : cône d’acceptance', () => [
    re(20, 0, 400, 150, '#eef4fb'),
    re(20, 0, 400, 90, '#cfe3f6'),
    d('axe', -260, 0, 270, 0),
    co(
      [
        [-250, 45],
        [-180, 0],
        [-68, -45],
        [157, 45],
        [210, 24],
      ],
      { forme: 'droite', c: RG, fl: true },
    ),
    ti(-250, -52, -180, 0, ORA),
    ti(-250, 52, -180, 0, ORA),
    ti(-68, -85, -68, 30),
    an(-180, 0, 180, 212, '\\theta', 48),
    an(-180, 0, 0, 22, 'r', 50),
    an(-68, -45, 202, 270, 'i', 30),
    t(150, -60, 'gaine $n_2$', 15),
    t(150, -28, 'cœur $n_1 > n_2$', 15),
    t(0, 106, '$\\text{ON} = \\sin\\theta_{max} = \\sqrt{n_1^2-n_2^2}$', 17),
  ]);
  aj('Optique', 'SCT', 'Fibre : dispersion intermodale', () => [
    re(0, 0, 360, 110, '#eef4fb'),
    re(0, 0, 360, 60, '#cfe3f6'),
    co(
      [
        [-180, 0],
        [-120, -30],
        [0, 30],
        [120, -30],
        [180, 0],
      ],
      { forme: 'droite', c: RG, fl: true },
    ),
    fl(-180, 0, 180, 0, BL),
    g(-270, 0, 110, 90, 'exp(-40*(x-0,5)^2)', '0 ; 1,1 ; 0 ; 1,3', 't', 'P'),
    g(270, 0, 130, 90, '0,5*exp(-9*(x-1)^2)', '0 ; 2,2 ; 0 ; 1,3', 't', 'P'),
    t(-270, 72, 'impulsion envoyée', 14),
    t(275, 72, 'impulsion reçue, élargie', 14),
    t(0, 92, '$\\Delta t = \\frac{L\\,n_1}{c}\\left(\\frac{n_1}{n_2}-1\\right)$', 17),
  ]);
  aj('Optique ondulatoire', 'SCMPT', 'Goniomètre à réseau vu de dessus', () => {
    const a = -32,
      p = r => [r * Math.cos(rad(a)), -r * Math.sin(rad(a))];
    return [
      el(0, 0, 250, 250, '#f4f6f8'),
      ...lin(0, 350, 35).map(u => l(...arc(0, 0, 125, u, u, 1)[0], ...arc(0, 0, u % 30 ? 119 : 113, u, u, 1)[0], GRI, 1)),
      el(0, 0, 110, 110, '#ffffff'),
      re(-190, 0, 130, 34, '#dbe9f6'),
      l(-255, -20, -255, -4, null, 4),
      l(-255, 4, -255, 20, null, 4),
      el(-290, 0, 30, 30, '#fff3c4'),
      t(-290, 28, 'source', 14),
      po(rr(...p(190), 130, 34, a), '#dbe9f6'),
      mk('oeil', { x: p(285)[0], y: p(285)[1], r: a }),
      l(0, -34, 0, 34, null, 3),
      ...lin(-28, 28, 7).map(y => l(-4, y, 4, y, null, 1)),
      fl(-124, 0, -3, 0, RG),
      ti(0, 0, 170, 0),
      fl(0, 0, ...p(122), RG),
      an(0, 0, a, 0, '\\theta', 74),
      t(-190, -36, 'collimateur', 15),
      t(235, 60, 'lunette', 15),
      t(0, -72, 'réseau', 14),
      t(-250, -34, 'fente', 14),
      t(0, 146, 'cercle gradué', 14),
    ];
  });
  aj('Optique ondulatoire', 'SCMPT', 'Minimum de déviation du prisme', () => [
    mk('prisme', { x: -190, y: 0, s: 150 }),
    mk('rayon', { x: -330, y: 58, x2: -227.5, y2: 0.4, ext: 250, norm: true }),
    g(
      150,
      0,
      280,
      200,
      tab(i => i + (180 / Math.PI) * Math.asin(1.5 * Math.sin(rad(60) - Math.asin(Math.sin(rad(i)) / 1.5))) - 60, 28.2, 90, 60) +
        '\n37,18 | | tirets',
      '20 ; 95 ; 30 ; 62',
      'i\\,(°)',
      'D\\,(°)',
      { gr: 'automatiques' },
    ),
    t(165, 152, '$n = \\frac{\\sin\\left(\\frac{A+D_m}{2}\\right)}{\\sin\\left(\\frac{A}{2}\\right)}$', 17),
  ]);
  aj('Optique ondulatoire', 'P', 'Élargisseur de faisceau laser', () => [
    po(
      [
        [-240, -14],
        [-60, -14],
        [0, 0],
        [120, -28],
        [260, -28],
        [260, 28],
        [120, 28],
        [0, 0],
        [-60, 14],
        [-240, 14],
      ],
      '#fde4dc',
      { c: RG, w: 1.4 },
    ),
    d('axe', -240, 0, 285, 0),
    mk('lentille', { x: -60, y: 0, f: 60, h: 90, O: 'O_1', F: '', Fo: '' }),
    mk('lentille', { x: 120, y: 0, f: 120, h: 130, O: 'O_2', F: '', Fo: '' }),
    pt(0, 0, '', 5),
    t(0, -24, "$F'_1 = F_2$", 15),
    d('cote', -256, 14, -256, -14, 'd'),
    d('cote', 300, -28, 300, 28, "d'"),
    d('cote', -60, 84, 0, 84, "f'_1"),
    d('cote', 0, 84, 120, 84, "f'_2"),
    t(10, 116, "$\\frac{d'}{d} = \\frac{f'_2}{f'_1}$ et la divergence est divisée par ce rapport", 15),
  ]);
  aj('Optique ondulatoire', 'P', 'Focalisation d’un faisceau gaussien', () => {
    const w = x => 5 * Math.sqrt(1 + ((x - 110) / 16) ** 2),
      X = lin(0, 230, 24);
    return [
      po([[-190, -34.7], ...X.map(x => [x, -w(x)]), ...[...X].reverse().map(x => [x, w(x)]), [-190, 34.7]], '#fde4dc', {
        c: RG,
        w: 1.4,
      }),
      d('axe', -210, 0, 260, 0),
      mk('lentille', { x: 0, y: 0, f: 110, h: 110, F: '', Fo: '', O: '' }),
      d('cote', -140, 34, -140, 0, 'R'),
      d('cote', 0, 66, 110, 66, "f'"),
      ti(110, -50, 110, 66),
      t(110, -64, 'col de rayon $w_0$', 15),
      t(20, 106, "$w_0 \\simeq \\frac{\\lambda f'}{\\pi R}$ et $\\theta \\simeq \\frac{\\lambda}{\\pi w_0}$", 17),
    ];
  });
  /* Circuits et électronique */
  aj('Électricité', 'SCT', 'Analogie : circuit RLC et masse-ressort amortie', () => [
    d('E', -330, 60, -330, -60, '', { u: 'e' }),
    d('L', -330, -60, -230, -60, 'L'),
    d('R', -230, -60, -130, -60, 'R'),
    d('Cc', -130, -60, -130, 60, 'C'),
    ...fi([-330, 60], [-130, 60]),
    d('sol', 60, 60, 60, -80),
    d('ressort', 60, -45, 200, -45, 'k'),
    d('amort', 60, 15, 200, 15, '\\alpha'),
    mk('masse', { x: 235, y: -15, w2: 70, h: 100 }),
    v(270, -15, 60, 0, 'F', RG),
    ...[
      ['charge $q$', 'position $x$'],
      ['courant $i$', 'vitesse $v$'],
      ['inductance $L$', 'masse $m$'],
      ['résistance $R$', 'frottement $\\alpha$'],
      ['$1/C$', 'raideur $k$'],
      ['$\\frac{1}{2}Li^2$', '$\\frac{1}{2}mv^2$'],
      ['$\\frac{q^2}{2C}$', '$\\frac{1}{2}kx^2$'],
    ].flatMap(([a, b], i) => [t(-230, 112 + i * 30, a, 16), t(-20, 112 + i * 30, '↔', 16), t(180, 112 + i * 30, b, 16)]),
  ]);
  aj('Électricité', 'CITP', 'Limites de l’ALI : vitesse de balayage et courant', () => [
    g(
      -170,
      0,
      260,
      170,
      'signe(sin(x)) | | tirets\nmax(-1; min(1; 1,41*asin(sin(x-0,71)))) ',
      '0 ; 12,6 ; -1,5 ; 1,6',
      't',
      'v_s',
    ),
    g(170, 0, 260, 170, 'sin(x) | | tirets\nmax(-0,6; min(0,6; sin(x)))', '0 ; 12,6 ; -1,5 ; 1,6', 't', 'i_s'),
    t(-170, 112, 'pente limitée : $\\left|\\frac{dv_s}{dt}\\right| \\leq \\sigma$', 16),
    t(170, 112, 'courant écrêté à $\\pm i_{max}$', 16),
    t(0, 146, 'tirets : sortie attendue ; trait plein : sortie réelle', 14),
  ]);
  aj('Électricité', 'ICTP', 'ALI non inverseur : produit gain-bande constant', () => [
    g(
      0,
      0,
      380,
      230,
      '100-10*log(1+(x/10)^2) | boucle ouverte | tirets\n40-10*log(1+(x/10000)^2) | G_0=100\n20-10*log(1+(x/100000)^2) | G_0=10',
      '1 ; 10000000 ; -10 ; 115',
      'f\\,(Hz)',
      'G_{dB}',
      { lx: true, gr: 'automatiques' },
    ),
    t(0, 158, '$G_0 \\times f_c = \\mu_0 f_0$ : dix fois plus de gain, dix fois moins de bande', 16),
  ]);
  aj('Électricité', 'ICTP', 'Démarrage d’un oscillateur quasi-sinusoïdal', () => [
    mk('bloc', { x: -250, y: -45, lab: '\\text{ampli } G', w2: 100 }),
    mk('bloc', { x: -250, y: 45, lab: '\\underline{H}(j\\omega)', w2: 100 }),
    co(
      [
        [-200, -45],
        [-160, -45],
        [-160, 45],
        [-200, 45],
      ],
      { forme: 'droite', fl: true },
    ),
    co(
      [
        [-300, 45],
        [-340, 45],
        [-340, -45],
        [-300, -45],
      ],
      { forme: 'droite', fl: true },
    ),
    g(
      80,
      0,
      380,
      180,
      'sin(4*x)/sqrt(1+300*exp(-x))\n1/sqrt(1+300*exp(-x)) | | tirets\n-1/sqrt(1+300*exp(-x)) | | tirets',
      '0 ; 16 ; -1,4 ; 1,5',
      't',
      'u',
    ),
    t(10, 114, 'croissance exponentielle', 14),
    t(200, 114, 'amplitude fixée par la saturation', 14),
    t(-250, 104, '$G\\,H(j\\omega_0) = 1$', 16),
  ]);
  aj('Électricité', 'ICTP', 'Oscillateur à résistance négative', () => [
    mk('ali', { x: 0, y: 0 }),
    ...fi([-40, -20], [-90, -20], [-90, -90]),
    d('R', -90, -90, 60, -90, 'R'),
    ...fi([60, -90], [60, 0], [60, 90]),
    ...fi([40, 0], [60, 0]),
    d('R', -90, -20, -170, -20, 'R_0'),
    ...fi([-170, -20], [-170, 0]),
    mk('masse0', { x: -170, y: 0 }),
    ...fi([-40, 20], [-90, 20], [-90, 90]),
    d('R', -90, 90, 60, 90, 'R'),
    d('L', -90, 90, -190, 90, 'L'),
    d('R', -190, 90, -290, 90, 'r'),
    d('Cc', -290, 90, -290, 180, 'C'),
    mk('masse0', { x: -290, y: 180 }),
    t(20, 150, 'Vu du circuit $rLC$, le montage équivaut à $-R_0$', 16),
    t(20, 180, 'Oscillations si $R_0 > r$', 16),
  ]);
  aj('Signaux et puissance', 'MIT', 'Filtrage numérique : passe-bas du premier ordre', () => [
    mk('bloc', { x: -330, y: 0, lab: '\\times\\,\\alpha', w2: 60 }),
    mk('somm', { x: -230, y: 0, s2: '+' }),
    mk('bloc', { x: -160, y: 90, lab: '\\text{retard } T_e', w2: 100 }),
    mk('bloc', { x: -270, y: 90, lab: '\\times(1-\\alpha)', w2: 80 }),
    mk('lien', { x: -420, y: 0, x2: -360, y2: 0, lab: 'e_n' }),
    mk('lien', { x: -300, y: 0, x2: -246, y2: 0 }),
    mk('lien', { x: -214, y: 0, x2: -50, y2: 0, lab: 's_n' }),
    co(
      [
        [-80, 0],
        [-80, 90],
        [-110, 90],
      ],
      { forme: 'droite', fl: true },
    ),
    l(-210, 90, -230, 90),
    co(
      [
        [-310, 90],
        [-335, 90],
        [-335, 50],
        [-230, 50],
        [-230, 16],
      ],
      { forme: 'droite', fl: true },
    ),
    g(
      140,
      30,
      280,
      180,
      tab(k => 1, 0, 15, 15).replace('ligne', 'batons') +
        '\n' +
        tab(k => 1 - 0.75 ** (k + 1), 0, 15, 15).replace('ligne', 'points') +
        '',
      '-0,5 ; 16 ; 0 ; 1,3',
      'n',
      'e_n,\\,s_n',
    ),
    t(-230, 160, '$s_n = \\alpha\\,e_n + (1-\\alpha)\\,s_{n-1}$', 17),
  ]);
  const porte = (x, nom, K) => [
    mk('borne', { x, y: -150, lab: 'V_{DD}' }),
    d('R', x, -150, x, -60, 'R'),
    ...K,
    ...fi([x, -60], [x + 60, -60]),
    mk('borne', { x: x + 60, y: -60, lab: 's' }),
    mk('masse0', { x, y: 100 }),
    t(x + 10, 150, nom, 16),
  ];
  aj('Électricité', '', 'Portes logiques à interrupteurs commandés', () => [
    ...porte(-240, 'NON : $s = \\overline{e}$', [d('K', -240, -60, -240, 100, 'e')]),
    ...porte(0, 'NON-ET : $s = \\overline{a \\cdot b}$', [d('K', 0, -60, 0, 20, 'a'), d('K', 0, 20, 0, 100, 'b')]),
    ...porte(240, 'NON-OU : $s = \\overline{a+b}$', [
      ...fi([240, -60], [240, -20], [200, -20]),
      ...fi([240, -20], [290, -20]),
      d('K', 200, -20, 200, 60, 'a', { side: true }),
      d('K', 290, -20, 290, 60, 'b'),
      ...fi([200, 60], [240, 60], [290, 60]),
      ...fi([240, 60], [240, 100]),
    ]),
    t(0, 184, 'Interrupteur fermé quand sa commande vaut 1', 15),
  ]);
  aj('Électricité', '', 'Bistable : deux inverseurs et trois équilibres', () => [
    mk('bloc', { x: -210, y: -40, lab: '1', w2: 60 }),
    mk('bloc', { x: -210, y: 50, lab: '1', w2: 60 }),
    el(-175, -40, 10, 10, '#ffffff'),
    el(-245, 50, 10, 10, '#ffffff'),
    co(
      [
        [-170, -40],
        [-130, -40],
        [-130, 50],
        [-180, 50],
      ],
      { forme: 'droite', fl: true },
    ),
    co(
      [
        [-250, 50],
        [-290, 50],
        [-290, -40],
        [-240, -40],
      ],
      { forme: 'droite', fl: true },
    ),
    t(-120, -58, '$s$', 17),
    t(-300, -58, '$e$', 17),
    g(
      90,
      0,
      230,
      200,
      '0,5-0,5*th(9*(x-0,5)) | inverseur 1\nx = 0,5-0,5*th(9*(t-0,5)) ; y = t ; 0 ; 1,12 | inverseur 2',
      '0 ; 1,15 ; 0 ; 1,15',
      'e',
      's',
    ),
    t(100, 128, 'deux équilibres stables aux extrémités, un instable au centre', 14),
  ]);
  aj('Électricité', '', 'Monostable : une impulsion de durée fixe', () => [
    mk('bloc', { x: -110, y: 0, lab: '\\text{monostable}', w2: 120 }),
    mk('lien', { x: -290, y: 0, x2: -170, y2: 0, lab: '\\text{déclencheur}' }),
    mk('lien', { x: -50, y: 0, x2: 10, y2: 0, lab: 's' }),
    mk('chrono', {
      x: 230,
      y: 0,
      txt: 'H(x-0,5)-H(x-0,6)+H(x-2)-H(x-2,3) | déclencheur\nH(x-0,5)-H(x-1,3)+H(x-2)-H(x-2,8) | s',
      X: 3.4,
      xl: 't',
      T: '1',
      w2: 300,
      h: 200,
    }),
    t(-110, 60, 'un seul état stable : $s = 0$', 15),
    t(-110, 84, 'durée $T \\propto RC$', 15),
  ]);
  aj('Électricité', '', 'Astable à inverseur à hystérésis', () => [
    mk('bloc', { x: -200, y: 0, lab: '\\text{hyst.}', w2: 70, h: 60 }),
    el(-159, 0, 10, 10, '#ffffff'),
    d('R', -260, -80, -110, -80, 'R'),
    ...fi([-260, -80], [-260, 0], [-235, 0]),
    ...fi([-154, 0], [-110, 0], [-70, 0]),
    ...fi([-110, -80], [-110, 0]),
    d('Cc', -260, 0, -260, 100, 'C', { side: true, u: '' }),
    mk('masse0', { x: -260, y: 100 }),
    mk('borne', { x: -235, y: 0 }),
    mk('borne', { x: -154, y: 0 }),
    mk('borne', { x: -70, y: 0, lab: 's' }),
    mk('chrono', {
      x: 170,
      y: 10,
      txt: 'creneau(x) | s\ncreneau(x)*(1-0,75*exp(-2,197*dent(x)))+(1-creneau(x))*0,75*exp(-2,197*(dent(x)-0,5)) | u_C',
      X: 3,
      xl: 't/T',
      T: '1',
      w2: 300,
      h: 200,
    }),
    t(-190, 154, 'aucun état stable : $C$ se charge et se décharge entre deux seuils', 14),
  ]);
  /* Conversion de puissance */
  aj('Signaux et puissance', 'I', 'Aimantation et courants équivalents', () => [
    mk('cyl3', { x: -170, y: 0, w2: 100, h: 170, plein: true, axe: false, lab: '' }),
    ...lin(-55, 60, 4).map(y => co(arc(-170, y, 50, 180, 360, 10, 13), { c: BL, fl: true })),
    v(-170, 40, 0, -80, 'M', RG),
    t(-170, 114, 'aimant uniforme', 15),
    el(130, 0, 190, 190, '#e9edf0'),
    ...[-54, 0, 54].flatMap(x => [-54, 0, 54].filter(y => Math.hypot(x, y) < 80).map(y => tn(130 + x, y, 20, 20, 340, '', GRI))),
    tn(130, 0, 95, 100, 440, '', BL),
    t(130, 114, 'les courants voisins se compensent au cœur', 14),
    t(130, 136, 'il reste un courant de surface', 14, BL),
    t(-20, 172, '$\\vec{B} = \\mu_0(\\vec{H}+\\vec{M})$ et $\\vec{j}_M = \\overrightarrow{\\text{rot}}\\,\\vec{M}$', 17),
  ]);
  aj('Signaux et puissance', 'I', 'Bobine réelle à noyau : schéma équivalent', () => [
    mk('borne', { x: -220, y: -70 }),
    mk('borne', { x: -220, y: 70 }),
    d('R', -220, -70, -110, -70, 'r', { i: 'i' }),
    d('L', -110, -70, 0, -70, '\\ell_f'),
    ...fi([0, -70], [80, -70], [180, -70]),
    d('R', 80, -70, 80, 70, 'R_f'),
    d('L', 180, -70, 180, 70, 'L_\\mu'),
    ...fi([-220, 70], [80, 70], [180, 70]),
    d('tension', -240, 60, -240, -60, 'u'),
    ...[
      ['$r$', 'pertes cuivre : effet Joule dans le fil'],
      ['$\\ell_f$', 'fuites de flux'],
      ['$R_f$', 'pertes fer : hystérésis et courants de Foucault'],
      ['$L_\\mu$', 'aimantation du noyau'],
    ].flatMap(([a, b], i) => [t(-180, 116 + i * 26, a, 16), tg(-150, 116 + i * 26, b, 15)]),
  ]);
  aj('Signaux et puissance', 'I', 'Contacteur électromagnétique', () => [
    po(
      [
        [-150, -90],
        [20, -90],
        [20, -45],
        [-105, -45],
        [-105, 45],
        [20, 45],
        [20, 90],
        [-150, 90],
      ],
      '#dfe5ea',
    ),
    ...lin(-36, 36, 6).map(y => l(-160, y + 5, -95, y - 5, ORA, 3)),
    l(-160, 41, -215, 41),
    l(-160, -31, -215, -31),
    mk('borne', { x: -215, y: -31, lab: 'i' }),
    mk('borne', { x: -215, y: 41 }),
    re(77, 0, 45, 180, '#dfe5ea'),
    d('cote', 20, 108, 55, 108, 'x'),
    co(
      [
        [-128, 10],
        [-128, -67],
        [77, -67],
        [77, 67],
        [-128, 67],
        [-128, 20],
      ],
      { forme: 'droite', c: BL, fl: true, w: 1.4 },
    ),
    v(77, 0, -60, 0, '\\vec{F}_{em}', RG),
    d('ressort', 100, 40, 200, 40, 'k'),
    d('sol', 200, -30, 200, 100),
    t(-60, 122, 'circuit fixe', 14),
    t(100, 128, 'armature mobile', 14),
    t(-10, 164, '$F_{em} = \\left(\\frac{\\partial E_{mag}}{\\partial x}\\right)_i$ : l’entrefer tend à se fermer', 16),
  ]);
  aj('Signaux et puissance', 'I', 'Machine synchrone : champs glissants', () => [
    el(0, 0, 280, 280, '#e9edf0'),
    el(0, 0, 210, 210, '#ffffff'),
    el(0, 0, 184, 184, '#dbe9f6'),
    pt(0, 0, '', 6),
    v(0, 0, 56, -66, '\\vec{B}_s', RG, true),
    v(0, 0, 84, -14, '\\vec{B}_r', BL),
    an(0, 0, 9.5, 49.7, '\\theta', 34),
    tn(0, 0, 112, 60, 110, '\\omega', RG),
    tn(0, 0, 66, 190, 260, '\\Omega', BL),
    t(0, 158, 'stator (bobiné)', 15),
    t(0, 116, 'entrefer', 13),
    tg(170, -70, 'champ du stator : tourne à $\\omega$', 15, RG),
    tg(170, -40, 'champ du rotor : tourne à $\\Omega$', 15, BL),
    tg(170, 0, 'couple moyen non nul si $\\Omega = \\omega$', 15),
    tg(170, 30, '$\\Gamma = \\Gamma_{max}\\,\\sin\\theta$', 17),
  ]);
  aj('Signaux et puissance', 'I', 'Induit d’une machine synchrone et diagramme de Fresnel', () => [
    mk('borne', { x: -330, y: -60 }),
    mk('borne', { x: -330, y: 60 }),
    d('R', -330, -60, -240, -60, 'R', { i: 'i' }),
    d('L', -240, -60, -130, -60, 'L'),
    d('E', -130, 60, -130, -60, '', { u: 'e', side: true }),
    ...fi([-330, 60], [-130, 60]),
    d('tension', -350, 50, -350, -50, 'v'),
    v(30, 40, 130, 0, '\\underline{I}', ORA, true),
    v(30, 40, 170, 40, '\\underline{E}', BL),
    v(200, 80, 34, 0, '\\,R\\underline{I}', VT),
    v(234, 80, 0, -110, '\\,jL\\omega\\underline{I}', VT, true),
    v(30, 40, 204, -70, '\\underline{V}', RG, true),
    an(30, 40, 0, 18.9, '\\varphi', 50),
    t(130, 122, '$\\underline{V} = \\underline{E} + R\\underline{I} + jL\\omega\\underline{I}$ (moteur)', 16),
  ]);
  aj('Signaux et puissance', 'IT', 'Machine à courant continu : collecteur et balais', () => {
    const A = (a, b) => [...arc(0, 0, 46, a, b, 10), ...arc(0, 0, 26, b, a, 10)];
    return [
      re(-185, 0, 50, 170, '#f7cfc4'),
      re(185, 0, 50, 170, '#dce8fb'),
      t(-185, 0, 'N', 20),
      t(185, 0, 'S', 20),
      l(-120, -14, 120, 14, GRI, 6),
      mk('entrant', { x: -120, y: -14, lab: '' }),
      mk('sortant', { x: 120, y: 14, lab: '' }),
      co(A(8, 172), { forme: 'droite', ferme: true, rem: 'couleur', fond: '#f6c98a' }),
      co(A(188, 352), { forme: 'droite', ferme: true, rem: 'couleur', fond: '#f6c98a' }),
      re(0, -58, 26, 22, '#5b6672'),
      re(0, 58, 26, 22, '#5b6672'),
      l(0, -69, 0, -120),
      l(0, 69, 0, 120),
      pt(0, -120, '', 7),
      pt(0, 120, '', 7),
      t(20, -120, '$+$', 18),
      t(20, 120, '$-$', 18),
      v(-120, -14, 0, 60, 'F', RG, true),
      v(120, 14, 0, -60, 'F', RG, true),
      t(66, -62, 'balai', 14),
      t(-74, 58, 'collecteur', 14),
      v(-150, -100, 70, 0, 'B', BL, true),
      t(0, 156, 'À chaque demi-tour, le collecteur inverse le courant : le couple garde son signe', 14),
    ];
  });
  aj('Signaux et puissance', 'T', 'Machine asynchrone : couple selon la vitesse', () => [
    g(0, 0, 360, 230, '2*0,2*(1-x)/((1-x)^2+0,04)', '0 ; 2 ; -1,25 ; 1,3', '\\Omega/\\Omega_s', '\\Gamma/\\Gamma_{max}', {
      gr: 'automatiques',
    }),
    t(-90, -18, 'moteur : $\\Omega < \\Omega_s$', 15),
    t(100, -24, 'génératrice : $\\Omega > \\Omega_s$', 15),
    t(0, 142, 'glissement $g = \\frac{\\Omega_s-\\Omega}{\\Omega_s}$ ; pas de couple au synchronisme', 16),
  ]);
  aj('Signaux et puissance', 'IT', 'Diode et transistor : fonctions de commutation', () => [
    d('Di', -240, -120, -140, -120, '', { i: 'i', u: 'u' }),
    g(-190, 40, 200, 170, 'ligne : (-1 ; 0) (0 ; 0) | \nligne : (0 ; 0) (0 ; 1) | ', '-1,2 ; 1,2 ; -1,1 ; 1,3', 'u', 'i'),
    t(-190, 146, 'diode : commutation spontanée', 15),
    t(-155, -10, 'passante', 13),
    t(-245, 66, 'bloquée', 13),
    d('K', 140, -120, 240, -120, '', { i: 'i', u: 'u' }),
    g(190, 40, 200, 170, 'ligne : (0 ; 0) (1 ; 0) | \nligne : (0 ; 0) (0 ; 1) | ', '-1,2 ; 1,2 ; -1,1 ; 1,3', 'u', 'i'),
    t(190, 146, 'transistor : commutation commandée', 15),
    t(160, -10, 'fermé', 13),
    t(245, 66, 'ouvert', 13),
  ]);
  aj('Signaux et puissance', 'IT', 'Cellule de commutation et règles d’association', () => [
    d('E', -200, 80, -200, -80, '', { u: 'E' }),
    ...fi([-200, -80], [-40, -80]),
    d('K', -40, -80, -40, 0, 'K_1'),
    d('K', -40, 0, -40, 80, 'K_2'),
    ...fi([-200, 80], [-40, 80], [120, 80]),
    ...fi([-40, 0], [120, 0]),
    d('J', 120, 0, 120, 80, 'I'),
    ...[
      '$K_1$ et $K_2$ complémentaires : jamais fermés ensemble, jamais ouverts ensemble',
      'Une source de tension ne doit jamais être court-circuitée',
      'Une source de courant ne doit jamais être en circuit ouvert',
      'On ne relie que des sources de natures différentes',
    ].map((x, i) => tg(-260, 130 + 26 * i, x, 15)),
  ]);
  aj('Signaux et puissance', 'I', 'Hacheur parallèle (élévateur de tension)', () => [
    d('E', -230, 80, -230, -60, '', { u: 'E' }),
    d('L', -230, -60, -100, -60, 'L', { i: 'i_L' }),
    d('K', -60, -60, -60, 80, 'K'),
    ...fi([-100, -60], [-60, -60]),
    d('Di', -60, -60, 60, -60, 'D'),
    d('Cc', 60, -60, 60, 80, 'C'),
    ...fi([60, -60], [150, -60]),
    d('R', 150, -60, 150, 80, 'R', { u: 'U_s' }),
    ...fi([-230, 80], [-60, 80], [60, 80], [150, 80]),
    mk('chrono', {
      x: 400,
      y: 10,
      txt: 'creneau(x; 0,6) | K\n0,3+0,7*min(dent(x)/0,6; (1-dent(x))/0,4) | i_L',
      X: 2.5,
      xl: 't/T',
      T: '1',
      w2: 260,
      h: 170,
    }),
    t(-40, 122, '$U_s = \\frac{E}{1-\\alpha}$ en conduction continue', 17),
  ]);
  aj('Signaux et puissance', 'I', 'Hacheur quatre quadrants', () => [
    d('E', -230, 100, -230, -100, '', { u: 'E' }),
    ...fi([-230, -100], [-100, -100], [120, -100]),
    ...fi([-230, 100], [-100, 100], [120, 100]),
    d('K', -100, -100, -100, 0, 'K_1'),
    d('K', -100, 0, -100, 100, 'K_2'),
    d('K', 120, -100, 120, 0, 'K_3'),
    d('K', 120, 0, 120, 100, 'K_4'),
    d('mot', -100, 0, 120, 0, '', { u: 'u', i: 'i' }),
    g(330, 0, 210, 200, '', '-1,2 ; 1,2 ; -1,2 ; 1,2', '\\langle u\\rangle', 'i'),
    ...[
      [385, -50, 'moteur +'],
      [275, -50, 'frein −'],
      [275, 50, 'moteur −'],
      [385, 50, 'frein +'],
    ].map(q => t(...q, 14)),
    t(-40, 142, '$\\langle u\\rangle = (2\\alpha-1)E$', 17),
  ]);
}
