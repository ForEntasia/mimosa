/* ---------- Mimosa : symboles, montages et liaisons ---------- */
// Repères : grille de 12 dans Mimosa, de 10 ici ; un facteur 5/3 garde toutes les bornes sur la grille.
const ME = 5 / 3,
  HX = {
    '#26384d': 0,
    '#23354d': 0,
    '#23364b': 0,
    '#202c32': 0,
    '#253640': 0,
    '#283b58': 0,
    '#475975': 0,
    '#6d8399': '#7a8794',
    '#758990': '#7a8794',
    '#336bb1': '#1d4fc4',
    '#b8533d': '#c62828',
    '#d14d38': '#c62828',
    '#e2effd': '#dbe9f6',
    '#e8f6fc': '#eef5fc',
    '#d7e6f4': '#dbe9f6',
    '#b3ddf2': '#cfe2f7',
    '#ccdde8': '#dbe9f6',
    '#e6edf5': '#eef2f6',
    '#e7f2f8': '#eef5fc',
    '#f1f5f4': '#ffffff',
    '#fff0c9': '#f6e3c5',
    '#edd3a4': '#f6e3c5',
  };
const teinte = c => {
  const q = HX[String(c).toLowerCase()];
  return q === 0 ? K : q || c;
};
const GARDE = [
  'stroke-width',
  'stroke-dasharray',
  'stroke-linejoin',
  'fill-opacity',
  'stroke-opacity',
  'opacity',
  'fill-rule',
  'transform',
  'clip-path',
];
const IN0 = '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₒₓₕₖₗₘₙₚₛₜᵢⱼᵣᵤᵥ',
  IN1 = '0123456789+-=()aeoxhklmnpstijruv',
  EX0 = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻',
  EX1 = '0123456789+-';
const REV = {
  '−': '-',
  '▷': '\\triangleright',
  '▹': '\\triangleright',
  '∿': '\\sim',
  '→': '\\to',
  '←': '\\leftarrow',
  '↑': '\\uparrow',
  '↓': '\\downarrow',
  '≈': '\\approx',
  '≥': '\\geq',
  '≤': '\\leq',
  '≠': '\\neq',
  '∑': '\\Sigma',
  '∫': '\\int',
  '√': '\\surd',
  '∝': '\\propto',
  '⎍': '\\sqcap',
  µ: '\\mu',
  ℓ: '\\ell',
  '°': '^\\circ',
  '′': "'",
  '″': "''",
  '∂': '\\partial',
  '⊕': '\\oplus',
  '⟂': '\\perp',
  '∥': '\\parallel',
  ...Object.fromEntries(
    Object.entries(SY)
      .filter(([, c]) => [...c].length == 1 && c != '°')
      .map(([n, c]) => [c, '\\' + n]),
  ),
};
// caractères que LaTeX ne connaît pas dans un texte → mode mathématique
const pourTex = t =>
  [...t]
    .map(c => {
      const i = IN0.indexOf(c),
        j = EX0.indexOf(c);
      return i >= 0
        ? `$_{${IN1[i]}}$`
        : j >= 0
          ? `$^{${EX1[j]}}$`
          : REV[c] && c.charCodeAt(0) > 127
            ? `$${REV[c]}$`
            : c.charCodeAt(0) > 0x24f && !/[’‘“”–—… €]/.test(c)
              ? ''
              : c;
    })
    .join('');
let CLN = 0;
function enTexte(e, ids = {}) {
  // dessin de Mimosa → SVG de l'éditeur : formes simples, polices et couleurs d'ici
  const n = e.tagName,
    a = k => e.getAttribute(k),
    v = k => +a(k) || 0,
    kids = () =>
      [...e.childNodes]
        .filter(q => q.nodeType == 1)
        .map(q => enTexte(q, ids))
        .join('');
  if (e.getAttribute('display') == 'none') return '';
  let s = '';
  for (const k of ['stroke', 'fill']) if (a(k) != null && a(k) !== 'transparent') s += ` ${k}="${esc(teinte(a(k)))}"`;
  if (a('fill') === 'transparent') s += ' fill="none"';
  for (const k of GARDE)
    if (a(k) != null) {
      let w = a(k);
      if (k == 'clip-path') {
        const m = /#([\w-]+)/.exec(w);
        w = m && ids[m[1]] ? `url(#${ids[m[1]]})` : '';
        if (!w) continue;
      }
      s += ` ${k}="${esc(w)}"`;
    }
  if (n == 'text') {
    const t = e.textContent.replace(/\$/g, ''),
      z = +a('font-size') || 12;
    if (!t.trim()) return '';
    const k = K;
    K = /^#/.test(a('fill') || '') ? teinte(a('fill')) : K;
    const an = a('text-anchor'),
      mid = /central|middle/.test(a('dominant-baseline') || ''),
      r = put(mixed(t, z), v('x'), v('y') - (mid ? 0 : z * 0.3), an == 'middle' ? '' : an == 'end' ? 'r' : 'l', pourTex(t), z);
    K = k;
    return a('transform') ? `<g transform="${esc(a('transform'))}">${r}</g>` : r;
  }
  if (n == 'desc' || n == 'title')
    return n == 'desc' && /licen|CC|MIT|public/i.test(e.textContent) ? `<desc>${esc(e.textContent.slice(0, 600))}</desc>` : '';
  if (n == 'defs') return kids();
  if (n == 'clipPath') {
    const id = (ids[a('id')] = 'mc' + UID + ++CLN);
    return `<clipPath id="${id}">${kids()}</clipPath>`;
  }
  if (n == 'g' || n == 'svg') return `<g${s}>${kids()}</g>`;
  const P = () =>
      (a('points') || '')
        .trim()
        .split(/[\s,]+/)
        .map(q => N(+q)),
    ch = l => {
      let d = '';
      for (let i = 0; i + 1 < l.length; i += 2) d += (i ? 'L' : 'M') + l[i] + ' ' + l[i + 1];
      return d;
    };
  let d = '';
  if (n == 'path') d = String(a('d')).replace(/-?\d*\.\d+(?:e-?\d+)?/g, q => N(+q));
  else if (n == 'line') d = ch([v('x1'), v('y1'), v('x2'), v('y2')].map(N));
  else if (n == 'polyline') d = ch(P());
  else if (n == 'polygon') d = ch(P()) + 'Z';
  if (d) return /NaN|undefined/.test(d) ? '' : `<path d="${esc(d)}"${s}/>`;
  if (n == 'rect') return `<rect x="${N(v('x'))}" y="${N(v('y'))}" width="${N(v('width'))}" height="${N(v('height'))}"${s}/>`;
  if (n == 'circle') return `<circle cx="${N(v('cx'))}" cy="${N(v('cy'))}" r="${N(v('r'))}"${s}/>`;
  if (n == 'ellipse') return `<ellipse cx="${N(v('cx'))}" cy="${N(v('cy'))}" rx="${N(v('rx'))}" ry="${N(v('ry'))}"${s}/>`;
  return kids();
}
const MC = new Map(),
  memo = (k, f) => {
    let r = MC.get(k);
    if (r == null) {
      if (MC.size > 1500) MC.clear();
      MC.set(k, (r = f()));
    }
    return r;
  };
const extra = o => {
    if (!o.ex) return {};
    try {
      return JSON.parse(o.ex);
    } catch (_) {
      return {};
    }
  },
  exOk = o => {
    try {
      const n = { ...JSON.parse(o.ex), id: 'a', key: o.t.slice(2), x: 0, y: 0, turn: 0, label: '' };
      MIM.validateMount({ nodes: [n], links: [] });
      return true;
    } catch (_) {
      return false;
    }
  };
function mimSvg(key, o, s, a) {
  const tx = s / ME;
  return memo(['s', key, K, o.w, o.fx, o.fy, o.ex, N(s), N(a)].join('|'), () => {
    const g = MIM.mountSymbolSvg(
        {
          ...extra(o),
          id: 'a',
          key,
          x: 0,
          y: 0,
          turn: 0,
          angle: ((a % 360) + 360) % 360,
          label: '',
          ...(o.fx ? { flipX: true } : {}),
          ...(o.fy ? { flipY: true } : {}),
          electricStyle: { ...extra(o).electricStyle, weight: o.w / (1.7 * s) },
        },
        { stroke: K, st: s, p: (x, y) => [x * s, y * s], label: false, mechanic: MIM.mountSymbols.get(key).family == 2 },
      ),
      r = enTexte(g);
    return MIM.mountSymbols.get(key).component ? r.replace(/ stroke-width="[\d.]+"/g, ` stroke-width="${N(o.w)}"`) : r;
  });
}
const mz = o => (ME * Math.max(10, Math.min(500, o.z))) / 100,
  mports = k => MIM.mountSymbols.get(k).ports;
const memTaille = new Map(),
  taille = k => {
    let q = memTaille.get(k);
    if (!q) {
      q = MIM.mountExtent({ id: 'a', key: k, x: 0, y: 0, turn: 0, label: '' });
      memTaille.set(k, q);
    }
    return q;
  };
const valTex = v => `\\text{${String(v).replace(/[{}$\\]/g, '')}}`;
// Doublons : la version d'ici est gardée dans la bibliothèque ; celle de Mimosa sert encore à ouvrir ses montages.
// Retourner un symbole sans mettre ses lettres à l'envers
const TRANSIST = 'npn pnp mos ecNMOS ecPMOS ecDMN ecDMP ecNJF ecPJF ecIGBT ecDARN ecDARP ecPTR ecUJT'.split(' ');
const droit = (s, o) =>
  o.fx || o.fy
    ? s.replace(/<g data-lab="\d+" transform="rotate\(\S+ (\S+) (\S+)\)/g, (m, x, y) =>
        m.replace(
          'transform="',
          `transform="translate(${x} ${y}) scale(${o.fx ? -1 : 1} ${o.fy ? -1 : 1}) translate(${-x} ${-y}) `,
        ),
      )
    : s;
const DOUBLONS = new Set(
  'resistor variable capacitor inductor battery cellSupply dc current ammeter voltmeter motor bulb open closed earth node junction corner voltageArrow currentArrow diode opampTriangle opampEuropeanPlus transformer sum transfer gain bus block mechanicalPoint mechanicalEnd mechanicalGround fulcrum spring damper rod rope force velocity weight pivot pulley incline projectile field charge magnet mirror concave convexMirror converge diverge screen prism planeInterface plate medium rayObject opticImported opticStudy customLens opticalRayPoint opticalAxisPoint piston turbine venturi utube wall thermalJunction annotation arrow axes looseEnd wave solenoid fluidT hall standing slit mos'.split(
    ' ',
  ),
);
const NATIF = {
    resistor: 'R',
    variable: 'Rv',
    capacitor: 'Cc',
    inductor: 'L',
    dc: 'E',
    current: 'J',
    cellSupply: 'pile',
    battery: 'pile',
    ammeter: 'Am',
    voltmeter: 'V',
    motor: 'mot',
    bulb: 'lampe',
    open: 'K',
    closed: 'K',
    diode: 'Di',
  },
  VERS = {
    R: 'resistor',
    Rv: 'variable',
    Cc: 'capacitor',
    L: 'inductor',
    E: 'dc',
    J: 'current',
    pile: 'cellSupply',
    Am: 'ammeter',
    V: 'voltmeter',
    mot: 'motor',
    lampe: 'bulb',
    Di: 'diode',
    Z: 'resistor',
    Kt: 'open',
  };
const CATM = {
  electric: null,
  optics: 'Appareils et composants optiques',
  mechanics: 'Mécanique',
  thermal: 'Thermodynamique',
  fluids: 'Fluides',
  waves: 'Ondes',
  magnetism: 'Champs et charges',
  measurements: 'Capteurs et mesures',
};
{
  const vus = new Set(),
    ajoute = (k, c) => {
      if (vus.has(k)) return;
      vus.add(k);
      const q = MIM.mountSymbols.get(k),
        pt = q.ports,
        el = pt.some(p => p[2] == 'electric' || p[2] == 'signal'),
        ax = pt.length == 2 && pt.every(p => p[2] == 'electric' && p[1] == 0) && pt[0][0] == -36 && pt[1][0] == 36;
      cat = c;
      if (!CAT.includes(c)) CAT.push(c);
      const o = { mim: k, hid: DOUBLONS.has(k), syn: [q.component?.alias, q.component?.family, k].filter(Boolean).join(' ') };
      const v = VRAI[k];
      if (v && !v.p) {
        dip('m_' + k, q.name, v.b, v.d, { ex: '', fx: false, fy: false, z: 100 }, o);
        return;
      }
      if (v) {
        // Transistors : dessinés aux deux tiers quand ils sont neufs ; les anciens schémas gardent leur taille.
        const petit = TRANSIST.includes(k),
          ech = o => ((mz(o) / ME) * (petit && o.cp ? 2 : 3)) / 3,
          col = (o, x) => (petit && o.cp && x == 40 ? 60 : x),
          cadre = o => (petit && o.cp ? [v.t[0], v.t[1], 60 - v.t[0], v.t[3]] : v.t);
        def(
          'm_' + k,
          q.name,
          { lab: '', val: '', z: 100, fx: false, fy: false, ex: '', rm: '', ...(petit ? { cp: false } : {}) },
          {
            ...o,
            elec: 1,
            ...(petit ? { neuf: { cp: true } } : {}),
            f: [
              'lab:Nom',
              'val:Valeur pour les calculs',
              'z:Taille (%):n',
              'fx:Retourner gauche-droite:b',
              'fy:Retourner haut-bas:b',
            ],
            box: o => {
              const s = ech(o),
                [x, y, w, h] = cadre(o);
              return [(o.fx ? -x - w : x) * s, (o.fy ? -y - h : y) * s, w * s, h * s];
            },
            an: o => {
              const s = ech(o);
              return v.p.map(p => [col(o, p[0]) * s * (o.fx ? -1 : 1), p[1] * s * (o.fy ? -1 : 1)]);
            },
            draw(o) {
              const s = ech(o),
                [x, y, w, h] = cadre(o),
                n = lab(o.lab, (o.fx ? -1 : 1) * (x + w / 2) * s, (o.fy ? -y : y + h) * s + 13),
                a = s * (o.fx ? -1 : 1),
                b = s * (o.fy ? -1 : 1);
              return (
                (a == 1 && b == 1
                  ? v.d(o)
                  : `<g transform="scale(${+a.toFixed(4)} ${+b.toFixed(4)})"${petit && o.cp ? ` stroke-width="${N(o.w * 1.35)}"` : ''}>${droit(v.d(o), o)}</g>`) +
                n
              );
            },
          },
        );
        return;
      }
      if (ax)
        dip(
          'm_' + k,
          q.name,
          36,
          o => {
            const s = Math.min(1, len(o) / 72),
              a = ang(o);
            return `<g transform="rotate(${N(-a)})">${mimSvg(k, o, s, a)}</g>`;
          },
          { ex: '', fx: false, fy: false, z: 100 },
          o,
        );
      else
        def(
          'm_' + k,
          q.name,
          { lab: '', val: '', z: 100, fx: false, fy: false, ex: '', rm: '' },
          {
            ...o,
            elec: el ? 1 : 0,
            f: [
              'lab:Nom',
              ...(el ? ['val:Valeur pour les calculs'] : []),
              'z:Taille (%):n',
              'fx:Retourner gauche-droite:b',
              'fy:Retourner haut-bas:b',
            ],
            box: o => {
              const [w, h] = taille(k),
                s = mz(o);
              return [-w * s, -h * s, 2 * w * s, 2 * h * s];
            },
            an: o => {
              const s = mz(o),
                n = {
                  ...extra(o),
                  id: 'a',
                  key: k,
                  x: 0,
                  y: 0,
                  turn: 0,
                  label: '',
                  ...(o.fx ? { flipX: true } : {}),
                  ...(o.fy ? { flipY: true } : {}),
                },
                l = mports(k).map((_, i) => {
                  const p = MIM.mountPort(n, i);
                  return [p.x * s, p.y * s];
                });
              return l.length ? l : [[0, 0]];
            },
            draw(o) {
              const s = mz(o),
                r = R;
              return `<g transform="rotate(${N(-r)})">${mimSvg(k, o, s, r)}</g>` + lab(o.lab, 0, taille(k)[1] * s + 13);
            },
          },
        );
    };
  for (const s in CATM)
    for (const [g, l] of MIM.physicsSymbolGroups(s))
      for (const k of l)
        if (g != 'Annotations et conventions') ajoute(k, CATM[s] || 'Électronique : ' + g.charAt(0).toLowerCase() + g.slice(1));
  for (const [k, q] of MIM.mountSymbols)
    if (q.domain == 'physics') {
      if (!DOUBLONS.has(k) && !vus.has(k)) ajoute(k, k in { pointLight: 1 } ? CATM.optics : 'Capteurs et mesures');
      else ajoute(k, 'Dessin libre');
    }
  for (const c of CAT.filter(c => c.startsWith('Électronique : ') && !Object.values(T).some(t => t.cat == c && !t.hid)))
    CAT.splice(CAT.indexOf(c), 1);
  const e = CAT.filter(c => c.startsWith('Électronique : ')),
    r = CAT.filter(c => !e.includes(c) && c != 'Capteurs et mesures' && c != CATM.optics);
  r.splice(r.indexOf('Circuits') + 1, 0, ...e, 'Capteurs et mesures');
  r.splice(r.indexOf('Optique') + 1, 0, CATM.optics);
  CAT.splice(0, CAT.length, ...r);
}
const LK = {
    optique: ['#c62828', ''],
    'axe optique': ['#7a8794', '14 4 3 4'],
    mécanique: ['', ''],
    fluide: ['', ''],
    thermique: ['#b45309', '6 5'],
    signal: ['#6a3fa0', '6 5'],
    son: ['#2e7d32', '2 5'],
    champ: ['#6a3fa0', ''],
    électrique: ['', ''],
  },
  KL = {
    optical: 'optique',
    opticalAxis: 'axe optique',
    support: 'mécanique',
    tube: 'fluide',
    thermal: 'thermique',
    signal: 'signal',
    sound: 'son',
    field: 'champ',
    electric: 'électrique',
  };
function lpts(o) {
  const l = pp(o),
    e = l.at(-1);
  return o.pts && e && Math.abs(e[0] - (o.x2 - o.x)) < 1 && Math.abs(e[1] - (o.y2 - o.y)) < 1
    ? [[o.x, o.y], ...l.map(p => [o.x + p[0], o.y + p[1]])]
    : wpts(o);
}
cat = 'Dessin libre';
S(
  'liaison',
  'Liaison entre appareils',
  { x2: 100, route: 'angle 1', k: 'signal', pts: '', fl: false, lab: '' },
  {
    pen: 1,
    glob: 1,
    syn: 'tuyau cable signal faisceau',
    f: ['k:Nature:' + Object.keys(LK).join('|'), 'route:Tracé:angle 1|angle 2|direct', 'fl:Flèche:b', 'lab:Nom'],
    draw(o) {
      const q = LK[o.k] || LK.signal,
        w = lpts(o),
        d = 'M' + w.map(p => p.map(N).join(' ')).join('L'),
        c = q[0] && o.c == BASE.c ? q[0] : o.c,
        at = `stroke="${esc(c)}"` + (q[1] ? ` stroke-dasharray="${q[1]}"` : '');
      const a = w.at(-2),
        b = w.at(-1),
        m = w[Math.floor((w.length - 1) / 2)],
        n = w[Math.floor((w.length - 1) / 2) + 1] || m,
        k = K;
      let r =
        o.k == 'fluide'
          ? D(d, `${at} stroke-width="9" stroke-linejoin="round"`) +
            D(d, 'stroke="#ffffff" stroke-width="6" stroke-linejoin="round"')
          : D(d, at);
      K = c;
      if (o.fl) r += head(...b, Math.atan2(b[1] - a[1], b[0] - a[0]), 11);
      K = k;
      return r + lab(o.lab, (m[0] + n[0]) / 2, (m[1] + n[1]) / 2 - 13);
    },
  },
);
const montLu = mj => memo('j|' + mj, () => MIM.validateMount(JSON.parse(mj))),
  montOk = mj => {
    try {
      montLu(String(mj));
      return true;
    } catch (_) {
      return false;
    }
  },
  montB = mj => memo('b|' + mj, () => MIM.mountBounds(montLu(mj), { visible: true }));
def(
  'mont',
  'Montage',
  { mj: '', z: 100, nb: false },
  {
    hid: 1,
    syn: 'mimosa',
    f: ['z:Taille (%):n', 'nb:Noir et blanc:b'],
    box(o) {
      if (!o.mj) return [-40, -20, 80, 40];
      const b = montB(o.mj),
        s = mz(o);
      return [b.x * s, b.y * s, b.w * s, b.h * s];
    },
    an: o => {
      if (!o.mj) return [[0, 0]];
      const s = mz(o);
      return montLu(o.mj).nodes.flatMap(n =>
        mports(n.key).map((_, i) => {
          const p = MIM.mountPort(n, i);
          return [p.x * s, p.y * s];
        }),
      );
    },
    draw(o) {
      if (!o.mj) return Re(-40, -20, 80, 40, DA) + lab('\\text{Montage illisible}', 0, 0, '', 13);
      const s = mz(o);
      return memo(['m', o.mj, K, N(s), o.nb].join('|'), () => {
        EXPm = true;
        return enTexte(MIM.paintMount(montLu(o.mj), { p: (x, y) => [x * s, y * s], st: s, ink: K, mono: o.nb }));
      });
    },
  },
);
let EXPm = false;
// Réglages d'une étude d'optique contenue dans un montage
const etudes = o =>
  o.mj
    ? montLu(o.mj)
        .nodes.map((n, i) => ({ n, i }))
        .filter(q => q.n.study && !q.n.study.refs)
    : [];
const etudeDe = o => {
  try {
    return o.t == 'm_opticStudy' && o.ex ? JSON.parse(o.ex).study : null;
  } catch (_) {
    return null;
  }
};
const champsEtude = (key, v, i) =>
  `<h2>${esc(MIM.opticalStudies[key].title)}</h2>` +
  MIM.opticalStudies[key].fields
    .map(
      ([k, l]) =>
        `<div class="f w"><label for="mq_${i}_${k}">${esc(l)}</label><input type="text" id="mq_${i}_${k}" data-mq="${i}:${k}" value="${esc(v[k])}"></div>`,
    )
    .join('');
function montRegl(o) {
  const d = o.mj && montLu(o.mj);
  return (
    etudes(o)
      .map(({ n, i }) => {
        const v = MIM.resolveOpticalStudy(n.study, d.nodes).params;
        return champsEtude(n.study.key, v, i);
      })
      .join('') + (etudes(o).length ? '<p id="mqe" role="status"></p>' : '')
  );
}
function montRegle(o, qk, val) {
  if (o.t == 'm_opticStudy') {
    const x = JSON.parse(o.ex),
      n = { ...o, ex: JSON.stringify({ ...x, study: { ...x.study, params: { ...x.study.params, [qk.split(':')[1]]: val } } }) };
    if (!exOk(n)) throw Error('Valeur hors limites.');
    svgOf(n);
    o.ex = n.ex;
    return;
  }
  const [i, k] = qk.split(':'),
    d = structuredClone(montLu(o.mj)),
    n = d.nodes[i],
    r = n.study.diffractionRefs;
  n.study.params = { ...MIM.resolveOpticalStudy(n.study, d.nodes).params, [k]: val };
  if (r)
    for (const [id, m] of [
      [r.source, { wavelength: 'lambda' }],
      [r.aperture, MIM.diffractionParts[n.study.key]?.[d.nodes.find(q => q.id == r.aperture)?.key]],
    ]) {
      const q = d.nodes.find(q => q.id == id);
      if (q && m)
        for (const [c, p] of Object.entries(m))
          if (p == k) {
            q.optics = { ...q.optics, [c]: Number(val.replace(',', '.').replace('−', '-')) };
          }
    }
  const mj = JSON.stringify(MIM.validateMount(d));
  MIM.mountBounds(MIM.validateMount(d));
  MIM.paintMount(JSON.parse(mj));
  o.mj = mj;
}
$('#prop').addEventListener('change', e => {
  const k = e.target.dataset?.mq,
    o = SEL()[0];
  if (!k || !o) return;
  try {
    montRegle(o, k, e.target.value.trim());
    $('#mqe').textContent = '';
    commit();
  } catch (x) {
    $('#mqe').textContent = x.message;
    e.target.setAttribute('aria-invalid', 'true');
    return;
  }
  e.target.removeAttribute('aria-invalid');
});
// Auteurs des symboles sous licence CC BY, à citer sur les images exportées
const credSymb = () => {
  const m = new Map();
  for (const o of vis())
    for (const k of o.t == 'mont' && o.mj
      ? montLu(o.mj).nodes.map(n => n.key)
      : T[o.t].mim && !VRAI[T[o.t].mim]
        ? [T[o.t].mim]
        : []) {
      const q = MIM.source(k);
      if (q && /^CC-BY/.test(q.license)) {
        const c = q.author + '|' + q.license;
        if (!m.has(c)) m.set(c, { noms: [], q });
        const n = MIM.mountSymbols.get(k).name;
        if (!m.get(c).noms.includes(n)) m.get(c).noms.push(n);
      }
    }
  return [...m.values()].map(({ noms, q }) => ({
    titre: noms.join(', '),
    auteur: q.author,
    lic: q.license.replace(/^CC-BY-/, 'CC BY ') + ', adapté',
    licurl: q.licenseUrl,
    page: q.page,
    src: q.provider || 'GitHub',
  }));
};
// ALI de Mimosa : mêmes alertes que le nôtre
const OPA = ['opamp', 'opampPower', 'opampEuropeanPlus', 'opampTriangle'];
for (const k of OPA) {
  const t = T['m_' + k];
  t.d.cmp = false;
  t.f = [...t.f, 'cmp:Utilisé en comparateur:b'];
}
// État de l'interrupteur commandé pendant un calcul
T.Kt.d.etat = 'à choisir';
T.Kt.f = [...(T.Kt.f || []), 'etat:Pour les calculs:à choisir|ouvert|fermé'];
