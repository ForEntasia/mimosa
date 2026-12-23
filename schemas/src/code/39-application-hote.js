/* ---------- Liaison avec l'application hôte ---------- */
let host = null;
const SITES = (document.querySelector('meta[name="sites-autorises"]')?.content || '*').split(/\s+/).filter(Boolean);
function post(m) {
  if (host) parent.postMessage(m, host);
}
addEventListener('message', async e => {
  if (parent === window || e.source !== parent) return;
  const m = e.data;
  if (!m || typeof m.type != 'string' || !m.type.startsWith('schema:')) return;
  if (!SITES.includes('*') && !SITES.includes(e.origin)) return;
  host = e.origin && e.origin != 'null' ? e.origin : '*';
  $('#ins').hidden = false;
  try {
    if (m.type == 'schema:load') load(m.data);
    if (m.type == 'schema:export') {
      let d;
      if (m.format == 'json') d = getJSON();
      else if (m.format == 'png') {
        const b = await getPNG({ fond: true });
        d = await new Promise(r => {
          const f = new FileReader();
          f.onload = () => r(f.result);
          f.readAsDataURL(b);
        });
      } else if (m.format == 'tikz') d = getTikz().tex;
      else if (m.format == 'circuitikz') d = getCircuitikz().tex;
      else if (m.format == 'pdf') d = await b64(await getPDF({ fond: true }));
      else d = getSVG();
      post({ type: 'schema:exported', format: m.format || 'svg', data: d });
    }
  } catch (x) {
    post({ type: 'schema:error', message: String(x.message || x) });
  }
});
$('#ins').onclick = () => {
  post({ type: 'schema:insert', svg: getSVG(), json: getJSON() });
  say('Schéma envoyé.');
};
window.SchemaPhysique = {
  load,
  getSVG,
  getPNG,
  getJSON,
  getPDF,
  getTikz: () => getTikz().tex,
  getCircuitikz: () => getCircuitikz().tex,
};
{
  const a = ALIS;
  ALIS = o => (OPA.includes(T[o.t].mim) ? [0, 1, 2] : a(o));
}
['m_ac', 'm_cellpack', 'm_generator', 'm_voltageControlled'].forEach(k => SOURCES.add(k));
