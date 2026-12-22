/* ---------- Réglages ---------- */
const NCOL = ['noir', 'rouge', 'bleu', 'vert', 'orange', 'violet', 'gris'];
const COL = ['#1b2a3a', '#c62828', '#1d4fc4', '#2e7d32', '#b45309', '#6a3fa0', '#7a8794'];
let lastIn = null;
const fN = (o, k) => {
    const l = getL(o).find(q => q[0] == k);
    return l ? '=' + l[1] : fv(getK(o, k));
  },
  GL = {
    fonction: 'cos(x) | nom',
    paramétrée: 'x = cos(t) ; y = sin(t) ; 0 ; 6,28',
    points: 'points : (1 ; 1 ; 0,1) (2 ; 2 ; 0,1)',
    bâtons: 'batons : (1 ; 1) (2 ; 0,5)',
    'ligne brisée': 'ligne : (0 ; 0) (1 ; 1) (2 ; 0)',
    point: 'point 1 @ 1 | A',
    tangente: 'tangente 1 @ 1',
    intersection: 'intersection 1 2 | M',
    aire: 'aire 1 0 ; 1',
    ajustement: 'ajustement 1',
  };
function sliders() {
  let h = '';
  for (const o of doc)
    if (o.t == 'vars')
      for (const l of vlines(o))
        if (!l.err && l.a != null) {
          const a = num(l.a),
            b = num(l.b);
          if (b > a)
            h += `<div class="sl"><label for="sl_${o.id}_${l.i}">${esc(SY[l.n] || l.n)}</label><input type="range" id="sl_${o.id}_${l.i}" data-sl="${o.id}:${l.i}" min="${a}" max="${b}" step="${(b - a) / 200}" value="${VARS[l.n] ?? a}"><span>${fv(VARS[l.n] ?? a)}</span></div>`;
        }
  return h;
}
function getK(o, k) {
  return k == '@len' ? N(len(o)) : k == '@ang' ? N(-ang(o)) : o[k];
}
function setK(o, k, v) {
  if (k == '@len' || k == '@ang') {
    const l = k == '@len' ? Math.max(1, v) : len(o),
      a = k == '@ang' ? -rad(v) : rad(ang(o));
    o.x2 = o.x + l * Math.cos(a);
    o.y2 = o.y + l * Math.sin(a);
  } else o[k] = v;
  if (o.t == 'traj' && k == 'kind' && TJ[v]) [o.fx, o.fy, o.t0, o.t1, o.tm] = TJ[v];
  else if (o.t == 'diag' && k == 'kind' && DD[v]) Object.assign(o, DD[v]);
  else if (o.t == 'ep') {
    if (k == 'pre' && EPP[v]) [o.e1, o.bo, o.X, o.Em] = EPP[v];
  } else if (o.t == 'graphe') {
    if (k == 'pre' && GP[v]) {
      [o.cb, o.bo, o.X, o.Y] = GP[v];
      o.lx = !!GP[v][4];
      o.ly = !!GP[v][5];
    }
  } else if (k == 'pre' && PR[v]) [o.e1, o.e2, o.bo, o.X, o.Y] = PR[v];
  if (o.t == 'lisse' && k == 'np') {
    let q = sP(o),
      n = Math.max(2, Math.min(40, Math.round(v)));
    while (q.length > n) q.pop();
    while (q.length < n) {
      const a = q.at(-2) || [0, 0],
        b = q.at(-1);
      q.push([b[0] + (b[0] - a[0]) * 0.7 || b[0] + 40, b[1] - (b[1] - a[1]) * 0.7]);
    }
    o.np = n;
    o.pts = q.map(e => e.map(N).join(',')).join(' ');
  }
  if ((o.t == 'lentille' || o.t == 'mirsph') && k == 'f' && !o.f) o.f = 10;
  if (o.t == 'prisme') o.A = Math.max(5, Math.min(150, o.A));
  if (o.t == 'plan') o.a = Math.max(1, Math.min(80, o.a));
  for (const n of ['n', 'n1', 'n2']) if (n in o && !(o[n] > 0)) o[n] = 1;
}
function props() {
  const p = $('#prop'),
    l = SEL();
  lastIn = null;
  if (!l.length) {
    p.classList.remove('open');
    p.innerHTML = `${fiche()}<h2>Réglages</h2><p>Sélectionnez un objet pour modifier son nom, ses valeurs et son style.</p><p>Raccourcis et explications : bouton « Aide », ou touche <kbd>?</kbd>.</p>${sliders() ? `<h2>Paramètres</h2>${sliders()}` : ''}<div id="al"></div>`;
    return;
  }
  let h = `<h2>${l.length > 1 ? l.length + ' objets' : esc(T[l[0].t].n)}</h2>`,
    tx = false;
  if (l.length == 1) {
    const o = l[0],
      t = T[o.t],
      fs = [...t.f];
    if (!t.seg && !t.norot) fs.push('r:Rotation (°):n');
    for (const s of fs) {
      const i = s.indexOf(':'),
        k = s.slice(0, i),
        rest = s.slice(i + 1),
        m = /^(.*?)(?::(n|b|c|t|[^:]*\|.*))?$/.exec(rest),
        n = m[1],
        ty = m[2] || 's',
        v = getK(o, k),
        id = 'f_' + k.replace('@', '');
      let c;
      if (ty == 'n')
        c = `<input type="text" inputmode="decimal" data-n id="${id}" data-k="${k}" value="${esc(fN(o, k))}" title="Un nombre, ou un lien vers un paramètre partagé : =alpha">`;
      else if (ty == 'b') c = `<input type="checkbox" id="${id}" data-k="${k}" ${v ? 'checked' : ''}>`;
      else if (ty == 'c') c = `<input type="color" id="${id}" data-k="${k}" value="${esc(v)}">`;
      else if (ty == 't') {
        c = `<textarea rows="3" id="${id}" data-k="${k}">${esc(v)}</textarea>`;
        tx = true;
      } else if (ty.includes('|'))
        c = `<select id="${id}" data-k="${k}">${ty
          .split('|')
          .map(q => `<option ${q == v ? 'selected' : ''}>${esc(q)}</option>`)
          .join('')}</select>`;
      else {
        c = `<input type="text" id="${id}" data-k="${k}" value="${esc(v)}">`;
        tx = true;
      }
      h += `<div class="f${ty == 't' ? ' w' : ''}"><label for="${id}">${esc(n)}</label>${c}</div>`;
    }
    if (o.t == 'graphe')
      h += `<div class="keys">${Object.keys(GL)
        .map(k => `<button data-gl="${esc(k)}" style="font:12px system-ui">+ ${esc(k)}</button>`)
        .join(
          '',
        )}</div><p class="help">Format : courbe | nom | tirets, points ou flèches. Les numéros désignent la ligne. Les points nommés et les tangentes se déplacent à la souris.</p>`;
    if (o.t == 'vars')
      h +=
        `<p class="help">Écrivez « alpha = 30 [0 ; 60] » pour obtenir un curseur, puis « =alpha » dans le champ d’un autre objet. Les graphes lisent aussi ces noms.</p>` +
        sliders();
    if (o.t == 'legende') h += '<div class="row"><button data-leg>Refaire à partir du schéma</button></div>';
    if (tx)
      h += `<div class="keys" aria-label="Symboles">${[['\\vec{}', 'vec'], ['_{}', 'x₂'], ['^{}', 'x²'], ['\\frac{}{}', 'a/b'], ...['alpha', 'theta', 'lambda', 'omega', 'varphi', 'rho', 'Delta', 'Omega', 'infty'].map(s => ['\\' + s + ' ', SY[s]])].map(([a, b]) => `<button data-sym="${esc(a)}">${b}</button>`).join('')}</div>`;
  }
  if (l.length == 1) {
    const e = etudeDe(l[0]);
    if (e) h += champsEtude(e.key, e.params, 0) + '<p id="mqe" role="status"></p>';
    h += noteCalcul(l[0]);
  }
  h += `<div class="f"><span>Couleur</span><div class="sw">${COL.map((c, i) => `<button data-c="${c}" style="background:${c}" class="${l[0].c == c ? 'on' : ''}" aria-pressed="${l[0].c == c}" title="${NCOL[i]}" aria-label="Couleur : ${NCOL[i]}"></button>`).join('')}</div></div><div class="f"><label for="wd">Épaisseur</label><input type="range" id="wd" min=".5" max="6" step=".5" value="${esc(l[0].w)}"></div><div class="f"><label for="so">Corrigé seulement</label><input type="checkbox" id="so" ${l.every(o => o.sol) ? 'checked' : ''}></div><div class="f"><label for="lk">Verrouillé</label><input type="checkbox" id="lk" ${l.every(o => o.lk) ? 'checked' : ''}></div>
 ${l.length > 1 ? '<div class="row"><button data-a="group">Grouper</button><button data-a="alx">Aligner verticalement</button><button data-a="aly">Aligner horizontalement</button></div>' : ''}${l.length == 1 && l[0].t == 'mont' ? montRegl(l[0]) + '<div class="row"><button data-a="decomp" class="pri">Séparer les pièces</button></div>' : ''}${l.length == 1 && ['masse', 'boule'].includes(l[0].t) ? '<div class="row"><button data-a="bilan" class="pri">Faire le bilan des forces</button></div>' : ''}<div id="info"></div><div id="al"></div>`;
  p.innerHTML = h;
}
function propsVals() {
  const o = SEL()[0];
  if (o)
    document.querySelectorAll('#prop [data-k]').forEach(i => {
      if (i != document.activeElement)
        i.type == 'checkbox'
          ? (i.checked = getK(o, i.dataset.k))
          : (i.value = i.dataset.n != null ? fN(o, i.dataset.k) : getK(o, i.dataset.k));
    });
}
$('#prop').addEventListener('focusin', e => {
  if (e.target.matches('input[type=text],textarea')) lastIn = e.target;
});
$('#prop').addEventListener('input', e => {
  const i = e.target,
    l = SEL();
  if (i.id == 'wd') l.forEach(o => (o.w = +i.value));
  else if (i.id == 'so') l.forEach(o => (o.sol = i.checked));
  else if (i.id == 'lk') l.forEach(o => (o.lk = i.checked));
  else if (i.dataset.sl) {
    const [id, n] = i.dataset.sl.split(':'),
      o = by(+id),
      t = String(o.txt).split('\n');
    t[n] = t[n].replace(/=\s*[^[]+?(\s*\[)/, (_, b) => '= ' + fv(+i.value) + b);
    o.txt = t.join('\n');
    i.nextElementSibling.textContent = fv(+i.value);
    applyVars();
    propsVals();
  } else if (i.dataset.k && l[0]) {
    const nn = i.dataset.n != null;
    let v = i.type == 'checkbox' ? i.checked : i.value;
    if (nn) {
      const t = i.value.trim();
      if (t[0] == '=') {
        const e = t.slice(1).trim();
        if (!e || !isFinite(num(e))) return;
        setL(l[0], i.dataset.k, e);
        v = num(e);
      } else {
        v = num(t);
        if (!isFinite(v)) return;
        setL(l[0], i.dataset.k, '');
      }
    }
    setK(l[0], i.dataset.k, v);
    propsVals();
  }
  render();
});
$('#prop').addEventListener('change', e => {
  commit();
  if (e.target.dataset.k == 'pre' || e.target.dataset.n != null) props();
});
$('#prop').addEventListener('mousedown', e => {
  if (e.target.dataset.sym) e.preventDefault();
});
$('#prop').addEventListener('click', e => {
  const d = e.target.dataset;
  if (d.gl) {
    const o = SEL()[0];
    o.cb = String(o.cb).replace(/\s+$/, '') + '\n' + GL[d.gl];
    props();
    commit();
  }
  if (d.leg != null) {
    SEL()[0].txt = legende();
    props();
    commit();
  }
  if (d.c) {
    SEL().forEach(o => (o.c = d.c));
    props();
    commit();
  }
  if (d.a)
    (
      ({
        decomp: () => decomposer(SEL()[0]),
        bilan: () => bilan(SEL()[0]),
        rot: () => A.rot(90),
        alx: () => A.al('x'),
        aly: () => A.al('y'),
      })[d.a] || A[d.a]
    )();
  if (d.sym) {
    const i = lastIn && lastIn.isConnected ? lastIn : $('#prop input[type=text],#prop textarea');
    if (!i) return;
    const s = i.selectionStart ?? i.value.length,
      t = i.selectionEnd ?? s,
      md = i.value.slice(s, t);
    let ins = d.sym;
    const h = ins.indexOf('{}');
    if (h >= 0) ins = ins.slice(0, h + 1) + md + ins.slice(h + 1);
    const wrap = i.tagName == 'TEXTAREA' && i.value.slice(0, s).split('$').length % 2 == 1;
    if (wrap) ins = '$' + ins + '$';
    i.value = i.value.slice(0, s) + ins + i.value.slice(t);
    const c = s + (h >= 0 ? h + 1 + md.length : ins.length) + (wrap && h >= 0 ? 1 : 0);
    i.focus();
    i.setSelectionRange(c, c);
    i.dispatchEvent(new Event('input', { bubbles: true }));
    commit();
  }
});
