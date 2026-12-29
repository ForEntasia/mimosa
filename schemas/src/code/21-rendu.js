/* ---------- Rendu ---------- */
const BASE = { x: 0, y: 0, r: 0, c: '#1b2a3a', w: 2, sol: false, g: 0, lk: false, lo: '', li: '' };
let nid = 1;
function mk(t, p = {}) {
  const o = { t, ...BASE, ...T[t].d, ...T[t].neuf, ...p, id: nid++ };
  if (T[t].seg && !('x2' in p)) {
    o.x2 = o.x + T[t].d.x2;
    o.y2 = o.y + T[t].d.y2;
  }
  return o;
}
const okImg = d =>
  typeof d == 'string' && d.length < 4e6 && /^data:image\/(png|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(d);
function sane(l) {
  if (!Array.isArray(l)) throw Error('Format non reconnu');
  return l
    .slice(0, 3000)
    .filter(o => o && typeof o.t == 'string' && Object.hasOwn(T, o.t))
    .map(o => {
      const b = { ...BASE, ...T[o.t].d },
        r = { t: o.t };
      for (const k in b) {
        const v = o[k],
          d = b[k];
        r[k] =
          typeof d == 'number'
            ? Number.isFinite(+v) && v != null && v !== ''
              ? +v
              : d
            : typeof d == 'boolean'
              ? v == null
                ? d
                : !!v
              : v == null
                ? d
                : String(v).slice(0, k == 'pts' || k == 'mj' ? 60000 : k == 'cb' || k == 'txt' ? 20000 : 2000);
      }
      r.id = nid++;
      if (r.t == 'mont' && !montOk(r.mj)) r.mj = '';
      if (r.ex && !exOk(r)) r.ex = '';
      for (const k of ['licurl', 'page']) if (k in r && !/^https:\/\//.test(r[k])) r[k] = '';
      return r;
    });
}
const getLO = o => {
    const a = [];
    for (const m of String(o.lo).matchAll(/(\d{1,3}):(-?[\d.]+),(-?[\d.]+)/g)) a[+m[1]] = [+m[2], +m[3]];
    return a;
  },
  setLO = (o, i, x, y) => {
    const a = getLO(o);
    a[i] = [N(x), N(y)];
    o.lo = a
      .map((q, j) => (q && (q[0] || q[1]) ? `${j}:${q[0]},${q[1]}` : ''))
      .filter(Boolean)
      .join(' ');
  };
function svgOf(o) {
  const t = T[o.t];
  K = o.c;
  LI = 0;
  LO = o.lo ? getLO(o) : [];
  let s;
  if (t.glob) {
    R = 0;
    s = t.draw(o);
  } else {
    R = t.seg ? ang(o) : o.r;
    s = `<g transform="translate(${N(o.x)} ${N(o.y)})${R ? ` rotate(${N(R)})` : ''}">${t.draw(o)}</g>`;
  }
  R = 0;
  LO = [];
  return `<g data-oid="${o.id}" data-type="${esc(t.n)}" stroke="${esc(o.c)}" stroke-width="${N(o.w)}" fill="none" stroke-linecap="round">${s}</g>`;
}
const anch = o => {
  const t = T[o.t];
  return t.seg
    ? [
        [o.x, o.y],
        [o.x2, o.y2],
      ]
    : (t.an ? t.an(o) : [[0, 0]]).map(p => g2(o, ...p));
};
const near = (a, b, e = 1.5) => Math.abs(a[0] - b[0]) < e && Math.abs(a[1] - b[1]) < e;
function nodes() {
  const E = vis().filter(o => T[o.t].elec),
    pt = [];
  for (const o of E)
    if (o.t != 'borne')
      for (const p of anch(o)) {
        let q = pt.find(q => near(q.p, p));
        if (!q) pt.push((q = { p, n: 0, c: o.c }));
        q.n++;
      }
  for (const o of E)
    if (o.t == 'fil') {
      const w = wpts(o);
      for (const q of pt) {
        if (near(q.p, w[0]) || near(q.p, w.at(-1))) continue;
        for (let i = 1; i < w.length; i++) {
          const [a, b] = [w[i - 1], w[i]],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (!l) continue;
          const t = ((q.p[0] - a[0]) * (b[0] - a[0]) + (q.p[1] - a[1]) * (b[1] - a[1])) / l / l;
          if (t >= 0 && t <= 1 && near(q.p, [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])])) {
            q.n += 2;
            break;
          }
        }
      }
    }
  return pt
    .filter(q => q.n > 2)
    .map(q => Ci(...q.p, 3.4, `fill="${esc(q.c)}"`))
    .join('');
}
const content = () => {
  const l = vis();
  return (
    l
      .filter(o => o.t != 'borne')
      .map(svgOf)
      .join('') +
    nodes() +
    l
      .filter(o => o.t == 'borne')
      .map(svgOf)
      .join('')
  );
};
let sel = new Set(),
  V = { x: 0, y: 0, k: 1 },
  grid = true,
  mode = null,
  ghost = '',
  raf = 0;
const snap = v => (grid ? Math.round(v / 10) * 10 : Math.round(v)),
  by = id => doc.find(o => o.id == id),
  SEL = () => doc.filter(o => sel.has(o.id));
function corners(o) {
  const t = T[o.t];
  if (t.seg)
    return o.t == 'liaison'
      ? lpts(o)
      : o.t == 'fil' || o.t == 'lien'
        ? wpts(o)
        : [
            [o.x, o.y],
            [o.x2, o.y2],
          ];
  const [x, y, w, h] = t.box(o);
  return [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ].map(p => g2(o, ...p));
}
function bb(l) {
  const p = l.flatMap(corners),
    X = p.map(a => a[0]),
    Y = p.map(a => a[1]);
  return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)];
}
function hs(o) {
  const t = T[o.t];
  if (t.seg)
    return [
      [o.x, o.y, 'a'],
      [o.x2, o.y2, 'b'],
    ];
  const l = (t.h ? t.h(o) : []).map((h, i) => [...g2(o, h[0], h[1]), 'h' + i]);
  if (!t.norot) {
    const [x, y, w] = t.box(o);
    l.push([...g2(o, x + w / 2, y - 24 / V.k), 'r']);
  }
  return l;
}
// La barre se pose près de l'objet sans le couvrir. Faute de place, elle reste dans son coin.
function pres(bu, b) {
  const [w, h] = [bu.offsetWidth, bu.offsetHeight],
    [W, H] = [cv.clientWidth, cv.clientHeight],
    [g, d] = [V.x + b[0] * V.k, V.x + b[2] * V.k],
    [t, f] = [V.y + b[1] * V.k - 34, V.y + b[3] * V.k + 6],
    dans = (v, m) => Math.max(4, Math.min(v, m)),
    mx = dans((g + d - w) / 2, W - w - 4),
    my = dans((t + f - h) / 2, H - h - 64);
  const p = [
    [mx, t - h - 6],
    [mx, f + 6],
    [d + 14, my],
    [g - w - 14, my],
  ].find(([x, y]) => x >= 4 && y >= 60 && x + w <= W - 4 && y + h <= H - 60);
  Object.assign(bu.style, p ? { left: p[0] + 'px', top: p[1] + 'px', bottom: 'auto' } : { left: '', top: '', bottom: '' });
}
function render() {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(paint);
}
function gbox(g) {
  const l = [...g.querySelectorAll('[data-clip]')].map(c => c.firstElementChild).filter(Boolean);
  l.forEach(c => (c.style.display = 'none'));
  const b = g.getBBox();
  l.forEach(c => c.style.removeProperty('display'));
  l.forEach(c => c.getAttribute('style') || c.removeAttribute('style'));
  return b;
}
const toDoc = q => {
  const c = cv.getBoundingClientRect();
  return { x: (q.left - c.left - V.x) / V.k, y: (q.top - c.top - V.y) / V.k, w: q.width / V.k, h: q.height / V.k };
};
const labels = () =>
  [...$('#ct').querySelectorAll('[data-lab]')]
    .filter(e => !e.closest('[data-clip]'))
    .map(e => ({ e, o: by(+e.closest('[data-oid]')?.dataset.oid), i: +e.dataset.lab, b: toDoc(e.getBoundingClientRect()) }))
    .filter(q => q.o && q.b.w);
const cover = (a, b) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) - 2) *
  Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) - 6);
function chev() {
  const l = labels(),
    r = [];
  if (l.length > 150) return r;
  for (let i = 0; i < l.length; i++)
    for (let j = i + 1; j < l.length; j++)
      if (cover(l[i].b, l[j].b) > 0.12 * Math.min(l[i].b.w * l[i].b.h, l[j].b.w * l[j].b.h))
        r.push({
          p: [l[j].b.x + l[j].b.w / 2, l[j].b.y],
          t: 'Des étiquettes se chevauchent : déplacez-les ou utilisez « Écarter les étiquettes ».',
        });
  return r;
}
function ecarter(seuls) {
  sel.clear();
  paint();
  const L = labels().filter(q => !q.o.lk && (!seuls || seuls.has(q.o.id))),
    P = [],
    c = cv.getBoundingClientRect();
  for (const e of $('#ct').querySelectorAll('path,circle,ellipse,rect')) {
    if (e.closest('[data-lab],[data-clip],clipPath') || P.length > 9000) continue;
    let l = 0;
    try {
      l = e.getTotalLength();
    } catch (_) {}
    const m = e.getScreenCTM(),
      n = Math.min(200, Math.ceil(l / 4));
    for (let i = 0; i <= n; i++) {
      const p = e.getPointAtLength((l * i) / (n || 1)).matrixTransform(m);
      P.push([(p.x - c.left - V.x) / V.k, (p.y - c.top - V.y) / V.k]);
    }
  }
  const cost = (q, b) =>
    L.reduce((s, p) => s + (p == q ? 0 : cover(b, p.b) / 12), 0) +
    P.reduce((s, p) => s + (p[0] > b.x + 1 && p[0] < b.x + b.w - 1 && p[1] > b.y + 3 && p[1] < b.y + b.h - 3 ? 1 : 0), 0);
  let n = 0;
  for (const q of L) {
    let best = cost(q, q.b),
      bd = null;
    if (best < 1) continue;
    for (const d of [8, 14, 20, 28, 36])
      for (let a = 0; a < 12; a++) {
        const x = d * Math.cos((a * Math.PI) / 6),
          y = d * Math.sin((a * Math.PI) / 6),
          k = cost(q, { ...q.b, x: q.b.x + x, y: q.b.y + y }) + d * 0.04;
        if (k < best - 0.3) {
          best = k;
          bd = [x, y];
        }
      }
    if (bd) {
      const o = getLO(q.o)[q.i] || [0, 0];
      setLO(q.o, q.i, o[0] + bd[0], o[1] + bd[1]);
      q.b.x += bd[0];
      q.b.y += bd[1];
      n++;
    }
  }
  props();
  commit();
  if (!seuls) say(n ? `${n} étiquette${n > 1 ? 's' : ''} déplacée${n > 1 ? 's' : ''}.` : 'Aucune étiquette à déplacer.');
}
function paint() {
  applyVars();
  $('#vp').setAttribute('transform', `translate(${V.x} ${V.y}) scale(${V.k})`);
  $('#ct').innerHTML = content() + ghost;
  const hw = Math.max(12, 14 / V.k),
    ar = o => {
      const b = bb([o]);
      return T[o.t].seg ? 0 : (b[2] - b[0]) * (b[3] - b[1]);
    };
  $('#hit').innerHTML = vis()
    .map(o => [ar(o), o])
    .sort((a, b) => b[0] - a[0])
    .map(([, o]) => {
      const s = T[o.t].seg,
        d =
          'M' +
          corners(o)
            .map(p => p.map(N).join(' '))
            .join('L') +
          (s ? '' : 'Z');
      return `<path d="${d}" data-id="${o.id}" style="cursor:move" fill="${s ? 'none' : 'transparent'}" stroke="transparent" stroke-width="${s ? hw : 6}"/>`;
    })
    .join('');
  let v = '';
  for (const o of SEL())
    v += `<path d="M${corners(o)
      .map(p => p.map(N).join(' '))
      .join(
        'L',
      )}${T[o.t].seg ? '' : 'Z'}" fill="none" stroke="#1d4fc4" stroke-opacity=".55" stroke-width="${1.2 / V.k}" stroke-dasharray="${4 / V.k}"/>`;
  if (sel.size == 1) {
    const o = SEL()[0];
    if (o && !o.lk)
      for (const [x, y, k] of hs(o))
        v += `<circle cx="${x}" cy="${y}" r="${13 / V.k}" fill="transparent" data-h="${k}" style="cursor:${k == 'r' ? 'grab' : 'crosshair'}"/><circle cx="${x}" cy="${y}" r="${5.5 / V.k}" fill="${k == 'r' ? '#1d4fc4' : '#fff'}" stroke="#1d4fc4" stroke-width="${1.8 / V.k}" pointer-events="none"/>`;
  }
  if (sel.size == 1 && !SEL()[0]?.lk && !mode) {
    const id = [...sel][0];
    for (const q of labels())
      if (q.o.id == id) {
        const x = q.b.x + q.b.w / 2,
          y = q.b.y + q.b.h / 2;
        v += `<rect x="${N(q.b.x - 2)}" y="${N(q.b.y)}" width="${N(q.b.w + 4)}" height="${N(q.b.h)}" rx="${3 / V.k}" fill="#1d4fc4" fill-opacity=".07" stroke="#1d4fc4" stroke-opacity=".5" stroke-width="${0.8 / V.k}" data-h="L${q.i}" style="cursor:move"/>`;
      }
  }
  if (mq)
    v += `<rect x="${Math.min(mq[0], mq[2])}" y="${Math.min(mq[1], mq[3])}" width="${Math.abs(mq[2] - mq[0])}" height="${Math.abs(mq[3] - mq[1])}" pointer-events="none" fill="#1d4fc4" fill-opacity=".08" stroke="#1d4fc4" stroke-width="${1 / V.k}"/>`;
  for (const q of guides)
    v += `<path d="M${q[0]} ${q[1]}L${q[2]} ${q[3]}" stroke="#c2187a" stroke-width="${1 / V.k}" stroke-dasharray="${5 / V.k} ${3 / V.k}"/>`;
  AL = [...alertes(), ...(assist ? VERR : []), ...(assist && !dr ? chev() : [])];
  if (!dr)
    for (const a of AL)
      v += `<g transform="translate(${N(a.p[0])} ${N(a.p[1])}) scale(${1 / V.k})" pointer-events="none"><circle cx="11" cy="-11" r="8" fill="#d9700a"/><path d="M11 -15.500v5M11 -7.600v.4" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/></g>`;
  $('#nal').hidden = !(assist && AL.length);
  $('#nal').textContent = AL.length > 1 ? `${AL.length} alertes` : '1 alerte';
  const S1 = SEL(),
    inf = $('#info'),
    al = $('#al');
  if (inf)
    inf.innerHTML =
      S1.length == 1
        ? infos(S1[0])
            .map(t => `<div>${esc(t)}</div>`)
            .join('')
        : '';
  if (al)
    al.innerHTML = AL.length
      ? `<b>À vérifier</b><ul>${[...new Set(AL.map(a => a.t))].map(t => `<li>${esc(t)}</li>`).join('')}</ul>`
      : '';
  const bu = $('#bub');
  if (S1.length && !dr && !mode) {
    bu.style.display = 'flex';
    pres(bu, bb(S1));
  } else bu.style.display = 'none';
  $('#ov').innerHTML = v;
  $('#empty').hidden = doc.length > 0;
  $('#empty').style.display = doc.length ? 'none' : '';
  $('#undo').disabled = hi < 1;
  $('#redo').disabled = hi >= hist.length - 1;
  $('#bg').setAttribute('visibility', grid ? 'visible' : 'hidden');
  suitGuide();
  majDescription();
}
