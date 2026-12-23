C('Thermodynamique');
def(
  'source',
  'Source ou système',
  { w2: 140, h: 46, lab: '\\text{Source chaude } T_c', fond: '#fde4dc' },
  {
    syn: 'thermostat reservoir',
    f: ['lab:Texte', 'fond:Fond:c', 'w2:Largeur:n', 'h:Hauteur:n'],
    box: o => [-o.w2 / 2, -o.h / 2, o.w2, o.h],
    an: sides,
    h: corner,
    draw: o => Re(-o.w2 / 2, -o.h / 2, o.w2, o.h, `fill="${esc(o.fond)}"`) + lab(o.lab, 0, 0),
  },
);
def(
  'machine',
  'Machine cyclique',
  { d: 90, lab: '\\text{Système}', W: '', Qc: '', Qf: '', Tc: '', Tf: '' },
  {
    syn: 'moteur pompe chaleur ditherme fluide',
    f: ['lab:Texte', 'd:Diamètre:n', 'W:W reçu (J)', 'Qc:Qc reçu (J)', 'Qf:Qf reçu (J)', 'Tc:Tc (K)', 'Tf:Tf (K)'],
    box: o => [-o.d / 2, -o.d / 2, o.d, o.d],
    an: o => [
      [0, 0],
      [-o.d / 2, 0],
      [o.d / 2, 0],
      [0, -o.d / 2],
      [0, o.d / 2],
    ],
    draw: o => Ci(0, 0, o.d / 2, WH) + lab(o.lab, 0, 0),
  },
);
def(
  'piston',
  'Enceinte à piston',
  { w2: 100, h: 130, p: 55, lab: '\\text{gaz}', Pe: 'P_0' },
  {
    syn: 'cylindre gaz',
    f: ['lab:Contenu', 'Pe:Extérieur', 'p:Position du piston (%):n', 'w2:Largeur:n', 'h:Hauteur:n'],
    box: o => [-o.w2 / 2, -o.h / 2 - 26, o.w2, o.h + 26],
    an: o => [[0, o.h / 2 - (o.h * o.p) / 100 - 6]],
    h: corner,
    draw(o) {
      const w = o.w2 / 2,
        h = o.h / 2,
        y = h - (o.h * Math.max(5, Math.min(95, o.p))) / 100;
      return (
        Re(-w, y, 2 * w, h - y, 'fill="#e4eefb" stroke="none"') +
        D(`M${N(-w)} ${N(-h)}V${N(h)}H${N(w)}V${N(-h)}`) +
        Re(-w, y - 10, 2 * w, 10, 'fill="#c8d0d7"') +
        Ln(0, y - 10, 0, -h - 20) +
        Ln(-14, -h - 20, 14, -h - 20) +
        lab(o.lab, 0, (y + h) / 2) +
        lab(o.Pe, w * 0.55, (-h + y - 10) / 2)
      );
    },
  },
);
const trap = (k, n, p, s) =>
  def(
    k,
    n,
    { lab: '' },
    {
      syn: s,
      f: ['lab:Nom'],
      box: () => [-28, -32, 56, 64],
      an: () => [
        [-28, 0],
        [28, 0],
      ],
      draw: o => D(p, WH) + lab(o.lab, 0, 0),
    },
  );
trap('turbine', 'Turbine', 'M-28 -14L28 -32V32L-28 14Z', 'detente');
trap('compr', 'Compresseur', 'M-28 -32L28 -14V14L-28 32Z', 'pompe');
def(
  'detendeur',
  'Détendeur',
  { lab: '' },
  {
    syn: 'vanne laval',
    f: ['lab:Nom'],
    box: () => [-20, -14, 40, 28],
    an: () => [
      [-20, 0],
      [20, 0],
    ],
    draw: o => D('M-20 -13L20 13V-13L-20 13Z', WH) + lab(o.lab, 0, -25),
  },
);
def(
  'echangeur',
  'Échangeur',
  { lab: '' },
  {
    syn: 'condenseur evaporateur',
    f: ['lab:Nom'],
    box: () => [-26, -26, 52, 52],
    an: () => [
      [-26, 0],
      [26, 0],
    ],
    draw: o => Ci(0, 0, 26, WH) + D('M-26 0H-14L-7 -12L7 12L14 0H26') + lab(o.lab, 0, -39),
  },
);
const CY = {
  Carnot: [
    [1, 4, 'T'],
    [2, 2, 'S'],
    [4.234, 0.7, 'T'],
    [2.117, 1.4, 'S'],
  ],
  Stirling: [
    [1, 4, 'T'],
    [2.5, 1.6, 'V'],
    [2.5, 0.8, 'T'],
    [1, 2, 'V'],
  ],
  'Otto (Beau de Rochas)': [
    [4, 1, 'S'],
    [1, 6.964, 'V'],
    [1, 12, 'S'],
    [4, 1.723, 'V'],
  ],
  Diesel: [
    [5, 1, 'S'],
    [1, 9.518, 'P'],
    [2, 9.518, 'S'],
    [5, 2.639, 'V'],
  ],
  'Brayton (Joule)': [
    [4, 1, 'S'],
    [1.267, 5, 'P'],
    [2.6, 5, 'S'],
    [8.21, 1, 'P'],
  ],
};
// étapes libres : « isotherme 2 » va au volume 2, « isochore 1 » va à la pression 1
function cyc(o) {
  if (o.kind != 'Personnalisé') return { q: CY[o.kind] || CY.Carnot };
  const n = t => parseFloat(String(t).replace(',', '.')),
    [v0, p0] = String(o.A0).split(';').map(n);
  if (!(v0 > 0 && p0 > 0)) return { q: CY.Carnot, err: 'Point de départ non compris (exemple : 1 ; 4).' };
  const q = [[v0, p0]];
  let v = v0,
    p = p0;
  for (const e of String(o.seq).split(';').slice(0, 9)) {
    const m = /^\s*(isot|adia|isen|isoc|isob)\S*\s+([\d.,]+)/i.exec(e),
      x = m && n(m[2]);
    if (!(x > 0)) return { q: q.length > 1 ? q : CY.Carnot, ouvert: q.length > 1, err: `Étape non comprise : « ${e.trim()} ».` };
    const k = m[1].toLowerCase(),
      c = q.at(-1);
    if (k == 'isot') {
      c[2] = 'T';
      p = (p * v) / x;
      v = x;
    } else if (k == 'adia' || k == 'isen') {
      c[2] = 'S';
      p = p * (v / x) ** 1.4;
      v = x;
    } else if (k == 'isoc') {
      c[2] = 'V';
      p = x;
    } else {
      c[2] = 'P';
      v = x;
    }
    q.push([v, p]);
  }
  if (Math.abs(v - v0) < 0.02 * v0 && Math.abs(p - p0) < 0.02 * p0) {
    q.pop();
    return { q };
  }
  return { q, ouvert: true, err: `Le cycle ne se referme pas : arrivée en v = ${nb(v)}, P = ${nb(p)}.` };
}
function travail(o) {
  const { q, ouvert } = cyc(o);
  if (ouvert) return null;
  let W = 0;
  q.forEach((a, i) => {
    const b = q[(i + 1) % q.length];
    W -=
      a[2] == 'T'
        ? a[0] * a[1] * Math.log(b[0] / a[0])
        : a[2] == 'S'
          ? (a[0] * a[1] - b[0] * b[1]) / 0.4
          : ((a[1] + b[1]) / 2) * (b[0] - a[0]);
  });
  return o.kind != 'Personnalisé' && o.sens != 'moteur' ? -W : W;
}
def(
  'cycle',
  'Cycle en diagramme (P,v)',
  {
    w2: 240,
    h: 190,
    kind: 'Carnot',
    A0: '1 ; 4',
    seq: 'isotherme 2 ; isochore 1 ; isobare 1 ; isochore 4',
    sens: 'moteur',
    fill: true,
    pts: true,
  },
  {
    syn: 'carnot clapeyron stirling otto diesel brayton',
    f: [
      'kind:Cycle:' + Object.keys(CY).join('|') + '|Personnalisé',
      'A0:Départ : v ; P',
      'seq:Étapes (perso)',
      'sens:Sens:moteur|récepteur',
      'pts:Nommer les points:b',
      'fill:Colorer l’aire:b',
      'w2:Largeur:n',
      'h:Hauteur:n',
    ],
    box: o => [-o.w2 / 2, -o.h / 2, o.w2, o.h],
    h: corner,
    draw(o) {
      const Q = cyc(o),
        q = Q.q,
        nq = q.length,
        vm = Math.max(...q.map(p => p[0])) * 1.12,
        pm = Math.max(...q.map(p => p[1])) * 1.12,
        x = v => -o.w2 / 2 + (v / vm) * (o.w2 - 10),
        y = p => o.h / 2 - (p / pm) * (o.h - 10);
      let all = [],
        r = '',
        a = '';
      q.forEach((p, i) => {
        if (!p[2]) return;
        const n = q[(i + 1) % nq],
          s = [];
        for (let k = 0; k <= 24; k++) {
          const t = k / 24,
            v = p[0] + (n[0] - p[0]) * t,
            P = p[2] == 'T' ? (p[1] * p[0]) / v : p[2] == 'S' ? p[1] * (p[0] / v) ** 1.4 : p[1] + (n[1] - p[1]) * t;
          s.push([x(v), y(P)]);
        }
        all.push(...s);
        let A = s[11],
          B = s[13];
        if (o.kind != 'Personnalisé' && o.sens != 'moteur') [A, B] = [B, A];
        a += head(B[0], B[1], Math.atan2(B[1] - A[1], B[0] - A[0]), 11);
      });
      r =
        D(
          'M' + all.map(p => p.map(N).join(' ')).join('L') + (Q.ouvert ? '' : 'Z'),
          o.fill && !Q.ouvert ? 'fill="#fbe3d6" fill-opacity=".7"' : '',
        ) + a;
      r +=
        arr(-o.w2 / 2, o.h / 2, o.w2 / 2, o.h / 2, 'stroke-width="1.5"') +
        arr(-o.w2 / 2, o.h / 2, -o.w2 / 2, -o.h / 2, 'stroke-width="1.5"') +
        lab('v', o.w2 / 2 - 4, o.h / 2 + 15) +
        lab('P', -o.w2 / 2 - 14, -o.h / 2 + 6);
      if (o.pts) {
        q.forEach((p, i) => {
          const X = x(p[0]),
            Y = y(p[1]),
            n = q[(i + 1) % nq],
            m = q[(i + nq - 1) % nq],
            tx = x(n[0]) - x(m[0]),
            ty = y(n[1]) - y(m[1]),
            d = Math.hypot(tx, ty) || 1;
          r += Ci(X, Y, 2.6, fl()) + lab('ABCDEFGHIJ'[i], X + (ty / d) * 15, Y - (tx / d) * 15);
        });
      }
      return r;
    },
  },
);
const box2 = o => [-o.w2 / 2, -o.h / 2, o.w2, o.h],
  F2 = ['w2:Largeur:n', 'h:Hauteur:n'];
def(
  'pompe',
  'Pompe',
  { lab: '' },
  {
    syn: 'circulateur',
    f: ['lab:Nom'],
    box: () => [-26, -26, 52, 52],
    an: () => [
      [-26, 0],
      [26, 0],
    ],
    draw: o => Ci(0, 0, 26, WH) + D('M-13 -22L26 0L-13 22') + lab(o.lab, 0, -39),
  },
);
def(
  'chaud',
  'Chaudière',
  { w2: 70, h: 70, lab: '' },
  {
    syn: 'combustion foyer generateur vapeur',
    f: ['lab:Nom', ...F2],
    box: box2,
    an: sides,
    h: corner,
    draw: o =>
      Re(-o.w2 / 2, -o.h / 2, o.w2, o.h, WH) +
      D(`M${N(-o.w2 / 2)} 0H-20L-10 -12L4 12L14 0H${N(o.w2 / 2)}`) +
      D(`M-9 ${N(o.h / 2 - 5)}q-6 -10 2 -16q1 6 5 6q1 -8 6 -10q8 12 1 20Z`, `stroke="${RG}" stroke-width="1.4"`) +
      lab(o.lab, 0, -o.h / 2 - 13),
  },
);
def(
  'tuyere',
  'Tuyère',
  { lab: '' },
  {
    syn: 'acceleration jet',
    f: ['lab:Nom'],
    box: () => [-34, -24, 68, 48],
    an: () => [
      [-34, 0],
      [34, 0],
    ],
    draw: o => D('M-34 -24C-6 -22 2 -10 34 -9M-34 24C-6 22 2 10 34 9') + lab(o.lab, 0, -34),
  },
);
def(
  'melange',
  'Mélangeur ou séparateur',
  { sepa: false, lab: '' },
  {
    syn: 'ballon te jonction',
    f: ['sepa:Séparateur:b', 'lab:Nom'],
    box: () => [-40, -30, 80, 60],
    an: o =>
      o.sepa
        ? [
            [-40, 0],
            [40, -18],
            [40, 18],
          ]
        : [
            [-40, -18],
            [-40, 18],
            [40, 0],
          ],
    draw: o =>
      Re(-22, -28, 44, 56, WH + ' rx="8"') +
      (o.sepa
        ? arr(-40, 0, -22, 0, '', 9) + arr(22, -18, 40, -18, '', 9) + arr(22, 18, 40, 18, '', 9)
        : arr(-40, -18, -22, -18, '', 9) + arr(-40, 18, -22, 18, '', 9) + arr(22, 0, 40, 0, '', 9)) +
      lab(o.lab, 0, 0, '', 15),
  },
);
def(
  'calo',
  'Calorimètre',
  { w2: 130, h: 140, niv: 60, lab: '\\text{eau}' },
  {
    syn: 'vase dewar agitateur thermometre',
    f: ['lab:Contenu', 'niv:Remplissage (%):n', ...F2],
    box: o => [-o.w2 / 2, -o.h / 2 - 30, o.w2, o.h + 30],
    h: corner,
    draw(o) {
      const a = o.w2 / 2,
        b = o.h / 2,
        y = b - 10 - ((o.h - 24) * Math.max(5, Math.min(95, o.niv))) / 100;
      return (
        Re(-a + 10, y, o.w2 - 20, b - 10 - y, 'fill="#dbe9f6" stroke="none"') +
        D(`M${-a} ${-b}V${b}H${a}V${-b}M${-a + 10} ${-b}V${b - 10}H${a - 10}V${-b}`) +
        Re(-a - 4, -b - 9, o.w2 + 8, 9, 'fill="#e9edf0"') +
        Ln(-a * 0.45, -b - 30, -a * 0.45, b - 34) +
        D(`M${N(-a * 0.45 - 10)} ${N(b - 34)}h20`) +
        Ln(a * 0.35, -b - 28, a * 0.35, b - 34, 'stroke-width="4"') +
        Ci(a * 0.35, b - 30, 5, `fill="${RG}"`) +
        lab(o.lab, 0, (y + b) / 2 + 4)
      );
    },
  },
);
C('Diagrammes thermodynamiques');
/* Fluide de van der Waals en variables réduites : tous les diagrammes sont cohérents entre eux */
const VC = 2.6,
  vP = (T, v) => (8 * T) / (3 * v - 1) - 3 / v / v,
  vS = (T, v) => (8 / 3) * (VC * Math.log(T) + Math.log(3 * v - 1)),
  vH = (T, v) => T * ((8 / 3) * VC + (8 * v) / (3 * v - 1)) - 6 / v,
  ST = (T, v, P) => ({ P: P ?? vP(T, v), T, v, s: vS(T, v), h: vH(T, v) }),
  bis = (f, a, b, n = 60) => {
    let fa = f(a);
    for (let i = 0; i < n; i++) {
      const m = (a + b) / 2,
        q = f(m);
      if (q > 0 == fa > 0) {
        a = m;
        fa = q;
      } else b = m;
    }
    return (a + b) / 2;
  };
const SAT = new Map();
function sat(T) {
  if (T >= 0.99995) {
    const c = ST(1, 1, 1);
    return { P: 1, l: c, g: c };
  }
  const k = T.toFixed(9);
  if (SAT.has(k)) return SAT.get(k);
  if (SAT.size > 4000) SAT.clear();
  const f = v => 4 * T * v ** 3 - (3 * v - 1) ** 2,
    a = bis(f, 1 / 3, 1),
    b = bis(f, 1, 60),
    lo = Math.max(1e-7, vP(T, a)),
    L = P => bis(v => vP(T, v) - P, 1 / 3 + 1e-9, a),
    G = P => bis(v => vP(T, v) - P, b, 1e6, 80),
    g = (v, P) => (-8 / 3) * T * Math.log(3 * v - 1) - 3 / v + P * v,
    P = bis(P => g(L(P), P) - g(G(P), P), lo, vP(T, b), 50),
    r = { P, l: ST(T, L(P), P), g: ST(T, G(P), P) };
  SAT.set(k, r);
  return r;
}
const satP = P => sat(bis(T => sat(T).P - P, 0.45, 0.99999, 36)),
  mix = (q, x) => {
    const m = k => q.l[k] + x * (q.g[k] - q.l[k]);
    return { P: q.P, T: q.l.T, v: m('v'), s: m('s'), h: m('h'), x };
  };
function st(P, T) {
  if (T >= 1)
    return ST(
      T,
      bis(v => vP(T, v) - P, 1 / 3 + 1e-9, 1e5, 80),
      P,
    );
  const f = v => 4 * T * v ** 3 - (3 * v - 1) ** 2;
  return P > sat(T).P
    ? ST(
        T,
        bis(v => vP(T, v) - P, 1 / 3 + 1e-9, bis(f, 1 / 3, 1)),
        P,
      )
    : ST(
        T,
        bis(v => vP(T, v) - P, bis(f, 1, 60), 1e6, 80),
        P,
      );
}
function byK(P, k, y) {
  if (P < 0.9999) {
    const q = satP(P);
    if (y >= q.l[k] - 1e-6 && y <= q.g[k] + 1e-6) return mix(q, Math.max(0, Math.min(1, (y - q.l[k]) / (q.g[k] - q.l[k]))));
    const T = q.l.T;
    return y < q.l[k]
      ? st(
          P,
          bis(t => st(P, t)[k] - y, 0.4, T - 1e-7, 34),
        )
      : st(
          P,
          bis(t => st(P, t)[k] - y, T + 1e-7, 5, 36),
        );
  }
  return st(
    P,
    bis(t => st(P, t)[k] - y, 0.4, 5, 38),
  );
}
const lin = (a, b, n) => [...Array(n + 1)].map((_, i) => a + ((b - a) * i) / n),
  geo = (a, b, n) => lin(Math.log(a), Math.log(b), n).map(Math.exp);
const PTH = {
  S: (a, P, n = 22) => geo(a.P, P, n).map(p => byK(p, 's', a.s)),
  H: (a, P, n = 22) => geo(a.P, P, n).map(p => byK(p, 'h', a.h)),
  P: (a, b, n = 40) => lin(a.h, b.h, n).map(h => byK(a.P, 'h', h)),
};
const CYC = {
  réfrigérateur: (T1, T2) => {
    const a = sat(T1).g,
      P2 = sat(T2).P,
      A = PTH.S(a, P2),
      b = A.at(-1),
      c = sat(T2).l,
      C = PTH.H(c, a.P),
      d = C.at(-1);
    return {
      p: [a, b, c, d],
      w: [A, PTH.P(b, c), C, PTH.P(d, a)],
      i: [
        `Efficacité en froid : ${nb((a.h - d.h) / (b.h - a.h))} (Carnot : ${nb(T1 / (T2 - T1))})`,
        `Titre en vapeur après détente : ${nb(d.x ?? 0)}`,
      ],
    };
  },
  'machine à vapeur': (T1, T2, Ts) => {
    const a = sat(T1).l,
      P2 = sat(T2).P,
      A = PTH.S(a, P2, 8),
      b = A.at(-1),
      c = Ts > T2 + 0.001 ? st(P2, Ts) : sat(T2).g,
      C = PTH.S(c, a.P),
      d = C.at(-1);
    return {
      p: [a, b, c, d],
      w: [A, PTH.P(b, c, 70), C, PTH.P(d, a)],
      i: [
        `Rendement : ${nb(((c.h - d.h - b.h + a.h) / (c.h - b.h)) * 100)} % (Carnot entre les extrêmes : ${nb((1 - T1 / c.T) * 100)} %)`,
        d.x != null ? `Titre en vapeur en sortie de turbine : ${nb(d.x)}` : 'Vapeur sèche en sortie de turbine',
      ],
    };
  },
};
const DK = {
    '(P,v)': ['v', 'P', [0.34, 7], [0, 1.5]],
    '(T,s)': ['s', 'T', null, [0.58, 1.25]],
    '(P,h)': ['h', 'P', null, [0.06, 1.8]],
    '(h,s)': ['s', 'h', null, null],
  },
  DD = {
    '(P,v)': { iT: '0,8 ; 0,9 ; 1 ; 1,1', iP: '', iS: '', iH: '', ix: '' },
    '(P,T)': {},
    '(T,s)': { iT: '', iP: '0,2 ; 0,5 ; 1 ; 1,5', iS: '', iH: '', ix: '' },
    '(P,h)': { iT: '0,8 ; 0,9 ; 1 ; 1,1', iP: '', iS: '', iH: '', ix: '0,25 ; 0,5 ; 0,75' },
    '(h,s)': { iT: '', iP: '0,2 ; 0,5 ; 1', iS: '', iH: '', ix: '' },
  },
  DC = new Map();
function dcalc(o) {
  const ks = ['kind', 'iT', 'iP', 'iS', 'iH', 'ix', 'cy', 'T1', 'T2', 'Ts'],
    key = ks.map(k => o[k]).join('|');
  if (DC.has(key)) return DC.get(key);
  if (DC.size > 40) DC.clear();
  const L = t =>
      String(t)
        .split(';')
        .map(num)
        .filter(v => isFinite(v) && v > 0)
        .slice(0, 8),
    Ts = lin(0, 1, 46).map(u => 0.55 + 0.45 * (1 - (1 - u) ** 2)),
    S = Ts.map(sat),
    D = { sat: [...S.map(q => q.l), ...S.map(q => q.g).reverse()], c: [], e: null },
    Ps = geo(0.05, 2.2, 46);
  for (const T of L(o.iT)) {
    if (T < 0.5 || T > 3) continue;
    let P = Ps;
    if (T < 1) {
      const q = sat(T);
      D.c.push([
        'T',
        [...geo(0.03, q.P * 0.9999, 40).map(p => st(p, T)), q.g, q.l, ...geo(q.P * 1.0001, 2.4, 40).map(p => st(p, T))],
        T,
      ]);
    } else D.c.push(['T', [...geo(0.03, 0.7, 50), ...lin(0.705, 1.6, 110), ...geo(1.62, 2.4, 12)].map(p => st(p, T)), T]);
  }
  for (const P of L(o.iP)) {
    if (P < 0.03 || P > 3) continue;
    const a = st(P, 0.52),
      b = st(P, 1.6);
    D.c.push(['P', lin(a.h, b.h, 60).map(h => byK(P, 'h', h)), P]);
  }
  const sl = sat(0.6).l.s,
    sg = sat(0.6).g.s,
    hl = sat(0.6).l.h,
    hg = Math.max(...S.map(q => q.g.h));
  for (const u of L(o.iS)) if (u <= 1.5) D.c.push(['S', Ps.map(P => byK(P, 's', sl + u * (sg - sl))), u]);
  for (const u of L(o.iH)) if (u <= 1.5) D.c.push(['H', Ps.map(P => byK(P, 'h', hl + u * (hg - hl))), u]);
  for (const x of L(o.ix)) if (x < 1) D.c.push(['x', S.map(q => mix(q, x)), x]);
  if (CYC[o.cy]) {
    if (o.T1 >= 0.52 && o.T2 <= 0.985 && o.T2 > o.T1 + 0.01) D.cy = CYC[o.cy](o.T1, o.T2, o.Ts);
    else D.e = 'Cycle : il faut 0,52 ≤ T froide < T chaude ≤ 0,985 (températures réduites).';
  }
  DC.set(key, D);
  return D;
}
const FAM = {
  T: [RG, 'isotherme'],
  P: [BL, 'isobare'],
  S: [VT, 'isentropique'],
  H: ['#6a3fa0', 'isenthalpique'],
  x: ['#7a8794', 'isotitre'],
};
def(
  'diag',
  'Diagramme d’un corps pur',
  { w2: 320, h: 230, kind: '(P,v)', ...DD['(P,v)'], cy: 'aucun', T1: 0.7, T2: 0.9, Ts: 1.1, zo: true, eau: false },
  {
    syn: 'clapeyron andrews saturation entropique mollier frigoriste point critique triple isotherme rankine vapeur changement etat cloche',
    f: [
      'kind:Diagramme:(P,v)|(P,T)|(T,s)|(P,h)|(h,s)',
      'cy:Cycle:aucun|réfrigérateur|machine à vapeur',
      'T1:T froide (réduite T/Tc):n',
      'T2:T chaude (réduite T/Tc):n',
      'Ts:T de surchauffe (vapeur):n',
      'zo:Nommer les zones:b',
      'iT:Isothermes (T/Tc)',
      'iP:Isobares (P/Pc)',
      'ix:Isotitres (0 à 1)',
      'iS:Isentropiques (0 à 1,5)',
      'iH:Isenthalpiques (0 à 1,5)',
      'eau:(P,T) de l’eau:b',
      ...F2,
    ],
    box: box2,
    h: corner,
    draw(o) {
      const w = o.w2,
        h = o.h;
      let r = '';
      const ax = (x, y) =>
        arr(-w / 2, h / 2, w / 2, h / 2, 'stroke-width="1.5"') +
        arr(-w / 2, h / 2, -w / 2, -h / 2, 'stroke-width="1.5"') +
        lab(x, w / 2 + 10, h / 2, 'l') +
        lab(y, -w / 2, -h / 2 - 13);
      if (o.kind == '(P,T)') {
        const X = T => -w / 2 + ((T - 0.3) / (1.25 - 0.3)) * (w - 12),
          Y = P => h / 2 - Math.sqrt(P / 1.75) * (h - 12),
          t = 0.6,
          Pt = sat(t).P,
          V = lin(t, 1, 40).map(T => [X(T), Y(sat(T).P)]),
          sb = lin(0.34, t, 24).map(T => [X(T), Y(Pt * Math.exp(-7 * (1 / T - 1 / t)))]),
          sg = o.eau ? -1 : 1,
          fu = [
            [X(t), Y(Pt)],
            [X(t + sg * 0.075), Y(1.7)],
          ];
        r +=
          poly(sb, `stroke="${BL}"`) +
          poly(V, `stroke="${BL}"`) +
          poly(fu, `stroke="${BL}"`) +
          Ci(X(t), Y(Pt), 3.4, fl()) +
          Ci(X(1), Y(1), 3.4, fl()) +
          lab('\\text{T}', X(t) + 12, Y(Pt) + 11, '', 15) +
          lab('\\text{C}', X(1) + 13, Y(1) - 6, '', 15);
        if (o.zo)
          r +=
            lab('\\text{solide}', X(0.43), Y(0.75), '', 16) +
            lab('\\text{liquide}', X(0.8), Y(1.15), '', 16) +
            lab('\\text{gaz}', X(0.95), Y(0.12), '', 16);
        INFO.set(o.id, [
          'T : point triple. C : point critique.',
          o.eau ? 'Eau : la courbe de fusion a une pente négative.' : 'Cas général : la courbe de fusion a une pente positive.',
          'Allure qualitative.',
        ]);
        return r + ax('T', 'P');
      }
      const D = dcalc(o),
        [kx, ky, bx, by] = DK[o.kind] || DK['(P,v)'],
        all = [...D.sat.filter(q => q.T >= 0.6), ...(D.cy ? D.cy.w.flat() : [])],
        rg = (k, m) => {
          const v = all.map(q => q[k]),
            a = Math.min(...v),
            b = Math.max(...v);
          return [a - (b - a) * 0.06, b + (b - a) * m];
        },
        hs = o.kind == '(h,s)' && !D.cy,
        Bx = bx
          ? [bx[0], Math.max(bx[1], ...(D.cy ? [Math.max(...D.cy.w.flat().map(q => q[kx])) * 1.08] : []))]
          : hs
            ? [ST(1, 1, 1).s - 0.15, rg(kx, 0.22)[1]]
            : rg(kx, 0.22),
        By = by
          ? [by[0], Math.max(by[1], ...(D.cy ? [Math.max(...D.cy.w.flat().map(q => q[ky])) * 1.06] : []))]
          : hs
            ? [mix(sat(0.62), 0.62).h, rg(ky, 0.16)[1]]
            : rg(ky, 0.16),
        lg = o.kind == '(P,h)',
        X = v => -w / 2 + ((v - Bx[0]) / (Bx[1] - Bx[0])) * (w - 12),
        Y = v => h / 2 - (lg ? Math.log(v / By[0]) / Math.log(By[1] / By[0]) : (v - By[0]) / (By[1] - By[0])) * (h - 12),
        cut = l => {
          const o2 = [];
          let c = [];
          for (let i = 0; i < l.length; i++) {
            const q = l[i],
              ok = q[kx] >= Bx[0] && q[kx] <= Bx[1] && q[ky] >= By[0] && q[ky] <= By[1],
              n = [q[kx], q[ky]];
            const pv = l[i - 1];
            if (pv && ok != (pv[kx] >= Bx[0] && pv[kx] <= Bx[1] && pv[ky] >= By[0] && pv[ky] <= By[1])) {
              let a = [pv[kx], pv[ky]],
                b = n;
              for (let k = 0; k < 24; k++) {
                const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
                  im = m[0] >= Bx[0] && m[0] <= Bx[1] && m[1] >= By[0] && m[1] <= By[1];
                if (im == ok) b = m;
                else a = m;
              }
              c.push(ok ? b : a);
            }
            if (ok) c.push(n);
            else if (c.length) {
              o2.push(c);
              c = [];
            }
          }
          if (c.length) o2.push(c);
          return o2.map(c => c.map(p => [X(p[0]), Y(p[1])]));
        };
      const cl = cut(D.sat);
      r += cl.map(c => D2p(c, h, o)).join('');
      const last = {};
      for (const [k, l] of D.c) {
        const [c] = FAM[k];
        for (const q of cut(l)) {
          r += poly(q, `stroke="${c}" stroke-width="1.3" ${k == 'x' ? DA : ''}`);
          if (q.length > 2) last[k] = q;
        }
      }
      r += cl.map(c => poly(c, 'stroke-width="2.2"')).join('');
      const cr = ST(1, 1, 1);
      r += Ci(X(cr[kx]), Y(cr[ky]), 3.4, fl()) + lab('\\text{C}', X(cr[kx]) + 2, Y(cr[ky]) - 13, '', 15);
      if (D.cy) {
        D.cy.w.forEach(l => {
          const q = l.map(p => [X(p[kx]), Y(p[ky])]);
          r += poly(q, `stroke="#b45309" stroke-width="2.8"`);
          let L = 0;
          const d = q.map((p, i) => (i ? (L += Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1])) : 0)),
            i = Math.max(
              1,
              d.findIndex(v => v >= L * 0.5),
            );
          if (L > 26) {
            const k = K;
            K = '#b45309';
            r += head(...q[i], Math.atan2(q[i][1] - q[i - 1][1], q[i][0] - q[i - 1][0]), 12);
            K = k;
          }
        });
        const P = D.cy.p.map(q => [X(q[kx]), Y(q[ky])]),
          g = [0, 1].map(k => P.reduce((s, q) => s + q[k], 0) / 4);
        P.forEach((q, i) => {
          const d = Math.hypot(q[0] - g[0], q[1] - g[1]) || 1,
            ne = j => P[j] && Math.hypot(P[j][0] - q[0], P[j][1] - q[1]) < 16,
            u = ne(i + 1) ? [-3, 14] : ne(i - 1) ? [-6, -14] : [((q[0] - g[0]) / d) * 13, ((q[1] - g[1]) / d) * 13];
          r += Ci(...q, 3.4, 'fill="#b45309" stroke="none"') + lab(String(i + 1), q[0] + u[0], q[1] + u[1], '', 16);
        });
      }
      for (const k in last) {
        const q = last[k],
          e =
            k == 'x' ? q[Math.floor(q.length * 0.2)] : q[k == 'T' && o.kind == '(P,v)' ? Math.floor(q.length * 0.3) : 0].concat(),
          kk = K;
        K = FAM[k][0];
        const z = q.reduce((a, b) => (b[0] > a[0] ? b : a));
        r +=
          k == 'x'
            ? ''
            : lab(`\\text{${FAM[k][1]}}`, Math.min(z[0], w / 2 - 34), z[1] < -h / 2 + 24 ? z[1] + 4 : z[1] - 10, '', 13);
        K = kk;
      }
      if (o.zo && !D.cy) {
        const u = sat(0.78),
          m = mix(u, hs ? 0.86 : 0.5),
          L = st(1.25, 0.72),
          G = st(o.kind == '(P,v)' ? 0.3 : 0.25, 1.02);
        const pt = (q, t, dx = 0, dy = 0) => {
          const x = X(q[kx]),
            y = Y(q[ky]);
          return x > -w / 2 && x < w / 2 && y > -h / 2 - 4 && y < h / 2 ? lab(`\\text{${t}}`, x + dx, y + dy, '', 15) : '';
        };
        r += pt(m, 'L+V', 0, o.kind == '(P,v)' ? 14 : 0) + (o.kind == '(P,v)' || hs ? '' : pt(L, 'L', -9)) + pt(G, 'V', 8);
      }
      INFO.set(o.id, [
        ...(D.cy ? D.cy.i : []),
        'Allures calculées pour un fluide de van der Waals : n’y lisez pas de valeurs d’un fluide réel.',
      ]);
      return r + ax(kx, lg ? 'P \\text{ (log)}' : ky);
    },
  },
);
const D2p = (c, h, o) =>
  o.kind == '(P,h)' || o.kind == '(T,s)' || o.kind == '(P,v)'
    ? D(
        'M' + c.map(p => p.map(N).join(' ')).join('L') + `L${N(c.at(-1)[0])} ${N(h / 2)}L${N(c[0][0])} ${N(h / 2)}Z`,
        'fill="#eef3fb" stroke="none"',
      )
    : '';
C('Transferts thermiques');
function murc(o) {
  const l = String(o.co)
    .split('\n')
    .map(t => {
      const [a, n = ''] = t.split('|'),
        q = a.split(';').map(num);
      return q[0] > 0 && q[1] > 0 ? { e: q[0], k: q[1], n: n.trim() } : null;
    })
    .filter(Boolean)
    .slice(0, 8);
  if (!l.length) return null;
  const R = [],
    hi = num(o.hi),
    he = num(o.he);
  if (hi > 0) R.push(1 / hi);
  l.forEach(q => R.push(q.e / q.k));
  if (he > 0) R.push(1 / he);
  const Rt = R.reduce((a, b) => a + b, 0),
    j = (o.Ti - o.Te) / Rt,
    T = [o.Ti];
  R.forEach(x => T.push(T.at(-1) - j * x));
  return { l, R, Rt, j, T, hi: hi > 0, he: he > 0 };
}
def(
  'mur',
  'Paroi et profil de température',
  {
    w2: 240,
    h: 150,
    co: '0,2 ; 1,7 | béton\n0,1 ; 0,04 | isolant\n0,05 ; 0,7 | brique',
    Ti: 20,
    Te: 0,
    hi: '8',
    he: '25',
    cir: true,
  },
  {
    norot: 1,
    syn: 'conduction resistance thermique isolation multicouche double vitrage fourier newton convection',
    f: [
      'co:Couches (épaisseur m ; conductivité | nom):t',
      'Ti:T à gauche (°C):n',
      'Te:T à droite (°C):n',
      'hi:Coefficient h à gauche',
      'he:Coefficient h à droite',
      'cir:Circuit équivalent:b',
      ...F2,
    ],
    box: o => [-o.w2 / 2 - 50, -o.h / 2, o.w2 + 100, o.h + (o.cir ? 56 : 0)],
    h: o => [
      [
        o.w2 / 2,
        o.h / 2,
        (o, x, y) => {
          o.w2 = Math.max(60, 2 * snap(x));
          o.h = Math.max(40, 2 * snap(y));
        },
      ],
    ],
    draw(o) {
      INFO.delete(o.id);
      const m = murc(o);
      if (!m) return Re(...box2(o)) + lab('\\text{Couches non comprises}', 0, 0, '', 14);
      const w = o.w2,
        h = o.h,
        E = m.l.reduce((a, q) => a + q.e, 0),
        mi = 0.12,
        W = m.l.map(q => mi + ((1 - mi * m.l.length) * q.e) / E),
        cols = ['#e9edf0', '#fbeccb', '#f3dcd2', '#dbe9f6', '#e4efe0'];
      let x = -w / 2,
        r = '';
      const xs = [x];
      m.l.forEach((q, i) => {
        r +=
          Re(x, -h / 2, W[i] * w, h, `fill="${cols[i % 5]}"`) + (q.n ? lab(nm(q.n), x + (W[i] * w) / 2, h / 2 - 12, '', 12) : '');
        x += W[i] * w;
        xs.push(x);
      });
      const Tm = Math.max(o.Ti, o.Te),
        Tn = Math.min(o.Ti, o.Te),
        Y = T => -h / 2 + 16 + ((Tm - T) / (Tm - Tn || 1)) * (h - 46),
        P = [[-w / 2 - 48, Y(m.T[0])]];
      let k = 0;
      if (m.hi) {
        P.push([-w / 2 - 18, Y(m.T[0])]);
        k = 1;
      }
      xs.forEach((X, i) => P.push([X, Y(m.T[k + i])]));
      P.push(m.he ? [w / 2 + 18, Y(o.Te)] : [w / 2, Y(o.Te)], [w / 2 + 48, Y(o.Te)]);
      r +=
        poly(P, `stroke="${RG}" stroke-width="2.4"`) +
        lab('T_1', -w / 2 - 40, Y(o.Ti) - 13) +
        lab('T_2', w / 2 + 42, Y(o.Te) - 13);
      if (Math.abs(m.j) > 1e-9) {
        const g = Math.sign(m.j);
        r += VV(-g * 32, h * 0.12, g * 64, 0, '\\vec{\\jmath}_{th}'.replace('\\jmath', 'j'), BL);
      }
      if (o.cir) {
        const y = h / 2 + 34,
          n = m.R.length,
          a = -w / 2 - 40,
          b = w / 2 + 40,
          d = (b - a) / n;
        r += Ci(a, y, 3, fl()) + Ci(b, y, 3, fl());
        m.R.forEach((_, i) => {
          const q = a + i * d,
            cx = q + d / 2,
            z = Math.min(17, d * 0.36);
          r +=
            Ln(q, y, cx - z, y) +
            Ln(cx + z, y, q + d, y) +
            Re(cx - z, y - 6, 2 * z, 12, WH) +
            lab(m.hi && i == 0 ? 'R_{h1}' : m.he && i == n - 1 ? 'R_{h2}' : `R_${i + (m.hi ? 0 : 1)}`, cx, y + 18, '', 13);
        });
      }
      INFO.set(o.id, [
        `Résistance surfacique totale : ${nb(m.Rt)} K·m²/W`,
        `Flux surfacique : ${nb(Math.abs(m.j))} W/m², ${m.j > 0 ? 'vers la droite' : m.j < 0 ? 'vers la gauche' : 'nul'}`,
        `Températures des faces : ${m.T.slice(m.hi ? 1 : 0, m.he ? -1 : undefined)
          .map(t => nb(t))
          .join(' ; ')} °C`,
      ]);
      return r;
    },
  },
);
def(
  'serre',
  'Effet de serre à une couche',
  { al: 0.3, sol: 340 },
  {
    norot: 1,
    syn: 'rayonnement stefan terre atmosphere albedo corps noir',
    f: ['al:Albédo:n', 'sol:Flux solaire moyen (W/m²):n'],
    box: () => [-170, -110, 340, 200],
    draw(o) {
      const f = Math.max(0, o.sol * (1 - Math.max(0, Math.min(1, o.al)))),
        A = (x, y0, y1, t, c) => {
          const k = K;
          K = c;
          const r =
            arr(x, y0, x, y1, `stroke="${c}" stroke-width="3"`, 13) +
            lab(t, x + 16, y0 + (y1 - y0) * (t == '\\varphi_s' && y0 < -100 ? 0.2 : 0.5), 'l', 15);
          K = k;
          return r;
        };
      INFO.set(o.id, [
        `Flux absorbé : φ = ${nb(f)} W/m²`,
        `Sans atmosphère : T = ${nb((f / 5.67e-8) ** 0.25)} K`,
        `Avec une couche opaque à l’infrarouge : T = ${nb(((2 * f) / 5.67e-8) ** 0.25)} K`,
      ]);
      return (
        Re(-170, 70, 340, 20, 'fill="#d9cbb5"') +
        lab('\\text{sol}', 140, 80, '', 14) +
        Re(-170, -30, 340, 16, 'fill="#dbe9f6" stroke-dasharray="6 4"') +
        lab('\\text{atmosphère}', 118, -22, '', 13) +
        A(-130, -105, 68, '\\varphi_s', '#c98a00') +
        A(-40, 66, -12, '2\\varphi_s', RG) +
        A(20, -12, 66, '\\varphi_s', RG) +
        A(20, -32, -100, '\\varphi_s', RG)
      );
    },
  },
);
