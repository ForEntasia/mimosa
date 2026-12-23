/* ---------- Types ---------- */
const T = {},
  CAT = [];
let cat;
const C = n => {
  cat = n;
  CAT.push(n);
};
const def = (k, n, d, o) => {
  T[k] = { k, n, cat, d, f: [], ...o };
};
const S = (k, n, d, o) => def(k, n, { x2: 80, y2: 0, ...d }, { seg: 1, ...o });
function dip(k, n, b, body, d = {}, o = {}) {
  S(
    k,
    n,
    { lab: '', u: '', i: '', conv: 'récepteur', side: false, val: '', vv: false, rm: '', ...d },
    {
      elec: 1,
      dip: 1,
      f: [
        'lab:Nom ou valeur',
        'val:Valeur pour les calculs',
        'vv:Écrire cette valeur:b',
        'u:Tension',
        'i:Courant',
        'conv:Convention:récepteur|générateur',
        'side:Nom de l’autre côté:b',
      ],
      draw(o) {
        const l = len(o),
          m = l / 2,
          s = o.side ? 1 : -1;
        let r =
          Ln(0, 0, m - b, 0) +
          Ln(m + b, 0, l, 0) +
          `<g transform="translate(${N(m)} 0)">${body(o)}</g>` +
          off(o.lab, m, 0, 20, s) +
          (o.vv && o.val ? off(valTex(o.val), m, 0, o.u ? 40 : 20, -s) : '');
        if (o.u) {
          const q = -s * 30,
            e = o.conv == 'récepteur' ? -1 : 1;
          r += arr(m - e * 30, q, m + e * 30, q, 'stroke-width="1.4"', 9) + off(o.u, m, q, 6, -s);
        }
        if (o.i) {
          const p = Math.max(8, (m - b) * 0.62);
          r += head(p + 5, 0, 0, 11) + off(o.i, p, 0, 7, s);
        }
        return r;
      },
      ...o,
    },
  );
}
