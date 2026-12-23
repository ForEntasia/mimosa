C('Champs, images');
const IMG = new Map();
let EXP = false;
def(
  'image',
  'Image',
  { im: '', w2: 160, h: 120, op: 100, titre: '', auteur: '', lic: '', licurl: '', page: '' },
  {
    hid: 1,
    f: ['op:Opacité (%):n', 'w2:Largeur:n', 'h:Hauteur:n', 'titre:Titre', 'auteur:Auteur', 'lic:Licence'],
    box: o => [-o.w2 / 2, -o.h / 2, o.w2, o.h],
    an: sides,
    h: o => [
      [
        o.w2 / 2,
        o.h / 2,
        (o, x, y) => {
          const q = o.h / o.w2;
          o.w2 = Math.max(10, 2 * snap(x));
          o.h = o.w2 * q;
        },
      ],
    ],
    draw(o) {
      const i = IMG.get(o.im);
      return i
        ? `<image data-im="${esc(o.im)}" x="${N(-o.w2 / 2)}" y="${N(-o.h / 2)}" width="${N(o.w2)}" height="${N(o.h)}" preserveAspectRatio="none" opacity="${N(Math.max(0, Math.min(100, o.op)) / 100)}" href="${EXP ? i.data : i.url}"/>`
        : Re(-o.w2 / 2, -o.h / 2, o.w2, o.h, DA) + lab('\\text{Image absente}', 0, 0, '', 14);
    },
  },
);
C('Dessin libre');
S(
  'trait',
  'Trait ou flèche',
  { x2: 100, st: 'plein', fl: 'aucune' },
  {
    pen: 1,
    syn: 'ligne segment fleche pointilles',
    f: ['st:Style:plein|tirets|points|mixte', 'fl:Flèche:aucune|fin|deux bouts'],
    draw(o) {
      const l = len(o),
        s = { tirets: DA, points: 'stroke-dasharray="1 5"', mixte: 'stroke-dasharray="14 4 3 4"' }[o.st] || '';
      return o.fl == 'aucune'
        ? Ln(0, 0, l, 0, s)
        : o.fl == 'fin'
          ? arr(0, 0, l, 0, s)
          : arr(l / 2, 0, l, 0, s) + arr(l / 2, 0, 0, 0, s);
    },
  },
);
def(
  'texte',
  'Texte',
  { txt: 'Texte', z: 18 },
  {
    norot: 0,
    f: ['txt:Texte, formules entre $:t', 'z:Taille:n'],
    box: o => {
      const l = String(o.txt).split('\n'),
        w = Math.max(10, ...l.map(t => mixed(t, o.z).w));
      return [-3, -o.z * 0.7, w + 6, l.length * o.z * 1.35];
    },
    draw: o =>
      String(o.txt)
        .split('\n')
        .map((t, i) => put(mixed(t, o.z), 0, i * o.z * 1.35, 'l', t, o.z))
        .join(''),
  },
);
const sP = o => {
    const p = pp(o);
    return p.length ? p : [[0, 0]];
  },
  CR = o => {
    const p = sP(o),
      n = p.length,
      c = o.ferme && n > 2,
      g = i => (c ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]),
      l = [];
    for (let i = 0; i < (c ? n : n - 1); i++) {
      const [a, b, e, f] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
      l.push(
        o.forme == 'droite'
          ? [b, b, e, e]
          : [b, [b[0] + (e[0] - a[0]) / 6, b[1] + (e[1] - a[1]) / 6], [e[0] - (f[0] - b[0]) / 6, e[1] - (f[1] - b[1]) / 6], e],
      );
    }
    return l;
  };
const bez = (q, t) =>
  [0, 1].map(k => (1 - t) ** 3 * q[0][k] + 3 * (1 - t) ** 2 * t * q[1][k] + 3 * (1 - t) * t * t * q[2][k] + t ** 3 * q[3][k]);
function hachure(P, st = 9) {
  const c = Math.SQRT1_2,
    Q = P.map(p => [(p[0] + p[1]) * c, (p[1] - p[0]) * c]),
    y = Q.map(q => q[1]),
    a = Math.min(...y),
    b = Math.max(...y);
  st = Math.max(st, (b - a) / 200);
  let d = '';
  for (let v = Math.ceil(a / st) * st + 0.013; v < b; v += st) {
    const X = [];
    Q.forEach((q, i) => {
      const e = Q[(i + 1) % Q.length];
      if (q[1] < v != e[1] < v) X.push(q[0] + ((v - q[1]) / (e[1] - q[1])) * (e[0] - q[0]));
    });
    X.sort((m, n) => m - n);
    for (let i = 0; i + 1 < X.length; i += 2) {
      const f = x => N((x - v) * c) + ' ' + N((x + v) * c);
      d += `M${f(X[i])}L${f(X[i + 1])}`;
    }
  }
  return d ? D(d, 'stroke-width="1"') : '';
}
def(
  'lisse',
  'Courbe ou zone à points',
  {
    pts: '-80,20 -30,-30 30,30 80,-20',
    np: 4,
    forme: 'arrondie',
    ferme: false,
    rem: 'aucun',
    fond: '#dbe9f6',
    fl: false,
    lab: '',
  },
  {
    syn: 'polygone ligne lisse surface hachures zone coloree trajectoire',
    f: [
      'forme:Forme:arrondie|droite',
      'np:Nombre de points:n',
      'ferme:Fermée:b',
      'rem:Remplissage:aucun|couleur|hachures',
      'fond:Fond:c',
      'fl:Flèche au bout:b',
      'lab:Nom',
    ],
    box(o) {
      const p = CR(o).flatMap(q => [0, 0.25, 0.5, 0.75, 1].map(t => bez(q, t)));
      if (!p.length) return [-5, -5, 10, 10];
      const X = p.map(q => q[0]),
        Y = p.map(q => q[1]),
        x = Math.min(...X),
        y = Math.min(...Y);
      return [x - 3, y - 3, Math.max(...X) - x + 6, Math.max(...Y) - y + 6];
    },
    an: sP,
    h: o =>
      sP(o)
        .slice(0, 40)
        .map((p, i) => [
          p[0],
          p[1],
          (o, x, y) => {
            const q = sP(o),
              g = g2(o, x, y),
              l = l2(o, snap(g[0]), snap(g[1]));
            q[i] = l;
            o.pts = q.map(e => e.map(N).join(',')).join(' ');
          },
        ]),
    draw(o) {
      const l = CR(o);
      if (!l.length) return '';
      let d =
        'M' +
        l[0][0].map(N).join(' ') +
        l
          .map(q =>
            o.forme == 'droite'
              ? 'L' + q[3].map(N).join(' ')
              : 'C' +
                q
                  .slice(1)
                  .map(p => p.map(N).join(' '))
                  .join(' '),
          )
          .join('');
      if (o.ferme) d += 'Z';
      const b = this.box(o),
        e = l.at(-1),
        a = e[2] == e[3] ? e[0] : e[2];
      return (
        (o.rem == 'couleur'
          ? D(d, `fill="${esc(o.fond)}" fill-opacity=".7" stroke="none"`)
          : o.rem == 'hachures'
            ? hachure(
                l.flatMap(q =>
                  o.forme == 'droite'
                    ? [q[0], q[3]]
                    : [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875].map(t => bez(q, t)).concat([q[3]]),
                ),
              )
            : '') +
        D(d, 'stroke-linejoin="round"') +
        (o.fl && !o.ferme ? head(...e[3], Math.atan2(e[3][1] - a[1], e[3][0] - a[0]), 12) : '') +
        (o.lab ? lab(o.lab, b[0] + b[2] / 2, o.ferme ? b[1] + b[3] / 2 : b[1] - 12) : '')
      );
    },
  },
);
S(
  'accolade',
  'Accolade',
  { x2: 120, lab: 'L', side: false },
  {
    pen: 1,
    syn: 'longueur ensemble',
    f: ['lab:Texte', 'side:De l’autre côté:b'],
    draw(o) {
      const l = len(o),
        m = l / 2,
        s = o.side ? 1 : -1,
        q = Math.min(8, l / 5);
      return (
        D(
          `M0 0Q0 ${s * q} ${N(q)} ${s * q}L${N(m - q)} ${s * q}Q${N(m)} ${s * q} ${N(m)} ${s * 2 * q}Q${N(m)} ${s * q} ${N(m + q)} ${s * q}L${N(l - q)} ${s * q}Q${N(l)} ${s * q} ${N(l)} 0`,
        ) + off(o.lab, m, s * 2 * q, 5, s)
      );
    },
  },
);
def(
  'tourne',
  'Flèche tournante',
  { rr: 45, ap: 100, a1: 30, a2: 300, lab: '\\Gamma' },
  {
    syn: 'rotation couple moment sens courbe',
    f: ['lab:Nom', 'rr:Rayon:n', 'ap:Aplatissement (%):n', 'a1:Début (°):n', 'a2:Fin (°):n'],
    box: o => [-o.rr, (-o.rr * o.ap) / 100, 2 * o.rr, (2 * o.rr * o.ap) / 100],
    an: () => [[0, 0]],
    draw(o) {
      const k = Math.max(5, Math.min(100, o.ap)) / 100,
        p = a => [o.rr * Math.cos(rad(a)), -k * o.rr * Math.sin(rad(a))],
        d = Math.max(-359, Math.min(359, o.a2 - o.a1)),
        n = Math.max(8, Math.ceil(Math.abs(d) / 6)),
        l = [];
      for (let i = 0; i <= n; i++) l.push(p(o.a1 + (d * i) / n));
      const e = l.at(-1),
        b = l.at(-2),
        m = p(o.a1 + d * 0.3),
        L = Math.hypot(...m) || 1;
      return (
        D('M' + l.map(q => q.map(N).join(' ')).join('L'), 'stroke-linejoin="round"') +
        head(...e, Math.atan2(e[1] - b[1], e[0] - b[0]), 12) +
        lab(o.lab, m[0] * (1 + 15 / L), m[1] * (1 + 15 / L))
      );
    },
  },
);
S(
  'zoom',
  'Loupe de détail',
  { x2: 160, y2: -80, d: 50, k: 3 },
  {
    pen: 1,
    glob: 1,
    syn: 'agrandir zone detail',
    f: ['d:Diamètre de la zone:n', 'k:Agrandissement:n'],
    draw(o) {
      const a = Math.max(10, o.d) / 2,
        k = Math.max(1.2, Math.min(12, o.k)),
        b = a * k,
        L = len(o) || 1,
        u = [(o.x2 - o.x) / L, (o.y2 - o.y) / L],
        n = [-u[1], u[0]],
        id = 'zc' + UID + o.id,
        ink = K,
        sl = LI,
        so = LO;
      const s =
        vis()
          .filter(q => q.t != 'zoom' && q.t != 'vars')
          .map(svgOf)
          .join('') + nodes();
      K = ink;
      LI = sl;
      LO = so;
      R = 0;
      return (
        (L > a + b
          ? [-1, 1]
              .map(q =>
                Ln(o.x + q * n[0] * a, o.y + q * n[1] * a, o.x2 + q * n[0] * b, o.y2 + q * n[1] * b, 'stroke-width="1" ' + DA),
              )
              .join('')
          : '') +
        Ci(o.x2, o.y2, b, WH) +
        `<clipPath id="${id}">${Ci(o.x2, o.y2, b)}</clipPath><g clip-path="url(#${id})" data-clip="${N(o.x2)},${N(o.y2)},${N(b)}"><g transform="translate(${N(o.x2)} ${N(o.y2)}) scale(${k}) translate(${N(-o.x)} ${N(-o.y)})">${s}</g></g>` +
        Ci(o.x2, o.y2, b) +
        Ci(o.x, o.y, a)
      );
    },
  },
);
def(
  'legende',
  'Légende automatique',
  { txt: '' },
  {
    norot: 1,
    syn: 'liste objets',
    f: ['txt:Une ligne par entrée (couleur | texte):t'],
    box: o => {
      const l = String(o.txt).split('\n'),
        w = Math.max(20, ...l.map(t => mixed(t.split('|').slice(1).join('|').trim(), 15).w));
      return [-8, -14, w + 54, l.length * 22 + 6];
    },
    draw(o) {
      const b = this.box(o);
      return (
        Re(...b, WH + ' stroke-width="1"') +
        String(o.txt)
          .split('\n')
          .map((t, i) => {
            const [c, ...q] = t.split('|'),
              z = q.join('|').trim(),
              C = /^#[0-9a-f]{6}$/i.test(c.trim()) ? c.trim() : K;
            return Ln(0, i * 22, 24, i * 22, `stroke="${C}" stroke-width="3"`) + put(mixed(z, 15), 34, i * 22, 'l', z, 15);
          })
          .join('')
      );
    },
  },
);
const UID = Math.random().toString(36).slice(2, 7);
function legende() {
  const m = new Map(),
    add = (c, t) => m.set(c + t, `${c} | ${t}`),
    D2 = v => (/\$/.test(v) ? v : /[\\_^{]|^.$/.test(v) ? `$${v}$` : v);
  for (const o of vis()) {
    if (['legende', 'vars', 'texte', 'zoom', 'image', 'fil', 'borne', 'masse0', 'axe', 'trait', 'cote', 'angle'].includes(o.t))
      continue;
    if (o.t == 'graphe') {
      let i = 0;
      for (const q of glines(o))
        if (!['err', 'aire', 'tangente', 'point', 'inter', 'fit'].includes(q.k)) {
          const c = GC[i++ % GC.length];
          if (q.n) add(c, D2(q.n));
        }
      continue;
    }
    const n = T[o.t].n,
      l = typeof o.lab == 'string' ? o.lab.trim() : '';
    add(o.c, o.t == 'vec' && l ? `$${l}$ : à préciser` : l ? `$${l}$ : ${n.toLowerCase()}` : n);
  }
  return [...m.values()].slice(0, 14).join('\n') || '#1b2a3a | à compléter';
}
def(
  'rect',
  'Rectangle',
  { w2: 100, h: 60, fond: '#ffffff', plein: false },
  {
    syn: 'carre',
    f: ['w2:Largeur:n', 'h:Hauteur:n', 'plein:Rempli:b', 'fond:Fond:c'],
    box: o => [-o.w2 / 2, -o.h / 2, o.w2, o.h],
    an: sides,
    h: corner,
    draw: o => Re(-o.w2 / 2, -o.h / 2, o.w2, o.h, o.plein ? `fill="${esc(o.fond)}"` : ''),
  },
);
def(
  'ell',
  'Ellipse ou cercle',
  { w2: 80, h: 80, fond: '#ffffff', plein: false },
  {
    syn: 'rond',
    f: ['w2:Largeur:n', 'h:Hauteur:n', 'plein:Rempli:b', 'fond:Fond:c'],
    box: o => [-o.w2 / 2, -o.h / 2, o.w2, o.h],
    an: sides,
    h: corner,
    draw: o => `<ellipse rx="${N(o.w2 / 2)}" ry="${N(o.h / 2)}" ${o.plein ? `fill="${esc(o.fond)}"` : ''}/>`,
  },
);
def(
  'crayon',
  'Main levée',
  { pts: '0,0 20,-14 40,4 60,-10' },
  {
    free: 1,
    syn: 'dessin stylo courbe',
    box: o => {
      const p = pp(o),
        X = p.map(a => a[0]),
        Y = p.map(a => a[1]),
        x = Math.min(...X),
        y = Math.min(...Y);
      return [x - 4, y - 4, Math.max(...X) - x + 8, Math.max(...Y) - y + 8];
    },
    draw(o) {
      const p = pp(o);
      if (p.length < 2) return '';
      let d = 'M' + p[0].join(' ');
      for (let i = 1; i < p.length - 1; i++)
        d += `Q${p[i].join(' ')} ${N((p[i][0] + p[i + 1][0]) / 2)} ${N((p[i][1] + p[i + 1][1]) / 2)}`;
      return D(d + 'L' + p[p.length - 1].join(' '), 'stroke-linejoin="round"');
    },
  },
);
function pp(o) {
  return String(o.pts)
    .split(' ')
    .map(a => a.split(',').map(v => +v || 0))
    .filter(a => a.length == 2);
}
function wpts(o) {
  const a = [o.x, o.y],
    b = [o.x2, o.y2];
  if (o.route == 'direct' || Math.abs(o.x - o.x2) < 0.5 || Math.abs(o.y - o.y2) < 0.5) return [a, b];
  return [a, o.route == 'angle 1' ? [o.x2, o.y] : [o.x, o.y2], b];
}
