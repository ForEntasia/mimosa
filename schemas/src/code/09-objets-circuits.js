C('Circuits');
dip('R', 'Résistance', 22, () => Re(-22, -8, 44, 16, WH), { lab: 'R' }, { syn: 'resistor conducteur ohmique dipole' });
dip('Cc', 'Condensateur', 5, () => D('M-5 -14V14M5 -14V14'), { lab: 'C' }, { syn: 'capacite' });
dip(
  'L',
  'Bobine',
  24,
  () => D('M-24 0a6 8 0 0 1 12 0a6 8 0 0 1 12 0a6 8 0 0 1 12 0a6 8 0 0 1 12 0'),
  { lab: 'L' },
  { syn: 'inductance self' },
);
dip(
  'E',
  'Source de tension',
  16,
  () => Ci(0, 0, 16, WH) + Ln(-16, 0, 16, 0),
  { lab: 'E', conv: 'générateur' },
  { syn: 'generateur gbf fem' },
);
dip(
  'J',
  'Source de courant',
  16,
  () => Ci(0, 0, 16, WH) + Ln(0, -16, 0, 16),
  { lab: '\\eta', conv: 'générateur' },
  { syn: 'generateur' },
);
dip(
  'pile',
  'Pile',
  4,
  () => D('M4 -14V14') + D('M-4 -7V7', 'stroke-width="4"'),
  { conv: 'générateur' },
  { syn: 'batterie generateur' },
);
dip(
  'K',
  'Interrupteur',
  18,
  o => (o.ferme ? Ln(-18, 0, 18, 0) : Ln(-18, 0, 15, -15)) + Ci(-18, 0, 2.5, fl()) + Ci(18, 0, 2.5, fl()),
  { lab: 'K', ferme: false },
  {
    f: [
      'lab:Nom',
      'ferme:Fermé:b',
      'u:Tension',
      'i:Courant',
      'conv:Convention:récepteur|générateur',
      'side:Nom de l’autre côté:b',
    ],
  },
);
dip(
  'Di',
  'Diode',
  10,
  () => D('M-10 -10L10 0L-10 10Z', WH) + Ln(10, -10, 10, 10) + Ln(-10, 0, 10, 0),
  {},
  { syn: 'electronique' },
);
dip('lampe', 'Lampe', 14, () => Ci(0, 0, 14, WH) + D('M-10 -10L10 10M-10 10L10 -10'));
dip('V', 'Voltmètre', 15, () => Ci(0, 0, 15, WH) + lab('\\text{V}', 0, 0), {}, { syn: 'mesure' });
dip('Am', 'Ampèremètre', 15, () => Ci(0, 0, 15, WH) + lab('\\text{A}', 0, 0), {}, { syn: 'mesure' });
dip(
  'Z',
  'Impédance ou dipôle',
  26,
  o => Re(-26, -13, 52, 26, WH) + lab(o.in, 0, 0),
  { in: '\\underline{Z}' },
  {
    syn: 'boite quelconque',
    f: [
      'in:Texte intérieur',
      'lab:Nom ou valeur',
      'u:Tension',
      'i:Courant',
      'conv:Convention:récepteur|générateur',
      'side:Nom de l’autre côté:b',
    ],
  },
);
S(
  'fil',
  'Fil',
  { x2: 60, route: 'angle 1' },
  {
    pen: 1,
    elec: 1,
    glob: 1,
    syn: 'conducteur connexion',
    f: ['route:Tracé:angle 1|angle 2|direct'],
    draw: o =>
      D(
        'M' +
          wpts(o)
            .map(p => p.map(N).join(' '))
            .join('L'),
      ),
  },
);
S(
  'tension',
  'Flèche de tension',
  { y2: -70, x2: 0, w: 1.4, lab: 'u' },
  { pen: 1, f: ['lab:Nom'], draw: o => arr(0, 0, len(o), 0, '', 9) + off(o.lab, len(o) / 2, 0, 7) },
);
def(
  'masse0',
  'Masse électrique',
  {},
  {
    elec: 1,
    syn: 'terre reference',
    box: () => [-14, 0, 28, 24],
    an: () => [[0, 0]],
    draw: () => D('M0 0V12M-13 12H13M-13 12l-5 8M-4 12l-5 8M5 12l-5 8M13 12l-5 8'),
  },
);
def(
  'ali',
  'ALI',
  { lab: '', inv: false, eu: false, ideal: true, cmp: false, rm: '' },
  {
    elec: 1,
    syn: 'amplificateur operationnel aop electronique',
    f: ['lab:Nom', 'cmp:Utilisé en comparateur:b', 'inv:Entrée + en haut:b', 'eu:Symbole rectangulaire:b', 'ideal:Symbole ∞:b'],
    box: () => [-40, -34, 80, 68],
    an: () => [
      [-40, -20],
      [-40, 20],
      [40, 0],
    ],
    draw(o) {
      const nom = lab(o.lab, 0, 47),
        haut = o.inv ? '+' : '-',
        bas = o.inv ? '-' : '+';
      return (
        (o.eu
          ? Re(-28, -34, 56, 68, WH) + D('M-6 -26L4 -21L-6 -16Z', 'stroke-width="1.4"') + D('M-40 -20H-28M-40 20H-28M28 0H40')
          : D('M-26 -34L30 0L-26 34Z', WH) + D('M-40 -20H-26M-40 20H-26M30 0H40')) +
        lab(haut, o.eu ? -19 : -17, -18) +
        lab(bas, o.eu ? -19 : -17, 17) +
        (o.ideal ? lab('\\infty', o.eu ? 15 : 2, o.eu ? -21 : 0, '', 15) : '') +
        nom
      );
    },
  },
);
def(
  'transfo',
  'Transformateur',
  { n1: 'N_1', n2: 'N_2', val: '', pt: true, opp: false },
  {
    elec: 1,
    syn: 'bobines couplees mutuelle rapport homologues',
    f: ['n1:Primaire', 'n2:Secondaire', 'val:Rapport m pour les calculs', 'pt:Bornes homologues:b', 'opp:Points opposés:b'],
    box: () => [-40, -40, 80, 80],
    an: () => [
      [-40, -30],
      [-40, 30],
      [40, -30],
      [40, 30],
    ],
    draw(o) {
      const b = (x, s) => `M${x} -24` + `a7 6 0 0 ${s} 0 12`.repeat(4),
        q = o.opp ? 18 : -18;
      return (
        D(b(-14, 1) + b(14, 0)) +
        D('M-3 -27V27M3 -27V27', 'stroke-width="1.6"') +
        D('M-40 -30H-14V-24M-40 30H-14V24M40 -30H14V-24M40 30H14V24') +
        (o.pt ? Ci(-24, -18, 2.4, fl()) + Ci(24, q, 2.4, fl()) : '') +
        lab(o.n1, -31, 2, '', 15) +
        lab(o.n2, 31, 2, '', 15)
      );
    },
  },
);
dip(
  'Kt',
  'Interrupteur commandé',
  18,
  o => Ln(-18, 0, 15, -15) + Ci(-18, 0, 2.5, fl()) + Ci(18, 0, 2.5, fl()) + arr(0, 28, 0, -2, 'stroke-width="1.2"', 7),
  { lab: 'K' },
  { syn: 'transistor hacheur onduleur commutation' },
);
dip(
  'mot',
  'Machine à courant continu',
  17,
  () => Ci(0, 0, 17, WH) + Re(-21, -5, 5, 10, fl()) + Re(16, -5, 5, 10, fl()) + lab('\\text{M}', 0, 0),
  {},
  { syn: 'moteur mcc electrique' },
);
dip(
  'Rv',
  'Résistance variable',
  22,
  () => Re(-22, -8, 44, 16, WH) + arr(-20, 17, 20, -17, 'stroke-width="1.4"', 8),
  { lab: 'R' },
  { syn: 'rheostat potentiometre' },
);
def(
  'somm',
  'Sommateur',
  { s1: '+', s2: '-' },
  {
    syn: 'comparateur boucle retroaction asservissement schema bloc',
    f: ['s1:Signe à gauche:+|-', 's2:Signe en bas:+|-'],
    box: () => [-16, -16, 32, 32],
    an: () => [
      [0, 0],
      [-16, 0],
      [16, 0],
      [0, 16],
      [0, -16],
    ],
    draw: o =>
      Ci(0, 0, 16, WH) +
      D('M-11.3 -11.3L11.3 11.3M-11.3 11.3L11.3 -11.3', 'stroke-width="1.2"') +
      lab(o.s1, -25, -11, '', 16) +
      lab(o.s2, 12, 25, '', 16),
  },
);
def(
  'mult',
  'Multiplieur',
  { lab: 'k' },
  {
    syn: 'modulation detection synchrone produit',
    f: ['lab:Coefficient'],
    box: () => [-18, -18, 36, 36],
    an: () => [
      [0, 0],
      [-18, 0],
      [18, 0],
      [0, 18],
      [0, -18],
    ],
    draw: o => Re(-18, -18, 36, 36, WH) + D('M-9 -9L9 9M-9 9L9 -9') + lab(o.lab, 27, -25, '', 16),
  },
);
def(
  'gain',
  'Amplificateur (bloc)',
  { lab: 'A' },
  {
    syn: 'gain schema bloc triangle',
    f: ['lab:Gain'],
    box: () => [-24, -26, 50, 52],
    an: () => [
      [0, 0],
      [-24, 0],
      [26, 0],
    ],
    draw: o => D('M-24 -26L26 0L-24 26Z', WH) + lab(o.lab, -9, 0),
  },
);
S(
  'lien',
  'Liaison fléchée coudée',
  { x2: 80, route: 'angle 1', lab: '' },
  {
    pen: 1,
    glob: 1,
    syn: 'signal schema bloc fleche',
    f: ['route:Tracé:angle 1|angle 2|direct', 'lab:Signal'],
    draw(o) {
      const w = wpts(o),
        n = w.length,
        a = w[n - 2],
        b = w[n - 1];
      return (
        (n > 2 ? Ln(...w[0], ...a) : '') +
        arr(...a, ...b, '', 10) +
        lab(o.lab, (w[0][0] + w[1][0]) / 2, (w[0][1] + w[1][1]) / 2 - 13)
      );
    },
  },
);
def(
  'borne',
  'Borne',
  { lab: '' },
  { elec: 1, box: () => [-6, -6, 12, 12], f: ['lab:Nom'], an: () => [[0, 0]], draw: o => Ci(0, 0, 3.5, WH) + lab(o.lab, 0, -16) },
);
def(
  'bloc',
  'Bloc fonctionnel',
  { w2: 100, h: 50, lab: '\\underline{H}(j\\omega)' },
  {
    syn: 'filtre schema bloc quadripole',
    f: ['lab:Texte', 'w2:Largeur:n', 'h:Hauteur:n'],
    box: o => [-o.w2 / 2, -o.h / 2, o.w2, o.h],
    an: sides,
    h: corner,
    draw: o => Re(-o.w2 / 2, -o.h / 2, o.w2, o.h, WH) + lab(o.lab, 0, 0),
  },
);
function sides(o) {
  const w = o.w2 / 2,
    h = (o.h || o.w2) / 2;
  return [
    [0, 0],
    [-w, 0],
    [w, 0],
    [0, -h],
    [0, h],
  ];
}
function corner(o) {
  return [
    [
      o.w2 / 2,
      o.h / 2,
      (o, x, y) => {
        o.w2 = Math.max(10, 2 * snap(x));
        o.h = Math.max(10, 2 * snap(y));
      },
    ],
  ];
}
