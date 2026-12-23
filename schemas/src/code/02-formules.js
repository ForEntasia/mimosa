/* ---------- Mini-LaTeX ---------- */
const FF = '"STIX Two Text","Times New Roman",Times,serif',
  mc = document.createElement('canvas').getContext('2d');
const SY = {
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  varepsilon: 'ε',
  eta: 'η',
  theta: 'θ',
  kappa: 'κ',
  lambda: 'λ',
  mu: 'μ',
  nu: 'ν',
  pi: 'π',
  rho: 'ρ',
  sigma: 'σ',
  tau: 'τ',
  phi: 'φ',
  varphi: 'φ',
  psi: 'ψ',
  omega: 'ω',
  Delta: 'Δ',
  Gamma: 'Γ',
  Phi: 'Φ',
  Psi: 'Ψ',
  Omega: 'Ω',
  Sigma: 'Σ',
  Lambda: 'Λ',
  Pi: 'Π',
  Theta: 'Θ',
  Xi: 'Ξ',
  chi: 'χ',
  zeta: 'ζ',
  xi: 'ξ',
  infty: '∞',
  cdot: '·',
  times: '×',
  pm: '±',
  leq: '≤',
  geq: '≥',
  neq: '≠',
  approx: '≈',
  simeq: '≃',
  wedge: '∧',
  oint: '∮',
  iint: '∬',
  sum: '∑',
  gg: '≫',
  ll: '≪',
  propto: '∝',
  langle: '⟨',
  rangle: '⟩',
  to: '→',
  rightarrow: '→',
  partial: '∂',
  nabla: '∇',
  ell: 'ℓ',
  hbar: 'ℏ',
  circ: '°',
  perp: '⊥',
  parallel: '∥',
  int: '∫',
  log: 'log ',
  ln: 'ln ',
  cos: 'cos ',
  sin: 'sin ',
  tan: 'tan ',
  exp: 'exp ',
};
let K = '#1b2a3a';
function glyph(s, z, it) {
  mc.font = (it ? 'italic ' : '') + z + 'px ' + FF;
  const w = mc.measureText(s).width;
  return {
    w,
    a: z * 0.7,
    d: z * 0.22,
    f: (x, y) =>
      `<text x="${N(x)}" y="${N(y)}" font-size="${N(z)}"${it ? ' font-style="italic"' : ''} xml:space="preserve">${esc(s)}</text>`,
  };
}
function rowB(l) {
  return {
    w: l.reduce((s, b) => s + b.w, 0),
    a: Math.max(0, ...l.map(b => b.a)),
    d: Math.max(0, ...l.map(b => b.d)),
    f: (x, y) =>
      l
        .map(b => {
          const r = b.f(x, y);
          x += b.w;
          return r;
        })
        .join(''),
  };
}
const ln = (x1, y1, x2, y2, w = 1.1) =>
  `<path d="M${N(x1)} ${N(y1)}L${N(x2)} ${N(y2)}" stroke="${esc(K)}" stroke-width="${w}" fill="none"/>`;
function math(s, z) {
  let i = 0;
  function arg(z, rm) {
    while (s[i] == ' ') i++;
    if (s[i] == '{') {
      i++;
      const r = row(z, rm);
      i++;
      return r;
    }
    if (i >= s.length) return rowB([]);
    return atom(z, rm);
  }
  function atom(z, rm) {
    const c = s[i++];
    if (c == '{') {
      const r = row(z, rm);
      i++;
      return r;
    }
    if (c == '\\') {
      let n = '';
      while (i < s.length && /[a-zA-Z]/.test(s[i])) n += s[i++];
      if (!n) {
        i++;
        return { w: z * 0.2, a: 0, d: 0, f: () => '' };
      }
      if (n == 'vec' || n == 'overrightarrow') {
        const b = arg(z, rm);
        return {
          w: b.w + 1,
          a: b.a + z * 0.24,
          d: b.d,
          f: (x, y) => {
            const t = y - b.a - z * 0.13,
              e = x + Math.max(b.w, z * 0.45) + 1;
            return b.f(x, y) + ln(x, t, e, t) + ln(e - z * 0.17, t - z * 0.11, e, t) + ln(e - z * 0.17, t + z * 0.11, e, t);
          },
        };
      }
      if (n == 'bar' || n == 'overline') {
        const b = arg(z, rm);
        return {
          w: b.w,
          a: b.a + z * 0.14,
          d: b.d,
          f: (x, y) => b.f(x, y) + ln(x, y - b.a - z * 0.08, x + b.w, y - b.a - z * 0.08),
        };
      }
      if (n == 'underline') {
        const b = arg(z, rm);
        return { w: b.w, a: b.a, d: b.d + z * 0.05, f: (x, y) => b.f(x, y) + ln(x, y + z * 0.14, x + b.w, y + z * 0.14) };
      }
      if (n == 'dot' || n == 'ddot') {
        const b = arg(z, rm);
        return {
          w: b.w,
          a: b.a + z * 0.18,
          d: b.d,
          f: (x, y) =>
            b.f(x, y) +
            (n == 'dot' ? [0] : [-1, 1])
              .map(
                k =>
                  `<circle cx="${N(x + b.w / 2 + k * z * 0.12 + z * 0.04)}" cy="${N(y - b.a - z * 0.04)}" r="${N(z * 0.055)}"/>`,
              )
              .join(''),
        };
      }
      if (n == 'frac') {
        const p = arg(z * 0.8, rm),
          q = arg(z * 0.8, rm),
          w = Math.max(p.w, q.w) + 4;
        return {
          w: w + 4,
          a: p.a + p.d + z * 0.36,
          d: q.a + q.d - z * 0.1,
          f: (x, y) =>
            p.f(x + 2 + (w - p.w) / 2, y - z * 0.36 - p.d) +
            ln(x + 2, y - z * 0.26, x + 2 + w, y - z * 0.26) +
            q.f(x + 2 + (w - q.w) / 2, y - z * 0.12 + q.a),
        };
      }
      if (n == 'sqrt') {
        const b = arg(z, rm),
          h = b.a + z * 0.12;
        return {
          w: b.w + z * 0.55,
          a: h + 2,
          d: b.d,
          f: (x, y) =>
            b.f(x + z * 0.5, y) +
            ln(x, y - z * 0.25, x + z * 0.2, y + b.d * 0.6) +
            ln(x + z * 0.2, y + b.d * 0.6, x + z * 0.42, y - h) +
            ln(x + z * 0.42, y - h, x + z * 0.52 + b.w, y - h),
        };
      }
      if (n == 'left') {
        // parenthèses, crochets et barres à la hauteur de leur contenu
        const o = s[i++] == '\\' ? s[i++] : s[i - 1];
        let k = 1,
          j = i;
        for (; j < s.length && k; j++) k += s.startsWith('\\left', j) ? 1 : s.startsWith('\\right', j) ? -1 : 0;
        const b = math(s.slice(i, j - 1), z);
        i = j + 5;
        const c = s[i++] == '\\' ? s[i++] : s[i - 1],
          e = z * 0.3,
          tr = (d, x, y, g) => {
            const h = y - b.a - 1,
              q = y + b.d + 1,
              m = (h + q) / 2,
              u = x + (g ? e * 0.85 : e * 0.15),
              v = x + (g ? e * 0.15 : e * 0.85),
              p = {
                '(': `M${N(u)} ${N(h)}Q${N(2 * v - u)} ${N(m)} ${N(u)} ${N(q)}`,
                '[': `M${N(u)} ${N(h)}H${N(v)}V${N(q)}H${N(u)}`,
                '|': `M${N(x + e / 2)} ${N(h)}V${N(q)}`,
                '{': `M${N(u)} ${N(h)}Q${N((u + v) / 2)} ${N(h)} ${N((u + v) / 2)} ${N((h + m) / 2)}Q${N((u + v) / 2)} ${N(m)} ${N(v)} ${N(m)}Q${N((u + v) / 2)} ${N(m)} ${N((u + v) / 2)} ${N((q + m) / 2)}Q${N((u + v) / 2)} ${N(q)} ${N(u)} ${N(q)}`,
              }[{ ')': '(', ']': '[', '}': '{' }[d] || d];
            return p ? `<path d="${p}" stroke="${esc(K)}" stroke-width="${N(z * 0.06)}" fill="none"/>` : '';
          };
        return { w: b.w + 2 * e, a: b.a + 1, d: b.d + 1, f: (x, y) => tr(o, x, y, 1) + b.f(x + e, y) + tr(c, x + e + b.w, y, 0) };
      }
      if (n == 'text' || n == 'mathrm' || n == 'rm') return arg(z, true);
      const u = SY[n];
      return u ? glyph(u, z, !rm && /^[α-ω]$/.test(u)) : glyph('\\' + n, z);
    }
    if (c == '-') return glyph(rm ? '-' : '−', z);
    if (c == "'") return glyph('′', z);
    if ('=+<>'.includes(c)) return glyph(' ' + c + ' ', z);
    return glyph(c, z, !rm && /[a-zA-Zα-ωℓ]/.test(c));
  }
  function row(z, rm) {
    const l = [];
    while (i < s.length && s[i] != '}') {
      const c = s[i];
      if (c == '_' || c == '^') {
        i++;
        const b = arg(z * 0.7, rm),
          p = l.pop() || rowB([]);
        const q = p.base || p,
          sb = c == '_' ? b : p.sb,
          sp = c == '^' ? b : p.sp;
        l.push({
          base: q,
          sb,
          sp,
          w: q.w + Math.max(sb ? sb.w : 0, sp ? sp.w : 0) + 1,
          a: Math.max(q.a, sp ? z * 0.38 + sp.a : 0),
          d: Math.max(q.d, sb ? z * 0.2 + sb.d : 0),
          f: (x, y) => q.f(x, y) + (sb ? sb.f(x + q.w + 0.5, y + z * 0.2) : '') + (sp ? sp.f(x + q.w + 0.5, y - z * 0.38) : ''),
        });
      } else if (c == ' ' && !rm) {
        i++;
        l.push({ w: z * 0.18, a: 0, d: 0, f: () => '' });
      } else l.push(atom(z, rm));
    }
    return rowB(l);
  }
  const l = [];
  while (i < s.length) {
    l.push(row(z));
    if (s[i] == '}') i++;
  }
  return rowB(l);
}
const FS = 18;
function mixed(s, z) {
  return rowB(
    String(s)
      .split('$')
      .map((t, i) => (i % 2 ? math(t, z) : glyph(t, z)))
      .filter(b => b.w),
  );
}
function put(b, x, y, al, tx, z) {
  const x0 = x;
  x -= al == 'l' ? 0 : al == 'r' ? b.w : b.w / 2;
  return `<g fill="${esc(K)}" stroke="none" font-family='${FF}'${tx == null ? '' : ` data-tex="${esc(tx)}" data-p="${N(x0)},${N(y)},${al || ''},${N(z || FS)}"`}>${b.f(x, y + (b.a - b.d) / 2)}</g>`;
}
