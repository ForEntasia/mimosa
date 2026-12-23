/* ---------- Mes schémas ---------- */
// Chaque schéma a sa copie dans le navigateur. Le premier garde l'ancienne clé, pour retrouver les schémas d'avant.
const LISTE = CLE + '-liste',
  OUVERT = CLE + '-ouvert';
let ici = '',
  noms = [];
const clef = (id = ici) => (id ? `${CLE}-doc-${id}` : CLE);
function lireListe() {
  let l = [];
  try {
    l = JSON.parse(localStorage.getItem(LISTE) || '[]');
  } catch (_) {}
  l = (Array.isArray(l) ? l : [])
    .filter(q => q && /^\w{0,24}$/.test(q.id))
    .slice(0, 300)
    .map(q => ({ id: q.id, nom: String(q.nom || '').slice(0, 80), maj: +q.maj || 0 }));
  if (!l.length || (!l.some(q => !q.id) && localStorage.getItem(CLE))) l.unshift({ id: '', nom: '', maj: 0 });
  return (noms = l);
}
function ecrireListe() {
  try {
    localStorage.setItem(LISTE, JSON.stringify(noms));
  } catch (_) {}
}
const monNom = () => noms.find(q => q.id == ici)?.nom || '',
  titre = q => q.nom || 'Schéma sans titre',
  nomFichier = ext =>
    (norm(monNom())
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) || 'schema') + ext;
function renomme(nom, id = ici) {
  lireListe();
  let q = noms.find(q => q.id == id);
  if (!q) noms.unshift((q = { id, nom: '', maj: Date.now() }));
  q.nom = nom.trim().slice(0, 80);
  ecrireListe();
  if (id == ici) montreNom();
}
function montreNom() {
  $('#nom').value = monNom();
  document.title = (monNom() ? monNom() + ' · ' : '') + 'Schéma physique';
}
function retientIci() {
  try {
    sessionStorage.setItem(OUVERT, ici);
    localStorage.setItem(OUVERT, ici);
  } catch (_) {}
}
function dateListe() {
  const q = noms.find(q => q.id == ici);
  if (q && Date.now() - q.maj > 5000) {
    lireListe();
    const r = noms.find(q => q.id == ici);
    if (r) r.maj = Date.now();
    ecrireListe();
  }
}
function feuille(l) {
  setMode(null);
  conflit = null;
  bandeau('onglet');
  doc = l;
  hist = ['[]'];
  if (l.length) hist.push(dump());
  hi = hist.length - 1;
  sel.clear();
  FICHE = null;
  retientIci();
  montreNom();
  props();
  fit();
}
async function chargeImages(l) {
  for (const k of new Set(l.map(o => o.im).filter(Boolean)))
    if (!IMG.has(k))
      try {
        const d = await idb('readonly', q => q.get(k));
        if (okImg(d)) IMG.set(k, { data: d, url: URL.createObjectURL(toBlob(d)) });
      } catch (_) {}
}
async function ouvrir(id) {
  let l = [];
  const s = localStorage.getItem(clef(id));
  ici = id;
  if (s)
    try {
      l = convertir(deballe(s));
    } catch (_) {
      abimee(s, 'Ce schéma n’a pas pu être relu.');
    }
  await chargeImages(l);
  feuille(l);
}
function nouveau(nom = '') {
  if (doc.length || !seul) {
    lireListe();
    ici = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
    noms.unshift({ id: ici, nom: nom.slice(0, 80), maj: Date.now() });
    ecrireListe();
    feuille([]);
  } else if (nom) renomme(nom);
}
function apercu(s) {
  const g = [doc, showSol, sel];
  try {
    doc = convertir(deballe(s));
    if (!doc.length) return '';
    return getSVG({ credits: false }).replace(/ width="[\d.]+" height="[\d.]+" role="img"/, ' role="img"');
  } catch (_) {
    return '';
  } finally {
    [doc, showSol, sel] = g;
    applyVars();
  }
}
function mesSchemas() {
  lireListe();
  noms.sort((a, b) => b.maj - a.maj);
  const lu = q => (q.id == ici ? emballe(dump()) : localStorage.getItem(clef(q.id)) || '');
  dlg.innerHTML = `<h2>Mes schémas</h2><p>Ils sont gardés dans ce navigateur seulement. Pour les conserver ailleurs, enregistrez-les dans un fichier.</p><div class="cartes">${noms
    .map(
      q =>
        `<div class="carte${q.id == ici ? ' ici' : ''}"><button data-ouvre="${q.id}" aria-label="Ouvrir ${esc(titre(q))}">${apercu(lu(q)) || '<span>Feuille vide</span>'}</button><input type="text" data-nomme="${q.id}" value="${esc(q.nom)}" placeholder="Schéma sans titre" aria-label="Nom du schéma" maxlength="80"><p>${q.id == ici ? 'Ouvert' : q.maj ? 'Modifié le ' + new Date(q.maj).toLocaleDateString('fr-FR') : ''}</p><div class="row"><button data-copie="${q.id}">Dupliquer</button><button data-retire="${q.id}">Supprimer</button></div></div>`,
    )
    .join('')}</div><div class="row"><button data-neuf class="pri">Nouveau schéma</button><button data-x>Fermer</button></div>`;
  dlg.className = 'large';
  if (!dlg.open) dlg.showModal();
  dlg.onclose = () => (dlg.className = '');
  dlg.querySelectorAll('[data-ouvre]').forEach(
    b =>
      (b.onclick = () => {
        dlg.close();
        if (b.dataset.ouvre != ici) ouvrir(b.dataset.ouvre);
      }),
  );
  dlg.querySelectorAll('[data-nomme]').forEach(i => (i.onchange = () => renomme(i.value, i.dataset.nomme)));
  dlg.querySelectorAll('[data-copie]').forEach(
    b =>
      (b.onclick = () => {
        const q = noms.find(q => q.id == b.dataset.copie),
          id = Date.now().toString(36) + 'c';
        try {
          localStorage.setItem(clef(id), lu(q));
          noms.unshift({ id, nom: titre(q).slice(0, 70) + ' (copie)', maj: Date.now() });
          ecrireListe();
          mesSchemas();
        } catch (_) {
          dlg.close();
          say('La mémoire du navigateur est pleine : supprimez un schéma ou enregistrez-le dans un fichier.', 6000);
        }
      }),
  );
  dlg.querySelectorAll('[data-retire]').forEach(
    b =>
      (b.onclick = async () => {
        const id = b.dataset.retire,
          q = noms.find(q => q.id == id),
          s = lu(q);
        localStorage.removeItem(clef(id));
        noms = noms.filter(q => q.id != id);
        ecrireListe();
        dlg.close();
        if (id == ici) {
          const n = noms[0];
          if (n) await ouvrir(n.id);
          else {
            ici = '';
            noms = [{ id: '', nom: '', maj: 0 }];
            ecrireListe();
            feuille([]);
          }
        }
        ask(`« ${titre(q)} » supprimé.`, 'Annuler', () => {
          lireListe();
          noms = noms.filter(n => n.id != id);
          noms.unshift(q);
          ecrireListe();
          localStorage.setItem(clef(id), s);
          ouvrir(id);
        });
      }),
  );
  dlg.querySelector('[data-neuf]').onclick = () => {
    dlg.close();
    nouveau();
  };
}
