import fs from 'node:fs';
import assert from 'node:assert/strict';
import {harness} from './harness.mjs';

const html=fs.readFileSync(process.argv[2]||'mimosa-v78.19.10.html','utf8');
const files=fs.readdirSync('test/u01').filter(n=>/\.orb(ital|proj)$/.test(n));
assert.equal(files.length,10);
async function reopen(name,raw) {
  const ui=harness(html);
  await ui.ids.get('fileInput').onchange({target:{files:[{name,size:Buffer.byteLength(raw),text:async()=>raw}]}});
  ui.paint();
  ui.ids.get('save').click();
  return JSON.parse(await ui.download().text());
}
for(const name of files){
  const raw=fs.readFileSync('test/u01/'+name,'utf8');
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
