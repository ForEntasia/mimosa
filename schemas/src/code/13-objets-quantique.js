C('Physique quantique'); /* Quantique : ħ²/2m = 1 et largeur du puits = 1, donc E₁ du puits infini = π² */
function propres(V, x0, x1, nb2, n = 560) {
  const dx = (x1 - x0) / n,
    X = lin(x0, x1, n).slice(1, -1),
    d = X.map(x => 2 / dx / dx + V(x)),
    e = -1 / dx / dx,
    m = d.length,
    cnt = E => {
      let c = 0,
        q = 1;
      for (let i = 0; i < m; i++) {
        q = d[i] - E - (i ? (e * e) / (q || 1e-300) : 0);
        if (q < 0) c++;
      }
      return c;
    },
    lo = Math.min(...X.map(V)),
    out = [];
  for (let k = 0; k < nb2; k++) {
    let a = lo,
      b = lo + 4e5;
    for (let i = 0; i < 60; i++) {
      const c = (a + b) / 2;
      cnt(c) > k ? (b = c) : (a = c);
    }
    const E = (a + b) / 2;
    let v = X.map((_, i) => Math.sin(((i + 1) * (k + 1) * Math.PI) / m) + 0.01 * ((i * 7919) % 13));
    for (let it = 0; it < 3; it++) {
      const c = [],
        y = [];
      let w = d[0] - E - 1e-7;
      c[0] = e / w;
      y[0] = v[0] / w;
      for (let i = 1; i < m; i++) {
        w = d[i] - E - 1e-7 - e * c[i - 1];
        c[i] = e / w;
        y[i] = (v[i] - e * y[i - 1]) / w;
      }
      for (let i = m - 2; i >= 0; i--) y[i] -= c[i] * y[i + 1];
      const N1 = Math.sqrt(y.reduce((s, q) => s + q * q, 0) * dx);
      v = y.map(q => q / N1);
    }
    const j = v.findIndex(q => Math.abs(q) > 0.05 * Math.max(...v.map(Math.abs)));
    if (v[j] < 0) v = v.map(q => -q);
    out.push({ E, v: [0, ...v, 0] });
  }
  return { X: [x0, ...X, x1], S: out };
}
const E1 = Math.PI ** 2,
  PU = {
    infini: null,
    fini: [(x, V) => (x >= 0 && x <= 1 ? 0 : V), -0.7, 1.7],
    double: [(x, V) => ((x >= 0 && x <= 0.42) || (x >= 0.58 && x <= 1) ? 0 : V), -0.5, 1.5],
    harmonique: [(x, V) => V * 4 * (x - 0.5) ** 2, -0.6, 1.6],
  },
  QC = new Map();
function etats(o) {
  const n = Math.max(1, Math.min(8, Math.round(o.n))),
    V0 = Math.max(0.5, Math.min(400, o.V0)) * E1,
    k = [o.kind, n, V0].join();
  if (QC.has(k)) return QC.get(k);
  if (QC.size > 60) QC.clear();
  let R;
  if (o.kind == 'infini' || !PU[o.kind]) {
    const X = lin(0, 1, 240);
    R = {
      X,
      S: lin(1, n, n - 1 || 1)
        .slice(0, n)
        .map(j => ({ E: j * j * E1, v: X.map(x => Math.SQRT2 * Math.sin(j * Math.PI * x)) })),
      V: () => 0,
      V0: 1 / 0,
      a: -0.25,
      b: 1.25,
    };
  } else {
    const [f, a, b] = PU[o.kind],
      V = x => f(x, V0),
      q = propres(V, a, b, n);
    R = { X: q.X, S: q.S.filter(z => o.kind == 'harmonique' || z.E < V0), V, V0, a, b };
  }
  QC.set(k, R);
  return R;
}
def(
  'puits',
  'Puits de potentiel et états liés',
  { kind: 'infini', n: 3, V0: 12, sq: false, w2: 260, h: 260 },
  {
    norot: 1,
    syn: 'schrodinger fonction onde quantique confinement niveaux double harmonique fini infini densite probabilite',
    f: [
      'kind:Potentiel:infini|fini|double|harmonique',
      'n:Nombre d’états:n',
      'V0:Profondeur V₀ (en E₁ du puits infini):n',
      'sq:Densité |ψ|² au lieu de ψ:b',
      ...F2,
    ],
    box: box2,
    h: corner,
    draw(o) {
      const q = etats(o),
        w = o.w2,
        h = o.h,
        inf = o.kind == 'infini',
        top = inf ? q.S.at(-1).E * 1.28 : Math.max(o.kind == 'harmonique' ? q.S.at(-1).E * 1.35 : q.V0 * 1.18, 1),
        X = x => -w / 2 + ((x - q.a) / (q.b - q.a)) * w,
        Y = e => h / 2 - (e / top) * (h - 10),
        ga = q.S.slice(1).map((s, i) => s.E - q.S[i].E),
        gm = Math.max(0, ...ga),
        am = Math.min(
          26,
          ((h - 10) / top) *
            Math.min(q.S[0].E * (o.kind == 'double' ? 1 : 1.1), ...ga.filter(g => g > 0.15 * gm)) *
            (o.sq ? 0.85 : 0.48),
        ),
        k0 = K;
      let r =
        arr(-w / 2, h / 2, -w / 2, -h / 2 - 8, 'stroke-width="1.3"', 9) +
        lab('E', -w / 2, -h / 2 - 20) +
        arr(-w / 2, h / 2, w / 2 + 12, h / 2, 'stroke-width="1.3"', 9) +
        lab('x', w / 2 + 22, h / 2);
      if (inf)
        r +=
          Re(X(0) - 9, -h / 2, 9, h, 'fill="#d9dde1" stroke="none"') +
          Re(X(1), -h / 2, 9, h, 'fill="#d9dde1" stroke="none"') +
          D(`M${N(X(0))} ${-h / 2}V${h / 2}H${N(X(1))}V${-h / 2}`, 'stroke-width="2.4"');
      else {
        let d = '',
          P = lin(q.a, q.b, 900).map(x => [X(x), Y(Math.min(top, q.V(x)))]);
        r += poly(P, 'stroke-width="2.4"') + (o.kind == 'harmonique' ? '' : lab('V_0', w / 2 + 12, Y(q.V0)));
      }
      q.S.forEach((s, i) => {
        const y = Y(s.E),
          xa = inf ? X(0) : -w / 2,
          xb = inf ? X(1) : w / 2;
        K = RG;
        r +=
          Ln(xa, y, xb, y, `stroke="${RG}" stroke-width="1" ` + DA) +
          (q.S[i + 1] && y - Y(q.S[i + 1].E) < 13
            ? ''
            : lab(i && Y(q.S[i - 1].E) - y < 13 ? `E_${i}, E_${i + 1}` : `E_${i + 1}`, w / 2 - (inf ? 14 : -12), y, 'l', 15));
        K = k0;
        const M = Math.max(...s.v.map(Math.abs));
        const P = [];
        s.v.forEach((v, j) => {
          if (j % 2 == 0 || j == s.v.length - 1) P.push([X(q.X[j]), y - (o.sq ? (v * v) / M / M : v / M) * am]);
        });
        if (o.sq)
          r += D(
            'M' + [[P[0][0], y], ...P, [P.at(-1)[0], y]].map(p => p.map(N).join(' ')).join('L') + 'Z',
            `fill="${BL}" fill-opacity=".18" stroke="none"`,
          );
        r += poly(P, `stroke="${o.kind == 'double' && i % 2 ? '#b45309' : BL}"`);
      });
      INFO.set(o.id, [
        `Énergies en unité E₁ du puits infini : ${q.S.map(s => nb(s.E / E1)).join(' ; ')}`,
        inf
          ? 'Eₙ = n²π²ħ²/(2mL²), avec n − 1 nœuds à l’intérieur.'
          : o.kind == 'fini'
            ? `${q.S.length} état${q.S.length > 1 ? 's' : ''} lié${q.S.length > 1 ? 's' : ''} affiché${q.S.length > 1 ? 's' : ''} ; la fonction d’onde déborde du puits.`
            : o.kind == 'double'
              ? 'Les niveaux vont par paires : état symétrique, puis antisymétrique.'
              : 'Niveaux régulièrement espacés : Eₙ ∝ n + 1/2.',
      ]);
      return r;
    },
  },
);
const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
  cd = (a, b) => {
    const d = b[0] ** 2 + b[1] ** 2;
    return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
  },
  ce = z => [Math.exp(z[0]) * Math.cos(z[1]), Math.exp(z[0]) * Math.sin(z[1])];
/* onde plane venant de la gauche ; longueurs en ħ/√(2mV₀), e = E/V₀ */
function diffu(o) {
  let e = Math.max(0.01, Math.min(20, o.e));
  if (Math.abs(e - 1) < 1e-4) e = 1.0001;
  const b = Math.max(0.1, o.b),
    ba = o.kind == 'barrière',
    kk = x => (x >= 0 ? [Math.sqrt(x), 0] : [0, Math.sqrt(-x)]),
    k1 = [Math.sqrt(e), 0],
    k2 = kk(e - 1),
    i = [0, 1],
    R = ba
      ? [
          [-1 / 0, k1],
          [0, k2],
          [b, k1],
        ]
      : [
          [-1 / 0, k1],
          [0, k2],
        ],
    C = [];
  C[R.length - 1] = [
    [1, 0],
    [0, 0],
  ];
  for (let j = R.length - 1; j > 0; j--) {
    const x = R[j][0],
      q = R[j][1],
      p = R[j - 1][1],
      ep = ce(cm(cm(i, q), [x, 0])),
      em = ce(cm(cm(i, q), [-x, 0])),
      [A, B] = C[j],
      f = [0, 1].map(t => cm(A, ep)[t] + cm(B, em)[t]),
      g = [0, 1].map(t => cm(A, ep)[t] - cm(B, em)[t]),
      h = cd(cm(q, g), p),
      a = cm([0.5, 0], cm([f[0] + h[0], f[1] + h[1]], ce(cm(cm(i, p), [-x, 0])))),
      c = cm([0.5, 0], cm([f[0] - h[0], f[1] - h[1]], ce(cm(cm(i, p), [x, 0]))));
    C[j - 1] = [a, c];
  }
  const A0 = C[0][0],
    rr = cd(C[0][1], A0),
    t = cd([1, 0], A0),
    R2 = rr[0] ** 2 + rr[1] ** 2,
    kf = R.at(-1)[1],
    T = kf[1] > 0 ? 0 : ((t[0] ** 2 + t[1] ** 2) * kf[0]) / k1[0];
  return {
    e,
    b,
    ba,
    R: R2,
    T,
    psi: x => {
      let j = 0;
      while (j + 1 < R.length && x >= R[j + 1][0]) j++;
      const q = R[j][1],
        u = cm(C[j][0], ce(cm(cm(i, q), [x, 0]))),
        v = cm(C[j][1], ce(cm(cm(i, q), [-x, 0])));
      return cd([u[0] + v[0], u[1] + v[1]], A0);
    },
  };
}
def(
  'diffu',
  'Marche ou barrière de potentiel',
  { kind: 'barrière', e: 0.6, b: 2, ph: 0, sq: false, w2: 380, h: 210 },
  {
    norot: 1,
    syn: 'effet tunnel transmission reflexion quantique schrodinger evanescente',
    f: [
      'kind:Potentiel:marche|barrière',
      'e:Énergie E/V₀:n',
      'b:Largeur de la barrière (en ħ/√(2mV₀)):n',
      'sq:Densité |ψ|² au lieu de Re ψ:b',
      'ph:Phase (°):n',
      ...F2,
    ],
    box: box2,
    h: o => [
      ...corner(o),
      [
        -o.w2 / 2,
        o.h / 2 - (o.e / dtop(o)) * (o.h - 20),
        (o, x, y) => (o.e = +Math.max(0.05, ((o.h / 2 - y) / (o.h - 20)) * dtop(o)).toPrecision(2)),
      ],
    ],
    draw(o) {
      const q = diffu(o),
        w = o.w2,
        h = o.h,
        tp = dtop(o),
        xa = -22,
        xb = q.ba ? q.b + 20 : 20,
        X = x => -w / 2 + ((x - xa) / (xb - xa)) * w,
        Y = e => h / 2 - (e / tp) * (h - 20),
        y = Y(q.e),
        am = Math.min(34, h * 0.16),
        f = rad(o.ph);
      let r =
        arr(-w / 2, h / 2, -w / 2, -h / 2 - 6, 'stroke-width="1.3"', 9) +
        lab('E', -w / 2, -h / 2 - 18) +
        arr(-w / 2, h / 2, w / 2 + 12, h / 2, 'stroke-width="1.3"', 9) +
        lab('x', w / 2 + 22, h / 2);
      const V = q.ba
        ? [
            [-w / 2, h / 2],
            [X(0), h / 2],
            [X(0), Y(1)],
            [X(q.b), Y(1)],
            [X(q.b), h / 2],
            [w / 2, h / 2],
          ]
        : [
            [-w / 2, h / 2],
            [X(0), h / 2],
            [X(0), Y(1)],
            [w / 2, Y(1)],
          ];
      r +=
        D(
          'M' + [...V, ...(q.ba ? [] : [[w / 2, h / 2]])].map(p => p.map(N).join(' ')).join('L') + 'Z',
          'fill="#e9edf0" stroke="none"',
        ) +
        poly(V, 'stroke-width="2.4"') +
        lab('V_0', X(q.ba ? q.b / 2 : 12), Y(1) - 12, '', 16) +
        Ln(-w / 2, y, w / 2, y, `stroke="${RG}" stroke-width="1" ` + DA) +
        TX('E', w / 2 + 4, y, RG);
      r += poly(
        lin(xa, xb, 420).map(x => {
          const z = q.psi(x);
          return [X(x), y - am * (o.sq ? (z[0] ** 2 + z[1] ** 2) / 2 : z[0] * Math.cos(f) + z[1] * Math.sin(f))];
        }),
        `stroke="${BL}"`,
      );
      INFO.set(o.id, [
        `Transmission T = ${nb(q.T)}, réflexion R = ${nb(q.R)}`,
        q.ba
          ? q.e < 1
            ? 'E < V₀ : effet tunnel, onde évanescente dans la barrière.'
            : 'E > V₀ : réflexion partielle, absente en mécanique classique.'
          : q.e < 1
            ? 'E < V₀ : réflexion totale, avec pénétration sur δ = ħ/√(2m(V₀ − E)).'
            : 'E > V₀ : réflexion partielle, absente en mécanique classique.',
      ]);
      return r;
    },
  },
);
const dtop = o => Math.max(1.5, o.e * 1.45);
def(
  'battem',
  'Superposition de deux états',
  { a: 1, b: 2, tt: 0, w2: 240, h: 120 },
  {
    norot: 1,
    syn: 'battement oscillation densite probabilite puits infini temps',
    f: ['a:Premier état:n', 'b:Second état:n', 'tt:Instant (en fraction de période):n', ...F2],
    box: box2,
    h: corner,
    draw(o) {
      const a = Math.max(1, Math.round(o.a)),
        b = Math.max(1, Math.round(o.b)),
        w = o.w2,
        h = o.h,
        c = Math.cos(2 * Math.PI * o.tt),
        g = x =>
          Math.sin(a * Math.PI * x) ** 2 +
          Math.sin(b * Math.PI * x) ** 2 +
          2 * c * Math.sin(a * Math.PI * x) * Math.sin(b * Math.PI * x),
        P = lin(0, 1, 160).map(x => [-w / 2 + x * w, h / 2 - (g(x) / 4) * (h - 14)]);
      INFO.set(
        o.id,
        a == b
          ? ['Un seul état : densité indépendante du temps.']
          : [`La densité oscille à la fréquence (E${b} − E${a})/h = ${nb(Math.abs(b * b - a * a))} E₁/h.`],
      );
      return (
        D('M' + P.map(p => p.map(N).join(' ')).join('L') + 'Z', `fill="${BL}" fill-opacity=".18" stroke="none"`) +
        poly(P, `stroke="${BL}"`) +
        D(`M${-w / 2} ${-h / 2}V${h / 2}H${w / 2}V${-h / 2}`, 'stroke-width="2.4"') +
        lab(`|\\psi(x,t)|^2`, 0, -h / 2 - 8, '', 16) +
        lab(o.tt ? `t = ${fv(o.tt).replace(',', '{,}')} T` : 't = 0', w / 2 - 34, -h / 2 + 12, '', 14)
      );
    },
  },
);

def(
  'niveaux',
  'Niveaux d’énergie et transitions',
  { txt: '0 ; E_1 ; 6\n1 ; E_2 ; 2\n1 > 2 | absorption\n2 > 1 | émission spontanée\n2 > 1 | émission stimulée', w2: 300, h: 170 },
  {
    norot: 1,
    syn: 'laser absorption emission population atome quantique boltzmann inversion',
    f: ['txt:Niveaux et transitions:t', ...F2],
    box: box2,
    h: corner,
    draw(o) {
      const L = nivl(o),
        n = L.n,
        w = o.w2,
        h = o.h;
      if (!n.length) return Re(...box2(o)) + lab('\\text{Aucun niveau}', 0, 0, '', 14);
      const E = n.map(q => q.E),
        a = Math.min(...E),
        b = Math.max(...E),
        Y = e => (b == a ? 0 : h / 2 - 14 - ((e - a) / (b - a)) * (h - 40));
      let r = '';
      for (const q of n) {
        r += Ln(-w / 2, Y(q.E), w / 2, Y(q.E), 'stroke-width="2.4"') + lab(q.n, w / 2 + 9, Y(q.E), 'l');
        for (let i = 0; i < Math.min(14, q.p || 0); i++)
          r += Ci(-w / 2 + 10 + i * 11, Y(q.E) - 6, 4, `fill="${BL}" stroke="none"`);
      }
      const m = L.t.length;
      L.t.forEach((t, i) => {
        const A = n[t.a - 1],
          B = n[t.b - 1];
        if (!A || !B) return;
        const x = -w / 2 + w * 0.3 + ((i + 0.5) * w * 0.7) / m,
          u = B.E > A.E,
          c = u ? RG : VT,
          k = K;
        K = c;
        r += arr(x, Y(A.E), x, Y(B.E), `stroke="${c}"`, 11);
        String(t.n)
          .split(' ')
          .forEach(
            (z, j, l) => (r += lab(`\\text{${z}}`, x + 7, (Y(A.E) + Y(B.E)) / 2 + (j - (l.length - 1) / 2) * 15, 'l', 13)),
          );
        K = k;
      });
      return r;
    },
  },
);
function nivl(o) {
  const n = [],
    t = [],
    e = [];
  String(o.txt)
    .split('\n')
    .forEach((l, i) => {
      if (!l.trim()) return;
      const [b, q = ''] = l.split('|'),
        m = /^\s*(\d+)\s*>\s*(\d+)\s*$/.exec(b);
      if (m) {
        t.push({ a: +m[1], b: +m[2], n: q.trim() });
        return;
      }
      const c = l.split(';'),
        E = num(c[0]);
      if (isFinite(E)) n.push({ E, n: (c[1] || '').trim(), p: Math.max(0, Math.round(num(c[2]) || 0)) });
      else e.push(i + 1);
    });
  return { n, t, e };
}
