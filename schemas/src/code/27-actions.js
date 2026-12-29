/* ---------- Actions ---------- */
let clip = '';
// Mimosa relie ces deux gestes aux autres ateliers
let apresCopie = () => {},
  avantColler = () => false,
  collable = () => false,
  souris = null,
  ctxPoint = null,
  collage = null,
  rang = 0;
cv.addEventListener('pointermove', e => (souris = pos(e)));
cv.addEventListener('pointerleave', () => (souris = null));
const A = {
  del() {
    if (!sel.size) return;
    const lk = SEL().filter(o => o.lk).length,
      l = SEL().filter(o => !o.lk),
      d = l.length == 1 && T[l[0].t].dip ? l[0] : null;
    doc = doc.filter(o => !sel.has(o.id) || o.lk);
    sel.clear();
    props();
    commit();
    if (lk && !l.length) return say('Objet verrouillé : décochez « Verrouillé » pour le supprimer.');
    if (d) {
      const e = [
          [d.x, d.y],
          [d.x2, d.y2],
        ],
        ps = doc.filter(o => T[o.t].elec).flatMap(anch);
      if (e.every(a => ps.some(q => near(q, a))))
        ask('Composant supprimé.', 'Refermer par un fil', () => {
          doc.push(mk('fil', { x: d.x, y: d.y, x2: d.x2, y2: d.y2, route: 'direct' }));
          commit();
        });
    }
  },
  copy() {
    if (!sel.size) return;
    clip = JSON.stringify(SEL().map(({ id, ...o }) => o));
    apresCopie();
  },
  cut() {
    if (!sel.size) return;
    A.copy();
    A.del();
  },
  // Sous la souris si elle est sur la feuille, sinon à côté de l'original
  paste(proche) {
    if (avantColler() || !clip) return;
    const l = sane(JSON.parse(clip)),
      m = {};
    let d = [20, 20];
    const b = bb(l);
    if (proche && !(proche[0] > b[0] && proche[0] < b[2] && proche[1] > b[1] && proche[1] < b[3])) {
      rang = collage && Math.hypot(proche[0] - collage[0], proche[1] - collage[1]) < 2 ? rang + 1 : 0;
      collage = proche;
      d = [0, 1].map(i => snap(proche[i] - (b[i] + b[i + 2]) / 2) + 20 * rang);
    }
    for (const o of l) {
      o.x += d[0];
      o.y += d[1];
      if (T[o.t].seg) {
        o.x2 += d[0];
        o.y2 += d[1];
      }
      if (o.g) o.g = m[o.g] || (m[o.g] = newG() + Object.keys(m).length);
    }
    doc.push(...l);
    sel = new Set(l.map(o => o.id));
    props();
    commit();
  },
  dup() {
    // Dupliquer ne touche pas au presse-papiers
    const c = clip,
      h = [apresCopie, avantColler];
    apresCopie = avantColler = () => false;
    A.copy();
    A.paste();
    clip = c;
    [apresCopie, avantColler] = h;
  },
  rot(a) {
    const l = SEL().filter(o => !o.lk);
    if (!l.length) return;
    const b = bb(l),
      cx = l.length == 1 && !T[l[0].t].seg ? l[0].x : snap((b[0] + b[2]) / 2),
      cy = l.length == 1 && !T[l[0].t].seg ? l[0].y : snap((b[1] + b[3]) / 2),
      t = rad(a),
      f = (x, y) => [
        N(cx + (x - cx) * Math.cos(t) - (y - cy) * Math.sin(t)),
        N(cy + (x - cx) * Math.sin(t) + (y - cy) * Math.cos(t)),
      ];
    for (const o of l) {
      [o.x, o.y] = f(o.x, o.y);
      if (T[o.t].seg) [o.x2, o.y2] = f(o.x2, o.y2);
      else if (!T[o.t].norot) o.r = (o.r + a + 360) % 360;
    }
    props();
    commit();
  },
  group() {
    if (sel.size < 2) return;
    const g = newG();
    SEL().forEach(o => (o.g = g));
    props();
    commit();
  },
  ungroup() {
    SEL().forEach(o => (o.g = 0));
    props();
    commit();
  },
  front() {
    doc = [...doc.filter(o => !sel.has(o.id)), ...SEL()];
    commit();
  },
  back() {
    doc = [...SEL(), ...doc.filter(o => !sel.has(o.id))];
    commit();
  },
  al(ax) {
    const l = SEL().filter(o => !o.lk),
      k = ax == 'x' ? 0 : 1,
      b = bb(l),
      m = snap((b[k] + b[k + 2]) / 2);
    for (const o of l) {
      const q = bb([o]),
        d = m - (q[k] + q[k + 2]) / 2;
      o[ax] += d;
      if (T[o.t].seg) o[ax + '2'] += d;
    }
    commit();
  },
};
const newG = () => 1 + Math.max(0, ...doc.map(o => o.g));
addEventListener('keydown', e => {
  if ($('#dlg').open || $('#mdlg').open) return;
  const inF = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName),
    c = e.ctrlKey || e.metaKey,
    k = e.key.toLowerCase();
  if (e.key == 'Escape') {
    setMode(null);
    sel.clear();
    ghost = '';
    dr = null;
    document.activeElement.blur?.();
    props();
    render();
    return;
  }
  if (inF) return;
  if (c && k == 'z') {
    e.preventDefault();
    go(hi + (e.shiftKey ? 1 : -1));
  } else if (c && k == 'y') {
    e.preventDefault();
    go(hi + 1);
  } else if (c && k == 'd') {
    e.preventDefault();
    A.dup();
  } else if (c && k == 'c') A.copy();
  else if (c && k == 'x') A.cut();
  else if (c && k == 'v') A.paste(souris);
  else if (c && k == 'a') {
    e.preventDefault();
    toutChoisir();
  } else if (c && k == 'g') {
    e.preventDefault();
    e.shiftKey ? A.ungroup() : A.group();
  } else if (c && k == 's') {
    e.preventDefault();
    $('#save').click();
  } else if (c) return;
  else if (k == 'delete' || k == 'backspace') {
    e.preventDefault();
    A.del();
  } else if (e.target.tagName == 'BUTTON' && (k == ' ' || k == 'enter')) return;
  else if (k == ' ') {
    e.preventDefault();
    space = true;
  } else if (k == 'w' || k == 'f') setMode('fil');
  else if (k == 'v') setMode('vec');
  else if (k == 'r') A.rot(90);
  else if (k == 't') addMid('texte');
  else if (e.key == '?') aide();
  else if (k.startsWith('arrow') && sel.size) {
    e.preventDefault();
    const s = e.shiftKey ? 1 : 10,
      dx = k == 'arrowleft' ? -s : k == 'arrowright' ? s : 0,
      dy = k == 'arrowup' ? -s : k == 'arrowdown' ? s : 0,
      mv = SEL().filter(o => !o.lk),
      m = mv.map(o => ({ o, x: o.x, y: o.y, x2: o.x2, y2: o.y2 }));
    shift({ m, f: follow(mv.flatMap(anch), sel) }, dx, dy);
    commit();
  }
});
addEventListener('keyup', e => {
  if (e.key == ' ') space = false;
});
