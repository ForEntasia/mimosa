/* ---------- Primitives ---------- */
let R = 0; // rotation courante, pour garder les textes droits
let LI = 0,
  LO = [];
const lab = (s, x, y, al, z = FS) => {
  const i = LI++,
    q = LO[i];
  return s
    ? `<g data-lab="${i}" transform="rotate(${N(-R)} ${N(x)} ${N(y)})${q ? ` translate(${N(q[0])} ${N(q[1])})` : ''}">${put(math(String(s), z), x, y, al, '$' + s + '$', z)}</g>`
    : '';
};
function off(s, x, y, dist, sg = -1) {
  if (!s) return '';
  const b = math(String(s), FS),
    t = rad(R),
    h = (b.a + b.d) / 2;
  return lab(s, x, y + sg * (dist + (Math.abs(Math.sin(t)) * b.w) / 2 + Math.abs(Math.cos(t)) * h));
}
const D = (d, x = '') => `<path d="${d}" ${x}/>`,
  Ln = (a, b, c, d, x = '') => D(`M${N(a)} ${N(b)}L${N(c)} ${N(d)}`, x),
  Ci = (x, y, r, e = '') => `<circle cx="${N(x)}" cy="${N(y)}" r="${N(r)}" ${e}/>`,
  Re = (x, y, w, h, e = '') => `<rect x="${N(x)}" y="${N(y)}" width="${N(Math.max(0, w))}" height="${N(Math.max(0, h))}" ${e}/>`;
const fl = () => `fill="${esc(K)}" stroke="none"`,
  WH = 'fill="#fff"',
  DA = 'stroke-dasharray="6 5"';
function head(x, y, a, z = 10) {
  const c = Math.cos(a),
    s = Math.sin(a),
    p = (u, v) => N(x + u * c - v * s) + ' ' + N(y + u * s + v * c);
  return D(`M${p(0, 0)}L${p(-z, -z * 0.38)}L${p(-z * 0.75, 0)}L${p(-z, z * 0.38)}Z`, fl());
}
function arr(a, b, c, d, x = '', z = 10) {
  const l = Math.hypot(c - a, d - b);
  if (l < 1) return '';
  const t = Math.atan2(d - b, c - a),
    k = Math.min(z * 0.7, l);
  return Ln(a, b, c - Math.cos(t) * k, d - Math.sin(t) * k, x) + head(c, d, t, Math.min(z, l));
}
const hatch = (l, s = 1) => {
  let d = '';
  for (let x = 4; x <= l; x += 9) d += `M${N(x)} 0l-7 ${8 * s}`;
  return D(d, 'stroke-width="1"');
};
