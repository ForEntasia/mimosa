/* ---------- Liaison avec l'atelier Physique de Mimosa ---------- */
// Ce fichier n'est ajouté qu'à la page affichée dans Mimosa. Mimosa règle les couleurs, la barre et l'enregistrement.
{
  let silence = false,
    hote = null,
    inconnus = [],
    ajouts = {};
  const neuf = () => Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36),
    signale = () => !silence && hote?.change(),
    // une feuille ouverte par Mimosa entre dans « Mes schémas » dès qu'elle contient quelque chose
    inscrit = () => {
      if (!doc.length || noms.some(q => q.id == ici)) return;
      lireListe();
      noms.unshift({ id: ici, nom: '', maj: Date.now() });
      ecrireListe();
    },
    suit = f =>
      function (...a) {
        const r = f(...a);
        inscrit();
        signale();
        return r;
      };
  commit = suit(commit);
  go = suit(go);
  feuille = suit(feuille);
  renomme = suit(renomme);
  const change = setMode;
  setMode = m => {
    change(m);
    hote?.mode?.();
  };
  const montre = props;
  props = () => {
    montre();
    // Affichés tout de suite, pour que le double-clic puisse y placer le curseur
    if (sel.size && document.body.dataset.ecran == 'true') document.body.dataset.reglages = 'true';
    hote?.mode?.();
  };
  // « Choisir un modèle » ouvre la bibliothèque de Mimosa quand elle remplace celle de cette page.
  $('#empty').addEventListener(
    'click',
    e => {
      if (e.target.dataset.v != 'modeles' || !hote?.modeles?.()) return;
      e.stopImmediatePropagation();
    },
    true
  );
  const pose = l => {
    MD['\u0000'] = () => l;
    try {
      choose({ dataset: { m: '\u0000' } });
    } finally {
      delete MD['\u0000'];
    }
  };
  // Grille à points, comme les autres montages
  for (const a of ['x', 'y']) $('#g1').setAttribute(a, -5);
  $('#g1').innerHTML = '<circle cx="5" cy="5" r=".7" fill="#8197ad"/>';
  window.Atelier = {
    relie(h) {
      hote = h;
      regleRect = () => hote.regle();
      apresCopie = () => hote.copie();
      avantColler = () => hote.colle();
      collable = () => hote.collable();
      $('#ins').textContent = 'Placer dans Dessin';
      $('#ins').title = 'Poser une image de ce schéma sur la page Dessin de Mimosa';
      $('#ins').hidden = false;
      $('#ins').onclick = () => hote.placer();
    },
    // La feuille telle que Mimosa la garde dans son projet
    etat() {
      const j = getJSON();
      return { ...ajouts, id: ici, ...j, objets: [...j.objets, ...inconnus] };
    },
    ouvre(p) {
      silence = true;
      // Ce qu'une version plus récente a ajouté reste dans le projet, même si cette page ne sait pas le dessiner.
      const connu = o => o && typeof o.t == 'string' && Object.hasOwn(T, o.t);
      inconnus = (Array.isArray(p?.objets) ? p.objets : []).filter(o => !connu(o));
      ajouts = Object.fromEntries(Object.entries(p ?? {}).filter(([k]) => !['id', 'objets', 'titre', 'images', ...Object.keys(getJSON())].includes(k)));
      if (inconnus.length) say(`${inconnus.length} objet(s) d’une autre version de Mimosa ne s’affichent pas ici. Ils restent dans le projet.`, 8000);
      try {
        if (!p?.objets) {
          if (doc.length || monNom()) ici = neuf();
          return feuille([]);
        }
        for (const [k, v] of Object.entries(p.images || {})) if (!IMG.has(k) && /^\w{1,40}$/.test(k) && okImg(v)) keepImg(v, k);
        const l = convertir(p),
          texte = JSON.stringify(l.map(({ id, ...o }) => o));
        let id = /^\w{0,24}$/.test(p.id ?? '?') ? p.id : neuf(),
          s = null;
        try {
          s = localStorage.getItem(clef(id));
          // Une autre version existe dans ce navigateur : on garde les deux.
          if (s && JSON.stringify(convertir(deballe(s)).map(({ id, ...o }) => o)) != texte) id = neuf();
        } catch (_) {
          if (s) id = neuf();
        }
        ici = id;
        feuille(l);
        if (p.titre) renomme(String(p.titre));
        sauve(dump());
      } finally {
        silence = false;
      }
    },
    lien: ouvreLien,
    modele: n => choose({ dataset: { m: n } }),
    // Un montage de Mimosa devient des objets modifiables, posés sur la feuille
    montage(m) {
      const j = deMimosa({ mount: structuredClone(m) }),
        l = j?.objets ? convertir(j) : [];
      if (!l.length) throw Error('Ce montage ne contient aucun objet de physique à reprendre.');
      pose(l);
    },
    commande: id => $('#' + id).click(),
    reglages: () => ({
      objets: doc.length,
      annuler: hi > 0,
      retablir: hi < hist.length - 1,
      vide: !doc.length,
      grille: grid,
      corrige: showSol,
      alertes: assist,
    }),
    edition: () =>
      EDIT.map(
        a => a && { nom: a[0], touche: a[1], possible: !!a[2](), faire: () => ((ctxPoint = null), a[3](), cv.focus({ preventScroll: true })) },
      ),
    zoom,
    domaine(d) {
      setMode(null);
      $('#q').value = '';
      rendRes();
      vaOnglet(onglet == 'img' ? 'mod' : onglet, d);
    },
    // Les objets copiés, seuls sur la feuille le temps de préparer l'image
    async imageCopie() {
      const garde = doc;
      let w, l;
      try {
        doc = sane(JSON.parse(clip));
        w = +/ width="([\d.]+)"/.exec(getSVG())[1];
        l = [3, 2, 1].map(scale => getPNG({ scale }));
      } finally {
        doc = garde;
        render();
      }
      for (const q of l) {
        const b = await q;
        if (b.size > 1.4e6) continue;
        const data = await new Promise((ok, ko) => {
            const f = new FileReader();
            f.onload = () => ok(f.result);
            f.onerror = () => ko(Error('Image impossible'));
            f.readAsDataURL(b);
          }),
          i = await createImageBitmap(b);
        return { data, w, h: (w * i.height) / i.width };
      }
      throw Error('Cette sélection est trop lourde pour devenir une image.');
    },
    async image() {
      if (!doc.length) throw Error('La feuille est vide.');
      const w = +/ width="([\d.]+)"/.exec(getSVG({ fond: true }))[1];
      for (const scale of [3, 2, 1.5, 1]) {
        const b = await getPNG({ fond: true, scale });
        if (b.size > 1.9e6 && scale > 1) continue;
        const data = await new Promise((ok, ko) => {
            const f = new FileReader();
            f.onload = () => ok(f.result);
            f.onerror = () => ko(Error('Image impossible'));
            f.readAsDataURL(b);
          }),
          i = await createImageBitmap(b);
        return { data, w, h: (w * i.height) / i.width };
      }
    },
    habille(couleurs, sombre) {
      const r = document.documentElement;
      for (const [k, v] of Object.entries(couleurs)) r.style.setProperty('--m-' + k, v);
      r.dataset.theme = sombre ? 'dark' : 'light';
    },
    // Contenu proposé dans la bibliothèque commune de Mimosa
    catalogue: () => [
      ...Object.values(T)
        .filter(t => !t.hid)
        .map(t => ({ t: t.k, nom: t.n, mots: [t.syn, MOTS[t.mim || t.k], t.cat].filter(Boolean).join(' '), domaine: domObj(t.cat) })),
      ...Object.keys(MD).map(m => ({ m, nom: m, mots: mgrp(m), domaine: domMod(mgrp(m)) })),
      ...BANQ.map((q, i) => ({ b: i, nom: q.n, mots: (q.syn || '') + ' ' + q.c, domaine: domMod(q.c) })),
    ],
    prend(o) {
      const c = o.t || o.m || o.b;
      choose({ dataset: { t: o.t, m: o.m, b: o.b == null ? undefined : String(o.b) } });
      cv.focus({ preventScroll: true });
      return c;
    },
    vignette(o) {
      if (o.t) return thumb(o.t);
      const garde = doc,
        v = VARS;
      try {
        doc = o.m ? MD[o.m]() : modele(BANK[o.b]);
        applyVars();
        return '<svg aria-hidden="true">' + doc.map(q => svgOf(q)).join('') + '</svg>';
      } finally {
        doc = garde;
        VARS = v;
      }
    },
    outil: () => mode || '',
    prendOutil(r) {
      document.querySelector('#rapide [data-r="' + r + '"]').click();
      cv.focus({ preventScroll: true });
    },
    choisit: () => sel.size,
    images() {
      vaOnglet('img');
    },
    affiche({ objets, reglages, propre, ecran }) {
      const d = document.body.dataset;
      d.ecran = !!ecran;
      d.objets = objets;
      d.reglages = reglages;
      d.propre = propre;
      if (propre) {
        sel.clear();
        setMode(null);
        props();
        render();
      }
      fitThumbs();
    },
  };
  // La dernière feuille est relue : Mimosa peut ouvrir la sienne.
  PRET.then(() => parent.postMessage({ type: 'atelier:pret' }, '*'));
  // Ces raccourcis agissent sur tout le projet
  addEventListener(
    'keydown',
    e => {
      // F6 passe à la zone suivante de Mimosa
      if (e.key == 'F6' && hote && !document.querySelector('dialog[open]')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return hote.zone(e.shiftKey);
      }
      if (!(e.ctrlKey || e.metaKey) || e.altKey || document.querySelector('dialog[open]')) return;
      const f = { s: 'enregistrer', o: 'importer', k: 'commandes' }[e.key.toLowerCase()];
      if (!f || !hote) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      hote[f]();
    },
    true,
  );
}
