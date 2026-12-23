/* ---------- Modèles du programme de CPGE : mécanique et fluides ---------- */
{
  const { t, tg, l, ti, fl, v, co, po, re, el, pt, g, fi, d, an, tn, arc, rr, tab } = TRA;
  const sph = (x, y, r, fond = '#dbe9f6') => el(x, y, 2 * r, 2 * r, fond);
  /* Point matériel */
  aj('Mécanique', 'SCMIT', 'Cône de frottement et seuil de glissement', () => [
    d('sol', -170, 60, 170, 60),
    po(
      [
        [0, 60],
        [-72, -120],
        [72, -120],
      ],
      '#fff3dc',
      { c: ORA, w: 1.2 },
    ),
    re(0, 25, 130, 70, null, { w: 2 }),
    ti(0, 60, 0, -130),
    v(0, 60, 0, -120, 'N', BL),
    v(0, 60, -34, 0, 'T', VT),
    v(0, 60, -34, -120, 'R', RG, true),
    an(0, 60, 68.2, 90, '\\varphi', 150),
    v(65, 5, 90, 0, 'F', RG),
    tg(120, -90, '$\\tan\\varphi = f_s$', 17),
    tg(120, -60, '$\\vec{R}$ dans le cône : pas de glissement', 14),
    tg(120, -38, '$\\vec{R}$ sur le bord : le solide glisse', 14),
  ]);
  aj('Mécanique', 'CP', 'Module d’Young : barreau et chaîne d’atomes', () => [
    d('sol', -220, -10, -220, -100),
    re(-70, -55, 300, 44, '#e9edf0'),
    re(105, -55, 50, 34, '#dbe9f6', { c: BL }),
    v(130, -55, 70, 0, 'F'),
    d('cote', -220, -110, 80, -110, 'L'),
    d('cote', 80, -110, 130, -110, '\\Delta L'),
    t(-70, -55, 'section $S$', 15),
    t(-20, -2, '$\\frac{F}{S} = E\\,\\frac{\\Delta L}{L}$', 18),
    ...[0, 1, 2, 3].map(i => d('ressort', -190 + i * 90 + 10, 70, -100 + i * 90 - 10, 70, i == 1 ? 'k' : '', { sp: 6 })),
    ...[0, 1, 2, 3, 4].map(i => sph(-190 + i * 90, 70, 11)),
    d('cote', -190, 108, -100, 108, 'a'),
    t(60, 112, 'à l’échelle des atomes : $E \\simeq \\frac{k}{a}$', 16),
  ]);
  aj('Mécanique', 'SCT', 'Sismomètre', () => [
    d('sol', -160, 130, 160, 130),
    re(0, 0, 220, 240),
    d('ressort', -35, -120, -35, -15, 'k'),
    d('amort', 35, -120, 35, -15, '\\alpha'),
    mk('masse', { x: 0, y: 10, w2: 110, h: 50, lab: 'm' }),
    fl(55, 10, 92, 10),
    re(100, 10, 14, 170, '#ffffff', { w: 1.4 }),
    co(
      lin(-80, 80, 32).map(y => [100 + 5 * Math.sin(y / 7) * Math.exp(-((y / 45) ** 2)), y + 10]),
      { c: RG, w: 1.2 },
    ),
    d('cote', -85, -118, -85, 10, '\\ell(t)'),
    t(0, 80, 'boîtier solidaire du sol', 14),
    mk('trait', { x: -140, y: 60, x2: -140, y2: 120, fl: 'deux bouts', c: RG }),
    t(-190, 90, '$y(t)$', 16, RG),
    t(0, 168, 'le sol vibre verticalement ; $x = \\ell-\\ell_{eq}$', 14),
    t(0, 200, '$\\ddot{x} + \\frac{\\omega_0}{Q}\\dot{x} + \\omega_0^2 x = -\\ddot{y}$', 17),
  ]);
  aj('Mécanique', 'SC', 'État de diffusion : trajectoire hyperbolique', () => {
    const a = 40,
      b = 50,
      A = Math.PI + Math.atan(b / a),
      q = (x, y) => [x * Math.cos(A) - y * Math.sin(A), -(x * Math.sin(A) + y * Math.cos(A))],
      P = lin(-2.35, 2.35, 24).map(u => q(a * Math.cosh(u), b * Math.sinh(u))),
      F = q(-Math.hypot(a, b), 0),
      e = q(a * 5.2, b * 5.2);
    return [
      ti(-260, 0, 90, 0),
      ti(0, 0, ...e),
      co(P, { c: RG, fl: true, w: 2.2 }),
      mk('charge', { x: Math.round(F[0]), y: Math.round(F[1]), nom: 'O' }),
      ti(-250, F[1], F[0], F[1], BL),
      d('cote', -120, F[1], -120, 0, 'b'),
      v(-250, 0, 50, 0, '\\vec{v}_0', VT),
      an(0, 0, -77.3, 0, '\\chi', 46),
      tg(110, -40, 'force répulsive, $E_m > 0$', 15),
      tg(110, -14, '$b$ : paramètre d’impact', 15),
      tg(110, 12, '$\\chi$ : angle de déviation', 15),
      tg(110, 42, '$L_O = m\\,b\\,v_0$ est conservé', 15),
    ];
  });
  const terre = (x, y, r) => sph(x, y, r, '#cfe3f6');
  aj('Mécanique', 'SCMP', 'Référentiels de Copernic, géocentrique et terrestre', () => [
    el(-40, 0, 400, 200, null, { c: GRI, w: 1.2 }),
    sph(-40, 0, 24, '#ffe08a'),
    v(-40, 0, 70, 0, '', RG),
    v(-40, 0, 0, -70, '', RG),
    v(-40, 0, -34, 34, '', RG),
    t(-40, 60, 'Copernic', 15, RG),
    terre(160, 0, 30),
    v(160, 0, 70, 0, '', VT),
    v(160, 0, 0, -70, '', VT),
    v(160, 0, -34, 34, '', VT),
    t(180, 62, 'géocentrique', 15, VT),
    pt(181, -21, '', 6),
    v(181, -21, 30, -30, '', BL),
    v(181, -21, -26, -26, '', BL),
    t(238, -68, 'terrestre', 15, BL),
    tn(160, 0, 40, 200, 250, '', BL),
    tn(-40, 0, 200, 60, 100, '', GRI, 50),
    ...[
      ['Copernic : axes vers trois étoiles très éloignées', RG],
      ['Géocentrique : mêmes directions, translation circulaire', VT],
      ['Terrestre : lié au sol, rotation uniforme en 24 h', BL],
    ].map(([a, c], i) => tg(-210, 134 + 24 * i, a, 15, c)),
  ]);
  aj('Mécanique', 'MP', 'Pesanteur terrestre selon la latitude', () => {
    const R = 120,
      a = rad(45),
      M = [R * Math.cos(a), -R * Math.sin(a)];
    return [
      terre(0, 0, R),
      l(0, 165, 0, -165, GRI, 1.4, 'mixte'),
      tn(0, -150, 22, 200, 340, '\\vec{\\Omega}', GRI, 35),
      l(-R, 0, R, 0, GRI, 1.2, 'tirets'),
      ti(0, M[1], ...M),
      ti(0, 0, ...M),
      an(0, 0, 0, 45, '\\lambda', 40),
      pt(...M, 'M'),
      v(...M, -46, 46, '\\vec{G}', BL, true),
      v(...M, 32, 0, '\\vec{a}_{ie}', VT, true),
      v(...M, -14, 46, 'g', RG),
      tg(160, 10, '$\\vec{g} = \\vec{G}(M) + \\Omega^2\\,\\overrightarrow{HM}$', 17),
      tg(160, 44, 'pôle : $g \\simeq 9{,}83\\ m\\cdot s^{-2}$', 15),
      tg(160, 70, 'équateur : $g \\simeq 9{,}78\\ m\\cdot s^{-2}$', 15),
      t(-14, M[1], '$H$', 16),
      tg(160, 100, 'écarts très exagérés sur le dessin', 13, GRI),
    ];
  });
  aj('Mécanique', 'MP', 'Déviation vers l’est d’un corps en chute', () => [
    d('sol', -120, 120, 180, 120),
    re(-60, 10, 40, 220, '#e9edf0'),
    pt(0, -100, 'M'),
    ti(0, -100, 0, 120),
    co(
      lin(0, 1, 10).map(u => [44 * u ** 1.5, -100 + 220 * u]),
      { c: RG, fl: true },
    ),
    v(12, -10, 0, 56, 'v', VT, true),
    v(20, 20, 62, 0, '\\vec{f}_{ic}', BL, true),
    d('cote', 0, 142, 44, 142, 'x'),
    fl(110, 80, 170, 80, GRI),
    t(140, 64, 'est', 15),
    d('cote', -100, -100, -100, 120, 'h'),
    t(
      40,
      186,
      '$\\vec{f}_{ic} = -2m\\,\\vec{\\Omega}\\wedge\\vec{v}$ et $x = \\frac{\\Omega\\cos\\lambda}{3}\\sqrt{\\frac{8h^3}{g}}$',
      16,
    ),
  ]);
  aj('Mécanique', 'MP', 'Pendule de Foucault', () => {
    const p = lin(0, 2 * Math.PI, 160).map(u => [
      190 + 105 * Math.cos(6 * u) * Math.cos(u * 0.5),
      -105 * Math.cos(6 * u) * Math.sin(u * 0.5),
    ]);
    return [
      d('sol', -190, -130, -70, -130, null, { inv: true }),
      l(-130, -130, -80, 60, null, 1.4),
      ti(-130, -130, -130, 80),
      sph(-80, 60, 13, '#e9edf0'),
      co(arc(-130, -130, 196, 255, 285, 6), { c: GRI, w: 1.2, fl: true }),
      el(-130, 90, 170, 36, null, { c: GRI, w: 1.2 }),
      tn(-130, 90, 62, 20, -60, '', RG, 21),
      t(-130, 128, 'le plan d’oscillation tourne', 14),
      el(190, 0, 214, 214, '#f4f6f8', { c: GRI, w: 1.2 }),
      co(p, { c: RG, w: 1.2 }),
      tn(190, 0, 118, 80, 40, '', BL),
      t(190, 128, 'trace au sol, vue de dessus (hémisphère nord)', 14),
      t(30, 164, 'vitesse de rotation du plan : $\\Omega\\sin\\lambda$, un tour en $\\frac{24\\,h}{\\sin\\lambda}$ environ', 16),
    ];
  });
  aj('Mécanique', 'MP', 'Vent géostrophique', () => [
    ...[-90, -30, 30, 90].map((y, i) => l(-200, y, 200, y, GRI, 1.3)),
    ...[-90, -30, 30, 90].map((y, i) => tg(208, y, '$' + (1000 + 5 * i) + '\\ hPa$', 13)),
    t(-160, -114, 'D : basse pression', 16, BL),
    t(-160, 114, 'A : haute pression', 16, RG),
    pt(0, 0, ''),
    v(0, 0, 0, -78, '\\vec{f}_{pression}', RG),
    v(0, 0, 0, 78, '\\vec{f}_{ic}', BL),
    v(0, 0, 110, 0, 'v', VT, true),
    t(0, 146, 'Hémisphère nord : la force de Coriolis pousse vers la droite du mouvement', 14),
    t(0, 170, 'Le vent souffle le long des isobares', 14),
  ]);
  aj('Mécanique', 'MP', 'Marées : terme différentiel', () => [
    el(-60, 0, 250, 180, '#dbe9f6', { c: BL, w: 1.4 }),
    sph(-60, 0, 84, '#e6dcc8'),
    pt(-60, 0, 'T'),
    ti(-60, 0, 250, 0),
    sph(265, 0, 20, '#e9edf0'),
    t(265, 38, 'Lune', 15),
    v(24, 0, 52, 0, '', RG),
    v(-144, 0, -52, 0, '', RG),
    v(-60, -84, 0, 28, '', RG),
    v(-60, 84, 0, -28, '', RG),
    t(-60, -110, 'bourrelets océaniques', 14, BL),
    t(50, 130, '$\\vec{\\Delta}(M) = \\vec{G}_L(M) - \\vec{G}_L(T)$', 17),
    t(50, 160, 'deux marées hautes par jour : côté Lune et côté opposé', 14),
  ]);
  aj('Mécanique', 'MP', 'Liquide en rotation : surface parabolique', () => {
    const f = x => 40 - 100 * (x / 100) ** 2,
      P = lin(-100, 100, 12).map(x => [x, f(x)]);
    return [
      po([...P, [100, 120], [-100, 120]], '#cfe3f6', { c: '#cfe3f6' }),
      co(P, { c: BL }),
      co(
        [
          [-100, -110],
          [-100, 120],
          [100, 120],
          [100, -110],
        ],
        { forme: 'droite' },
      ),
      l(0, 150, 0, -130, GRI, 1.4, 'mixte'),
      tn(0, 135, 34, 200, 340, '\\Omega', GRI, 35),
      pt(60, f(60), 'M'),
      v(60, f(60), 0, 70, '\\,m\\vec{g}', VT, true),
      v(60, f(60), 78, 0, '\\,m\\Omega^2 r\\,\\vec{e}_r', BL),
      ti(60 - 50, f(60) + 60, 60 + 42, f(60) - 50.4),
      tg(160, -70, 'surface normale à la', 14),
      tg(160, -50, 'résultante des deux forces', 14),
      tg(160, 60, '$z(r) = z_0 + \\frac{\\Omega^2 r^2}{2g}$', 18),
    ];
  });
  /* Solide */
  aj('Mécanique', 'SCT', 'Moments d’inertie des solides usuels', () => {
    const X = [-280, -140, 0, 140, 280];
    return [
      el(X[0], 0, 90, 90, null, { w: 4 }),
      el(X[1], 0, 90, 90, '#dbe9f6'),
      mk('sph3', { x: X[2], y: 0, d: 90, ray: '', plein: true }),
      re(X[3], 0, 110, 10, '#dbe9f6'),
      re(X[4], 0, 110, 10, '#dbe9f6'),
      ...[0, 1, 2, 3].map(i => l(X[i], 66, X[i], -66, RG, 1.4, 'mixte')).filter((_, i) => i > 1),
      pt(X[0], 0, '', 6),
      pt(X[1], 0, '', 6),
      l(X[4] - 55, 66, X[4] - 55, -66, RG, 1.4, 'mixte'),
      l(X[0], 0, X[0] + 32, -32, GRI, 1.3),
      l(X[1], 0, X[1] + 32, -32, GRI, 1.3),
      t(X[0] + 8, -22, '$R$', 15),
      t(X[1] + 8, -22, '$R$', 15),
      d('cote', X[3] - 55, 26, X[3] + 55, 26, 'L'),
      d('cote', X[4] - 55, 26, X[4] + 55, 26, 'L'),
      ...['cerceau', 'disque plein', 'boule', 'tige, par le milieu', 'tige, par un bout'].map((n, i) => t(X[i], 90, n, 14)),
      ...['mR^2', '\\frac{1}{2}mR^2', '\\frac{2}{5}mR^2', '\\frac{1}{12}mL^2', '\\frac{1}{3}mL^2'].map((n, i) =>
        t(X[i], 124, `$${n}$`, 18),
      ),
      t(-210, -84, 'axe perpendiculaire au dessin', 13, GRI),
    ];
  });
  aj('Mécanique', 'SCT', 'Tabouret d’inertie', () => {
    const p = (x, b, L, c) => [
      sph(x, -92, 15, '#ffffff'),
      l(x, -77, x, 0, null, 3),
      l(x - b, -56, x + b, -56, null, 3),
      sph(x - b, -56, 9, '#5b6672'),
      sph(x + b, -56, 9, '#5b6672'),
      re(x, 6, 70, 12, '#e9edf0'),
      l(x, 12, x, 70, null, 3),
      l(x - 34, 70, x + 34, 70, null, 3),
      l(x, 95, x, -135, GRI, 1.2, 'mixte'),
      tn(x, 36, 40, 190, 190 + L, '', RG, 35),
      t(x, 116, c, 15),
    ];
    return [
      ...p(-130, 85, 90, 'bras écartés : $J$ grand, $\\omega$ petit'),
      ...p(150, 24, 300, 'bras serrés : $J$ petit, $\\omega$ grand'),
      fl(-20, -56, 60, -56, GRI),
      t(10, 152, 'Pas de moment extérieur selon l’axe : $J_1\\omega_1 = J_2\\omega_2$', 16),
    ];
  });
  aj('Mécanique', '', 'Roulement sans glissement', () => [
    d('sol', -170, 90, 190, 90),
    sph(0, 0, 90, '#eef4fb'),
    pt(0, 0, 'C'),
    pt(0, 90, '', 7),
    t(-16, 106, '$I$', 17),
    pt(0, -90, '', 7),
    v(0, 0, 60, 0, '\\vec{v}_C', RG),
    v(0, -90, 120, 0, '\\,2\\vec{v}_C', RG, true),
    ti(0, 90, 120, -90, ORA),
    ti(0, 90, 0, -90),
    tn(0, 0, 62, 220, 140, '\\omega', BL),
    t(20, 142, '$\\vec{v}(I) = \\vec{0}$, donc $v_C = R\\,\\omega$', 17),
  ]);
  /* Fluides */
  aj('Fluides', 'PI', 'Dérivée particulaire : partie locale et partie convective', () => {
    const h = x => 60 - 32 / (1 + Math.exp(-x / 26)),
      P = k => lin(-200, 200, 14).map(x => [x, k * h(x)]);
    return [
      po([...P(-1), ...P(1).reverse()], '#eef4fb', { c: '#eef4fb' }),
      co(P(-1), { w: 2.4 }),
      co(P(1), { w: 2.4 }),
      ...[-0.5, 0, 0.5].map(k => co(P(k), { c: BL, w: 1.2, fl: true })),
      el(-130, 0, 22, 22, '#fde4dc', { c: RG }),
      el(110, 0, 34, 14, '#fde4dc', { c: RG }),
      v(-130, 0, 44, 0, '', RG),
      t(-130, -76, '$\\vec{v}(\\vec{r},t)$', 16, RG),
      v(110, 0, 80, 0, '', RG),
      t(130, -50, '$\\vec{v}(\\vec{r}+\\vec{v}dt,\\,t+dt)$', 16, RG),
      t(
        0,
        100,
        '$\\frac{D\\vec{v}}{Dt} = \\frac{\\partial\\vec{v}}{\\partial t} + (\\vec{v}\\cdot\\overrightarrow{\\text{grad}})\\vec{v}$',
        19,
      ),
      t(-60, 142, 'terme local : l’écoulement varie dans le temps', 14),
      t(60, 164, 'terme convectif : la particule passe dans une zone plus rapide', 14),
    ];
  });
  aj('Fluides', 'P', 'Particule de fluide : translation, déformation, rotation', () => {
    const q = (x, y, m) =>
      [
        [-26, -26],
        [26, -26],
        [26, 26],
        [-26, 26],
      ].map(([a, b]) => [x + m[0] * a + m[1] * b, y + m[2] * a + m[3] * b]);
    return [-230, 0, 230].flatMap((x, i) => [
      po(q(x - 45, 0, [1, 0, 0, 1]), '#e9edf0'),
      fl(x - 10, 0, x + 16, 0, GRI),
      po(
        q(
          x + 58,
          0,
          [
            [1, 0, 0, 1],
            [1, 0.4, 0.4, 1],
            [0.87, -0.5, 0.5, 0.87],
          ][i],
        ),
        '#cfe3f6',
      ),
      t(x + 6, 62, ['translation', 'déformation sans rotation', 'rotation'][i], 15),
      t(
        x + 6,
        88,
        [
          '$\\vec{v}$ uniforme',
          '$\\overrightarrow{\\text{rot}}\\,\\vec{v} = \\vec{0}$',
          '$\\overrightarrow{\\text{rot}}\\,\\vec{v} = 2\\vec{\\Omega}$',
        ][i],
        16,
      ),
    ]);
  });
  aj('Fluides', 'PI', 'Écoulement de cisaillement entre deux plaques', () => [
    re(0, -78, 360, 14, '#dfe5ea'),
    d('sol', -180, 70, 180, 70),
    ti(-90, 70, -90, -70),
    ...lin(-70, 40, 5).map(y => fl(-90, y, -90 + (70 - y) * 0.95, y, BL)),
    l(-90, 70, 43, -70, BL, 1.6),
    v(60, -92, 80, 0, '\\vec{v}_0', RG, true),
    d('cote', -160, 70, -160, -70, 'e'),
    re(120, 10, 70, 30, '#fff3dc', { c: ORA, w: 1.4 }),
    v(120, -5, 44, 0, '', ORA),
    v(120, 25, -44, 0, '', ORA),
    t(120, 48, 'couche de fluide', 13),
    t(0, 116, '$\\frac{F}{S} = \\eta\\,\\frac{\\partial v_x}{\\partial y} = \\eta\\,\\frac{v_0}{e}$', 18),
  ]);
  aj('Fluides', 'IT', 'Résistances hydrauliques en série et en parallèle', () => [
    re(-230, -20, 110, 40, '#cfe3f6'),
    re(-125, -20, 100, 20, '#cfe3f6'),
    fl(-310, -20, -290, -20, BL),
    fl(-70, -20, -45, -20, BL),
    t(-230, -56, '$R_{h1}$', 16),
    t(-125, -48, '$R_{h2}$', 16),
    t(-180, 40, 'même débit : $R_h = R_{h1}+R_{h2}$', 15),
    po(
      [
        [60, -34],
        [90, -34],
        [90, -70],
        [230, -70],
        [230, -34],
        [260, -34],
        [260, -6],
        [230, -6],
        [230, 30],
        [90, 30],
        [90, -6],
        [60, -6],
      ],
      '#cfe3f6',
    ),
    re(160, -20, 90, 44, '#ffffff'),
    fl(35, -20, 58, -20, BL),
    fl(262, -20, 288, -20, BL),
    t(160, -56, '$R_{h1}$', 16),
    t(160, 16, '$R_{h2}$', 16),
    t(160, 62, 'même chute de pression : $\\frac{1}{R_h} = \\frac{1}{R_{h1}}+\\frac{1}{R_{h2}}$', 15),
    t(-10, 106, '$\\Delta P = R_h\\,D_v$ et $R_h = \\frac{8\\eta L}{\\pi R^4}$ (écoulement laminaire)', 17),
  ]);
  aj('Fluides', 'IT', 'Pertes de charge le long d’une conduite', () => {
    const X = [-60, 20, 100, 200, 270],
      H = x => -96 + 0.26 * (x + 110) + (x > 150 ? 26 : 0);
    return [
      po(
        [
          [-240, -110],
          [-110, -110],
          [-110, 70],
          [310, 70],
          [310, 100],
          [-240, 100],
        ],
        '#cfe3f6',
        { c: '#cfe3f6' },
      ),
      l(-240, -110, -110, -110, BL, 1.4),
      co(
        [
          [-240, -140],
          [-240, 100],
          [310, 100],
        ],
        { forme: 'droite' },
      ),
      co(
        [
          [-110, -140],
          [-110, 70],
          [X[0] - 5, 70],
        ],
        { forme: 'droite' },
      ),
      ...X.map((x, i) => l(x + 5, 70, (X[i + 1] ?? 315) - 5, 70)),
      ...X.flatMap(x => [
        re(x, (H(x) + 70) / 2, 10, 70 - H(x), '#cfe3f6', { c: '#cfe3f6' }),
        l(x - 5, 70, x - 5, -120),
        l(x + 5, 70, x + 5, -120),
      ]),
      l(-110, H(-110), 150, H(150), RG, 1.6, 'tirets'),
      l(150, H(150), 150, H(151), RG, 1.6, 'tirets'),
      l(150, H(151), 310, H(310), RG, 1.6, 'tirets'),
      ti(-110, -110, 310, -110),
      l(150, 70, 150, 80, null, 5),
      l(150, 90, 150, 100, null, 5),
      fl(310, 85, 350, 85, BL),
      t(20, 122, 'perte régulière : pente', 14),
      t(190, 122, 'perte singulière : saut', 14),
      t(
        30,
        156,
        '$\\left(\\frac{P}{\\mu g}+\\frac{v^2}{2g}+z\\right)_1 = \\left(\\frac{P}{\\mu g}+\\frac{v^2}{2g}+z\\right)_2 + \\Delta h$',
        16,
      ),
    ];
  });
  aj('Fluides', 'PI', 'Traînée d’une sphère et nombre de Reynolds', () => [
    ...[-60, -36, 36, 60].map(y =>
      co(
        lin(-340, -120, 10).map(x => [x, y + Math.sign(y) * 22 * Math.exp(-(((x + 240) / 46) ** 2))]),
        { c: BL, w: 1.2, fl: true },
      ),
    ),
    sph(-240, 0, 34, '#e9edf0'),
    v(-240, 0, 84, 0, '\\vec{F}_x', RG),
    v(-340, 0, 50, 0, 'v', BL, true),
    t(-230, 116, '$F_x = \\frac{1}{2}C_x\\,\\mu\\,S\\,v^2$', 17),
    g(120, 0, 330, 230, '24/x+6/(1+sqrt(x))+0,4 | sphère\n24/x | Stokes | tirets', '0,1 ; 100000 ; 0,1 ; 300', 'Re', 'C_x', {
      lx: true,
      ly: true,
      gr: 'automatiques',
    }),
    t(120, 160, 'petit Re : force proportionnelle à $v$ ; grand Re : proportionnelle à $v^2$', 14),
  ]);
  const fusee = (x, y) =>
    po(
      [
        [x - 50, y - 18],
        [x + 34, y - 18],
        [x + 64, y],
        [x + 34, y + 18],
        [x - 50, y + 18],
      ],
      '#e9edf0',
    );
  aj('Fluides', 'PI', 'Fusée : bilan de quantité de mouvement', () => [
    fusee(0, -70),
    v(64, -70, 60, 0, '\\vec{v}(t)', RG),
    t(-6, -70, '$m(t)$', 16),
    tg(-230, -70, 'instant $t$', 15),
    fusee(30, 40),
    v(94, 40, 84, 0, '\\vec{v}(t+dt)', RG),
    t(24, 40, '$m-dm$', 15),
    el(-62, 40, 34, 24, '#fde4dc', { c: ORA }),
    t(-62, 66, '$dm$', 15),
    v(-79, 40, -64, 0, '\\vec{u}', ORA, true),
    tg(-230, 14, 'instant $t+dt$', 15),
    t(
      0,
      112,
      '$m\\,\\frac{d\\vec{v}}{dt} = m\\vec{g} - D_m\\,\\vec{u}$ avec $\\vec{u}$ : vitesse d’éjection par rapport à la fusée',
      16,
    ),
  ]);
  const tube = (k, noms) => {
    const h = x => 60 * (1 + k * Math.tanh(x / 80)),
      P = s => lin(-220, 220, 14).map(x => [x, s * h(x)]);
    return [
      po([...P(-1), ...P(1).reverse()], '#eef4fb', { c: '#eef4fb' }),
      co(P(-1), { c: BL }),
      co(P(1), { c: BL }),
      ti(-220, 0, 220, 0),
      el(0, -30, 12, 60, '#dfe5ea'),
      el(0, 30, 12, 60, '#dfe5ea'),
      pt(0, 0, '', 9),
      l(-150, -h(-150), -150, h(-150), GRI, 1.3, 'tirets'),
      l(150, -h(150), 150, h(150), GRI, 1.3, 'tirets'),
      ...noms,
    ];
  };
  aj('Fluides', 'PI', 'Éolienne : tube de courant et puissance', () => [
    ...tube(0.42, [
      v(-215, 0, 84, 0, '\\vec{v}_1', RG, true),
      v(8, 0, 60, 0, 'v', RG, true),
      v(155, 0, 36, 0, '\\vec{v}_2', RG, true),
      l(0, 62, 0, 128, null, 4),
    ]),
    t(-150, 60, '$S_1$', 16),
    t(20, -76, '$S$', 16),
    t(168, 100, '$S_2$', 16),
    t(0, 156, '$v = \\frac{v_1+v_2}{2}$ et $P_{max} = \\frac{16}{27}\\cdot\\frac{1}{2}\\mu S v_1^3$ (limite de Betz)', 17),
  ]);
  aj('Fluides', 'PI', 'Hélice : tube de courant et poussée', () => [
    ...tube(-0.32, [
      v(-215, 0, 40, 0, '\\vec{v}_1', RG, true),
      v(8, 0, 60, 0, 'v', RG, true),
      v(155, 0, 84, 0, '\\vec{v}_2', RG, true),
    ]),
    v(-4, 34, -90, 0, 'F', VT),
    t(0, 110, 'poussée : $F = D_m(v_2-v_1)$, opposée à l’accélération du fluide', 16),
    t(0, 140, 'fluide entraîné : le tube se resserre', 14),
  ]);
  aj('Fluides', 'I', 'Tourniquet hydraulique', () => [
    el(0, 0, 44, 44, '#cfe3f6'),
    co(
      [
        [0, -9],
        [120, -9],
        [120, 50],
      ],
      { forme: 'droite', w: 2 },
    ),
    co(
      [
        [14, 9],
        [102, 9],
        [102, 50],
      ],
      { forme: 'droite', w: 2 },
    ),
    co(
      [
        [0, 9],
        [-120, 9],
        [-120, -50],
      ],
      { forme: 'droite', w: 2 },
    ),
    co(
      [
        [-14, -9],
        [-102, -9],
        [-102, -50],
      ],
      { forme: 'droite', w: 2 },
    ),
    v(111, 54, 0, 62, 'u', BL),
    v(-111, -54, 0, -62, 'u', BL),
    tn(0, 0, 72, 30, 120, '\\omega', RG),
    mk('sortant', { x: 0, y: 0, lab: '' }),
    d('cote', 0, 92, 111, 92, 'R'),
    ti(0, 24, 0, 100),
    t(0, 146, 'vue de dessus, l’eau arrive par l’axe', 14),
    t(0, 176, 'moment sur l’axe : $\\Gamma = D_m R\\,(u - R\\omega)$', 17),
  ]);
  aj('Fluides', 'I', 'Turbine à augets (Pelton)', () => [
    sph(0, 0, 84, '#eef4fb'),
    pt(0, 0, 'O', 10),
    ...lin(0, 315, 7).map(a => {
      const [p] = arc(0, 0, 100, a, a, 1);
      return co(arc(...p, 17, a - 20, a + 200, 8), { w: 3 });
    }),
    po(
      [
        [-240, 78],
        [-160, 90],
        [-160, 110],
        [-240, 122],
      ],
      '#dfe5ea',
    ),
    re(-90, 100, 140, 14, '#cfe3f6', { c: BL, w: 1.2 }),
    v(-150, 100, 100, 0, '\\vec{v}_1', BL),
    tn(0, 0, 56, 210, 300, '\\omega', RG),
    v(18, 100, 62, 0, '\\,R\\omega', RG),
    t(-200, 142, 'injecteur', 14),
    t(0, 170, 'bilan de moment cinétique : $\\Gamma = 2D_m R\\,(v_1 - R\\omega)$', 16),
    t(0, 198, 'puissance maximale pour $R\\omega = \\frac{v_1}{2}$', 15),
  ]);
}
