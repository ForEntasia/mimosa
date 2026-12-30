const FORMAT = 3,
  APPLI = '@@VERSION@@';
const getJSON = () => {
  const j = {
      format: 'schemas-physique',
      version: FORMAT,
      application: APPLI,
      ...(monNom() ? { titre: monNom() } : {}),
      objets: strip(),
    },
    l = [...new Set(doc.filter(o => o.t == 'image' && IMG.has(o.im)).map(o => o.im))];
  if (l.length) j.images = Object.fromEntries(l.map(i => [i, IMG.get(i).data]));
  return j;
};
const emballe = s => `{"version":${FORMAT},"objets":${s}}`,
  deballe = t => {
    const j = JSON.parse(t);
    return Array.isArray(j) ? { version: 1, objets: j } : j;
  };
function convertir(j) {
  const v = Array.isArray(j) ? 1 : +j.version || 1,
    brut = Array.isArray(j) ? j : j.objets,
    l = sane(v < 3 && Array.isArray(brut) ? brut.map(phototransistor) : brut);
  if (v < 3)
    anciennesBornes(
      l,
      brut.filter(o => o?.t == 'm_ecPTR'),
    );
  return l;
}
const phototransistor = o => {
  if (o?.t != 'm_ecPTR' || o.x2 == null) return o;
  const dx = o.x2 - o.x,
    dy = o.y2 - o.y;
  return { ...o, x: o.x + dx / 2, y: o.y + dy / 2, r: ((Math.atan2(dy, dx) * 180) / Math.PI + 270) % 360 };
};
function anciennesBornes(l, brut) {
  const bouts = l
    .filter(o => o.t == 'fil' || T[o.t].dip)
    .flatMap(o => [
      { o, x: 'x', y: 'y' },
      { o, x: 'x2', y: 'y2' },
    ]);
  for (const o of l) {
    const k = T[o.t].mim;
    if (!VRAI[k]?.p) continue;
    const n = {
        id: 'a',
        key: k,
        x: 0,
        y: 0,
        turn: 0,
        label: '',
        ...(o.fx ? { flipX: true } : {}),
        ...(o.fy ? { flipY: true } : {}),
      },
      deux = k == 'ecPTR' && brut.shift(),
      avant = deux
        ? [
            [deux.x, deux.y],
            [deux.x2, deux.y2],
          ]
        : mports(k).map((_, i) => {
            const p = MIM.mountPort(n, i);
            return g2(o, p.x * mz(o), p.y * mz(o));
          }),
      apres = anch(o),
      touche = (p, l) => l.findIndex(q => near(q, p)),
      pris = bouts
        .map(b => ({ b, i: touche([b.o[b.x], b.o[b.y]], avant), j: touche([b.o[b.x], b.o[b.y]], apres) }))
        .filter(q => q.b.o != o);
    if (pris.filter(q => q.i >= 0).length <= pris.filter(q => q.j >= 0).length) continue;
    for (const { b, i } of pris) if (i >= 0) [b.o[b.x], b.o[b.y]] = apres[i].map(N);
  }
}
function lisible1(j) {
  const q = deMimosa(structuredClone(j));
  sane(q.objets || q);
}
function load(j) {
  if (typeof j == 'string') j = JSON.parse(j);
  j = deMimosa(j);
  if (j.images && typeof j.images == 'object')
    for (const [k, v] of Object.entries(j.images)) if (!IMG.has(k) && /^\w{1,40}$/.test(k) && okImg(v)) keepImg(v, k);
  const recent = +j.version > FORMAT;
  doc = convertir(j);
  sel.clear();
  setMode(null);
  props();
  commit();
  fit();
  if (recent) say('Ce schéma vient d’une version plus récente : certains réglages peuvent manquer.', 6000);
}
