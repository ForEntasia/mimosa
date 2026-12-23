/* ---------- Description en mots, pour les lecteurs d'écran et les exports ---------- */
const nomDit = o => {
  const n = enClair(o.lab || o.txt || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
  return T[o.t].n + (n && norm(n) != norm(T[o.t].n) ? ' ' + n : '');
};
const lecture = l => [...l].sort((a, b) => Math.round((a.y - b.y) / 60) || a.x - b.x || a.y - b.y);
function liens() {
  // identifiant d'un objet → noms des objets reliés à lui
  const m = new Map();
  if (!vis().some(o => T[o.t].elec)) return m;
  try {
    const terre = vis()
      .filter(o => o.t == 'masse0')
      .map(o => o.id);
    for (const r of MIM.numberCircuit(circuit()).networks) {
      const l = [
        ...new Set([
          ...r.pins.map(p => +(/^o(\d+)$/.exec(p.node.id) || [])[1]).filter(i => i && by(i) && by(i).t != 'borne'),
          ...(r.number == '0' ? terre.slice(0, 1) : []),
        ]),
      ];
      for (const i of l) m.set(i, new Set([...(m.get(i) || []), ...l.filter(j => j != i)]));
    }
  } catch (_) {}
  return m;
}
function decrit(o, L) {
  const v = o.val ? `, valeur ${o.val}` : '',
    r = [...(L.get(o.id) || [])].map(i => nomDit(by(i)));
  return nomDit(o) + v + (r.length ? `, relié à ${r.slice(0, 6).join(', ')}${r.length > 6 ? ', etc.' : ''}` : '');
}
function description() {
  const l = lecture(vis().filter(o => o.t != 'fil')),
    L = liens();
  if (!l.length) return 'Feuille vide.';
  const n = l.length > 1 ? `${l.length} objets` : '1 objet';
  return `${monNom() ? monNom() + '. ' : ''}${n}. ${l
    .slice(0, 60)
    .map(o => decrit(o, L))
    .join('. ')}${l.length > 60 ? '. Et d’autres objets' : ''}.`;
}
let dDesc = 0;
function majDescription() {
  clearTimeout(dDesc);
  dDesc = setTimeout(() => ($('#desc').textContent = description()), 500);
}
const dit = t => {
  $('#dit').textContent = '';
  $('#dit').textContent = t;
};
// Tab passe d'un objet à l'autre dans l'ordre de lecture, puis quitte la feuille.
cv.addEventListener('keydown', e => {
  if (e.key == 'Enter' && sel.size && !mode) {
    e.preventDefault();
    $('#prop').classList.add('open');
    $('#prop').querySelector('input,select,textarea,button')?.focus();
    return;
  }
  if (e.key != 'Tab' || e.ctrlKey || e.altKey || e.metaKey || mode) return;
  const l = lecture(vis()),
    i = sel.size ? l.findIndex(o => sel.has(o.id)) : -1,
    j = e.shiftKey ? (i < 0 ? -1 : i - 1) : i + 1;
  if (!l[j]) {
    if (sel.size) {
      sel.clear();
      props();
      render();
    }
    return;
  }
  e.preventDefault();
  sel = new Set([l[j].id]);
  props();
  const q = l[j],
    b = bb([q]),
    x = V.x + ((b[0] + b[2]) / 2) * V.k,
    y = V.y + ((b[1] + b[3]) / 2) * V.k;
  if (x < 20 || y < 20 || x > cv.clientWidth - 20 || y > cv.clientHeight - 20) {
    V.x += cv.clientWidth / 2 - x;
    V.y += cv.clientHeight / 2 - y;
  }
  render();
  dit(`${decrit(q, liens())}. Objet ${j + 1} sur ${l.length}.`);
});
/* Dans la bibliothèque, une seule étape de tabulation par groupe ; les flèches passent d'un bouton à l'autre. */
function etapesTab() {
  document.querySelectorAll('#lib .tiles, #lib .mods').forEach(g => {
    const l = [...g.children].filter(b => b.tagName == 'BUTTON');
    l.forEach((b, i) => (b.tabIndex = i ? -1 : 0));
  });
}
$('#lib').addEventListener('keydown', e => {
  const b = e.target.closest('.tiles > button, .mods > button');
  if (!b) return;
  const l = [...b.parentNode.children].filter(q => q.tagName == 'BUTTON'),
    c = Math.max(1, l.filter(q => q.offsetTop == l[0].offsetTop).length),
    i = l.indexOf(b),
    j = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + c, ArrowUp: i - c, Home: 0, End: l.length - 1 }[e.key];
  if (j == null) return;
  e.preventDefault();
  e.stopPropagation();
  if (!l[j]) return;
  b.tabIndex = -1;
  l[j].tabIndex = 0;
  l[j].focus();
});
