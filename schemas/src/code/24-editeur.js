/* ---------- Logique de l'éditeur ---------- */
const pro = (p, a, b) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
    t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l;
  return {
    t,
    l,
    d: Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / l,
    q: [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l],
  };
};
function onWire(p, min = 60) {
  let r = null;
  for (const f of vis())
    if (f.t == 'fil') {
      const w = wpts(f);
      for (let i = 1; i < w.length; i++) {
        const k = pro(p, w[i - 1], w[i]);
        if (k.d < 14 && k.l >= min && k.t > 0 && k.t < k.l && (!r || k.d < r.d)) r = { ...k, f, a: w[i - 1], b: w[i] };
      }
    }
  return r;
}
function wires(pts, src) {
  const q = pts.filter((p, i) => !i || !near(p, pts[i - 1], 0.6));
  if (q.length < 2) return [];
  const [a, b] = [q[0], q.at(-1)],
    o = mk('fil', { x: a[0], y: a[1], x2: b[0], y2: b[1], c: src.c, w: src.w, sol: src.sol });
  o.route = q.length == 2 ? 'direct' : near(q[1], [b[0], a[1]]) ? 'angle 1' : 'angle 2';
  return [o];
}
function cutWire(o) {
  // un dipôle posé sur un fil le coupe
  if (!T[o.t].dip) return;
  const e = [
    [o.x, o.y],
    [o.x2, o.y2],
  ];
  for (const f of doc.filter(f => f.t == 'fil')) {
    const w = wpts(f);
    for (let i = 1; i < w.length; i++) {
      const k = e.map(p => pro(p, w[i - 1], w[i]));
      if (k.every(q => q.d < 1 && q.t >= -1 && q.t <= q.l + 1) && len(o) > 5) {
        const [u, v] = k[0].t < k[1].t ? e : [e[1], e[0]];
        doc = doc.filter(q => q != f);
        doc.push(...wires([...w.slice(0, i), u], f), ...wires([v, ...w.slice(i)], f));
        return;
      }
    }
  }
}
function orient(o, k) {
  const L = Math.min(80, k.l),
    h = L / 2,
    t = Math.max(h, Math.min(k.l - h, grid ? Math.round(k.t / 10) * 10 : k.t)),
    u = [(k.b[0] - k.a[0]) / k.l, (k.b[1] - k.a[1]) / k.l];
  o.x = N(k.a[0] + u[0] * (t - h));
  o.y = N(k.a[1] + u[1] * (t - h));
  o.x2 = N(k.a[0] + u[0] * (t + h));
  o.y2 = N(k.a[1] + u[1] * (t + h));
}
function autoName(o) {
  // R, puis R_1 et R_2, puis R_3…
  const b = { R: 'R', Cc: 'C', L: 'L', E: 'E', K: 'K' }[o.t];
  if (!b || o.lab != b) return;
  const l = doc.filter(q => q != o && q.t == o.t),
    re = new RegExp('^' + b + '_\\{?(\\d+)\\}?$'),
    n = l
      .map(q => re.exec(q.lab))
      .filter(Boolean)
      .map(m => +m[1]),
    f = l.find(q => q.lab == b);
  if (f) {
    let i = 1;
    while (n.includes(i)) i++;
    f.lab = b + '_' + i;
    n.push(i);
  }
  if (n.length) {
    const k = Math.max(...n) + 1;
    o.lab = b + '_' + (k > 9 ? `{${k}}` : k);
  }
}
function settle(o) {
  // un solide lâché près d'un plan ou d'un sol s'y pose
  if (o.t != 'masse') return;
  for (const q of vis()) {
    let a, b;
    if (q.t == 'plan') {
      a = [q.x, q.y];
      b = [q.x + q.L, q.y - q.L * Math.tan(rad(q.a))];
    } else if (q.t == 'sol' && Math.abs(ang(q)) < 60) {
      a = [q.x, q.y];
      b = [q.x2, q.y2];
    } else continue;
    const k = pro([o.x, o.y], a, b),
      n = [(b[1] - a[1]) / k.l, -(b[0] - a[0]) / k.l],
      s = (o.x - a[0]) * n[0] + (o.y - a[1]) * n[1];
    if (k.t > 0 && k.t < k.l && s > 0 && Math.abs(s - o.h / 2) < 18) {
      const old = anch(o),
        nx = k.q[0] + (n[0] * o.h) / 2,
        ny = k.q[1] + (n[1] * o.h) / 2,
        f = follow([[o.x, o.y]], new Set([o.id]));
      applyF(f, nx - o.x, ny - o.y);
      o.x = nx;
      o.y = ny;
      o.r = ((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + 360) % 360;
      return;
    }
  }
}
function contact(o) {
  for (const q of vis()) {
    let a, b;
    if (q.t == 'plan') {
      a = [q.x, q.y];
      b = [q.x + q.L, q.y - q.L * Math.tan(rad(q.a))];
    } else if (q.t == 'sol') {
      a = [q.x, q.y];
      b = [q.x2, q.y2];
    } else continue;
    const k = pro([o.x, o.y], a, b),
      n = [(b[1] - a[1]) / k.l, -(b[0] - a[0]) / k.l],
      s = (o.x - a[0]) * n[0] + (o.y - a[1]) * n[1];
    if (n[1] < -0.1 && k.t > 0 && k.t < k.l && Math.abs(s - (o.h || o.d) / 2) < 2)
      return { q: k.q, n, a: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }
}
const forces = o => {
  const c = contact(o),
    B = T[o.t].box(o);
  return doc.filter(v => {
    if (v.t != 'vec') return false;
    const [x, y] = l2(o, v.x, v.y);
    return x >= B[0] - 1 && x <= B[0] + B[2] + 1 && y >= B[1] - 1 && y <= B[1] + B[3] + 1;
  });
};
function bilan(o) {
  const has = forces(o).map(v => v.lab),
    add = (x, y, dx, dy, lab, c, side) => {
      if (!has.includes(lab) && Math.hypot(dx, dy) > 1)
        doc.push(mk('vec', { x: N(x), y: N(y), x2: N(x + dx), y2: N(y + dy), lab, c, side: !!side }));
    },
    P = 90;
  add(o.x, o.y, 0, P, '\\vec{P}', '#c62828', 1);
  const k = contact(o),
    te = [];
  for (const q of vis())
    if (['corde', 'ressort', 'filp'].includes(q.t)) {
      const g = q.t == 'filp' && gfil(q),
        A = [q.x, q.y],
        B = [q.x2, q.y2];
      for (const [p, to] of [
        [A, g && g.c ? g.T1 : B],
        [B, g && g.c ? g.T2 : A],
      ])
        if (anch(o).some(z => near(z, p, 3))) {
          const l = Math.hypot(to[0] - p[0], to[1] - p[1]) || 1;
          te.push({ p, u: [(to[0] - p[0]) / l, (to[1] - p[1]) / l], r: q.t == 'ressort' });
        }
    }
  for (const t of te) t.m = k ? 30 : te.length == 1 && t.u[1] < -0.95 ? P : Math.max(30, -t.u[1] * P);
  if (k) {
    let F = [0, P];
    for (const t of te) F = [F[0] + t.u[0] * t.m, F[1] + t.u[1] * t.m];
    const N0 = Math.max(0, -(F[0] * k.n[0] + F[1] * k.n[1])),
      x = -F[0] - k.n[0] * N0,
      y = -F[1] - k.n[1] * N0;
    add(...k.q, k.n[0] * N0, k.n[1] * N0, '\\vec{N}', '#1d4fc4');
    add(...k.q, x, y, '\\vec{T}', '#2e7d32');
  }
  const n = te.length;
  te.forEach((t, i) =>
    add(
      ...t.p,
      t.u[0] * t.m,
      t.u[1] * t.m,
      (t.r ? '\\vec{F}' : '\\vec{T}') + (n > 1 ? `_${i + 1}` : t.r ? '_r' : '_f'),
      '#6a3fa0',
    ),
  );
  props();
  commit();
  say(
    k || n
      ? 'Bilan ajouté, à vérifier : solide supposé à l’équilibre, tensions de longueur indicative.'
      : 'Poids ajouté. Posez le solide sur un support ou attachez un fil pour les autres forces.',
  );
}
