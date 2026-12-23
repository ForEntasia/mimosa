/* ---------- Images ---------- */
const DB = new Promise((ok, ko) => {
  try {
    const q = indexedDB.open('schema-physique-fusionne', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('img');
    q.onsuccess = () => ok(q.result);
    q.onerror = q.onblocked = () => ko(q.error);
  } catch (e) {
    ko(e);
  }
});
DB.catch(() => {});
const idb = (m, f) =>
  DB.then(
    d =>
      new Promise((ok, ko) => {
        const t = d.transaction('img', m),
          q = f(t.objectStore('img'));
        t.oncomplete = () => ok(q.result);
        t.onerror = t.onabort = () => ko(t.error);
      }),
  );
function toBlob(d) {
  const b = atob(d.slice(d.indexOf(',') + 1)),
    a = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return new Blob([a], { type: d.slice(5, d.indexOf(';')) });
}
function keepImg(data, id = 'i' + crypto.getRandomValues(new Uint32Array(2)).join('')) {
  IMG.set(id, { data, url: URL.createObjectURL(toBlob(data)) });
  idb('readwrite', s => s.put(data, id)).catch(() =>
    say('Image gardée pour cette session seulement : enregistrez le schéma pour la conserver.'),
  );
  return id;
}
const b64 = b =>
    new Promise((ok, ko) => {
      const f = new FileReader();
      f.onload = () => ok(f.result);
      f.onerror = () => ko(f.error);
      f.readAsDataURL(b);
    }),
  imEl = u =>
    new Promise((ok, ko) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => ko(Error('Image illisible'));
      i.src = u;
    });
async function addImage(blob, meta, at) {
  // une image SVG affichée comme image n'exécute ni script ni lien externe
  const svg = /svg/.test(blob.type);
  if (blob.size > (svg ? 2e6 : 25e6)) throw Error('Image trop lourde.');
  let data = await b64(svg ? new Blob([await blob.text()], { type: 'image/svg+xml' }) : blob),
    i = await imEl(data),
    w = i.naturalWidth || 300,
    h = i.naturalHeight || 200;
  if (!svg && (blob.size > 6e5 || Math.max(w, h) > 1600)) {
    const q = Math.min(1, 1600 / Math.max(w, h)),
      c = document.createElement('canvas');
    c.width = Math.round(w * q);
    c.height = Math.round(h * q);
    c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    const p = c.toDataURL(/png|gif|webp/.test(blob.type) ? 'image/png' : 'image/jpeg', 0.88);
    data = p.length < 2.7e6 ? p : c.toDataURL('image/jpeg', 0.8);
  }
  if (!okImg(data)) throw Error('Format d’image non pris en charge.');
  const q = 180 / Math.max(w, h),
    p = at || [(cv.clientWidth / 2 - V.x) / V.k, (cv.clientHeight / 2 - V.y) / V.k],
    o = mk('image', { x: snap(p[0]), y: snap(p[1]), w2: N(w * q), h: N(h * q), im: keepImg(data), ...meta });
  doc.push(o);
  sel = new Set([o.id]);
  setMode(null);
  props();
  commit();
  return o;
}
async function files(l, at) {
  for (const f of l)
    if (/^image\/(png|jpeg|gif|webp|svg\+xml)$/.test(f.type))
      try {
        await addImage(f, { titre: f.name.replace(/\.\w+$/, '').slice(0, 120), lic: 'Fichier personnel' }, at);
      } catch (e) {
        say(e.message || 'Image illisible.');
      }
}
$('#imp').onclick = () => $('#ifile').click();
$('#ifile').onchange = async e => {
  const l = [...e.target.files];
  e.target.value = '';
  $('#lib').classList.remove('open');
  files(l);
};
const stg = $('#stage');
stg.addEventListener('dragover', e => e.preventDefault());
stg.addEventListener('drop', e => {
  e.preventDefault();
  files([...e.dataTransfer.files], pos(e));
});
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => e.preventDefault());
addEventListener('paste', e => {
  const l = [...(e.clipboardData?.files || [])];
  if (l.length && !/INPUT|TEXTAREA/.test(e.target.tagName)) {
    e.preventDefault();
    files(l);
  }
});
const LX = Object.fromEntries(
  'poulie:pulley,ressort:spring mechanical,plan:plane,incline:inclined,pendule:pendulum,balance:weighing scale,dynamometre:spring scale,voiture:car,camion:truck,avion:airplane,velo:bicycle,fusee:rocket,balle:ball,ballon:ball,satellite:satellite,terre:earth,lune:moon,soleil:sun,levier:lever,roue:wheel,engrenage:gear,moteur:motor,lentille:lens optics,miroir:mirror,prisme:prism optics,oeil:human eye,lunette:refracting telescope,telescope:telescope,microscope:microscope,loupe:magnifying glass,appareil:camera,laser:laser,fibre:optical fiber,oscilloscope:oscilloscope,multimetre:multimeter,generateur:generator,pile:battery cell,batterie:battery,ampoule:light bulb,lampe:lamp,resistance:resistor,condensateur:capacitor,bobine:inductor,transformateur:transformer,interrupteur:electrical switch,diode:diode,transistor:transistor,aimant:magnet,boussole:compass,piston:piston,cylindre:cylinder,thermometre:thermometer,manometre:pressure gauge,refrigerateur:refrigerator,chaudiere:boiler,turbine:turbine,compresseur:compressor,centrale:power plant,vague:wave,onde:wave physics,corde:rope,diapason:tuning fork,haut-parleur:loudspeaker,microphone:microphone,antenne:antenna,barrage:dam,bateau:boat,parachute:parachute,grue:crane,personne:person silhouette,homme:man silhouette,main:hand,ascenseur:elevator,bille:marble ball,masse:mass,interferometre:interferometer,reseau:diffraction grating,atome:atom,calorimetre:calorimeter,seringue:syringe,bouteille:bottle,becher:beaker'
    .split(',')
    .map(x => x.split(':')),
);
const trad = q =>
  norm(q)
    .split(/\s+/)
    .filter(w => w && !/^(de|du|des|la|le|les|un|une|a|en|et|d|l)$/.test(w))
    .map(w => LX[w] || LX[w.replace(/[sx]$/, '')] || w)
    .join(' ');
const okLic = l => /^(cc0|public domain|pd\b|no restrictions|cc[ -]by([ -]sa)?([ -]\d|$))/i.test(l) && !/\b(nc|nd)\b/i.test(l);
let wt,
  wc,
  PIC = [];
const txt = h =>
  (new DOMParser().parseFromString(String(h || ''), 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim();
async function api(p, signal) {
  const u = new URL('https://commons.wikimedia.org/w/api.php');
  u.search = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    origin: '*',
    prop: 'imageinfo',
    iiprop: 'url|extmetadata|mime|size',
    iiextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist',
    ...p,
  });
  const r = await fetch(u, { signal, referrerPolicy: 'no-referrer' });
  if (!r.ok) throw Error('http');
  return (await r.json()).query?.pages || [];
}
async function webSearch(q) {
  wc?.abort();
  const c = (wc = new AbortController()),
    n = $('#picn');
  $('#pics').innerHTML = '';
  if (norm(q).length < 3) {
    n.textContent = 'Tapez un mot dans la recherche ci-dessus (3 lettres au moins). Il est envoyé à Wikimedia Commons.';
    return;
  }
  n.textContent = 'Recherche sur Wikimedia Commons…';
  const to = setTimeout(() => c.abort('t'), 12000);
  try {
    const t = trad(q),
      g = f =>
        api(
          { generator: 'search', gsrnamespace: '6', gsrlimit: '16', gsrsearch: t + ' filetype:' + f, iiurlwidth: '330' },
          c.signal,
        ).then(l => l.sort((a, b) => a.index - b.index)),
      l = (await Promise.all([g('drawing'), g('bitmap')])).flat();
    if (wc != c) return;
    PIC = l
      .map(p => {
        const i = p.imageinfo?.[0],
          m = i?.extmetadata || {};
        return (
          i && {
            titre: p.title.replace(/^File:/, '').replace(/\.\w+$/, ''),
            file: p.title,
            auteur: txt(m.Artist?.value).slice(0, 160) || 'auteur non précisé',
            lic: txt(m.LicenseShortName?.value),
            licurl: /^https?:/.test(m.LicenseUrl?.value || '') ? m.LicenseUrl.value.replace(/^http:/, 'https:') : '',
            page: i.descriptionurl,
            url: i.url,
            thumb: i.thumburl,
            mime: i.mime,
            size: i.size,
          }
        );
      })
      .filter(p => p && p.thumb && okLic(p.lic) && /^image\/(svg\+xml|png|jpeg|gif|webp)$/.test(p.mime));
    $('#pics').innerHTML = PIC.map(
      (p, i) =>
        `<button class="pic" data-pic="${i}" title="${esc(p.titre)}"><img loading="lazy" referrerpolicy="no-referrer" alt="" src="${esc(p.thumb)}">${esc(p.titre.slice(0, 46))}<i>${esc(p.lic)}${p.mime.includes('svg') ? ', vectoriel' : ''}</i><i>${esc(p.auteur.slice(0, 40))}</i></button>`,
    ).join('');
    n.textContent = PIC.length
      ? `Recherche « ${t} » sur Wikimedia Commons. Les images sans licence libre lisible sont écartées.`
      : `Aucune image libre trouvée pour « ${t} ». Essayez un autre mot, en anglais par exemple.`;
  } catch (e) {
    if (wc == c)
      n.textContent = 'Wikimedia Commons ne répond pas. Le reste de l’application fonctionne ; vous pouvez importer une image.';
  } finally {
    clearTimeout(to);
  }
}
$('#pics').onclick = async e => {
  const b = e.target.closest('[data-pic]');
  if (!b) return;
  const p = PIC[b.dataset.pic];
  b.disabled = true;
  say('Chargement de l’image…');
  try {
    const svg = p.mime.includes('svg');
    let u = p.url;
    if (svg ? p.size > 2e6 : p.size > 4e5) {
      const [q] = await api({ titles: p.file, iiurlwidth: '1280' });
      u = q.imageinfo[0].thumburl || u;
    }
    const f = v => fetch(v, { referrerPolicy: 'no-referrer' }).then(r => (r.ok ? r : Promise.reject(r.status))),
      r = await f(u).catch(e => (u != p.url && p.size < 2e7 ? f(p.url) : Promise.reject(e)));
    const { titre, auteur, lic, licurl, page } = p;
    await addImage(await r.blob(), { titre, auteur, lic, licurl, page });
    $('#lib').classList.remove('open');
    say('Image posée. Son crédit sera ajouté à l’export.');
  } catch (_) {
    say('Cette image n’a pas pu être chargée. Essayez-en une autre.');
  }
  b.disabled = false;
};
const credit = o =>
  [o.titre && `« ${o.titre} »`, o.auteur, o.lic, o.src || (o.page && 'Wikimedia Commons')].filter(Boolean).join(', ');
const credits = () => [
  ...credSymb(),
  ...new Map(
    vis()
      .filter(o => o.t == 'image' && !['Fichier personnel', 'Calculé dans l’éditeur'].includes(o.lic))
      .map(o => [o.im, o]),
  ).values(),
];
