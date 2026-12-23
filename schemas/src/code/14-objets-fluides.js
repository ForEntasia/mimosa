C('Fluides');
const EAU = '#cfe2f7';
def(
  'bac',
  'Récipient et surface libre',
  { w2: 180, h: 120, niv: 65, fp: false, M: true },
  {
    syn: 'statique liquide pression hydrostatique cuve reservoir',
    f: ['niv:Remplissage (%):n', 'fp:Forces de pression:b', 'M:Point à la profondeur h:b', ...F2],
    box: box2,
    h: corner,
    draw(o) {
      const a = o.w2 / 2,
        b = o.h / 2,
        t = rad(o.r),
        C = [
          [-a, -b],
          [a, -b],
          [a, b],
          [-a, b],
        ],
        G = C.map(p => [p[0] * Math.cos(t) - p[1] * Math.sin(t), p[0] * Math.sin(t) + p[1] * Math.cos(t)]),
        clip = y => {
          const l = [];
          G.forEach((p, i) => {
            const q = G[(i + 1) % 4],
              A = p[1] >= y,
              B = q[1] >= y;
            if (A) l.push(p);
            if (A != B) {
              const u = (y - p[1]) / (q[1] - p[1]);
              l.push([p[0] + u * (q[0] - p[0]), y]);
            }
          });
          return l;
        },
        ar = l =>
          Math.abs(
            l.reduce((s, p, i) => {
              const q = l[(i + 1) % l.length];
              return s + p[0] * q[1] - q[0] * p[1];
            }, 0) / 2,
          ),
        top = Math.min(...G.map(p => p[1])),
        bot = Math.max(...G.map(p => p[1])),
        lim = Math.max(G[0][1], G[1][1]);
      let y = bis(y => ar(clip(y)) - (4 * a * b * Math.max(1, Math.min(100, o.niv))) / 100, top, bot, 40);
      const plein = y < lim - 1e-6;
      y = Math.max(y, lim);
      const q = clip(y),
        un = p => [p[0] * Math.cos(t) + p[1] * Math.sin(t), -p[0] * Math.sin(t) + p[1] * Math.cos(t)];
      let r =
        D(
          'M' +
            q
              .map(un)
              .map(p => p.map(N).join(' '))
              .join('L') +
            'Z',
          `fill="${EAU}" stroke="none"`,
        ) + D(`M${-a} ${-b}V${b}H${a}V${-b}`);
      const su = q.filter(p => Math.abs(p[1] - y) < 1e-6).sort((a, b) => a[0] - b[0]);
      if (su.length > 1) r += Ln(...un(su[0]), ...un(su.at(-1)), `stroke="${BL}" stroke-width="1.6"`);
      const H = bot - y;
      if (o.fp)
        for (const [p, e, n] of [
          [C[0], C[3], [-1, 0]],
          [C[3], C[2], [0, 1]],
          [C[1], C[2], [1, 0]],
        ]) {
          const m = 8;
          for (let i = 0; i < m; i++) {
            const u = (i + 0.5) / m,
              x = p[0] + u * (e[0] - p[0]),
              z = p[1] + u * (e[1] - p[1]),
              gy = x * Math.sin(t) + z * Math.cos(t),
              d = (gy - y) / H;
            if (d > 0.02)
              r += arr(x, z, x + n[0] * 46 * d, z + n[1] * 46 * d, `stroke="${BL}" stroke-width="1.4"`, 8).replaceAll(
                `fill="${esc(K)}"`,
                `fill="${BL}"`,
              );
          }
        }
      if (o.M && su.length > 1) {
        const m = [(su[0][0] + su.at(-1)[0]) / 2, y + H * 0.6],
          A = un([m[0], y]),
          B = un(m);
        r +=
          Ci(...B, 2.8, fl()) +
          lab('M', B[0] + 13, B[1] + 4) +
          arr((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, ...A, 'stroke-width="1"', 7) +
          arr((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, ...B, 'stroke-width="1"', 7) +
          lab('h', (A[0] + B[0]) / 2 - 10, (A[1] + B[1]) / 2);
      }
      INFO.set(o.id, [
        'P(M) = P₀ + ρgh. La surface libre reste horizontale même si le récipient penche.',
        ...(plein ? ['Le récipient déborde à cette inclinaison.'] : []),
      ]);
      return r;
    },
  },
);
def(
  'paroi',
  'Paroi verticale sous pression',
  { h: 150, w2: 170, lab: '\\vec{F}' },
  {
    norot: 1,
    syn: 'barrage resultante force hydrostatique',
    f: ['h:Hauteur d’eau:n', 'lab:Nom de la résultante', 'w2:Largeur dessinée:n'],
    box: o => [-o.w2, -o.h / 2 - 14, o.w2 + 80, o.h + 28],
    h: o => [[0, -o.h / 2, (o, x, y) => (o.h = Math.max(40, 2 * snap(-y)))]],
    draw(o) {
      const H = o.h,
        t = -H / 2,
        b = H / 2;
      let r =
        D(`M${-o.w2} ${N(t)}H0V${N(b)}H${-o.w2}Z`, `fill="${EAU}" stroke="none"`) +
        Ln(-o.w2, t, 0, t, `stroke="${BL}" stroke-width="1.6"`) +
        D(`M0 ${N(t - 14)}H18L44 ${N(b)}H0Z`, 'fill="#d9dde1"') +
        Ln(-o.w2, b, 70, b) +
        D(
          [...Array(Math.floor((o.w2 + 70) / 10))].map((_, i) => `M${-o.w2 + 8 + i * 10} ${N(b)}l-6 7`).join(''),
          'stroke-width="1"',
        );
      const n = 8;
      for (let i = 1; i <= n; i++) {
        const u = (i / n) * 0.98;
        r += arr(-64 * u, t + u * H, 0, t + u * H, `stroke="${BL}" stroke-width="1.3"`, 8).replaceAll(
          `fill="${esc(K)}"`,
          `fill="${BL}"`,
        );
      }
      r +=
        Ln(0, t, -64, b, `stroke="${BL}" stroke-width="1" ` + DA) +
        VV(0, t + (H * 2) / 3, 92, 0, o.lab, RG, 3) +
        Ln(-o.w2 + 18, t + (H * 2) / 3, 0, t + (H * 2) / 3, 'stroke-width="1" ' + DA) +
        arr(-o.w2 + 26, (t + (H * 2) / 3 + b) / 2, -o.w2 + 26, t + (H * 2) / 3, 'stroke-width="1"', 7) +
        arr(-o.w2 + 26, (t + (H * 2) / 3 + b) / 2, -o.w2 + 26, b, 'stroke-width="1"', 7) +
        lab('H/3', -o.w2 + 44, t + (H * 5) / 6, '', 15);
      INFO.set(o.id, ['Résultante des surpressions : F = ρgLH²/2, appliquée à H/3 du fond.']);
      return r;
    },
  },
);
def(
  'flott',
  'Corps flottant ou immergé',
  { w2: 70, h: 60, d: 0.6 },
  {
    norot: 1,
    syn: 'archimede poussee iceberg densite flottaison',
    f: ['d:Densité relative au liquide:n', 'w2:Largeur du corps:n', 'h:Hauteur du corps:n'],
    box: o => [-120, -90, 240, 200],
    an: () => [[0, 0]],
    draw(o) {
      const d = Math.max(0.02, o.d),
        im = Math.min(1, d),
        b = o.h,
        fl2 = d <= 1,
        y0 = fl2 ? -b * (1 - im) : 100 - b,
        P = 72,
        A = P * Math.min(1, 1 / d);
      let r =
        Re(-120, 0, 240, 100, `fill="${EAU}" stroke="none"`) +
        D('M-120 -40V100H120V-40') +
        Ln(-120, 0, 120, 0, `stroke="${BL}" stroke-width="1.6"`) +
        Re(-o.w2 / 2, y0, o.w2, b, 'fill="#efe0c6" fill-opacity=".85"');
      const G = y0 + b / 2,
        B = fl2 ? (b * im) / 2 : G;
      r +=
        Ci(0, G, 2.6, fl()) +
        lab('G', -12, G - 4, '', 15) +
        (Math.abs(B - G) > 3 ? Ci(0, B, 2.6, `fill="${BL}" stroke="none"`) + lab('B', -12, B + 6, '', 15) : '') +
        VV(0, G, 0, P, '\\vec{P}', RG) +
        VV(5, B, 0, -A, '\\vec{\\Pi}', BL);
      INFO.set(o.id, [
        fl2
          ? `Le corps flotte : ${nb(im * 100)} % de son volume est immergé, Π = −P.`
          : `Le corps coule : Π ne compense que ${nb(100 / d)} % du poids, le fond supporte le reste.`,
      ]);
      return r;
    },
  },
);
def(
  'tubeU',
  'Tube en U à deux liquides',
  { h2: 70, d: 0.8, w2: 110, h: 190 },
  {
    norot: 1,
    syn: 'manometre huile eau equilibre',
    f: ['h2:Hauteur du second liquide:n', 'd:Sa densité relative:n', 'w2:Écartement:n', 'h:Hauteur du tube:n'],
    box: o => [-o.w2 / 2 - 14, -o.h / 2, o.w2 + 28, o.h + 16],
    draw(o) {
      const a = o.w2 / 2,
        b = o.h / 2,
        t = 13,
        d = Math.max(0.05, Math.min(1, o.d)),
        H = Math.max(0, Math.min(o.h * 0.75, o.h2)),
        e = d * H,
        y0 = b * 0.35,
        yi = y0 + e / 2,
        yl = y0 - e / 2,
        q = y => Math.max(-b, Math.min(b, y)),
        R = a + t,
        ri = a - t;
      let r =
        D(
          `M${-R} ${N(q(yl))}V${b - R * 0.5}Q${-R} ${b + 14} 0 ${b + 14}Q${R} ${b + 14} ${R} ${b - R * 0.5}V${N(q(yi))}H${ri}V${N(b - R * 0.5)}Q${ri} ${b - 14} 0 ${b - 14}Q${-ri} ${b - 14} ${-ri} ${N(b - R * 0.5)}V${N(q(yl))}Z`,
          `fill="${EAU}" stroke="none"`,
        ) +
        (H ? Re(ri, q(yi - H), 2 * t, q(yi) - q(yi - H), 'fill="#f6e3a8" stroke-width="1"') : '') +
        D(
          `M${-R} ${-b}V${b - R * 0.5}Q${-R} ${b + 14} 0 ${b + 14}Q${R} ${b + 14} ${R} ${b - R * 0.5}V${-b}M${-ri} ${-b}V${b - R * 0.5}Q${-ri} ${b - 14} 0 ${b - 14}Q${ri} ${b - 14} ${ri} ${b - R * 0.5}V${-b}`,
        ) +
        Ln(-R, yl, -ri, yl, `stroke="${BL}"`);
      if (H)
        r +=
          Ln(-R - 8, yi, R + 30, yi, 'stroke-width="1" ' + DA) +
          lab('h_1', -R - 16, (yl + yi) / 2, '', 16) +
          lab('h_2', R + 16, yi - H / 2, '', 16);
      INFO.set(o.id, ['Même pression sur la ligne en tirets : ρ₁h₁ = ρ₂h₂.', `h₁/h₂ = ${nb(d)}`]);
      return r;
    },
  },
);
const cR = (o, x) => {
  const u = x / o.w2 + 0.5,
    a = o.d1 / 2,
    b = o.d2 / 2,
    s = t => {
      t = Math.max(0, Math.min(1, t));
      return t * t * (3 - 2 * t);
    };
  return o.kind == 'venturi' ? a + (b - a) * (s((u - 0.2) / 0.22) - s((u - 0.58) / 0.24)) : a + (b - a) * s((u - 0.3) / 0.4);
};
def(
  'conduite',
  'Conduite de section variable',
  { w2: 320, kind: 'rétrécissement', d1: 100, d2: 50, sy: true, li: true, ma: false, dt: false },
  {
    syn: 'venturi bernoulli debit tube de courant ecoulement volume de controle convergent',
    f: [
      'kind:Forme:rétrécissement|venturi',
      'd1:Diamètre d’entrée:n',
      'd2:Second diamètre:n',
      'li:Lignes de courant:b',
      'sy:Vitesses et sections:b',
      'ma:Tubes manométriques:b',
      'dt:Système à t et t + dt:b',
      'w2:Longueur:n',
    ],
    box: o => {
      const m = Math.max(o.d1, o.d2) / 2;
      return [-o.w2 / 2, -m - (o.ma ? 80 : 0), o.w2, 2 * m + (o.ma ? 80 : 0)];
    },
    an: o => [
      [-o.w2 / 2, 0],
      [o.w2 / 2, 0],
    ],
    draw(o) {
      const w = o.w2,
        X = lin(-w / 2, w / 2, 60),
        x1 = -w * 0.4,
        x2 = o.kind == 'venturi' ? w * 0 : w * 0.4,
        q = (o.d1 / o.d2) ** 2,
        v1 = Math.min(34, 64 / q),
        v2 = v1 * q;
      let r = D(
        'M' +
          X.map(x => N(x) + ' ' + N(-cR(o, x))).join('L') +
          'L' +
          X.slice()
            .reverse()
            .map(x => N(x) + ' ' + N(cR(o, x)))
            .join('L') +
          'Z',
        `fill="${EAU}" fill-opacity=".6" stroke="none"`,
      );
      if (o.dt) {
        const S = (a, b, c) =>
          D(
            'M' +
              lin(a, b, 8)
                .map(x => N(x) + ' ' + N(-cR(o, x)))
                .join('L') +
              'L' +
              lin(b, a, 8)
                .map(x => N(x) + ' ' + N(cR(o, x)))
                .join('L') +
              'Z',
            `fill="${c}" fill-opacity=".75" stroke-width="1" ` + DA,
          );
        r +=
          S(x1, x1 + v1 * 0.8, '#f7cfc4') +
          S(x2, Math.min(w / 2, x2 + v2 * 0.8), '#c9e3c4') +
          lab('\\delta m_1', x1 + v1 * 0.4, cR(o, x1) + 15, '', 14) +
          lab('\\delta m_2', x2 + v2 * 0.4, cR(o, x2) + 15, '', 14);
      }
      if (o.li)
        for (const k of [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75]) {
          const l = X.map(x => [x, k * cR(o, x)]);
          r += poly(l, `stroke="${BL}" stroke-width="1"`);
          const i = 33,
            kk = K;
          K = BL;
          r += head(...l[i], Math.atan2(l[i][1] - l[i - 1][1], l[i][0] - l[i - 1][0]), 8);
          K = kk;
        }
      r +=
        poly(
          X.map(x => [x, -cR(o, x)]),
          'stroke-width="2.4"',
        ) +
        poly(
          X.map(x => [x, cR(o, x)]),
          'stroke-width="2.4"',
        );
      if (o.ma) {
        const H = 62,
          f = v => H - (v / v2) ** 2 * 44 * Math.min(1, q > 1 ? 1 : q);
        for (const [x, v] of [
          [x1 + 18, v1],
          [x2 + (o.kind == 'venturi' ? 0 : -14), v2],
        ]) {
          const y = -cR(o, x),
            h = q >= 1 ? f(v) : H - (v / v1) ** 2 * 44;
          r +=
            Re(x - 5, y - h, 10, h + 2, `fill="${EAU}" stroke="none"`) +
            D(`M${N(x - 5)} ${N(y)}V${N(y - 76)}M${N(x + 5)} ${N(y)}V${N(y - 76)}`, 'stroke-width="1.4"') +
            Ln(x - 5, y - h, x + 5, y - h, `stroke="${BL}"`);
        }
      }
      if (o.sy)
        r +=
          VV(x1, 0, v1, 0, '\\vec{v}_1', VT) +
          VV(x2, 0, v2, 0, '\\vec{v}_2', VT) +
          (o.dt
            ? ''
            : Ln(x1, -cR(o, x1), x1, cR(o, x1), 'stroke-width="1" ' + DA) +
              Ln(x2, -cR(o, x2), x2, cR(o, x2), 'stroke-width="1" ' + DA) +
              lab('S_1', x1, cR(o, x1) + 15, '', 16) +
              lab('S_2', x2, cR(o, x2) + 15, '', 16));
      INFO.set(o.id, [
        `Fluide incompressible, section circulaire : v₂/v₁ = S₁/S₂ = ${nb(q)}`,
        `Fluide parfait, écoulement stationnaire : ${q > 1 ? 'P₂ < P₁' : q < 1 ? 'P₂ > P₁' : 'P₂ = P₁'}`,
      ]);
      return r;
    },
  },
);
const PRF = {
  'Poiseuille (tube)': [
    u => 1 - (2 * u - 1) ** 2,
    'Profil parabolique, vitesse nulle aux parois : v max = 2 fois la vitesse débitante.',
  ],
  'Poiseuille (plan)': [u => 1 - (2 * u - 1) ** 2, 'Profil parabolique : v max = 1,5 fois la vitesse débitante.'],
  'Couette (plaque mobile)': [u => u, 'Profil linéaire entre la plaque fixe et la plaque mobile.'],
  'Couche limite': [
    u => (u < 0.45 ? 1.5 * (u / 0.45) - 0.5 * (u / 0.45) ** 3 : 1),
    'Vitesse nulle à la paroi, uniforme hors de la couche limite.',
  ],
  'Fluide parfait': [() => 1, 'Profil uniforme : le fluide glisse sur les parois.'],
};
def(
  'profil',
  'Profil de vitesse',
  { w2: 240, h: 120, kind: 'Poiseuille (tube)', vm: 110 },
  {
    syn: 'viscosite cisaillement poiseuille couette couche limite ecoulement laminaire',
    f: ['kind:Écoulement:' + Object.keys(PRF).join('|'), 'vm:Longueur du plus grand vecteur:n', ...F2],
    box: box2,
    h: corner,
    draw(o) {
      const a = o.w2 / 2,
        b = o.h / 2,
        [f, t] = PRF[o.kind] || PRF['Poiseuille (tube)'],
        x0 = -a + 34,
        cl = o.kind == 'Couche limite',
        co = o.kind.startsWith('Couette');
      let r = Re(-a, -b, 2 * a, 2 * b, `fill="${EAU}" fill-opacity=".55" stroke="none"`);
      const n = 11;
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          v = f(u) * o.vm,
          y = b - u * o.h;
        if (v > 3)
          r += arr(x0, y, x0 + v, y, `stroke="${VT}" stroke-width="1.6"`, 8).replaceAll(`fill="${esc(K)}"`, `fill="${VT}"`);
      }
      r +=
        poly(
          lin(0, 1, 50).map(u => [x0 + f(u) * o.vm, b - u * o.h]),
          `stroke="${VT}"`,
        ) +
        Ln(x0, -b, x0, b, 'stroke-width="1" ' + DA) +
        Ln(-a, b, a, b, 'stroke-width="2.4"') +
        `<g transform="translate(${-a} ${b})">${hatch(2 * a, 1)}</g>`;
      if (!cl)
        r +=
          Ln(-a, -b, a, -b, 'stroke-width="2.4"') +
          (co ? VV(-16, -b - 12, 54, 0, '\\vec{v}_0', RG) : `<g transform="translate(${-a} ${-b})">${hatch(2 * a, -1)}</g>`);
      else r += Ln(-a, b - 0.45 * o.h, a, b - 0.45 * o.h, 'stroke-width="1" ' + DA) + lab('\\delta', a - 12, b - 0.22 * o.h);
      r += lab('\\vec{v}(y)', Math.min(a - 22, x0 + o.vm + 26), cl ? -b + 16 : 0);
      INFO.set(o.id, [t]);
      return r;
    },
  },
);
def(
  'obst',
  'Écoulement autour d’un cylindre',
  { w2: 360, h: 220, a: 42, ci: 0, nl: 13 },
  {
    norot: 1,
    syn: 'lignes de courant obstacle sphere portance magnus circulation parfait',
    f: ['a:Rayon du cylindre:n', 'ci:Circulation (−2 à 2):n', 'nl:Nombre de lignes:n', ...F2],
    box: box2,
    h: corner,
    draw(o) {
      const a = Math.max(8, o.a),
        k = JSON.stringify([o.w2, o.h, a, o.ci, o.nl]);
      let L = FC.get(k);
      if (!L) {
        const nx = 90,
          ny = 60,
          dx = o.w2 / nx,
          dy = o.h / ny,
          g = Math.max(-2, Math.min(2, o.ci)),
          psi = (x, y) => {
            const r2 = x * x + y * y,
              r = Math.sqrt(r2) || 1e-6;
            return -y * (1 - (a * a) / Math.max(r2, a * a * 0.2)) + (r > 1e-3 ? g * a * Math.log(r / a) : 0);
          },
          G = lin(0, ny, ny).map(j => lin(0, nx, nx).map(i => psi(-o.w2 / 2 + i * dx, -o.h / 2 + j * dy)));
        L = [];
        const n = Math.max(3, Math.min(40, Math.round(o.nl))),
          m = o.h / 2;
        for (let i = 0; i < n; i++) {
          const y = -m + ((i + 0.5) * 2 * m) / n;
          L.push(...iso(G, psi(-o.w2 / 2, y) + 1e-4, -o.w2 / 2, -o.h / 2, dx, dy));
        }
        L = L.map(l => l.filter(p => Math.hypot(...p) > a * 1.005))
          .filter(
            l =>
              l.length > 12 &&
              Math.max(...l.map(p => p[0])) - Math.min(...l.map(p => p[0])) >
                o.w2 * (Math.min(...l.map(p => Math.hypot(...p))) < a * 1.2 ? 0.3 : 0.95),
          )
          .map(l => (l[0][0] > l.at(-1)[0] ? l.reverse() : l));
        FC.set(k, L);
      }
      let r = '';
      for (const l of L) {
        r += poly(l, `stroke="${BL}" stroke-width="1.4"`);
        for (const u of [0.12, 0.86]) {
          const i = Math.floor(l.length * u),
            q = l[i + 1] || l[i],
            kk = K;
          K = BL;
          r += head(...q, Math.atan2(q[1] - l[i][1], q[0] - l[i][0]), 9);
          K = kk;
        }
      }
      r +=
        Ci(0, 0, a, 'fill="#e9edf0"') +
        (o.ci ? VV(0, 0, 0, o.ci > 0 ? -70 : 70, '\\vec{F}', RG, 3) : '') +
        VV(-o.w2 / 2 - 62, 0, 48, 0, '\\vec{v}_\\infty', VT);
      INFO.set(o.id, [
        'Fluide parfait, écoulement plan irrotationnel autour d’un cylindre.',
        o.ci
          ? 'La circulation resserre les lignes d’un côté : la force va vers ce côté.'
          : 'Lignes symétriques : ni traînée ni portance dans ce modèle.',
      ]);
      return r;
    },
  },
);
def(
  'torri',
  'Vidange d’un réservoir',
  { w2: 120, h: 190, H: 130, z: 40 },
  {
    norot: 1,
    syn: 'torricelli jet formule trou portee',
    f: ['H:Hauteur d’eau:n', 'z:Hauteur du trou:n', 'w2:Largeur:n', 'h:Hauteur du réservoir:n'],
    box: o => [-o.w2, -o.h / 2, o.w2 + 2 * Math.sqrt(Math.max(0, (o.H - o.z) * o.z)) + 20, o.h],
    draw(o) {
      const b = o.h / 2,
        H = Math.max(5, Math.min(o.h, o.H)),
        z = Math.max(4, Math.min(H - 2, o.z)),
        h = H - z,
        W = o.w2,
        zy = b - z,
        X = 2 * Math.sqrt(h * z);
      let r =
        Re(-W, b - H, W, H, `fill="${EAU}" stroke="none"`) +
        D(`M${-W} ${-b}V${b}H0V${N(zy + 4)}M0 ${N(zy - 4)}V${-b}`) +
        Ln(-W, b - H, 0, b - H, `stroke="${BL}"`) +
        Ln(-W - 20, b, X + 50, b, 'stroke-width="1.4"') +
        poly(
          lin(0, 1, 30).map(u => [2 * Math.sqrt(h * z) * u, zy + z * u * u]),
          `stroke="${BL}" stroke-width="4" stroke-opacity=".6"`,
        ) +
        VV(0, zy, Math.min(70, 12 + Math.sqrt(h) * 5), 0, '\\vec{v}', VT) +
        arr(-W + 18, (b - H + zy) / 2, -W + 18, b - H, 'stroke-width="1"', 7) +
        arr(-W + 18, (b - H + zy) / 2, -W + 18, zy, 'stroke-width="1"', 7) +
        Ln(-W + 8, zy, 0, zy, 'stroke-width="1" ' + DA) +
        lab('h', -W + 32, (b - H + zy) / 2);
      INFO.set(o.id, [
        'Formule de Torricelli : v = √(2gh).',
        `Portée du jet : 2√(hz) = ${nb(X)}${Math.abs(z - H / 2) < H * 0.03 ? ', maximale pour un trou à mi-hauteur' : ''}`,
      ]);
      return r;
    },
  },
);
