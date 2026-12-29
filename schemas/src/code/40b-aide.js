/* ---------- Aide et premiers pas ---------- */
const TOUCHES = [
  ['F', 'tracer un fil'],
  ['V', 'tracer un vecteur'],
  ['T', 'poser un texte'],
  ['R', 'pivoter de 90°'],
  ['Suppr', 'supprimer'],
  ['Flèches', 'déplacer d’un carreau ; avec Maj, au plus fin'],
  ['Tab', 'passer d’un objet à l’autre, quand la feuille est active'],
  ['Entrée', 'aller aux réglages de l’objet choisi'],
  ['Double-clic', 'modifier l’objet ; dans le vide, poser un texte'],
  ['Glisser dans le vide', 'choisir plusieurs objets ; Maj ajoute ou retire'],
  ['Clic droit', 'ouvrir les commandes de l’objet ou de la feuille'],
  ['Maj', 'en traçant : angles de 15° ; en cliquant : choisir plusieurs objets'],
  ['Ctrl + Z, Ctrl + Y', 'annuler, rétablir'],
  ['Ctrl + X, Ctrl + C, Ctrl + V', 'couper, copier, coller'],
  ['Ctrl + D', 'dupliquer'],
  ['Ctrl + G', 'grouper ; avec Maj, dégrouper'],
  ['Ctrl + A', 'tout choisir'],
  ['Ctrl + S', 'enregistrer un fichier'],
  ['Ctrl + molette', 'zoomer'],
  ['Espace + glisser', 'déplacer la feuille'],
  ['Échap', 'arrêter l’action en cours'],
  ['?', 'ouvrir cette aide'],
];
function aide() {
  dlg.innerHTML = `<h2>Aide</h2><h3>Pour commencer</h3><ol><li><b>Poser :</b> choisissez un domaine à gauche puis cliquez sur un objet, ou tapez son nom dans la recherche.</li><li><b>Relier :</b> appuyez sur <kbd>F</kbd>, puis tirez un fil d’une borne à l’autre.</li><li><b>Nommer :</b> cliquez sur l’objet et écrivez son nom à droite. <code>R_1</code> donne R₁, <code>\\vec{F}</code> donne un vecteur.</li></ol><div class="row"><button data-guide>Suivre l’exemple guidé</button></div><h3>S’y retrouver</h3><p>À gauche, les onglets Objets et Modèles sont rangés dans les mêmes domaines. « Filtre » limite la liste à l’essentiel ou à une classe. Un clic droit sur la feuille ouvre les actions du menu Édition.</p><h3>Corrigé et alertes</h3><p>Cochez « Corrigé seulement » dans les réglages d’un objet pour le réserver au corrigé. Le menu Affichage le masque ou le montre, et l’export peut donner l’énoncé et le corrigé séparément.</p><p>Les alertes signalent une incohérence physique : borne non reliée, voltmètre en série, ALI sans contre-réaction, etc. Elles n’empêchent jamais de dessiner.</p><h3>Raccourcis</h3><dl class="touches">${TOUCHES.map(([k, t]) => `<dt><kbd>${k}</kbd></dt><dd>${t}</dd>`).join('')}</dl><p class="note">Version ${APPLI}. Les schémas restent dans votre navigateur ; seuls les mots cherchés dans l’onglet Images partent vers Wikimedia Commons. Les licences des symboles repris sont à la fin du fichier HTML.</p><div class="row"><button data-x>Fermer</button></div>`;
  if (!dlg.open) dlg.showModal();
  dlg.querySelector('[data-guide]').onclick = () => {
    dlg.close();
    guide(0);
  };
}
// Exemple guidé : trois gestes, validés quand ils sont vraiment faits.
let etape = -1;
const ETAPES = [
  ['Cherchez « résistance » à gauche et cliquez dessus pour la poser.', () => doc.some(o => o.t == 'R')],
  ['Appuyez sur F, puis tirez un fil depuis une extrémité de la résistance.', () => doc.some(o => o.t == 'fil')],
  [
    'Cliquez sur la résistance. À droite, remplacez son nom par R_0.',
    () => doc.some(o => o.t == 'R' && /^R_\{?0\}?$/.test(o.lab.trim())),
  ],
];
function guide(i) {
  if (i == 0 && doc.length) nouveau('Premiers pas');
  etape = i;
  const g = $('#guide');
  g.hidden = i < 0;
  if (i < 0) return;
  const fin = i >= ETAPES.length;
  g.innerHTML = `<p><b>${fin ? 'C’est tout !' : `Étape ${i + 1} sur ${ETAPES.length}`}</b> ${fin ? 'Vous savez poser, relier et nommer. Les modèles, à gauche, donnent des schémas complets à modifier.' : ETAPES[i][0]}</p><button>${fin ? 'Terminer' : 'Arrêter'}</button>`;
  g.querySelector('button').onclick = () => guide(-1);
}
function suitGuide() {
  if (etape >= 0 && etape < ETAPES.length && ETAPES[etape][1]()) guide(etape + 1);
}
$('#empty').addEventListener('click', e => {
  if (e.target.dataset.v == 'guide') guide(0);
  if (e.target.dataset.v == 'aide') aide();
  if (e.target.dataset.v == 'modeles') {
    $('#q').value = '';
    rendRes();
    vaOnglet('mod', '');
    $('#lib').classList.add('open');
    $('#cats [data-dom]')?.focus();
  }
});
/* ---------- Menus de la barre ---------- */
document.querySelectorAll('.menu').forEach(m => {
  const b = m.querySelector('button'),
    d = m.querySelector('[role=menu]'),
    L = () => [...d.querySelectorAll('button:not([disabled])')].filter(q => q.offsetParent),
    ferme = r => {
      d.hidden = true;
      b.setAttribute('aria-expanded', 'false');
      if (r) b.focus();
    },
    ouvre = i => {
      document.querySelectorAll('.menu [role=menu]').forEach(q => {
        if (q == d) return;
        q.hidden = true;
        q.previousElementSibling.setAttribute('aria-expanded', 'false');
      });
      if (d.id == 'mEdit') remplitEdition(d);
      d.hidden = false;
      b.setAttribute('aria-expanded', 'true');
      if (i != null) L().at(i).focus();
    };
  b.onclick = e => (d.hidden ? ouvre(e.detail ? null : 0) : ferme());
  b.onkeydown = e => {
    if (e.key == 'Escape' && !d.hidden) {
      e.stopPropagation();
      ferme(true);
    }
    if (e.key == 'ArrowDown' || e.key == 'ArrowUp') {
      e.preventDefault();
      ouvre(e.key == 'ArrowDown' ? 0 : -1);
    }
  };
  // Un menu déjà ouvert : passer au voisin suffit
  b.onpointerenter = e => {
    if (e.pointerType == 'mouse' && d.hidden && document.querySelector('.menu [role=menu]:not([hidden])')) ouvre();
  };
  d.onkeydown = e => {
    const l = L(),
      i = l.indexOf(document.activeElement),
      k = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: -1 }[e.key];
    if (k != null) {
      e.preventDefault();
      l.at(k % l.length).focus();
    }
    if (e.key == 'ArrowRight' || e.key == 'ArrowLeft') {
      const M = [...document.querySelectorAll('.menu > button')].filter(q => q.offsetParent);
      e.preventDefault();
      ferme();
      M.at((M.indexOf(b) + (e.key == 'ArrowRight' ? 1 : -1)) % M.length).click();
    }
    if (e.key == 'Escape') {
      e.stopPropagation();
      ferme(true);
    }
    if (e.key == 'Tab') ferme();
  };
  d.addEventListener('click', e => {
    const q = e.target.closest('button');
    if (q && q.getAttribute('role') == 'menuitem') ferme();
  });
  addEventListener('pointerdown', e => {
    if (!m.contains(e.target) && !d.hidden) ferme();
  });
});
