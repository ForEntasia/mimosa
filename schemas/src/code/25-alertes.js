/* ---------- Alertes physiques ---------- */
let assist = true,
  AL = [],
  ALIS = o => (o.t == 'ali' ? [o.inv ? 1 : 0, o.inv ? 0 : 1, 2] : null);
const SOURCES = new Set(['E', 'pile']);
function alertes() {
  if (!assist) return [];
  const r = [],
    E = vis().filter(o => T[o.t].elec),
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
  const deg = P.map(() => 0);
  pins.forEach(e => e.p.forEach(i => deg[i]++));
  for (const e of pins)
    if (e.o.t == 'fil') {
      un(e.p[0], e.p[1]);
      const w = wpts(e.o);
      P.forEach((p, i) => {
        if (e.p.includes(i)) return;
        for (let k = 1; k < w.length; k++) {
          const q = pro(p, w[k - 1], w[k]);
          if (q.d < 1.5 && q.t >= 0 && q.t <= q.l) {
            un(i, e.p[0]);
            deg[i] += 2;
            break;
          }
        }
      });
    }
  const g = pins.filter(e => e.o.t == 'masse0').map(e => e.p[0]);
  g.slice(1).forEach(i => un(i, g[0]));
  for (const e of pins)
    if (!['borne', 'masse0'].includes(e.o.t) && !(T[e.o.t].mim && !T[e.o.t].dip) && e.p.some(i => deg[i] > 1))
      e.p.forEach(i => {
        if (deg[i] < 2) r.push({ p: P[i], t: (e.o.t == 'fil' ? 'Extrémité de fil' : 'Borne') + ' non reliée.' });
      });
  const D2 = pins.filter(e => T[e.o.t].dip).map(e => ({ o: e.o, a: find(e.p[0]), b: find(e.p[1]) })),
    mid = o => [(o.x + o.x2) / 2, (o.y + o.y2) / 2],
    same = (x, y) => (x.a == y.a && x.b == y.b) || (x.a == y.b && x.b == y.a),
    cnt = n =>
      D2.filter(d => d.a == n || d.b == n).length +
      pins.filter(e => (e.o.t == 'ali' || (T[e.o.t].mim && !T[e.o.t].dip)) && e.p.some(i => find(i) == n)).length;
  for (const d of D2) {
    if ((d.o.t == 'E' || d.o.t == 'pile') && d.a == d.b) r.push({ p: mid(d.o), t: 'Source de tension en court-circuit.' });
    if (d.a == d.b) continue;
    if (
      d.o.t == 'Am' &&
      D2.some(e => e != d && same(e, d) && !['Am', 'V'].includes(e.o.t) && (cnt(d.a) > 2 || cnt(d.b) > 2 || e.o.t == 'E'))
    )
      r.push({ p: mid(d.o), t: 'Ampèremètre en dérivation : il se place en série.' });
    if (
      d.o.t == 'V' &&
      !D2.some(e => e != d && same(e, d)) &&
      [d.a, d.b].some(n => cnt(n) == 2 && D2.filter(e => e.a == n || e.b == n).length == 2)
    )
      r.push({ p: mid(d.o), t: 'Voltmètre en série : il se place en dérivation.' });
  }
  // Entrée − reliée à la sortie, sans passer par l'entrée +, la masse ou un nœud à tension imposée
  const fixe = new Set(g.map(find));
  for (let k = 1; k && fixe.size;) {
    k = 0;
    for (const d of D2)
      if (SOURCES.has(d.o.t) && fixe.has(d.a) != fixe.has(d.b)) {
        fixe.add(d.a).add(d.b);
        k = 1;
      }
  }
  const multi = pins.filter(e => !T[e.o.t].dip && !['fil', 'borne', 'masse0'].includes(e.o.t));
  for (const e of multi) {
    const a = ALIS(e.o);
    if (!a || e.o.cmp) continue;
    const [m, p, s] = a.map(i => find(e.p[i]));
    if (!a.every(i => deg[e.p[i]] > 1) || m == s) continue;
    const vu = new Set([s]),
      f = [s];
    while (f.length && !vu.has(m)) {
      const n = f.pop(),
        va = q => {
          if (!vu.has(q) && q != p && (q == m || !fixe.has(q))) {
            vu.add(q);
            f.push(q);
          }
        };
      for (const d of D2)
        if (d.o.t != 'V') {
          if (d.a == n) va(d.b);
          else if (d.b == n) va(d.a);
        }
      for (const q of multi) if (q != e && q.p.some(i => find(i) == n)) q.p.forEach(i => va(find(i)));
    }
    if (!vu.has(m) || fixe.has(m))
      r.push({ p: [e.o.x, e.o.y], ali: e.o, t: 'ALI sans rétroaction sur l’entrée − : le régime linéaire n’est pas assuré.' });
  }
  for (const o of vis()) {
    if (o.t == 'cycle') {
      const c = cyc(o);
      if (c.err) r.push({ p: [o.x, o.y], t: c.err });
    }
    if (o.t == 'masse' && String(o.mu).trim()) {
      const c = coul(o);
      if (c && c.q > c.f * 1.001) r.push({ p: [o.x, o.y], t: `Équilibre impossible : T/N = ${nb(c.q)} dépasse f = ${nb(c.f)}.` });
    }
    if (o.t == 'bras' && o.eq) {
      const l = moms(o),
        S = l.reduce((s, m) => s + m.M, 0);
      if (l.length && Math.abs(S) > 0.01 * Math.max(...l.map(m => Math.abs(m.M))))
        r.push({ p: [o.x, o.y], t: `Pas d’équilibre en rotation : la somme des moments vaut ${nb(S)}.` });
    }
    if (o.t == 'sym' && symok(o) === false)
      r.push({
        p: [o.x, o.y],
        t: `Ce plan n’est pas un plan ${o.k == 'symétrie' ? 'de symétrie' : 'd’antisymétrie'} des sources.`,
      });
    if (o.t == 'diag' && o.kind != '(P,T)') {
      const c = dcalc(o);
      if (c.e) r.push({ p: [o.x, o.y], t: c.e });
    }
    if (o.t == 'mur' && !murc(o)) r.push({ p: [o.x, o.y], t: 'Paroi : aucune couche comprise. Exemple : 0,2 ; 1,7 | béton.' });
    if (o.t == 'young' && o.N > 1 && (ifr(o) / o.Hy) * o.h < 5)
      r.push({ p: [o.x, o.y], t: 'Franges trop serrées pour être visibles : augmentez D ou réduisez a.' });
    if (o.t == 'reseau') {
      const l = ordres(o);
      if (!l.length) r.push({ p: [o.x, o.y], t: 'Réseau : longueurs d’onde non comprises.' });
      else if (!l.some(q => q.p))
        r.push({ p: [o.x, o.y], t: 'Réseau : aucun ordre autre que 0 n’existe avec ce pas (|sin θ| dépasserait 1).' });
    }
    if (o.t == 'niveaux') {
      const q = nivl(o);
      if (q.e.length) r.push({ p: [o.x, o.y], t: `Niveaux : ligne ${q.e[0]} non comprise.` });
      if (q.t.some(t => !q.n[t.a - 1] || !q.n[t.b - 1]))
        r.push({ p: [o.x, o.y], t: 'Une transition désigne un niveau qui n’existe pas.' });
    }
    if (o.t == 'chrono') {
      const q = chl(o).find(q => q.i);
      if (q) r.push({ p: [o.x, o.y], t: `Chronogrammes : ligne ${q.i} non comprise.` });
    }
    if (o.t == 'hach' && hac(o).d / 2 > o.I)
      r.push({
        p: [o.x, o.y],
        t: 'Hacheur : l’ondulation dépasse le courant moyen, la conduction n’est plus continue. Le tracé n’est plus valable.',
      });
    if (o.t == 'traj' && !tj(o)) r.push({ p: [o.x, o.y], t: 'Trajectoire : équation ou durée non comprise.' });
    if (o.t == 'machine') {
      const m = mach(o);
      if (m.e) m.e.forEach(t => r.push({ p: [o.x, o.y], t }));
    }
    if (o.t == 'rails' && railS(o).faux)
      r.push({
        p: [o.x, o.y],
        t: 'Loi de Lenz non respectée : ce courant pousserait la tige au lieu de la freiner. Inversez-le.',
      });
    if (o.t == 'cycle') {
      const W = travail(o),
        m = vis().filter(q => q.t == 'machine' && Number.isFinite(sci(q.W)));
      if (W && m.length == 1 && sci(m[0].W) && Math.sign(W) != Math.sign(sci(m[0].W)))
        r.push({
          p: [o.x, o.y],
          t: `Le cycle est parcouru dans le sens ${W < 0 ? 'moteur (W < 0)' : 'récepteur (W > 0)'}, mais la machine reçoit W ${W < 0 ? 'positif' : 'négatif'}.`,
        });
    }
    if (o.t == 'prisme' || o.t == 'lame' || o.t == 'dioptre') {
      if ((o.n ?? o.n1) < 1 || (o.n2 ?? 1) < 1)
        r.push({ p: [o.x, o.y], t: 'Indice inférieur à 1 pour un milieu transparent usuel.' });
    }
    if (o.t == 'graphe') {
      for (const q of glines(o))
        if (q.k == 'err') r.push({ p: [o.x, o.y], t: `Graphe, ligne ${q.i + 1} non comprise : « ${q.raw} ».` });
      if (!String(o.X).trim() || !String(o.Y).trim()) r.push({ p: [o.x, o.y], t: 'Un axe du graphe n’a pas de nom.' });
    }
    if (o.t == 'image' && !o.lic) r.push({ p: [o.x, o.y], t: 'Image sans licence indiquée.' });
  }
  const nom = new Map();
  for (const o of vis())
    if (T[o.t].dip && /_/.test(o.lab)) {
      const k = o.t + o.lab;
      if (nom.has(k)) r.push({ p: mid(o), t: `Deux composants portent le même nom : ${o.lab}.` });
      nom.set(k, 1);
    }
  return r;
}
function mach(o) {
  const n = k => {
      const t = String(o[k]).trim();
      return t === '' ? null : parseFloat(t.replace(',', '.').replace('−', '-'));
    },
    [W, a, b, Tc, Tf] = ['W', 'Qc', 'Qf', 'Tc', 'Tf'].map(n),
    e = [],
    i = [];
  if ([W, a, b].every(Number.isFinite)) {
    const m = Math.max(Math.abs(W), Math.abs(a), Math.abs(b)) || 1;
    if (Math.abs(W + a + b) > 0.01 * m) e.push(`Premier principe non vérifié : W + Qc + Qf = ${nb(W + a + b)} J au lieu de 0.`);
    if (W < 0 && a > 0)
      i.push(`Moteur, rendement ${nb((-W / a) * 100)} %` + (Tc > 0 && Tf > 0 ? ` (Carnot : ${nb((1 - Tf / Tc) * 100)} %)` : ''));
    else if (W > 0 && b > 0) i.push(`Récepteur : efficacité ${nb(-a / W)} en pompe à chaleur, ${nb(b / W)} en réfrigérateur`);
  }
  if (Tc > 0 && Tf > 0 && Tf >= Tc) e.push('Tc doit être plus grande que Tf.');
  if (W < 0 && [a, b].every(Number.isFinite) && a <= 0)
    e.push('Un moteur reçoit de la chaleur de la source chaude : Qc doit être positif.');
  if (W < 0 && a > 0 && b > 0) e.push('Un moteur rejette de la chaleur vers la source froide : Qf doit être négatif.');
  if ([a, b].every(Number.isFinite) && Tc > 0 && Tf > 0) {
    const s = a / Tc + b / Tf;
    if (s > 1e-3 * Math.max(Math.abs(a / Tc), Math.abs(b / Tf)))
      e.push(`Inégalité de Clausius non vérifiée : Qc/Tc + Qf/Tf = ${nb(s)} J/K, positif.`);
    else i.push(Math.abs(s) <= 1e-3 * Math.max(Math.abs(a / Tc), Math.abs(b / Tf)) ? 'Cycle réversible' : 'Cycle irréversible');
  }
  return { e, i };
}
function coul(o) {
  const l = forces(o),
    g = n => l.find(v => String(v.lab).replace(/\\vec|[{}\s]/g, '') == n),
    T0 = g('T'),
    N0 = g('N'),
    f = num(o.mu);
  return T0 && N0 && len(N0) > 1 ? { q: len(T0) / len(N0), f } : null;
}
function infos(o) {
  if (o.t == 'bras') {
    const l = moms(o),
      S = l.reduce((s, m) => s + m.M, 0),
      g = Math.max(1, ...l.map(m => Math.abs(m.M)));
    return l.length
      ? [
          ...l.map(
            m =>
              `${String(m.v.lab).replace(/\\vec\{([^}]*)\}/g, '$1') || 'Force ' + m.i} : bras ${nb(m.d)}, moment ${m.M > 0 ? '+' : ''}${nb(m.M)}${m.M ? (m.M > 0 ? ' (sens direct)' : ' (sens horaire)') : ''}`,
          ),
          `Somme : ${Math.abs(S) < 0.01 * g ? 'nulle, équilibre en rotation' : nb(S)}`,
        ]
      : ['Ajoutez des vecteurs force : leurs moments seront calculés.'];
  }
  if (o.t == 'filp') {
    const g = gfil(o);
    return [g.c ? `Longueur du fil : ${nb(g.L)}` : 'Posez une poulie entre les deux extrémités.'];
  }
  if (INFO.has(o.id)) return INFO.get(o.id);
  if (o.t == 'machine') return mach(o).i;
  if (o.t == 'cycle') {
    const W = travail(o);
    return W == null
      ? []
      : [`W reçu = ${nb(W)} (unités du graphe) : ${W < 0 ? 'moteur' : 'récepteur'}`, 'L’aire du cycle vaut |W|.'];
  }
  if (o.t == 'masse' || o.t == 'boule') {
    const f = forces(o);
    if (!f.length) return [];
    const x = f.reduce((s, v) => s + v.x2 - v.x, 0),
      y = f.reduce((s, v) => s + v.y2 - v.y, 0),
      n = Math.hypot(x, y);
    const cl = coul(o);
    return [
      ...(cl
        ? [
            `T/N = ${nb(cl.q)}${isFinite(cl.f) ? (cl.q <= cl.f * 1.001 ? ' ≤ f : pas de glissement' : ' > f : le solide glisse') : ''}`,
          ]
        : []),
      `${f.length} force${f.length > 1 ? 's' : ''}. Somme : ${n < 2 ? 'nulle, équilibre en translation' : `norme ${nb(n)}, angle ${nb((Math.atan2(-y, x) * 180) / Math.PI)}°`}`,
    ];
  }
  if (o.t == 'image') return [credit(o)];
  return [];
}
