/* ---------- Interactions ---------- */
let guides = [];
const cv = $('#cv');
let dr = null,
  mq = null,
  ptr = new Map(),
  space = false,
  pin = null;
const pos = e => {
  const r = cv.getBoundingClientRect();
  return [(e.clientX - r.left - V.x) / V.k, (e.clientY - r.top - V.y) / V.k];
};
// « touch » : objets touchés par le rectangle ; « inside » : objets entièrement inclus. Mimosa fournit son réglage.
let regleRect = () => 'touch';
function touche(o, a, b, c, d) {
  const l = [...cv.querySelectorAll(`path[data-id="${o.id}"]`)];
  if (!l.length) return true;
  const r = cv.getBoundingClientRect(),
    e = Math.min(c - a, d - b) * V.k;
  return l.some(p => {
    const t = p.getTotalLength(),
      m = p.getScreenCTM(),
      n = Math.min(400, Math.max(1, Math.ceil(t / Math.max(1, Math.min(4, e / 2)))));
    for (let i = 0; i <= n; i++) {
      const q = p.getPointAtLength((t * i) / n).matrixTransform(m),
        x = (q.x - r.left - V.x) / V.k,
        y = (q.y - r.top - V.y) / V.k;
      if (x >= a && x <= c && y >= b && y <= d) return true;
    }
    return false;
  });
}
function magnet(p, ex = new Set()) {
  let b = null,
    m = 9 / V.k;
  for (const o of vis())
    if (!ex.has(o.id))
      for (const a of anch(o)) {
        const d = Math.hypot(a[0] - p[0], a[1] - p[1]);
        if (d < m) {
          m = d;
          b = a;
        }
      }
  return b || [snap(p[0]), snap(p[1])];
}
function pick(id, add) {
  const o = by(id);
  if (!o) return;
  const g = o.g ? doc.filter(q => q.g == o.g).map(q => q.id) : [id];
  if (add) {
    const h = sel.has(id);
    g.forEach(i => (h ? sel.delete(i) : sel.add(i)));
  } else if (!sel.has(id)) {
    sel = new Set(g);
  }
  props();
}
function follow(moved, ids) {
  const l = [];
  for (const o of doc)
    if (!ids.has(o.id) && !o.lk) {
      if (['fil', 'lien', 'liaison', 'corde', 'ressort', 'amort', 'filp'].includes(o.t)) {
        for (const [k, x, y] of [
          ['a', o.x, o.y],
          ['b', o.x2, o.y2],
        ])
          if (moved.some(p => near(p, [x, y]))) l.push([o, k, x, y]);
      } else if (o.t == 'vec' && moved.some(p => near(p, [o.x, o.y]))) l.push([o, 'v', o.x, o.y, o.x2, o.y2]);
    }
  return l;
}
const applyF = (l, dx, dy) => {
  for (const [o, k, x, y, X, Y] of l) {
    if (k != 'b') {
      o.x = x + dx;
      o.y = y + dy;
    }
    if (k == 'b') {
      o.x2 = x + dx;
      o.y2 = y + dy;
    }
    if (k == 'v') {
      o.x2 = X + dx;
      o.y2 = Y + dy;
    }
  }
};
cv.addEventListener('pointerdown', e => {
  cv.focus({ preventScroll: true });
  cv.setPointerCapture(e.pointerId);
  ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptr.size == 2) {
    const [a, b] = [...ptr.values()];
    if (dr && dr.undo) dr.undo();
    dr = null;
    mq = null;
    ghost = '';
    pin = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], V: { ...V } };
    render();
    return;
  }
  if (ptr.size > 2) return;
  const p = pos(e),
    tg = e.target.dataset || {};
  if (e.button == 1 || space) {
    dr = { k: 'pan', s: [e.clientX, e.clientY], v: { ...V } };
    return;
  }
  if (e.button) return;
  if (mode) {
    if (T[mode].free) dr = { k: 'free', p: [p] };
    else dr = { k: 'draw', a: magnet(p), b: null };
    return;
  }
  if (tg.h) {
    const o = SEL()[0],
      c = JSON.stringify(o),
      q = tg.h == 'a' ? [o.x, o.y] : tg.h == 'b' ? [o.x2, o.y2] : null;
    const f = q && o.t != 'fil' ? follow([q], new Set([o.id])).filter(l => l[1] != 'v') : [];
    dr = { k: 'h', h: tg.h, o, q, f, p0: p, undo: () => Object.assign(o, JSON.parse(c)) };
    return;
  }
  if (tg.id) {
    const id = +tg.id;
    pick(id, e.shiftKey || e.ctrlKey || e.metaKey);
    if (!sel.has(id)) {
      render();
      return;
    }
    if (by(id).lk) {
      render();
      return;
    }
    const mv = SEL().filter(o => !o.lk),
      m = mv.map(o => ({ o, x: o.x, y: o.y, x2: o.x2, y2: o.y2 })),
      A = mv.flatMap(anch);
    dr = { k: 'mv', s: p, m, A, ref: [by(id).x, by(id).y], f: follow(A, sel) };
    rope(dr);
    dr.undo = () => {
      shift(dr, 0, 0);
    };
    render();
    return;
  }
  if (!e.shiftKey) sel.clear();
  mq = [...p, ...p];
  dr = { k: 'mq', base: new Set(sel) };
  props();
  render();
});
function rope(d) {
  // l'autre extrémité d'un fil inextensible suit, avec ce qui y est attaché
  d.fp = [];
  for (const l of d.f) {
    const o = l[0];
    if (o.t != 'filp' || !o.fixe || d.f.filter(q => q[0] == o).length != 1) continue;
    const g = gfil(o);
    if (!g.c) continue;
    const b = l[1] == 'a',
      p = b ? [o.x2, o.y2] : [o.x, o.y],
      t = b ? g.T2 : g.T1,
      m = Math.hypot(p[0] - t[0], p[1] - t[1]);
    if (m < 8) continue;
    const ids = new Set([...sel, o.id]),
      at = doc
        .filter(q => !ids.has(q.id) && !q.lk && ['masse', 'boule', 'patate'].includes(q.t) && anch(q).some(a => near(a, p)))
        .map(q => ({ o: q, x: q.x, y: q.y }));
    at.forEach(q => ids.add(q.o.id));
    d.fp.push({
      o,
      b,
      p,
      u: [(p[0] - t[0]) / m, (p[1] - t[1]) / m],
      m,
      L: g.L,
      at,
      f: follow([p, ...at.flatMap(q => anch(q.o))], ids),
    });
  }
}
function pull(d) {
  for (const q of d.fp || []) {
    const set = (x, y) => {
      if (q.b) {
        q.o.x2 = x;
        q.o.y2 = y;
      } else {
        q.o.x = x;
        q.o.y = y;
      }
    };
    set(...q.p);
    const g = gfil(q.o);
    if (!g.c) continue;
    const e = Math.min(q.m - 8, g.L - q.L),
      dx = -q.u[0] * e,
      dy = -q.u[1] * e;
    set(q.p[0] + dx, q.p[1] + dy);
    for (const a of q.at) {
      a.o.x = a.x + dx;
      a.o.y = a.y + dy;
    }
    applyF(q.f, dx, dy);
  }
}
function shift(d, dx, dy) {
  for (const q of d.m) {
    q.o.x = q.x + dx;
    q.o.y = q.y + dy;
    if (T[q.o.t].seg) {
      q.o.x2 = q.x2 + dx;
      q.o.y2 = q.y2 + dy;
    }
  }
  applyF(d.f, dx, dy);
  pull(d);
}
cv.addEventListener('pointermove', e => {
  if (ptr.has(e.pointerId)) ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (pin && ptr.size >= 2) {
    const [a, b] = [...ptr.values()],
      m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      r = cv.getBoundingClientRect(),
      k = Math.max(0.2, Math.min(6, (pin.V.k * Math.hypot(a[0] - b[0], a[1] - b[1])) / pin.d)),
      q = k / pin.V.k;
    V = { k, x: m[0] - r.left - (pin.m[0] - r.left - pin.V.x) * q, y: m[1] - r.top - (pin.m[1] - r.top - pin.V.y) * q };
    render();
    return;
  }
  if (!dr) return;
  const p = pos(e);
  if (dr.k == 'pan') {
    V.x = dr.v.x + e.clientX - dr.s[0];
    V.y = dr.v.y + e.clientY - dr.s[1];
  } else if (dr.k == 'mv') {
    let dx = p[0] - dr.s[0],
      dy = p[1] - dr.s[1];
    if (!dr.go && Math.hypot(dx, dy) * V.k < 4) return;
    dr.go = 1;
    dx = snap(dr.ref[0] + dx) - dr.ref[0];
    dy = snap(dr.ref[1] + dy) - dr.ref[1];
    const fx = new Set([
        ...sel,
        ...dr.f.map(l => l[0].id),
        ...(dr.fp || []).flatMap(q => [...q.at.map(a => a.o.id), ...q.f.map(l => l[0].id)]),
      ]),
      rx = p[0] - dr.s[0],
      ry = p[1] - dr.s[1];
    let m = 9 / V.k;
    const ot = vis()
      .filter(o => !fx.has(o.id))
      .flatMap(anch);
    for (const a of dr.A)
      for (const b of ot) {
        const d = Math.hypot(a[0] + rx - b[0], a[1] + ry - b[1]);
        if (d < m) {
          m = d;
          dx = b[0] - a[0];
          dy = b[1] - a[1];
        }
      }
    if (!grid && m == 9 / V.k) {
      let gx = 7 / V.k,
        gy = 7 / V.k;
      for (const b of ot) {
        const ex = b[0] - dr.ref[0] - rx,
          ey = b[1] - dr.ref[1] - ry;
        if (Math.abs(ex) < gx) {
          gx = Math.abs(ex);
          dx = b[0] - dr.ref[0];
        }
        if (Math.abs(ey) < gy) {
          gy = Math.abs(ey);
          dy = b[1] - dr.ref[1];
        }
      }
    }
    shift(dr, dx, dy);
    const c = [dr.ref[0] + dx, dr.ref[1] + dy];
    guides = [];
    const vx = ot.filter(b => Math.abs(b[0] - c[0]) < 0.5 && Math.abs(b[1] - c[1]) > 1),
      hz = ot.filter(b => Math.abs(b[1] - c[1]) < 0.5 && Math.abs(b[0] - c[0]) > 1);
    if (vx.length) guides.push([...c, ...vx.sort((a, b) => Math.abs(a[1] - c[1]) - Math.abs(b[1] - c[1]))[0]]);
    if (hz.length) guides.push([...c, ...hz.sort((a, b) => Math.abs(a[0] - c[0]) - Math.abs(b[0] - c[0]))[0]]);
  } else if (dr.k == 'h') {
    const o = dr.o;
    dr.go = 1;
    if (dr.h[0] == 'L') {
      dr.l0 ??= getLO(o)[+dr.h.slice(1)] || [0, 0];
      setLO(o, +dr.h.slice(1), dr.l0[0] + p[0] - dr.p0[0], dr.l0[1] + p[1] - dr.p0[1]);
    } else if (dr.q) {
      let q = magnet(p, new Set([o.id, ...dr.f.map(l => l[0].id)]));
      const f = dr.h == 'a' ? [o.x2, o.y2] : [o.x, o.y];
      if (e.shiftKey) {
        const l = Math.hypot(p[0] - f[0], p[1] - f[1]),
          a = (Math.round((Math.atan2(p[1] - f[1], p[0] - f[0]) / Math.PI) * 12) * Math.PI) / 12;
        q = [f[0] + l * Math.cos(a), f[1] + l * Math.sin(a)];
      }
      if (dr.h == 'a') [o.x, o.y] = q;
      else [o.x2, o.y2] = q;
      applyF(dr.f, q[0] - dr.q[0], q[1] - dr.q[1]);
    } else if (dr.h == 'r') {
      let a = (Math.atan2(p[1] - o.y, p[0] - o.x) * 180) / Math.PI + 90;
      const [x, y, w] = T[o.t].box(o);
      a -= (Math.atan2(x + w / 2, -(y - 24 / V.k)) * 180) / Math.PI;
      a = e.altKey ? Math.round(a) : Math.round(a / 5) * 5;
      o.r = ((a % 360) + 360) % 360;
    } else T[o.t].h(o)[+dr.h.slice(1)][2](o, ...l2(o, ...p));
    propsVals();
  } else if (dr.k == 'mq') {
    mq[2] = p[0];
    mq[3] = p[1];
    // Maj ajoute ou retire ; un groupe entre ou sort en entier, comme dans les autres ateliers
    const pris = new Set(),
      dedans = regleRect() == 'inside';
    const [a, b, c, d] = [Math.min(mq[0], mq[2]), Math.min(mq[1], mq[3]), Math.max(mq[0], mq[2]), Math.max(mq[1], mq[3])];
    for (const o of vis()) {
      if (o.lk) continue;
      const q = bb([o]);
      const tout = q[0] >= a && q[1] >= b && q[2] <= c && q[3] <= d;
      if (tout || (!dedans && q[0] <= c && q[2] >= a && q[1] <= d && q[3] >= b && touche(o, a, b, c, d))) pris.add(o.id);
    }
    const g = new Set(doc.filter(o => o.g && pris.has(o.id)).map(o => o.g));
    for (const o of vis()) if (g.has(o.g)) pris.add(o.id);
    sel = new Set(dr.base);
    for (const i of pris) sel.has(i) ? sel.delete(i) : sel.add(i);
  } else if (dr.k == 'draw') {
    let q = magnet(p);
    if (e.shiftKey) {
      const l = Math.hypot(p[0] - dr.a[0], p[1] - dr.a[1]),
        a = (Math.round((Math.atan2(p[1] - dr.a[1], p[0] - dr.a[0]) / Math.PI) * 12) * Math.PI) / 12;
      q = [dr.a[0] + l * Math.cos(a), dr.a[1] + l * Math.sin(a)];
    }
    dr.b = q;
    const o = mk(mode, { x: dr.a[0], y: dr.a[1], x2: q[0], y2: q[1] });
    ghost = len(o) > 3 ? `<g opacity=".6">${svgOf(o)}</g>` : '';
  } else if (dr.k == 'free') {
    const l = dr.p.at(-1);
    if (Math.hypot(p[0] - l[0], p[1] - l[1]) * V.k > 3) dr.p.push(p);
    ghost = svgOf(freeO(dr.p));
  }
  render();
});
const freeO = p =>
  mk('crayon', { x: p[0][0], y: p[0][1], pts: p.map(q => N(q[0] - p[0][0]) + ',' + N(q[1] - p[0][1])).join(' ') });
function up(e) {
  ptr.delete(e.pointerId);
  if (pin) {
    if (ptr.size < 2) pin = null;
    return;
  }
  const d = dr;
  dr = null;
  ghost = '';
  if (!d) return;
  if (e.type == 'pointercancel') {
    if (d.undo) {
      dr = d;
      d.undo();
      dr = null;
    }
    mq = null;
    render();
    return;
  }
  if (d.k == 'mq') {
    mq = null;
    props();
    render();
    return;
  }
  if (d.k == 'draw') {
    const o =
      d.b && Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]) > 6
        ? mk(mode, { x: d.a[0], y: d.a[1], x2: d.b[0], y2: d.b[1] })
        : mk(mode, { x: d.a[0], y: d.a[1] });
    doc.push(o);
    cutWire(o);
    sel = new Set([o.id]);
    if (mode != 'fil') setMode(null);
    props();
    commit();
    return;
  }
  if (d.k == 'free') {
    if (d.p.length > 2) doc.push(freeO(d.p));
    commit();
    return;
  }
  guides = [];
  if (d.go) {
    if (d.k == 'mv' && d.m.length == 1) {
      cutWire(d.m[0].o);
      settle(d.m[0].o);
    }
    props();
    commit();
  } else render();
}
cv.addEventListener('pointerup', up);
cv.addEventListener('pointercancel', up);
// Le double-clic et « Modifier… » ouvrent les réglages de l'objet
function modifie() {
  $('#prop').classList.add('open');
  const i = $('#prop .f [data-k]:not([type=checkbox])');
  if (i) {
    i.focus();
    i.select?.();
  }
}
// Le dessin est refait entre les deux clics : certains navigateurs perdent alors l'événement
// « dblclick ». Deux relâchements rapprochés au même endroit suffisent donc.
let clic = null,
  doubleA = -1e9;
cv.addEventListener('pointerdown', e => {
  clic = { ...clic, x0: e.clientX, y0: e.clientY, seul: e.isPrimary && !e.button };
});
cv.addEventListener('pointerup', e => {
  if (!clic?.seul) return;
  const pres = (x, y) => Math.hypot(e.clientX - x, e.clientY - y) < 7;
  if (!pres(clic.x0, clic.y0)) {
    clic = null;
    return;
  }
  const deux = e.timeStamp - (clic.t ?? -1e9) < 450 && pres(clic.x, clic.y);
  clic = deux ? null : { x: e.clientX, y: e.clientY, t: e.timeStamp };
  if (deux) doubleClic(e);
});
cv.addEventListener('dblclick', e => {
  if (e.timeStamp - doubleA > 600) doubleClic(e);
});
function doubleClic(e) {
  if (mode) return;
  doubleA = e.timeStamp;
  const tg = document.elementFromPoint(e.clientX, e.clientY)?.dataset || {};
  if (tg.id && !sel.has(+tg.id)) {
    pick(+tg.id);
    render();
  }
  if (!tg.id && !tg.h) {
    const p = pos(e),
      o = mk('texte', { x: snap(p[0]), y: snap(p[1]) });
    doc.push(o);
    sel = new Set([o.id]);
    props();
    commit();
  }
  modifie();
}
cv.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      const r = cv.getBoundingClientRect();
      zoom(Math.exp(-e.deltaY * 0.008), e.clientX - r.left, e.clientY - r.top);
    } else {
      V.x -= e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      V.y -= e.shiftKey && !e.deltaX ? 0 : e.deltaY;
      render();
    }
  },
  { passive: false },
);
function zoom(q, x = cv.clientWidth / 2, y = cv.clientHeight / 2) {
  const k = Math.max(0.2, Math.min(6, V.k * q));
  q = k / V.k;
  V = { k, x: x - (x - V.x) * q, y: y - (y - V.y) * q };
  render();
}
function fit() {
  if (!doc.length) {
    V = { x: cv.clientWidth / 2, y: cv.clientHeight / 2, k: 1 };
    return render();
  }
  paint();
  const b = gbox($('#ct')),
    k = Math.max(0.2, Math.min(1.6, (cv.clientWidth - 60) / b.width, (cv.clientHeight - 100) / b.height));
  V = { k, x: cv.clientWidth / 2 - (b.x + b.width / 2) * k, y: cv.clientHeight / 2 - (b.y + b.height / 2) * k };
  render();
}
function setMode(m) {
  mode = m;
  cv.style.cursor = m ? 'crosshair' : '';
  $('#hint').textContent = m
    ? T[m].free
      ? 'Main levée : dessinez sur la feuille. Échap pour finir.'
      : T[m].n + ' : tirez d’un point à un autre.' + (m == 'fil' ? ' Échap pour finir.' : '')
    : '';
  marqueMode();
}
function marqueMode() {
  document.querySelectorAll('.tile').forEach(b => {
    b.classList.toggle('on', b.dataset.t == mode);
    if (b.dataset.t && (T[b.dataset.t].pen || T[b.dataset.t].free)) b.setAttribute('aria-pressed', b.dataset.t == mode);
  });
  document
    .querySelectorAll('#rapide button:not([data-r=texte])')
    .forEach(b => b.setAttribute('aria-pressed', b.dataset.r == (mode || '')));
}
function addAt(t, x, y) {
  const s = T[t].seg,
    d = T[t].d,
    o = mk(t, { x: snap(x - (s ? d.x2 / 2 : 0)), y: snap(y - (s ? d.y2 / 2 : 0)) });
  if (s) {
    o.x2 = o.x + d.x2;
    o.y2 = o.y + d.y2;
  }
  if (['objet', 'lentille', 'mirsph', 'objinf'].includes(t)) {
    const l = doc.filter(q => ['objet', 'lentille', 'mirsph', 'objinf', 'axe'].includes(q.t)).at(-1);
    if (l && Math.abs(l.y - o.y) < 60) o.y = l.y;
  }
  if (t == 'legende') {
    o.txt = legende();
    o.x = snap(x);
  }
  if (T[t].dip) {
    const k = onWire([x, y]);
    if (k) orient(o, k);
    autoName(o);
  }
  if (t == 'champ') doc.unshift(o);
  else doc.push(o);
  cutWire(o);
  settle(o);
  sel = new Set([o.id]);
  props();
  commit();
}
function addMid(t) {
  const f = SEL()[0];
  if (sel.size == 1 && f.t == 'fil' && T[t].dip) {
    const w = wpts(f);
    let i = 1;
    for (let k = 2; k < w.length; k++)
      if (Math.hypot(w[k][0] - w[k - 1][0], w[k][1] - w[k - 1][1]) > Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]))
        i = k;
    const m = [(w[i][0] + w[i - 1][0]) / 2, (w[i][1] + w[i - 1][1]) / 2];
    if (onWire(m)) return addAt(t, ...m);
  }
  const c = [(cv.clientWidth / 2 - V.x) / V.k, (cv.clientHeight / 2 - V.y) / V.k];
  let n = 0;
  while (
    n < 12 &&
    doc.some(o => Math.hypot((T[o.t].seg ? (o.x + o.x2) / 2 : o.x) - c[0], (T[o.t].seg ? (o.y + o.y2) / 2 : o.y) - c[1]) < 18)
  ) {
    c[0] += n % 4 == 3 ? -90 : 30;
    c[1] += 30;
    n++;
  }
  addAt(t, ...c);
}
