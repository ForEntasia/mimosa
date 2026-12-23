/* ---------- Copie automatique dans le navigateur ---------- */
const CLE = 'schema-physique-fusionne',
  // Dans Mimosa, la page est affichée dans l'atelier Physique : elle garde toutes ses fonctions.
  fusion = parent !== window && !!window.DANS_MIMOSA,
  seul = parent === window || fusion;
let echec = false,
  conflit = null,
  fichier = '',
  BD = '';
// Message qui reste affiché tant que le problème n'est pas réglé
function bandeau(id, t, l = []) {
  const b = $('#bandeau');
  if (!t) {
    if (BD == id) {
      BD = '';
      b.hidden = true;
      b.innerHTML = '';
    }
    return;
  }
  BD = id;
  b.hidden = false;
  b.innerHTML = '<p></p>';
  b.firstChild.textContent = t;
  for (const [n, f] of l) {
    const q = document.createElement('button');
    q.textContent = n;
    q.onclick = f;
    b.append(q);
  }
}
const enFichier = () => {
  $('#save').onclick();
};
function sauve(s) {
  if (conflit != null) return;
  try {
    localStorage.setItem(clef(), emballe(s));
    if (seul) dateListe();
    if (echec) {
      echec = false;
      bandeau('plein');
    }
  } catch (_) {
    echec = true;
    if (seul)
      bandeau(
        'plein',
        'La copie automatique ne marche plus : la mémoire du navigateur est pleine ou bloquée. Vos dernières modifications ne sont pas gardées.',
        [
          ['Enregistrer un fichier', enFichier],
          [
            'Réessayer',
            () => {
              sauve(dump());
              if (!echec) say('Copie automatique rétablie.');
            },
          ],
        ],
      );
  }
}
function autreOnglet(v) {
  if (!seul || v == null || v === emballe(dump())) return;
  conflit = v;
  bandeau(
    'onglet',
    'Ce schéma vient d’être modifié dans un autre onglet. La copie automatique est en pause ici, pour ne rien effacer.',
    [
      [
        'Garder cette feuille',
        () => {
          conflit = null;
          bandeau('onglet');
          sauve(dump());
        },
      ],
      [
        'Reprendre l’autre',
        () => {
          const v = conflit;
          conflit = null;
          bandeau('onglet');
          try {
            doc = convertir(deballe(v));
            sel.clear();
            props();
            commit();
            fit();
          } catch (_) {
            say('L’autre version est illisible.');
          }
        },
      ],
      ['Enregistrer un fichier', enFichier],
    ],
  );
}
addEventListener('storage', e => {
  if (e.key === clef()) autreOnglet(e.newValue);
});
addEventListener('beforeunload', e => {
  if (seul && (echec || conflit != null) && doc.length && dump() !== fichier) {
    e.preventDefault();
    e.returnValue = '';
  }
});
function commit() {
  const s = dump();
  if (s !== hist[hi]) {
    hist = hist.slice(Math.max(0, hi - 299), hi + 1);
    hist.push(s);
    hi = hist.length - 1;
    sauve(s);
    if (host) post({ type: 'schema:change' });
  }
  render();
}
function go(i) {
  if (i < 0 || i >= hist.length) return;
  hi = i;
  doc = sane(JSON.parse(hist[i]));
  sel.clear();
  sauve(hist[i]);
  props();
  render();
}
