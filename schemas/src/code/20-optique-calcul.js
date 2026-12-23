/* ---------- Optique ---------- */
let doc = [],
  showSol = true;
const vis = () => doc.filter(o => showSol || !o.sol);
const INFO = new Map(),
  nb = v => String(+(+v).toPrecision(3)).replace('.', ',').replace('-', '−');
function construct(o) {
  // images dans les conditions de Gauss : lentilles minces, ou miroir sphérique
  const inf = o.t == 'objinf',
    El = vis()
      .filter(l => (l.t == 'lentille' || l.t == 'mirsph') && !l.r && Math.abs(l.y - o.y) < 1 && l.x > o.x + 1)
      .sort((a, b) => a.x - b.x);
  INFO.delete(o.id);
  if (!El.length) return '';
  const L = El[0],
    mir = L.t == 'mirsph',
    im = El.findIndex(l => l.t == 'mirsph'),
    ls = mir ? [L] : im < 0 ? El : El.slice(0, im),
    h = o.h,
    p = L.x - o.x,
    co =
      o.mono || inf
        ? [o.mono ? '#c62828' : o.c, o.mono ? '#c62828' : o.c, o.mono ? '#c62828' : o.c]
        : ['#c62828', '#1d4fc4', '#2e7d32'],
    rays = inf || o.rays;
  let r = '',
    ry;
  const seg = (x1, y1, x2, y2, c, e = '') =>
      rays ? `<path d="M${N(x1 - o.x)} ${N(-y1)}L${N(x2 - o.x)} ${N(-y2)}" stroke="${esc(c)}" stroke-width="1.6" ${e}/>` : '',
    ar = (x1, y1, x2, y2, c, t = 0.5) => {
      if (!rays) return '';
      const k = K;
      K = c;
      const s = head(x1 + (x2 - x1) * t - o.x, -(y1 + (y2 - y1) * t), Math.atan2(y1 - y2, x2 - x1), 9);
      K = k;
      return s;
    };
  if (inf) {
    const s = -Math.tan(rad(o.al)),
      k = Math.min(L.h * 0.28, 60);
    ry = [
      { y: k, s },
      { y: 0, s },
      { y: -k, s },
    ];
    ry.forEach((q, i) => {
      r += seg(o.x, q.y - s * p, L.x, q.y, co[i]) + ar(o.x, q.y - s * p, L.x, q.y, co[i]);
    });
    r += lab(o.B, -18, -(0 - s * p));
  } else {
    ry = [
      { y: h, s: 0 },
      { y: 0, s: -h / p },
    ];
    if (mir && Math.abs(p - 2 * L.f) > 0.5) {
      const s = -h / (p - 2 * L.f);
      ry.push({ y: h + s * p, s, x: p - 2 * L.f });
    }
    const dn = p - L.f;
    if (Math.abs(dn) > 0.5) {
      const s = -h / dn;
      ry.push({ y: h + s * p, s, x: dn });
    }
    if (mir) ry.splice(1, 1);
    ry.forEach((q, i) => {
      r += seg(o.x, h, L.x, q.y, co[i % 3]) + ar(o.x, h, L.x, q.y, co[i % 3]);
      if (q.x != null && q.x < 0 && (mir ? 1 : L.f > 0)) r += seg(o.x + q.x, 0, o.x, h, co[i % 3], DA);
      if (q.x != null && q.x > p) r += seg(L.x, q.y, o.x + q.x, 0, co[i % 3], DA);
    });
  }
  const T3 = 3000,
    infL = (x, y) => (o.img ? lab('\\text{image à l’infini}', x - o.x, -y) : '');
  if (mir) {
    ry.forEach(q => (q.s -= q.y / L.f));
    const [a, b] = ry,
      ds = a.s - b.s,
      t = Math.abs(ds) < 1e-5 ? null : (b.y - a.y) / ds,
      X = t == null ? null : L.x - t,
      Y = t == null ? 0 : a.y + a.s * t,
      real = t > 0,
      e = Math.max(inf ? p : p + 30, real && t < T3 ? t + 30 : 0);
    ry.forEach((q, j) => {
      r +=
        seg(L.x, q.y, L.x - e, q.y + q.s * e, co[j % 3]) +
        ar(L.x, q.y, L.x - e, q.y + q.s * e, co[j % 3], Math.min(0.35, 120 / e));
      if (t != null && !real && t > -T3) r += seg(L.x, q.y, X, Y, co[j % 3], DA + ' opacity=".75"');
    });
    if (o.img && t != null && Math.abs(t) < T3 && Math.abs(Y) > 0.5)
      r +=
        arr(X - o.x, 0, X - o.x, -Y, real ? '' : DA) +
        lab(o.A && o.A + "'", X - o.x, Y > 0 ? 15 : -15) +
        lab(o.B && o.B.replace('_\\infty', '') + "'", X - o.x, -Y - Math.sign(Y) * 15);
    if (t == null) r += infL(L.x - e + 60, L.h * 0.42);
    INFO.set(
      o.id,
      t == null || Math.abs(t) >= T3
        ? ['Image à l’infini']
        : [
            `SA′ = ${nb(-t)}`,
            ...(inf ? [] : [`Grandissement γ = ${nb(Y / h)}`]),
            `Image ${real ? 'réelle' : 'virtuelle'}, ${Y * (inf ? 1 : h) > 0 ? 'droite' : 'renversée'}`,
          ],
    );
    return r;
  }
  ls.forEach((l, i) => {
    ry.forEach(q => (q.s -= q.y / l.f));
    const [a, b] = ry,
      ds = a.s - b.s,
      t = Math.abs(ds) < 1e-5 ? null : (b.y - a.y) / ds,
      X = t == null ? null : l.x + t,
      Y = t == null ? 0 : a.y + a.s * t,
      nx = ls[i + 1]?.x,
      last = !ls[i + 1],
      end = last ? Math.max(l.x + o.ext, X && X > l.x && t < T3 ? X + 30 : 0) : nx;
    ry.forEach((q, j) => {
      r +=
        seg(l.x, q.y, end, q.y + q.s * (end - l.x), co[j]) +
        ar(l.x, q.y, end, q.y + q.s * (end - l.x), co[j], Math.min(0.5, 70 / (end - l.x)));
      if (t != null && t < 0 && t > -T3) r += seg(l.x, q.y, X, Y, co[j], DA + ' opacity=".75"');
      if (t != null && !last && X > nx && t < T3) r += seg(nx, q.y + q.s * (nx - l.x), X, Y, co[j], DA + ' opacity=".5"');
    });
    if (o.img && t != null && Math.abs(t) < T3 && Math.abs(Y) > 0.5) {
      const v = t < 0 || (!last && X > nx),
        n = last ? "'" : '_' + (i + 1),
        bn = inf ? String(o.B).replace('_\\infty', '') : o.B;
      r +=
        arr(X - o.x, 0, X - o.x, -Y, v ? DA : '') +
        lab(o.A && o.A + n, X - o.x, Y > 0 ? 15 : -15) +
        lab(bn && bn + n, X - o.x, -Y - Math.sign(Y) * 15);
    }
    if (last) {
      if (t == null || Math.abs(t) >= T3) r += infL(end - 60, l.h * 0.42);
      INFO.set(
        o.id,
        t == null || Math.abs(t) >= T3
          ? ['Image à l’infini']
          : [
              `OA′ = ${nb(t)} depuis la dernière lentille`,
              ...(inf ? [] : [`Grandissement γ = ${nb(Y / h)}`]),
              `Image ${t > 0 ? 'réelle' : 'virtuelle'}, ${Y * (inf ? 1 : h) > 0 ? 'droite' : 'renversée'}`,
            ],
      );
    }
    if (!last) ry.forEach(q => (q.y += q.s * (nx - l.x)));
  });
  return r;
}
function trace(o) {
  let p = [o.x, o.y],
    dl = len(o) || 1,
    d = [(o.x2 - o.x) / dl, (o.y2 - o.y) / dl],
    left = Math.max(10, o.ext),
    r = '',
    pts = [p];
  const F = [];
  for (const q of vis()) {
    const t = T[q.t];
    if (q.t == 'lentille' || q.t == 'mirsph')
      F.push({ k: q.t == 'mirsph' ? 's' : 'l', a: g2(q, 0, -q.h / 2), b: g2(q, 0, q.h / 2), q });
    else if (q.t == 'miroir' || q.t == 'ecran') F.push({ k: q.t[0], a: [q.x, q.y], b: [q.x2, q.y2] });
    else if (q.t == 'dioptre') F.push({ k: 'd', a: [q.x, q.y], b: [q.x2, q.y2], n1: q.n1, n2: q.n2 });
    else if (t.poly) {
      const P = t.poly(q).map(v => g2(q, ...v));
      P.forEach((a, i) => F.push({ k: 'd', a, b: P[(i + 1) % P.length], n1: 1, n2: q.n }));
    }
  }
  for (let k = 0; k < 30 && left > 0; k++) {
    let best = null;
    for (const f of F) {
      const ex = f.b[0] - f.a[0],
        ey = f.b[1] - f.a[1],
        de = d[0] * ey - d[1] * ex;
      if (Math.abs(de) < 1e-9) continue;
      const wx = f.a[0] - p[0],
        wy = f.a[1] - p[1],
        t = (wx * ey - wy * ex) / de,
        u = (wx * d[1] - wy * d[0]) / de;
      if (t > 0.01 && u >= 0 && u <= 1 && t < left && (!best || t < best.t)) best = { t, f, ex, ey };
    }
    if (!best) {
      pts.push([p[0] + d[0] * left, p[1] + d[1] * left]);
      break;
    }
    p = [p[0] + d[0] * best.t, p[1] + d[1] * best.t];
    left -= best.t;
    pts.push(p);
    const f = best.f;
    if (f.k == 'e') break;
    const el = Math.hypot(best.ex, best.ey);
    let n = [best.ey / el, -best.ex / el],
      dn = d[0] * n[0] + d[1] * n[1];
    if (o.norm && f.k != 'l' && f.k != 's')
      r += Ln(p[0] - n[0] * 40, p[1] - n[1] * 40, p[0] + n[0] * 40, p[1] + n[1] * 40, 'stroke-width="1" stroke="#5d6b78" ' + DA);
    if (f.k == 'm') d = [d[0] - 2 * dn * n[0], d[1] - 2 * dn * n[1]];
    else if (f.k == 'l' || f.k == 's') {
      const [lx, ly] = l2(f.q, ...p),
        a = rad(f.q.r || 0),
        x = d[0] * Math.cos(a) + d[1] * Math.sin(a),
        y = -d[0] * Math.sin(a) + d[1] * Math.cos(a),
        s = y / Math.abs(x) - ly / f.q.f,
        m = Math.hypot(1, s),
        X = ((f.k == 's' ? -1 : 1) * Math.sign(x)) / m,
        Y = s / m;
      if (f.k == 's' && x < 0) break;
      d = [X * Math.cos(a) - Y * Math.sin(a), X * Math.sin(a) + Y * Math.cos(a)];
    } else {
      let a = f.n1,
        b = f.n2;
      if (dn > 0) {
        n = [-n[0], -n[1]];
        [a, b] = [b, a];
      } else dn = -dn;
      const e = a / b,
        c = Math.abs(dn),
        k2 = 1 - e * e * (1 - c * c);
      d =
        k2 < 0
          ? [d[0] + 2 * c * n[0], d[1] + 2 * c * n[1]]
          : [e * d[0] + (e * c - Math.sqrt(k2)) * n[0], e * d[1] + (e * c - Math.sqrt(k2)) * n[1]];
    }
  }
  r += D('M' + pts.map(q => q.map(N).join(' ')).join('L'), 'stroke-linejoin="round"');
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l > 24) {
      const m = Math.min(0.55, 90 / l);
      r += head(a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m, Math.atan2(b[1] - a[1], b[0] - a[0]), 10);
    }
  }
  return r;
}
