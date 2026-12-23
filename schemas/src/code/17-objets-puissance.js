C('Signaux et puissance');
const voie = (f, x0, w, y0, h, a, b, X, c, n = 700) => {
  const Y = v => y0 - ((v - a) / (b - a || 1)) * h;
  return poly(
    lin(0, X, n)
      .map(x => [x0 + (x / X) * w, Y(f(x))])
      .filter(p => isFinite(p[1])),
    `stroke="${c}"`,
  );
};
function voies(L, o, X, xl, per) {
  const w = o.w2,
    h = o.h,
    n = L.length,
    H = h / n,
    x0 = -w / 2;
  let r = '';
  L.forEach((q, i) => {
    let a = 1 / 0,
      b = -1 / 0;
    for (let k = 0; k <= 700; k++) {
      const v = q.f((X * k) / 700);
      if (isFinite(v)) {
        a = Math.min(a, v);
        b = Math.max(b, v);
      }
    }
    a = Math.min(0, a);
    b = Math.max(b, a + 1e-9, 0);
    const y1 = -h / 2 + (i + 1) * H - 10,
      hh = H - 30,
      c = q.c || GC[i % GC.length],
      z = y1 - ((0 - a) / (b - a)) * hh;
    r +=
      arr(x0, z, x0 + w + 10, z, 'stroke-width="1.1"', 8) +
      arr(x0, y1 + 4, x0, y1 - hh - 14, 'stroke-width="1.1"', 8) +
      voie(q.f, x0, w, y1, hh, a, b, X, c) +
      lab(nm(q.n), x0 - 9, y1 - hh - 4, 'r', 16);
    if (q.m != null)
      r += Ln(x0, z - (q.m / (b - a)) * hh, x0 + w, z - (q.m / (b - a)) * hh, `stroke="${c}" stroke-width="1" ` + DA);
    if (i == n - 1) r += lab(xl, x0 + w + 20, z);
  });
  for (const t of per || [])
    if (t > 1e-9 && t <= X * 1.0001)
      r += Ln(x0 + (t / X) * w, -h / 2, x0 + (t / X) * w, h / 2 - 6, 'stroke-width=".8" stroke="#7a8794" stroke-dasharray="3 4"');
  return r;
}
def(
  'chrono',
  'Chronogrammes',
  { txt: 'creneau(x) | commande\nmax(0; sin(2*pi*x)) | u_1\ndent(x) | u_2', X: 3, xl: 't/T', T: '1', w2: 320, h: 240 },
  {
    norot: 1,
    syn: 'signaux temporel oscilloscope voies',
    f: ['txt:Un signal par ligne (expression | nom):t', 'X:Durée affichée:n', 'T:Repères tous les', 'xl:Axe des temps', ...F2],
    box: box2,
    h: corner,
    draw(o) {
      const L = chl(o).filter(q => q.f);
      if (!L.length) return Re(...box2(o)) + lab('\\text{Aucun signal compris}', 0, 0, '', 14);
      const T = num(o.T);
      return voies(
        L,
        o,
        Math.max(1e-6, o.X),
        o.xl,
        T > 0 && o.X / T < 60 ? lin(T, Math.floor(o.X / T + 1e-9) * T, Math.max(1, Math.floor(o.X / T + 1e-9) - 1)) : [],
      );
    },
  },
);
function chl(o) {
  return String(o.txt)
    .split('\n')
    .map((t, i) => {
      if (!t.trim()) return null;
      const [e, n = ''] = t.split('|');
      try {
        const f = compile(e);
        f(0.1);
        return { f, n: n.trim() };
      } catch (_) {
        return { i: i + 1 };
      }
    })
    .filter(Boolean)
    .slice(0, 8);
}
const hac = o => {
  const a = Math.max(0.02, Math.min(0.98, o.al)),
    d = (a * (1 - a) * o.E) / (o.L * o.f),
    i = x => {
      const u = fr(x + 1e-9);
      return u < a ? o.I - d / 2 + (d * u) / a : o.I + d / 2 - (d * (u - a)) / (1 - a);
    },
    on = x => (fr(x + 1e-9) < a ? 1 : 0);
  return { a, d, i, on };
};
def(
  'hach',
  'Hacheur série : chronogrammes',
  { al: 0.4, E: 24, I: 2, L: 5, f: 2, w2: 300, h: 330 },
  {
    norot: 1,
    syn: 'rapport cyclique ondulation conduction continue buck',
    f: [
      'al:Rapport cyclique α:n',
      'E:Tension E (V):n',
      'I:Courant moyen (A):n',
      'L:Inductance (mH):n',
      'f:Fréquence (kHz):n',
      ...F2,
    ],
    box: box2,
    h: corner,
    draw(o) {
      const q = hac(o),
        T3 = [q.a, 1, 1 + q.a, 2, 2 + q.a, 3];
      INFO.set(o.id, [`Tension moyenne : ⟨u⟩ = αE = ${nb(q.a * o.E)} V`, `Ondulation : Δi = α(1 − α)E/(Lf) = ${nb(q.d)} A`]);
      return (
        voies(
          [
            { f: x => o.E * q.on(x), n: 'u', m: q.a * o.E },
            { f: q.i, n: 'i', m: o.I },
            { f: x => q.i(x) * q.on(x), n: 'i_K' },
            { f: x => q.i(x) * (1 - q.on(x)), n: 'i_D' },
          ],
          o,
          3,
          't/T',
          T3,
        ) + lab('\\alpha', -o.w2 / 2 + (q.a / 3) * o.w2, o.h / 2 + 7, '', 15)
      );
    },
  },
);
const ond = o => {
    const m = Math.max(0, Math.min(1, o.m)),
      N0 = Math.max(3, Math.min(60, Math.round(o.N)));
    return o.mode == 'pleine onde'
      ? x => (fr(x + 1e-9) < 0.5 ? 1 : -1)
      : o.mode == 'commande décalée'
        ? x => {
            const u = fr(x),
              b = Math.max(0, Math.min(0.24, o.b / 360));
            return u > b && u < 0.5 - b ? 1 : u > 0.5 + b && u < 1 - b ? -1 : 0;
          }
        : x => (m * Math.sin(2 * Math.PI * x) > 1 - 2 * Math.abs(2 * fr(N0 * x) - 1) ? 1 : -1);
  },
  harm = (f, k, n = 6000) => {
    let a = 0,
      b = 0;
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n,
        v = f(x);
      a += v * Math.sin(2 * Math.PI * k * x);
      b += v * Math.cos(2 * Math.PI * k * x);
    }
    return (Math.hypot(a, b) * 2) / n;
  };
def(
  'ondu',
  'Onduleur : tension et spectre',
  { mode: 'pleine onde', b: 30, m: 0.8, N: 15, w2: 320, h: 250 },
  {
    norot: 1,
    syn: 'mli pwm modulation largeur impulsion harmonique fondamental pont',
    f: [
      'mode:Commande:pleine onde|commande décalée|MLI',
      'b:Décalage β (°):n',
      'm:Taux de modulation (MLI):n',
      'N:Rapport de fréquence (MLI):n',
      ...F2,
    ],
    box: box2,
    h: corner,
    draw(o) {
      const f = ond(o),
        w = o.w2,
        h = o.h,
        H1 = h * 0.46,
        y0 = -h / 2 + H1 / 2 + 8,
        A = H1 / 2 - 12,
        c1 = harm(f, 1),
        n = o.mode == 'MLI' ? Math.min(40, Math.round(o.N) + 6) : 15,
        C = [...Array(n)].map((_, i) => harm(f, i + 1)),
        yb = h / 2 - 10,
        hb = h * 0.32;
      let r =
        arr(-w / 2, y0, w / 2 + 10, y0, 'stroke-width="1.1"', 8) +
        arr(-w / 2, y0 + A + 8, -w / 2, y0 - A - 16, 'stroke-width="1.1"', 8) +
        lab('u', -w / 2 - 11, y0 - A - 8) +
        lab('t', w / 2 + 20, y0) +
        lab('E', -w / 2 - 11, y0 - A + 8, '', 14) +
        lab('-E', -w / 2 - 15, y0 + A, '', 14) +
        poly(
          lin(0, 2, 1400).map(x => [-w / 2 + (x / 2) * w, y0 - A * f(x)]),
          `stroke="${BL}" stroke-width="1.6"`,
        ) +
        poly(
          lin(0, 2, 160).map(x => [-w / 2 + (x / 2) * w, y0 - A * c1 * Math.sin(2 * Math.PI * x) * 1]),
          `stroke="${RG}" stroke-width="1.6" ` + DA,
        );
      r +=
        arr(-w / 2, yb, w / 2 + 10, yb, 'stroke-width="1.1"', 8) +
        arr(-w / 2, yb, -w / 2, yb - hb - 12, 'stroke-width="1.1"', 8) +
        lab('n', w / 2 + 20, yb) +
        lab('c_n', -w / 2 - 13, yb - hb - 4);
      const M = Math.max(...C);
      C.forEach((c, i) => {
        const x = -w / 2 + ((i + 1) / (n + 1)) * w;
        r += Ln(x, yb, x, yb - (c / M) * hb, `stroke="${i ? BL : RG}" stroke-width="3"`);
        if ((n < 16 && i % 2 == 0) || (n >= 16 && (i == 0 || i + 1 == Math.round(o.N))))
          r += lab(String(i + 1), x, yb + 12, '', 12);
      });
      INFO.set(o.id, [
        `Fondamental : amplitude ${nb(c1)} E` +
          (o.mode == 'pleine onde' ? ' (4/π)' : o.mode == 'MLI' ? ', réglée par le taux de modulation' : ''),
        `Harmonique 3 : ${nb(harm(f, 3))} E` +
          (o.mode == 'commande décalée' && Math.abs(o.b - 30) < 0.5 ? ', supprimée pour β = 30°' : ''),
        ...(o.mode == 'MLI' ? ['Les premières raies importantes sont repoussées autour du rapport de fréquence.'] : []),
      ]);
      return r;
    },
  },
);
def(
  'fresnel',
  'Diagramme de Fresnel (RLC série)',
  { R: 3, Lw: 4, Cw: 1.5, k: 26 },
  {
    norot: 1,
    syn: 'vecteurs tournants dephasage impedance facteur puissance resonance',
    f: ['R:R (relatif):n', 'Lw:Lω (relatif):n', 'Cw:1/(Cω) (relatif):n', 'k:Échelle:n'],
    box: o => {
      const y = [0, -o.Lw * o.k, (o.Cw - o.Lw) * o.k],
        a = Math.min(...y),
        b = Math.max(...y);
      return [-6, a - 6, o.R * o.k + 60, b - a + 12];
    },
    an: () => [[0, 0]],
    draw(o) {
      const k = o.k,
        a = o.R * k,
        b = -o.Lw * k,
        X = o.Lw - o.Cw,
        c = -X * k,
        Z = Math.hypot(o.R, X),
        f = Math.atan2(X, o.R);
      let r =
        arr(0, 0, a + 46, 0, 'stroke-width="1" ' + DA, 8) +
        lab('\\underline{i}', a + 58, 0) +
        VV(0, 0, a, 0, '', VT) +
        TX2('U_R', a * 0.5, 14, VT) +
        VV(a, 0, 0, b, '', BL) +
        TX2('U_L', a + 17, b / 2, BL) +
        VV(a + 3, b, 0, -b + c, '', '#b45309') +
        TX2('U_C', a + 22, (b + c) / 2, '#b45309') +
        VV(0, 0, a, c, '', RG, 2.8) +
        TX2('U', a * 0.45 - 9 * Math.sign(X || 1) * 0, c * 0.45 - 14, RG);
      if (Math.abs(f) > 0.03)
        r +=
          poly(
            lin(0, f, 20).map(t => [34 * Math.cos(t), -34 * Math.sin(t)]),
            'stroke-width="1.2"',
          ) + lab('\\varphi', 46 * Math.cos(f / 2), -46 * Math.sin(f / 2), '', 16);
      INFO.set(o.id, [
        `Z = ${nb(Z)}, φ = ${nb((f * 180) / Math.PI)}°, facteur de puissance cos φ = ${nb(Math.cos(f))}`,
        Math.abs(X) < 1e-9
          ? 'Résonance : u et i en phase.'
          : X > 0
            ? 'Circuit inductif : u est en avance sur i.'
            : 'Circuit capacitif : u est en retard sur i.',
      ]);
      return r;
    },
  },
);
const TX2 = (t, x, y, c) => {
  const k = K;
  K = c;
  const s = lab(t, x, y, '', 17);
  K = k;
  return s;
};
const pole = (R, a0, a1, e, c) => {
  const l = lin(a0, a1, 16);
  return D(
    'M' +
      [...l.map(t => [R * Math.cos(t), R * Math.sin(t)]), ...l.reverse().map(t => [(R + e) * Math.cos(t), (R + e) * Math.sin(t)])]
        .map(p => p.map(N).join(' '))
        .join('L') +
      'Z',
    `fill="${c}"`,
  );
};
def(
  'msyn',
  'Machine synchrone bipolaire',
  { ts: 70, tr: 30 },
  {
    norot: 1,
    syn: 'moteur alternateur champ tournant glissant stator rotor couple',
    f: ['ts:Angle du champ statorique (°):n', 'tr:Angle du rotor (°):n'],
    box: () => [-125, -125, 250, 250],
    an: () => [[0, 0]],
    draw(o) {
      const s = rad(o.ts),
        t = rad(o.tr),
        v = (a, l) => [l * Math.cos(a), -l * Math.sin(a)],
        d = Math.sin(s - t);
      let r = Ci(0, 0, 122, 'fill="#d9dde1"') + Ci(0, 0, 86, WH);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2,
          p = v(a, 104);
        const q = Math.sin(a - s);
        r += Math.abs(q) < 0.08 ? Ci(...p, 9, WH) : dot(...p, q > 0, 9);
      }
      const A = v(t, 70),
        B = v(t + Math.PI, 70),
        n = [-Math.sin(t), -Math.cos(t)];
      r +=
        `<g transform="rotate(${N(-o.tr)})">${pole(0, -Math.PI / 2, Math.PI / 2, 74, '#f7cfc4')}${pole(0, Math.PI / 2, Math.PI * 1.5, 74, '#dce8fb')}</g>` +
        Ci(0, 0, 8, WH) +
        lab('\\text{N}', ...v(t - 0.75, 48), '', 16) +
        lab('\\text{S}', ...v(t + Math.PI - 0.75, 48), '', 16) +
        VV(0, 0, ...v(s, 98), '\\vec{B}_s', BL, 3) +
        VV(0, 0, ...v(t, 66), '\\vec{B}_r', RG, 3);
      const dl = Math.atan2(Math.sin(s - t), Math.cos(s - t));
      if (Math.abs(dl) > 0.05)
        r +=
          poly(
            lin(t, t + dl, 20).map(a => v(a, 30)),
            'stroke-width="1.3"',
          ) + lab('\\theta', ...v(t + dl / 2, 42), '', 16);
      if (Math.abs(d) > 0.03) {
        const g = Math.sign(d),
          q = lin(t + Math.PI - g * 0.5, t + Math.PI + g * 0.5, 14).map(a => v(a, 80)),
          e = q.at(-1),
          f = q.at(-2);
        r += poly(q, `stroke="${VT}"`) + HD(...e, Math.atan2(e[1] - f[1], e[0] - f[0]), 11, VT);
      }
      INFO.set(o.id, [
        `Couple sur le rotor : Γ = Γmax sin θ = ${nb(d)} Γmax`,
        Math.abs(d) < 0.03 ? 'Couple nul : champs alignés.' : 'Le rotor est entraîné vers le champ du stator.',
        'En régime permanent, les deux champs tournent à la même vitesse.',
      ]);
      return r;
    },
  },
);
def(
  'mccs',
  'Machine à courant continu (coupe)',
  { i: 1, n: 12 },
  {
    norot: 1,
    syn: 'moteur rotor stator collecteur couple induit inducteur',
    f: ['i:Courant d’induit (négatif : sens inverse):n', 'n:Nombre de conducteurs:n'],
    box: () => [-125, -100, 250, 200],
    an: () => [[0, 0]],
    draw(o) {
      const n = Math.max(4, Math.min(24, 2 * Math.round(o.n / 2))),
        g = Math.sign(o.i);
      let r =
        pole(78, Math.PI * 0.72, Math.PI * 1.28, 40, '#f7cfc4') +
        pole(78, -Math.PI * 0.28, Math.PI * 0.28, 40, '#dce8fb') +
        lab('\\text{N}', -98, 0) +
        lab('\\text{S}', 98, 0) +
        Ci(0, 0, 66, 'fill="#eceff1"') +
        Ci(0, 0, 10, WH);
      for (const y of [-24, 0, 24])
        r +=
          arr(-58, y, 58, y, 'stroke="#7a9bd8" stroke-width="1"', 0.01) +
          D(`M58 ${y}l-9 -3.5v7Z`, 'fill="#7a9bd8" stroke="none"');
      for (let k = 0; k < n; k++) {
        const a = ((k + 0.5) * 2 * Math.PI) / n,
          x = 54 * Math.cos(a),
          y = 54 * Math.sin(a);
        r += Math.abs(x) < 4 || !g ? Ci(x, y, 6.5, WH) : dot(x, y, x * g > 0, 6.5);
      }
      if (g) {
        const q = lin(-Math.PI / 2 - 0.55 * -g, -Math.PI / 2 + 0.55 * -g, 14).map(a => [90 * Math.cos(a), 90 * Math.sin(a)]),
          e = q.at(-1),
          f = q.at(-2);
        r +=
          poly(q, `stroke="${VT}"`) +
          HD(...e, Math.atan2(e[1] - f[1], e[0] - f[0]), 11, VT) +
          TX2('\\Gamma', g > 0 ? -62 : 62, -92, VT);
      }
      r += lab('\\vec{B}', 0, -37, '', 15);
      INFO.set(o.id, [
        'Couple : Γ = Φ₀ i. Force contre-électromotrice : E = Φ₀ Ω.',
        'Le collecteur garde le même sens de courant sous chaque pôle.',
        ...(g ? [] : ['Courant nul : pas de couple.']),
      ]);
      return r;
    },
  },
);
def(
  'cmag',
  'Circuit magnétique avec entrefer',
  { e: 16, w2: 210, h: 160, inv: false },
  {
    norot: 1,
    syn: 'electroaimant noyau tore ferromagnetique ampere reluctance bobine',
    f: ['e:Entrefer (dessin):n', 'inv:Inverser le courant:b', ...F2],
    box: box2,
    h: corner,
    draw(o) {
      const a = o.w2 / 2,
        b = o.h / 2,
        t = 34,
        e = Math.max(0, Math.min(o.h - 2 * t - 10, o.e)),
        m = t / 2,
        s = o.inv ? -1 : 1,
        g = 'fill="#d3d9de"';
      let r = e
        ? D(
            `M${a} ${N(-e / 2)}V${-b}H${-a}V${b}H${a}V${N(e / 2)}H${a - t}V${b - t}H${-a + t}V${-b + t}H${a - t}V${N(-e / 2)}Z`,
            g,
          )
        : D(`M${-a} ${-b}H${a}V${b}H${-a}ZM${-a + t} ${-b + t}V${b - t}H${a - t}V${-b + t}Z`, g);
      const n = 6,
        y0 = -b + t + 8,
        st = (2 * b - 2 * t - 16) / n;
      for (let i = 0; i < n; i++) {
        const y = y0 + (i + 0.5) * st;
        r += D(`M${-a - 6} ${N(y + 4)}L${-a + t + 6} ${N(y - 4)}`, 'stroke="#b45309" stroke-width="3"');
      }
      r +=
        D(`M${-a - 6} ${N(y0 + st / 2 + 4)}H${-a - 44}M${-a - 6} ${N(y0 + (n - 0.5) * st + 4)}H${-a - 44}`, 'stroke="#b45309"') +
        HD(s > 0 ? -a - 20 : -a - 34, y0 + st / 2 + 4, s > 0 ? 0 : Math.PI, 10, '#b45309') +
        lab('i', -a - 28, y0 + st / 2 - 10) +
        lab('N', -a - 24, 0);
      const x = a - m,
        y = b - m,
        L = [
          [
            [-x, 0],
            [-x, -y],
          ],
          [
            [-x, -y],
            [x, -y],
          ],
          [
            [x, -y],
            [x, y],
          ],
          [
            [x, y],
            [-x, y],
          ],
          [
            [-x, y],
            [-x, 0],
          ],
        ];
      r +=
        D(`M${-x} ${-y}H${x}V${y}H${-x}Z`, `stroke="${BL}" stroke-width="1.3" ` + DA) +
        HD(6 * s, -y, s > 0 ? 0 : Math.PI, 11, BL) +
        HD(-6 * s, y, s > 0 ? Math.PI : 0, 11, BL) +
        TX2('\\vec{B}', 0, -y + (-m - 12), BL) +
        (e ? lab('e', a + 13, 0) : '');
      INFO.set(o.id, [
        'Théorème d’Ampère : Ni = Hfer·ℓ + He·e, avec Hfer = B/(µ₀µr) et He = B/µ₀.',
        e ? 'Même mince, l’entrefer domine car µr est très grand.' : 'Sans entrefer : B = µ₀µr Ni/ℓ.',
      ]);
      return r;
    },
  },
);
