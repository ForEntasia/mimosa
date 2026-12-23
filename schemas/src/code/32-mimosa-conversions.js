/* ---------- Conversions ---------- */
function enTex(s) {
  s = String(s || '').trim();
  if (!s) return '';
  const f = (t, A, B, m) =>
    t.replace(new RegExp('[' + A + ']+', 'g'), q => m + '{' + [...q].map(c => B[A.indexOf(c)]).join('') + '}');
  let t = f(f(s, IN0, IN1, '_'), EX0, EX1, '^').replace(/([_^])\{(.)\}/g, '$1$2');
  return /^[\p{L}∞−+-]{1,2}([_^](\{[^}]*\}|.))*['’]?$/u.test(t) ||
    /^[\p{L}]([_^](\{[^}]*\}|.))*(\s*[=·/+−-]\s*[\p{L}\d,.]([_^](\{[^}]*\}|.))*)+$/u.test(t)
    ? t.replace(/_\{?([a-zéè]{2,})\}?/g, '_\\text{$1}')
    : t
        .split(/([_^](?:\{[^}]*\}|.))/)
        .map((q, i) => (i % 2 ? q : q && `\\text{${q}}`))
        .join('');
}
const enClair = s =>
  String(s || '')
    .replace(/\\(?:text|mathrm|underline|vec|bar|dot)\s*\{([^{}]*)\}/g, '$1')
    .replace(/\\([a-zA-Z]+) ?/g, (_, n) => SY[n] || '')
    .replace(/[{}$]/g, '')
    .trim();
const logique = k => {
  const q = MIM.mountSymbols.get(k);
  return q.family == 1 && q.ports.length && q.ports.every(p => p[2] == 'signal');
};
const montElec = d =>
  d.nodes.every(n => n.key != 'opticStudy') &&
  !d.guides &&
  d.links.every(l => {
    const a = d.nodes.find(n => n.id == l.a.id),
      b = d.nodes.find(n => n.id == l.b.id),
      k = MIM.mountPort(a, l.a.port).kind;
    return !l.mark && (k == 'electric' || (k == 'signal' && logique(a.key) && logique(b.key)));
  });
const PROPRES = ['id', 'key', 'x', 'y', 'turn', 'angle', 'label', 'value', 'flipX', 'flipY', 'scale', 'labelSide', 'note'];
const ALIM = ['opamp', 'opampTriangle', 'opampEuropeanPlus'];
// Bornes d'une pièce dans l'ordre de Mimosa (l'ALI d'ici range les siennes de haut en bas)
const bornesDe = o => (o.t == 'ali' ? ALIS(o).map(i => anch(o)[i]) : anch(o));
function piece(n, ox = 0, oy = 0) {
  const at = p => [N(p.x * ME + ox), N(p.y * ME + oy)],
    t = 'm_' + n.key,
    ind = /^([RCLUVIEuivDQ])([A-Z]{1,2}|[a-z]|\d{1,2}|th|eq|charge)$/.exec(n.label || ''),
    lab =
      ind && MIM.mountSymbols.get(n.key).family < 2
        ? `${ind[1]}_{${ind[2].length > 2 ? `\\text{${ind[2]}}` : ind[2]}}`
        : enTex(n.label),
    val = String(n.value ?? ''),
    nat = NATIF[n.key],
    a = MIM.mountAngle(n);
  if (n.natif) {
    const [t, p] = n.natif,
      x = N(n.x * ME + ox),
      y = N(n.y * ME + oy);
    return [mk(t, { ...p, x, y, ...(t == 'axe' ? { x2: N(p.x2 * ME + ox), y2: y } : {}) })];
  }
  if (['junction', 'corner', 'node', 'looseEnd'].includes(n.key))
    return lab ? [mk('borne', { x: N(n.x * ME + ox), y: N(n.y * ME + oy), lab, lo: '0:14,0' })] : [];
  if (n.key == 'annotation')
    return [
      mk('texte', {
        x: N((n.x - Math.min(60, (n.label || '').length * 3.2)) * ME + ox),
        y: N(n.y * ME + oy),
        txt: n.label || '',
        z: 16,
      }),
    ];
  if (n.key == 'earth') {
    const p = at(MIM.mountPort(n, 0));
    return [mk('masse0', { x: p[0], y: p[1], r: (a + 360) % 360 })];
  }
  if (nat || T[t].dip) {
    let [p, q] = [0, 1].map(i => at(MIM.mountPort(n, i)));
    if (n.key == 'battery') [p, q] = [q, p];
    const o = mk(nat || t, { x: p[0], y: p[1], x2: q[0], y2: q[1], lab, val, vv: !!val && !lab.includes(val) });
    if (n.key == 'closed') o.ferme = true;
    if (n.realModel) o.rm = JSON.stringify(n.realModel);
    return [o];
  }
  if (ALIM.includes(n.key) && (n.scale || 1) == 1) {
    // un miroir gauche-droite = un demi-tour et un miroir haut-bas
    const inv = (n.key == 'opampEuropeanPlus') ^ !!n.flipY ^ !!n.flipX;
    return [
      mk('ali', {
        x: N(n.x * ME + ox),
        y: N(n.y * ME + oy),
        r: (((a + (n.flipX ? 180 : 0)) % 360) + 360) % 360,
        inv: !!inv,
        eu: n.key != 'opampTriangle',
        lab: /^ALI$/i.test(n.label || '') ? '' : lab,
        rm: n.realModel ? JSON.stringify(n.realModel) : '',
      }),
    ];
  }
  const ex = Object.fromEntries(Object.entries(n).filter(([k]) => !PROPRES.includes(k)));
  const pc = mk(t, {
    x: N(n.x * ME + ox),
    y: N(n.y * ME + oy),
    r: ((a % 360) + 360) % 360,
    lab,
    ...(val ? { val } : {}),
    z: 100 * (n.scale || 1),
    fx: !!n.flipX,
    fy: !!n.flipY,
    ex: Object.keys(ex).length ? JSON.stringify(ex) : '',
  });
  return [pc];
}
function filsDe(p, o = {}) {
  const l = [],
    q = p.filter((a, i) => !i || !near(a, p[i - 1], 0.6));
  for (let i = 1; i < q.length;) {
    const a = q[i - 1],
      b = q[i],
      c = q[i + 1],
      h = Math.abs(a[1] - b[1]) < 0.6,
      v = Math.abs(a[0] - b[0]) < 0.6;
    if (c && ((h && Math.abs(b[0] - c[0]) < 0.6) || (v && Math.abs(b[1] - c[1]) < 0.6))) {
      l.push(mk('fil', { x: a[0], y: a[1], x2: c[0], y2: c[1], route: h ? 'angle 1' : 'angle 2', ...o }));
      i += 2;
    } else {
      l.push(mk('fil', { x: a[0], y: a[1], x2: b[0], y2: b[1], route: 'direct', ...o }));
      i++;
    }
  }
  return l;
}
// Fils d'un même réseau qui se recouvrent : un seul trait, et un point là où ils se séparent.
function fondre(L, bornes) {
  const net = [],
    out = [],
    k = p => N(p[0]) + ',' + N(p[1]);
  for (const e of L) {
    let g = net.find(g => g.r == e.r);
    if (!g) net.push((g = { r: e.r, p: [] }));
    g.p.push(e.p);
  }
  for (const g of net) {
    const V = new Map();
    for (const p of g.p) for (const q of p) V.set(k(q), q);
    const adj = new Map(),
      lie = (a, b) => {
        for (const [x, y] of [
          [a, b],
          [b, a],
        ]) {
          if (!adj.has(x)) adj.set(x, new Set());
          adj.get(x).add(y);
        }
      };
    for (const p of g.p)
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1],
          b = p[i],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (l < 0.6) continue;
        const c = [...V.values()]
          .map(q => ({ q, m: pro(q, a, b) }))
          .filter(q => q.m.d < 0.6 && q.m.t > -0.6 && q.m.t < q.m.l + 0.6)
          .sort((x, y) => x.m.t - y.m.t)
          .map(q => k(q.q))
          .filter((q, i, z) => q != z[i - 1]);
        for (let j = 1; j < c.length; j++) lie(c[j - 1], c[j]);
      }
    const stop = q => adj.get(q).size != 2 || bornes.has(q),
      vu = new Set(),
      suit = (a, b) => {
        const l = [a];
        for (;;) {
          vu.add(a + '|' + b).add(b + '|' + a);
          l.push(b);
          if (stop(b)) break;
          const n = [...adj.get(b)].find(q => q != a);
          if (vu.has(b + '|' + n)) break;
          a = b;
          b = n;
        }
        return l;
      };
    for (const f of [stop, () => true])
      for (const a of adj.keys())
        if (f(a))
          for (const b of adj.get(a))
            if (!vu.has(a + '|' + b)) {
              const c = suit(a, b).map(q => V.get(q));
              out.push(
                ...filsDe(
                  c.filter(
                    (q, i) =>
                      !i ||
                      i == c.length - 1 ||
                      Math.abs((q[0] - c[i - 1][0]) * (c[i + 1][1] - q[1]) - (q[1] - c[i - 1][1]) * (c[i + 1][0] - q[0])) > 0.5 ||
                      (q[0] - c[i - 1][0]) * (c[i + 1][0] - q[0]) + (q[1] - c[i - 1][1]) * (c[i + 1][1] - q[1]) < 0,
                  ),
                ),
              );
            }
  }
  return out;
}
function unir(d, sorte) {
  const p = new Map(),
    f = i => {
      while (p.has(i)) i = p.get(i);
      return i;
    },
    K2 = r => r.id + ':' + r.port;
  for (const l of d.links) {
    if (
      sorte &&
      MIM.mountPort(
        d.nodes.find(n => n.id == l.a.id),
        l.a.port,
      ).kind != sorte
    )
      continue;
    const a = f(K2(l.a)),
      b = f(K2(l.b));
    if (a != b) p.set(a, b);
  }
  return r => f(K2(r));
}
function pieces(d, ox = 0, oy = 0) {
  const w = [],
    E = [],
    un = unir(d),
    bornes = new Set(),
    l = d.nodes.flatMap(n => {
      const q = piece(n, ox, oy),
        o = q[0],
        p = mports(n.key).map((_, i) => {
          const p = MIM.mountPort(n, i);
          return [N(p.x * ME + ox), N(p.y * ME + oy)];
        });
      // Nos symboles ont parfois des bornes plus proches : un bout de fil prolonge celles de Mimosa.
      if (o && !T[o.t].seg && (o.t == 'ali' || VRAI[T[o.t].mim]))
        bornesDe(o).forEach((a, i) => {
          const b = [N(a[0]), N(a[1])];
          if (!near(b, p[i], 0.6)) E.push({ r: un({ id: n.id, port: i }), p: [p[i], b] });
          p[i] = b;
        });
      for (const a of p) bornes.add(a.join());
      return q;
    });
  for (const k of d.links) {
    if (k.rigid) continue;
    const a = MIM.mountPort(
        d.nodes.find(n => n.id == k.a.id),
        k.a.port,
      ),
      p = (MIM.mountLinkPath(k, d) || []).map(([x, y]) => [N(x * ME + ox), N(y * ME + oy)]);
    if (p.length < 2) continue;
    if (a.kind == 'electric' || montElec(d)) E.push({ r: un(k.a), p });
    else if (Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) > 2 || p.length > 2)
      w.push(
        mk('liaison', {
          x: p[0][0],
          y: p[0][1],
          x2: p.at(-1)[0],
          y2: p.at(-1)[1],
          k: KL[a.kind] || 'signal',
          fl: ['optical', 'signal'].includes(a.kind),
          pts: p
            .slice(1)
            .map(q => N(q[0] - p[0][0]) + ',' + N(q[1] - p[0][1]))
            .join(' '),
        }),
      );
  }
  return [...fondre(E, bornes), ...w, ...l];
}
// Deux dessins ont-ils les mêmes connexions ? Un fil qui longe une borne pourrait en créer une de trop.
const reseaux = (d, pile) =>
  MIM.numberCircuit(d)
    .networks.map(n =>
      n.pins
        .filter(q => !['junction', 'corner', 'node', 'earth', 'netLabel'].includes(q.node.key))
        .map(q =>
          q.node.key == 'battery'
            ? 'cellSupply:' + (1 - q.port)
            : (ALIM.includes(q.node.key) ? 'ali' : q.node.key) + ':' + q.port,
        )
        .sort()
        .join(),
    )
    .filter(Boolean)
    .sort()
    .join('/') +
  '#' +
  (() => {
    const f = unir(d, 'signal'),
      m = new Map();
    for (const n of d.nodes)
      mports(n.key).forEach((q, port) => {
        if (q[2] == 'signal') {
          const r = f({ id: n.id, port });
          m.set(r, [...(m.get(r) || []), n.key + ':' + port]);
        }
      });
    return [...m.values()]
      .map(l => l.sort().join())
      .sort()
      .join('/');
  })();
const fidele = (d, l) => {
  try {
    return reseaux(d) == reseaux(circuit(l));
  } catch (_) {
    return false;
  }
};
function montage(d) {
  const l = montElec(d) ? pieces(d) : null;
  return l && fidele(d, l) ? l : [mk('mont', { mj: JSON.stringify(d) })];
}
let mid = 0;
let FICHE = null;
function modele(b) {
  FICHE = b.t;
  const l = montage(MIM.instantiateMount(b.t, () => 'p' + ++mid)),
    g = [doc, assist];
  if (b.valeurs) for (const o of l) if (o.val) o.vv = false;
  for (const o of l) if (o.t == 'ali') o.eu = false;
  try {
    doc = l;
    assist = true;
    for (const a of alertes()) if (a.ali) a.ali.cmp = true;
  } finally {
    [doc, assist] = g;
  }
  return l;
}
const b2 = t => (t.valeurs ? 'des valeurs d’exemple sont déjà saisies. Changez-les dans les réglages de chaque composant.' : '');
const fiche = () => {
  const t = FICHE && { ...FICHE, ...ficheOpt(FICHE) };
  if (!t || !doc.length) return '';
  const q = [
    ['Principe', t.purpose],
    ['Loi', t.law],
    ['À savoir', t.notes],
    ['Exemple', t.example],
    ['Hypothèses', t.assumption],
    ['Attention', t.warning],
    ['Valeurs', b2(t)],
  ].filter(p => p[1]);
  return `<div class="fiche"><h2>${esc(t.name)}</h2>${q.map(p => `<p><b>${p[0]} :</b> ${esc(p[1])}</p>`).join('')}</div>`;
};
function tard() {
  document.querySelectorAll('svg[data-tard]').forEach(s => {
    if (s.closest('details:not([open])') || s.closest('[hidden]')) return;
    s.outerHTML = thumb(s.dataset.tard);
  });
}
// Avant de séparer, chaque étude d'optique devient autonome : elle garde ses réglages et reste calculée.
function detacher(d0) {
  const d = structuredClone(d0);
  for (const n of [...d.nodes]) {
    if (!n.study) continue;
    if (n.study.refs) {
      const [L, O] = n.study.refs.map(i => d.nodes.find(q => q.id == i));
      if (!L || !O || L.turn || L.angle) continue;
      // lentille et objet : nos propres objets tracent les rayons en direct
      L.natif = ['lentille', { f: N(L.optics.focal * ME), h: 200, F: "F'", O: 'O' }];
      O.natif = ['objet', { h: N((O.optics?.height ?? 24) * ME) }];
      const A = d.nodes.filter(q => q.key == 'opticalAxisPoint').map(q => q.x),
        x1 = Math.min(...A, O.x - 40, L.x - 200),
        x2 = Math.max(...A, ...d.nodes.map(q => q.x), L.x + 200);
      Object.assign(n, { natif: ['axe', { x2 }], x: x1, y: L.y });
      d.nodes = d.nodes.filter(q => q.key != 'opticalAxisPoint');
      d.links = d.links.filter(k => [k.a.id, k.b.id].every(i => d.nodes.some(q => q.id == i)));
    } else {
      const { key, params } = MIM.resolveOpticalStudy(n.study, d.nodes);
      n.study = { key, params: Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])) };
    }
  }
  return d;
}
function decomposer(o) {
  if (o?.t != 'mont' || !o.mj) return;
  const l = pieces(detacher(montLu(o.mj)), o.x, o.y),
    k = o.z / 100;
  if (k != 1)
    for (const q of l) {
      q.x = o.x + (q.x - o.x) * k;
      q.y = o.y + (q.y - o.y) * k;
      if (T[q.t].seg) {
        q.x2 = o.x + (q.x2 - o.x) * k;
        q.y2 = o.y + (q.y2 - o.y) * k;
      } else if ('z' in q && q.t != 'texte') q.z *= k;
      if (q.t == 'liaison')
        q.pts = pp(q)
          .map(p => p.map(v => N(v * k)).join(','))
          .join(' ');
    }
  doc = doc.filter(q => q != o);
  doc.push(...l);
  sel = new Set(l.map(q => q.id));
  props();
  commit();
  say('Pièces séparées. Les figures calculées gardent leurs réglages : cliquez dessus pour les changer.', 5000);
}
function deMimosa(j) {
  if (!j || typeof j != 'object' || Array.isArray(j) || j.objets) return j;
  const m = [],
    vu = q => {
      if (!q || typeof q != 'object') return;
      if (
        Array.isArray(q.nodes) &&
        Array.isArray(q.links) &&
        q.nodes.length &&
        q.nodes.every(n => MIM.mountSymbols.get(n?.key)?.domain == 'physics')
      ) {
        m.push(q);
        return;
      }
      for (const k in q) vu(q[k]);
    };
  vu(j);
  if (!m.length) throw Error('Aucun schéma de physique dans ce fichier.');
  let y = 0;
  const l = [];
  for (const q of m) {
    const p = montage(MIM.validateMount(q)),
      b = bb(p),
      dy = snap(y - b[1]);
    for (const o of p) {
      o.y += dy;
      if (T[o.t].seg) o.y2 += dy;
    }
    y = b[3] + dy + 80;
    l.push(...p);
  }
  return { version: FORMAT, objets: l };
}
// 4k7 → 4.7k, 2R2 → 2.2
const lisible = v =>
  String(v ?? '')
    .trim()
    .replace(
      /^(\d+)([kKMGmµμunpRΩ])(\d+)(\s*(?:Ω|ohms?|F|H|V|A)?)$/,
      (_, a, p, b, u) => `${a}.${b}${/[RΩ]/.test(p) ? '' : p}${u}`,
    );
/* Circuit dessiné ici → réseau que lisent les outils de Mimosa */
function circuit(l = vis(), eq = false) {
  const E = l.filter(o => T[o.t].elec),
    P = [],
    id = p => {
      let i = P.findIndex(q => near(q, p));
      if (i < 0) i = P.push([...p]) - 1;
      return i;
    },
    pins = E.map(o => ({ o, p: anch(o).map(id) })),
    par = P.map((_, i) => i),
    find = i => (par[i] == i ? i : (par[i] = find(par[i]))),
    un = (a, b) => (par[find(a)] = find(b));
  for (const e of pins)
    if (e.o.t == 'fil') {
      un(e.p[0], e.p[1]);
      const w = wpts(e.o);
      P.forEach((p, i) => {
        for (let k = 1; k < w.length; k++) {
          const q = pro(p, w[k - 1], w[k]);
          if (q.d < 1.5 && q.t >= 0 && q.t <= q.l) {
            un(i, e.p[0]);
            break;
          }
        }
      });
    }
  const nodes = [],
    links = [],
    prem = new Map(),
    pose = (o, key, ports) => {
      const n = {
        id: 'o' + o.id,
        key,
        x: 60 + (nodes.length % 20) * 90,
        y: 60 + Math.floor(nodes.length / 20) * 90,
        turn: 0,
        label: enClair(o.lab).slice(0, 60),
      };
      let v = lisible(o.val);
      if (!v && /^\d/.test(n.label)) {
        v = n.label;
      }
      if (v) n.value = v.slice(0, 60);
      if (o.rm)
        try {
          n.realModel = JSON.parse(o.rm);
        } catch (_) {}
      Object.assign(n, extra(o));
      nodes.push(n);
      ports.forEach((i, port) => {
        const so = mports(key)[port]?.[2];
        if (i == null || (so != 'electric' && so != 'signal')) return;
        const r = find(i) + so,
          a = { id: n.id, port };
        let c = prem.get(r);
        if (!c) return void prem.set(r, a);
        if (c.id == a.id) {
          const j = { id: 'j' + r, key: so == 'signal' ? 'bus' : 'junction', x: 30, y: 30, turn: 0, label: '' };
          nodes.push(j);
          links.push({ id: 'l' + links.length, a: c, b: { id: j.id, port: 0 } });
          prem.set(r, (c = { id: j.id, port: 0 }));
        }
        links.push({ id: 'l' + links.length, a: c, b: a });
      });
    };
  const nb2 = pins.filter(e => e.o.t == 'borne').map(e => e.o.lab);
  for (const { o, p } of pins) {
    const t = T[o.t];
    if (o.t == 'fil') continue;
    if (o.t == 'masse0') pose({ ...o, lab: '' }, 'earth', p);
    else if (o.t == 'borne') {
      if (o.lab && nb2.filter(q => q == o.lab).length == 1) pose(o, 'netLabel', p);
    } else if (o.t == 'ali') pose(o, 'opampTriangle', o.inv ? [p[1], p[0], p[2]] : p);
    else if (eq && EQUIV[o.t]) {
      const x = P.push([NaN, NaN]) - 1,
        q = i => (i == 'x' ? x : p[i]);
      par.push(x);
      EQUIV[o.t]
        [0](o)
        .forEach(([key, lab, val, a, b], i) =>
          pose({ ...o, id: o.id + (i ? 'x' : ''), lab, val, ex: '', rm: '' }, key, [q(a), q(b)]),
        );
    } else if (o.t == 'transfo')
      pose({ ...o, lab: o.lab || 'm', val: o.val || '1' }, 'transformer', o.opp ? [p[0], p[1], p[3], p[2]] : p);
    else if (o.t == 'K') pose(o, o.ferme ? 'closed' : 'open', p);
    else if (t.mim) pose(o, t.mim, p);
    else if (o.t == 'Kt') pose(o, o.etat == 'fermé' ? 'closed' : 'open', p);
    else if (VERS[o.t]) pose({ ...o, lab: o.t == 'Z' ? o.lab || o.in : o.lab }, VERS[o.t], p);
  }
  for (const o of l)
    if (o.t == 'mont' && o.mj) {
      const d = montLu(o.mj),
        f = i => 'm' + o.id + '_' + i;
      for (const n of d.nodes)
        if (mports(n.key).some(p => p[2] == 'electric' || p[2] == 'signal')) nodes.push({ ...n, id: f(n.id) });
      for (const k of d.links)
        if (
          ['electric', 'signal'].includes(
            MIM.mountPort(
              d.nodes.find(n => n.id == k.a.id),
              k.a.port,
            ).kind,
          )
        )
          links.push({ id: f(k.id), a: { ...k.a, id: f(k.a.id) }, b: { ...k.b, id: f(k.b.id) } });
    }
  return MIM.validateMount({ nodes, links });
}
