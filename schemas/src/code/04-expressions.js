/* ---------- Expressions ---------- */
const fr = x => x - Math.floor(x),
  FN = {
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    exp: Math.exp,
    ln: Math.log,
    log: Math.log10,
    sqrt: Math.sqrt,
    racine: Math.sqrt,
    abs: Math.abs,
    atan: Math.atan,
    arctan: Math.atan,
    asin: Math.asin,
    arcsin: Math.asin,
    acos: Math.acos,
    arccos: Math.acos,
    sh: Math.sinh,
    ch: Math.cosh,
    th: Math.tanh,
    min: Math.min,
    max: Math.max,
    H: x => (x < 0 ? 0 : 1),
    signe: Math.sign,
    creneau: (x, a = 0.5) => (fr(x) < a ? 1 : 0),
    tri: x => 1 - Math.abs(2 * fr(x) - 1),
    dent: fr,
  };
let VARS = {};
const CC = new Map();
function compile(src, env = VARS) {
  // x ou t : variable ; « ; » sépare les arguments ; virgule décimale acceptée
  const key = src + '\u0001' + JSON.stringify(env);
  if (CC.has(key)) return CC.get(key);
  if (CC.size > 600) CC.clear();
  let s = String(src)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/−/g, '-')
      .replace(/·|×/g, '*')
      .replace(/(\d),(\d)/g, '$1.$2')
      .replace(/\s/g, ''),
    i = 0,
    dp = 0;
  const add = () => {
    let a = mul();
    while (s[i] == '+' || s[i] == '-') {
      const o = s[i++],
        l = a,
        r = mul();
      a = o == '+' ? x => l(x) + r(x) : x => l(x) - r(x);
    }
    return a;
  };
  const mul = () => {
    let a = un();
    for (;;) {
      if (s[i] == '*' || s[i] == '/') {
        const o = s[i++],
          l = a,
          r = un();
        a = o == '*' ? x => l(x) * r(x) : x => l(x) / r(x);
      } else if (i < s.length && /[A-Za-zα-ωΑ-Ω(]/.test(s[i])) {
        const l = a,
          r = pw();
        a = x => l(x) * r(x);
      } else return a;
    }
  };
  const un = () => {
    if (s[i] == '-') {
      i++;
      const a = un();
      return x => -a(x);
    }
    if (s[i] == '+') i++;
    return pw();
  };
  const pw = () => {
    const a = at();
    if (s[i] == '^') {
      i++;
      const b = un();
      return x => Math.pow(a(x), b(x));
    }
    return a;
  };
  const at = () => {
    if (++dp > 400) throw 0;
    if (s[i] == '(') {
      i++;
      const a = add();
      if (s[i++] != ')') throw 0;
      return a;
    }
    let m = /^\d+(\.\d+)?/.exec(s.slice(i));
    if (m) {
      i += m[0].length;
      const v = +m[0];
      return () => v;
    }
    m = /^[A-Za-zα-ωΑ-Ω]\w*/.exec(s.slice(i));
    if (!m) throw 0;
    i += m[0].length;
    const n = m[0],
      g = GR[n] || n;
    if (Object.hasOwn(env, g)) {
      const v = env[g];
      return () => v;
    }
    if (n == 'x' || n == 't') return x => x;
    if (g == 'pi') return () => Math.PI;
    if (n == 'e') return () => Math.E;
    if (!Object.hasOwn(FN, n) || s[i++] != '(') throw 0;
    const a = [add()];
    while (s[i] == ';') {
      i++;
      a.push(add());
    }
    if (s[i++] != ')') throw 0;
    return x => FN[n](...a.map(f => f(x)));
  };
  if (!s) throw 0;
  const r = add();
  if (i < s.length) throw 0;
  CC.set(key, r);
  return r;
}
const GR = Object.fromEntries(
  'alpha beta gamma delta epsilon eta theta kappa lambda mu nu pi rho sigma tau phi psi omega Delta Gamma Phi Psi Omega Sigma Lambda'
    .split(' ')
    .map(n => [SY[n], n]),
);
const num = t => {
    t = String(t ?? '').trim();
    if (!t) return NaN;
    try {
      return compile(t)(0);
    } catch (_) {
      return NaN;
    }
  },
  fv = v => String(N(v)).replace('.', ',');
