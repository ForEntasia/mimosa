C('Mécanique');
S(
  'vec',
  'Vecteur force',
  { x2: 0, y2: 70, lab: '\\vec{F}', w: 2.4, c: '#c62828', comp: false, ax: 0, side: false },
  {
    pen: 1,
    syn: 'fleche force vitesse acceleration poids',
    f: [
      'lab:Nom',
      '@len:Norme:n',
      '@ang:Angle (°):n',
      'side:Nom de l’autre côté:b',
      'comp:Composantes:b',
      'ax:Angle des axes (°):n',
    ],
    glob: 1,
    draw(o) {
      const l = len(o),
        a = Math.atan2(o.y2 - o.y, o.x2 - o.x),
        b = math(o.lab, FS),
        s = o.side ? -1 : 1,
        nx = -Math.sin(a) * s,
        ny = Math.cos(a) * s,
        q = 10 + (Math.abs(nx) * b.w) / 2 + (Math.abs(ny) * (b.a + b.d)) / 2;
      let r = '';
      if (o.comp) {
        const t = -rad(o.ax),
          c = l * Math.cos(a - t),
          d = l * Math.sin(a - t),
          p = [o.x + c * Math.cos(t), o.y + c * Math.sin(t)],
          q = [o.x - d * Math.sin(t), o.y + d * Math.cos(t)];
        for (const e of [p, q])
          r +=
            arr(o.x, o.y, ...e, 'stroke-width="1.4" ' + DA, 8) + Ln(...e, o.x2, o.y2, 'stroke-width="1" stroke-dasharray="2 4"');
      }
      return (
        r + arr(o.x, o.y, o.x2, o.y2, '', 12) + lab(o.lab, o.x + (o.x2 - o.x) * 0.72 + nx * q, o.y + (o.y2 - o.y) * 0.72 + ny * q)
      );
    },
  },
);
def(
  'masse',
  'Solide',
  { w2: 60, h: 40, lab: 'm', mu: '' },
  {
    syn: 'masse bloc mobile caisse',
    f: ['lab:Nom', 'mu:Coefficient de frottement f', 'w2:Largeur:n', 'h:Hauteur:n'],
    box: o => [-o.w2 / 2, -o.h / 2, o.w2, o.h],
    an: sides,
    h: corner,
    draw: o =>
      Re(-o.w2 / 2, -o.h / 2, o.w2, o.h, 'fill="#e9edf0"') +
      (o.lab ? lab(o.lab, -o.w2 / 4, -o.h / 5, '', 15) : '') +
      Ci(0, 0, 2.2, fl()),
  },
);
def(
  'boule',
  'Point matériel',
  { d: 20, lab: 'M' },
  {
    syn: 'masse particule boule',
    f: ['lab:Nom', 'd:Diamètre:n'],
    box: o => [-o.d / 2 - 3, -o.d / 2 - 3, o.d + 6, o.d + 6],
    an: () => [[0, 0]],
    draw: o => Ci(0, 0, o.d / 2, 'fill="#e9edf0"') + lab(o.lab, o.d / 2 + 12, -o.d / 2 - 4),
  },
);
S(
  'ressort',
  'Ressort',
  { x2: 120, lab: 'k', sp: 9 },
  {
    pen: 1,
    f: ['lab:Nom', 'sp:Nombre de spires:n'],
    draw(o) {
      const l = len(o),
        n = Math.max(2, Math.min(40, Math.round(o.sp))),
        e = Math.min(12, l * 0.12),
        p = (l - 2 * e) / n;
      let d = `M0 0H${N(e)}`;
      for (let i = 0; i < n; i++) d += `L${N(e + (i + 0.25) * p)} -9L${N(e + (i + 0.75) * p)} 9`;
      return D(d + `L${N(l - e)} 0H${N(l)}`, 'stroke-linejoin="round"') + off(o.lab, l / 2, 0, 14);
    },
  },
);
S(
  'amort',
  'Amortisseur',
  { x2: 120, lab: '' },
  {
    pen: 1,
    f: ['lab:Nom'],
    draw: o => {
      const m = len(o) / 2;
      return (
        D(`M0 0H${N(m - 14)}M${N(m + 16)} -11H${N(m - 14)}V11H${N(m + 16)}M${N(m + 4)} -8V8M${N(m + 4)} 0H${N(2 * m)}`) +
        off(o.lab, m, 0, 14)
      );
    },
  },
);
S(
  'corde',
  'Fil tendu ou tige',
  { x2: 0, y2: 120, lab: '' },
  { pen: 1, syn: 'pendule corde barre', f: ['lab:Nom'], draw: o => Ln(0, 0, len(o), 0) + off(o.lab, len(o) / 2, 0, 7) },
);
def(
  'poulie',
  'Poulie',
  { d: 50 },
  {
    f: ['d:Diamètre:n'],
    box: o => [-o.d / 2, -o.d / 2, o.d, o.d],
    an: o => [
      [0, 0],
      [-o.d / 2, 0],
      [o.d / 2, 0],
      [0, -o.d / 2],
    ],
    draw: o => Ci(0, 0, o.d / 2, WH) + Ci(0, 0, 3, fl()),
  },
);
S(
  'sol',
  'Sol, mur ou plafond',
  { x2: 200, y2: 0, inv: false },
  {
    pen: 1,
    syn: 'support bati plafond',
    f: ['inv:Hachures de l’autre côté:b'],
    draw: o => Ln(0, 0, len(o), 0) + hatch(len(o), o.inv ? -1 : 1),
  },
);
def(
  'plan',
  'Plan incliné',
  { L: 240, a: 30, lab: '\\alpha', inv: false },
  {
    norot: 1,
    syn: 'pente',
    f: ['L:Base:n', 'a:Angle (°):n', 'lab:Nom de l’angle'],
    box: o => [0, -o.L * Math.tan(rad(o.a)), o.L, o.L * Math.tan(rad(o.a))],
    an: o => [
      [0, 0],
      [o.L, 0],
      [o.L, -o.L * Math.tan(rad(o.a))],
      [o.L / 2, (-o.L / 2) * Math.tan(rad(o.a))],
    ],
    h: o => [
      [
        o.L,
        -o.L * Math.tan(rad(o.a)),
        (o, x, y) => {
          o.L = Math.max(40, snap(x));
          o.a = Math.max(1, Math.min(80, Math.round((Math.atan2(-y, o.L) * 180) / Math.PI)));
        },
      ],
    ],
    draw(o) {
      const a = rad(o.a),
        b = a / 2;
      return (
        D(`M0 0H${N(o.L)}V${N(-o.L * Math.tan(a))}Z`, 'fill="#f4f5f6"') +
        D(`M46 0A46 46 0 0 0 ${N(46 * Math.cos(a))} ${N(-46 * Math.sin(a))}`, 'stroke-width="1.3"') +
        lab(o.lab, 61 * Math.cos(b), -61 * Math.sin(b))
      );
    },
  },
);
def(
  'repere',
  'Repère',
  { L: 60, X: '\\vec{e}_x', Y: '\\vec{e}_y', z: 'aucun' },
  {
    syn: 'base axes polaire frenet',
    f: ['L:Longueur:n', 'X:Premier axe', 'Y:Second axe', 'z:Troisième axe:aucun|sortant|entrant'],
    box: o => [-8, -o.L, o.L + 8, o.L + 8],
    an: () => [[0, 0]],
    draw: o =>
      arr(0, 0, o.L, 0) +
      arr(0, 0, 0, -o.L) +
      lab(o.X, o.L + 14, 2) +
      lab(o.Y, 0, -o.L - 15) +
      (o.z == 'aucun' ? '' : Ci(0, 0, 7, WH) + (o.z == 'sortant' ? Ci(0, 0, 2, fl()) : D('M-5 -5L5 5M-5 5L5 -5'))),
  },
);
def(
  'pivot',
  'Liaison pivot',
  { lab: 'O' },
  {
    f: ['lab:Nom'],
    box: () => [-8, -8, 16, 16],
    an: () => [[0, 0]],
    draw: o => Ci(0, 0, 7, WH) + Ci(0, 0, 2, fl()) + lab(o.lab, 17, -13),
  },
);
def(
  'angle',
  'Angle',
  { rr: 40, a1: 0, a2: 45, lab: '\\theta', or: true },
  {
    norot: 1,
    syn: 'arc theta',
    f: ['a1:Début (°):n', 'a2:Fin (°):n', 'rr:Rayon:n', 'lab:Nom', 'or:Orienté:b'],
    box: o => [-o.rr, -o.rr, 2 * o.rr, 2 * o.rr],
    an: () => [[0, 0]],
    draw(o) {
      const p = (a, r) => [r * Math.cos(rad(a)), -r * Math.sin(rad(a))],
        d = o.a2 - o.a1,
        s = Math.sign(d) || 1,
        A = p(o.a1, o.rr),
        B = p(o.a2, o.rr),
        m = p((o.a1 + o.a2) / 2, o.rr + 15);
      return (
        D(
          `M${A.map(N).join(' ')}A${N(o.rr)} ${N(o.rr)} 0 ${Math.abs(d) > 180 ? 1 : 0} ${s > 0 ? 0 : 1} ${B.map(N).join(' ')}`,
          'stroke-width="1.4"',
        ) +
        (o.or ? head(...B, rad(-o.a2) - (s * Math.PI) / 2 + (s * 4) / Math.max(8, o.rr), 9) : '') +
        lab(o.lab, ...m)
      );
    },
  },
);
S(
  'cote',
  'Cote',
  { x2: 100, w: 1.2, lab: 'd' },
  {
    pen: 1,
    syn: 'distance longueur',
    f: ['lab:Nom'],
    draw: o => {
      const l = len(o);
      return arr(l / 2, 0, l, 0, '', 9) + arr(l / 2, 0, 0, 0, '', 9) + off(o.lab, l / 2, 0, 6);
    },
  },
);
C('Mouvement et orbites');
const VT = '#2e7d32',
  RG = '#c62828',
  BL = '#1d4fc4';
const VV = (x, y, dx, dy, t, c, w = 2.2) => {
    const l = Math.hypot(dx, dy);
    if (l < 2) return '';
    const k = K;
    K = c;
    const r =
      arr(x, y, x + dx, y + dy, `stroke="${c}" stroke-width="${w}"`, 11) +
      lab(t, x + dx + (dx / l) * 13 + (Math.abs(dx) < l * 0.3 ? 9 : 0), y + dy + (dy / l) * 13);
    K = k;
    return r;
  },
  poly = (P, x = '') => (P.length > 1 ? D('M' + P.map(p => p.map(N).join(' ')).join('L'), x + ' stroke-linejoin="round"') : ''),
  bxP = (P, m = 6) => {
    const X = P.map(p => p[0]),
      Y = P.map(p => p[1]),
      x = Math.min(...X),
      y = Math.min(...Y);
    return [x - m, y - m, Math.max(...X) - x + 2 * m, Math.max(...Y) - y + 2 * m];
  };
const TJ = {
  'Tir parabolique': ['2,4*t', '3,2*t-0,016*t^2', '0', '200', 70],
  'Circulaire uniforme': ['90*cos(t)', '90*sin(t)', '0', '2*pi', 0.9],
  'Circulaire accéléré': ['90*cos(0,12*t^2)', '90*sin(0,12*t^2)', '0', '7,2', 4],
  Elliptique: ['140*cos(t)', '80*sin(t)', '0', '2*pi', 0.8],
  Cycloïde: ['35*(t-sin(t))', '35*(1-cos(t))', '0', '4*pi', 2.2],
  'Oscillation amortie': ['25*t', '70*exp(-0,2*t)*cos(2*t)', '0', '14', 3.6],
};
function tj(o) {
  try {
    const f = compile(o.fx),
      g = compile(o.fy),
      a = num(o.t0),
      b = num(o.t1);
    if (!(b > a)) return null;
    const t = Math.max(a, Math.min(b, o.tm)),
      h = (b - a) * 2e-4,
      q = t => [f(t), -g(t)],
      P = [];
    for (let i = 0; i <= 240; i++) P.push(q(a + ((b - a) * i) / 240));
    if (P.flat().some(v => !isFinite(v) || Math.abs(v) > 1e5)) return null;
    const d = t => {
        const u = q(t - h),
          v = q(t + h);
        return [(v[0] - u[0]) / 2 / h, (v[1] - u[1]) / 2 / h];
      },
      M = q(t),
      u = q(t - h),
      w = q(t + h),
      v = d(t),
      ac = [(w[0] + u[0] - 2 * M[0]) / h / h, (w[1] + u[1] - 2 * M[1]) / h / h];
    let vm = 0,
      am = 0;
    for (let i = 1; i < 40; i++) {
      const z = a + ((b - a) * i) / 40,
        e = d(z),
        f0 = q(z - h),
        f1 = q(z),
        f2 = q(z + h);
      vm = Math.max(vm, Math.hypot(...e));
      am = Math.max(am, Math.hypot(f2[0] + f0[0] - 2 * f1[0], f2[1] + f0[1] - 2 * f1[1]) / h / h);
    }
    return { P, M, v, ac, vm, am, a, b, t, q };
  } catch (_) {
    return null;
  }
}
def(
  'traj',
  'Trajectoire et vecteurs',
  {
    kind: 'Tir parabolique',
    fx: TJ['Tir parabolique'][0],
    fy: TJ['Tir parabolique'][1],
    t0: '0',
    t1: '200',
    tm: 70,
    vv: true,
    va: true,
    fre: false,
    pol: false,
    osc: false,
    c: '#1b2a3a',
  },
  {
    norot: 1,
    syn: 'mouvement vitesse acceleration frenet polaire circulaire parabole projectile',
    f: [
      'kind:Mouvement:' + Object.keys(TJ).join('|') + '|Libre',
      'tm:Instant t:n',
      'vv:Vitesse:b',
      'va:Accélération:b',
      'fre:Base de Frenet:b',
      'pol:Base polaire:b',
      'osc:Cercle osculateur:b',
      'fx:x(t)',
      'fy:y(t), vers le haut',
      't0:t début',
      't1:t fin',
    ],
    box: o => {
      const j = tj(o);
      return j ? bxP(j.P) : [-20, -20, 40, 40];
    },
    an: o => {
      const j = tj(o);
      return j ? [j.M, [0, 0]] : [[0, 0]];
    },
    h: o => {
      const j = tj(o);
      return j
        ? [
            [
              ...j.M,
              (o, x, y) => {
                let B = 1e9;
                for (let i = 0; i <= 400; i++) {
                  const t = j.a + ((j.b - j.a) * i) / 400,
                    p = j.q(t),
                    d = Math.hypot(p[0] - x, p[1] - y);
                  if (d < B) {
                    B = d;
                    o.tm = +t.toPrecision(5);
                  }
                }
              },
            ],
          ]
        : [];
    },
    draw(o) {
      INFO.delete(o.id);
      const j = tj(o);
      if (!j) return Re(-20, -20, 40, 40) + lab('\\text{Équation non comprise}', 0, 34, '', 14);
      const { P, M, v, ac } = j,
        V = Math.hypot(...v),
        A = Math.hypot(...ac),
        cr = v[0] * ac[1] - v[1] * ac[0],
        inf = [];
      let r = poly(P, 'stroke-width="1.6"');
      const T1 = V > 1e-9 ? [v[0] / V, v[1] / V] : null,
        Rc = Math.abs(cr) > 1e-9 * V * A ? V ** 3 / Math.abs(cr) : null,
        N1 = T1 && Rc ? [-T1[1] * Math.sign(cr), T1[0] * Math.sign(cr)] : null;
      if (o.osc && N1 && Rc < 1500) {
        const c = [M[0] + N1[0] * Rc, M[1] + N1[1] * Rc];
        r +=
          Ci(...c, Rc, 'stroke-width="1" ' + DA) +
          Ci(...c, 2.2, fl()) +
          Ln(...c, ...M, 'stroke-width="1" ' + DA) +
          lab('C', c[0] - 10, c[1] + 12);
      }
      if (o.pol) {
        const d = Math.hypot(...M);
        if (d > 3) {
          const e = [M[0] / d, M[1] / d],
            th = Math.atan2(-M[1], M[0]),
            q = 26;
          r +=
            Ci(0, 0, 2.4, fl()) +
            lab('O', -11, 12) +
            Ln(0, 0, ...M, 'stroke-width="1.1" ' + DA) +
            Ln(0, 0, 60, 0, 'stroke-width="1"');
          const w = th < 0 ? th + 2 * Math.PI : th,
            l = [];
          for (let i = 0; i <= 24; i++) l.push([q * Math.cos((w * i) / 24), -q * Math.sin((w * i) / 24)]);
          r +=
            poly(l, 'stroke-width="1.1"') +
            lab('\\theta', (q + 13) * Math.cos(w / 2), -(q + 13) * Math.sin(w / 2), '', 15) +
            VV(...M, e[0] * 42, e[1] * 42, '\\vec{e}_r', BL, 1.8) +
            VV(...M, e[1] * 42, -e[0] * 42, '\\vec{e}_\\theta', BL, 1.8);
        }
      }
      if (o.fre && T1) {
        r += VV(...M, T1[0] * 42, T1[1] * 42, '\\vec{T}', BL, 1.8);
        if (N1) r += VV(...M, N1[0] * 42, N1[1] * 42, '\\vec{N}', BL, 1.8);
      }
      if (o.vv && j.vm) r += VV(...M, (v[0] / j.vm) * 80, (v[1] / j.vm) * 80, '\\vec{v}', VT);
      if (o.va && j.am) r += VV(...M, (ac[0] / j.am) * 65, (ac[1] / j.am) * 65, '\\vec{a}', RG);
      const s = (v[0] * ac[0] + v[1] * ac[1]) / (V * A || 1);
      inf.push(
        A < 1e-9 * j.am
          ? 'Accélération nulle'
          : Math.abs(s) < 0.004
            ? 'Accélération normale à la vitesse : norme de v stationnaire à cet instant'
            : s > 0
              ? 'Mouvement accéléré'
              : 'Mouvement ralenti',
      );
      if (Rc) inf.push(`Rayon de courbure : ${nb(Rc)}`);
      INFO.set(o.id, inf);
      return r + Ci(...M, 4, fl()) + lab('M', M[0] - 13, M[1] - 11);
    },
  },
);
const kep = o => {
  const e = Math.max(0, Math.min(5, o.e)),
    p = Math.max(5, o.p),
    m = e < 1 ? Math.PI : Math.acos(-1 / e) * (e == 1 ? 0.8 : 0.86),
    q = t => {
      const r = p / (1 + e * Math.cos(t));
      return [r * Math.cos(t), -r * Math.sin(t)];
    };
  return { e, p, m, q };
};
def(
  'orbite',
  'Orbite (loi de Kepler)',
  { p: 90, e: 0.5, th: 70, foy: true, aire: false, vv: true, ff: true, lab: 'M', Pe: 'P', Ap: 'A' },
  {
    syn: 'satellite planete ellipse hyperbole parabole foyer aires force centrale gravitation',
    f: [
      'p:Paramètre p:n',
      'e:Excentricité e:n',
      'th:Position θ (°):n',
      'vv:Vitesse:b',
      'ff:Force centrale:b',
      'foy:Foyers et apsides:b',
      'aire:Loi des aires:b',
      'lab:Nom du mobile',
      'Pe:Péricentre',
      'Ap:Apocentre',
    ],
    box: o => {
      const k = kep(o),
        l = [];
      for (let i = 0; i <= 60; i++) l.push(k.q(-k.m + (2 * k.m * i) / 60));
      return bxP(l);
    },
    an: o => [[0, 0], kep(o).q(rad(o.th))],
    h: o => [
      [
        ...kep(o).q(rad(o.th)),
        (o, x, y) => {
          const k = kep(o),
            t = Math.atan2(-y, x);
          if (Math.abs(t) <= k.m) o.th = Math.round((t * 180) / Math.PI);
        },
      ],
    ],
    draw(o) {
      const k = kep(o),
        { e, p, m, q } = k,
        l = [];
      for (let i = 0; i <= 200; i++) l.push(q(-m + (2 * m * i) / 200));
      let r = '';
      const t = Math.max(-m, Math.min(m, Math.atan2(Math.sin(rad(o.th)), Math.cos(rad(o.th))))),
        M = q(t),
        d = Math.hypot(...M),
        a = e < 1 ? p / (1 - e * e) : 0;
      if (o.aire && e < 1) {
        const S = (c, h) => {
            let s = 0;
            for (let i = 0; i < 80; i++) {
              const z = p / (1 + e * Math.cos(c - h + (2 * h * (i + 0.5)) / 80));
              s += ((z * z) / 2) * ((2 * h) / 80);
            }
            return s;
          },
          tot = Math.PI * a * a * Math.sqrt(1 - e * e),
          z = c => {
            let u = 0,
              v = 3;
            for (let i = 0; i < 40; i++) {
              const w = (u + v) / 2;
              S(c, w) < tot / 12 ? (u = w) : (v = w);
            }
            return u;
          };
        for (const c of [0, Math.PI]) {
          const h = z(c),
            w = [[0, 0]];
          for (let i = 0; i <= 40; i++) w.push(q(c - h + (2 * h * i) / 40));
          r += D('M' + w.map(p => p.map(N).join(' ')).join('L') + 'Z', 'fill="#fbe3d6" fill-opacity=".8" stroke-width="1"');
        }
      }
      r += poly(l) + Ci(0, 0, 7, 'fill="#f3c65b"') + lab('S', -3, 19);
      if (o.foy) {
        r +=
          Ln(p / (1 + e), 0, e < 1 ? -p / (1 - e) : -20, 0, 'stroke-width="1" ' + DA) +
          Ci(p / (1 + e), 0, 2.4, fl()) +
          lab(o.Pe, p / (1 + e) + 13, 0);
        if (e < 1) {
          r += Ci(-p / (1 - e), 0, 2.4, fl()) + lab(o.Ap, -p / (1 - e) - 13, 0);
          if (e > 0.02) r += Ci(-2 * a * e, 0, 2.4, fl()) + lab("F'", -2 * a * e, 16);
        }
      }
      const v = [-Math.sin(t), -(e + Math.cos(t))],
        f = 48 * (p / (1 + e) / d) ** 2;
      if (o.vv) r += VV(...M, (v[0] * 62) / (1 + e), (v[1] * 62) / (1 + e), '\\vec{v}', VT);
      if (o.ff) r += VV(...M, (-M[0] / d) * Math.max(14, f), (-M[1] / d) * Math.max(14, f), '\\vec{F}', RG);
      INFO.set(o.id, [
        `Trajectoire : ${e < 0.005 ? 'cercle' : e < 1 ? 'ellipse' : Math.abs(e - 1) < 0.005 ? 'parabole' : 'hyperbole'}, énergie mécanique ${e < 0.995 ? 'négative (état lié)' : Math.abs(e - 1) < 0.005 ? 'nulle' : 'positive (état de diffusion)'}`,
        ...(e < 1 ? [`Demi-grand axe a = ${nb(a)}`] : []),
        `Distance au centre r = ${nb(d)}`,
      ]);
      return r + Ci(...M, 4.5, fl()) + lab(o.lab, M[0] + (M[0] / d) * 14, M[1] + (M[1] / d) * 14);
    },
  },
);
const EPP = {
  'Oscillateur harmonique': ['x^2', '-2,2 ; 2,2 ; 0 ; 4,5', 'x', 2],
  'Pendule simple': ['1-cos(x)', '-5 ; 5 ; -0,1 ; 3', '\\theta', 1.2],
  'Potentiel effectif (gravitation)': ['1/x^2-2/x', '0,35 ; 6 ; -1,3 ; 1,2', 'r', -0.5],
  'Double puits': ['(x^2-1)^2', '-1,7 ; 1,7 ; 0 ; 2,2', 'x', 0.5],
};
def(
  'ep',
  'Énergie potentielle',
  {
    w2: 280,
    h: 190,
    pre: 'Oscillateur harmonique',
    e1: 'x^2',
    bo: EPP['Oscillateur harmonique'][1],
    X: 'x',
    Y: 'E_p',
    Em: 2,
    zon: true,
    eq: true,
  },
  {
    syn: 'puits barriere effective equilibre stable instable etat lie diffusion',
    f: [
      'pre:Modèle:' + Object.keys(EPP).join('|'),
      'e1:Ep en fonction de x',
      'Em:Énergie mécanique:n',
      'zon:Zones permises:b',
      'eq:Positions d’équilibre:b',
      'bo:x min ; x max ; y min ; y max',
      'X:Axe horizontal',
      'Y:Axe vertical',
      'w2:Largeur:n',
      'h:Hauteur:n',
    ],
    box: o => [-o.w2 / 2, -o.h / 2, o.w2, o.h],
    h: o => {
      const A = gaxes(o),
        l = corner(o);
      if (A)
        l.push([
          -o.w2 / 2,
          A.Y(o.Em),
          (o, x, y) => {
            const v = A.b[2] + ((o.h / 2 - y) / (o.h - 14)) * (A.b[3] - A.b[2]);
            o.Em = +Math.max(A.b[2], Math.min(A.b[3], v)).toPrecision(3);
          },
        ]);
      return l;
    },
    draw(o) {
      INFO.delete(o.id);
      const A = gaxes(o),
        w = o.w2,
        h = o.h;
      let f;
      try {
        f = compile(o.e1);
      } catch (_) {}
      if (!A || !f) return Re(-w / 2, -h / 2, w, h) + lab('\\text{Fonction ou bornes invalides}', 0, 0, '', 14);
      const { b, X, Y } = A,
        x0 = X(Math.min(b[1], Math.max(b[0], 0))),
        y0 = Y(Math.min(b[3], Math.max(b[2], 0))),
        n = 400,
        xs = [...Array(n + 1)].map((_, i) => b[0] + ((b[1] - b[0]) * i) / n),
        inf = [];
      let r = '';
      const zs = [];
      let c = null;
      for (const x of xs) {
        const y = f(x);
        if (isFinite(y) && y <= o.Em) {
          c ??= [];
          c.push([x, y]);
        } else if (c) {
          zs.push(c);
          c = null;
        }
      }
      if (c) zs.push(c);
      const Z = zs.filter(z => z.length > 1);
      if (o.zon)
        for (const z of Z) {
          r +=
            D(
              'M' +
                [[z[0][0], o.Em], ...z.map(q => [q[0], Math.max(b[2], q[1])]), [z.at(-1)[0], o.Em]]
                  .map(q => N(X(q[0])) + ' ' + N(Y(q[1])))
                  .join('L') +
                'Z',
              'fill="#dbe9f6" fill-opacity=".8" stroke="none"',
            ) + Ln(X(z[0][0]), y0, X(z.at(-1)[0]), y0, `stroke="${VT}" stroke-width="5" stroke-opacity=".55"`);
        }
      r +=
        arr(-w / 2, y0, w / 2, y0, 'stroke-width="1.5"') +
        arr(x0, h / 2, x0, -h / 2, 'stroke-width="1.5"') +
        lab(o.X, w / 2 + 10, y0, 'l') +
        lab(o.Y, x0, -h / 2 - 13);
      let d = '',
        on = 0;
      for (const x of xs) {
        const y = f(x);
        if (!isFinite(y) || y < b[2] || y > b[3]) {
          on = 0;
          continue;
        }
        d += (on ? 'L' : 'M') + N(X(x)) + ' ' + N(Y(y));
        on = 1;
      }
      r += D(d, `stroke="${BL}" stroke-linejoin="round"`);
      const k = K;
      K = RG;
      r +=
        Ln(-w / 2, Y(o.Em), w / 2 - 14, Y(o.Em), `stroke="${RG}" stroke-width="1.5" ` + DA) + lab('E_m', w / 2 + 2, Y(o.Em) - 11);
      K = k;
      if (o.eq)
        for (let i = 1; i < n; i++) {
          const [u, v, z] = [f(xs[i - 1]), f(xs[i]), f(xs[i + 1])];
          if (!isFinite(u + v + z) || v < b[2] || v > b[3]) continue;
          const mn = v < u && v <= z,
            mx = v > u && v >= z;
          if (mn || mx) {
            r += Ci(X(xs[i]), Y(v), 4.2, mn ? `fill="${VT}" stroke="#fff" stroke-width="1"` : `fill="#fff" stroke="${RG}"`);
            inf.push(`Équilibre ${mn ? 'stable' : 'instable'} en ${nb(Math.abs(xs[i]) < (b[1] - b[0]) / n ? 0 : xs[i])}`);
          }
        }
      if (Z.length) {
        const ed = z => z[0][0] <= xs[1] || z.at(-1)[0] >= xs[n - 1];
        inf.unshift(
          Z.some(ed)
            ? 'Une zone permise atteint le bord du graphe : l’état peut être libre.'
            : `État lié : ${Z.map(z => `entre ${nb(z[0][0])} et ${nb(z.at(-1)[0])}`).join(', ou ')}`,
        );
      } else inf.unshift('Aucune zone permise : cette énergie est impossible.');
      INFO.set(o.id, inf);
      return r;
    },
  },
);
const P3 = (x, y, z) => [-0.55 * x + y, 0.45 * x - z];
def(
  'coord3',
  'Coordonnées cylindriques ou sphériques',
  { kind: 'cylindriques', L: 120, ra: 95, th: 55, ph: 50, z: 80, base: true },
  {
    norot: 1,
    syn: 'repere espace base locale 3d',
    f: [
      'kind:Système:cylindriques|sphériques',
      'ra:Distance r:n',
      'th:Angle θ (°):n',
      'z:Cote z (cylindriques):n',
      'ph:Angle φ (sphériques):n',
      'base:Base locale:b',
      'L:Longueur des axes:n',
    ],
    box: o => [-0.6 * o.L, -1.1 * o.L, 1.8 * o.L, 1.7 * o.L],
    an: () => [[0, 0]],
    draw(o) {
      const L = o.L,
        cy = o.kind == 'cylindriques',
        t = rad(o.th),
        f = cy ? t : rad(o.ph),
        M = cy
          ? [o.ra * Math.cos(t), o.ra * Math.sin(t), o.z]
          : [o.ra * Math.sin(t) * Math.cos(f), o.ra * Math.sin(t) * Math.sin(f), o.ra * Math.cos(t)],
        m = P3(...M),
        H = P3(M[0], M[1], 0),
        Zp = P3(0, 0, M[2]);
      let r =
        arr(0, 0, ...P3(L, 0, 0), 'stroke-width="1.5"') +
        arr(0, 0, ...P3(0, L, 0), 'stroke-width="1.5"') +
        arr(0, 0, ...P3(0, 0, L), 'stroke-width="1.5"') +
        lab('x', ...P3(L * 1.13, 0, 0)) +
        lab('y', ...P3(0, L * 1.1, 0)) +
        lab('z', ...P3(0, 0, L * 1.1)) +
        lab('O', 12, 14);
      r +=
        Ln(0, 0, ...H, 'stroke-width="1.2" ' + DA) +
        Ln(...H, ...m, 'stroke-width="1.2" ' + DA) +
        Ln(...m, ...Zp, 'stroke-width="1" ' + DA);
      if (!cy) r += Ln(0, 0, ...m, 'stroke-width="1.6"');
      const arc = (g, a, b) => {
          const l = [];
          for (let i = 0; i <= 24; i++) l.push(P3(...g(a + ((b - a) * i) / 24)));
          return l;
        },
        q = 34,
        A1 = arc(u => [q * Math.cos(u), q * Math.sin(u), 0], 0, f),
        mid = l => {
          const c = l[12],
            d = Math.hypot(...c) || 1;
          return [c[0] * (1 + 13 / d), c[1] * (1 + 13 / d)];
        };
      r += poly(A1, 'stroke-width="1.2"') + lab(cy ? '\\theta' : '\\varphi', ...mid(A1), '', 16);
      if (!cy) {
        const A2 = arc(u => [q * Math.sin(u) * Math.cos(f), q * Math.sin(u) * Math.sin(f), q * Math.cos(u)], 0, t);
        r += poly(A2, 'stroke-width="1.2"') + lab('\\theta', ...mid(A2), '', 16);
      }
      r +=
        lab('r', cy ? H[0] * 0.62 - 3 : m[0] * 0.6 - 9, cy ? H[1] * 0.62 + 13 : m[1] * 0.6 - 6) + lab('H', H[0] + 3, H[1] + 13);
      if (cy) r += lab('z', m[0] + 10, (m[1] + H[1]) / 2);
      if (o.base) {
        const e = cy
          ? [
              [Math.cos(t), Math.sin(t), 0],
              [-Math.sin(t), Math.cos(t), 0],
              [0, 0, 1],
            ]
          : [
              [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)],
              [Math.cos(t) * Math.cos(f), Math.cos(t) * Math.sin(f), -Math.sin(t)],
              [-Math.sin(f), Math.cos(f), 0],
            ];
        e.forEach((v, i) => {
          const w = P3(...v);
          r += VV(
            ...m,
            w[0] * 44,
            w[1] * 44,
            cy ? ['\\vec{e}_r', '\\vec{e}_\\theta', '\\vec{e}_z'][i] : ['\\vec{e}_r', '\\vec{e}_\\theta', '\\vec{e}_\\varphi'][i],
            BL,
            1.8,
          );
        });
      }
      return r + Ci(...m, 3.4, fl()) + lab('M', m[0] - 13, m[1] - 6);
    },
  },
);
def(
  'plateau',
  'Référentiel tournant',
  { d: 240, ra: 60, th: 205, dv: 75, cen: true, cor: true },
  {
    norot: 1,
    syn: 'rotation inertie centrifuge coriolis manege omega entrainement',
    f: [
      'd:Diamètre:n',
      'ra:Distance à l’axe:n',
      'th:Position (°):n',
      'dv:Direction de v relative (°):n',
      'cen:Force d’entraînement:b',
      'cor:Force de Coriolis:b',
    ],
    box: o => [-o.d / 2, -110, o.d, 110 + o.d * 0.2],
    an: () => [[0, 0]],
    draw(o) {
      const k = 0.38,
        a = o.d / 2,
        P = (x, y) => [x, -k * y],
        t = rad(o.th),
        v = rad(o.dv),
        M = P(o.ra * Math.cos(t), o.ra * Math.sin(t)),
        w = (x, y, l, n, c) => VV(...M, ...P(x * l, y * l), n, c);
      return (
        `<ellipse rx="${N(a)}" ry="${N(a * k)}" fill="#f4f5f6"/>` +
        Ln(0, 0, ...M, 'stroke-width="1" ' + DA) +
        arr(0, 0, 0, -95, '', 12) +
        lab('\\vec{\\Omega}', 16, -90) +
        T.tourne.draw({ rr: 22, ap: 38, a1: -60, a2: 230, lab: '' }).replace(/<path/g, '<path transform="translate(0 -62)"') +
        w(Math.cos(v), Math.sin(v), 70, '\\vec{v}_r', VT) +
        (o.cen ? w(Math.cos(t), Math.sin(t), 30 + o.ra * 0.45, '\\vec{F}_{ie}', RG) : '') +
        (o.cor ? w(Math.sin(v), -Math.cos(v), 66, '\\vec{F}_{ic}', BL) : '') +
        Ci(...M, 4, fl()) +
        lab('M', M[0] - 13, M[1] - 9)
      );
    },
  },
);
C('Solides et moments');
def(
  'patate',
  'Solide quelconque',
  { w2: 130, h: 160, lab: '\\mathcal{S}', G: 'G' },
  {
    syn: 'pendule pesant centre gravite inertie',
    f: ['lab:Nom', 'G:Centre de gravité', 'w2:Largeur:n', 'h:Hauteur:n'],
    box: o => [-o.w2 / 2, -o.h / 2, o.w2, o.h],
    an: o => [
      [0, 0],
      [0, -o.h * 0.36],
    ],
    h: corner,
    draw(o) {
      const a = o.w2 / 2,
        b = o.h / 2,
        p = (x, y) => N(x * a) + ' ' + N(y * b);
      return (
        D(
          `M${p(-0.1, -1)}C${p(0.55, -1.02)} ${p(0.62, -0.45)} ${p(0.8, -0.05)}C${p(1.05, 0.45)} ${p(0.95, 0.98)} ${p(0.2, 1)}C${p(-0.5, 1.02)} ${p(-1.02, 0.8)} ${p(-1, 0.2)}C${p(-0.98, -0.35)} ${p(-0.65, -0.98)} ${p(-0.1, -1)}Z`,
          'fill="#e9edf0"',
        ) +
        (o.G ? Ci(0, 0, 2.8, fl()) + lab(o.G, 12, -8) : '') +
        lab(String(o.lab).replace(/\\mathcal\{(\w)\}/, '$1'), a * 0.45, b * 0.62)
      );
    },
  },
);
S(
  'barre',
  'Barre rigide',
  { x2: 200, ep: 10, G: true },
  {
    pen: 1,
    syn: 'levier poutre tige echelle',
    f: ['ep:Épaisseur de la barre:n', 'G:Montrer le centre:b'],
    draw: o => Re(0, -o.ep / 2, len(o), o.ep, 'fill="#e9edf0"') + (o.G ? Ci(len(o) / 2, 0, 2.4, fl()) : ''),
  },
);
def(
  'appui',
  'Appui ponctuel',
  { lab: '' },
  {
    syn: 'pivot triangle levier couteau',
    f: ['lab:Nom'],
    box: () => [-16, 0, 32, 34],
    an: () => [[0, 0]],
    draw: o =>
      D('M0 0L-15 26H15Z', WH) +
      D('M-20 26H20') +
      D('M-14 26l-5 7M-5 26l-5 7M4 26l-5 7M13 26l-5 7', 'stroke-width="1"') +
      lab(o.lab, 18, 8),
  },
);
S(
  'filp',
  'Fil passant sur une poulie',
  { x2: 160, y2: 60, inv: false, fixe: true },
  {
    pen: 1,
    glob: 1,
    syn: 'atwood corde enroule inextensible',
    f: ['inv:Passer de l’autre côté:b', 'fixe:Longueur conservée:b'],
    draw(o) {
      const g = gfil(o);
      if (!g.c) return Ln(o.x, o.y, o.x2, o.y2);
      const l = [[o.x, o.y]];
      for (let i = 0; i <= 40; i++) {
        const t = g.a + (g.sw * i) / 40;
        l.push([g.c.x + g.r * Math.cos(t), g.c.y + g.r * Math.sin(t)]);
      }
      l.push([o.x2, o.y2]);
      return poly(l);
    },
  },
);
function gfil(o) {
  const m = [(o.x + o.x2) / 2, (o.y + o.y2) / 2],
    P = [o.x, o.y],
    Q = [o.x2, o.y2],
    c = doc
      .filter(q => q.t == 'poulie')
      .sort((a, b) => Math.hypot(a.x - m[0], a.y - m[1]) - Math.hypot(b.x - m[0], b.y - m[1]))[0],
    L0 = { c: null, L: Math.hypot(P[0] - Q[0], P[1] - Q[1]) };
  if (!c) return L0;
  const r = c.d / 2,
    u = Math.hypot(P[0] - c.x, P[1] - c.y),
    v = Math.hypot(Q[0] - c.x, Q[1] - c.y);
  if (u <= r || v <= r) return L0;
  const s = (Q[0] >= P[0] ? 1 : -1) * (o.inv ? -1 : 1),
    a = Math.atan2(P[1] - c.y, P[0] - c.x) + s * Math.acos(r / u),
    b = Math.atan2(Q[1] - c.y, Q[0] - c.x) - s * Math.acos(r / v),
    w = 2 * Math.PI,
    sw = s * ((((s * (b - a)) % w) + w) % w);
  return {
    c,
    r,
    a,
    b,
    sw,
    T1: [c.x + r * Math.cos(a), c.y + r * Math.sin(a)],
    T2: [c.x + r * Math.cos(b), c.y + r * Math.sin(b)],
    L: Math.sqrt(u * u - r * r) + Math.sqrt(v * v - r * r) + r * Math.abs(sw),
  };
}
def(
  'bras',
  'Moment des forces en un point',
  { lab: 'O', nom: '', eq: false },
  {
    norot: 1,
    syn: 'bras de levier couple axe rotation equilibre',
    f: ['lab:Nom du point', 'nom:Forces (vide : toutes)', 'eq:Doit être en équilibre:b'],
    box: () => [-9, -9, 18, 18],
    an: () => [[0, 0]],
    draw(o) {
      let r = '';
      for (const m of moms(o)) {
        if (m.d < 1.5) continue;
        const h = [m.H[0] - o.x, m.H[1] - o.y],
          v = m.v,
          e = [v.x - o.x, v.y - o.y],
          f = [v.x2 - o.x, v.y2 - o.y],
          u = m.u,
          q = [-h[0] / m.d, -h[1] / m.d],
          k = K;
        const tt = [e, f, h].map(p => p[0] * u[0] + p[1] * u[1]),
          lo = Math.min(...tt) - 14,
          hi2 = Math.max(...tt) + 14,
          b = e[0] * u[0] + e[1] * u[1];
        r += Ln(
          e[0] + u[0] * (lo - b),
          e[1] + u[1] * (lo - b),
          e[0] + u[0] * (hi2 - b),
          e[1] + u[1] * (hi2 - b),
          `stroke="${esc(v.c)}" stroke-width="1" ` + DA,
        );
        K = BL;
        r +=
          Ln(0, 0, ...h, `stroke="${BL}" stroke-width="1.8"`) +
          D(
            `M${N(h[0] + q[0] * 8)} ${N(h[1] + q[1] * 8)}l${N(u[0] * 8)} ${N(u[1] * 8)}l${N(-q[0] * 8)} ${N(-q[1] * 8)}`,
            `stroke="${BL}" stroke-width="1"`,
          ) +
          lab(m.n > 1 ? `d_${m.i}` : 'd', h[0] / 2 + u[0] * 13, h[1] / 2 + u[1] * 13, '', 16);
        K = k;
      }
      return r + Ci(0, 0, 6, WH) + Ci(0, 0, 2, fl()) + lab(o.lab, -14, 14);
    },
  },
);
function moms(o) {
  const w = String(o.nom)
      .split(/[;,]\s*/)
      .filter(Boolean)
      .map(t => t.replace(/\\vec|[{}\s]/g, '')),
    l = vis().filter(v => v.t == 'vec' && len(v) > 1 && (!w.length || w.includes(String(v.lab).replace(/\\vec|[{}\s]/g, ''))));
  return l.slice(0, 10).map((v, i) => {
    const L = len(v),
      u = [(v.x2 - v.x) / L, (v.y2 - v.y) / L],
      e = [v.x - o.x, v.y - o.y],
      t = e[0] * u[0] + e[1] * u[1],
      H = [v.x - u[0] * t, v.y - u[1] * t],
      M = -(e[0] * u[1] - e[1] * u[0]) * L;
    return { v, u, H, d: Math.hypot(H[0] - o.x, H[1] - o.y), M: Math.abs(M) < 1e-6 * L ? 0 : M, i: i + 1, n: l.length };
  });
}
