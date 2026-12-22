C('Optique');
def(
  'lentille',
  'Lentille mince',
  { f: 80, h: 160, O: 'O', F: "F'", Fo: 'F' },
  {
    syn: 'convergente divergente optique',
    box: o => [-12, -o.h / 2 - 4, 24, o.h + 8],
    f: ['f:Focale (négative : divergente):n', 'h:Hauteur:n', 'O:Centre', 'Fo:Foyer objet', 'F:Foyer image'],
    an: o => [
      [0, 0],
      [o.f, 0],
      [-o.f, 0],
    ],
    draw(o) {
      const h = o.h / 2,
        s = o.f > 0 ? 1 : -1;
      let r = Ln(0, -h, 0, h);
      for (const e of [-1, 1]) r += D(`M-7 ${N(e * (h - s * 8))}L0 ${N(e * h)}L7 ${N(e * (h - s * 8))}`);
      for (const [t, x] of [
        [o.F, o.f],
        [o.Fo, -o.f],
      ])
        if (t) r += Ln(x, -4, x, 4) + lab(t, x, 17);
      return r + (o.O ? lab(o.O, 11, 15) : '');
    },
    h: o => [
      [
        o.f,
        0,
        (o, x) => {
          x = snap(x);
          if (x) o.f = x;
        },
      ],
      [0, -o.h / 2, (o, x, y) => (o.h = Math.max(20, 2 * snap(Math.abs(y))))],
    ],
  },
);
def(
  'objet',
  'Objet AB et image',
  { h: 40, A: 'A', B: 'B', rays: true, img: true, mono: false, ext: 180 },
  {
    norot: 1,
    syn: 'image construction rayons',
    box: o => [-9, Math.min(0, -o.h) - 4, 18, Math.abs(o.h) + 8],
    f: [
      'h:Taille:n',
      'A:Pied',
      'B:Sommet',
      'rays:Tracer les rayons:b',
      'img:Dessiner l’image:b',
      'mono:Rayons d’une couleur:b',
      'ext:Portée après la lentille:n',
    ],
    an: o => [
      [0, 0],
      [0, -o.h],
    ],
    h: o => [
      [
        0,
        -o.h,
        (o, x, y) => {
          y = snap(-y);
          if (y) o.h = y;
        },
      ],
    ],
    draw(o) {
      return arr(0, 0, 0, -o.h) + lab(o.A, -3, 15) + lab(o.B, -3, -o.h - Math.sign(o.h) * 14) + construct(o);
    },
  },
);
S(
  'rayon',
  'Rayon lumineux',
  { ext: 400, norm: false, c: '#c62828' },
  {
    pen: 1,
    syn: 'laser faisceau refraction reflexion',
    f: ['ext:Longueur totale:n', 'norm:Montrer les normales:b'],
    glob: 1,
    draw: trace,
  },
);
S(
  'axe',
  'Axe optique',
  { x2: 400, w: 1.2, lab: '' },
  {
    pen: 1,
    f: ['lab:Nom'],
    draw: o => {
      const l = len(o);
      return arr(0, 0, l, 0, 'stroke-dasharray="14 4 3 4"') + off(o.lab, l - 8, 0, 8);
    },
  },
);
S('miroir', 'Miroir plan', { x2: 0, y2: 100 }, { pen: 1, draw: o => Ln(0, 0, len(o), 0) + hatch(len(o), -1) });
def(
  'mirsph',
  'Miroir sphérique',
  { f: 80, h: 160, S: 'S', F: 'F', Ce: 'C' },
  {
    syn: 'concave convexe',
    box: o => [-12, -o.h / 2 - 4, 24, o.h + 8],
    f: ['f:Distance focale (négative : convexe):n', 'h:Hauteur:n', 'S:Sommet', 'F:Foyer', 'Ce:Centre'],
    an: o => [
      [0, 0],
      [-o.f, 0],
      [-2 * o.f, 0],
    ],
    h: o => [
      [
        -o.f,
        0,
        (o, x) => {
          x = snap(x);
          if (x) o.f = -x;
        },
      ],
      [0, -o.h / 2, (o, x, y) => (o.h = Math.max(20, 2 * snap(Math.abs(y))))],
    ],
    draw(o) {
      const h = o.h / 2,
        s = o.f > 0 ? -1 : 1;
      let d = '';
      for (let y = -h + 6; y <= h; y += 9) d += `M0 ${N(y)}l8 -7`;
      let r = D(`M${s * 9} ${-h}L0 ${-h + 7}V${h - 7}L${s * 9} ${h}`) + D(d, 'stroke-width="1"');
      for (const [t, x] of [
        [o.F, -o.f],
        [o.Ce, -2 * o.f],
      ])
        if (t) r += Ln(x, -4, x, 4) + lab(t, x, 17);
      return r + lab(o.S, 15, 15);
    },
  },
);
def(
  'objinf',
  'Objet à l’infini',
  { al: -8, B: 'B_\\infty', img: true, ext: 180, c: '#c62828' },
  {
    norot: 1,
    syn: 'faisceau parallele incline angle',
    f: ['al:Angle (°):n', 'B:Nom', 'img:Dessiner l’image:b', 'ext:Portée après la lentille:n'],
    box: () => [-10, -10, 20, 20],
    draw: o => D('M-7 0H7M0 -7V7', 'stroke-width="1"') + construct(o),
  },
);
S(
  'dioptre',
  'Dioptre plan',
  { x2: 200, n1: 1, n2: 1.5, lab1: 'n_1', lab2: 'n_2' },
  {
    pen: 1,
    syn: 'refraction snell descartes surface',
    f: ['n1:Indice côté 1:n', 'n2:Indice côté 2:n', 'lab1:Nom côté 1', 'lab2:Nom côté 2'],
    draw: o => {
      const l = len(o);
      return Ln(0, 0, l, 0) + lab(o.lab1, l - 16, -16) + lab(o.lab2, l - 16, 16);
    },
  },
);
def(
  'prisme',
  'Prisme',
  { s: 120, A: 60, n: 1.5 },
  {
    syn: 'verre dispersion',
    f: ['s:Taille:n', 'A:Angle au sommet:n', 'n:Indice:n'],
    box: o => {
      const w = o.s * Math.tan(rad(o.A / 2));
      return [-w, -o.s / 2, 2 * w, o.s];
    },
    poly: o => {
      const w = o.s * Math.tan(rad(o.A / 2));
      return [
        [0, -o.s / 2],
        [w, o.s / 2],
        [-w, o.s / 2],
      ];
    },
    draw: polyDraw,
  },
);
def(
  'lame',
  'Lame de verre',
  { w2: 60, h: 140, n: 1.5 },
  {
    syn: 'faces paralleles fibre',
    f: ['w2:Largeur:n', 'h:Hauteur:n', 'n:Indice:n'],
    box: o => [-o.w2 / 2, -o.h / 2, o.w2, o.h],
    poly: o => [
      [-o.w2 / 2, -o.h / 2],
      [o.w2 / 2, -o.h / 2],
      [o.w2 / 2, o.h / 2],
      [-o.w2 / 2, o.h / 2],
    ],
    draw: polyDraw,
    h: o => [
      [
        o.w2 / 2,
        o.h / 2,
        (o, x, y) => {
          o.w2 = Math.max(10, 2 * snap(x));
          o.h = Math.max(10, 2 * snap(y));
        },
      ],
    ],
  },
);
S(
  'ecran',
  'Écran',
  { x2: 0, y2: 140, w: 4, lab: '' },
  { pen: 1, f: ['lab:Nom'], draw: o => Ln(0, 0, len(o), 0) + off(o.lab, 0, 0, 10) },
);
def(
  'oeil',
  'Œil',
  {},
  {
    norot: 0,
    box: () => [-22, -16, 40, 32],
    draw: () => D('M18 -13Q-8 -12 -20 0Q-8 12 18 13') + D('M4 -11Q-3 0 4 11') + Ci(3, 0, 3.5, fl()),
  },
);
function polyDraw(o) {
  return D(
    'M' +
      T[o.t]
        .poly(o)
        .map(p => p.map(N).join(' '))
        .join('L') +
      'Z',
    'fill="#dbe9f6" fill-opacity=".6"',
  );
}
