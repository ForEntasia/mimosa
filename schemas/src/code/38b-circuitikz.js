/* ---------- CircuiTikZ : le circuit en composants LaTeX, modifiable à la main ---------- */
const CTZ = {
  R: 'R',
  Cc: 'C',
  L: 'L',
  E: 'vsource',
  J: 'isource',
  pile: 'battery1',
  Di: 'Do',
  lampe: 'lamp',
  V: 'rmeter,t=V',
  Am: 'rmeter,t=A',
  mot: 'rmeter,t=M',
  Rv: 'vR',
  Z: 'generic',
  m_ac: 'sV',
  m_led: 'leDo',
  m_zener: 'zDo',
  m_schottky: 'sDo',
  m_photo: 'pDo',
  m_polarcap: 'eC',
  m_fuse: 'fuse',
  m_ntcResistor: 'thRn',
  m_ecPTC: 'thRp',
  m_photoresistor: 'phR',
  m_ecMOV: 'varistor',
  m_crystal: 'piezoelectric',
};
const NTZ = {
  m_npn: ['npn', 'B C E'],
  m_pnp: ['pnp,yscale=-1', 'B E C'],
  m_ecNMOS: ['nigfete', 'G D S'],
  m_mos: ['nigfete', 'G D S'],
  m_ecPMOS: ['pigfete,yscale=-1', 'G S D'],
};
// signes que LaTeX ne lit pas directement
const UNI = new Map([
    ...Object.entries(SY)
      .filter(e => [...e[1]].length == 1 && e[1].charCodeAt(0) > 127)
      .reverse()
      .map(([k, v]) => [v, `\\${k} `]),
    ['−', '-'],
    ['µ', '\\mu '],
    ['′', "'"],
    ['°', '^{\\circ}'],
  ]),
  texSur = s =>
    String(s)
      .replace(/\\text\{([^{}]*)\}/g, (_, t) => `\\text{${t.replace(/\\[a-zA-Z]+/g, q => `\\ensuremath{${q}}`)}}`)
      .replace(/[^\x00-\x7f\u00c0-\u017f’«»…–—]/g, c => (UNI.has(c) ? `\\ensuremath{${UNI.get(c).trim()}}` : '?'));
function getCircuitikz() {
  const l = vis().filter(o => T[o.t].elec),
    b = l.length ? bb(l) : [0, 0, 0, 0],
    // 0,25 cm par carreau, moins si le circuit dépasse la largeur d'une page
    U = Math.max(0.014, Math.min(0.025, 15 / Math.max(1, b[2] - b[0]))),
    n3 = v => String(+v.toFixed(3)),
    P = p => `(${n3((p[0] - b[0]) * U)},${n3((b[3] - p[1]) * U)})`,
    m = s => (s ? '$' + texSur(s) + '$' : ''),
    out = [],
    non = [];
  let k = 0;
  for (const o of l) {
    const t = o.t,
      a = [o.x, o.y],
      z = [o.x2, o.y2],
      lb = o.lab || (o.vv && o.val ? `\\text{${o.val}}` : '');
    if (t == 'fil') out.push(`\\draw ${wpts(o).map(P).join(' -- ')};`);
    else if (t == 'masse0') out.push(`\\draw ${P(a)} node[ground${o.r ? `,rotate=${n3(-o.r)}` : ''}] {};`);
    else if (t == 'borne' || t == 'm_terminalIn' || t == 'm_terminalOut') {
      const p = t == 'borne' ? a : anch(o)[0],
        d = t == 'm_terminalOut' ? 'right' : t == 'm_terminalIn' ? 'left' : 'above';
      out.push(`\\draw ${P(p)} node[ocirc${o.lab ? `,label={${d}:${m(o.lab)}}` : ''}] {};`);
    } else if (t == 'm_rail' || t == 'm_refV') {
      out.push(`\\draw ${P(anch(o)[0])} node[vcc] {${m(o.lab)}};`);
    } else if (t == 'K' || t == 'Kt' || CTZ[t]) {
      const s = t == 'K' ? (o.ferme ? 'ncs' : 'nos') : t == 'Kt' ? 'Tnigbt' : CTZ[t],
        g = o.conv == 'générateur',
        q = [
          s,
          lb && `l${o.side ? '_' : '^'}={${m(lb)}}`,
          o.u && `v${o.side ? '^' : '_'}${g ? '>' : '<'}={${m(o.u)}}`,
          o.i && `i>^={${m(o.i)}}`,
        ].filter(Boolean);
      out.push(`\\draw ${P(a)} to[${q.join(', ')}] ${P(z)};`);
    } else if (t == 'ali') {
      const n = 'A' + ++k,
        [e, f, s] = ALIS(o).map(i => anch(o)[i]);
      out.push(
        `\\node[op amp${o.inv ? ',noinv input up' : ''}${o.r ? `,rotate=${n3(-o.r)}` : ''},scale=0.8] (${n}) at ${P(a)} {${o.lab ? m(o.lab) : ''}};`,
        `\\draw ${P(e)} -- (${n}.-) ${P(f)} -- (${n}.+) ${P(s)} -- (${n}.out);`,
      );
    } else if (NTZ[t] && !o.fx && !o.fy) {
      const n = 'T' + ++k,
        [s, an] = NTZ[t],
        q = anch(o),
        c = an.split(' ');
      out.push(
        `\\node[${s}${o.r ? `,rotate=${n3(-o.r)}` : ''}] (${n}) at ${P([(q[0][0] + q[1][0] + q[2][0]) / 3, (q[1][1] + q[2][1]) / 2])} {};`,
        `\\draw ${c.map((x, i) => `${P(q[i])} -- (${n}.${x})`).join(' ')};`,
      );
      if (o.lab) out.push(`\\node[right] at (${n}.east) {${m(o.lab)}};`);
    } else if (T[t].dip) {
      non.push(T[t].n);
      out.push(`\\draw ${P(a)} to[generic${lb ? `, l={${m(lb)}}` : ''}] ${P(z)}; % ${T[t].n}`);
    } else {
      non.push(T[t].n);
      out.push(`% Non traduit : ${T[t].n} en ${P(a)}`);
    }
  }
  // points de connexion
  for (const c of nodes().matchAll(/cx="([-\d.]+)" cy="([-\d.]+)"/g)) out.push(`\\node[circ] at ${P([+c[1], +c[2]])} {};`);
  const reste = vis().filter(o => !T[o.t].elec).length;
  return {
    tex: `% Circuit exporté. Dans le préambule : \\usepackage{amsmath}\\usepackage[european,cuteinductors,straightvoltages]{circuitikz}\n\\begin{circuitikz}\n${out.join('\n')}\n\\end{circuitikz}\n`,
    non: [...new Set(non)],
    reste,
    n: l.length,
  };
}
