/* ---------- Ce que les outils savent calculer ---------- */
// Schémas équivalents : [symbole de calcul, nom, valeur, borne, borne] ; 'x' est un point intérieur.
const nomEq = (o, a, d) => {
  const n = enClair(o.lab).replace(/[^\p{L}\p{N}]/gu, ''),
    m = vis().filter(q => q.t == o.t);
  return n ? `${a}_${n}` : `${a}_${d}${m.length > 1 ? m.indexOf(o) + 1 : ''}`;
};
// « 5 V ; 50 Ω » : chaque valeur va où son unité l'envoie, sinon dans l'ordre écrit
const valeurs = (o, u) => {
  const l = String(o.val || '')
      .split(';')
      .map(v => v.trim())
      .filter(Boolean),
    r = u.map(q => {
      const i = l.findIndex(v => q.test(v));
      return i < 0 ? null : l.splice(i, 1)[0];
    });
  return r.map(v => v ?? l.shift() ?? '');
};
const uV = /V$/,
  uR = /(Ω|ohms?)$/,
  uA = /A$/,
  uH = /H$/,
  uF = /F$/,
  seul1 = (k, a) => o => [[k, o.lab ? enClair(o.lab) : nomEq(o, a, ''), String(o.val || ''), 0, 1]],
  serie = (k1, a1, k2, a2, d, u) => o => {
    const [v, w] = valeurs(o, u);
    return [
      [k1, nomEq(o, a1, d), v, 0, 'x'],
      [k2, nomEq(o, a2, d), w, 'x', 1],
    ];
  },
  para = (k1, a1, k2, a2, d, u) => o => {
    const [v, w] = valeurs(o, u);
    return [
      [k1, nomEq(o, a1, d), v, 0, 1],
      [k2, nomEq(o, a2, d), w, 0, 1],
    ];
  };
const EQUIV = {
  lampe: [seul1('resistor', 'R'), 'une résistance'],
  mot: [
    serie('battery', 'E', 'resistor', 'R', 'm', [uV, uR]),
    'une f.é.m. en série avec la résistance d’induit. Valeurs, par exemple : 12 V ; 2 Ω',
  ],
  m_ecVTH: [
    serie('battery', 'E', 'resistor', 'R', 'th', [uV, uR]),
    'une source idéale et une résistance en série. Valeurs, par exemple : 5 V ; 50 Ω',
  ],
  m_ecINO: [
    para('current', 'I', 'resistor', 'R', 'N', [uA, uR]),
    'une source de courant et une résistance en parallèle. Valeurs, par exemple : 10 mA ; 1 kΩ',
  ],
  m_ecLR: [
    serie('inductor', 'L', 'resistor', 'r', 'b', [uH, uR]),
    'une bobine idéale en série avec une résistance. Valeurs, par exemple : 10 mH ; 5 Ω',
  ],
  m_ecCRC: [
    serie('capacitor', 'C', 'resistor', 'r', 'c', [uF, uR]),
    'un condensateur en série avec une résistance. Valeurs, par exemple : 10 µF ; 1 Ω',
  ],
  m_ecCLP: [
    para('capacitor', 'C', 'resistor', 'R', 'f', [uF, uR]),
    'un condensateur et une résistance de fuite en parallèle. Valeurs, par exemple : 10 µF ; 1 MΩ',
  ],
  m_cellpack: [seul1('battery', 'E'), 'une source de tension'],
  m_ecIAC: [seul1('current', 'I'), 'une source de courant'],
  ...Object.fromEntries(['ecPUL', 'ecTRI', 'ecSAW'].map(k => ['m_' + k, [seul1('ac', 'E'), 'une source de tension']])),
  ...Object.fromEntries(
    ['ecPTC', 'ecRTD', 'ecSTR', 'ecMR', 'ecBAL'].map(k => ['m_' + k, [seul1('resistor', 'R'), 'une résistance']]),
  ),
  ...Object.fromEntries(['ecCVAR', 'ecCTRM', 'ecSCAP'].map(k => ['m_' + k, [seul1('capacitor', 'C'), 'un condensateur']])),
  m_ecLVAR: [seul1('inductor', 'L'), 'une bobine'],
};
for (const k in EQUIV) if (!T[k]?.dip) delete EQUIV[k];
const NONLIN = new Set(['diode', 'schottky', 'led', 'zener', 'npn', 'mos']),
  cleCalc = o => (o.t == 'ali' ? 'opampTriangle' : o.t == 'transfo' ? 'transformer' : VERS[o.t] || T[o.t].mim);
// 0 : dessin seulement ; 1 : calculable ; 2 : seulement dans l'outil des diodes et transistors
function calculable(o) {
  if (['fil', 'borne', 'masse0', 'K', 'Kt'].includes(o.t) || EQUIV[o.t]) return 1;
  const k = cleCalc(o);
  return NONLIN.has(k) ? 2 : k && MIM.supportsCircuitModel(k) ? 1 : 0;
}
const noteCalcul = o => {
  const t = T[o.t];
  if (!t.elec || (t.mim && !mports(t.mim).some(p => p[2] == 'electric'))) return '';
  if (o.t == 'm_netLabel') return '';
  const c = calculable(o);
  return `<p class="help">${
    c == 0
      ? '<b>Dessin seulement.</b> Ce composant n’entre pas dans les calculs.'
      : c == 2
        ? 'Se calcule dans « Circuit à diodes et transistors ».'
        : EQUIV[o.t]
          ? `Dans les calculs : ${EQUIV[o.t][1]}.`
          : o.t == 'transfo'
            ? 'Dans les calculs : transformateur parfait de rapport m = N₂/N₁ (1 si rien n’est écrit).'
            : ''
  }</p>`.replace('<p class="help"></p>', '');
};
