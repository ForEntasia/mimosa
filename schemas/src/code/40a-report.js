/* ---------- Résultats reportés sur la feuille ---------- */
// 0.00123, 'A' → « 1,23 mA »
function siT(v, u) {
  if (Math.abs(v) < 1e-13) return '0 ' + u;
  const e = Math.max(-4, Math.min(3, Math.floor(Math.log10(Math.abs(v) * 1.0000001) / 3)));
  return (
    String(+(v / 1000 ** e).toPrecision(3))
      .replace('.', ',')
      .replace('-', '−') +
    ' ' +
    ['p', 'n', 'µ', 'm', '', 'k', 'M', 'G'][e + 4] +
    u
  );
}
const NBU = /(?: = )?[−-]?[\d,.]+ [pnµmkMG]?[VA]$/;
function effaceMesures() {
  let n = 0;
  for (const o of doc)
    if (T[o.t].dip)
      for (const k of ['u', 'i'])
        if (NBU.test(o[k])) {
          o[k] = o[k].replace(NBU, '');
          n++;
        }
  return n;
}
function mesures(d, l, hz) {
  const r = MIM.solveMeasured(d, { potentials: true, hz }),
    { byPin } = MIM.numberCircuit(d),
    M = new Map(r.values.map(v => [v.id, v])),
    pot = (id, p) => {
      const q = byPin.get(id + ':' + p)?.number;
      return q == null ? null : [r.potentials.get(q), hz ? r.quadrature.get(q) : 0];
    };
  let n = 0;
  for (const o of l) {
    if (!T[o.t].dip) continue;
    const id = 'o' + o.id,
      v = M.get(id),
      v2 = M.get(id + 'x');
    if (!v) continue;
    const a = pot(id, 0),
      b = v2 && EQUIV[o.t] && !para2(o) ? pot(id + 'x', 1) : pot(id, 1);
    if (!a || !b || a[0] == null || b[0] == null) continue;
    const U = hz ? Math.hypot(a[0] - b[0], a[1] - b[1]) : (a[0] - b[0]) * (o.conv == 'récepteur' ? 1 : -1),
      I = hz && v2 && para2(o) ? null : v.i + (!hz && v2 && para2(o) ? v2.i : 0);
    if (o.t != 'Am' && !(o.t == 'K' && o.ferme)) o.u = [o.u.replace(NBU, ''), siT(U, 'V')].filter(Boolean).join(' = ');
    if (I != null && o.t != 'V' && !(o.t == 'K' && !o.ferme))
      o.i = [o.i.replace(NBU, ''), siT(I, 'A')].filter(Boolean).join(' = ');
    n++;
  }
  return n;
}
for (const k of ['m_ecVTH', 'm_ecINO', 'm_cellpack', 'm_ac', 'm_ecIAC', 'm_generator'])
  if (T[k]) T[k].neuf = { ...T[k].neuf, conv: 'générateur' };
const para2 = o => ['m_ecINO', 'm_ecCLP'].includes(o.t);
OUT.push([
  'Tensions et courants sur le schéma',
  'Écrit les valeurs calculées à côté de chaque dipôle.',
  1,
  d => {
    const ac = d.nodes.some(n => ['capacitor', 'polarcap', 'inductor'].includes(n.key)),
      l = sel.size > 1 ? SEL() : vis();
    if (l.some(o => o.t == 'mont'))
      throw Error('ce montage est d’un seul bloc. Sélectionnez-le et choisissez « Séparer les pièces » d’abord.');
    modal(
      'Tensions et courants sur le schéma',
      `<label>Régime<select name="r"><option value="0">Continu établi</option><option value="1"${ac && l.some(o => o.t == 'm_ac') ? ' selected' : ''}>Sinusoïdal établi (valeurs efficaces)</option></select></label><label>Fréquence (Hz), en sinusoïdal<input type="text" name="f" value="50" inputmode="decimal"></label><p>Chaque composant doit avoir sa valeur dans ses réglages. En continu, un signe − veut dire que la flèche est à l’envers de la tension ou du courant réels.</p><div class="row"><button type="button" id="effm">Effacer les valeurs écrites</button></div>`,
      q => {
        const hz = q.get('r') == '1' ? +String(q.get('f')).replace(',', '.') : 0;
        if (q.get('r') == '1' && !(hz > 0)) throw Error('Fréquence positive requise.');
        const av = dump(),
          n = mesures(d, l, hz);
        if (dump() == av) return say('Les valeurs étaient déjà à jour.');
        props();
        commit();
        ask(`Valeurs écrites sur ${n} composant${n > 1 ? 's' : ''}.`, 'Annuler', () => go(hi - 1));
      },
      'Écrire les valeurs',
    );
    $('#effm').onclick = () => {
      const n = effaceMesures();
      mdlg.close();
      props();
      commit();
      say(n ? 'Valeurs effacées.' : 'Aucune valeur calculée à effacer.');
    };
  },
]);
/* Une courbe affichée par un outil peut être posée sur la feuille, en image vectorielle. */
function courbeSvg(s, t) {
  const b = s.viewBox.baseVal,
    k = s.cloneNode(true),
    A = [s, ...s.querySelectorAll('*')],
    B = [k, ...k.querySelectorAll('*')];
  A.forEach((e, i) => {
    const c = getComputedStyle(e);
    for (const p of [
      'fill',
      'stroke',
      'stroke-width',
      'stroke-dasharray',
      'font-size',
      'font-weight',
      'text-anchor',
      'opacity',
      'display',
      'visibility',
    ]) {
      B[i].setAttribute(p, c.getPropertyValue(p));
    }
    if (e.tagName == 'text') B[i].setAttribute('font-family', 'sans-serif');
    B[i].removeAttribute('class');
    B[i].removeAttribute('style');
  });
  k.querySelectorAll('foreignObject,script').forEach(e => e.remove());
  A.forEach((e, i) => e.classList?.contains('probe') && B[i].remove());
  k.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  k.setAttribute('width', b.width);
  k.setAttribute('height', b.height + 22);
  k.setAttribute('viewBox', `${b.x} ${b.y - 22} ${b.width} ${b.height + 22}`);
  k.insertAdjacentHTML(
    'afterbegin',
    `<text x="${b.x + b.width / 2}" y="${b.y - 7}" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#1b2a3a">${esc(t)}</text>`,
  );
  return new XMLSerializer().serializeToString(k);
}
function boutonsCourbes() {
  for (const s of mdlg.querySelectorAll('#dialogBody svg[viewBox]')) {
    const b = s.viewBox.baseVal;
    if (b.width < 250 || b.height < 80 || s.nextElementSibling?.classList.contains('pose') || s.parentNode.closest('svg'))
      continue;
    const q = mEl('button', 'Placer sur la feuille');
    q.type = 'button';
    q.className = 'pose';
    q.onclick = async () => {
      const t = (s.getAttribute('aria-label') || s.previousElementSibling?.textContent || mId('dialogTitle').textContent).slice(
          0,
          120,
        ),
        bas = doc.length ? bb(vis()) : null;
      try {
        const o = await addImage(new Blob([courbeSvg(s, t)], { type: 'image/svg+xml' }), {
          titre: t,
          lic: 'Calculé dans l’éditeur',
        });
        const e = Math.min(1, 420 / b.width);
        o.w2 = N(b.width * e);
        o.h = N((b.height + 22) * e);
        if (bas) {
          o.x = snap((bas[0] + bas[2]) / 2);
          o.y = snap(bas[3] + o.h / 2 + 40);
        }
        hist.splice(hi, 1);
        hi--;
        props();
        commit();
        mdlg.close();
        fit();
        say('Courbe posée sous le schéma.');
      } catch (x) {
        say(x.message);
      }
    };
    s.after(q);
  }
}
let tCourbes = 0;
new MutationObserver(() => {
  cancelAnimationFrame(tCourbes);
  tCourbes = requestAnimationFrame(boutonsCourbes);
}).observe(mId('dialogBody'), { childList: true, subtree: true });
