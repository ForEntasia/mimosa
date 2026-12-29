/* ---------- Menu Édition et clic droit ---------- */
// [nom, raccourci, utilisable ?, action, seulement dans la barre] ; null = séparateur
const deux = () => sel.size > 1,
  un = () => sel.size > 0,
  EDIT = [
    ['Annuler', 'Ctrl+Z', () => hi > 0, () => go(hi - 1), 1],
    ['Rétablir', 'Ctrl+Y', () => hi < hist.length - 1, () => go(hi + 1), 1],
    null,
    ['Modifier…', '', un, modifie],
    null,
    ['Couper', 'Ctrl+X', un, () => A.cut()],
    ['Copier', 'Ctrl+C', un, () => A.copy()],
    ['Coller', 'Ctrl+V', () => !!clip || collable(), () => A.paste(ctxPoint)],
    ['Dupliquer', 'Ctrl+D', un, () => A.dup()],
    null,
    ['Pivoter de 90°', 'R', un, () => A.rot(90)],
    ['Mettre devant', '', un, () => A.front()],
    ['Mettre derrière', '', un, () => A.back()],
    null,
    ['Grouper', 'Ctrl+G', deux, () => A.group()],
    ['Dégrouper', 'Ctrl+Maj+G', () => SEL().some(o => o.g), () => A.ungroup()],
    ['Aligner verticalement', '', deux, () => A.al('x')],
    ['Aligner horizontalement', '', deux, () => A.al('y')],
    null,
    ['Tout sélectionner', 'Ctrl+A', () => doc.length > 0, toutChoisir],
    null,
    ['Supprimer', 'Suppr', un, () => A.del()],
  ];
function toutChoisir() {
  sel = new Set(vis().map(o => o.id));
  props();
  render();
}
function remplitEdition(d) {
  // Au clic droit : seulement ce qui est possible
  const barre = d.id == 'mEdit';
  if (barre) ctxPoint = null;
  d.innerHTML = EDIT.map((a, i) =>
    !a
      ? '<hr>'
      : barre || ((!a[4] || !sel.size) && a[2]())
        ? `<button role="menuitem" data-ed="${i}"${a[2]() ? '' : ' disabled'}>${a[0]}${a[1] ? `<kbd>${a[1]}</kbd>` : ''}</button>`
        : '',
  )
    .join('')
    .replace(/^(<hr>)+|(<hr>)+$/g, '')
    .replace(/(<hr>)+/g, '<hr>');
  if (!d.innerHTML) d.innerHTML = '<button role="menuitem" disabled>Rien à faire ici : la feuille est vide</button>';
}
const ctx = $('#ctx');
for (const d of [$('#mEdit'), ctx])
  d.addEventListener('click', e => {
    const b = e.target.closest('[data-ed]');
    if (!b) return;
    ctx.hidden = true;
    EDIT[b.dataset.ed][3]();
    ctxPoint = null;
    cv.focus({ preventScroll: true });
  });
function ouvreCtx(x, y, clavier) {
  ctxPoint = clavier ? null : pos({ clientX: x, clientY: y });
  remplitEdition(ctx);
  ctx.hidden = false;
  ctx.style.left = Math.max(6, Math.min(x, innerWidth - ctx.offsetWidth - 6)) + 'px';
  ctx.style.top = Math.max(6, Math.min(y, innerHeight - ctx.offsetHeight - 6)) + 'px';
  if (clavier) ctx.querySelector('button:not([disabled])')?.focus();
}
cv.addEventListener('contextmenu', e => {
  e.preventDefault();
  if (e.pointerType == 'touch') return;
  if (mode) return setMode(null);
  const souris = e.button == 2 || e.pointerType == 'mouse';
  if (souris) {
    const id = +document.elementFromPoint(e.clientX, e.clientY)?.dataset.id;
    if (id ? !sel.has(id) : sel.size) {
      if (id) pick(id);
      else sel.clear();
      props();
      render();
    }
    return ouvreCtx(e.clientX, e.clientY);
  }
  const r = $('#bub').getBoundingClientRect(),
    s = cv.getBoundingClientRect();
  ouvreCtx(r.width ? r.left : s.left + 12, r.width ? r.top : s.top + 60, true);
});
ctx.onkeydown = e => {
  const l = [...ctx.querySelectorAll('button:not([disabled])')],
    i = l.indexOf(document.activeElement),
    k = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: -1 }[e.key];
  if (k != null) {
    e.preventDefault();
    l.at(k % l.length).focus();
  }
  if (e.key == 'Tab') {
    e.preventDefault();
    ctx.hidden = true;
    cv.focus({ preventScroll: true });
  }
  e.stopPropagation();
};
addEventListener(
  'keydown',
  e => {
    if (e.key != 'Escape' || ctx.hidden) return;
    e.stopPropagation();
    ctx.hidden = true;
    cv.focus({ preventScroll: true });
  },
  true,
);
addEventListener('pointerdown', e => ctx.contains(e.target) || e.target.dataset?.b == 'plus' || (ctx.hidden = true), true);
