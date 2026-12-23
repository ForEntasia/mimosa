C('Champs et charges');
def(
  'sortant',
  'Vecteur sortant',
  { lab: '\\vec{B}' },
  {
    f: ['lab:Nom'],
    syn: 'champ magnetique',
    box: () => [-9, -9, 18, 18],
    an: () => [[0, 0]],
    draw: o => Ci(0, 0, 8, WH) + Ci(0, 0, 2.2, fl()) + lab(o.lab, 20, -12),
  },
);
def(
  'entrant',
  'Vecteur entrant',
  { lab: '\\vec{B}' },
  {
    f: ['lab:Nom'],
    syn: 'champ magnetique',
    box: () => [-9, -9, 18, 18],
    an: () => [[0, 0]],
    draw: o => Ci(0, 0, 8, WH) + D('M-5.6 -5.6L5.6 5.6M-5.6 5.6L5.6 -5.6') + lab(o.lab, 20, -12),
  },
);
def(
  'charge',
  'Charge',
  { lab: '+', nom: 'q', val: 1 },
  {
    syn: 'electrostatique source',
    f: ['lab:Signe:+|-', 'val:Valeur relative:n', 'nom:Nom'],
    box: () => [-13, -13, 26, 26],
    an: () => [[0, 0]],
    draw: o =>
      Ci(0, 0, 12, o.lab == '-' ? 'fill="#dce8fb"' : 'fill="#fde4dc"') + lab(String(o.lab).trim(), 0, 0) + lab(o.nom, 20, -14),
  },
);
def(
  'aimant',
  'Aimant droit',
  { w2: 100, h: 30 },
  {
    f: ['w2:Longueur:n', 'h:Hauteur:n'],
    box: o => [-o.w2 / 2, -o.h / 2, o.w2, o.h],
    h: corner,
    draw: o =>
      Re(-o.w2 / 2, -o.h / 2, o.w2 / 2, o.h, 'fill="#dce8fb"') +
      Re(0, -o.h / 2, o.w2 / 2, o.h, 'fill="#f7cfc4"') +
      lab('\\text{S}', -o.w2 / 4, 0) +
      lab('\\text{N}', o.w2 / 4, 0),
  },
);
def(
  'solen',
  'Solénoïde',
  { w2: 140, h: 50, sp: 8 },
  {
    syn: 'bobine spire',
    f: ['sp:Nombre de spires:n', 'w2:Longueur:n', 'h:Diamètre:n'],
    box: o => [-o.w2 / 2 - 8, -o.h / 2, o.w2 + 16, o.h],
    h: corner,
    draw(o) {
      const n = Math.max(1, Math.min(40, Math.round(o.sp))),
        p = o.w2 / n;
      let r = '';
      for (let i = 0; i < n; i++)
        r += `<ellipse cx="${N(-o.w2 / 2 + (i + 0.5) * p)}" cy="0" rx="${N(Math.min(9, p * 0.7))}" ry="${N(o.h / 2)}"/>`;
      return r;
    },
  },
);
def(
  'filI',
  'Fil infini vu en bout',
  { sens: 'sortant', val: 1, lab: 'I' },
  {
    syn: 'courant conducteur ampere magnetique',
    f: ['sens:Courant:sortant|entrant', 'val:Intensité relative:n', 'lab:Nom'],
    box: () => [-11, -11, 22, 22],
    an: () => [[0, 0]],
    draw: o =>
      Ci(0, 0, 10, 'fill="#f6e3c5"') +
      (o.sens == 'sortant' ? Ci(0, 0, 2.6, fl()) : D('M-7 -7L7 7M-7 7L7 -7')) +
      lab(o.lab, 19, -13),
  },
);
S(
  'plaque',
  'Plaque chargée',
  { x2: 0, y2: 160, sg: '+', val: 1, lab: '' },
  {
    pen: 1,
    syn: 'plan armature condensateur electrostatique',
    f: ['sg:Signe:+|-', 'val:Charge relative:n', 'lab:Nom'],
    draw(o) {
      const l = len(o),
        n = Math.max(2, Math.round(l / 22)),
        c = o.sg == '+' ? RG : BL;
      let d = '';
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) * l) / n;
        d += `M${N(x - 3.5)} 0h7` + (o.sg == '+' ? `M${N(x)} -3.5v7` : '');
      }
      return (
        Re(0, -6, l, 12, `fill="${o.sg == '+' ? '#fde4dc' : '#dce8fb'}"`) +
        D(d, `stroke="${c}" stroke-width="1.6"`) +
        off(o.lab, l + 4, 0, 10)
      );
    },
  },
);
const dot = (x, y, out, q = 6) =>
  Ci(x, y, q, 'fill="#f6e3c5"') +
  (out
    ? Ci(x, y, q * 0.3, fl())
    : D(
        `M${N(x - q * 0.65)} ${N(y - q * 0.65)}l${N(q * 1.3)} ${N(q * 1.3)}M${N(x - q * 0.65)} ${N(y + q * 0.65)}l${N(q * 1.3)} ${N(-q * 1.3)}`,
        'stroke-width="1.2"',
      ));
def(
  'spireC',
  'Spire vue en coupe',
  { h: 110, val: 1, lab: 'I' },
  {
    syn: 'boucle courant magnetique',
    f: ['h:Diamètre:n', 'val:Intensité (négative : sens inverse):n', 'lab:Nom'],
    box: o => [-10, -o.h / 2 - 10, 20, o.h + 20],
    an: o => [[0, 0]],
    draw: o =>
      Ln(0, -o.h / 2, 0, o.h / 2, 'stroke-width="1" ' + DA) +
      dot(0, -o.h / 2, o.val > 0, 8) +
      dot(0, o.h / 2, o.val < 0, 8) +
      lab(o.lab, 20, -o.h / 2 - 8),
  },
);
def(
  'solC',
  'Solénoïde vu en coupe',
  { w2: 200, h: 80, sp: 11, val: 1 },
  {
    syn: 'bobine magnetique',
    f: ['w2:Longueur:n', 'h:Diamètre:n', 'sp:Nombre de spires:n', 'val:Intensité (négative : sens inverse):n'],
    box: o => [-o.w2 / 2 - 7, -o.h / 2 - 7, o.w2 + 14, o.h + 14],
    h: corner,
    draw(o) {
      const n = Math.max(2, Math.min(40, Math.round(o.sp))),
        q = Math.min(7, (o.w2 / n) * 0.46);
      let r = '';
      for (let i = 0; i < n; i++) {
        const x = -o.w2 / 2 + ((i + 0.5) * o.w2) / n;
        r += dot(x, -o.h / 2, o.val > 0, q) + dot(x, o.h / 2, o.val < 0, q);
      }
      return r;
    },
  },
);
/* Champs : charges ponctuelles, plaques infinies en profondeur, fils infinis, spires circulaires (intégrales elliptiques) */
function KE(m) {
  let a = 1,
    b = Math.sqrt(1 - m),
    c = Math.sqrt(m),
    t = 1,
    s = (c * c) / 2;
  for (let i = 0; i < 30 && Math.abs(c) > 1e-12; i++) {
    const x = (a + b) / 2;
    c = (a - b) / 2;
    b = Math.sqrt(a * b);
    a = x;
    t *= 2;
    s += (t * c * c) / 2;
  }
  const k = Math.PI / 2 / a;
  return [k, k * (1 - s)];
}
function srcs(k) {
  const l = [];
  for (const o of vis()) {
    if (k == 'E') {
      if (o.t == 'charge') l.push({ k: 'p', x: o.x, y: o.y, q: (String(o.lab).trim()[0] == '-' ? -1 : 1) * Math.abs(o.val) });
      if (o.t == 'plaque' && len(o) > 2)
        l.push({
          k: 'l',
          x: (o.x + o.x2) / 2,
          y: (o.y + o.y2) / 2,
          u: [(o.x2 - o.x) / len(o), (o.y2 - o.y) / len(o)],
          a: len(o) / 2,
          q: (o.sg == '+' ? 1 : -1) * Math.abs(o.val) * 0.6,
        });
    } else {
      const sp = (x, y, a, I) => {
        const g = g2(o, x, y);
        l.push({ k: 's', x: g[0], y: g[1], c: Math.cos(rad(o.r)), s: Math.sin(rad(o.r)), a: Math.max(2, a), q: I });
      };
      if (o.t == 'filI') l.push({ k: 'w', x: o.x, y: o.y, q: (o.sens == 'sortant' ? 1 : -1) * o.val });
      if (o.t == 'spireC') sp(0, 0, o.h / 2, o.val);
      if (o.t == 'solC') {
        const n = Math.max(2, Math.min(40, Math.round(o.sp)));
        for (let i = 0; i < n; i++) sp(-o.w2 / 2 + ((i + 0.5) * o.w2) / n, 0, o.h / 2, o.val);
      }
      if (o.t == 'aimant') for (let i = 0; i < 14; i++) sp(-o.w2 / 2 + ((i + 0.5) * o.w2) / 14, 0, o.h / 2, 1);
    }
  }
  return l.filter(q => q.q);
}
function field(S, x, y) {
  let X = 0,
    Y = 0;
  for (const q of S) {
    const dx = x - q.x,
      dy = y - q.y;
    if (q.k == 'p') {
      const r = Math.hypot(dx, dy) || 1e-6,
        f = (1e4 * q.q) / r / r / r;
      X += f * dx;
      Y += f * dy;
    } else if (q.k == 'w') {
      const f = (100 * q.q) / (dx * dx + dy * dy || 1e-9);
      X += f * dy;
      Y -= f * dx;
    } else if (q.k == 'l') {
      const u = dx * q.u[0] + dy * q.u[1],
        v = -dx * q.u[1] + dy * q.u[0] || 1e-6,
        A = u + q.a,
        B = u - q.a,
        eu = q.q * 0.5 * Math.log((A * A + v * v) / (B * B + v * v)),
        ev = q.q * (Math.atan(A / v) - Math.atan(B / v));
      X += eu * q.u[0] - ev * q.u[1];
      Y += eu * q.u[1] + ev * q.u[0];
    } else {
      const z = dx * q.c + dy * q.s,
        w = -dx * q.s + dy * q.c,
        p = Math.max(Math.abs(w), 1e-4),
        a = q.a,
        R = p * p + z * z,
        al = a * a + R - 2 * a * p || 1e-9,
        be = Math.sqrt(a * a + R + 2 * a * p),
        [k, e] = KE(Math.min(1 - 1e-12, 1 - al / be / be)),
        C = (q.q * 100) / (2 * al * be),
        bz = C * ((a * a - R) * e + al * k),
        br = ((C * z) / p) * ((a * a + R) * e - al * k) * Math.sign(w || 1);
      X += bz * q.c - br * q.s;
      Y += bz * q.s + br * q.c;
    }
  }
  return [X, Y];
}
function pot(S, x, y) {
  let V = 0;
  for (const q of S) {
    const dx = x - q.x,
      dy = y - q.y;
    if (q.k == 'p') V += (1e4 * q.q) / Math.max(3, Math.hypot(dx, dy));
    else if (q.k == 'l') {
      const u = dx * q.u[0] + dy * q.u[1],
        v = -dx * q.u[1] + dy * q.u[0] || 1e-6,
        A = u + q.a,
        B = u - q.a;
      V -=
        q.q *
        (0.5 * (A * Math.log(A * A + v * v) - B * Math.log(B * B + v * v)) + v * (Math.atan(A / v) - Math.atan(B / v)) - 2 * q.a);
    }
  }
  return V;
}
function ligne(S, x, y, sg, B, st = 3) {
  const P = [[x, y]],
    f = (x, y) => {
      const e = field(S, x, y),
        n = Math.hypot(...e);
      return n > 1e-12 ? [(sg * e[0]) / n, (sg * e[1]) / n] : null;
    },
    pl = S.filter(q => q.k == 'l'),
    pt = S.filter(q => q.k == 'p');
  let L = 0;
  for (let i = 0; i < 1500; i++) {
    const a = f(x, y);
    if (!a) break;
    const b = f(x + (a[0] * st) / 2, y + (a[1] * st) / 2);
    if (!b) break;
    const c = f(x + (b[0] * st) / 2, y + (b[1] * st) / 2);
    if (!c) break;
    const d = f(x + c[0] * st, y + c[1] * st);
    if (!d) break;
    const nx = x + (st / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]),
      ny = y + (st / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1]);
    let hit = null;
    for (const q of pl) {
      const n = (X, Y) => -(X - q.x) * q.u[1] + (Y - q.y) * q.u[0],
        m = (nx - q.x) * q.u[0] + (ny - q.y) * q.u[1];
      if (Math.abs(m) <= q.a && (n(x, y) * n(nx, ny) < 0 || Math.abs(n(nx, ny)) < 2.5) && i > 1) {
        hit = { q, m, sd: Math.sign(n(x, y)) };
        break;
      }
    }
    for (const q of pt) if (q.q * sg < 0 && Math.hypot(nx - q.x, ny - q.y) < 11) hit = { q, an: Math.atan2(ny - q.y, nx - q.x) };
    x = nx;
    y = ny;
    L += st;
    P.push([x, y]);
    if (hit) return { P, hit };
    if (x < B[0] || y < B[1] || x > B[2] || y > B[3]) return { P };
    if (L > 24 && Math.hypot(x - P[0][0], y - P[0][1]) < st * 1.1) {
      P.push(P[0]);
      return { P, clos: true };
    }
  }
  return { P };
}
const FC = new Map();
function carte(o) {
  const S = srcs(o.kind),
    B = [o.x - o.w2 / 2, o.y - o.h / 2, o.x + o.w2 / 2, o.y + o.h / 2],
    key = JSON.stringify([S, B, o.nl, o.eqp, o.mode]);
  if (FC.has(key)) return FC.get(key);
  const out = { S, L: [], V: [], A: [] },
    inn = (x, y) => x >= B[0] && y >= B[1] && x <= B[2] && y <= B[3],
    n = Math.max(4, Math.min(40, Math.round(o.nl)));
  if (S.length && o.mode == 'vecteurs') {
    const st = Math.max(18, Math.sqrt((o.w2 * o.h) / 260));
    for (let x = B[0] + st / 2; x < B[2]; x += st)
      for (let y = B[1] + st / 2; y < B[3]; y += st) {
        if (S.some(q => q.k != 'l' && q.k != 's' && Math.hypot(x - q.x, y - q.y) < 16)) continue;
        const e = field(S, x, y),
          m = Math.hypot(...e);
        if (m > 1e-9) out.A.push([x, y, (e[0] / m) * st * 0.8, (e[1] / m) * st * 0.8, m]);
      }
  } else if (S.length && o.kind == 'E') {
    const Q = Math.max(...S.map(q => Math.abs(q.q))),
      hits = new Map(S.map(q => [q, []])),
      base = q => {
        const z = S.filter(c => c != q).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0];
        return z ? Math.atan2(z.y - q.y, z.x - q.x) : 0;
      };
    for (const sg of [1, -1])
      for (const q of S.filter(q => q.q * sg > 0)) {
        const go = (x, y) => {
          if (!inn(x, y)) return;
          const l = ligne(S, x, y, sg, B);
          if (sg < 0) l.P.reverse();
          out.L.push(l);
          if (l.hit && sg > 0) hits.get(l.hit.q).push(l.hit);
        };
        if (q.k == 'p') {
          const m = Math.max(4, Math.round((n * Math.abs(q.q)) / Q)),
            h = hits.get(q),
            b = base(q);
          let left = sg > 0 ? m : m - h.length;
          for (let i = 0; i < m && left > 0; i++) {
            const a = b + ((i + 0.5) * 2 * Math.PI) / m;
            if (sg < 0 && h.some(e => Math.abs(Math.atan2(Math.sin(e.an - a), Math.cos(e.an - a))) < (Math.PI / m) * 1.05))
              continue;
            go(q.x + 12 * Math.cos(a), q.y + 12 * Math.sin(a));
            left--;
          }
        } else {
          const m = Math.max(3, Math.round(n * 0.8)),
            h = hits.get(q);
          for (const sd of [1, -1])
            for (let i = 0; i < m; i++) {
              const u = -q.a + ((i + 0.5) * 2 * q.a) / m;
              if (sg < 0 && h.some(e => e.sd == sd && Math.abs(e.m - u) < (q.a / m) * 1.3)) continue;
              const x = q.x + q.u[0] * u - q.u[1] * 6 * sd,
                y = q.y + q.u[1] * u + q.u[0] * 6 * sd,
                e = field(S, x, y);
              if ((-e[0] * q.u[1] + e[1] * q.u[0]) * sd * sg <= 0) continue;
              go(x, y);
            }
        }
      }
  } else if (S.length) {
    const sd = [],
      d0 = Math.min(o.w2, o.h) / n;
    for (const c of vis())
      if (['spireC', 'solC', 'aimant'].includes(c.t)) {
        const m = Math.max(3, Math.round(n * 0.7));
        for (let i = 0; i < m; i++) sd.push([...g2(c, 0, ((-0.9 + (1.8 * (i + 0.5)) / m) * c.h) / 2), ((0.9 * c.h) / m) * 0.45]);
      }
    for (const q of S)
      if (q.k == 'w') {
        const z = S.filter(c => c != q)[0],
          a = z ? Math.atan2(q.y - z.y, q.x - z.x) : -0.5;
        for (let i = 0, d = 22; i < n && d < Math.max(o.w2, o.h); i++, d *= 1.32)
          sd.push([q.x + d * Math.cos(a), q.y + d * Math.sin(a)]);
      }
    for (const [x, y, th] of sd) {
      if (!inn(x, y) || out.L.some(l => l.P.some(p => Math.hypot(p[0] - x, p[1] - y) < Math.min(6, d0 * 0.35, th || 9))))
        continue;
      const a = ligne(S, x, y, 1, B);
      if (!a.clos) {
        const b = ligne(S, x, y, -1, B);
        a.P = [...b.P.reverse(), ...a.P.slice(1)];
      }
      out.L.push(a);
    }
  }
  if (o.eqp && o.kind == 'E' && S.length) {
    const nx = Math.min(110, Math.ceil(o.w2 / 4)),
      ny = Math.min(90, Math.ceil(o.h / 4)),
      dx = o.w2 / nx,
      dy = o.h / ny,
      G = [];
    for (let j = 0; j <= ny; j++) {
      G.push([]);
      for (let i = 0; i <= nx; i++) G[j].push(pot(S, B[0] + i * dx, B[1] + j * dy));
    }
    const f = G.flat().sort((a, b) => a - b),
      lo = f[Math.floor(f.length * 0.03)],
      hi2 = f[Math.floor(f.length * 0.97)],
      m = 11;
    for (let k = 0; k < m; k++) out.V.push(...iso(G, lo + ((hi2 - lo) * (k + 0.5)) / m, B[0], B[1], dx, dy));
  }
  if (FC.size > 40) FC.clear();
  FC.set(key, out);
  return out;
}
function iso(G, v, x0, y0, dx, dy) {
  const E = new Map(),
    P = new Map(),
    ad = (a, b) => {
      for (const [p, q] of [
        [a, b],
        [b, a],
      ]) {
        if (!E.has(p)) E.set(p, []);
        E.get(p).push(q);
      }
    },
    pt = (j, i, h) => {
      const k = `${j},${i},${h}`;
      if (!P.has(k)) {
        const a = G[j][i] - v,
          b = (h ? G[j][i + 1] : G[j + 1][i]) - v,
          t = a / (a - b);
        P.set(k, h ? [x0 + (i + t) * dx, y0 + j * dy] : [x0 + i * dx, y0 + (j + t) * dy]);
      }
      return k;
    };
  for (let j = 0; j + 1 < G.length; j++)
    for (let i = 0; i + 1 < G[0].length; i++) {
      const s = [G[j][i] > v, G[j][i + 1] > v, G[j + 1][i + 1] > v, G[j + 1][i] > v],
        c = [];
      if (s[0] != s[1]) c.push(pt(j, i, 1));
      if (s[1] != s[2]) c.push(pt(j, i + 1, 0));
      if (s[2] != s[3]) c.push(pt(j + 1, i, 1));
      if (s[3] != s[0]) c.push(pt(j, i, 0));
      if (c.length == 2) ad(c[0], c[1]);
      else if (c.length == 4) {
        ad(c[0], c[1]);
        ad(c[2], c[3]);
      }
    }
  const out = [],
    go = k => {
      const l = [P.get(k)];
      for (;;) {
        const e = E.get(k),
          n = e && e.pop();
        if (!n) break;
        const q = E.get(n);
        q.splice(q.indexOf(k), 1);
        l.push(P.get(n));
        k = n;
      }
      return l;
    };
  for (const [k, e] of E) if (e.length == 1) out.push(go(k));
  for (const [k, e] of E) if (e.length) out.push(go(k));
  return out.filter(l => l.length > 3);
}
def(
  'champ',
  'Carte de champ',
  { w2: 420, h: 280, kind: 'E', mode: 'lignes', nl: 14, eqp: true, c: '#c62828', w: 1.4 },
  {
    norot: 1,
    syn: 'lignes de champ equipotentielles electrique magnetique',
    f: [
      'kind:Champ:E|B',
      'mode:Affichage:lignes|vecteurs',
      'nl:Densité de lignes:n',
      'eqp:Équipotentielles (E):b',
      'w2:Largeur:n',
      'h:Hauteur:n',
    ],
    box: o => [-o.w2 / 2, -o.h / 2, o.w2, o.h],
    an: () => [],
    h: corner,
    draw(o) {
      INFO.delete(o.id);
      const C = carte(o),
        T2 = p => [p[0] - o.x, p[1] - o.y];
      if (!C.S.length)
        return (
          Re(-o.w2 / 2, -o.h / 2, o.w2, o.h, DA + ' stroke-width="1"') +
          lab(
            o.kind == 'E' ? '\\text{Ajoutez des charges ou des plaques}' : '\\text{Ajoutez un fil, une spire ou un aimant}',
            0,
            0,
            '',
            15,
          )
        );
      let r = '';
      for (const l of C.V) r += poly(l.map(T2), 'stroke="#2e7d32" stroke-width="1" stroke-dasharray="4 4"');
      for (const l of C.L) {
        const P = l.P.map(T2),
          n = P.length;
        if (n < 4) continue;
        r += poly(P.filter((_, i) => i % 2 == 0 || i == n - 1));
        for (const u of n > 150 ? [0.25, 0.72] : [0.5]) {
          const i = Math.min(n - 2, Math.floor(n * u));
          r += head(...P[i + 1], Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]), 9);
        }
      }
      const mx = Math.max(...C.A.map(a => a[4]), 1e-9);
      for (const [x, y, a, b, m] of C.A) {
        const q = T2([x, y]),
          op = 0.3 + 0.7 * Math.min(1, Math.max(0, 1 + Math.log10(m / mx) / 2.2));
        r += `<g opacity="${N(op)}">${arr(q[0] - a / 2, q[1] - b / 2, q[0] + a / 2, q[1] + b / 2, '', 6)}</g>`;
      }
      INFO.set(o.id, [
        o.kind == 'E'
          ? 'Lignes calculées à partir des charges et des plaques (plaques supposées infinies en profondeur).'
          : 'Lignes calculées à partir des fils infinis, spires, solénoïdes en coupe et aimants.',
        ...(o.kind == 'E' && o.eqp ? ['Deux équipotentielles voisines ont toujours le même écart de potentiel.'] : []),
      ]);
      return r;
    },
  },
);
def(
  'sonde',
  'Champ en un point',
  { kind: 'E', lab: '\\vec{E}(M)', M: 'M', c: '#6a3fa0' },
  {
    norot: 1,
    syn: 'vecteur champ local mesure',
    f: ['kind:Champ:E|B', 'lab:Nom du vecteur', 'M:Nom du point'],
    box: () => [-9, -9, 18, 18],
    an: () => [[0, 0]],
    draw(o) {
      const e = field(srcs(o.kind), o.x, o.y),
        m = Math.hypot(...e),
        L = m > 1e-9 ? 22 + 16 * Math.log1p(m * 4) : 0;
      INFO.set(o.id, [
        m > 1e-9 ? `Norme relative : ${nb(m)}. Longueur du vecteur en échelle logarithmique.` : 'Champ nul en ce point.',
      ]);
      return Ci(0, 0, 3.4, fl()) + lab(o.M, -11, 13) + (L ? VV(0, 0, (e[0] / m) * L, (e[1] / m) * L, o.lab, o.c) : '');
    },
  },
);
S(
  'sym',
  'Plan de symétrie (vu par la tranche)',
  { x2: 0, y2: 220, k: 'symétrie', lab: '\\Pi^+', w: 1.6, c: '#0f7c8a' },
  {
    pen: 1,
    syn: 'antisymetrie invariance',
    f: ['k:Nature:symétrie|antisymétrie', 'lab:Nom'],
    draw: o => Ln(0, 0, len(o), 0, 'stroke-dasharray="14 4 3 4"') + off(o.lab, 4, 0, 10),
  },
);
function symok(o) {
  const l = vis();
  if (l.some(q => ['aimant', 'spireC', 'solC', 'plaque', 'solen'].includes(q.t))) return null;
  const L = [...srcs('E'), ...srcs('B')];
  if (!L.length) return null;
  const u = [(o.x2 - o.x) / len(o), (o.y2 - o.y) / len(o)],
    sg = o.k == 'symétrie' ? 1 : -1;
  return L.every(q => {
    const d = [q.x - o.x, q.y - o.y],
      t = d[0] * u[0] + d[1] * u[1],
      m = [o.x + 2 * t * u[0] - d[0], o.y + 2 * t * u[1] - d[1]];
    return L.some(p => p.k == q.k && Math.hypot(p.x - m[0], p.y - m[1]) < 2 && Math.abs(p.q - sg * q.q) < 1e-6);
  });
}
def(
  'surf',
  'Surface orientée',
  { w2: 130, h: 44, inv: false, S: 'S', lab: '\\vec{n}', C: '\\mathcal{C}' },
  {
    syn: 'contour ampere stokes flux normale main droite',
    f: ['inv:Inverser l’orientation:b', 'lab:Normale', 'S:Surface', 'C:Contour'],
    box: o => [-o.w2 / 2, -o.h / 2, o.w2, o.h],
    an: () => [[0, 0]],
    h: corner,
    draw(o) {
      const a = o.w2 / 2,
        b = o.h / 2,
        s = o.inv ? 1 : -1,
        t = s < 0 ? 1.15 : 1.99;
      return (
        `<ellipse rx="${N(a)}" ry="${N(b)}" fill="#dbe9f6" fill-opacity=".6"/>` +
        head(a * Math.cos(t), b * Math.sin(t), Math.atan2(s * b * Math.cos(t), -s * a * Math.sin(t)), 12) +
        VV(0, 0, 0, (o.inv ? 1 : -1) * 62, o.lab, BL) +
        lab(o.S, -a * 0.45, 0) +
        lab(String(o.C).replace(/\\mathcal\{(\w)\}/, '$1'), a + 12, b * 0.4)
      );
    },
  },
);
C('Induction et particules');
const croix = (x0, y0, x1, y1, out, p = 42) => {
  let r = '';
  const nx = Math.max(1, Math.round((x1 - x0) / p)),
    ny = Math.max(1, Math.round((y1 - y0) / p));
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const x = x0 + ((i + 0.5) * (x1 - x0)) / nx,
        y = y0 + ((j + 0.5) * (y1 - y0)) / ny;
      r +=
        Ci(x, y, 5, 'stroke="#7a9bd8" stroke-width="1"') +
        (out
          ? `<circle cx="${N(x)}" cy="${N(y)}" r="1.5" fill="#7a9bd8" stroke="none"/>`
          : D(`M${N(x - 3.4)} ${N(y - 3.4)}l6.8 6.8M${N(x - 3.4)} ${N(y + 3.4)}l6.8 -6.8`, 'stroke="#7a9bd8" stroke-width="1"'));
    }
  return r;
};
// sens dans le plan de la feuille : x à droite, y en haut, z sortant
const railS = o => {
  const B = o.B == 'sortant' ? 1 : -1;
  if (o.mode == 'générateur') {
    const v = o.sv == 'droite' ? 1 : -1;
    return { B, v, i: -v * B, F: -v, faux: o.ie != 'calculé' && (o.ie == 'vers le haut' ? 1 : -1) != -v * B };
  }
  const i = o.si == 'vers le haut' ? 1 : -1;
  return { B, i, F: i * B, v: i * B };
};
def(
  'rails',
  'Rails de Laplace',
  { w2: 300, h: 130, p: 62, mode: 'générateur', B: 'sortant', sv: 'droite', si: 'vers le haut', ie: 'calculé' },
  {
    syn: 'induction tige lenz faraday force moteur',
    f: [
      'mode:Fonctionnement:générateur|moteur',
      'B:Champ B:sortant|entrant',
      'sv:Tige tirée vers la:droite|gauche',
      'si:Courant dans la tige (moteur):vers le haut|vers le bas',
      'ie:Courant induit affiché:calculé|vers le haut|vers le bas',
      'p:Position de la tige (%):n',
      'w2:Longueur:n',
      'h:Écartement:n',
    ],
    box: o => [-o.w2 / 2 - 14, -o.h / 2 - 8, o.w2 + 28, o.h + 16],
    h: corner,
    draw(o) {
      const a = o.w2 / 2,
        b = o.h / 2,
        x = -a + (o.w2 * Math.max(12, Math.min(96, o.p))) / 100,
        q = railS(o),
        { B, v } = q,
        i = q.faux ? -q.i : q.i,
        F = q.faux ? -q.F : q.F,
        g = o.mode == 'générateur';
      let r =
        croix(-a + 20, -b, a, b, B > 0) +
        Ln(-a, -b, a, -b) +
        Ln(-a, b, a, b) +
        Ln(-a, -b, -a, b) +
        (g
          ? Re(-a - 8, -22, 16, 44, WH) + lab('R', -a - 20, 0)
          : Ci(-a, 0, 16, WH) +
            Ln(-a, -16, -a, 16) +
            lab('E', -a - 27, 0) +
            (() => {
              const k = i > 0 ? 1 : -1;
              return arr(-a + 27, -k * 24, -a + 27, k * 24, 'stroke-width="1.4"', 9);
            })());
      r += Ln(x, -b - 8, x, b + 8, 'stroke-width="6" stroke="#8a97a3"');
      r +=
        head((-a + x) / 2 + (i < 0 ? 6 : -6), -b, i < 0 ? 0 : Math.PI, 11) +
        head((-a + x) / 2 + (i < 0 ? -6 : 6), b, i < 0 ? Math.PI : 0, 11) +
        lab('i', (-a + x) / 2, -b - 14) +
        head(x, b * 0.55 * (i < 0 ? 1 : -1), i < 0 ? Math.PI / 2 : -Math.PI / 2, 12);
      r +=
        VV(x, -b * 0.42, v * 58, 0, '\\vec{v}', VT) +
        VV(x, b * 0.3, F * (g ? 48 : 58), 0, '\\vec{F}_L', RG) +
        lab('\\vec{B}', a + 4, -b - 20) +
        dot(a - 16, -b - 20, B > 0, 6);
      return r;
    },
  },
);
def(
  'cadre',
  'Cadre tournant dans B',
  { h: 120, th: 40, cpl: true },
  {
    norot: 1,
    syn: 'spire rotation flux alternateur moment magnetique couple induction',
    f: ['th:Angle θ entre B et n (°):n', 'h:Largeur du cadre:n', 'cpl:Couple si le courant suit n:b'],
    box: o => [-130, -95, 260, 190],
    an: () => [[0, 0]],
    draw(o) {
      const t = rad(o.th),
        n = [Math.cos(t), -Math.sin(t)],
        u = [-n[1], n[0]],
        a = o.h / 2;
      let r = '';
      for (let y = -75; y <= 75; y += 30)
        r +=
          arr(-125, y, 125, y, 'stroke="#7a9bd8" stroke-width="1"', 0.01) +
          D(`M125 ${y}l-9 -3.5v7Z`, 'fill="#7a9bd8" stroke="none"');
      r +=
        lab('\\vec{B}', 137, -75) +
        Ln(-u[0] * a, -u[1] * a, u[0] * a, u[1] * a, 'stroke-width="4"') +
        dot(-u[0] * a, -u[1] * a, true, 8) +
        dot(u[0] * a, u[1] * a, false, 8) +
        VV(0, 0, n[0] * 72, n[1] * 72, '\\vec{n}', RG);
      const s = Math.sin(t),
        l = [];
      for (let i = 0; i <= 20; i++) l.push([32 * Math.cos((t * i) / 20), -32 * Math.sin((t * i) / 20)]);
      if (Math.abs(s) > 0.03)
        r += poly(l, 'stroke-width="1.2"') + lab('\\theta', 45 * Math.cos(t / 2), -45 * Math.sin(t / 2), '', 16);
      if (o.cpl && Math.abs(s) > 0.03) {
        const Q = [];
        for (let i = 0; i <= 16; i++) {
          const w = Math.PI + (s > 0 ? 1 : -1) * (-0.6 + (1.2 * i) / 16);
          Q.push([88 * Math.cos(w), 88 * Math.sin(w)]);
        }
        const e = Q.at(-1),
          f = Q.at(-2);
        r += poly(Q, `stroke="${VT}"`);
        const k = K;
        K = VT;
        r += head(...e, Math.atan2(e[1] - f[1], e[0] - f[0]), 11) + lab('\\vec{\\Gamma}', -104, 0);
        K = k;
      }
      INFO.set(o.id, [
        `Flux : Φ = BS cos θ = ${nb(Math.cos(t))} BS`,
        Math.abs(s) < 0.03 ? 'Couple nul : position d’équilibre.' : 'Le couple tend à aligner n avec B.',
      ]);
      return r;
    },
  },
);
function partic(o) {
  const q = o.sg == '+' ? 1 : -1,
    B = o.B * 0.02,
    E = o.E * 0.02,
    a = rad(o.al),
    v0 = Math.max(0.1, o.v),
    zw = o.zw,
    zh = o.zh / 2,
    inz = (x, y) => !o.lim || (x >= 0 && x <= zw && Math.abs(y) <= zh),
    A = s => (inz(s[0], s[1]) ? [s[2], s[3], q * s[3] * B, q * (E - s[2] * B)] : [s[2], s[3], 0, 0]);
  let s = o.lim
    ? [-50 * Math.cos(a), -50 * Math.sin(a), v0 * Math.cos(a), v0 * Math.sin(a)]
    : [0, 0, v0 * Math.cos(a), v0 * Math.sin(a)];
  const P = [s],
    h = 0.4,
    n = Math.min(6000, Math.round(Math.max(1, o.du) / h));
  for (let i = 0; i < n; i++) {
    const ad = (s, k, c) => s.map((v, j) => v + k[j] * c),
      k1 = A(s),
      k2 = A(ad(s, k1, h / 2)),
      k3 = A(ad(s, k2, h / 2)),
      k4 = A(ad(s, k3, h));
    s = s.map((v, j) => v + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    P.push(s);
  }
  return { P, A };
}
def(
  'part',
  'Particule chargée',
  { sg: '+', v: 2, al: 0, B: 1, E: 0, du: 190, tm: 35, lim: false, zon: true, zw: 220, zh: 160 },
  {
    norot: 1,
    syn: 'lorentz electron proton cyclotron deviation spectrometre trajectoire magnetique',
    f: [
      'sg:Charge:+|-',
      'v:Vitesse initiale:n',
      'al:Direction initiale (°):n',
      'B:Champ B (positif : sortant):n',
      'E:Champ E (positif : vers le haut):n',
      'tm:Position sur la trajectoire (%):n',
      'du:Durée:n',
      'lim:Champ limité à la zone:b',
      'zon:Dessiner le champ:b',
      'zw:Zone, largeur:n',
      'zh:Zone, hauteur:n',
    ],
    box: o => {
      const b = bxP(partic(o).P.map(p => [p[0], -p[1]]));
      return b;
    },
    an: () => [[0, 0]],
    h: o => {
      const P = partic(o).P,
        i = Math.round(((P.length - 1) * Math.max(0, Math.min(100, o.tm))) / 100);
      return [
        [
          P[i][0],
          -P[i][1],
          (o, x, y) => {
            const P = partic(o).P;
            let b = 1e9;
            P.forEach((p, j) => {
              const d = Math.hypot(p[0] - x, -p[1] - y);
              if (d < b) {
                b = d;
                o.tm = +((100 * j) / (P.length - 1)).toFixed(1);
              }
            });
          },
        ],
      ];
    },
    draw(o) {
      const { P, A } = partic(o),
        L = P.map(p => [p[0], -p[1]]),
        b = bxP(L, 16),
        z = o.lim ? [0, -o.zh / 2, o.zw, o.zh / 2] : [b[0], b[1], b[0] + b[2], b[1] + b[3]];
      let r = '';
      if (o.zon) {
        if (o.lim) r += Re(z[0], z[1], z[2] - z[0], z[3] - z[1], 'stroke-width="1" ' + DA);
        if (o.B) r += croix(...z, o.B > 0);
        if (o.E)
          for (let i = 0, n = Math.max(2, Math.round((z[2] - z[0]) / 45)); i < n; i++) {
            const x = z[0] + ((i + 0.5) * (z[2] - z[0])) / n,
              [y0, y1] = o.E > 0 ? [z[3] - 6, z[1] + 6] : [z[1] + 6, z[3] - 6];
            r +=
              arr(x, y0, x, y1, 'stroke="#e3a78f" stroke-width="1"', 0.01) +
              D(`M${N(x)} ${N(y1)}l-3.5 ${o.E > 0 ? 9 : -9}h7Z`, 'fill="#e3a78f" stroke="none"');
          }
      }
      r += poly(L.filter((_, i) => i % 4 == 0 || i == L.length - 1));
      const i = Math.round(((P.length - 1) * Math.max(0, Math.min(100, o.tm))) / 100),
        s = P[i],
        f = A(s),
        V = Math.hypot(s[2], s[3]),
        F = Math.hypot(f[2], f[3]),
        M = L[i];
      r += VV(...M, (s[2] / V) * 56, (-s[3] / V) * 56, '\\vec{v}', VT);
      if (F > 1e-6) r += VV(...M, (f[2] / F) * 50, (-f[3] / F) * 50, '\\vec{F}', RG);
      INFO.set(o.id, [
        o.B && !o.E
          ? `Mouvement uniforme, cercle de rayon R = mv/(|q|B) = ${nb(o.v / Math.abs(o.B * 0.02))}`
          : o.E && !o.B
            ? 'Champ électrique seul : trajectoire parabolique dans le champ.'
            : o.E
              ? `Champs croisés : vitesse de dérive E/B = ${nb(Math.abs(o.E / o.B))}`
              : 'Aucun champ : mouvement rectiligne uniforme.',
      ]);
      return (
        r +
        Ci(...M, 7, o.sg == '+' ? 'fill="#fde4dc" stroke-width="1.4"' : 'fill="#dce8fb" stroke-width="1.4"') +
        lab(o.sg, ...M, '', 14)
      );
    },
  },
);
def(
  'hall',
  'Effet Hall',
  { w2: 200, h: 50, pr: 90, por: 'électrons' },
  {
    norot: 1,
    syn: 'conducteur porteurs tension hall semi conducteur',
    f: ['por:Porteurs de charge:électrons|trous', 'w2:Longueur:n', 'h:Épaisseur:n', 'pr:Largeur:n'],
    box: o => [-o.w2 / 2 - o.pr * 0.28, -o.h / 2 - o.pr * 0.23, o.w2 + o.pr * 0.55, o.h + o.pr * 0.45],
    an: () => [[0, 0]],
    draw(o) {
      const p = (x, y, z) => P3((x * o.pr) / 2, (y * o.w2) / 2, (z * o.h) / 2),
        Q = (l, e) =>
          D(
            'M' +
              l
                .map(q =>
                  p(...q)
                    .map(N)
                    .join(' '),
                )
                .join('L') +
              'Z',
            e + ' stroke-linejoin="round"',
          ),
        e = o.por == 'électrons',
        k0 = K;
      let r =
        Q(
          [
            [-1, -1, 1],
            [-1, 1, 1],
            [1, 1, 1],
            [1, -1, 1],
          ],
          'fill="#f4f5f6"',
        ) +
        Q(
          [
            [1, -1, 1],
            [1, 1, 1],
            [1, 1, -1],
            [1, -1, -1],
          ],
          `fill="${e ? '#dce8fb' : '#fde4dc'}"`,
        ) +
        Q(
          [
            [1, 1, 1],
            [-1, 1, 1],
            [-1, 1, -1],
            [1, 1, -1],
          ],
          'fill="#e4e8eb"',
        );
      for (const y of [-0.7, -0.35, 0, 0.35, 0.7]) {
        r +=
          lab(e ? '-' : '+', ...p(1, y, -0.55), '', 15) +
          lab(e ? '+' : '-', ...p(-1.0, y, 1).map((v, i) => (i ? v - 8 : v)), '', 15);
      }
      const c = p(0, 0, 1);
      r += VV(...p(0, -1.75, 0), 60, 0, '\\vec{j}', BL) + VV(...p(-0.1, 0.55, 1), 0, -70, '\\vec{B}', '#6a3fa0');
      const s = e ? 1 : -1,
        a = p(-s * 0.55, -0.25, 1),
        b = p(s * 0.55, -0.25, 1);
      r += VV(...a, b[0] - a[0], b[1] - a[1], '\\vec{E}_H', RG);
      INFO.set(o.id, [
        `Les porteurs sont déviés vers la face avant, qui se charge ${e ? 'négativement' : 'positivement'}.`,
        'Le signe de la tension de Hall donne celui des porteurs.',
      ]);
      return r;
    },
  },
);
