/* ---------- Paramètres partagés ---------- */
const RES = /^(x|t|e|pi)$/;
let VERR = [];
function vlines(o) {
  return String(o.txt)
    .split('\n')
    .map((l, i) => {
      const m = /^\s*([A-Za-zα-ωΑ-Ω]\w*)\s*=\s*([^[]+?)\s*(?:\[\s*([^;\]]+);([^\]]+)\])?\s*$/.exec(l);
      return m ? { i, n: GR[m[1]] || m[1], e: m[2], a: m[3], b: m[4] } : l.trim() ? { i, err: l.trim() } : null;
    })
    .filter(Boolean);
}
const getL = o =>
    o.li
      ? String(o.li)
          .split('§')
          .map(q => {
            const i = q.indexOf('=');
            return [q.slice(0, i), q.slice(i + 1)];
          })
          .filter(q => q[0])
      : [],
  setL = (o, k, e) => {
    const l = getL(o).filter(q => q[0] != k);
    if (e) l.push([k, e.replace(/§/g, '')]);
    o.li = l.map(q => q.join('=')).join('§');
  };
const nums = t => [...T[t].f.filter(f => /:n$/.test(f)).map(f => f.split(':')[0]), ...(!T[t].seg && !T[t].norot ? ['r'] : [])];
function applyVars() {
  VARS = {};
  VERR = [];
  for (const o of doc)
    if (o.t == 'vars')
      for (const l of vlines(o)) {
        if (l.err) {
          VERR.push({ p: [o.x, o.y], t: `Paramètre non compris : « ${l.err} ».` });
          continue;
        }
        if (RES.test(l.n) || Object.hasOwn(FN, l.n)) {
          VERR.push({ p: [o.x, o.y], t: `Le nom « ${l.n} » est réservé : choisissez-en un autre.` });
          continue;
        }
        const v = num(l.e);
        if (isFinite(v)) VARS = { ...VARS, [l.n]: v };
        else VERR.push({ p: [o.x, o.y], t: `Valeur non comprise pour ${l.n}.` });
      }
  for (const o of doc)
    if (o.li)
      for (const [k, e] of getL(o)) {
        if (!nums(o.t).includes(k)) continue;
        const v = num(e);
        if (!isFinite(v)) {
          VERR.push({ p: [o.x, o.y], t: `Lien non compris : « =${e} ».` });
          continue;
        }
        if (Math.abs(getK(o, k) - v) > 1e-6) setK(o, k, v);
      }
}
