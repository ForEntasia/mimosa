C('Perspective');
const sh = o => (o.plein ? `fill="${esc(o.fond)}" fill-opacity=".55"` : ''),
  FP = ['plein:Coloré:b', 'fond:Fond:c'];
def(
  'rep3',
  'Repère en perspective',
  { L: 80, X: '\\vec{e}_x', Y: '\\vec{e}_y', Z: '\\vec{e}_z', O: 'O' },
  {
    syn: 'axes 3d espace',
    f: ['L:Longueur:n', 'X:Vers l’avant', 'Y:Vers la droite', 'Z:Vers le haut', 'O:Origine'],
    box: o => [-0.62 * o.L, -o.L, 1.62 * o.L, 1.5 * o.L],
    an: () => [[0, 0]],
    draw: o =>
      arr(0, 0, -0.55 * o.L, 0.45 * o.L) +
      arr(0, 0, o.L, 0) +
      arr(0, 0, 0, -o.L) +
      lab(o.X, -0.55 * o.L - 14, 0.45 * o.L + 10) +
      lab(o.Y, o.L + 15, 2) +
      lab(o.Z, 0, -o.L - 15) +
      lab(o.O, 12, 13),
  },
);
def(
  'plan3',
  'Plan en perspective',
  { w2: 180, h: 80, lab: '\\Pi', plein: true, fond: '#dbe9f6' },
  {
    syn: 'surface symetrie 3d',
    f: ['lab:Nom', 'w2:Largeur:n', 'h:Profondeur:n', ...FP],
    box: o => [-o.w2 / 2 - o.h * 0.35, -o.h / 2, o.w2 + o.h * 0.7, o.h],
    an: () => [[0, 0]],
    h: corner,
    draw(o) {
      const w = o.w2 / 2,
        h = o.h / 2,
        k = o.h * 0.35;
      return (
        D(
          `M${N(-w - k)} ${N(h)}L${N(w - k)} ${N(h)}L${N(w + k)} ${N(-h)}L${N(-w + k)} ${N(-h)}Z`,
          sh(o) + ' stroke-linejoin="round"',
        ) + lab(o.lab, -w - k + 24, h - 13)
      );
    },
  },
);
const el = (rx, ry, cy, a, e = '') => D(`M${N(-rx)} ${N(cy)}A${N(rx)} ${N(ry)} 0 0 ${a} ${N(rx)} ${N(cy)}`, e);
def(
  'cyl3',
  'Cylindre',
  { w2: 80, h: 140, lab: '', axe: true, plein: false, fond: '#dbe9f6' },
  {
    syn: '3d fil conducteur tube gauss',
    f: ['lab:Nom', 'w2:Diamètre:n', 'h:Hauteur:n', 'axe:Montrer l’axe:b', ...FP],
    box: o => [-o.w2 / 2, -o.h / 2 - o.w2 * 0.14, o.w2, o.h + o.w2 * 0.28],
    an: () => [[0, 0]],
    h: corner,
    draw(o) {
      const w = o.w2 / 2,
        h = o.h / 2,
        y = w * 0.28;
      return (
        (o.plein
          ? D(
              `M${N(-w)} ${N(-h)}A${N(w)} ${N(y)} 0 0 1 ${N(w)} ${N(-h)}V${N(h)}A${N(w)} ${N(y)} 0 0 1 ${N(-w)} ${N(h)}Z`,
              sh(o) + ' stroke="none"',
            )
          : '') +
        el(w, y, -h, 1) +
        el(w, y, -h, 0) +
        el(w, y, h, 0) +
        el(w, y, h, 1, DA + ' stroke-width="1.2"') +
        Ln(-w, -h, -w, h) +
        Ln(w, -h, w, h) +
        (o.axe ? Ln(0, -h - y - 22, 0, h + y + 22, 'stroke-width="1.1" stroke-dasharray="14 4 3 4"') : '') +
        lab(o.lab, w + 16, 0)
      );
    },
  },
);
def(
  'sph3',
  'Sphère',
  { d: 130, lab: '', ray: 'R', plein: false, fond: '#dbe9f6' },
  {
    syn: '3d boule gauss',
    f: ['lab:Nom', 'ray:Rayon', 'd:Diamètre:n', ...FP],
    box: o => [-o.d / 2, -o.d / 2, o.d, o.d],
    an: () => [[0, 0]],
    draw(o) {
      const q = o.d / 2;
      return (
        Ci(0, 0, q, sh(o)) +
        el(q, q * 0.28, 0, 0) +
        el(q, q * 0.28, 0, 1, DA + ' stroke-width="1.2"') +
        (o.ray
          ? Ci(0, 0, 2.2, fl()) + arr(0, 0, q * 0.72, -q * 0.694, 'stroke-width="1.3"', 9) + lab(o.ray, q * 0.28, -q * 0.5)
          : '') +
        lab(o.lab, q * 0.75 + 12, q * 0.75 + 10)
      );
    },
  },
);
def(
  'cone3',
  'Cône',
  { w2: 100, h: 120, lab: '', plein: false, fond: '#dbe9f6' },
  {
    syn: '3d frottement angle',
    f: ['lab:Nom', 'w2:Diamètre:n', 'h:Hauteur:n', ...FP],
    box: o => [-o.w2 / 2, -o.h / 2, o.w2, o.h + o.w2 * 0.14],
    an: o => [[0, -o.h / 2]],
    h: corner,
    draw(o) {
      const w = o.w2 / 2,
        h = o.h / 2,
        y = w * 0.28;
      return (
        (o.plein
          ? D(`M${N(-w)} ${N(h)}L0 ${N(-h)}L${N(w)} ${N(h)}A${N(w)} ${N(y)} 0 0 1 ${N(-w)} ${N(h)}Z`, sh(o) + ' stroke="none"')
          : '') +
        D(`M${N(-w)} ${N(h)}L0 ${N(-h)}L${N(w)} ${N(h)}`) +
        el(w, y, h, 0) +
        el(w, y, h, 1, DA + ' stroke-width="1.2"') +
        lab(o.lab, w * 0.6 + 14, 0)
      );
    },
  },
);
