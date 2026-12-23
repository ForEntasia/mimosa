/* ---------- Textes en tracés et PDF ---------- */
// Les lettres deviennent des contours : le dessin garde le même aspect sur tout appareil, sans police installée.
function traces(racine) {
  for (const t of [...racine.querySelectorAll('text')]) {
    const z = +t.getAttribute('font-size') || 16,
      f = t.getAttribute('font-style') == 'italic' ? 'i' : 'r',
      s = t.textContent,
      l = [...s].map(c => POLICE[f][c] || POLICE.r[c] || (/\s/.test(c) ? POLICE.r[' '] : null));
    if (t.children.length || l.includes(null)) continue;
    const n = l.reduce((q, g) => q + g[0], 0);
    if (!n) {
      t.remove();
      continue;
    }
    mc.font = (f == 'i' ? 'italic ' : '') + z + 'px ' + FF;
    const v = mc.measureText(s).width / ((n * z) / 1000),
      e = (z / 1000) * (v > 0.75 && v < 1.35 ? v : 1),
      an = t.getAttribute('text-anchor'),
      x = (+t.getAttribute('x') || 0) - (an == 'middle' ? (n * e) / 2 : an == 'end' ? n * e : 0),
      y = +t.getAttribute('y') || 0;
    let p = 0,
      d = '';
    for (const g of l) {
      if (g[1]) d += deplace(g[1], p);
      p += g[0];
    }
    const o = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    o.setAttribute('d', d);
    o.setAttribute(
      'transform',
      `${t.getAttribute('transform') || ''}translate(${N(x)} ${N(y)}) scale(${+e.toFixed(5)} ${+(z / 1000).toFixed(5)})`,
    );
    for (const k of ['fill', 'opacity', 'font-weight'])
      if (t.getAttribute(k)) o.setAttribute(k == 'font-weight' ? 'data-g' : k, t.getAttribute(k));
    o.setAttribute('stroke', 'none');
    t.replaceWith(o);
  }
}
// décale un contour de dx ; les commandes de POLICE sont absolues : M L H V Q C Z
function deplace(d, dx) {
  let r = '';
  for (const m of d.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    const v = (m[2].match(/-?\d+/g) || []).map(Number);
    r += m[1] + v.map((q, i) => (m[1] == 'V' || (m[1] != 'H' && i % 2) ? q : q + dx)).join(' ');
  }
  return r;
}
const svgTrace = op => {
  const d = new DOMParser().parseFromString(getSVG(op), 'image/svg+xml');
  traces(d.documentElement);
  d.querySelectorAll('[font-family]').forEach(e => e.removeAttribute('font-family'));
  return new XMLSerializer().serializeToString(d);
};
async function comprime(b, f = 'deflate') {
  const s = new Blob([b]).stream().pipeThrough(new CompressionStream(f));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
const attrs = [
  'stroke',
  'fill',
  'stroke-width',
  'stroke-dasharray',
  'opacity',
  'fill-opacity',
  'stroke-opacity',
  'stroke-linecap',
  'stroke-linejoin',
];
async function pagePDF(op, im) {
  const { g, b } = getSVG({ ...op, node: true }),
    k = 0.75,
    m0 = 12,
    W = (b.width + 2 * m0) * k,
    H = (b.height + 2 * m0) * k,
    gs = new Map(),
    n = v => (Math.abs(v) < 1e-7 ? '0' : String(+v.toFixed(4))),
    P = (x, y) => `<${n(x)} ${n(y)}>`,
    rgb = c => {
      mc.fillStyle = '#000';
      mc.fillStyle = c;
      return [1, 3, 5].map(i => n(parseInt(mc.fillStyle.slice(i, i + 2), 16) / 255 || 0)).join(' ');
    },
    trace = d => {
      let r = '';
      const v = '<([^>]+)>';
      for (const m of tpath(d, P).matchAll(
        new RegExp(` -- cycle|(?: -- )${v}|(?: \\.\\. controls )${v}(?: and )${v}(?: \\.\\. )${v}|${v}`, 'g'),
      ))
        r += m[1] ? m[1] + ' l ' : m[2] ? `${m[2]} ${m[3]} ${m[4]} c ` : m[5] ? m[5] + ' m ' : 'h ';
      return r;
    },
    el = (x, y, a, c) =>
      trace(`M${n(x - a)} ${n(y)}A${n(a)} ${n(c)} 0 0 1 ${n(x + a)} ${n(y)}A${n(a)} ${n(c)} 0 0 1 ${n(x - a)} ${n(y)}Z`),
    out = [`${k} 0 0 ${-k} ${n((m0 - b.x) * k)} ${n((b.y + b.height + m0) * k)} cm`];
  traces(g);
  if (op.fond) out.unshift(`1 1 1 rg 0 0 ${n(W)} ${n(H)} re f`);
  const mat = t => {
    let r = '';
    for (const q of String(t || '').matchAll(/(translate|rotate|scale|matrix)\(([^)]*)\)/g)) {
      const v = q[2].trim().split(/[ ,]+/).map(Number);
      if (q[1] == 'translate') r += `1 0 0 1 ${n(v[0])} ${n(v[1] || 0)} cm `;
      else if (q[1] == 'scale') r += `${n(v[0])} 0 0 ${n(v[1] ?? v[0])} 0 0 cm `;
      else if (q[1] == 'matrix') r += v.map(n).join(' ') + ' cm ';
      else {
        const a = rad(v[0]),
          c = Math.cos(a),
          s = Math.sin(a),
          x = v[1] || 0,
          y = v[2] || 0;
        r += `${[c, s, -s, c, x - c * x + s * y, y - s * x - c * y].map(n).join(' ')} cm `;
      }
    }
    return r;
  };
  async function walk(e, st) {
    const a = q => e.getAttribute(q),
      v = q => +a(q) || 0,
      t = mat(a('transform'));
    st = { ...st };
    for (const q of attrs) if (a(q) != null) st[q] = q == 'opacity' ? (+st.opacity || 1) * +a(q) : a(q);
    if (['clipPath', 'title', 'desc', 'defs'].includes(e.tagName)) return;
    if (e.tagName == 'g' || e.tagName == 'svg') {
      const z = e.dataset?.clip?.split(',').map(Number);
      if (t || z) out.push('q ' + t + (z ? el(z[0], z[1], z[2], z[2]) + 'W n' : ''));
      for (const c of e.children) await walk(c, st);
      if (t || z) out.push('Q');
      return;
    }
    let d = '';
    if (e.tagName == 'path') d = trace(a('d'));
    else if (e.tagName == 'rect') d = `${n(v('x'))} ${n(v('y'))} ${n(v('width'))} ${n(v('height'))} re `;
    else if (e.tagName == 'circle') d = el(v('cx'), v('cy'), v('r'), v('r'));
    else if (e.tagName == 'ellipse') d = el(v('cx'), v('cy'), v('rx'), v('ry'));
    else if (e.tagName == 'line') d = trace(`M${v('x1')} ${v('y1')}L${v('x2')} ${v('y2')}`);
    else if (e.tagName == 'polyline' || e.tagName == 'polygon')
      d = trace('M' + a('points').trim().split(/[ ,]+/).join(' ') + (e.tagName == 'polygon' ? 'Z' : ''));
    const S = st.stroke && st.stroke != 'none' && +(st['stroke-width'] ?? 1) > 0,
      F = st.fill && st.fill != 'none',
      op1 = [
        (+(st.opacity ?? 1) * +(st['fill-opacity'] ?? 1)).toFixed(3),
        (+(st.opacity ?? 1) * +(st['stroke-opacity'] ?? 1)).toFixed(3),
      ].join(' '),
      G = op1 == '1.000 1.000' ? '' : `/G${gs.get(op1) ?? (gs.set(op1, gs.size), gs.size - 1)} gs `;
    if (e.tagName == 'image' || e.tagName == 'text') {
      // image, ou signe sans contour connu : pixels, sur fond blanc
      const i = e.tagName == 'image' ? IMG.get(a('data-im'))?.data : null;
      if (!i) return;
      let q = im.get(i);
      if (!q) {
        const I = await imEl(i),
          s = Math.max(1, Math.min(4, 1400 / (I.naturalWidth || 300))),
          c = document.createElement('canvas');
        c.width = Math.round((I.naturalWidth || 300) * s);
        c.height = Math.round((I.naturalHeight || 200) * s);
        const x = c.getContext('2d');
        x.fillStyle = '#fff';
        x.fillRect(0, 0, c.width, c.height);
        x.drawImage(I, 0, 0, c.width, c.height);
        const J = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.93));
        im.set(i, (q = { n: im.size, w: c.width, h: c.height, d: new Uint8Array(await J.arrayBuffer()) }));
      }
      out.push(`q ${t}${G}${n(v('width'))} 0 0 ${n(-v('height'))} ${n(v('x'))} ${n(v('y') + v('height'))} cm /I${q.n} Do Q`);
      return;
    }
    if (!d || (!S && !F)) return;
    out.push(
      `q ${t}${G}${F ? rgb(st.fill) + ' rg ' : ''}${
        S
          ? `${rgb(st.stroke)} RG ${n(+(st['stroke-width'] ?? 1))} w ${{ round: 1, square: 2 }[st['stroke-linecap']] || 0} J ${{ round: 1, bevel: 2 }[st['stroke-linejoin']] || 0} j ${st['stroke-dasharray'] && st['stroke-dasharray'] != 'none' ? `[${st['stroke-dasharray'].split(/[ ,]+/).map(Number).map(n).join(' ')}] 0 d ` : ''}`
          : ''
      }${d}${S && F ? 'B' : S ? 'S' : 'f'} Q`,
    );
  }
  await walk(g, {});
  return { W, H, gs, s: out.join('\n') };
}
// plusieurs états (énoncé, corrigé) donnent plusieurs pages
async function getPDF(op = {}, etats = [showSol]) {
  const im = new Map(),
    pages = [],
    av = showSol;
  try {
    for (const e of etats) {
      showSol = e;
      pages.push(await pagePDF(op, im));
    }
  } finally {
    showSol = av;
    applyVars();
  }
  const E = new TextEncoder(),
    M = [E.encode('%PDF-1.5\n%\u00e9\u00e9\n')],
    pos = [];
  let l = M[0].length;
  const plus = x => {
      const u = typeof x == 'string' ? E.encode(x) : x;
      M.push(u);
      l += u.length;
    },
    obj = (i, dic, s) => {
      pos[i] = l;
      plus(`${i} 0 obj\n`);
      if (s) {
        plus(dic.replace('>>', `/Length ${s.length}>>`) + '\nstream\n');
        plus(s);
        plus('\nendstream\nendobj\n');
      } else plus(dic + '\nendobj\n');
    },
    hex = t => 'FEFF' + [...Array(t.length)].map((_, i) => t.charCodeAt(i).toString(16).padStart(4, '0').toUpperCase()).join('');
  const nI = im.size,
    p0 = 4 + nI;
  obj(1, '<</Type/Catalog/Pages 2 0 R/Lang(fr)/ViewerPreferences<</DisplayDocTitle true>> >>');
  obj(2, `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => `${p0 + 2 * i} 0 R`).join(' ')}]>>`);
  obj(3, `<</Title<${hex(op.alt || monNom() || 'Schéma de physique')}>/Producer<${hex('Schéma physique ' + APPLI)}>>>`);
  for (const q of im.values())
    obj(
      4 + q.n,
      `<</Type/XObject/Subtype/Image/Width ${q.w}/Height ${q.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode>>`,
      q.d,
    );
  for (const [i, p] of pages.entries()) {
    const G = [...p.gs].map(([o, j]) => `/G${j}<</ca ${o.split(' ')[0]}/CA ${o.split(' ')[1]}>>`).join(''),
      I = [...im.values()].map(q => `/I${q.n} ${4 + q.n} 0 R`).join('');
    obj(
      p0 + 2 * i,
      `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${p.W.toFixed(2)} ${p.H.toFixed(2)}]/Contents ${p0 + 2 * i + 1} 0 R/Resources<</ExtGState<<${G}>>/XObject<<${I}>> >> >>`,
    );
    const c = E.encode(p.s);
    let z = null;
    try {
      z = await comprime(c);
    } catch (_) {}
    obj(p0 + 2 * i + 1, z ? '<</Filter/FlateDecode>>' : '<<>>', z || c);
  }
  const x = l;
  plus(
    `xref\n0 ${pos.length}\n0000000000 65535 f \n${pos
      .slice(1)
      .map(v => String(v).padStart(10, '0') + ' 00000 n \n')
      .join('')}trailer\n<</Size ${pos.length}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF\n`,
  );
  return new Blob(M, { type: 'application/pdf' });
}
