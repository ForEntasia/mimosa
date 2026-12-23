/* ---------- TikZ ---------- */
function getTikz(op = {}) {
  const { g, b } = getSVG({ ...op, node: true }),
    U = 0.02,
    im = [],
    cl = new Map(),
    n3 = v => +v.toFixed(3),
    X = (m, x, y) => `(${n3((m[0] * x + m[2] * y + m[4] - b.x) * U)},${n3(-(m[1] * x + m[3] * y + m[5] - b.y - b.height) * U)})`,
    mul = (a, c) => [
      a[0] * c[0] + a[2] * c[1],
      a[1] * c[0] + a[3] * c[1],
      a[0] * c[2] + a[2] * c[3],
      a[1] * c[2] + a[3] * c[3],
      a[0] * c[4] + a[2] * c[5] + a[4],
      a[1] * c[4] + a[3] * c[5] + a[5],
    ];
  const col = c => {
      if (/^#[0-9a-f]{3}$/i.test(c)) c = '#' + [...c.slice(1)].map(x => x + x).join('');
      if (!/^#[0-9a-f]{6}$/i.test(c)) c = '#000000';
      c = c.toLowerCase();
      if (!cl.has(c)) cl.set(c, 'sch' + String.fromCharCode(65 + (cl.size % 26)) + (cl.size > 25 ? 'x' : ''));
      return cl.get(c);
    },
    tr = (m, t) => {
      for (const q of String(t || '').matchAll(/(translate|rotate|scale)\(([^)]*)\)/g)) {
        const v = q[2].split(/[ ,]+/).map(Number);
        if (q[1] == 'translate') m = mul(m, [1, 0, 0, 1, v[0], v[1] || 0]);
        else if (q[1] == 'rotate') {
          const a = rad(v[0]),
            c = Math.cos(a),
            s = Math.sin(a),
            x = v[1] || 0,
            y = v[2] || 0;
          m = mul(m, [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]);
        } else m = mul(m, [v[0], 0, 0, v[1] ?? v[0], 0, 0]);
      }
      return m;
    };
  const out = [],
    tt = t =>
      String(t)
        .split('$')
        .map((p, i) =>
          i % 2
            ? '$' + texSur(p) + '$'
            : p
                .replace(/[\\{}]/g, '')
                .replace(/([%#&_])/g, '\\$1')
                .replace(/\^/g, '\\^{}')
                .replace(/~/g, '\\~{}'),
        )
        .join('');
  function walk(e, m, st) {
    const a = k => e.getAttribute(k);
    st = { ...st };
    for (const k of ['stroke', 'fill', 'stroke-width', 'stroke-dasharray', 'opacity', 'fill-opacity'])
      if (a(k) != null) st[k] = a(k);
    m = tr(m, a('transform'));
    if (e.dataset?.tex != null) {
      const [x, y, al, z] = a('data-p').split(',');
      out.push(
        `\\node[inner sep=0pt,text=${col(st.fill)}${al == 'l' ? ',anchor=west' : al == 'r' ? ',anchor=east' : ''}${+z < 16 ? `,font=\\${+z < 13 ? 'scriptsize' : 'small'}` : ''}] at ${X(m, +x, +y)} {${tt(a('data-tex'))}};`,
      );
      return;
    }
    if (e.dataset?.type) out.push('% ' + e.dataset.type);
    if (e.tagName == 'clipPath') return;
    if (e.tagName == 'g') {
      const z = e.dataset?.clip?.split(',').map(Number);
      if (z) out.push(`\\begin{scope}\\clip ${X(m, z[0], z[1])} circle[radius=${n3(z[2] * U)}];`);
      for (const c of e.children) walk(c, m, st);
      if (z) out.push('\\end{scope}');
      return;
    }
    const o = [];
    if (st.stroke && st.stroke != 'none')
      o.push(
        'draw=' + col(st.stroke),
        `line width=${n3((+st['stroke-width'] || 1) * U * 28.45 * 0.75 * Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])))}pt`,
        'line cap=round',
      );
    if (st.fill && st.fill != 'none') o.push('fill=' + col(st.fill));
    if (st['stroke-dasharray'])
      o.push(
        'dash pattern=' +
          st['stroke-dasharray']
            .split(' ')
            .map((v, i) => `${i % 2 ? 'off' : 'on'} ${n3(v * U * 28.45)}pt`)
            .join(' '),
      );
    if (st.opacity && st.opacity != '1') o.push('opacity=' + st.opacity);
    if (st['fill-opacity']) o.push('fill opacity=' + st['fill-opacity']);
    const v = k => +a(k) || 0,
      P = (x, y) => X(m, x, y);
    let d = '';
    if (e.tagName == 'path') d = tpath(a('d'), P);
    else if (e.tagName == 'rect')
      d =
        [
          P(v('x'), v('y')),
          P(v('x') + v('width'), v('y')),
          P(v('x') + v('width'), v('y') + v('height')),
          P(v('x'), v('y') + v('height')),
        ].join(' -- ') + ' -- cycle';
    else if (e.tagName == 'circle') d = `${P(v('cx'), v('cy'))} circle[radius=${n3(v('r') * U)}]`;
    else if (e.tagName == 'ellipse') {
      const an = n3((-Math.atan2(m[1], m[0]) * 180) / Math.PI);
      d = `[rotate around={${an}:${P(v('cx'), v('cy'))}}] ${P(v('cx'), v('cy'))} ellipse[x radius=${n3(v('rx') * U)},y radius=${n3(v('ry') * U)}]`;
    } else if (e.tagName == 'image') {
      let i = im.indexOf(a('data-im'));
      if (i < 0) i = im.push(a('data-im')) - 1;
      out.push(
        `\\node[inner sep=0pt,rotate=${n3((-Math.atan2(m[1], m[0]) * 180) / Math.PI)},opacity=${st.opacity || 1}] at ${P(v('x') + v('width') / 2, v('y') + v('height') / 2)} {\\includegraphics[width=${n3(v('width') * U)}cm,height=${n3(v('height') * U)}cm]{schema-image${i + 1}.png}};`,
      );
      return;
    } else return;
    if (d && o.length) out.push(`\\path[${o.join(',')}] ${d};`);
  }
  walk(g, [1, 0, 0, 1, 0, 0], {});
  const c = [...cl].map(([h, n]) => `\\definecolor{${n}}{HTML}{${h.slice(1).toUpperCase()}}`).join('\n');
  return {
    tex: `% Schéma exporté. Dans le préambule : \\usepackage{tikz,amsmath}  (compiler en UTF-8)\n${c}\n\\begin{tikzpicture}\n${out.join('\n')}\n\\end{tikzpicture}\n`,
    im,
  };
}
function tpath(d, P) {
  const t = d.match(/[a-zA-Z]|-?(?:\d*\.)?\d+(?:e-?\d+)?/g) || [];
  let i = 0,
    c = '',
    x = 0,
    y = 0,
    sx = 0,
    sy = 0,
    o = '';
  const n = () => +t[i++];
  while (i < t.length) {
    if (/[a-zA-Z]/.test(t[i])) c = t[i++];
    const R = c == c.toLowerCase(),
      C = c.toUpperCase(),
      ox = R ? x : 0,
      oy = R ? y : 0;
    if (C == 'M') {
      x = ox + n();
      y = oy + n();
      sx = x;
      sy = y;
      o += (o ? ' ' : '') + P(x, y);
      c = R ? 'l' : 'L';
    } else if (C == 'L') {
      x = ox + n();
      y = oy + n();
      o += ' -- ' + P(x, y);
    } else if (C == 'H') {
      x = ox + n();
      o += ' -- ' + P(x, y);
    } else if (C == 'V') {
      y = oy + n();
      o += ' -- ' + P(x, y);
    } else if (C == 'Z') {
      o += ' -- cycle';
      x = sx;
      y = sy;
    } else if (C == 'C') {
      const p = [ox + n(), oy + n(), ox + n(), oy + n()];
      x = ox + n();
      y = oy + n();
      o += ` .. controls ${P(p[0], p[1])} and ${P(p[2], p[3])} .. ${P(x, y)}`;
    } else if (C == 'Q') {
      const a = ox + n(),
        b = oy + n(),
        X = ox + n(),
        Y = oy + n();
      o += ` .. controls ${P(x + ((a - x) * 2) / 3, y + ((b - y) * 2) / 3)} and ${P(X + ((a - X) * 2) / 3, Y + ((b - Y) * 2) / 3)} .. ${P(X, Y)}`;
      x = X;
      y = Y;
    } else if (C == 'A') {
      let rx = n(),
        ry = n();
      n();
      const lf = n(),
        sf = n(),
        X = ox + n(),
        Y = oy + n(),
        px = (x - X) / 2,
        py = (y - Y) / 2,
        l = (px * px) / rx / rx + (py * py) / ry / ry;
      if (l > 1) {
        rx *= Math.sqrt(l);
        ry *= Math.sqrt(l);
      }
      const q =
          Math.sqrt(
            Math.max(0, (rx * rx * ry * ry - rx * rx * py * py - ry * ry * px * px) / (rx * rx * py * py + ry * ry * px * px)),
          ) * (lf == sf ? -1 : 1),
        u = (q * rx * py) / ry,
        v = (-q * ry * px) / rx,
        cx = u + (x + X) / 2,
        cy = v + (y + Y) / 2;
      let a = Math.atan2((py - v) / ry, (px - u) / rx),
        b = Math.atan2((-py - v) / ry, (-px - u) / rx) - a;
      if (sf && b < 0) b += 2 * Math.PI;
      if (!sf && b > 0) b -= 2 * Math.PI;
      const k = Math.max(1, Math.ceil(Math.abs(b) / (Math.PI / 2))),
        s = b / k,
        h = (4 / 3) * Math.tan(s / 4);
      for (let j = 0; j < k; j++) {
        const e = a + s,
          p = (A, B) => P(cx + rx * A, cy + ry * B);
        o += ` .. controls ${p(Math.cos(a) - h * Math.sin(a), Math.sin(a) + h * Math.cos(a))} and ${p(Math.cos(e) + h * Math.sin(e), Math.sin(e) - h * Math.cos(e))} .. ${p(Math.cos(e), Math.sin(e))}`;
        a = e;
      }
      x = X;
      y = Y;
    } else break;
  }
  return o;
}
async function dlTikz(op) {
  const { tex, im } = getTikz(op);
  dl(new Blob([tex], { type: 'text/plain' }), nomFichier('.tex'));
  let n = 0;
  for (const k of im) {
    const g = IMG.get(k);
    if (!g) continue;
    const i = await imEl(g.data),
      q = Math.max(1, Math.min(4, 1200 / (i.naturalWidth || 300))),
      c = document.createElement('canvas');
    c.width = (i.naturalWidth || 300) * q;
    c.height = (i.naturalHeight || 200) * q;
    c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r));
    n++;
    await new Promise(r => setTimeout(r, 300));
    dl(b, nomFichier(`-image${n}.png`));
  }
  return n;
}
function ask(t, b, f) {
  say(t, 7000);
  const B = document.createElement('button');
  B.textContent = b;
  B.onclick = () => {
    $('#hint').textContent = '';
    f();
  };
  $('#hint').append(B);
}
let tm;
function say(t, d = 2600) {
  $('#hint').textContent = t;
  clearTimeout(tm);
  tm = setTimeout(() => setMode(mode), d);
}
async function copyT(t) {
  try {
    await navigator.clipboard.writeText(t);
  } catch (_) {
    const a = document.createElement('textarea');
    a.value = t;
    ($('#dlg').open ? $('#dlg') : document.body).append(a);
    a.select();
    const r = document.execCommand('copy');
    a.remove();
    if (!r) throw _;
  }
}
const dlg = $('#dlg');
dlg.addEventListener('click', e => {
  if (e.target == dlg || e.target.dataset.x != null) dlg.close();
});
$('#exp').onclick = () => {
  if (!doc.length) return say('La feuille est vide.');
  dlg.innerHTML = `<h2>Exporter le schéma</h2><div class="f"><label for="xb">Fond blanc</label><input type="checkbox" id="xb" checked></div><p>${showSol ? 'Les éléments « corrigé » sont inclus.' : 'Les éléments « corrigé » sont masqués.'}</p><h3>Pour un document</h3><div class="row"><button data-e="png" class="pri">Image PNG</button><button data-e="cp">Copier l’image</button><button data-e="pdf">PDF</button></div><h3>Pour LaTeX, le web ou un logiciel de dessin</h3><div class="row"><button data-e="svg">Vectoriel SVG</button><button data-e="html">Copier le code HTML</button><button data-e="tikz">LaTeX (TikZ)</button>${vis().some(o => T[o.t].elec && o.t != 'borne') ? '<button data-e="ctz">LaTeX (CircuiTikZ)</button>' : ''}</div><label class="ligne"><input type="checkbox" id="xt" checked> SVG : lettres en tracés, même aspect partout</label><h3>Énoncé et corrigé</h3><div class="row"><button data-e="ec">Deux images PNG</button><button data-e="ecp">Un PDF de deux pages</button></div>${credits().length ? '<div class="f"><label for="xc">Crédits des images et symboles</label><input type="checkbox" id="xc" checked></div><p id="xw"></p><div class="row"><button data-e="cc">Copier les crédits</button></div>' : ''}<p id="xm" role="status"></p><div class="row"><button data-x>Fermer</button></div>`;
  dlg.showModal();
  dlg.querySelectorAll('[data-e]').forEach(
    b =>
      (b.onclick = async () => {
        const op = { fond: $('#xb').checked, credits: $('#xc') ? $('#xc').checked : true },
          k = b.dataset.e,
          m = t => ($('#xm').textContent = t);
        try {
          if (k == 'cc') {
            await copyT(
              credits()
                .map(o => credit(o) + (o.page ? ' ' + o.page : '') + (o.licurl ? ' (' + o.licurl + ')' : ''))
                .join('\n'),
            );
            m('Crédits copiés.');
          }
          if (k == 'tikz') {
            const n = await dlTikz(op);
            m('Fichier schema.tex téléchargé' + (n ? `, avec ${n} image${n > 1 ? 's' : ''} à placer à côté.` : '.'));
          }
          if (k == 'pdf') {
            dl(await getPDF(op), nomFichier('.pdf'));
            m('PDF téléchargé.');
          }
          if (k == 'ecp') {
            dl(await getPDF(op, [false, true]), nomFichier('-enonce-corrige.pdf'));
            render();
            m('PDF téléchargé : page 1 l’énoncé, page 2 le corrigé.');
          }
          if (k == 'ctz') {
            const c = getCircuitikz();
            dl(new Blob([c.tex], { type: 'text/plain' }), nomFichier('-circuitikz.tex'));
            m(
              'Circuit téléchargé.' +
                (c.non.length ? ` Sans équivalent exact : ${c.non.join(', ')}.` : '') +
                (c.reste
                  ? ` ${c.reste} objet${c.reste > 1 ? 's' : ''} hors circuit laissé${c.reste > 1 ? 's' : ''} de côté : l’export TikZ les garde.`
                  : ''),
            );
          }
          if (k == 'ec') {
            const v = showSol;
            try {
              showSol = false;
              const a = await getPNG(op);
              showSol = true;
              const b = await getPNG(op);
              dl(a, monNom() ? nomFichier('-enonce.png') : 'enonce.png');
              setTimeout(() => dl(b, monNom() ? nomFichier('-corrige.png') : 'corrige.png'), 400);
              m(
                doc.some(o => o.sol || (o.t == 'quest' && o.rep.trim()))
                  ? 'Énoncé et corrigé téléchargés.'
                  : 'Téléchargés, mais identiques : aucun élément n’est marqué « corrigé seulement ».',
              );
            } finally {
              showSol = v;
              render();
            }
          }
          if (k == 'svg') {
            dl(new Blob([$('#xt').checked ? svgTrace(op) : getSVG(op)], { type: 'image/svg+xml' }), nomFichier('.svg'));
            m('SVG téléchargé.');
          }
          if (k == 'png') {
            dl(await getPNG(op), nomFichier('.png'));
            m('PNG téléchargé.');
          }
          if (k == 'html') {
            await copyT($('#xt').checked ? svgTrace(op) : getSVG(op));
            m('Code copié : collez-le dans une page HTML.');
          }
          if (k == 'cp') {
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': getPNG(op) })]);
            m('Image copiée.');
          }
        } catch (_) {
          m('Le navigateur a refusé cette action. Utilisez le téléchargement PNG ou SVG.');
        }
      }),
  );
};
$('#integ').onclick = () => {
  const code = `<iframe id="schemas" src="schema-physique-fusionne.html"
  allow="clipboard-write" style="width:100%;height:700px;border:0"></iframe>
<script>
const f = document.getElementById('schemas');
const envoyer = m => f.contentWindow.postMessage(m, '*');

addEventListener('message', e => {
  if (e.source !== f.contentWindow) return;
  const m = e.data;
  if (m.type === 'schema:ready')  envoyer({type: 'schema:connect'});
  if (m.type === 'schema:insert') {
    // m.svg : le dessin   m.json : à garder pour le modifier plus tard
    console.log(m.svg, m.json);
  }
});
// Rouvrir un schéma : envoyer({type: 'schema:load', data: json})
// Demander le dessin : envoyer({type: 'schema:export', format: 'svg'})
//   formats svg, png, pdf, json, tikz, circuitikz ; réponse : {type: 'schema:exported', format, data}
<\/script>`;
  dlg.innerHTML = `<h2>Intégrer dans une autre application</h2><p>Placez ce fichier à côté de votre page et ajoutez ce code. Un bouton « Insérer dans l’application » apparaît alors dans l’éditeur.</p><p>Pour n’autoriser que vos sites, écrivez leur adresse dans la ligne « sites-autorises », en haut du fichier HTML.</p><pre></pre><div class="row"><button id="ci" class="pri">Copier le code</button><button data-x>Fermer</button></div><p id="xm" role="status"></p>`;
  dlg.querySelector('pre').textContent = code;
  dlg.showModal();
  $('#ci').onclick = () =>
    copyT(code).then(
      () => ($('#xm').textContent = 'Code copié.'),
      () => ($('#xm').textContent = 'Copie refusée : sélectionnez le code à la main.'),
    );
};
