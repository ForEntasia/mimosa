/* ---------- Modèles du programme de CPGE : thermodynamique et phénomènes de transport ---------- */
{
  const { t, tg, l, ti, fl, v, co, po, re, el, pt, g, fi, d, an, tn, arc, tab } = TRA;
  const CH = '#fde4dc',
    FR = '#dce8fb',
    sph = (x, y, r, fond, o) => el(x, y, 2 * r, 2 * r, fond, o),
    // points répartis sans hasard : le modèle est le même à chaque insertion
    alea = i => fr(Math.sin(i * 12.9898) * 43758.5453);
  const gaz = (x0, y0, x1, y1, n, s = 0, c = BL) =>
    lin(1, n, n - 1).map(i =>
      pt(Math.round(x0 + (x1 - x0) * alea(i + s)), Math.round(y0 + (y1 - y0) * alea(i + s + 50)), '', 7, { c }),
    );
  aj('Thermodynamique', 'SCT', 'Échelles micro, méso et macroscopique', () => [
    re(-250, 0, 150, 150, '#dbe9f6'),
    re(-215, -20, 14, 14, '#ffffff'),
    ti(-208, -27, -75, -75),
    ti(-208, -13, -75, 75),
    re(0, 0, 150, 150, '#f4f6f8'),
    ...gaz(-66, -66, 66, 66, 26),
    sph(26, 12, 13, null, { c: RG }),
    ti(26, -1, 250, -75),
    ti(26, 25, 250, 75),
    sph(250, 0, 75, '#ffffff'),
    sph(222, 18, 13, '#cfe3f6'),
    sph(282, -22, 13, '#cfe3f6'),
    co(
      [
        [222, 18],
        [240, -42],
        [262, 34],
        [282, -22],
      ],
      { forme: 'droite', c: RG, w: 1.4, fl: true },
    ),
    t(-250, 100, 'macroscopique', 15),
    t(-250, 122, 'le système : 1 m', 14),
    t(0, 100, 'mésoscopique', 15),
    t(0, 122, 'particule de fluide : 1 µm', 14),
    t(250, 100, 'microscopique', 15),
    t(250, 122, 'libre parcours moyen : 0,1 µm', 14),
  ]);
  aj('Thermodynamique', 'SCT', 'Pression cinétique : chocs sur une paroi', () => [
    re(-40, 0, 260, 170, '#f4f6f8', { c: '#f4f6f8' }),
    d('sol', 90, 85, 90, -85),
    ...gaz(-150, -76, -20, 76, 12),
    re(40, -10, 100, 60, null, { c: ORA, w: 1.5 }),
    d('cote', -10, 62, 90, 62, 'v\\,dt'),
    pt(20, -20, ''),
    v(24, -20, 56, 0, 'v', RG, true),
    v(80, 4, -50, 0, '', BL),
    t(14, 4, "$\\vec{v}\\,'$", 16, BL),
    tg(140, -56, 'choc élastique :', 15),
    tg(140, -30, 'quantité de mouvement cédée $2mv$', 15),
    tg(140, 6, 'une particule sur six va vers la paroi', 15),
    tg(140, 50, '$P = \\frac{1}{3}\\,n^*\\,m\\,u^2$', 19),
  ]);
  aj('Thermodynamique', 'SCT', 'Enceinte à deux compartiments', () => [
    re(0, 0, 400, 160, null, { w: 6 }),
    re(-108, 0, 176, 150, CH, { c: CH }),
    re(108, 0, 176, 150, FR, { c: FR }),
    re(0, 0, 14, 154, '#aab4bd'),
    mk('trait', { x: -34, y: -54, x2: 34, y2: -54, fl: 'deux bouts', c: RG }),
    t(-108, -14, '$P_1,\\,V_1,\\,T_1$', 18),
    t(108, -14, '$P_2,\\,V_2,\\,T_2$', 18),
    t(-108, 20, '$n_1$ moles', 15),
    t(108, 20, '$n_2$ moles', 15),
    t(0, 106, 'piston mobile, parois calorifugées', 15),
    t(0, 136, 'équilibre mécanique : $P_1 = P_2$ ; équilibre thermique si le piston est conducteur : $T_1 = T_2$', 14),
  ]);
  aj('Thermodynamique', '', 'Détente de Joule-Gay-Lussac', () => {
    const e = (y, p) => [sph(-110, y, 62, '#ffffff'), sph(110, y, 62, '#ffffff'), re(0, y, 100, 16, '#ffffff', { w: 1.4 }), ...p];
    return [
      ...e(-80, gaz(-146, -116, -74, -44, 22)),
      po(
        [
          [-9, -92],
          [9, -92],
          [-9, -68],
          [9, -68],
        ],
        '#5b6672',
      ),
      t(0, -110, 'robinet fermé', 14),
      t(110, -80, 'vide', 16),
      ...e(90, [...gaz(-146, 54, -74, 126, 11), ...gaz(74, 54, 146, 126, 11, 100)]),
      t(0, 60, 'robinet ouvert', 14),
      t(-240, -80, 'avant', 15),
      t(-240, 90, 'après', 15),
      t(0, 184, 'parois rigides et calorifugées : $W = 0$, $Q = 0$, donc $\\Delta U = 0$', 16),
      t(0, 212, 'gaz parfait : la température ne change pas', 14),
    ];
  });
  aj('Thermodynamique', 'P', 'Air humide : évaporation et condensation', () => [
    g(
      0,
      0,
      380,
      230,
      '6,1*exp(17,3*x/(237+x)) | saturation\n12,3+0*x | | tirets',
      '0 ; 40 ; 0 ; 70',
      'T\\,(°C)',
      'P_{eau}\\,(hPa)',
      { gr: 'automatiques' },
    ),
    pt(95, 74.5, 'M'),
    pt(-95, 74.5, 'R'),
    t(-90, -70, 'brouillard, gouttelettes', 14),
    t(120, 40, 'air humide', 14),
    t(0, 154, 'R : point de rosée, où la vapeur refroidie commence à se condenser', 14),
    t(0, 182, 'humidité relative : $H = \\frac{P_{eau}}{P_{sat}(T)}$', 17),
  ]);
  aj('Thermodynamique', 'SCMPIT', 'Cogénération : électricité et chaleur', () => [
    re(-270, 0, 110, 70, '#fff3c4'),
    t(-270, 0, 'combustible', 15),
    sph(-70, 0, 56, '#e9edf0'),
    t(-70, 0, 'moteur', 16),
    re(130, -80, 150, 56, '#dff1e0'),
    t(130, -80, 'électricité', 15),
    re(130, 10, 150, 56, CH),
    t(130, 10, 'chauffage', 15),
    re(130, 100, 150, 56, '#e9edf0'),
    t(130, 100, 'pertes', 15),
    fl(-215, 0, -128, 0, RG, 6),
    fl(-24, -32, 54, -76, VT, 4),
    fl(-14, 2, 54, 10, RG, 4),
    fl(-24, 32, 54, 94, GRI, 2.5),
    t(-170, -20, '100', 15),
    t(0, -72, '35', 15),
    t(24, -12, '50', 15),
    t(2, 76, '15', 15),
    t(-60, 162, 'efficacité globale : $\\frac{35+50}{100} = 0{,}85$ (valeurs d’exemple)', 16),
  ]);
  /* Transport */
  const coupe = (nom, f) => [
    sph(-120, 0, 110, '#fbe3da'),
    sph(-120, 0, 78, '#f6c9ba', { c: RG, w: 1.4 }),
    sph(-120, 0, 66, '#fbe3da', { c: RG, w: 1.4 }),
    sph(-120, 0, 36, '#ffffff'),
    pt(-120, 0, '', 5),
    ...lin(20, 320, 5).map(a => {
      const [p, q] = [arc(-120, 0, 84, a, a, 1)[0], arc(-120, 0, 106, a, a, 1)[0]];
      return fl(...p, ...q, RG);
    }),
    ti(-120, 0, ...arc(-120, 0, 66, 55, 55, 1)[0]),
    t(-88, -20, '$r$', 15),
    t(-120, 130, nom, 14),
    t(-120, 18, '$T_1$', 15),
    t(-222, -96, '$T_2$', 15),
    ...f,
  ];
  aj('Thermodynamique', 'P', 'Conduction en géométrie cylindrique', () =>
    coupe('tuyau en coupe, couche entre $r$ et $r+dr$', [
      tg(30, -80, 'flux conservé entre $r$ et $r+dr$ :', 15),
      tg(30, -44, '$\\Phi = -\\lambda\\,2\\pi r L\\,\\frac{dT}{dr}$', 18),
      tg(30, 6, '$R_{th} = \\frac{\\ln(R_2/R_1)}{2\\pi\\lambda L}$', 19),
      g(150, 88, 220, 90, '1-ln(x)/ln(3) | ', '0,8 ; 3,2 ; 0 ; 1,2', 'r', 'T-T_2'),
    ]),
  );
  aj('Thermodynamique', 'P', 'Conduction en géométrie sphérique', () =>
    coupe('coquille sphérique entre $r$ et $r+dr$', [
      tg(30, -80, 'flux conservé entre $r$ et $r+dr$ :', 15),
      tg(30, -44, '$\\Phi = -\\lambda\\,4\\pi r^2\\,\\frac{dT}{dr}$', 18),
      tg(30, 6, '$R_{th} = \\frac{1}{4\\pi\\lambda}\\left(\\frac{1}{R_1}-\\frac{1}{R_2}\\right)$', 19),
      g(150, 88, 220, 90, '(1/x-1/3)/(1-1/3) | ', '0,8 ; 3,2 ; 0 ; 1,2', 'r', 'T-T_2'),
    ]),
  );
  aj('Thermodynamique', 'MPI', 'Barreau avec source interne de chaleur', () => [
    re(0, -80, 300, 60, CH),
    re(20, -80, 24, 60, '#f3a48d', { w: 1.4 }),
    v(-52, -80, 58, 0, '\\,j(x)', RG),
    v(34, -80, 72, 0, '\\,j(x+dx)', RG),
    t(20, -126, '$dx$, puissance reçue $p\\,S\\,dx$', 15),
    t(-176, -80, '$T_0$', 17),
    t(176, -80, '$T_0$', 17),
    g(0, 60, 300, 130, '1-x^2 | ', '-1 ; 1,1 ; 0 ; 1,3', 'x', 'T-T_0'),
    t(0, 156, '$\\lambda\\,\\frac{d^2T}{dx^2} + p = 0$ : profil parabolique, maximum au centre', 16),
  ]);
  aj('Thermodynamique', '', 'Ailette de refroidissement', () => [
    re(-190, -60, 50, 130, '#f3a48d'),
    t(-190, -60, '$T_0$', 18),
    re(15, -60, 360, 36, CH),
    re(20, -60, 24, 36, '#f3a48d', { w: 1.4 }),
    v(-40, -60, 46, 0, '', RG),
    v(34, -60, 40, 0, '', RG),
    ...[-120, -60, 20, 90, 150].flatMap((x, i) => [fl(x, -80, x, -112 + 5 * i, ORA), fl(x, -40, x, -8 - 5 * i, ORA)]),
    t(110, -124, 'pertes $h(T-T_e)$ vers l’air', 15),
    d('cote', -165, 16, 195, 16, 'L'),
    g(15, 118, 360, 110, 'exp(-x) | ', '0 ; 4 ; 0 ; 1,2', 'x/\\delta', '\\frac{T-T_e}{T_0-T_e}'),
    t(
      10,
      208,
      '$\\frac{d^2T}{dx^2} = \\frac{T-T_e}{\\delta^2}$ avec $\\delta = \\sqrt{\\frac{\\lambda S}{h\\,p}}$ ($p$ : périmètre)',
      16,
    ),
  ]);
  aj('Thermodynamique', 'MPI', 'Diffusion au cours du temps : profils successifs', () => [
    g(
      0,
      0,
      380,
      210,
      [0.05, 0.2, 0.8, 3].map((T, i) => `${nb(1 / Math.sqrt(T * 20))}*exp(-x^2/${nb(4 * T)}) | t_${i + 1}`).join('\n'),
      '-5 ; 5 ; 0 ; 1,1',
      'x',
      'n(x,t)',
    ),
    t(0, 134, 'même aire sous chaque courbe : le nombre de particules est conservé', 14),
    t(0, 162, 'largeur $L \\simeq \\sqrt{D\\,t}$ : quatre fois plus de temps pour aller deux fois plus loin', 15),
  ]);
  aj('Thermodynamique', 'I', 'Ondes thermiques dans le sol', () => [
    g(
      -150,
      -10,
      240,
      180,
      'cos(x) | surface\n0,37*cos(x-1) | z=\\delta\n0,1*cos(x-2,3) | z=2{,}3\\,\\delta',
      '0 ; 13 ; -1,3 ; 1,4',
      '\\omega t',
      'T-T_m',
    ),
    g(
      170,
      -10,
      220,
      180,
      'exp(-x) | | tirets\n-exp(-x) | | tirets\nexp(-x)*cos(x) | à t=0',
      '0 ; 4,5 ; -1,2 ; 1,3',
      'z/\\delta',
      'T-T_m',
    ),
    t(
      0,
      116,
      '$T-T_m = \\theta_0\\,e^{-z/\\delta}\\cos\\left(\\omega t-\\frac{z}{\\delta}\\right)$ avec $\\delta = \\sqrt{\\frac{2D}{\\omega}}$',
      17,
    ),
    t(0, 148, 'variations du jour : quelques cm ; de l’année : quelques m', 14),
  ]);
  aj('Thermodynamique', 'I', 'Refroidissement d’un corps : analogie avec un circuit RC', () => [
    sph(-230, -20, 52, '#f3a48d'),
    t(-230, -20, '$T(t),\\,C$', 16),
    ...lin(0, 300, 5).map(a => fl(...arc(-230, -20, 58, a, a, 1)[0], ...arc(-230, -20, 88, a, a, 1)[0], ORA)),
    t(-230, 88, 'air à $T_e$', 15),
    d('Cc', -70, 60, -70, -80, 'C', { side: false }),
    d('R', -70, -80, 80, -80, 'R_{th}'),
    ...fi([-70, 60], [80, 60]),
    d('E', 80, 60, 80, -80, 'T_e', { side: true }),
    g(250, -10, 220, 170, 'exp(-x) | \ntangente 1 @ 0', '0 ; 5 ; 0 ; 1,2', 't/\\tau', '\\frac{T-T_e}{T_0-T_e}'),
    t(
      10,
      128,
      '$C\\,\\frac{dT}{dt} = \\frac{T_e-T}{R_{th}}$ et $\\tau = R_{th}\\,C$, si la température du corps est uniforme',
      16,
    ),
  ]);
  aj('Thermodynamique', 'PI', 'Diffusion de particules : loi de Fick', () => {
    const P = [];
    for (let i = 1; i < 150 && P.length < 58; i++) {
      const x = alea(i),
        y = alea(i + 200);
      if (alea(i + 400) > x * 0.9) P.push(pt(Math.round(-190 + 380 * x), Math.round(-72 + 84 * y), '', 6, { c: BL }));
    }
    return [
      re(0, -30, 400, 110, '#f4f6f8'),
      ...P,
      v(-60, 52, 120, 0, '\\vec{j}_N', RG, true),
      v(60, 70, -120, 0, '\\overrightarrow{\\text{grad}}\\,n', ORA, true),
      t(-150, 56, 'forte densité', 14),
      t(150, 56, 'faible densité', 14),
      t(0, 116, '$\\vec{j}_N = -D\\,\\overrightarrow{\\text{grad}}\\,n$', 19),
      t(0, 146, 'les particules vont des zones denses vers les zones peu denses', 14),
    ];
  });
  aj('Thermodynamique', 'P', 'Marche au hasard et diffusion', () => {
    let x = 0,
      y = 0;
    const P = [[-180, -60]].concat(
      lin(1, 34, 33).map(i => {
        const a = 2 * Math.PI * alea(i * 3 + 7);
        x += 12 * Math.cos(a);
        y += 12 * Math.sin(a);
        return [-180 + x, y - 60];
      }),
    );
    const e = P.at(-1);
    return [
      co(P, { forme: 'droite', c: BL, w: 1.3 }),
      pt(-180, -60, 'O'),
      pt(...e, 'M'),
      v(-180, -60, e[0] + 180, e[1] + 60, '\\overrightarrow{OM}', RG),
      g(170, 0, 240, 170, 'sqrt(x) | écart type', '0 ; 10 ; 0 ; 3,8', 't', '\\sqrt{\\langle x^2\\rangle}'),
      t(
        20,
        138,
        'pas de longueur $\\ell$, un choc toutes les durées $\\tau$ : $D = \\frac{\\ell^2}{2\\tau}$ (à une dimension)',
        15,
      ),
    ];
  });
  aj('Électromagnétisme', 'MPI', 'Conduction électrique : modèle de Drude', () => [
    re(0, 0, 400, 130, '#fff8ea'),
    ...[-150, -75, 0, 75, 150].flatMap((x, i) => [-36, 36].map(y => mk('charge', { x: x + (y > 0 ? 18 : 0), y, nom: '' }))),
    co(
      [
        [190, 6],
        [120, -14],
        [96, 10],
        [48, -8],
        [22, 20],
        [-34, -4],
        [-62, 14],
        [-120, -8],
        [-160, 8],
      ],
      { forme: 'droite', c: BL, fl: true, w: 1.6 },
    ),
    v(-70, -92, 140, 0, 'E', RG, true),
    v(-120, 92, 90, 0, '\\vec{j}', ORA, true),
    v(130, 92, -80, 0, '\\langle\\vec{v}\\rangle', BL),
    t(0, 136, 'les électrons dérivent en sens inverse de $\\vec{E}$, freinés par les chocs', 14),
    t(
      0,
      170,
      '$m\\frac{d\\vec{v}}{dt} = -e\\vec{E}-\\frac{m}{\\tau}\\vec{v}$, donc $\\vec{j} = \\gamma\\vec{E}$ avec $\\gamma = \\frac{n e^2\\tau}{m}$',
      17,
    ),
  ]);
}
