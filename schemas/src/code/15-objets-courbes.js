C('Courbes');
const PR = {
  'Charge RC': ['1-exp(-x)', 'x', '0;5;0;1,2', 't', 'u_C'],
  'Décharge RC': ['exp(-x)', '', '0;5;0;1,2', 't', 'u_C'],
  'Oscillateur amorti': ['1-exp(-0,3*x)*cos(2*x)', '1', '0;12;0;2', 't', 'u'],
  Sinusoïde: ['sin(x)', '', '0;12,6;-1,4;1,4', 't', 'u'],
  'Bode passe-bas (gain)': ['-10*log(1+10^(2*x))', 'min(0;-20*x)', '-2;2;-45;10', '\\log x', 'G_{dB}'],
  'Bode passe-haut (gain)': ['-10*log(1+10^(-2*x))', 'min(0;20*x)', '-2;2;-45;10', '\\log x', 'G_{dB}'],
  'Bode passe-bas (phase)': ['-atan(10^x)*180/pi', '', '-2;2;-100;20', '\\log x', '\\varphi'],
  'Résonance en intensité': ['1/sqrt(1+25*(x-1/x)^2)', '', '0,01;3;0;1,2', 'x', 'I'],
  'Puits d’énergie potentielle': ['1/x^2-2/x', '', '0,4;6;-1,3;1,2', 'r', 'E_p'],
};
def(
  'courbe',
  'Courbe simple',
  { w2: 260, h: 180, pre: 'Charge RC', e1: '1-exp(-x)', e2: 'x', bo: '0;5;0;1,2', X: 't', Y: 'u_C', cc: '#1d4fc4' },
  {
    syn: 'graphe bode axes fonction resonance',
    f: [
      'pre:Modèle:' + Object.keys(PR).join('|'),
      'e1:Fonction de x',
      'e2:Asymptote (tirets)',
      'bo:x min ; x max ; y min ; y max',
      'X:Axe horizontal',
      'Y:Axe vertical',
      'cc:Courbe:c',
      'w2:Largeur:n',
      'h:Hauteur:n',
    ],
    box: o => [-o.w2 / 2, -o.h / 2, o.w2, o.h],
    h: corner,
    draw(o) {
      const b = String(o.bo)
          .split(';')
          .map(v => parseFloat(v.replace(',', '.'))),
        w = o.w2,
        h = o.h;
      if (b.length < 4 || b.some(v => !isFinite(v)) || b[1] <= b[0] || b[3] <= b[2])
        return Re(-w / 2, -h / 2, w, h) + lab('\\text{Bornes invalides}', 0, 0);
      const X = v => -w / 2 + ((v - b[0]) / (b[1] - b[0])) * (w - 12),
        Y = v => h / 2 - ((v - b[2]) / (b[3] - b[2])) * (h - 12),
        x0 = X(Math.min(b[1], Math.max(b[0], 0))),
        y0 = Y(Math.min(b[3], Math.max(b[2], 0)));
      let r =
        arr(-w / 2, y0, w / 2, y0, 'stroke-width="1.5"') +
        arr(x0, h / 2, x0, -h / 2, 'stroke-width="1.5"') +
        lab(o.X, w / 2 - 4, y0 + 16) +
        lab(o.Y, x0 - 8, -h / 2 + 2, 'r');
      for (const [e, s] of [
        [o.e2, 'stroke-width="1.4" ' + DA],
        [o.e1, `stroke="${esc(o.cc)}"`],
      ])
        if (e)
          try {
            const f = compile(e);
            let d = '',
              on = 0;
            for (let i = 0; i <= 300; i++) {
              const v = b[0] + ((b[1] - b[0]) * i) / 300,
                y = f(v);
              if (!isFinite(y) || y < b[2] || y > b[3]) {
                on = 0;
                continue;
              }
              d += (on ? 'L' : 'M') + N(X(v)) + ' ' + N(Y(y));
              on = 1;
            }
            r += D(d, s);
          } catch (_) {
            r += lab('\\text{Expression non comprise}', 0, 0, '', 14);
          }
      return r;
    },
  },
);
/* Graphe : une courbe ou une consigne par ligne */
const split = t => {
  const l = [];
  let d = 0,
    c = '';
  for (const q of t) {
    if (q == '(') d++;
    if (q == ')') d--;
    if (q == ';' && !d) {
      l.push(c);
      c = '';
    } else c += q;
  }
  l.push(c);
  return l.map(q => q.trim());
};
const nm = s => {
  s = String(s || '').trim();
  return !s || /[\\_^{]/.test(s) || s.length < 3 || /^[A-Z]\w?\s*=/.test(s) ? s : `\\text{${s}}`;
};
function glines(o) {
  return String(o.cb)
    .split('\n')
    .map((raw, i) => {
      const [b, n = '', st = ''] = raw.split('|').map(q => q.trim()),
        z = b.normalize('NFD').replace(/[\u0300-\u036f]/g, ''),
        L = { i, n, st: st.normalize('NFD').replace(/[\u0300-\u036f]/g, '') };
      if (!z) return null;
      let m;
      const F = t => {
        const v = num(t);
        if (!isFinite(v)) throw 0;
        return v;
      };
      try {
        if ((m = /^(points|batons|ligne)\s*:(.*)$/i.exec(z))) {
          L.k = m[1].toLowerCase();
          L.p = [...m[2].matchAll(/\(([^)]*)\)/g)].map(q => q[1].split(';').map(F));
          if (!L.p.length || L.p.some(q => q.length < 2)) throw 0;
        } else if ((m = /^(point|tangente)\s+(\d+)\s*(?:@|en|a)\s*(.+)$/i.exec(z))) {
          L.k = m[1].toLowerCase();
          L.a = +m[2];
          L.x = F(m[3]);
        } else if ((m = /^intersection\s+(\d+)\s*(?:et\s+)?(\d+)$/i.exec(z))) {
          L.k = 'inter';
          L.a = +m[1];
          L.b = +m[2];
        } else if ((m = /^aire\s+(\d+)\s*(?:de|@)?\s+?([^;]+?)\s*(?:;|\ba\b)\s*(.+)$/i.exec(z))) {
          L.k = 'aire';
          L.a = +m[1];
          L.x = F(m[2]);
          L.y = F(m[3]);
        } else if ((m = /^ajustement\s+(\d+)$/i.exec(z))) {
          L.k = 'fit';
          L.a = +m[1];
        } else if (/^x\s*=/.test(z)) {
          const q = split(z);
          if (q.length != 4 || !/^y\s*=/.test(q[1])) throw 0;
          L.k = 'par';
          L.fx = compile(q[0].replace(/^x\s*=/, ''));
          L.fy = compile(q[1].replace(/^y\s*=/, ''));
          L.t0 = F(q[2]);
          L.t1 = F(q[3]);
        } else {
          L.k = 'f';
          L.f = compile(z.replace(/^y\s*=/, ''));
        }
      } catch (_) {
        L.k = 'err';
        L.raw = b;
      }
      return L;
    })
    .filter(Boolean);
}
function gfit(l, a) {
  const q = l.find(e => e.i == a - 1);
  if (!q || q.k != 'points' || q.p.length < 2) return null;
  const n = q.p.length,
    mx = q.p.reduce((s, p) => s + p[0], 0) / n,
    my = q.p.reduce((s, p) => s + p[1], 0) / n,
    sx = q.p.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
  if (!sx) return null;
  const c = q.p.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / sx;
  return [c, my - c * mx];
}
const gf = (l, a) => {
  const q = l.find(e => e.i == a - 1);
  if (!q) return null;
  if (q.k == 'f') return q.f;
  if (q.k == 'fit') {
    const c = gfit(l, q.a);
    return c && (x => c[0] * x + c[1]);
  }
  return null;
};
function gaxes(o) {
  const b = String(o.bo).split(';').map(num);
  if (
    b.length < 4 ||
    b.slice(0, 4).some(v => !isFinite(v)) ||
    b[1] <= b[0] ||
    b[3] <= b[2] ||
    (o.lx && b[0] <= 0) ||
    (o.ly && b[2] <= 0)
  )
    return null;
  const u = (v, a, c, g) => (g ? (Math.log10(v) - Math.log10(a)) / (Math.log10(c) - Math.log10(a)) : (v - a) / (c - a)),
    w = o.w2,
    h = o.h;
  return {
    b,
    X: v => -w / 2 + u(v, b[0], b[1], o.lx) * (w - 14),
    Y: v => h / 2 - u(v, b[2], b[3], o.ly) * (h - 14),
    inv: x => {
      const q = (x + w / 2) / (w - 14);
      return o.lx ? 10 ** (Math.log10(b[0]) + q * (Math.log10(b[1]) - Math.log10(b[0]))) : b[0] + q * (b[1] - b[0]);
    },
  };
}
const ticks = (a, b, lg, n) => {
  const l = [];
  if (lg) {
    for (let e = Math.floor(Math.log10(a)); e <= Math.ceil(Math.log10(b)); e++)
      for (let k = 1; k < 10; k++) {
        const v = k * 10 ** e;
        if (v >= a * 0.999 && v <= b * 1.001) l.push([v, k == 1]);
      }
    return l;
  }
  const q = (b - a) / n,
    p = 10 ** Math.floor(Math.log10(q)),
    s = [1, 2, 5, 10].map(k => k * p).find(k => k >= q * 0.999);
  for (let i = Math.ceil(a / s - 1e-9); i * s <= b + s * 1e-6; i++) l.push([+(i * s).toPrecision(12), true]);
  return l;
};
function roots(f, a, b, lg) {
  const l = [],
    g = i => (lg ? a * (b / a) ** (i / 400) : a + ((b - a) * i) / 400);
  for (let i = 0; i < 400; i++) {
    let u = g(i),
      v = g(i + 1),
      fu = f(u),
      fw = f(v);
    if (!isFinite(fu) || !isFinite(fw)) continue;
    if (fu == 0) {
      l.push(u);
      continue;
    }
    if (fu * fw < 0) {
      const j = Math.abs(fu) + Math.abs(fw);
      for (let k = 0; k < 50; k++) {
        const m = (u + v) / 2,
          fm = f(m);
        if (fu * fm <= 0) v = m;
        else {
          u = m;
          fu = fm;
        }
      }
      if (Math.abs(f((u + v) / 2)) < j * 0.01 + 1e-9) l.push((u + v) / 2);
    }
  }
  return l.slice(0, 12);
}
const GC = ['#1d4fc4', '#c62828', '#2e7d32', '#b45309', '#6a3fa0', '#0f7c8a'];
const GP = {
  Fonction: ['sin(x) | u', '0 ; 12,6 ; -1,4 ; 1,4', 't', 'u'],
  'Chronogramme de hacheur': ['creneau(x; 0,4) | u\naire 1 0 ; 0,4', '0 ; 3 ; 0 ; 1,3', 't/T', 'u/E'],
  'Spectre en bâtons': ['batons : (1 ; 1) (3 ; 0,33) (5 ; 0,2) (7 ; 0,14)', '0 ; 8 ; 0 ; 1,2', 'f/f_1', 'c_n'],
  'Bode du 2e ordre': [
    '-10*log((1-x^2)^2+(x/5)^2) | Q=5\n-10*log((1-x^2)^2+(x/0,5)^2) | Q=0{,}5\nmin(0; -40*log(x)) | | tirets',
    '0,01 ; 100 ; -80 ; 25',
    '\\omega/\\omega_0',
    'G_{dB}',
    1,
  ],
  'Résonance selon Q': [
    '1/sqrt((1-x^2)^2+(x/5)^2) | Q=5\n1/sqrt((1-x^2)^2+(x/2)^2) | Q=2\n1/sqrt((1-x^2)^2+(x/0,5)^2) | Q=0{,}5',
    '0 ; 2,5 ; 0 ; 5,5',
    '\\omega/\\omega_0',
    'H',
  ],
  'Cycle d’hystérésis': [
    'ligne : (-3 ; -1) (1 ; -1) (1 ; 1) (3 ; 1) | | fleches\nligne : (3 ; 1) (-1 ; 1) (-1 ; -1) (-3 ; -1) | | fleches',
    '-3,3 ; 3,5 ; -1,5 ; 1,6',
    'u_e',
    'u_s',
  ],
  'Portrait de phase': [
    'x = cos(t) ; y = -sin(t) ; 0 ; 6,2832 | | fleches\nx = 2*cos(t) ; y = -2*sin(t) ; 0 ; 6,2832 | | fleches\nx = 3*cos(t) ; y = -3*sin(t) ; 0 ; 6,2832 | | fleches',
    '-3,6 ; 3,8 ; -3,6 ; 3,8',
    'x',
    '\\dot{x}/\\omega_0',
  ],
  'Portrait de phase amorti': [
    'x = 3*exp(-0,1*t)*cos(t) ; y = -3*exp(-0,1*t)*(sin(t)+0,1*cos(t)) ; 0 ; 30 | | fleches',
    '-3,6 ; 3,8 ; -3,6 ; 3,8',
    'x',
    '\\dot{x}/\\omega_0',
  ],
  'Point de fonctionnement': ['6-2*x | générateur\n1,5*x | récepteur\nintersection 1 2 | M', '0 ; 3,6 ; 0 ; 7', 'i', 'u'],
  'Mesures et ajustement': [
    'points : (1 ; 2,1 ; 0,2) (2 ; 3,9 ; 0,2) (3 ; 6,2 ; 0,3) (4 ; 7,8 ; 0,3) (5 ; 10,1 ; 0,4)\najustement 1',
    '0 ; 6 ; 0 ; 12',
    'x',
    'y',
  ],
  'Tangente et temps caractéristique': [
    '1-exp(-x) | u_C/E\ntangente 1 @ 0\n1 | | tirets',
    '0 ; 5,5 ; 0 ; 1,3',
    't/\\tau',
    'u_C/E',
  ],
  'Traînée d’une sphère': [
    '24/x+6/(1+sqrt(x))+0,4 | sphère\n24/x | Stokes | tirets',
    '0,1 ; 100000 ; 0,1 ; 300',
    'Re',
    'C_x',
    1,
    1,
  ],
  'Atmosphère isotherme': ['exp(-x) | P/P_0\ntangente 1 @ 0', '0 ; 4 ; 0 ; 1,2', 'z/H', 'P/P_0'],
  'Cycle d’hystérésis magnétique': [
    'x = t ; y = th(1,6*(t-0,7)) ; -3 ; 3 | | fleches\nx = -t ; y = th(1,6*(-t+0,7)) ; -3 ; 3 | | fleches',
    '-3,3 ; 3,5 ; -1,3 ; 1,4',
    'H',
    'B',
  ],
  'Onde stationnaire': ['sin(3*pi*x)\n-sin(3*pi*x) | | tirets', '0 ; 1,05 ; -1,3 ; 1,4', 'x/L', 'y'],
};
def(
  'graphe',
  'Graphe complet',
  {
    w2: 300,
    h: 200,
    pre: 'Fonction',
    cb: GP.Fonction[0],
    bo: GP.Fonction[1],
    X: 't',
    Y: 'u',
    lx: false,
    ly: false,
    gr: 'aucune',
    qd: false,
  },
  {
    syn: 'courbe fonction bode spectre chronogramme hysteresis phase points mesures regression parametree logarithmique',
    f: [
      'pre:Modèle:' + Object.keys(GP).join('|'),
      'cb:Une courbe par ligne:t',
      'bo:x min ; x max ; y min ; y max',
      'X:Axe horizontal',
      'Y:Axe vertical',
      'gr:Graduations:aucune|automatiques',
      'qd:Quadrillage:b',
      'lx:Horizontal logarithmique:b',
      'ly:Vertical logarithmique:b',
      'w2:Largeur:n',
      'h:Hauteur:n',
    ],
    box: o => [-o.w2 / 2, -o.h / 2, o.w2, o.h],
    h(o) {
      const l = corner(o),
        A = gaxes(o);
      if (A) {
        const G = glines(o);
        for (const q of G)
          if (q.k == 'point' || q.k == 'tangente') {
            const f = gf(G, q.a);
            if (f) {
              const y = f(q.x);
              if (isFinite(y))
                l.push([
                  A.X(q.x),
                  A.Y(y),
                  (o, x) => {
                    const v = Math.min(A.b[1], Math.max(A.b[0], A.inv(x))),
                      t = String(o.cb).split('\n');
                    t[q.i] = t[q.i].replace(
                      /^(\s*\S+\s+\d+\s*(?:@|en|à|a)\s*)[^|]*?(\s*(?:\|.*)?)$/i,
                      (_, a, b) => a + fv(v) + b,
                    );
                    o.cb = t.join('\n');
                  },
                ]);
            }
          }
      }
      return l;
    },
    draw(o) {
      INFO.delete(o.id);
      const w = o.w2,
        h = o.h,
        A = gaxes(o);
      if (!A) return Re(-w / 2, -h / 2, w, h) + lab('\\text{Bornes invalides}', 0, 0);
      const { b, X, Y } = A,
        x0 = o.lx ? -w / 2 : X(Math.min(b[1], Math.max(b[0], 0))),
        y0 = o.ly ? h / 2 : Y(Math.min(b[3], Math.max(b[2], 0))),
        G = glines(o),
        inf = [],
        ink = K;
      let r = '',
        up = '';
      const tx = ticks(b[0], b[1], o.lx, 6),
        ty = ticks(b[2], b[3], o.ly, 5),
        pw = v => `10^{${Math.round(Math.log10(v))}}`;
      if (o.qd) {
        for (const [v, M] of tx) r += Ln(X(v), h / 2, X(v), -h / 2 + 14, `stroke="#c3ccd4" stroke-width="${M ? 0.9 : 0.4}"`);
        for (const [v, M] of ty) r += Ln(-w / 2, Y(v), w / 2 - 14, Y(v), `stroke="#c3ccd4" stroke-width="${M ? 0.9 : 0.4}"`);
      }
      const cx = (x, y) => x >= b[0] - 1e-9 && x <= b[1] + 1e-9 && y >= b[2] - 1e-9 && y <= b[3] + 1e-9 && isFinite(x + y);
      let ci = 0;
      const colr = new Map();
      for (const q of G)
        if (!['err', 'aire', 'tangente', 'point', 'inter', 'fit'].includes(q.k)) colr.set(q.i, GC[ci++ % GC.length]);
      for (const q of G) if (q.a && !colr.has(q.i)) colr.set(q.i, colr.get(q.a - 1) || ink);
      for (const q of G)
        if (q.k == 'aire') {
          const f = gf(G, q.a);
          if (!f) continue;
          const u = Math.max(b[0], Math.min(q.x, q.y)),
            v = Math.min(b[1], Math.max(q.x, q.y)),
            cl = y => Y(Math.min(b[3], Math.max(b[2], y))),
            z = o.ly ? h / 2 : cl(0);
          let d = `M${N(X(u))} ${N(z)}`,
            S = 0;
          const n = 300;
          for (let i = 0; i <= n; i++) {
            const x = u + ((v - u) * i) / n,
              y = f(x);
            if (isFinite(y)) d += `L${N(X(x))} ${N(cl(y))}`;
            if (i < n) S += (f(u + ((v - u) * (i + 0.5)) / n) * (v - u)) / n;
          }
          r += D(d + `L${N(X(v))} ${N(z)}Z`, `fill="${colr.get(q.i)}" fill-opacity=".16" stroke="none"`);
          if (isFinite(S)) inf.push(`Aire sous la courbe ${q.a} : ${nb(S)}`);
        }
      r += arr(-w / 2, y0, w / 2, y0, 'stroke-width="1.5"') + arr(x0, h / 2, x0, -h / 2, 'stroke-width="1.5"');
      if (o.gr == 'automatiques') {
        for (const [v, M] of tx) {
          if (!o.lx && Math.abs(X(v) - x0) < 3 && y0 < h / 2 - 4) continue;
          r += Ln(X(v), y0 - (M ? 4 : 2), X(v), y0 + (M ? 4 : 2), 'stroke-width="1"');
          if (M) r += lab(o.lx ? pw(v) : fv(v).replace(',', '{,}'), X(v), (o.lx ? h / 2 : y0) + 15, '', 13);
        }
        for (const [v, M] of ty) {
          if (!o.ly && Math.abs(Y(v) - y0) < 3 && x0 > -w / 2 + 4) continue;
          r += Ln(x0 - (M ? 4 : 2), Y(v), x0 + (M ? 4 : 2), Y(v), 'stroke-width="1"');
          if (M) r += lab(o.ly ? pw(v) : fv(v).replace(',', '{,}'), x0 - 8, Y(v), 'r', 13);
        }
      }
      r += lab(o.X, w / 2 + 8, y0, 'l') + lab(o.Y, x0, -h / 2 - 13);
      const CV = [];
      for (const q of G) {
        const c = colr.get(q.i) || ink,
          da = /tiret/.test(q.st) ? DA : /point/.test(q.st) ? 'stroke-dasharray="1 5"' : '',
          sk = `stroke="${c}" stroke-linejoin="round" ${da}`,
          fle = /fleche/.test(q.st),
          txt = (t, x, y, al) => {
            const k = K;
            K = c;
            const s = lab(nm(t), x, y, al, 16);
            K = k;
            return s;
          },
          hd = (a, e) => {
            const k = K;
            K = c;
            const s = head((a[0] + e[0]) / 2, (a[1] + e[1]) / 2, Math.atan2(e[1] - a[1], e[0] - a[0]), 10);
            K = k;
            return s;
          };
        if (q.k == 'f' || q.k == 'par' || q.k == 'fit') {
          const cf = q.k == 'fit' && gfit(G, q.a),
            f = q.k == 'f' ? q.f : cf && (x => cf[0] * x + cf[1]);
          if (q.k == 'fit') {
            if (!f) continue;
            inf.push(`Ajustement : y = ${nb(cf[0])} x ${cf[1] < 0 ? '−' : '+'} ${nb(Math.abs(cf[1]))}`);
          }
          let d = '',
            on = 0,
            last,
            P = [];
          const n = q.k == 'par' ? 600 : 500;
          for (let i = 0; i <= n; i++) {
            let x, y;
            if (q.k == 'par') {
              const t = q.t0 + ((q.t1 - q.t0) * i) / n;
              x = q.fx(t);
              y = q.fy(t);
            } else {
              x = o.lx ? b[0] * (b[1] / b[0]) ** (i / n) : b[0] + ((b[1] - b[0]) * i) / n;
              y = f(x);
            }
            if (!cx(x, y)) {
              on = 0;
              P.push(null);
              continue;
            }
            last = [X(x), Y(y)];
            P.push(last);
            d += (on ? 'L' : 'M') + N(last[0]) + ' ' + N(last[1]);
            on = 1;
          }
          if (d) up += D(d, sk + (q.k == 'fit' && !da ? DA : ''));
          if (fle)
            for (const u of [0.12, 0.45, 0.78]) {
              const i = Math.round(n * u),
                a = P[i],
                e = P[i + 4];
              if (a && e) up += hd(a, e);
            }
          if (q.k != 'par') CV.push({ q, P, txt });
          else if (q.n && last) up += txt(q.n, last[0] + 10, last[1] - 13, 'l');
        } else if (q.k == 'points') {
          for (const [x, y, e] of q.p)
            if (cx(x, y)) {
              const a = X(x),
                z = Y(y);
              up += D(`M${N(a - 4)} ${N(z)}H${N(a + 4)}M${N(a)} ${N(z - 4)}V${N(z + 4)}`, `stroke="${c}"`);
              if (e > 0)
                up += D(
                  `M${N(a)} ${N(Y(Math.min(b[3], y + e)))}V${N(Y(Math.max(b[2], y - e)))}M${N(a - 4)} ${N(Y(Math.min(b[3], y + e)))}H${N(a + 4)}M${N(a - 4)} ${N(Y(Math.max(b[2], y - e)))}H${N(a + 4)}`,
                  `stroke="${c}" stroke-width="1.2"`,
                );
            }
        } else if (q.k == 'batons') {
          for (const [x, y] of q.p)
            if (cx(x, y)) up += Ln(X(x), o.ly ? h / 2 : Y(Math.max(b[2], 0)), X(x), Y(y), `stroke="${c}" stroke-width="3"`);
        } else if (q.k == 'ligne') {
          const P = q.p.filter(p => cx(...p)).map(p => [X(p[0]), Y(p[1])]);
          if (P.length > 1) {
            up += D('M' + P.map(p => p.map(N).join(' ')).join('L'), sk);
            if (fle) for (let i = 1; i < P.length; i++) up += hd(P[i - 1], P[i]);
          }
          if (q.n && P.length) up += txt(q.n, P.at(-1)[0], P.at(-1)[1] - 13);
        } else if (q.k == 'tangente') {
          const f = gf(G, q.a);
          if (!f) continue;
          const e = (b[1] - b[0]) * 1e-5,
            m = (f(q.x + e) - f(q.x - e)) / 2 / e,
            y1 = f(q.x);
          if (!isFinite(m + y1)) continue;
          let d = '',
            on = 0;
          for (let i = 0; i <= 300; i++) {
            const x = o.lx ? b[0] * (b[1] / b[0]) ** (i / 300) : b[0] + ((b[1] - b[0]) * i) / 300,
              y = y1 + m * (x - q.x);
            if (cx(x, y)) {
              d += (on ? 'L' : 'M') + N(X(x)) + ' ' + N(Y(y));
              on = 1;
            } else on = 0;
          }
          up += D(d, `stroke="${c}" stroke-width="1.4" ${DA}`) + Ci(X(q.x), Y(y1), 3, `fill="${c}" stroke="none"`);
          inf.push(`Pente de la tangente en ${nb(q.x)} : ${nb(m)}`);
        } else if (q.k == 'point') {
          const f = gf(G, q.a),
            y = f && f(q.x);
          if (f && cx(q.x, y)) {
            up +=
              Ci(X(q.x), Y(y), 3.5, `fill="${c}" stroke="none"`) +
              D(`M${N(X(q.x))} ${N(Y(y))}V${N(y0)}M${N(X(q.x))} ${N(Y(y))}H${N(x0)}`, `stroke="${c}" stroke-width="1" ${DA}`) +
              txt(q.n, X(q.x) + 8, Y(y) - 13, 'l');
            inf.push(`${q.n || 'Point'} : (${nb(q.x)} ; ${nb(y)})`);
          }
        } else if (q.k == 'inter') {
          const f = gf(G, q.a),
            g = gf(G, q.b);
          if (!f || !g) continue;
          for (const x of roots(x => f(x) - g(x), b[0], b[1], o.lx)) {
            const y = f(x);
            if (!cx(x, y)) continue;
            up +=
              Ci(X(x), Y(y), 3.5, `fill="${ink}" stroke="none"`) +
              D(`M${N(X(x))} ${N(Y(y))}V${N(y0)}M${N(X(x))} ${N(Y(y))}H${N(x0)}`, `stroke-width="1" ${DA}`) +
              lab(nm(q.n), X(x) + 8, Y(y) - 13, 'l', 16);
            inf.push(`Intersection${q.n ? ' ' + q.n : ''} : (${nb(x)} ; ${nb(y)})`);
          }
        }
      }
      const mis = [];
      for (const { q, P, txt } of CV)
        if (q.n) {
          const wd = math(nm(q.n), 16).w;
          let B = null;
          for (let i = 15; i <= 490; i += 5) {
            const m = P[i];
            if (!m) continue;
            const near2 = CV.filter(e => e.q != q && e.P[i]).map(e => e.P[i][1] - m[1]),
              sl =
                P[i - 10] && P[i + 10] ? Math.abs(P[i + 10][1] - P[i - 10][1]) / Math.abs(P[i + 10][0] - P[i - 10][0] || 1) : 1;
            for (const sg of [-1, 1]) {
              const y = m[1] + sg * 14,
                x = m[0] + (sl > 0.5 ? (wd / 2 + 6) * ((P[i + 5] || m)[1] > m[1] == sg < 0 ? 1 : -1) : 0);
              if (x - wd / 2 < -w / 2 || x + wd / 2 > w / 2 + 10 || y < -h / 2 || y > h / 2 + 4) continue;
              const d = Math.min(34, ...near2.map(v => Math.abs(v - sg * 14))),
                e = Math.min(1, ...mis.map(p => (Math.abs(p[0] - x) < (p[2] + wd) / 2 + 6 && Math.abs(p[1] - y) < 18 ? 0 : 1))),
                sc = d * e + i * 0.02 + (sg < 0 ? 3 : 0) - (Math.abs(y - y0) < 10 ? 12 : 0);
              if (!B || sc > B[0]) B = [sc, x, y];
            }
          }
          if (B) {
            mis.push([B[1], B[2], wd]);
            up += txt(q.n, B[1], B[2]);
          }
        }
      if (inf.length) INFO.set(o.id, inf);
      return r + up;
    },
  },
);
def(
  'vars',
  'Paramètres partagés',
  { txt: 'alpha = 30 [0 ; 60]', cache: true },
  {
    norot: 1,
    syn: 'variable curseur lien valeur',
    f: ['txt:Un paramètre par ligne:t', 'cache:Masquer à l’export:b'],
    box: o => [-4, -14, 150, Math.max(1, String(o.txt).split('\n').length) * 24 + 4],
    draw(o) {
      if (o.cache && EXP) return '';
      return vlines(o)
        .map((l, i) =>
          l.err
            ? put(mixed(l.err, 15), 0, i * 24, 'l', l.err, 15)
            : lab(
                `${SY[l.n] ? '\\' + l.n : l.n.length > 1 ? `\\text{${l.n}}` : l.n} = ${fv(VARS[l.n] ?? 0).replace(',', '{,}')}`,
                0,
                i * 24,
                'l',
                17,
              ),
        )
        .join('');
    },
  },
);
