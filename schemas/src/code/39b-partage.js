/* ---------- Lien de partage ---------- */
// Tout le schéma tient dans l'adresse, après le signe # : il n'est envoyé à aucun serveur.
const b64u = u => {
    let s = '';
    for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  // on n'écrit que ce qui diffère des réglages par défaut
  allege = o => {
    const d = { ...BASE, ...T[o.t].d },
      r = { t: o.t };
    for (const k in o) if (k != 'id' && k != 't' && o[k] !== d[k]) r[k] = o[k];
    return r;
  };
async function lienPartage() {
  const j = { version: FORMAT, titre: monNom(), objets: doc.map(allege) },
    u = await comprime(new TextEncoder().encode(JSON.stringify(j)), 'deflate-raw');
  return (fusion ? parent : window).location.href.split('#')[0] + '#s=' + b64u(u);
}
async function lisLien(h) {
  const s = atob(h.replace(/-/g, '+').replace(/_/g, '/')),
    f = new Blob([Uint8Array.from(s, c => c.charCodeAt(0))])
      .stream()
      .pipeThrough(new DecompressionStream('deflate-raw'))
      .getReader();
  let t = '',
    n = 0;
  const d = new TextDecoder();
  for (;;) {
    const { done, value } = await f.read();
    if (done) break;
    n += value.length;
    if (n > 4e6) throw Error('Lien trop lourd.');
    t += d.decode(value, { stream: true });
  }
  return JSON.parse(t + d.decode());
}
async function ouvreLien(code) {
  const m = code ? [0, code] : /^#s=([\w-]+)$/.exec(location.hash);
  if (!m) return false;
  try {
    if (!code) history.replaceState(null, '', location.href.split('#')[0]);
  } catch (_) {
    location.hash = '';
  }
  try {
    const j = await lisLien(m[1]);
    lisible1(j);
    nouveau(String(j.titre || 'Schéma reçu'));
    if (!monNom()) renomme(String(j.titre || 'Schéma reçu'));
    load(j);
    say('Schéma ouvert depuis le lien. Vos autres schémas sont dans Fichier, « Mes schémas ».', 5000);
    return true;
  } catch (_) {
    say('Ce lien est incomplet ou abîmé.', 5000);
    return false;
  }
}
$('#part').onclick = async () => {
  if (!doc.length) return say('La feuille est vide.');
  let u;
  try {
    u = await lienPartage();
  } catch (_) {
    return say('Ce navigateur ne sait pas créer de lien. Enregistrez plutôt un fichier.', 5000);
  }
  const im = doc.some(o => o.im),
    ad = (fusion ? parent : window).location,
    lo = ad.protocol == 'file:' || /^(localhost|127\.)/.test(ad.hostname);
  dlg.innerHTML = `<h2>Partager par un lien</h2><p>Le schéma est contenu dans le lien : rien n’est envoyé à un serveur. La personne reçoit une copie, vos changements suivants ne la modifient pas.</p>${lo ? '<p class="exemple">L’application est ouverte depuis votre appareil : ce lien ne marchera que là. Pour partager, mettez d’abord le fichier HTML en ligne, ou envoyez un fichier enregistré.</p>' : ''}${im ? '<p class="exemple">Les images de la feuille ne passent pas dans un lien. Pour les garder, envoyez un fichier enregistré.</p>' : ''}${u.length > 8000 ? '<p class="exemple">Ce lien est long : certaines messageries risquent de le couper.</p>' : ''}<input type="text" id="lien" readonly aria-label="Lien du schéma" style="width:100%"><div class="row"><button id="cl" class="pri">Copier le lien</button><button data-x>Fermer</button></div><p id="xm" role="status"></p>`;
  $('#lien').value = u;
  dlg.showModal();
  $('#cl').onclick = () =>
    copyT(u).then(
      () => ($('#xm').textContent = 'Lien copié.'),
      () => ($('#xm').textContent = 'Copie refusée : sélectionnez le lien à la main.'),
    );
};
addEventListener('hashchange', () => seul && ouvreLien());
