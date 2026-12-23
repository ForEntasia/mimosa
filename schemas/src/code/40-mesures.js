/* ---------- Mesurer et calculer ---------- */
const mdlg = $('#mdlg'),
  mId = i => (i == 'dialog' ? mdlg : document.getElementById(i)),
  mEl = (t, n) => {
    const e = document.createElement(t);
    e.textContent = n;
    return e;
  };
function modal(titre, corps, action, ok = 'Valider') {
  mdlg.className = '';
  mId('dialogTitle').textContent = titre;
  mId('dialogBody').innerHTML = corps;
  const c = mId('confirm');
  c.textContent = ok;
  c.hidden = !action;
  mId('dialogForm').onsubmit = e => {
    if (e.submitter?.value != 'ok') return;
    e.preventDefault();
    const B = mId('dialogBody');
    try {
      B.querySelector('.form-error')?.remove();
      if (action(new FormData(e.currentTarget)) !== false) mdlg.close();
    } catch (x) {
      const p = mEl('p', x.message);
      p.className = 'form-error';
      p.setAttribute('role', 'alert');
      B.append(p);
    }
  };
  if (!mdlg.open) mdlg.showModal();
}
// Interrupteurs commandés : demander leur état plutôt que de le supposer
function etatsK(l, suite) {
  const k = l.filter(o => o.t == 'Kt' && o.etat != 'ouvert' && o.etat != 'fermé');
  if (!k.length) return false;
  modal(
    'État des interrupteurs commandés',
    `<p>Le calcul vaut pour un seul état du circuit. Choisissez-le, puis recommencez pour l’autre.</p>${k.map((o, i) => `<label>${esc(enClair(o.lab) || 'Interrupteur ' + (i + 1))}<select name="k${i}"><option>fermé</option><option>ouvert</option></select></label>`).join('')}`,
    q => {
      k.forEach((o, i) => (o.etat = q.get('k' + i)));
      props();
      commit();
      setTimeout(suite);
    },
    'Continuer',
  );
  return true;
}
const EX = {
  resistor: 'résistance',
  capacitor: 'condensateur',
  inductor: 'bobine',
  dc: 'source',
  ac: 'source',
  current: 'source',
};
function exemples(d, bode) {
  const n = [
      ...new Set(d.nodes.filter(n => EX[n.key] && !n.value && !(bode && EX[n.key] == 'source')).map(n => n.label || EX[n.key])),
    ],
    B = mId('dialogBody');
  if (!n.length) return;
  const p = mEl(
    'p',
    `Aucune valeur saisie pour ${n.join(', ')} : l’outil prend des valeurs d’exemple. Remplacez-les ici, ou dans les réglages du composant.`,
  );
  p.className = 'exemple';
  B.prepend(p);
  for (const l of B.querySelectorAll('label')) {
    const m = /^(.+?) \((?:Ω|F|H)\)$/.exec(l.firstChild?.textContent?.trim() || '');
    if (m && n.includes(m[1])) {
      l.firstChild.textContent += ' · exemple';
      l.classList.add('exemple');
    }
  }
}
mdlg.addEventListener('input', e => e.target.closest('label.exemple')?.classList.remove('exemple'), true);
mdlg.addEventListener(
  'change',
  e => {
    if (e.target.matches('input:not([type=checkbox]):not([type=radio])')) {
      const v = lisible(e.target.value);
      if (v != e.target.value) e.target.value = v;
    }
  },
  true,
);
function outil(i, auto = false) {
  const [nom, , besoin, f] = OUT[i],
    l = sel.size > 1 ? SEL() : vis();
  let d;
  if (besoin && etatsK(l, () => outil(i))) return;
  const reste = l.filter(o => T[o.t].elec),
    muets = reste.filter(o => !calculable(o)),
    nl = reste.filter(o => calculable(o) == 2),
    ouvre = i => (l.some(o => o.t == 'mont') ? null : outil(i, true));
  try {
    d = circuit(l, OUT[i][0] != 'Composants réels');
    if (besoin && !d.nodes.length) return say('Dessinez d’abord un circuit, ou prenez-en un dans la banque de montages.', 4500);
    if (besoin && muets.length)
      return say(
        `Pas de calcul possible avec ${[...new Set(muets.map(nomDit))].slice(0, 3).join(', ')} : dessin seulement. Sélectionnez le reste du circuit pour le calculer.`,
        8000,
      );
    // Le bon outil s'ouvre de lui-même plutôt qu'un refus.
    if (
      !auto &&
      nl.length &&
      ([0, 1, 2, 4, 6].includes(i) || (i != 8 && i < 17 && nl.some(o => !['diode', 'schottky', 'led'].includes(cleCalc(o)))))
    ) {
      ouvre(8);
      if (mdlg.open) return raison(`Ce circuit contient ${nomDit(nl[0])} : ouvert dans « ${OUT[8][0]} » plutôt que « ${nom} ».`);
    }
    const s = sel.size == 1 ? 'o' + [...sel][0] : null;
    f(d, s, modal, mId, mEl, esc, t => dl(new Blob([t], { type: 'text/plain' }), 'correction.tex'));
    if (mdlg.open && [1, 2, 3, 4, 5, 8, 9].includes(i)) exemples(d, i == 1);
    if (!auto && i == 0 && /Contre-réaction/.test(mId('dialogBody').textContent)) throw Error('Contre-réaction');
  } catch (e) {
    if (mdlg.open) mdlg.close();
    if (!auto && besoin && /Contre-réaction/.test(e.message) && i != 9) {
      ouvre(9);
      if (mdlg.open)
        return raison(
          'L’ALI n’a pas de contre-réaction négative : il sature. Le calcul s’ouvre dans « Montage à plusieurs ALI ».',
        );
    }
    say(`${nom} : ${e.message}`, 7000);
  }
}
const raison = t => {
  const p = mEl('p', t);
  p.className = 'exemple';
  p.setAttribute('role', 'status');
  mId('dialogBody').prepend(p);
};
const OUT = [
  ...MIM.tools,
  [
    'Composants réels',
    'Résistance interne, courant de fuite, gain fini de l’ALI…',
    1,
    (d, s, m, b, el, t) =>
      MIM.reels(d, s, m, b, el, t, n => {
        for (const q of n.nodes) {
          const o = by(+q.id.slice(1));
          if (o) {
            o.val = q.value || '';
            o.rm = q.realModel ? JSON.stringify(q.realModel) : '';
          }
        }
        props();
        commit();
      }),
  ],
];
// Outils rangés par but ; le premier groupe ne demande pas de circuit
const GOUT = [
  ['Sans circuit', [10, 11, 12, 13, 14]],
  ['Calculer les tensions et les courants', [16, 0, 2, 5, 6, 7]],
  ['Tracer une courbe', [1, 3, 4]],
  ['Diodes, transistors, ALI, composants réels', [8, 9, 15]],
];
$('#outils').onclick = () => {
  const g = ([t, l]) =>
      `<h3>${t}</h3><div class="liste">${l.map(i => `<button data-o="${i}">${esc(OUT[i][0])}<span>${esc(OUT[i][1])}</span></button>`).join('')}</div>`,
    elec = vis().some(o => T[o.t].elec && !['borne', 'fil'].includes(o.t)),
    [libre, ...circ] = GOUT;
  dlg.innerHTML = `<h2>Mesurer et calculer</h2><p>${!elec ? 'La feuille ne contient pas de circuit : seuls les outils du premier groupe sont utilisables tout de suite.' : sel.size > 1 ? 'Le calcul porte sur les objets sélectionnés.' : 'Le calcul porte sur le circuit de la feuille. Les valeurs se saisissent dans les réglages de chaque composant : 10 kΩ, 100 nF, 5 V.'}</p>${(elec ? [...circ, libre] : GOUT).map(g).join('')}<div class="row"><button data-x>Fermer</button></div>`;
  dlg.showModal();
  dlg.querySelectorAll('[data-o]').forEach(
    b =>
      (b.onclick = () => {
        dlg.close();
        outil(+b.dataset.o);
      }),
  );
};
