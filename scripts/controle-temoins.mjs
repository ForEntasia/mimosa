import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHarness as harness} from '../test/harness.js';

const html=fs.readFileSync(process.argv[2]||`mimosa-v${JSON.parse(fs.readFileSync('package.json','utf8')).version}.html`,'utf8');
const files=fs.readdirSync('test/samples').filter(n=>/\.orb(ital|proj)$/.test(n));
assert.equal(files.length,10);
async function reopen(name,raw) {
  const ui=harness(html);
  await ui.ids.get('fileInput').onchange({target:{files:[{name,size:Buffer.byteLength(raw),text:async()=>raw}]}});
  ui.paint();
  ui.ids.get('save').click();
  const saved=JSON.parse(await ui.download().text());
  // M54 : un document seul s’enregistre en projet d’une page. Comparer la page.
  assert.equal(saved.format,'orbital-project');
  return JSON.parse(raw).pages?saved:(assert.equal(saved.pages.length,1),saved.pages[0].document);
}
for(const name of files){
  const raw=fs.readFileSync('test/samples/'+name,'utf8');
  // Référence indépendante du validateur de l'application afin de détecter toute perte au premier import.
  const expected=JSON.parse(raw);
  for(const doc of expected.pages?.map(p=>p.document)??[expected]){
    doc.atoms=doc.atoms.map(atom=>({aromatic:false,h:null,isotope:null,xyz:null,pairAngles:null,lonePairs:null,radical:0,map:null,...atom}));
  }
  const saved=await reopen(name,raw);
  assert.deepEqual(saved,expected,name);
  assert.deepEqual(await reopen(name,JSON.stringify(saved)),saved,name);
  console.log('OK',name);
}
