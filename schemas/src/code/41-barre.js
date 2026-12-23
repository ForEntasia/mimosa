/* ---------- Barre ---------- */
$('#undo').onclick = () => go(hi - 1);
$('#redo').onclick = () => go(hi + 1);
const coche = (id, v) => $(id).setAttribute('aria-checked', v);
$('#grid').onclick = () => {
  grid = !grid;
  coche('#grid', grid);
  render();
};
$('#ass').onclick = () => {
  assist = !assist;
  coche('#ass', assist);
  render();
};
$('#sol').onclick = () => {
  showSol = !showSol;
  coche('#sol', showSol);
  sel.clear();
  props();
  render();
};
$('#nal').onclick = () => {
  sel.clear();
  props();
  render();
  $('#prop').classList.add('open');
  $('#al').scrollIntoView({ block: 'nearest' });
};
$('#bub').onclick = e => {
  const b = e.target.dataset.b;
  if (b == 'rot') A.rot(90);
  else if (b == 'reg') $('#bProp').click();
  else if (b == 'plus') {
    const r = e.target.getBoundingClientRect();
    ouvreCtx(r.left, r.top, !e.detail);
  } else if (b) A[b]();
};
$('#nom').onchange = e => {
  renomme(e.target.value);
  e.target.blur();
};
document.querySelectorAll('[data-vers]').forEach(b => (b.onclick = () => $('#' + b.dataset.vers).click()));
$('#miens').onclick = () => mesSchemas();
$('#aid').onclick = () => aide();
$('#new').onclick = () => {
  if (!doc.length) return say('La feuille est déjà vide.');
  if (seul) {
    nouveau();
    return say('Nouveau schéma. Le précédent est dans Fichier, « Mes schémas ».', 5000);
  }
  doc = [];
  sel.clear();
  setMode(null);
  props();
  commit();
  fit();
};
$('#save').onclick = () => {
  fichier = dump();
  dl(new Blob([JSON.stringify(getJSON())], { type: 'application/json' }), nomFichier('.json'));
};
$('#open').onclick = () => $('#file').click();
$('#file').onchange = async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const j = JSON.parse(await f.text());
    lisible1(j);
    if (seul) nouveau(j.titre || f.name.replace(/\.json$/i, ''));
    load(j);
  } catch (_) {
    say('Ce fichier n’est pas un schéma enregistré ici.');
  }
};
$('#zi').onclick = () => zoom(1.25);
$('#zo').onclick = () => zoom(0.8);
$('#zf').onclick = $('#ajuste').onclick = fit;
$('#ecarte').onclick = () => (doc.length ? ecarter() : say('La feuille est vide.'));
$('#rapide').onclick = e => {
  const r = e.target.dataset.r;
  if (r == null) return;
  if (r == 'texte') {
    setMode(null);
    addMid('texte');
  } else setMode(r && mode != r ? r : null);
};
document.querySelector('.saut').onclick = e => {
  e.preventDefault();
  cv.focus();
};
$('#bLib').onclick = () => $('#lib').classList.toggle('open');
if (!seul) $('#miens').hidden = true;
$('#bProp').onclick = () => $('#prop').classList.toggle('open');
cv.addEventListener('pointerdown', () => $('#lib').classList.remove('open'));
function abimee(s, t) {
  const k = CLE + '-a-recuperer';
  try {
    localStorage.setItem(k, s);
  } catch (_) {}
  if (seul)
    bandeau('abimee', t + ' Une copie a été mise de côté.', [
      ['Télécharger la copie', () => dl(new Blob([s], { type: 'application/json' }), 'schema-a-recuperer.json')],
      ['Fermer', () => bandeau('abimee')],
    ]);
}
props();
fitThumbs();
fit();
const PRET = (async () => {
  let s = null;
  try {
    lireListe();
    if (seul) {
      const v = sessionStorage.getItem(OUVERT) ?? localStorage.getItem(OUVERT) ?? '';
      if (noms.some(q => q.id == v)) ici = v;
    }
    montreNom();
    s = localStorage.getItem(clef());
    if (s) {
      const lu = deballe(s),
        br = lu.objets,
        l = convertir(lu);
      if (l.length < br.length)
        abimee(
          s,
          `${br.length - l.length} objet${br.length - l.length > 1 ? 's' : ''} de la dernière feuille n’${br.length - l.length > 1 ? 'ont' : 'a'} pas pu être relu${br.length - l.length > 1 ? 's' : ''}.`,
        );
      const use = new Set(l.map(o => o.im).filter(Boolean)),
        ailleurs = noms.map(q => localStorage.getItem(clef(q.id)) || '').join('');
      try {
        for (const k of await idb('readonly', q => q.getAllKeys())) {
          if (!use.has(k)) {
            if (ailleurs.includes(k)) continue;
            idb('readwrite', q => q.delete(k));
            continue;
          }
          const d = await idb('readonly', q => q.get(k));
          if (okImg(d)) IMG.set(k, { data: d, url: URL.createObjectURL(toBlob(d)) });
        }
      } catch (_) {}
      if (!doc.length) {
        doc = l;
        hist = ['[]', dump()];
        hi = 1;
      }
    }
  } catch (_) {
    if (s) abimee(s, 'La dernière feuille n’a pas pu être relue.');
  }
  fit();
  if (seul) await ouvreLien();
  if (parent !== window) parent.postMessage({ type: 'schema:ready' }, '*');
})();
