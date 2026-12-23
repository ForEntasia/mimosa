/* ---------- Bibliothèque ---------- */
function thumb(t) {
  const keep = doc;
  doc = [];
  const o = mk(t);
  if (t == 'lentille' || t == 'mirsph') {
    o.f = 30;
    o.h = 70;
    o.S = o.F = o.Ce = '';
  }
  if (t == 'objinf') {
    const e = [-10, 0, 10].map(y => arr(0, y, 56, y + 12)).join('');
    doc = keep;
    return `<svg aria-hidden="true"><g stroke="#c62828" stroke-width="2" fill="none">${e.replaceAll('#1b2a3a', '#c62828')}</g></svg>`;
  }
  if (t == 'axe' || t == 'rayon') {
    o.x2 = 70;
    o.y2 = t == 'rayon' ? -20 : 0;
    o.ext = 74;
  }
  if (t == 'objet') {
    o.h = 36;
  }
  if (T[t].seg && len(o) > 120) {
    const k = 100 / len(o);
    o.x2 *= k;
    o.y2 *= k;
  }
  if (t == 'lentille') o.O = o.F = o.Fo = '';
  if (t == 'courbe') {
    o.w2 = 90;
    o.h = 56;
    o.X = o.Y = '';
  }
  if (t == 'cycle') {
    o.w2 = 100;
    o.h = 70;
    o.pts = false;
  }
  if (t == 'source') {
    o.lab = 'T_c';
    o.w2 = 80;
  }
  if (t == 'champ') {
    doc = [mk('charge', { x: -22, y: 0 }), mk('charge', { x: 22, y: 0, lab: '-' })];
    o.w2 = 100;
    o.h = 64;
    o.nl = 8;
    o.eqp = false;
  }
  if (t == 'part') {
    o.du = 100;
    o.v = 0.7;
    o.zon = false;
    o.tm = 20;
  }
  if (t == 'rails') {
    o.w2 = 130;
    o.h = 66;
  }
  if (t == 'solC') {
    o.w2 = 80;
    o.h = 40;
    o.sp = 5;
  }
  if (t == 'spireC') o.h = 60;
  if (t == 'diag') {
    o.w2 = 90;
    o.h = 60;
    o.iT = '0,9';
    o.zo = false;
  }
  if (t == 'mur') {
    o.w2 = 70;
    o.h = 60;
    o.cir = false;
    o.co = '1;1\n1;4';
  }
  if (t == 'conduite') {
    o.w2 = 110;
    o.d1 = 50;
    o.d2 = 26;
    o.sy = false;
  }
  if (t == 'profil') {
    o.w2 = 100;
    o.h = 54;
    o.vm = 50;
  }
  if (t == 'obst') {
    o.w2 = 130;
    o.h = 80;
    o.a = 16;
    o.nl = 7;
  }
  if (t == 'bac') {
    o.w2 = 90;
    o.h = 56;
    o.M = false;
  }
  if (t == 'torri') {
    o.w2 = 50;
    o.h = 80;
    o.H = 60;
    o.z = 22;
  }
  if (t == 'young') {
    o.w2 = 150;
    o.h = 70;
    o.gra = o.del = false;
  }
  if (t == 'franges') o.d = 60;
  if (t == 'lameair') o.e = 40;
  if (t == 'reseau') {
    o.L = 60;
    o.h = 60;
  }
  if (t == 'corde2') {
    o.L = 110;
    o.A = 18;
    o.nv = false;
  }
  if (t == 'ondep') {
    o.L = 110;
    o.lam = 34;
    o.A = 18;
    o.dl = 0;
    o.kind = 'paquet d’ondes';
    o.del = 30;
  }
  if (t == 'em') {
    o.L = 110;
    o.lam = 60;
    o.A = 26;
  }
  if (t == 'gauss') {
    o.L = 130;
    o.zr = 26;
    o.w0 = 7;
  }
  if (t == 'doppler') {
    o.n = 4;
    o.T = 10;
  }
  if (t == 'fronts') {
    o.n = 4;
    o.lam = 9;
  }
  if (t == 'niveaux') {
    o.w2 = 90;
    o.h = 56;
    o.txt = '0;;\n1;;\n1 > 2 |';
  }
  if (t == 'puits') {
    o.w2 = 80;
    o.h = 70;
    o.n = 2;
  }
  if (t == 'diffu') {
    o.w2 = 110;
    o.h = 56;
  }
  if (t == 'battem') {
    o.w2 = 90;
    o.h = 50;
  }
  if (t == 'chrono' || t == 'hach' || t == 'ondu') {
    o.w2 = 110;
    o.h = 110;
  }
  if (t == 'fresnel') o.k = 12;
  if (t == 'traj') {
    o.va = o.vv = false;
    Object.assign(o, { fx: 't', fy: '1,6*t-0,02*t^2', t1: '80', tm: 40 });
  }
  if (t == 'orbite') {
    o.p = 26;
    o.vv = o.ff = o.foy = false;
    o.lab = '';
  }
  if (t == 'ep') {
    o.w2 = 90;
    o.h = 56;
    o.X = o.Y = '';
  }
  if (t == 'coord3') {
    o.L = 62;
    o.ra = 48;
    o.z = 40;
    o.base = false;
  }
  if (t == 'plateau') {
    o.d = 110;
    o.cen = o.cor = false;
  }
  if (t == 'patate') {
    o.w2 = 56;
    o.h = 60;
    o.lab = '';
  }
  if (t == 'graphe') {
    o.w2 = 90;
    o.h = 56;
    o.X = o.Y = '';
    o.cb = 'sin(x)\n0,5*cos(x)';
  }
  if (t == 'legende') o.txt = '#c62828 | a\n#1d4fc4 | b';
  if (t == 'vars') o.txt = 'alpha = 30\nf = 80';
  if (['cyl3', 'cone3'].includes(t)) {
    o.h = 80;
    o.w2 = 60;
    o.axe = false;
  }
  if (t == 'sph3') {
    o.d = 70;
    o.ray = '';
  }
  if (t == 'zoom') {
    o.x2 = 45;
    o.y2 = -25;
    o.d = 16;
    o.k = 2;
  }
  applyVars();
  if (t == 'vars') VARS = { alpha: 30, f: 80 };
  const s = svgOf(o);
  doc = keep;
  return `<svg aria-hidden="true">${s}</svg>`;
}
const norm = s =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe');
function lev(a, b) {
  const d = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    let p = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] == b[j - 1] ? 0 : 1));
      p = t;
    }
  }
  return d[b.length];
}
const VIDES = new Set('de du des d l la le les un une a au aux en et ou sur par dans'.split(' ')),
  jet = t =>
    norm(t)
      .split(/[^a-z0-9]+/)
      .filter(Boolean),
  sing = w => (w.length > 3 ? w.replace(/[sx]$/, '') : w);
// Un objet : mots du nom, synonymes, catégorie. Le nom exact passe avant les synonymes, puis les mots proches.
const mots0 = (nom, syn, c) => ({ n: jet(nom).map(sing), s: jet(syn).map(sing), c: jet(c).map(sing) });
let FI = null;
const fiches = () =>
  (FI ||= [
    ...Object.values(T)
      .filter(t => !t.hid)
      .map(t => ({
        o: t.k,
        ess: !ESS || !t.mim || ESS.has(t.mim),
        ...mots0(t.n, (t.syn || '') + ' ' + (MOTS[t.mim || t.k] || ''), t.cat),
      })),
    ...Object.keys(MD).map(m => ({ m, ess: true, ...mots0(m, '', mgrp(m)) })),
    ...BANQ.map((b, i) => ({ b: i, ess: !b.tout, ...mots0(b.n, b.syn || '', b.c) })),
  ]);
function points(q, f, flou) {
  let S = 0;
  for (const w of q) {
    let p = 0;
    const h = (l, a, b, c) => {
      for (const x of l) {
        if (x == w) p = Math.max(p, a);
        else if (w.length > 1 && x.startsWith(w)) p = Math.max(p, b);
        else if (w.length > 3 && x.includes(w)) p = Math.max(p, c);
      }
    };
    h(f.n, 100, 75, 22);
    h(f.s, 62, 48, 12);
    h(f.c, 30, 18, 0);
    if (!p && flou && w.length > 3)
      for (const x of [...f.n, ...f.s])
        if (x[0] == w[0] && Math.abs(x.length - w.length) < 3 && lev(w, x) <= (w.length > 6 ? 2 : 1)) p = 10;
    if (!p) return 0;
    S += p;
  }
  S /= q.length;
  if (f.n.filter(w => !VIDES.has(w)).join(' ') == q.join(' ')) S += 60;
  else if (f.n[0] == q[0] && S >= 75) S += 14;
  return S + (f.ess ? 9 : 0) - Math.min(4, f.n.length / 2);
}
function cherche(t) {
  let q = jet(t)
    .filter(w => !VIDES.has(w))
    .map(sing);
  if (!q.length) q = jet(t);
  if (!q.length) return [];
  for (const flou of [false, true]) {
    const l = fiches()
      .map(f => ({ f, p: points(q, f, flou) }))
      .filter(x => x.p > 5)
      .sort((a, b) => b.p - a.p);
    if (l.length) return l;
  }
  return [];
}
let vueTout = false;
try {
  vueTout = localStorage.getItem(CLE + '-vue') == 'tout';
} catch (_) {}
const tuile = (t, tot) =>
    `<button class="tile" data-t="${t.k}" title="${classesDe(t.k)}">${t.mim && !tot ? `<svg aria-hidden="true" data-tard="${t.k}"></svg>` : thumb(t.k)}${esc(t.n)}</button>`,
  bModele = f =>
    f.m != null
      ? `<button data-m="${esc(f.m)}" title="${classesDe(f.m)}">${esc(f.m)}</button>`
      : `<button data-b="${f.b}" title="${classesDe(BANQ[f.b].n, BANQ[f.b].c)}">${esc(BANQ[f.b].n)}</button>`;
/* Un seul rangement pour les objets, les modèles et la banque : un domaine, puis son contenu. */
const DOM = [
  ['Optique', /optique/i, /^Optique/],
  [
    'Électricité et électronique',
    /^(Circuits|Signaux et puissance)$|électronique/i,
    /^(Électricité|Signaux|Circuits|Ampli|Diodes|Régimes|Numérique)/,
  ],
  ['Mécanique', /^(Mécanique|Mouvement|Solides)/, /^Mécanique/],
  ['Thermodynamique', /thermo|thermiques/i, /^Thermo/],
  ['Fluides', /^Fluides/, /^Fluides/],
  ['Électromagnétisme', /^(Champs|Induction)/, /^Électromagnétisme/],
  ['Ondes', /^Ondes/, /^Ondes/],
  ['Physique quantique', /quantique/i, /^Quantique/],
  ['Mesures et capteurs', /^Capteurs/, /^Mesures/],
  ['Courbes, dessin et texte', /./, /./],
];
const domObj = c => DOM.find(d => d[1].test(c))[0],
  domMod = c => (/optique/i.test(c) ? 'Optique' : DOM.find(d => d[2].test(c))[0]),
  lu = (k, d) => {
    try {
      return localStorage.getItem(CLE + k) ?? d;
    } catch (_) {
      return d;
    }
  },
  garde = (k, v) => {
    try {
      localStorage.setItem(CLE + k, v);
    } catch (_) {}
  };
let onglet = 'obj',
  domaine = '',
  recents = lu('-recents', '')
    .split(' ')
    .filter(k => T[k] && !T[k].hid);
function recent(k) {
  recents = [k, ...recents.filter(q => q != k)].slice(0, 6);
  garde('-recents', recents.join(' '));
}
// Contenu d'un domaine : [[titre, boutons], …]. Sans argument, tous les domaines.
function rayons(ong = onglet, dom = null) {
  const tout = vueTout || !ESS,
    R = new Map(DOM.map(d => [d[0], new Map()])),
    met = (d, c, x) => (dom != null && d != dom) || (R.get(d).get(c) || R.get(d).set(c, []).get(c)).push(x);
  if (ong == 'obj') {
    for (const c of CAT)
      for (const t of Object.values(T))
        if (t.cat == c && !t.hid && auProg(t.k) && (tout || !t.mim || ESS.has(t.mim))) met(domObj(c), tout ? c : RANG(c), { t });
  } else {
    for (const c of ['Électricité', 'Optique', ...Object.keys(MG)].filter((c, i, l) => l.indexOf(c) == i))
      for (const m of Object.keys(MD))
        if (mgrp(m) == c && auProg(m))
          met(
            domMod(c),
            'Schémas types' + (c == 'Optique ondulatoire' || c == 'Signaux et puissance' ? ' : ' + c.toLowerCase() : ''),
            { m },
          );
    BANQ.forEach((b, i) => (tout || !b.tout) && auProg(b.n, b.c) && met(domMod(b.c), 'Banque : ' + b.c.toLowerCase(), { b: i }));
  }
  return R;
}
function rendBib() {
  const h = $('#cats'),
    img = onglet == 'img',
    q = !!$('#q').value.trim();
  document.querySelectorAll('#onglets button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ong == onglet));
  $('#web').hidden = !img;
  h.hidden = img || q;
  $('#filtre').hidden = img || q;
  $('#res').hidden = img || !q;
  if (!img) {
    const R = rayons();
    if (domaine) {
      const l = [...R.get(domaine)],
        n = l.reduce((s, x) => s + x[1].length, 0);
      h.innerHTML =
        `<button id="retour" data-dom="">‹ Tous les domaines</button><h2>${domaine}</h2>` +
        (l.length
          ? l
              .map(
                ([c, x], i) =>
                  `<details${n < 70 || !i ? ' open' : ''}><summary>${esc(c.replace(/^Électronique : (.)/, (_, a) => a.toUpperCase()))}<small>${x.length}</small></summary>${
                    onglet == 'obj'
                      ? `<div class="tiles">${x.map(o => tuile(o.t)).join('')}</div>`
                      : `<div class="mods">${x.map(bModele).join('')}</div>`
                  }</details>`,
              )
              .join('')
          : `<p class="note">Rien dans ce domaine avec le filtre actuel.</p>`);
    } else
      h.innerHTML =
        (onglet == 'obj' && recents.length
          ? `<h2>Utilisés récemment</h2><div class="tiles">${recents.map(k => tuile(T[k], true)).join('')}</div><h2>Domaines</h2>`
          : '') +
        `<div class="mods doms">${[...R]
          .map(([d, m]) => [d, [...m.values()].reduce((s, x) => s + x.length, 0)])
          .filter(x => x[1])
          .map(([d, n]) => `<button data-dom="${d}">${d}<small>${n}</small></button>`)
          .join('')}</div>`;
  }
  $('#vue').hidden = !ESS;
  $('#classe').value = classe;
  $('#filtre summary').textContent = `Filtre : ${vueTout ? 'tout' : 'essentiel'}, ${classe || 'toutes classes'}`;
  $('#vue').innerHTML = [
    ['0', 'Essentiel'],
    ['1', 'Tout'],
  ]
    .map(([k, n]) => `<button data-v="${k}" aria-pressed="${vueTout == (k == '1')}">${n}</button>`)
    .join('');
  marqueMode();
  fitThumbs();
}
function vaOnglet(o, d = domaine) {
  onglet = o;
  domaine = d;
  rendBib();
  $('#lib').scrollTop = 0;
  if (o == 'img') webSearch($('#q').value.trim());
}
$('#onglets').onclick = e => e.target.dataset.ong && vaOnglet(e.target.dataset.ong);
$('#cats').addEventListener('click', e => {
  const b = e.target.closest('[data-dom]');
  if (!b) return;
  const avant = domaine;
  vaOnglet(onglet, b.dataset.dom);
  (domaine ? $('#retour') : $(`#cats [data-dom="${avant}"]`))?.focus({ preventScroll: !!domaine });
});
$('#vue').onclick = e => {
  const v = e.target.dataset.v;
  if (v == null) return;
  vueTout = v == '1';
  try {
    localStorage.setItem(CLE + '-vue', vueTout ? 'tout' : 'essentiel');
  } catch (_) {}
  rendBib();
  $('#vue [aria-pressed=true]').focus();
};
$('#classe').onchange = e => {
  classe = e.target.value;
  try {
    localStorage.setItem(CLE + '-classe', classe);
  } catch (_) {}
  rendBib();
};
let rTout = false;
function rendRes() {
  const t = $('#q').value.trim(),
    R = $('#res');
  const img = onglet == 'img';
  $('#cats').hidden = $('#filtre').hidden = !!t || img;
  R.hidden = !t || img;
  if (!t) {
    R.innerHTML = '';
    if (!img) rendBib();
    $('#rn').textContent = '';
    fitThumbs();
    return;
  }
  const l = cherche(t),
    O = l.filter(x => x.f.o),
    M = l.filter(x => !x.f.o),
    no = rTout ? 300 : 18,
    nm = rTout ? 300 : 10,
    a = O.length
      ? `<h3>Objets (${O.length})</h3><div class="tiles">${O.slice(0, no)
          .map(x => tuile(T[x.f.o], true))
          .join('')}</div>`
      : '',
    b = M.length
      ? `<h3>Modèles (${M.length})</h3><div class="mods">${M.slice(0, nm)
          .map(x => bModele(x.f))
          .join('')}</div>`
      : '';
  R.innerHTML = l.length
    ? (M.length && O.length && (onglet == 'mod' || M[0].p > O[0].p + 30) ? b + a : a + b) +
      (O.length > no || M.length > nm ? '<div class="mods"><button data-plus>Voir tous les résultats</button></div>' : '')
    : `<p class="note">Aucun objet pour « ${esc(t)} ». Essayez un mot plus simple ou un synonyme.</p>`;
  R.innerHTML += `<div class="mods"><button data-img>Chercher « ${esc(t)} » dans les images en ligne</button></div>`;
  $('#rn').textContent = l.length ? `${O.length} objets, ${M.length} modèles` : 'Aucun résultat';
  fitThumbs();
}
function fitThumbs() {
  etapesTab();
  tard();
  document.querySelectorAll('.tile svg:not([viewBox])').forEach(s => {
    const b = gbox(s);
    if (!b.width && !b.height) return;
    const m = 5,
      w = Math.max(b.width + 2 * m, 58),
      h = Math.max(b.height + 2 * m, 38);
    s.setAttribute('viewBox', `${N(b.x + b.width / 2 - w / 2)} ${N(b.y + b.height / 2 - h / 2)} ${N(w)} ${N(h)}`);
  });
}
$('#cats').addEventListener('toggle', fitThumbs, true);
$('#q').addEventListener('input', e => {
  const q = e.target.value.trim();
  clearTimeout(wt);
  wt = setTimeout(() => {
    if (onglet == 'img') webSearch(q);
  }, 400);
  rTout = false;
  rendRes();
});
$('#q').addEventListener('keydown', e => {
  if (e.key == 'Enter') {
    const b = $('#res button:not([data-plus],[data-img])');
    if (b && e.target.value.trim()) choose(b);
  }
});
$('#res').addEventListener('click', e => {
  if (e.target.dataset.img != null) vaOnglet('img');
  if (e.target.dataset.plus != null) {
    e.stopPropagation();
    rTout = true;
    rendRes();
    $('#res button')?.focus();
  }
});
rendBib();
function choose(b) {
  const t = b.dataset.t;
  if (!t && !b.dataset.m && b.dataset.b == null) return;
  if (t) recent(t);
  $('#lib').classList.remove('open');
  if (t) {
    if (mode == t) return setMode(null);
    if (T[t].pen || T[t].free) setMode(t);
    else {
      setMode(null);
      addMid(t);
    }
  } else if (b.dataset.m || b.dataset.b != null) {
    const l = b.dataset.m ? MD[b.dataset.m]() : modele(BANK[b.dataset.b]);
    if (b.dataset.m) FICHE = null;
    setMode(null);
    if (doc.length) {
      const a = bb(doc),
        c = bb(l),
        dx = snap((a[0] + a[2]) / 2 - (c[0] + c[2]) / 2),
        dy = snap(a[3] - c[1] + 80);
      for (const o of l) {
        o.x += dx;
        o.y += dy;
        if (T[o.t].seg) {
          o.x2 += dx;
          o.y2 += dy;
        }
      }
    }
    doc.push(...l);
    sel.clear();
    if (b.dataset.b != null && l[0].t != 'mont') ecarter(new Set(l.map(o => o.id)));
    props();
    commit();
    fit();
  }
}
let tdrag = null,
  skip = false;
$('#lib').addEventListener('pointerdown', e => {
  const b = e.target.closest('.tile');
  skip = false;
  if (b && e.pointerType != 'touch') tdrag = { t: b.dataset.t, x: e.clientX, y: e.clientY };
});
addEventListener('pointermove', e => {
  if (!tdrag) return;
  if (!tdrag.go && Math.hypot(e.clientX - tdrag.x, e.clientY - tdrag.y) < 8) return;
  tdrag.go = 1;
  const p = pos(e),
    t = T[tdrag.t];
  if (cv.contains(document.elementFromPoint(e.clientX, e.clientY))) {
    const o = mk(tdrag.t, { x: snap(p[0] - (t.seg ? t.d.x2 / 2 : 0)), y: snap(p[1] - (t.seg ? t.d.y2 / 2 : 0)) });
    if (t.seg) {
      o.x2 = o.x + t.d.x2;
      o.y2 = o.y + t.d.y2;
    }
    ghost = `<g opacity=".6">${svgOf(o)}</g>`;
  } else ghost = '';
  render();
});
addEventListener('pointerup', e => {
  if (!tdrag) return;
  const d = tdrag;
  tdrag = null;
  if (d.go) {
    skip = true;
    ghost = '';
    if (cv.contains(document.elementFromPoint(e.clientX, e.clientY))) {
      setMode(null);
      recent(d.t);
      addAt(d.t, ...pos(e));
    } else render();
  }
});
$('#lib').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b && !skip) choose(b);
  skip = false;
});
