/* ---------- Modèles du programme de CPGE : électromagnétisme, ondes, quantique ---------- */
{
  const { t, tg, l, ti, fl, v, co, po, re, el, pt, g, fi, d, an, tn, arc, tab } = TRA;
  const CH = '#fde4dc',
    FR = '#dce8fb',
    sph = (x, y, r, fond, o) => el(x, y, 2 * r, 2 * r, fond, o),
    q = (x, y, s = '+', nom = '') => mk('charge', { x: Math.round(x), y: Math.round(y), lab: s, nom }),
    out = (x, y) => mk('sortant', { x, y, lab: '' }),
    inn = (x, y) => mk('entrant', { x, y, lab: '' }),
    plus = (x, y, c = RG) => t(x, y, '$+$', 15, c),
    moins = (x, y, c = BL) => t(x, y, '$-$', 15, c),
    cs = (x, y, r, a) => arc(x, y, r, a, a, 1)[0],
    // flèches radiales autour d'un centre
    ray = (x, y, r0, r1, n, c = RG, a0 = 0) =>
      lin(0, n - 1, n - 1).map(i => fl(...cs(x, y, r0, a0 + (360 * i) / n), ...cs(x, y, r1, a0 + (360 * i) / n), c));
  /* Électrostatique */
  aj('Électromagnétisme', 'MPIT', 'Distributions de charges : volume, surface, ligne', () => [
    mk('sph3', { x: -230, y: 0, d: 130, ray: '', plein: true }),
    re(-215, -20, 16, 16, '#f3a48d', { w: 1.4 }),
    mk('plan3', { x: 0, y: 10, w2: 170, h: 80, lab: '' }),
    po(
      [
        [-10, 4],
        [10, 4],
        [2, 16],
        [-18, 16],
      ],
      '#f3a48d',
      { w: 1.4 },
    ),
    l(170, 60, 290, -60, null, 4),
    l(222, 8, 242, -12, '#f3a48d', 6),
    t(-230, 96, 'volumique', 15),
    t(0, 96, 'surfacique', 15),
    t(230, 96, 'linéique', 15),
    t(-230, 126, '$dq = \\rho\\,d\\tau$', 18),
    t(0, 126, '$dq = \\sigma\\,dS$', 18),
    t(230, 126, '$dq = \\lambda\\,d\\ell$', 18),
  ]);
  aj('Électromagnétisme', 'MPIT', 'Surface de Gauss : sphère chargée', () => [
    sph(0, 0, 60, CH),
    ...[0, 72, 144, 216, 288].map(a => plus(...cs(0, 0, 32, a + 18))),
    co(arc(0, 0, 105, 0, 360, 24), { c: BL, w: 1.4 }),
    ...ray(0, 0, 105, 146, 8),
    ti(0, 0, ...cs(0, 0, 105, 22)),
    t(62, -10, '$r$', 16),
    ti(0, 0, ...cs(0, 0, 60, 250)),
    t(-28, 30, '$R$', 16),
    t(100, -126, '$\\vec{E}$', 17, RG),
    t(-120, 112, 'surface de Gauss', 14, BL),
    tg(180, -70, '$4\\pi r^2 E(r) = \\frac{Q_{int}}{\\epsilon_0}$', 19),
    g(290, 60, 190, 120, 'min(x; 1/x^2) | ', '0 ; 4 ; 0 ; 1,2', 'r/R', 'E'),
  ]);
  aj('Électromagnétisme', 'MPIT', 'Surface de Gauss : cylindre chargé', () => [
    mk('cyl3', { x: 0, y: 0, w2: 60, h: 240, plein: true, fond: CH, axe: true }),
    mk('cyl3', { x: 0, y: 0, w2: 160, h: 130, axe: false, c: BL, w: 1.4 }),
    v(80, -20, 60, 0, 'E', RG),
    v(80, 25, 60, 0, '', RG),
    v(-80, -20, -60, 0, '', RG),
    v(-80, 25, -60, 0, '', RG),
    d('cote', -160, 65, -160, -65, 'h'),
    d('cote', 0, 96, 80, 96, 'r'),
    tg(180, -30, '$2\\pi r h\\,E(r) = \\frac{Q_{int}}{\\epsilon_0}$', 19),
    tg(180, 20, 'flux nul à travers les deux bases', 14),
    tg(180, 44, 'longueur infinie : $E$ ne dépend que de $r$', 14),
  ]);
  aj('Électromagnétisme', 'MPIT', 'Surface de Gauss : plan chargé', () => [
    mk('plan3', { x: 0, y: 0, w2: 280, h: 90, lab: '\\sigma', fond: CH }),
    mk('cyl3', { x: 0, y: 0, w2: 70, h: 150, axe: false, c: BL, w: 1.4 }),
    v(0, -75, 0, -62, 'E', RG),
    v(0, 75, 0, 62, 'E', RG),
    d('cote', 60, 0, 60, -75, 'z'),
    tg(190, -40, '$2\\,S\\,E = \\frac{\\sigma S}{\\epsilon_0}$', 19),
    tg(190, 6, '$\\vec{E} = \\pm\\frac{\\sigma}{2\\epsilon_0}\\,\\vec{u}_z$', 19),
    tg(190, 46, 'flux nul à travers la surface latérale', 14),
  ]);
  aj('Électromagnétisme', 'MP', 'Dipôle dans un champ non uniforme', () => {
    const f = k => lin(-240, 240, 10).map(x => [x, k * (70 - x * 0.2)]);
    return [
      ...[-1.1, -0.55, 0, 0.55, 1.1].map(k => co(f(k), { c: RG, w: 1.3, fl: true })),
      l(-40, 24, 40, -12, null, 3),
      q(-40, 24, '-'),
      q(40, -12, '+'),
      v(40, -12, 84, -6, '\\,q\\vec{E}_+', VT, true),
      v(-40, 24, -52, -4, '\\,-q\\vec{E}_-', VT, true),
      v(-28, 60, 72, -32, 'p', BL),
      t(200, 76, 'champ plus fort', 14),
      t(-190, -30, 'champ plus faible', 14),
      t(0, 136, 'couple : le dipôle s’aligne sur $\\vec{E}$ ; résultante : il est attiré vers le champ fort', 14),
      t(0, 166, '$\\vec{\\Gamma} = \\vec{p}\\wedge\\vec{E}$ et $E_p = -\\vec{p}\\cdot\\vec{E}$', 18),
    ];
  });
  aj('Électromagnétisme', 'P', 'Dipôle induit et polarisabilité', () => [
    sph(-170, 0, 62, FR),
    q(-170, 0),
    t(-170, 90, 'sans champ', 15),
    ...[-80, -30, 30, 80].map(y => fl(20, y, 300, y, RG, 1.3)),
    el(140, 0, 150, 118, FR),
    q(160, 0),
    mk('charge', { x: 122, y: 0, lab: '-', nom: '' }),
    v(110, 42, 62, 0, 'p', BL),
    t(318, -80, '$\\vec{E}$', 17, RG),
    t(150, 106, 'le nuage électronique se décale', 14),
    t(0, 140, '$\\vec{p} = \\alpha\\,\\epsilon_0\\,\\vec{E}$', 19),
  ]);
  const mol = (x, y, a) => {
    const o = cs(x, y, 24, a),
      p = cs(x, y, 24, a + 180);
    return [l(...p, ...o, null, 8), q(...p, '-'), q(...o, '+')];
  };
  aj('Électromagnétisme', 'P', 'Interactions ion-molécule et molécule-molécule', () => [
    q(-250, 0, '+', '\\,'),
    sph(-250, 0, 20, null, { c: RG }),
    ...mol(-130, 0, 0),
    v(-154, 40, -56, 0, '', VT),
    d('cote', -250, -50, -130, -50, 'r'),
    t(-190, 80, 'ion et molécule polaire', 15),
    t(-190, 108, '$E_p \\propto -\\frac{1}{r^2}$', 18),
    ...mol(80, 0, 0),
    ...mol(220, 0, 0),
    v(108, 40, 36, 0, '', VT),
    v(192, 40, -36, 0, '', VT),
    d('cote', 80, -50, 220, -50, 'r'),
    t(150, 80, 'deux molécules (van der Waals)', 15),
    t(150, 108, '$E_p \\propto -\\frac{1}{r^6}$ en moyenne', 18),
  ]);
  aj('Électromagnétisme', 'I', 'Influence électrostatique', () => [
    sph(-190, 0, 46, CH),
    ...lin(0, 315, 7).map(a => plus(...cs(-190, 0, 32, a))),
    sph(70, 0, 80, '#e9edf0'),
    ...[130, 155, 180, 205, 230].map(a => moins(...cs(70, 0, 66, a))),
    ...[-50, -25, 0, 25, 50].map(a => plus(...cs(70, 0, 66, a))),
    t(70, 0, '$\\vec{E} = \\vec{0}$', 17),
    ...[-1, 0, 1].map(k =>
      co(
        [
          [-144, k * 14],
          [-80, k * 24],
          [-9 + Math.abs(k) * 7, k * 30],
        ],
        { c: RG, w: 1.4, fl: true },
      ),
    ),
    ...[-24, 0, 24].map(a => fl(...cs(70, 0, 81, a), ...cs(70, 0, 124, a), RG, 1.4)),
    t(-190, 72, 'corps chargé', 14),
    t(70, 104, 'conducteur neutre isolé', 14),
    t(-50, 140, 'les charges se séparent en surface, la charge totale reste nulle', 14),
  ]);
  aj('Électromagnétisme', 'I', 'Pouvoir des pointes', () => {
    const y = x =>
        x < -40
          ? 60 * Math.sqrt(Math.max(0, 1 - ((x + 100) / 90) ** 2))
          : 60 * Math.sqrt(1 - (60 / 90) ** 2) * ((110 - x) / 150) ** 1.4,
      X = [-190, -182, -160, -130, -100, -70, -40, 0, 40, 80, 110];
    return [
      po(
        [
          ...X.map(x => [x, -y(x)]),
          ...X.slice(1, -1)
            .reverse()
            .map(x => [x, y(x)]),
        ],
        '#e9edf0',
        { forme: 'arrondie' },
      ),
      ...[-120, -60].flatMap(x => [plus(x, -y(x) + 14), plus(x, y(x) - 14)]),
      ...[60, 78, 94].map(x => plus(x, 0)),
      ...[-34, -17, 0, 17, 34].map(a => fl(...cs(104, 0, 14, a), ...cs(104, 0, 84, a), RG)),
      ...[110, 145, 180, 215, 250].map(a =>
        fl(-100 + 100 * Math.cos(rad(a)), -70 * Math.sin(rad(a)), -100 + 128 * Math.cos(rad(a)), -96 * Math.sin(rad(a)), RG),
      ),
      t(-100, 0, 'même potentiel $V$', 15),
      t(150, 86, 'champ intense près de la pointe', 14),
      t(
        0,
        126,
        '$E = \\frac{\\sigma}{\\epsilon_0}$ au bord du conducteur, avec $\\sigma$ plus grand là où le rayon de courbure est petit',
        14,
      ),
    ];
  });
  aj('Électromagnétisme', 'I', 'Condensateur avec isolant : polarisation', () => [
    d('plaque', -120, -90, -120, 90, '', { sg: '+' }),
    d('plaque', 120, -90, 120, 90, '', { sg: '-' }),
    re(0, 0, 180, 170, '#fff8ea', { c: ORA }),
    ...[-56, 0, 56].flatMap(y =>
      [-55, 0, 55].flatMap(x => [el(x, y, 42, 20, '#ffffff', { w: 1.3 }), moins(x - 11, y), plus(x + 11, y)]),
    ),
    v(-60, -116, 120, 0, 'E', RG, true),
    v(-36, 112, 72, 0, 'P', ORA),
    d('cote', -114, 166, 114, 166, 'e'),
    t(0, 198, '$C = \\frac{\\epsilon_0\\epsilon_r S}{e}$ : l’isolant multiplie la capacité par $\\epsilon_r$', 16),
  ]);
  aj('Électromagnétisme', 'MPI', 'Champ de gravitation d’un astre : analogie de Gauss', () => [
    sph(-140, 0, 60, '#cfe3f6'),
    t(-140, 0, '$M$', 18),
    co(arc(-140, 0, 110, 0, 360, 24), { c: BL, w: 1.4 }),
    ...lin(0, 315, 7).map(a => fl(...cs(-140, 0, 112, a), ...cs(-140, 0, 72, a), RG)),
    t(-236, -86, '$\\vec{G}$', 18, RG),
    ...[
      ['électrostatique', 'gravitation'],
      ['$q$', '$m$'],
      ['$\\frac{1}{4\\pi\\epsilon_0}$', '$-G$'],
      ['$\\vec{E}$', '$\\vec{G}$'],
      ['$\\frac{Q_{int}}{\\epsilon_0}$', '$-4\\pi G M_{int}$'],
    ].flatMap(([a, b], i) => [t(90, -92 + i * 44, a, i ? 18 : 15), t(230, -92 + i * 44, b, i ? 18 : 15)]),
    l(20, -70, 300, -70, GRI, 1),
    l(160, -106, 160, 104, GRI, 1),
    t(40, 140, '$4\\pi r^2 G(r) = -4\\pi G M_{int}$', 18),
  ]);
  /* Magnétostatique */
  aj('Électromagnétisme', 'MPIT', 'Contour d’Ampère : fil rectiligne', () => [
    mk('filI', { x: 0, y: 0 }),
    tn(0, 0, 95, 10, 350, '', BL),
    v(...cs(0, 0, 95, 45), -52, -52, 'B', RG, true),
    v(...cs(0, 0, 95, 225), 52, 52, 'B', RG, true),
    ti(0, 0, ...cs(0, 0, 95, 200)),
    t(-48, 4, '$r$', 16),
    t(-90, 124, 'contour orienté', 14, BL),
    tg(150, -20, '$2\\pi r\\,B(r) = \\mu_0 I$', 19),
    tg(150, 24, '$\\vec{B} = \\frac{\\mu_0 I}{2\\pi r}\\,\\vec{u}_\\theta$', 19),
  ]);
  aj('Électromagnétisme', 'MPI', 'Contour d’Ampère : câble épais', () => [
    sph(-60, 0, 80, '#f6e3c5'),
    ...[0, 60, 120, 180, 240, 300].map(a => out(...cs(-60, 0, 52, a).map(Math.round))),
    out(-60, 0),
    tn(-60, 0, 30, 20, 340, '', BL),
    tn(-60, 0, 118, 20, 340, '', BL),
    t(-60, 140, 'un contour dedans, un contour dehors', 14),
    g(220, 0, 230, 170, 'min(x; 1/x) | ', '0 ; 4 ; 0 ; 1,2', 'r/R', 'B'),
    t(220, 110, '$r < R$ : $B = \\frac{\\mu_0 I r}{2\\pi R^2}$', 16),
    t(220, 146, '$r > R$ : $B = \\frac{\\mu_0 I}{2\\pi r}$', 16),
  ]);
  aj('Électromagnétisme', 'MPIT', 'Contour d’Ampère : solénoïde infini', () => [
    mk('solC', { x: 0, y: 0, w2: 380, h: 100, sp: 19 }),
    d('axe', -210, 0, 210, 0),
    co(
      [
        [-60, 0],
        [60, 0],
        [60, -92],
        [-60, -92],
        [-60, -2],
      ],
      { forme: 'droite', c: BL, fl: true },
    ),
    d('cote', -60, 20, 60, 20, '\\ell'),
    v(-170, 20, 70, 0, 'B', RG),
    t(0, -112, '$\\vec{B} = \\vec{0}$ dehors', 15),
    t(0, 92, '$B\\,\\ell = \\mu_0\\,n\\,\\ell\\,I$, donc $B = \\mu_0\\,n\\,I$', 19),
    t(0, 124, '$n$ : nombre de spires par mètre', 14),
  ]);
  aj('Électromagnétisme', 'SCT', 'Champ magnétique terrestre', () => [
    ...[1, 1.5, 2.2].flatMap(k =>
      [-1, 1].map(s => {
        const P = lin(26, 154, 16).map(a => {
          const r = 84 * k * Math.sin(rad(a)) ** 2 + 26,
            u = rad(a);
          return [s * r * Math.sin(u), r * Math.cos(u)];
        });
        return co(P, { c: RG, w: 1.3, fl: true });
      }),
    ),
    sph(0, 0, 70, '#cfe3f6'),
    po(
      [
        [-9, -36],
        [9, -36],
        [9, 0],
        [-9, 0],
      ],
      FR,
    ),
    po(
      [
        [-9, 0],
        [9, 0],
        [9, 36],
        [-9, 36],
      ],
      '#f7cfc4',
    ),
    t(0, -18, 'S', 14),
    t(0, 18, 'N', 14),
    l(24, 130, -24, -130, GRI, 1.3, 'mixte'),
    t(-46, -132, 'pôle nord géographique', 13),
    tg(270, -60, 'champ proche de celui d’un dipôle', 15),
    tg(270, -34, 'environ $5\\cdot10^{-5}\\ T$ en France', 15),
    tg(270, -8, 'écart de 11° environ entre les deux axes', 15),
    tg(270, 18, 'le pôle nord attire le « nord »', 15),
    tg(270, 40, 'des boussoles : c’est un pôle sud', 15),
  ]);
  aj('Électromagnétisme', 'I', 'Domaines magnétiques d’un ferromagnétique', () => {
    const dom = (x, A) => [
      re(x, 0, 150, 120, '#f4f6f8'),
      ...[
        [-37, -30],
        [37, -30],
        [-37, 30],
        [37, 30],
      ].flatMap(([a, b], i) => {
        const u = rad(A[i]);
        return [fl(x + a - 20 * Math.cos(u), b + 20 * Math.sin(u), x + a + 20 * Math.cos(u), b - 20 * Math.sin(u), BL, 2.4)];
      }),
      l(x, -60, x, 60, GRI, 1.4),
      l(x - 75, 0, x + 75, 0, GRI, 1.4),
    ];
    return [
      ...dom(-200, [0, 180, 90, 270]),
      ...dom(0, [0, 20, 40, -30]),
      ...dom(200, [0, 0, 0, 0]),
      v(-35, -82, 70, 0, 'H', RG, true),
      v(140, -82, 120, 0, 'H', RG, true),
      t(-200, 84, 'au repos : $\\vec{M} = \\vec{0}$ en moyenne', 14),
      t(0, 84, 'champ modéré', 14),
      t(200, 84, 'saturation', 14),
    ];
  });
  aj('Électromagnétisme', '', 'Spectromètre de masse', () => [
    sph(-300, 0, 20, '#fff3c4'),
    t(-300, 40, 'source', 14),
    l(-230, -60, -230, -8, null, 4),
    l(-230, 8, -230, 60, null, 4),
    l(-130, -60, -130, -8, null, 4),
    l(-130, 8, -130, 60, null, 4),
    fl(-280, 0, -130, 0, RG),
    t(-180, -76, 'accélération sous $U$', 14),
    re(-17, 110, 214, 240, '#eef4fb', { c: BL, w: 1.3 }),
    ...[-100, -45, 10, 65].flatMap(x => [14, 206].map(y => out(x, y))),
    co(arc(-130, 70, 70, 90, -90, 12), { c: RG, fl: true }),
    co(arc(-130, 98, 98, 90, -90, 12), { c: ORA, fl: true }),
    l(-130, 120, -130, 216, null, 5),
    t(-190, 170, 'détecteur', 14),
    t(-94, 92, '$m_1$', 15, RG),
    t(-14, 92, '$m_2 > m_1$', 15, ORA),
    t(74, 110, '$\\vec{B}$', 17),
    tg(120, 40, '$R = \\frac{mv}{qB} = \\frac{1}{B}\\sqrt{\\frac{2mU}{q}}$', 19),
    tg(120, 90, 'les ions les plus lourds', 14),
    tg(120, 110, 'décrivent les plus grands cercles', 14),
  ]);
  aj('Électromagnétisme', 'SCT', 'Champ tournant créé par trois bobines', () => [
    ...[0, 120, 240].flatMap((a, i) => {
      const p = cs(-130, 0, 110, a);
      return [
        po(TRA.rr(...p, 26, 56, a), '#f6c98a'),
        t(...cs(-130, 0, 146, a), `$i_${i + 1}$`, 16),
        ti(-130, 0, ...cs(-130, 0, 96, a)),
      ];
    }),
    v(-130, 0, ...[62 * Math.cos(rad(50)), -62 * Math.sin(rad(50))], 'B', RG, true),
    tn(-130, 0, 74, 60, 110, '\\omega', RG),
    mk('graphe', {
      x: 180,
      y: 0,
      w2: 280,
      h: 170,
      cb: 'cos(x) | i_1\ncos(x-2,094) | i_2\ncos(x-4,189) | i_3',
      bo: '0 ; 9 ; -1,2 ; 1,4',
      X: '\\omega t',
      Y: 'i',
    }),
    t(0, 176, 'trois courants déphasés de $\\frac{2\\pi}{3}$ : champ de norme constante, tournant à $\\omega$', 16),
  ]);
  aj('Électromagnétisme', 'SCTI', 'Bobines couplées : inductance mutuelle', () => [
    mk('solen', { x: -230, y: -70, w2: 100, h: 60, sp: 7, c: BL }),
    mk('solen', { x: -90, y: -70, w2: 100, h: 60, sp: 7, c: RG }),
    ...[-14, 0, 14].map(y => fl(-300, -70 + y, -20, -70 + 1.4 * y, GRI, 1.2)),
    t(-160, -122, 'une partie du flux de la bobine 1 traverse la bobine 2', 14),
    mk('borne', { x: 90, y: -110 }),
    d('L', 90, -110, 90, 10, 'L_1', { side: true }),
    mk('borne', { x: 90, y: 10 }),
    d('L', 190, -110, 190, 10, 'L_2'),
    mk('borne', { x: 190, y: -110 }),
    mk('borne', { x: 190, y: 10 }),
    co(
      [
        [104, -10],
        [140, 14],
        [176, -10],
      ],
      { c: GRI, w: 1.4 },
    ),
    t(140, 26, '$M$', 16),
    pt(104, -92, '', 5),
    pt(176, -92, '', 5),
    t(-40, 72, '$u_1 = L_1\\frac{di_1}{dt}+M\\frac{di_2}{dt}$', 18),
    t(-40, 116, '$u_2 = L_2\\frac{di_2}{dt}+M\\frac{di_1}{dt}$', 18),
    t(-40, 156, 'couplage parfait : $M^2 = L_1 L_2$', 15),
  ]);
  aj('Électromagnétisme', 'SCI', 'Haut-parleur électrodynamique', () => [
    re(-100, 0, 40, 180, '#dfe5ea'),
    re(-30, -76, 100, 28, '#f7cfc4'),
    re(-30, 76, 100, 28, '#f7cfc4'),
    re(-20, 0, 120, 48, '#dfe5ea'),
    re(34, -58, 28, 64, '#dfe5ea'),
    re(34, 58, 28, 64, '#dfe5ea'),
    l(24, -25, 100, -25, ORA, 2),
    l(24, 25, 100, 25, ORA, 2),
    ...[26, 34, 42].flatMap(x => [sph(x, -25, 3.5, '#f6c98a', { c: ORA, w: 1 }), sph(x, 25, 3.5, '#f6c98a', { c: ORA, w: 1 })]),
    l(100, -25, 170, -105, null, 3),
    l(100, 25, 170, 105, null, 3),
    co(
      [
        [170, -105],
        [176, -116],
        [184, -106],
        [190, -116],
      ],
      { w: 2 },
    ),
    co(
      [
        [170, 105],
        [176, 116],
        [184, 106],
        [190, 116],
      ],
      { w: 2 },
    ),
    l(48, -90, 190, -128, GRI, 3),
    l(48, 90, 190, 128, GRI, 3),
    v(100, 0, 74, 0, 'F', RG),
    t(-30, -76, 'aimant', 14),
    t(-10, 0, 'noyau', 14),
    tg(196, -70, 'membrane', 15),
    tg(200, 116, 'suspension : raideur $k$', 14),
    tg(200, -128, 'châssis', 14),
    t(76, 42, 'bobine', 13, ORA),
    t(40, 164, '$\\vec{F} = i\\,\\ell B\\,\\vec{u}_x$ et $e = -\\ell B\\,v$', 18),
  ]);
  aj('Électromagnétisme', 'SCI', 'Haut-parleur : circuit électrique équivalent', () => [
    mk('borne', { x: -260, y: -70 }),
    mk('borne', { x: -260, y: 70 }),
    d('tension', -280, 60, -280, -60, 'u'),
    d('R', -260, -70, -160, -70, 'R', { i: 'i' }),
    d('L', -160, -70, -60, -70, 'L'),
    ...fi([-60, -70], [0, -70], [100, -70], [200, -70]),
    ...fi([-260, 70], [0, 70], [100, 70], [200, 70]),
    d('Cc', 0, -70, 0, 70, 'C_m'),
    d('L', 100, -70, 100, 70, 'L_m'),
    d('R', 200, -70, 200, 70, 'R_m'),
    ti(-40, -110, -40, 96),
    t(-150, -112, 'partie électrique', 14),
    t(110, -112, 'mouvement de la membrane', 14),
    t(-10, 124, '$C_m = \\frac{m}{(\\ell B)^2}$, $L_m = \\frac{(\\ell B)^2}{k}$, $R_m = \\frac{(\\ell B)^2}{\\alpha}$', 18),
  ]);
  aj('Électromagnétisme', 'SCTI', 'Plaque à induction', () => [
    re(0, -70, 280, 20, '#aab4bd'),
    l(-140, -80, -140, -150, null, 4),
    l(140, -80, 140, -150, null, 4),
    re(0, -115, 272, 66, '#cfe3f6', { c: '#cfe3f6' }),
    re(0, -46, 360, 14, '#eef4fb'),
    ...[-105, -80, -55].map(x => out(x, 0)),
    ...[55, 80, 105].map(x => inn(x, 0)),
    ...[-1, 1].flatMap(s => [
      co(arc(s * 80, 0, 62, 0, 360, 18, 66), { c: BL, w: 1.3 }),
      co(arc(s * 80, 0, 44, 0, 360, 18, 30), { c: BL, w: 1.3 }),
    ]),
    t(0, -115, 'casserole', 15),
    tg(190, -70, 'fond métallique : courants', 14, RG),
    tg(190, -50, 'de Foucault, effet Joule', 14, RG),
    inn(-90, -70),
    out(90, -70),
    tg(190, -22, 'vitrocéramique isolante', 14),
    tg(190, 6, 'bobine, courant à 20 kHz et plus', 14),
    t(0, 96, 'le champ variable de la bobine chauffe directement le fond', 14),
  ]);
  aj('Électromagnétisme', 'SCT', 'Carte RFID : alimentation par induction', () => [
    d('E', -250, 60, -250, -60, '', { u: 'e(t)', side: true }),
    ...fi([-250, -60], [-160, -60]),
    d('L', -160, -60, -160, 60, 'L_1', { side: true }),
    ...fi([-250, 60], [-160, 60]),
    ...[-26, 0, 26].map(y => fl(-130, y, -40, y, BL, 1.4)),
    d('L', -10, 60, -10, -60, 'L_2', { side: true }),
    ...fi([-10, -60], [70, -60], [170, -60]),
    ...fi([-10, 60], [70, 60], [170, 60]),
    d('Cc', 70, -60, 70, 60, 'C'),
    d('R', 170, -60, 170, 60, '\\text{puce}'),
    t(-205, 96, 'lecteur', 15),
    t(80, 96, 'carte, sans pile', 15),
    t(-85, -56, '$\\vec{B}(t)$', 17, BL),
    t(-20, 134, 'accord : $\\omega_0 = \\frac{1}{\\sqrt{L_2 C}}$', 17),
  ]);
  aj('Électromagnétisme', 'I', 'Feuilletage d’un noyau de fer', () => {
    const b = (x, w, h, k) =>
      co(
        [
          [x, h * k],
          [x - w * k, 0],
          [x, -h * k],
          [x + w * k, 0],
          [x, h * k],
        ],
        { c: RG, w: 1.6, fl: true },
      );
    return [
      re(-150, 0, 150, 170, '#dfe5ea'),
      ...[0.88, 0.6, 0.32].map(k => b(-150, 75, 85, k)),
      ...[0, 1, 2, 3, 4].flatMap(i => [re(75 + i * 34, 0, 26, 170, '#dfe5ea'), b(75 + i * 34, 13, 85, 0.8)]),
      out(-150, 0),
      t(-128, -14, '$\\vec{B}$', 16),
      t(-150, 112, 'massif : grandes boucles', 14),
      t(143, 112, 'feuilleté : petites boucles', 14),
      t(0, 148, 'pertes par courants de Foucault proportionnelles à $e^2$, $e$ : épaisseur des tôles', 15),
    ];
  });
  aj('Électromagnétisme', 'MP', 'Vecteur de Poynting : condensateur en charge', () => [
    re(0, -60, 240, 14, CH),
    re(0, 60, 240, 14, FR),
    fl(0, -130, 0, -68, null),
    l(0, 68, 0, 130),
    t(16, -110, '$i$', 17),
    ...[-80, -40, 40, 80].map(x => fl(x, -50, x, 50, RG)),
    t(0, 0, '$\\vec{E}$', 18, RG),
    out(104, 0),
    inn(-104, 0),
    t(104, 26, '$\\vec{B}$', 16, BL),
    v(205, 0, -76, 0, '\\vec{\\Pi}', VT),
    v(-205, 0, 76, 0, '\\vec{\\Pi}', VT),
    t(0, 158, 'l’énergie entre par les côtés, pas par les fils', 15),
    t(0, 188, '$\\vec{\\Pi} = \\frac{\\vec{E}\\wedge\\vec{B}}{\\mu_0}$', 18),
  ]);
  aj('Électromagnétisme', 'MP', 'Vecteur de Poynting : fil résistif', () => [
    re(0, 0, 360, 60, '#f6e3c5'),
    v(-150, 0, 80, 0, '\\vec{j}', ORA, true),
    v(20, 0, 90, 0, 'E', RG, true),
    ...[-120, 0, 120].flatMap(x => [out(x, -46), inn(x, 46)]),
    t(148, -46, '$\\vec{B}$', 16),
    v(-60, -100, 0, 58, '\\vec{\\Pi}', VT),
    v(60, -100, 0, 58, '\\vec{\\Pi}', VT),
    v(-60, 100, 0, -58, '\\vec{\\Pi}', VT),
    v(60, 100, 0, -58, '\\vec{\\Pi}', VT),
    t(0, 130, 'flux entrant de $\\vec{\\Pi}$ = puissance dissipée par effet Joule : $R\\,I^2$', 16),
  ]);
  aj('Électromagnétisme', 'MP', 'Vecteur de Poynting : solénoïde', () => [
    mk('solC', { x: 0, y: 0, w2: 340, h: 130, sp: 17 }),
    v(-60, 0, 120, 0, 'B', BL),
    ...[-110, 110].flatMap(x => [inn(x, -34), out(x, 34)]),
    t(138, -34, '$\\vec{E}$', 16, RG),
    v(0, -122, 0, 46, '\\vec{\\Pi}', VT),
    v(0, 122, 0, -46, '\\vec{\\Pi}', VT),
    t(0, 152, 'courant croissant : l’énergie magnétique entre par la surface latérale', 15),
    t(0, 182, '$\\vec{E}$ est orthoradial, créé par la variation de $\\vec{B}$', 14),
  ]);
  aj('Électromagnétisme', 'MPI', 'Courant de déplacement : contour autour d’un condensateur', () => [
    l(-240, 0, -40, 0, null, 2.4),
    l(60, 0, 240, 0, null, 2.4),
    d('plaque', -40, -80, -40, 80, ''),
    d('plaque', 60, -80, 60, 80, '', { sg: '-' }),
    ...[-50, 0, 50].map(y => fl(-30, y, 50, y, RG)),
    t(10, -20, '$\\vec{E}(t)$', 16, RG),
    el(-140, 0, 40, 150, '#dbe9f6', { c: BL }),
    co(
      [
        [-140, -75],
        [-30, -110],
        [6, -60],
        [14, 0],
        [6, 60],
        [-30, 110],
        [-140, 75],
      ],
      { c: ORA, w: 1.6 },
    ),
    t(-215, -16, '$i(t)$', 16),
    t(-216, 98, '$S_1$, traversée par $i$', 14, BL),
    t(20, 128, '$S_2$, traversée par $\\vec{j}_D$', 14, ORA),
    t(
      0,
      162,
      '$\\vec{j}_D = \\epsilon_0\\frac{\\partial\\vec{E}}{\\partial t}$ : même résultat avec les deux surfaces du contour',
      16,
    ),
  ]);
  /* Ondes */
  aj('Ondes', 'P', 'Onde longitudinale dans une tige', () => [
    re(0, -80, 420, 44, '#e9edf0'),
    re(0, -80, 60, 44, '#cfe3f6', { c: BL }),
    t(-42, -42, '$x$', 16),
    t(62, -42, '$x+dx$', 16),
    t(-240, -80, 'repos', 14),
    re(0, 40, 420, 44, '#e9edf0'),
    re(28, 40, 74, 44, '#cfe3f6', { c: BL }),
    ti(-30, -58, -30, 92),
    ti(30, -58, 30, 92),
    v(-9, 40, -56, 0, '\\,F(x)', RG, true),
    v(65, 40, 72, 0, '\\,F(x+dx)', RG),
    d('cote', -30, 84, -9, 84, ''),
    t(-20, 104, '$\\xi(x,t)$', 16),
    d('cote', 30, 84, 65, 84, ''),
    t(66, 104, '$\\xi(x+dx,t)$', 16),
    t(0, 144, '$F = E\\,S\\,\\frac{\\partial\\xi}{\\partial x}$ et $c = \\sqrt{\\frac{E}{\\mu}}$', 18),
  ]);
  aj('Ondes', 'P', 'Tranche de fluide en acoustique', () => [
    re(0, 0, 420, 90, '#eef4fb'),
    re(0, 0, 60, 90, '#cfe3f6', { c: BL }),
    v(-120, 0, 90, 0, '', RG),
    t(-82, -24, '$P(x)\\,S$', 16, RG),
    v(140, 0, -110, 0, '', RG),
    t(100, -24, '$P(x+dx)\\,S$', 16, RG),
    t(-30, 62, '$x$', 16),
    t(38, 62, '$x+dx$', 16),
    fl(-18, -28, 18, -28, VT),
    t(0, -60, '$\\vec{v}(x,t)$', 16, VT),
    t(0, 102, '$\\mu_0\\frac{\\partial v}{\\partial t} = -\\frac{\\partial p}{\\partial x}$', 18),
    t(
      0,
      150,
      '$\\frac{\\partial^2 p}{\\partial x^2} = \\frac{1}{c^2}\\frac{\\partial^2 p}{\\partial t^2}$ avec $c = \\frac{1}{\\sqrt{\\mu_0\\chi_S}}$',
      18,
    ),
  ]);
  aj('Ondes', 'P', 'Onde sphérique : décroissance en 1/r', () => [
    ...[30, 60, 90, 120].map((r, i) => sph(-150, 0, r, null, { c: BL, w: 2.4 - 0.5 * i })),
    pt(-150, 0, 'S', 9),
    ...ray(-150, 0, 122, 148, 8, RG, 22.5),
    g(150, -10, 270, 190, 'cos(6*x)/x | p\n1/x | | tirets\n-1/x | | tirets', '0,7 ; 7 ; -1,3 ; 1,4', 'r', 'p(r)'),
    t(0, 170, 'amplitude en $\\frac{1}{r}$, intensité en $\\frac{1}{r^2}$ : la puissance se répartit sur $4\\pi r^2$', 16),
  ]);
  aj('Ondes', 'MPI', 'Effet de peau dans un métal', () => [
    re(100, 0, 300, 190, '#f6e3c5', { c: '#f6e3c5' }),
    l(-50, -95, -50, 95, null, 2.6),
    co(
      lin(-220, -50, 34).map(x => [x, -56 * Math.cos((x + 50) / 13)]),
      { c: RG },
    ),
    co(
      lin(-50, 240, 40).map(x => [x, -56 * Math.exp(-(x + 50) / 50) * Math.cos((x + 50) / 50)]),
      { c: RG },
    ),
    co(
      lin(-50, 240, 16).map(x => [x, -56 * Math.exp(-(x + 50) / 50)]),
      { c: GRI, w: 1.3 },
    ),
    d('axe', -230, 0, 262, 0),
    d('cote', -50, 60, 0, 60, '\\delta'),
    ti(0, -30, 0, 70),
    t(-150, -84, 'vide', 15),
    t(130, -78, 'métal de conductivité $\\gamma$', 15),
    t(10, 126, '$\\delta = \\sqrt{\\frac{2}{\\mu_0\\gamma\\omega}}$', 19),
    t(10, 162, 'cuivre : 9 mm à 50 Hz, 66 µm à 1 MHz', 14),
  ]);
  aj('Ondes', 'MI', 'Réflexion sur un métal parfait : onde stationnaire', () => [
    re(165, 0, 50, 200, '#dfe5ea'),
    l(140, -100, 140, 100, null, 3),
    ...[1, 0.55, -0.55, -1].map((k, i) =>
      co(
        lin(-240, 140, 48).map(x => [x, -62 * k * Math.sin(((140 - x) * Math.PI) / 95)]),
        { c: RG, w: i % 3 ? 1.1 : 2 },
      ),
    ),
    ...[1, -1].map(k =>
      co(
        lin(-240, 140, 48).map(x => [x, -40 * k * Math.cos(((140 - x) * Math.PI) / 95)]),
        { c: BL, w: 1.2 },
      ),
    ),
    d('axe', -250, 0, 140, 0),
    d('cote', -50, 84, 45, 84, '\\lambda/2'),
    v(-230, -92, 60, 0, '\\vec{k}_i', VT, true),
    v(-70, -92, -60, 0, '\\vec{k}_r', VT, true),
    tg(204, -40, '$\\vec{E}$ : nœud sur le métal', 15, RG),
    tg(204, -12, '$\\vec{B}$ : ventre sur le métal', 15, BL),
    tg(204, 22, 'métal parfait :', 15),
    tg(204, 44, '$\\vec{E} = \\vec{0}$ à l’intérieur', 15),
  ]);
  aj('Ondes', 'MI', 'Cavité à une dimension : modes propres', () => [
    ...[1, 2, 3].flatMap(n => {
      const y = -110 + (n - 1) * 100;
      return [
        ...[1, -1].map(k =>
          co(
            lin(-150, 150, 36).map(x => [x, y - 34 * k * Math.sin((n * Math.PI * (x + 150)) / 300)]),
            { c: RG, w: 1.7 },
          ),
        ),
        ti(-150, y, 150, y),
        t(236, y, `$f_${n} = ${n > 1 ? n : ''}\\frac{c}{2L}$`, 17),
        t(-200, y, `$n = ${n}$`, 16),
      ];
    }),
    re(-160, -10, 20, 290, '#dfe5ea'),
    re(160, -10, 20, 290, '#dfe5ea'),
    d('cote', -150, 158, 150, 158, 'L'),
    t(0, 184, '$L = n\\,\\frac{\\lambda}{2}$ : le champ électrique s’annule sur les deux métaux', 16),
  ]);
  aj('Ondes', 'MP', 'Indicatrice de rayonnement en perspective', () => {
    const P = f =>
      lin(0, 180, 16).map(h => {
        const u = rad(h),
          r = 150 * Math.sin(u) ** 2;
        return [r * Math.sin(u) * Math.cos(f), r * Math.sin(u) * Math.sin(f) * 0.36 - r * Math.cos(u)];
      });
    return [
      ...lin(0, 330, 11).map(a => co(P(rad(a)), { c: Math.sin(rad(a)) < -0.01 ? '#a9c4ee' : BL, w: 1.3 })),
      co(arc(0, 0, 150, 0, 360, 24, 54), { c: BL, w: 1.6 }),
      fl(0, 100, 0, -120, null),
      t(14, -116, '$z$', 16),
      v(0, 26, 0, -52, 'p', RG, true),
      ti(0, 0, 118, -78, ORA),
      an(0, 0, 33.5, 90, '\\theta', 40),
      t(0, 128, 'rayon proportionnel à la puissance émise dans la direction : $\\text{sin}^2\\theta$', 15),
      t(0, 154, 'rien sur l’axe du dipôle, maximum dans le plan perpendiculaire', 14),
    ];
  });
  aj('Ondes', 'M', 'Diffusion par une molécule : bleu du ciel', () => [
    sph(-250, -90, 30, '#ffe08a'),
    fl(-210, -72, -20, -8, GRI, 3),
    t(-120, -66, 'lumière blanche', 14),
    sph(0, 0, 14, '#cfe3f6'),
    ...[30, 80, 130, 200, 250, 300].map(a => fl(...cs(0, 0, 20, a), ...cs(0, 0, 66, a), BL)),
    fl(20, 6, 210, 70, ORA, 3),
    t(200, 90, 'lumière transmise, plus rouge', 14, ORA),
    t(60, -84, 'lumière diffusée, plus bleue', 14, BL),
    t(-50, 28, 'molécule', 13),
    g(330, -20, 190, 150, '(4/x)^4 | ', '4 ; 7,5 ; 0 ; 1,15', '\\lambda', 'P_{diff}'),
    t(
      60,
      130,
      '$P_{diff} \\propto \\omega^4 \\propto \\frac{1}{\\lambda^4}$ : le bleu est diffusé environ 5 fois plus que le rouge',
      16,
    ),
  ]);
  /* Quantique et statistique */
  const alea = i => fr(Math.sin(i * 12.9898) * 43758.5453);
  aj('Quantique', 'SCMP', 'Interférences particule par particule', () => {
    const e = (x, n, nom) => {
      const P = [];
      for (let i = 1; P.length < n; i++) {
        const u = alea(i + n * 7);
        if (alea(i * 5 + 3) < Math.cos(3.5 * Math.PI * (u - 0.5)) ** 2 * Math.exp(-(((u - 0.5) / 0.36) ** 2)))
          P.push(sph(Math.round(x - 75 + 150 * u), Math.round(-66 + 132 * alea(i + 900)), 1.5, BL, { c: BL, w: 1 }));
      }
      return [re(x, 0, 160, 150, '#f4f6f8'), ...P, t(x, 96, nom, 15)];
    };
    return [
      ...e(-190, 12, 'quelques impacts'),
      ...e(0, 60, 'des dizaines'),
      ...e(190, 170, 'des centaines'),
      t(0, 128, 'chaque particule donne un seul impact ; les franges apparaissent en les accumulant', 15),
      t(0, 156, 'densité de probabilité : $|\\psi_1+\\psi_2|^2$', 17),
    ];
  });
  aj('Quantique', 'MP', 'Paquet d’ondes d’une particule libre', () => [
    g(
      0,
      0,
      440,
      200,
      'exp(-(x-2)^2/0,8)*cos(12*x) | t_1\n0,62*exp(-(x-9)^2/2,2)*cos(12*x) | t_2\nexp(-(x-2)^2/0,8) | | tirets\n0,62*exp(-(x-9)^2/2,2) | | tirets',
      '0 ; 13 ; -1,2 ; 1,3',
      'x',
      '\\text{Re}(\\psi)',
    ),
    v(-60, -76, 110, 0, '\\vec{v}_g', VT, true),
    t(0, 128, '$v_g = \\frac{d\\omega}{dk} = \\frac{\\hbar k_0}{m} = 2\\,v_\\varphi$ : vitesse de la particule', 17),
    t(0, 160, '$\\Delta x\\,\\Delta p_x \\geq \\frac{\\hbar}{2}$ : le paquet s’étale en avançant', 16),
  ]);
  aj('Thermodynamique', 'M', 'Atmosphère isotherme et facteur de Boltzmann', () => {
    const P = [];
    for (let i = 1; P.length < 90; i++) {
      const h = -0.38 * Math.log(1 - alea(i));
      if (h < 1) P.push(sph(Math.round(-220 + 130 * alea(i + 300)), Math.round(95 - 200 * h), 3, BL, { c: BL, w: 1 }));
    }
    return [
      re(-155, -5, 150, 210, '#f4f6f8'),
      ...P,
      d('sol', -240, 100, -70, 100),
      fl(-250, 100, -250, -120),
      t(-264, -112, '$z$', 16),
      v(-60, -60, 0, 60, 'g', VT, true),
      g(130, 0, 250, 190, 'exp(-x) | \ntangente 1 @ 0', '0 ; 4,5 ; 0 ; 1,2', 'z/H', 'n^*/n_0^*'),
      t(0, 146, '$n^*(z) = n_0^*\\,\\exp\\left(-\\frac{mgz}{k_B T}\\right)$ avec $H = \\frac{k_B T}{mg} \\simeq 8\\ km$', 17),
    ];
  });
  aj('Thermodynamique', 'M', 'Système à deux niveaux : populations et énergie', () => [
    l(-300, 50, -190, 50, null, 3),
    l(-300, -40, -190, -40, null, 3),
    ...[-285, -265, -245, -225, -205].map(x => sph(x, 42, 5, BL, { c: BL })),
    ...[-265, -225].map(x => sph(x, -48, 5, BL, { c: BL })),
    d('cote', -170, 50, -170, -40, '2\\epsilon'),
    t(-245, 70, '$-\\epsilon$', 16),
    t(-245, -68, '$+\\epsilon$', 16),
    g(
      10,
      0,
      220,
      180,
      '1/(1+exp(-2/x)) | N_1/N\n1/(1+exp(2/x)) | N_2/N\n0,5+0*x | | tirets',
      '0,02 ; 5 ; 0 ; 1,15',
      'k_BT/\\epsilon',
      ' \\,N_i/N',
    ),
    g(290, 0, 200, 180, '-th(1/x) | ', '0,02 ; 5 ; -1,15 ; 0,3', 'k_BT/\\epsilon', '\\langle E\\rangle/N\\epsilon'),
    t(
      20,
      126,
      '$\\frac{N_2}{N_1} = \\exp\\left(-\\frac{2\\epsilon}{k_B T}\\right)$ et $\\langle E\\rangle = -N\\epsilon\\,\\text{th}\\left(\\frac{\\epsilon}{k_B T}\\right)$',
      17,
    ),
  ]);
  aj('Thermodynamique', 'M', 'Capacité thermique selon la température', () => [
    g(
      -160,
      0,
      270,
      190,
      'ligne : (1 ; 1,5) (1,6 ; 1,5) (2 ; 1,6) (2,3 ; 2) (2,6 ; 2,42) (3 ; 2,5) (3,6 ; 2,5) (4,1 ; 2,6) (4,4 ; 3) (4,7 ; 3,4) (5,1 ; 3,5) (5,6 ; 3,5) | ',
      '0,8 ; 6 ; 0 ; 4',
      '\\log T',
      'C_{Vm}/R',
    ),
    t(-236, 26, 'translation : 3/2', 13),
    t(-130, 0, 'rotation : 5/2', 13),
    t(-60, -92, 'vibration : 7/2', 13),
    g(170, 0, 250, 190, '3*(1/x)^2*exp(1/x)/(exp(1/x)-1)^2 | \n3+0*x | | tirets', '0,03 ; 2 ; 0 ; 4', 'T/\\theta_E', 'C_m/R'),
    t(-160, 122, 'gaz diatomique', 15),
    t(170, 122, 'solide, modèle d’Einstein', 15),
    t(170, -80, 'Dulong et Petit : 3R', 13),
    t(0, 156, 'équipartition : $\\frac{1}{2}k_B T$ par terme quadratique de l’énergie, si la température est assez haute', 14),
  ]);
}
