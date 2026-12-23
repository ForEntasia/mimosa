/* ---------- Historique ---------- */
let hist = ['[]'],
  hi = 0;
const strip = () => doc.map(({ id, ...o }) => o),
  dump = () => JSON.stringify(strip());
