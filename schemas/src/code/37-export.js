/* ---------- Export ---------- */
function getSVG(op = {}) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
    g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  EXP = true;
  try {
    applyVars();
    g.innerHTML = content();
  } finally {
    EXP = false;
  }
  s.append(g);
  s.style.cssText = 'position:absolute;left:-9999px;width:10px;height:10px;overflow:visible';
  document.body.append(s);
  let b = gbox(g);
  const cr = op.credits === false ? [] : credits();
  if (cr.length) {
    let y = b.y + b.height + 20,
      h = '';
    const W = Math.max(b.width, 360);
    for (const o of cr) {
      let l = o.src ? 'Symbole : ' : 'Image : ';
      const out = () => {
        K = '#5d6b78';
        h += put(mixed(l.trim().replace(/\$/g, ''), 11), b.x, y, 'l', l.trim().replace(/\$/g, ''), 11);
        y += 15;
        l = '';
      };
      for (const w of credit(o).split(' ')) {
        if (mixed(l + w, 11).w > W) out();
        l += w + ' ';
      }
      out();
    }
    g.insertAdjacentHTML('beforeend', h);
    b = gbox(g);
  }
  s.remove();
  if (op.node) return { g, b };
  const m = 12,
    x = N(b.x - m),
    y = N(b.y - m),
    w = N(b.width + 2 * m),
    h = N(b.height + 2 * m);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(op.alt || monNom() || 'Schéma de physique')}">${op.credits === false ? '' : `<title>${esc(op.alt || monNom() || 'Schéma de physique')}</title><desc>${esc(description())}</desc>`}${op.fond ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>` : ''}${g.innerHTML}</svg>`;
}
function getPNG(op = {}) {
  return new Promise((ok, ko) => {
    const s = getSVG(op),
      i = new Image(),
      z = op.scale || 3;
    i.onload = () => {
      const c = document.createElement('canvas'),
        q = Math.min(z, 8000 / Math.max(i.width, i.height));
      c.width = Math.ceil(i.width * q);
      c.height = Math.ceil(i.height * q);
      c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
      c.toBlob(b => (b ? ok(b) : ko(Error('Image impossible'))), 'image/png');
    };
    i.onerror = () => ko(Error('Image impossible'));
    i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  });
}
function dl(b, n) {
  const a = document.createElement('a'),
    u = URL.createObjectURL(b);
  a.href = u;
  a.download = n;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 2000);
}
