C('Optique ondulatoire');
/* couleur approchée d'une longueur d'onde en nm */
function nmc(l) {
  let r = 0,
    g = 0,
    b = 0;
  if (l >= 380 && l < 440) {
    r = (440 - l) / 60;
    b = 1;
  } else if (l < 490 && l >= 440) {
    g = (l - 440) / 50;
    b = 1;
  } else if (l < 510 && l >= 490) {
    g = 1;
    b = (510 - l) / 20;
  } else if (l < 580 && l >= 510) {
    r = (l - 510) / 70;
    g = 1;
  } else if (l < 645 && l >= 580) {
    r = 1;
    g = (645 - l) / 65;
  } else if (l <= 780 && l >= 645) r = 1;
  else return [140, 140, 140];
  const f = l < 420 ? 0.4 + (0.6 * (l - 380)) / 40 : l > 700 ? 0.4 + (0.6 * (780 - l)) / 80 : 1;
  return [r, g, b].map(v => Math.round(235 * v * f));
}
const hx = c =>
    '#' +
    c
      .map(v =>
        Math.max(0, Math.min(255, Math.round(v)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join(''),
  lum = (c, i) => hx(c.map(v => v * Math.max(0, Math.min(1, i)))),
  HD = (x, y, a, z, c) => {
    const k = K;
    K = c;
    const s = head(x, y, a, z);
    K = k;
    return s;
  },
  seg2 = (a, b, c, w = 1.6, e = '') => Ln(...a, ...b, `stroke="${c}" stroke-width="${w}" ` + e),
  mid2 = (a, b, c, t = 0.55) =>
    HD(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0]), 9, c);
// intensité relative pour N fentes : a et eps en mm, D en m, l en nm, y en mm
const IN = (o, y) => {
    const u = (Math.PI * y) / (o.lam * 1e-6 * o.D * 1e3),
      b = u * o.a,
      al = u * o.eps,
      N = Math.max(1, Math.round(o.N)),
      q = Math.sin(b),
      g = N < 2 ? 1 : Math.abs(q) < 1e-7 ? 1 : (Math.sin(N * b) / (N * q)) ** 2,
      d = Math.abs(al) < 1e-7 ? 1 : (Math.sin(al) / al) ** 2;
    return d * (N < 2 ? 1 : o.C * g + (1 - o.C) / N);
  },
  ifr = o => (o.lam * 1e-6 * o.D * 1e3) / o.a;
def(
  'young',
  'Fentes : Young, diffraction, N ondes',
  { N: 2, a: 0.5, eps: 0.04, D: 2, lam: 600, Hy: 20, ym: 5, C: 1, len: false, gra: true, del: true, w2: 420, h: 220 },
  {
    norot: 1,
    syn: 'trous interference franges fraunhofer interfrange difference de marche chemin optique',
    f: [
      'N:Nombre de fentes:n',
      'a:Écart entre fentes (mm):n',
      'eps:Largeur d’une fente (mm):n',
      'D:Distance à l’écran ou f′ (m):n',
      'lam:Longueur d’onde (nm):n',
      'Hy:Hauteur d’écran (mm):n',
      'ym:Point M (mm):n',
      'C:Contraste (0 à 1):n',
      'len:Lentille (Fraunhofer):b',
      'del:Différence de marche:b',
      'gra:Courbe d’intensité:b',
      'w2:Largeur:n',
      'h:Hauteur:n',
    ],
    box: box2,
    h: o => [
      ...corner(o),
      [
        o.w2 * 0.28,
        (-o.ym / o.Hy) * o.h,
        (o, x, y) => (o.ym = +Math.max(-o.Hy / 2, Math.min(o.Hy / 2, (-y / o.h) * o.Hy)).toPrecision(3)),
      ],
    ],
    draw(o) {
      const w = o.w2,
        h = o.h,
        xs = -w * 0.2,
        xe = w * 0.28,
        N = Math.max(1, Math.min(200, Math.round(o.N))),
        nd = Math.min(N, 6),
        sp = nd > 2 ? 20 : 34,
        ys = [...Array(nd)].map((_, i) => (i - (nd - 1) / 2) * sp),
        c = nmc(o.lam),
        col = hx(c),
        X2Y = y => (-y / o.Hy) * h,
        M = [xe, X2Y(o.ym)],
        S = [-w / 2, 0];
      let r = '';
      let y = -h / 2;
      for (const q of ys) {
        r += Re(xs - 2, y, 4, q - 3.5 - y, fl());
        y = q + 3.5;
      }
      r += Re(xs - 2, y, 4, h / 2 - y, fl());
      const rays = nd > 2 && !o.len ? [ys[0], ys.at(-1)] : ys;
      if (o.len) {
        const xl = xs + (xe - xs) * 0.36,
          f = xe - xl,
          t = M[1] / f;
        for (const q of rays) {
          const A = [xs, q],
            B = [xl, q + (xl - xs) * t];
          r += seg2([S[0], q], A, col) + mid2([S[0], q], A, col) + seg2(A, B, col) + seg2(B, M, col) + mid2(B, M, col);
        }
        const H = Math.min(h * 0.46, 95);
        r +=
          arr(xl, 0, xl, -H, '', 10) +
          arr(xl, 0, xl, H, '', 10) +
          lab("f'", (xl + xe) / 2, h / 2 + 16, '', 16) +
          arr((xl + xe) / 2, h / 2 + 4, xl, h / 2 + 4, 'stroke-width="1"', 7) +
          arr((xl + xe) / 2, h / 2 + 4, xe, h / 2 + 4, 'stroke-width="1"', 7);
        if (o.del && nd > 1) {
          const u = [1 / Math.hypot(1, t), t / Math.hypot(1, t)],
            [a, b] = t <= 0 ? [ys[0], ys[1]] : [ys[1], ys[0]],
            d = (a - b) * u[1],
            Hh = [xs + u[0] * d, b + u[1] * d];
          r +=
            Ln(xs, a, ...Hh, 'stroke-width="1.1" ' + DA) +
            seg2([xs, b], Hh, '#d9700a', 3.4) +
            lab('\\delta', xs + 13, b + (t <= 0 ? 13 : -13), '', 16);
        }
      } else {
        for (const q of rays) {
          const A = [xs, q];
          r += seg2(S, A, col) + mid2(S, A, col) + seg2(A, M, col) + mid2(A, M, col, 0.6);
        }
        r += Ci(...S, 3.5, fl()) + lab('S', S[0] - 11, -9);
        if (o.del && nd == 2) {
          const d = rays.map(q => Math.hypot(M[0] - xs, M[1] - q)),
            i = d[0] > d[1] ? 0 : 1,
            D = Math.abs(d[0] - d[1]),
            q = rays[i],
            u = [(M[0] - xs) / d[i], (M[1] - q) / d[i]],
            Hh = [xs + u[0] * D, q + u[1] * D];
          if (D > 1.5)
            r +=
              Ln(xs, rays[1 - i], ...Hh, 'stroke-width="1.1" ' + DA) +
              seg2([xs, q], Hh, '#d9700a', 3.4) +
              lab('\\delta', xs + 10, q + (i ? 14 : -14), '', 16);
        }
        r +=
          lab('D', (xs + xe) / 2, h / 2 + 16, '', 16) +
          arr((xs + xe) / 2, h / 2 + 4, xs, h / 2 + 4, 'stroke-width="1"', 7) +
          arr((xs + xe) / 2, h / 2 + 4, xe, h / 2 + 4, 'stroke-width="1"', 7);
      }
      if (nd == 2) r += lab('S_1', xs - 14, ys[0] - 9, '', 15) + lab('S_2', xs - 14, ys[1] + 10, '', 15);
      const n = Math.min(170, Math.round(h / 1.5)),
        dy = h / n;
      for (let i = 0; i < n; i++) {
        const Y = -h / 2 + i * dy;
        r += Re(xe + 3, Y, 22, dy + 0.4, `fill="${lum(c, IN(o, (-(Y + dy / 2) / h) * o.Hy))}" stroke="none"`);
      }
      r += Ln(xe + 1, -h / 2, xe + 1, h / 2, 'stroke-width="3"') + Ci(...M, 3.4, fl()) + lab('M', M[0] - 12, M[1] - 10);
      if (o.gra) {
        const x0 = xe + 34;
        r +=
          arr(x0, -h / 2, x0 + w * 0.16, -h / 2, 'stroke-width="1"', 7).replace(/^/, '') +
          Ln(x0, -h / 2, x0, h / 2, 'stroke-width="1"') +
          poly(
            lin(-h / 2, h / 2, 320).map(Y => [x0 + IN(o, (-Y / h) * o.Hy) * w * 0.13, Y]),
            `stroke="${col}" stroke-width="1.5"`,
          ) +
          lab('I', x0 + w * 0.16 + 8, -h / 2, '', 16);
      }
      const i = ifr(o),
        d = ((o.a * o.ym) / o.D) * 1e-3;
      INFO.set(o.id, [
        ...(N > 1
          ? [`Interfrange : i = λD/a = ${nb(i)} mm`, `En M : δ = ${nb(d * 1e6)} nm, ordre p = δ/λ = ${nb((d * 1e6) / o.lam)}`]
          : []),
        `Largeur de la tache centrale de diffraction : ${nb((2 * o.lam * 1e-6 * o.D * 1e3) / o.eps)} mm`,
      ]);
      return r;
    },
  },
);
function disq(R, f, c, ring) {
  let r = '';
  const n = ring ? 46 : 70;
  if (ring)
    for (let i = n; i > 0; i--) {
      const q = (i - 0.5) / n;
      r += Ci(0, 0, (R * i) / n, `fill="${lum(c, f(q))}" stroke="none"`);
    }
  else
    for (let i = 0; i < n; i++) {
      const x = -R + (2 * R * i) / n,
        m = x + R / n,
        z = Math.sqrt(Math.max(0, R * R - m * m));
      r += Re(x, -z, (2 * R) / n + 0.3, 2 * z, `fill="${lum(c, f(m / R))}" stroke="none"`);
    }
  return r + Ci(0, 0, R);
}
def(
  'franges',
  'Figure de franges',
  { kind: 'anneaux', n: 5, C: 1, lam: 589, d: 130 },
  {
    syn: 'interference michelson egale inclinaison epaisseur contraste',
    f: [
      'kind:Forme:anneaux|rectilignes',
      'n:Nombre de franges:n',
      'C:Contraste (0 à 1):n',
      'lam:Longueur d’onde (nm):n',
      'd:Diamètre:n',
    ],
    box: o => [-o.d / 2, -o.d / 2, o.d, o.d],
    an: () => [[0, 0]],
    draw: o =>
      disq(
        o.d / 2,
        o.kind == 'anneaux'
          ? q => (1 + o.C * Math.cos(2 * Math.PI * o.n * q * q)) / 2
          : q => (1 + o.C * Math.cos(Math.PI * o.n * q)) / 2,
        nmc(o.lam),
        o.kind == 'anneaux',
      ),
  },
);
def(
  'michel',
  'Interféromètre de Michelson',
  { mode: 'lame d’air', lam: 589, e: 1, al: 0.6, comp: true, im: 3, dm: 12 },
  {
    norot: 1,
    syn: 'separatrice compensatrice coin d’air lame anneaux interferometre',
    f: [
      'mode:Réglage:lame d’air|coin d’air',
      'lam:Longueur d’onde (nm):n',
      'e:Épaisseur e (mm), lame:n',
      'im:Angle maximal observé (°), lame:n',
      'al:Angle du coin α (mrad):n',
      'dm:Diamètre éclairé (mm), coin:n',
      'comp:Compensatrice:b',
    ],
    box: () => [-175, -135, 340, 330],
    an: () => [[0, 0]],
    draw(o) {
      const lam = o.mode != 'coin d’air',
        c = nmc(o.lam),
        col = hx(c),
        M = (x, y, a, t, l = 76) =>
          `<g transform="translate(${x} ${y}) rotate(${a})">${Ln(-l / 2, 0, l / 2, 0, 'stroke-width="2.6"')}<g transform="translate(${-l / 2} 0)">${hatch(l, -1)}</g></g>`,
        xm = 100,
        R = [
          [
            [-150, 0],
            [xm + (lam ? 16 : 8), 0],
          ],
          [
            [0, 0],
            [0, -xm],
          ],
          [
            [0, 0],
            [0, 82],
          ],
          [
            [0, 82],
            [0, 150],
          ],
        ];
      let r =
        R.map(([a, b], i) => seg2(a, b, col, 2) + mid2(a, b, col, i == 0 ? 0.3 : 0.6)).join('') +
        HD(60, 0, Math.PI, 9, col) +
        HD(0, -50, Math.PI / 2, 9, col);
      r +=
        M(0, -xm, 0) +
        (lam ? M(xm + 16, 0, 90) : M(xm + 8, 0, 97)) +
        Ln(xm, -38, xm, 38, 'stroke-width="1.6" ' + DA) +
        lab("M_1'", xm - 15, -44, '', 15) +
        lab('M_1', 52, -xm, '', 16) +
        lab('M_2', xm + (lam ? 16 : 12) + 13, 50, '', 16);
      if (lam)
        r +=
          arr(xm + 8, 56, xm, 56, 'stroke-width="1"', 6) +
          arr(xm + 8, 56, xm + 16, 56, 'stroke-width="1"', 6) +
          lab('e', xm + 8, 69, '', 16);
      else r += lab('\\alpha', xm + 9, -52, '', 16);
      r +=
        Ln(-34, 34, 34, -34, 'stroke-width="3" stroke="#7a9bd8"') +
        (o.comp ? Ln(-14, 46, 46, -14, 'stroke-width="3" stroke="#b9cdf0"') : '') +
        Ci(-158, 0, 8, `fill="${col}"`) +
        lab('S', -158, -19) +
        arr(0, 82, -40, 82, '', 9) +
        arr(0, 82, 40, 82, '', 9) +
        Ln(-46, 150, 46, 150, 'stroke-width="3"');
      const N2 = lam ? (2 * o.e * (1 - Math.cos(rad(o.im)))) / (o.lam * 1e-6) : (o.dm * 2 * o.al * 1e-3) / (o.lam * 1e-6),
        p0 = lam ? (2 * o.e) / (o.lam * 1e-6) : 0;
      r += `<g transform="translate(116 150)">${disq(38, lam ? q => (1 + Math.cos((2 * Math.PI * 2 * o.e * Math.cos(rad(o.im) * q)) / (o.lam * 1e-6))) / 2 : q => (1 + Math.cos(Math.PI * N2 * q)) / 2, c, lam)}</g>`;
      INFO.set(
        o.id,
        lam
          ? [
              'Lame d’air : franges d’égale inclinaison, anneaux localisés à l’infini (plan focal de la lentille).',
              `δ = 2e cos i. Ordre au centre : ${nb(p0)}. Environ ${nb(N2)} anneaux visibles.`,
            ]
          : [
              'Coin d’air : franges d’égale épaisseur, rectilignes, localisées au voisinage des miroirs (la lentille en forme l’image).',
              `Interfrange : i = λ/(2α) = ${nb((o.lam * 1e-6) / (2 * o.al * 1e-3))} mm`,
            ],
      );
      return r;
    },
  },
);
def(
  'lameair',
  'Lame d’air ou coin d’air équivalent',
  { mode: 'lame d’air', e: 60, i: 32, al: 9 },
  {
    norot: 1,
    syn: 'michelson replie difference de marche egale inclinaison epaisseur',
    f: ['mode:Type:lame d’air|coin d’air', 'e:Épaisseur dessinée:n', 'i:Incidence (°), lame:n', 'al:Angle dessiné (°), coin:n'],
    box: o => [-120, -120, 260, 130 + o.e],
    draw(o) {
      const c = RG;
      let r = '';
      if (o.mode != 'coin d’air') {
        const i = rad(Math.max(2, Math.min(65, o.i))),
          e = Math.max(15, o.e),
          K0 = 2 * e * Math.tan(i),
          L = 100 / Math.cos(i),
          d = [Math.sin(i), Math.cos(i)],
          I = [0, 0],
          J = [K0 / 2, e],
          Kk = [K0, 0],
          h = K0 * Math.sin(i),
          H = [d[0] * h, -d[1] * h],
          U = q => [q[0] + d[0] * L, q[1] - d[1] * L];
        r +=
          Ln(-120, 0, K0 + 70, 0, DA) +
          Ln(-120, e, K0 + 70, e, 'stroke-width="2.6"') +
          `<g transform="translate(-120 ${N(e)})">${hatch(K0 + 190, 1)}</g>` +
          seg2([-d[0] * L, -d[1] * L], I, c) +
          mid2([-d[0] * L, -d[1] * L], I, c) +
          seg2(I, J, c) +
          seg2(J, Kk, c) +
          seg2(I, U(I), c) +
          mid2(I, U(I), c, 0.8) +
          seg2(Kk, U(Kk), c) +
          mid2(Kk, U(Kk), c, 0.8) +
          Ln(0, -70, 0, 14, 'stroke-width="1" ' + DA) +
          Ln(...Kk, ...H, 'stroke-width="1.2" stroke="#d9700a"') +
          lab('I', -9, -9) +
          lab('J', J[0], e + 20) +
          lab('K', K0 + 11, 11) +
          lab('H', H[0] - 13, H[1] - 4) +
          lab('i', -13 * Math.sin(i / 2) * 2.6, -38, '', 16) +
          lab("M_1'", -134, 0) +
          lab('M_2', -134, e) +
          arr(-98, e / 2, -98, 2, 'stroke-width="1"', 7) +
          arr(-98, e / 2, -98, e - 2, 'stroke-width="1"', 7) +
          lab('e', -86, e / 2);
        INFO.set(o.id, [
          'δ = (IJ + JK) − IH = 2e cos i',
          `Dans le dessin : IJ + JK − IH = ${nb(2 * Math.hypot(...J) - h)}, et 2e cos i = ${nb(2 * e * Math.cos(i))}`,
        ]);
      } else {
        const a = rad(Math.max(1, Math.min(30, o.al))),
          x = 60;
        r +=
          Ln(-110, 0, 130, 0, DA) +
          Ln(-110, 0, 130, 240 * Math.tan(a), 'stroke-width="2.6"') +
          Ci(-110, 0, 2.5, fl()) +
          lab('O', -121, -10) +
          lab("M_1'", 145, 0) +
          lab('M_2', 146, 240 * Math.tan(a)) +
          seg2([x, -95], [x, (x + 110) * Math.tan(a)], c) +
          mid2([x, -95], [x, 0], c, 0.5) +
          arr(x + 18, ((x + 128) * Math.tan(a)) / 2, x + 18, 2, 'stroke-width="1"', 7) +
          arr(x + 18, ((x + 128) * Math.tan(a)) / 2, x + 18, (x + 128) * Math.tan(a) - 2, 'stroke-width="1"', 7) +
          lab('e(x)', x + 42, ((x + 128) * Math.tan(a)) / 2) +
          lab('\\alpha', -50, 60 * Math.tan(a) + 15, '', 16) +
          arr(-110, -26, x, -26, 'stroke-width="1"', 8) +
          lab('x', (x - 110) / 2, -38);
        INFO.set(o.id, ['δ ≈ 2e(x) = 2αx, d’où l’interfrange i = λ/(2α).']);
      }
      return r;
    },
  },
);
const TX = (t, x, y, c) => {
  const k = K;
  K = c;
  const s = lab(`\\text{${t}}`, x, y, 'l', 15);
  K = k;
  return s;
};
const ordres = o => {
  const L = String(o.lam)
      .split(';')
      .map(num)
      .filter(v => v > 0)
      .slice(0, 6),
    l = [];
  for (const v of L)
    for (let p = -20; p <= 20; p++) {
      const s = Math.sin(rad(o.i)) + p * v * 1e-6 * o.n;
      if (Math.abs(s) <= 1) l.push({ l: v, p, t: Math.asin(s) });
    }
  return l;
};
def(
  'reseau',
  'Réseau de diffraction',
  { n: 500, i: 0, lam: '589', L: 170, h: 120 },
  {
    norot: 1,
    syn: 'goniometre ordres dispersion spectre sodium traits',
    f: [
      'n:Traits par mm:n',
      'i:Incidence (°):n',
      'lam:Longueurs d’onde (nm), séparées par ;',
      'L:Longueur des rayons:n',
      'h:Hauteur du réseau:n',
    ],
    box: o => [-o.L * 0.8, -o.h / 2, o.L * 1.8, o.h],
    an: () => [[0, 0]],
    draw(o) {
      const l = ordres(o),
        t = rad(o.i),
        A = [-o.L * 0.8 * Math.cos(t), o.L * 0.8 * Math.sin(t)],
        mu = new Set(l.map(q => q.l)).size > 1,
        ci = mu ? '#5d6b78' : hx(nmc(l[0]?.l ?? 589));
      let r =
        Ln(0, -o.h / 2, 0, o.h / 2, 'stroke-width="5" stroke="#8a97a3" stroke-dasharray="3 3"') +
        Ln(0, 0, o.L * 0.95, 0, 'stroke-width="1" ' + DA) +
        seg2(A, [0, 0], ci, 2.2) +
        mid2(A, [0, 0], ci);
      const P = new Map();
      for (const q of l) {
        const c = hx(nmc(q.l)),
          B = [o.L * Math.cos(q.t), -o.L * Math.sin(q.t)];
        r += seg2([0, 0], B, c, q.p ? 1.8 : 2.2) + HD(...B, -q.t, 10, c);
        if (!P.has(q.p)) P.set(q.p, []);
        P.get(q.p).push(q.t);
      }
      for (const [p, a] of P) {
        const m = a.reduce((x, y) => x + y, 0) / a.length;
        r += lab(
          `p=${p}`,
          (o.L + 26 + (Math.abs(p) > 2 && p % 2 == 0 ? 20 : 0)) * Math.cos(m),
          -(o.L + 18 + (Math.abs(p) > 2 && p % 2 == 0 ? 20 : 0)) * Math.sin(m),
          '',
          15,
        );
      }
      const f = l.filter(q => q.p == 1).slice(0, 3);
      INFO.set(o.id, [
        'sin θₚ − sin θᵢ = pλ/a',
        `Pas du réseau : a = ${nb(1e3 / o.n)} µm`,
        ...f.map(q => `λ = ${nb(q.l)} nm : ordre 1 à θ = ${nb((q.t * 180) / Math.PI)}°`),
        `Ordres possibles : de ${Math.min(...l.map(q => q.p))} à ${Math.max(...l.map(q => q.p))}`,
      ]);
      return r;
    },
  },
);
function pola(o) {
  const v = (a, m = 1) => [m * Math.cos(rad(a)), m * Math.sin(rad(a))],
    E1 = v(o.a1),
    c = [
      [E1[0], 0],
      [E1[1], 0],
    ];
  let E = c;
  if (o.lame != 'aucune') {
    const f = o.lame == 'quart d’onde' ? Math.PI / 2 : Math.PI,
      [x, y] = v(o.al),
      p = E1[0] * x + E1[1] * y,
      q = -E1[0] * y + E1[1] * x,
      re = q * Math.cos(f),
      im = q * Math.sin(f);
    E = [
      [p * x - re * y, -im * y],
      [p * y + re * x, im * x],
    ];
  }
  const [u, w] = v(o.a2),
    a = [E[0][0] * u + E[1][0] * w, E[0][1] * u + E[1][1] * w];
  return {
    E1: c,
    E,
    T: o.ana ? a[0] ** 2 + a[1] ** 2 : 1,
    A: [
      [a[0] * u, a[1] * u],
      [a[0] * w, a[1] * w],
    ],
  };
}
const elli = E => {
  const s1 = 2 * (E[0][0] * E[1][0] + E[0][1] * E[1][1]),
    d = E[0][0] ** 2 + E[0][1] ** 2 - E[1][0] ** 2 - E[1][1] ** 2,
    s3 = 2 * (E[0][1] * E[1][0] - E[0][0] * E[1][1]),
    S = E.flat().reduce((s, v) => s + v * v, 0);
  return S < 1e-9 ? 'nulle' : Math.abs(s3) < 1e-6 * S ? 'rectiligne' : Math.hypot(s1, d) < 1e-6 * S ? 'circulaire' : 'elliptique';
};
def(
  'malus',
  'Polariseurs et lames à retard',
  { a1: 0, lame: 'aucune', al: 45, ana: true, a2: 50 },
  {
    norot: 1,
    syn: 'polarisation malus analyseur quart demi onde circulaire rectiligne elliptique',
    f: [
      'a1:Axe du polariseur (°):n',
      'lame:Lame à retard:aucune|quart d’onde|demi-onde',
      'al:Axe de la lame (°):n',
      'ana:Analyseur:b',
      'a2:Axe de l’analyseur (°):n',
    ],
    box: () => [-215, -75, 440, 150],
    draw(o) {
      const k = 0.36,
        P = (x, u, w, s = 1) => [x + w * k * s, -u * s],
        dk = (x, a, t, c) => {
          const q = rad(a),
            A = P(x, Math.cos(q), Math.sin(q), 58),
            B = P(x, -Math.cos(q), -Math.sin(q), 58);
          return (
            `<ellipse cx="${x}" cy="0" rx="${N(58 * k)}" ry="58" fill="${c}" fill-opacity=".75"/>` +
            Ln(...A, ...B, 'stroke-width="1.4" ' + DA) +
            lab(t, x, 76, '', 15)
          );
        },
        pt = (x, E) => {
          const m = 36,
            S = E.flat().reduce((s, v) => s + v * v, 0);
          if (S < 1e-6) return '';
          const l = lin(0, 2 * Math.PI, 60).map(t =>
            P(x, E[0][0] * Math.cos(t) + E[0][1] * Math.sin(t), E[1][0] * Math.cos(t) + E[1][1] * Math.sin(t), m),
          );
          if (elli(E) == 'rectiligne') {
            const j = l.reduce((b, p, i) => (Math.hypot(p[0] - x, p[1]) > Math.hypot(l[b][0] - x, l[b][1]) ? i : b), 0),
              A = l[j],
              B = [2 * x - A[0], -A[1]];
            return (
              arr(x, 0, ...A, `stroke="${RG}"`, 9).replaceAll(`fill="${esc(K)}"`, `fill="${RG}"`) +
              arr(x, 0, ...B, `stroke="${RG}"`, 9).replaceAll(`fill="${esc(K)}"`, `fill="${RG}"`)
            );
          }
          return poly(l, `stroke="${RG}"`) + HD(...l[8], Math.atan2(l[8][1] - l[7][1], l[8][0] - l[7][0]), 9, RG);
        },
        R = pola(o),
        lm = o.lame != 'aucune';
      let r = arr(-212, 0, 222, 0, 'stroke-width="1.2"', 9);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4,
          A = P(-180, Math.cos(a), Math.sin(a), 30);
        r +=
          arr(-180, 0, ...A, `stroke="${RG}" stroke-width="1.2"`, 7).replaceAll(`fill="${esc(K)}"`, `fill="${RG}"`) +
          arr(-180, 0, -360 - A[0], -A[1], `stroke="${RG}" stroke-width="1.2"`, 7).replaceAll(`fill="${esc(K)}"`, `fill="${RG}"`);
      }
      r += dk(-125, o.a1, '\\text{polariseur}', '#e9edf0') + pt(-65, R.E1);
      if (lm) r += dk(-5, o.al, o.lame == 'quart d’onde' ? '\\lambda/4' : '\\lambda/2', '#dbe9f6') + pt(50, R.E);
      if (o.ana) r += dk(110, o.a2, '\\text{analyseur}', '#e9edf0') + pt(172, R.A);
      INFO.set(o.id, [
        ...(lm ? [`Après la lame : polarisation ${elli(R.E)}`] : []),
        ...(o.ana
          ? [`Après l’analyseur : I = ${nb(R.T)} fois l’intensité sortant du polariseur${lm ? '' : ' (loi de Malus, cos²α)'}`]
          : []),
      ]);
      return r;
    },
  },
);
def(
  'gauss',
  'Faisceau gaussien',
  { w0: 12, zr: 60, L: 360 },
  {
    norot: 1,
    syn: 'laser waist rayleigh divergence',
    f: ['w0:Rayon minimal w₀ (dessin):n', 'zr:Longueur de Rayleigh (dessin):n', 'L:Longueur:n'],
    box: o => {
      const m = o.w0 * Math.hypot(1, o.L / 2 / o.zr);
      return [-o.L / 2, -m, o.L, 2 * m];
    },
    an: () => [[0, 0]],
    draw(o) {
      const W = z => o.w0 * Math.sqrt(1 + (z / o.zr) ** 2),
        Z = lin(-o.L / 2, o.L / 2, 80),
        t = o.w0 / o.zr,
        e = o.L / 2;
      let r =
        D(
          'M' +
            Z.map(z => N(z) + ' ' + N(-W(z))).join('L') +
            'L' +
            Z.slice()
              .reverse()
              .map(z => N(z) + ' ' + N(W(z)))
              .join('L') +
            'Z',
          'fill="#fbdcd6" fill-opacity=".7" stroke="none"',
        ) +
        poly(
          Z.map(z => [z, -W(z)]),
          `stroke="${RG}"`,
        ) +
        poly(
          Z.map(z => [z, W(z)]),
          `stroke="${RG}"`,
        ) +
        arr(-e - 12, 0, e + 16, 0, 'stroke-width="1"', 8) +
        lab('z', e + 26, 0) +
        Ln(0, 0, e, -e * t, 'stroke-width="1" ' + DA) +
        Ln(0, 0, e, e * t, 'stroke-width="1" ' + DA) +
        arr(0, 0, 0, -o.w0, 'stroke-width="1.4"', 6) +
        lab('w_0', -14, -o.w0 - 9, '', 16) +
        Ln(o.zr, -W(o.zr), o.zr, W(o.zr), 'stroke-width="1" ' + DA) +
        lab('z_R', o.zr, W(o.zr) + 14, '', 16) +
        lab('\\theta', e * 0.62, -e * t * 0.3, '', 16);
      for (const z of [-e * 0.8, -e * 0.55, e * 0.55, e * 0.8]) {
        const R = z * (1 + (o.zr / z) ** 2),
          w = W(z);
        r += poly(
          lin(-w, w, 14).map(y => [z - (y * y) / 2 / R, y]),
          'stroke-width="1" stroke="#7a8794"',
        );
      }
      INFO.set(o.id, ['w(z) = w₀ √(1 + z²/z_R²), avec z_R = πw₀²/λ', 'Ouverture angulaire : θ ≈ λ/(πw₀) = w₀/z_R']);
      return r;
    },
  },
);
C('Ondes');
def(
  'fronts',
  'Fronts d’onde',
  { kind: 'sphériques', lam: 24, n: 7, ouv: 360, dir: 0, c: '#1d4fc4', w: 1.3 },
  {
    norot: 1,
    syn: 'surface onde source huygens plane spherique malus',
    f: [
      'kind:Onde:sphériques|planes',
      'lam:Longueur d’onde (dessin):n',
      'n:Nombre de fronts:n',
      'ouv:Ouverture (°), sphériques:n',
      'dir:Direction (°):n',
    ],
    box: o =>
      o.kind == 'planes' ? [-10, -60, 20 + o.lam * o.n, 120] : [-o.lam * o.n, -o.lam * o.n, 2 * o.lam * o.n, 2 * o.lam * o.n],
    an: () => [[0, 0]],
    draw(o) {
      const d = rad(-o.dir),
        n = Math.max(1, Math.min(40, Math.round(o.n)));
      let r = '';
      if (o.kind == 'planes') {
        const u = [Math.cos(d), Math.sin(d)];
        for (let i = 0; i < n; i++) {
          const x = i * o.lam;
          r += Ln(u[0] * x - u[1] * 60, u[1] * x + u[0] * 60, u[0] * x + u[1] * 60, u[1] * x - u[0] * 60);
        }
        return r + arr(0, 0, u[0] * (n * o.lam + 14), u[1] * (n * o.lam + 14), 'stroke-width="1.6"', 10);
      }
      const a = rad(Math.min(360, o.ouv)) / 2;
      for (let i = 1; i <= n; i++)
        r +=
          a > 3.14
            ? Ci(0, 0, i * o.lam)
            : poly(lin(d - a, d + a, 40).map(t => [i * o.lam * Math.cos(t), i * o.lam * Math.sin(t)]));
      return r + Ci(0, 0, 3.5, fl());
    },
  },
);
def(
  'doppler',
  'Effet Doppler',
  { m: 0.5, n: 7, T: 26 },
  {
    norot: 1,
    syn: 'source mobile mach cone frequence radar',
    f: ['m:Rapport v/c:n', 'n:Nombre de fronts:n', 'T:Longueur d’onde au repos (dessin):n'],
    box: o => {
      const R = o.n * o.T;
      return [-R * (1 + o.m), -R, R * (2 + o.m), 2 * R];
    },
    an: () => [[0, 0]],
    draw(o) {
      const n = Math.max(2, Math.min(20, Math.round(o.n))),
        m = Math.max(0, Math.min(3, o.m));
      let r = '';
      for (let i = 1; i <= n; i++)
        r +=
          Ci(-m * i * o.T, 0, i * o.T, `stroke="${BL}" stroke-width="1.3"`) +
          Ci(-m * i * o.T, 0, 1.6, `fill="${BL}" stroke="none"`);
      if (m > 1) {
        const R = n * o.T,
          X = m * R,
          a = Math.asin(1 / m),
          l = X * Math.cos(a);
        for (const s of [-1, 1]) r += Ln(0, 0, -l * Math.cos(a), s * l * Math.sin(a), `stroke="${RG}"`);
      }
      INFO.set(
        o.id,
        m < 1
          ? [`Devant la source : f' = f/(1 − v/c) = ${nb(1 / (1 - m))} f`, `Derrière : f' = f/(1 + v/c) = ${nb(1 / (1 + m))} f`]
          : m > 1
            ? [`Source plus rapide que l’onde : cône de Mach de demi-angle ${nb((Math.asin(1 / m) * 180) / Math.PI)}°`]
            : ['v = c : les fronts s’accumulent devant la source.'],
      );
      return r + Ci(0, 0, 4.5, fl()) + (m ? VV(0, 0, 58, 0, '\\vec{v}', VT) : '');
    },
  },
);
const MOD = {
  'fixe et fixe': [n => n / 2, (n, x) => Math.sin(n * Math.PI * x), 'L = nλ/2'],
  'fixe et libre': [n => (2 * n - 1) / 4, (n, x) => Math.sin(((2 * n - 1) * Math.PI * x) / 2), 'L = (2n − 1)λ/4'],
  'libre et libre': [n => n / 2, (n, x) => Math.cos(n * Math.PI * x), 'L = nλ/2'],
};
def(
  'corde2',
  'Onde stationnaire (corde ou tuyau)',
  { n: 3, ext: 'fixe et fixe', L: 320, A: 34, melde: false, nv: true, tuy: false },
  {
    norot: 1,
    syn: 'melde mode propre noeud ventre fuseau vibration sonore resonance harmonique',
    f: [
      'ext:Extrémités:' + Object.keys(MOD).join('|'),
      'n:Mode n:n',
      'L:Longueur:n',
      'A:Amplitude:n',
      'nv:Nommer nœuds et ventres:b',
      'melde:Vibreur et poulie (Melde):b',
      'tuy:Dessiner un tuyau:b',
    ],
    box: o => [-o.L / 2 - (o.melde ? 40 : 8), -o.A - 14, o.L + (o.melde ? 80 : 16), 2 * o.A + 28],
    an: o => [
      [-o.L / 2, 0],
      [o.L / 2, 0],
    ],
    draw(o) {
      const [ra, f, t] = MOD[o.ext] || MOD['fixe et fixe'],
        n = Math.max(1, Math.min(20, Math.round(o.n))),
        X = lin(0, 1, 160),
        L = o.L;
      let r = Ln(-L / 2, 0, L / 2, 0, 'stroke-width="1" ' + DA);
      for (const [k, w] of [
        [1, 2],
        [-1, 2],
        [0.6, 0.8],
        [-0.6, 0.8],
        [0.2, 0.8],
        [-0.2, 0.8],
      ])
        r += poly(
          X.map(x => [-L / 2 + x * L, -k * o.A * f(n, x)]),
          `stroke="${BL}" stroke-width="${w}" ${k == -1 ? DA : ''}`,
        );
      const N0 = [],
        V0 = [];
      for (let i = 0; i <= 1600; i++) {
        const x = i / 1600,
          y = Math.abs(f(n, x)),
          a = i ? Math.abs(f(n, x - 1 / 1600)) : 9,
          b = i < 1600 ? Math.abs(f(n, x + 1 / 1600)) : 9;
        if (y <= a && y < b && y < 0.02) N0.push(x);
        const a2 = i ? a : -1,
          b2 = i < 1600 ? b : -1;
        if (y >= a2 && y > b2 && y > 0.98) V0.push(x);
      }
      if (o.nv) {
        for (const x of N0)
          r += Ci(-L / 2 + x * L, 0, 3, `fill="${RG}" stroke="none"`) + lab('\\text{N}', -L / 2 + x * L, o.A + 13, '', 13);
        for (const x of V0) r += lab('\\text{V}', -L / 2 + x * L, o.A + 13, '', 13);
      }
      if (o.tuy)
        r +=
          Ln(-L / 2, -o.A - 5, L / 2, -o.A - 5, 'stroke-width="2.4"') +
          Ln(-L / 2, o.A + 3, L / 2, o.A + 3, 'stroke-width="2.4"') +
          (o.ext.startsWith('fixe') ? Ln(-L / 2, -o.A - 5, -L / 2, o.A + 3, 'stroke-width="2.4"') : '') +
          (o.ext.endsWith('fixe') ? Ln(L / 2, -o.A - 5, L / 2, o.A + 3, 'stroke-width="2.4"') : '');
      if (o.melde)
        r +=
          Re(-L / 2 - 34, -16, 26, 32, 'fill="#e9edf0"') +
          Ln(-L / 2 - 8, 0, -L / 2, 0, 'stroke-width="4"') +
          Ci(L / 2 + 14, 14, 14, WH) +
          Ci(L / 2 + 14, 14, 2, fl()) +
          Ln(L / 2, 0, L / 2 + 14, 0) +
          Ln(L / 2 + 28, 14, L / 2 + 28, 60) +
          Re(L / 2 + 18, 60, 20, 22, 'fill="#e9edf0"');
      INFO.set(o.id, [
        `${t}, soit λ = ${nb(1 / ra(n))} L`,
        `${N0.length} nœud${N0.length > 1 ? 's' : ''} et ${V0.length} ventre${V0.length > 1 ? 's' : ''}` +
          (o.tuy ? ' de la grandeur tracée' : ''),
      ]);
      return r;
    },
  },
);
def(
  'ondep',
  'Onde progressive',
  { kind: 'progressive', lam: 90, A: 36, L: 340, del: 50, dl: 28 },
  {
    norot: 1,
    syn: 'propagation sinusoidale amortie evanescente paquet effet de peau celerite',
    f: [
      'kind:Type:progressive|amortie|évanescente|paquet d’ondes',
      'lam:Longueur d’onde (dessin):n',
      'A:Amplitude:n',
      'del:Distance caractéristique δ (dessin):n',
      'dl:Avance entre t et t′ (0 : aucune):n',
      'L:Longueur:n',
    ],
    box: o => [-o.L / 2, -o.A - 12, o.L + 16, 2 * o.A + 24],
    draw(o) {
      const L = o.L,
        k = (2 * Math.PI) / Math.max(4, o.lam),
        d = Math.max(5, o.del),
        f = (x, s) =>
          o.kind == 'amortie'
            ? Math.exp(-(x + L / 2) / d) * Math.cos(k * (x + L / 2 - s))
            : o.kind == 'évanescente'
              ? Math.exp(-(x + L / 2) / d)
              : o.kind == 'paquet d’ondes'
                ? Math.exp(-(((x - s * 0.8 + L * 0.12) / d) ** 2)) * Math.cos(k * (x - s))
                : Math.cos(k * (x - s)),
        C = (s, e) =>
          poly(
            lin(-L / 2, L / 2, 300).map(x => [x, -o.A * f(x, s)]),
            e,
          ),
        ev = o.kind == 'évanescente';
      let r = arr(-L / 2, 0, L / 2 + 14, 0, 'stroke-width="1.2"', 8) + lab('x', L / 2 + 24, 0);
      if (o.dl && !ev)
        r +=
          C(o.dl, `stroke="${RG}" stroke-width="1.5" ` + DA) +
          lab("t'", -L / 2 + (o.kind == 'progressive' ? o.dl + o.lam : 0) + 14, -o.A - 8, '', 15);
      r += C(0, `stroke="${BL}"`);
      if (o.kind == 'amortie' || o.kind == 'paquet d’ondes') {
        const g = x => (o.kind == 'amortie' ? Math.exp(-(x + L / 2) / d) : Math.exp(-(((x + L * 0.12) / d) ** 2)));
        for (const s of [-1, 1])
          r += poly(
            lin(-L / 2, L / 2, 120).map(x => [x, s * o.A * g(x)]),
            'stroke-width="1" stroke="#7a8794" ' + DA,
          );
      }
      if (o.kind == 'amortie' || ev)
        r +=
          Ln(-L / 2 + d, -o.A * Math.exp(-1), -L / 2 + d, 0, 'stroke-width="1" ' + DA) + lab('\\delta', -L / 2 + d, 14, '', 16);
      if (o.kind == 'progressive') {
        const a = -Math.floor(L / 2 / o.lam) * o.lam;
        r +=
          arr(a + o.lam / 2, o.A + 8, a, o.A + 8, 'stroke-width="1"', 7) +
          arr(a + o.lam / 2, o.A + 8, a + o.lam, o.A + 8, 'stroke-width="1"', 7) +
          lab('\\lambda', a + o.lam / 2, o.A + 21);
      }
      if (!ev) r += VV(L / 2 - 66, -o.A - 12, 50, 0, o.kind == 'paquet d’ondes' ? '\\vec{v}_g' : '\\vec{c}', VT);
      INFO.set(o.id, [
        {
          progressive: 's(x,t) = A cos(ωt − kx), célérité c = ω/k',
          amortie: 'Amplitude divisée par e tous les δ : cas de l’effet de peau',
          évanescente: 'Aucune propagation : amplitude en exp(−x/δ)',
          'paquet d’ondes': 'L’enveloppe avance à v_g = dω/dk, la phase à v_φ = ω/k. Dessin : v_g < v_φ',
        }[o.kind],
      ]);
      return r;
    },
  },
);
def(
  'em',
  'Onde plane électromagnétique',
  { pol: 'rectiligne', lam: 130, L: 330, A: 58, ph: 0 },
  {
    norot: 1,
    syn: 'champ electrique magnetique polarisation circulaire triedre k propagation',
    f: [
      'pol:Polarisation:rectiligne|circulaire',
      'lam:Longueur d’onde (dessin):n',
      'A:Amplitude:n',
      'ph:Phase (°):n',
      'L:Longueur:n',
    ],
    box: o => [-o.L / 2 - 10, -o.A - 10, o.L + 60, 2 * o.A + 20],
    draw(o) {
      const L = o.L,
        k = (2 * Math.PI) / Math.max(10, o.lam),
        f = rad(o.ph),
        q = (x, u, w) => [x - 0.5 * w, -u + 0.42 * w],
        E = x =>
          o.pol == 'rectiligne'
            ? [Math.cos(k * (x + L / 2) - f), 0]
            : [Math.cos(k * (x + L / 2) - f), Math.sin(k * (x + L / 2) - f)],
        B = x => {
          const e = E(x);
          return [-e[1], e[0]];
        },
        cv2 = (F, c) =>
          poly(
            lin(-L / 2, L / 2, 200).map(x => {
              const e = F(x);
              return q(x, e[0] * o.A, e[1] * o.A);
            }),
            `stroke="${c}"`,
          ),
        ve = (F, c, w) =>
          lin(-L / 2, L / 2, Math.round(L / 16))
            .map(x => {
              const e = F(x),
                p = q(x, e[0] * o.A, e[1] * o.A);
              return Math.hypot(p[0] - x, p[1]) > 4
                ? arr(x, 0, ...p, `stroke="${c}" stroke-width="${w}"`, 6).replaceAll(`fill="${esc(K)}"`, `fill="${c}"`)
                : '';
            })
            .join('');
      let r =
        arr(-L / 2 - 10, 0, L / 2 + 34, 0, 'stroke-width="1.4"', 10) +
        ve(B, BL, 0.9) +
        cv2(B, BL) +
        ve(E, RG, 0.9) +
        cv2(E, RG) +
        lab('\\vec{k}', L / 2 + 46, -2);
      const a = E(-L / 2),
        b = B(-L / 2),
        K1 = K;
      K = RG;
      r += lab('\\vec{E}', ...q(-L / 2 - 6, a[0] * (o.A + 16), a[1] * (o.A + 16)));
      K = BL;
      r += lab('\\vec{B}', ...q(-L / 2 - 6, b[0] * (o.A + 16), b[1] * (o.A + 16)));
      K = K1;
      INFO.set(o.id, [
        'Dans le vide : (k, E, B) est un trièdre direct, E et B sont en phase et E = cB.',
        'E et B ne sont pas à la même échelle.',
      ]);
      return r;
    },
  },
);
def(
  'inter2',
  'Réflexion et transmission à une interface',
  { z1: 1, z2: 3, A: 34, w2: 360, lam: 52 },
  {
    norot: 1,
    syn: 'impedance acoustique coefficient interface dioptre onde',
    f: [
      'z1:Impédance du milieu 1:n',
      'z2:Impédance du milieu 2:n',
      'A:Amplitude incidente (dessin):n',
      'lam:Longueur d’onde, milieu 1:n',
      'w2:Largeur:n',
    ],
    box: o => [-o.w2 / 2, -90, o.w2, 180],
    draw(o) {
      const w = o.w2 / 2,
        a = Math.max(1e-6, o.z1),
        b = Math.max(1e-6, o.z2),
        rr = (b - a) / (a + b),
        R = rr * rr,
        Tt = (4 * a * b) / (a + b) ** 2,
        ta = Math.sqrt(Tt),
        W = (x0, x1, y, A, l, c) =>
          poly(
            lin(x0, x1, 140).map(x => [x, y - A * Math.sin((2 * Math.PI * x) / l)]),
            `stroke="${c}"`,
          );
      let r =
        Re(0, -90, w, 180, 'fill="#eef3fb" stroke="none"') +
        Ln(0, -90, 0, 90, 'stroke-width="2.4"') +
        W(-w + 8, -6, -42, o.A, o.lam, BL) +
        VV(-w + 8, -84, 46, 0, '', BL) +
        TX('incidente', -w + 64, -84, BL) +
        (R > 1e-4
          ? W(-w + 8, -6, 48, o.A * Math.abs(rr), o.lam, RG) + VV(-w + 54, 84, -46, 0, '', RG) + TX('réfléchie', -w + 64, 84, RG)
          : '') +
        W(8, w - 6, -42, o.A * ta, o.lam * 1.3, VT) +
        VV(10, -84, 46, 0, '', VT) +
        TX('transmise', 66, -84, VT) +
        lab('Z_1', -22, 8) +
        lab('Z_2', 22, 8);
      INFO.set(o.id, [
        `En puissance : R = ${nb(R)}, T = ${nb(Tt)}, R + T = 1`,
        `Coefficient en surpression : r = (Z₂ − Z₁)/(Z₂ + Z₁) = ${nb(rr)}`,
        ...(Math.abs(rr) < 1e-6 ? ['Impédances égales : aucune réflexion.'] : []),
        'Amplitudes dessinées proportionnelles à la racine des puissances.',
      ]);
      return r;
    },
  },
);
def(
  'coax',
  'Câble coaxial et écho',
  { q: 0, w2: 330 },
  {
    norot: 1,
    syn: 'ligne impulsion reflexion impedance caracteristique charge',
    f: ['q:Charge R/Zc (vide : circuit ouvert)', 'w2:Longueur:n'],
    box: o => [-o.w2 / 2 - 12, -92, o.w2 + 70, 130],
    draw(o) {
      const w = o.w2 / 2,
        q = num(o.q),
        ou = !isFinite(q),
        rr = ou ? 1 : (q - 1) / (q + 1),
        G = (x0, A, c) =>
          poly(
            lin(-34, 34, 40).map(u => [x0 + u, -34 - A * Math.exp((-u * u) / 150)]),
            `stroke="${c}" stroke-width="2.2"`,
          );
      let r =
        Re(-w, -14, 2 * w, 28, 'fill="#dfe4e8"') +
        `<ellipse cx="${-w}" cy="0" rx="6" ry="14" fill="#f4f5f6"/>` +
        Ci(-w, 0, 3, 'fill="#c98a00" stroke="none"') +
        Ln(-w - 14, 0, -w, 0, 'stroke="#c98a00" stroke-width="3"') +
        Ln(w, 0, w + 34, 0) +
        Ln(w, 14, w + 34, 14) +
        (ou
          ? Ci(w + 34, 0, 3, WH) + Ci(w + 34, 14, 3, WH)
          : q == 0
            ? Ln(w + 34, 0, w + 34, 14)
            : Ln(w + 34, 0, w + 34, -2) +
              D(`M${w + 34} -2V-8H${w + 58}V-2M${w + 34} 14V22H${w + 58}V16`) +
              Re(w + 52, -2, 12, 18, WH) +
              lab('R', w + 78, 7)) +
        Ln(-w, -34, w, -34, 'stroke-width="1"') +
        G(-w * 0.45, 42, BL) +
        VV(-w * 0.45 + 24, -62, 42, 0, '', BL) +
        (Math.abs(rr) > 1e-6 ? G(w * 0.45, 42 * rr, RG) + VV(w * 0.45 - 24, -34 - 28 * Math.sign(rr), -42, 0, '', RG) : '') +
        lab('\\text{impulsion}', -w * 0.45, -88, '', 14) +
        (Math.abs(rr) > 1e-6 ? lab('\\text{écho}', w * 0.45, rr > 0 ? -88 : -48, '', 14) : '');
      INFO.set(o.id, [
        `Réflexion en tension : r = (R − Zc)/(R + Zc) = ${nb(rr)}`,
        ou
          ? 'Circuit ouvert : écho de même signe.'
          : q == 0
            ? 'Court-circuit : écho de signe opposé.'
            : Math.abs(rr) < 1e-6
              ? 'Charge adaptée : pas d’écho.'
              : rr > 0
                ? 'Écho de même signe.'
                : 'Écho de signe opposé.',
      ]);
      return r;
    },
  },
);
