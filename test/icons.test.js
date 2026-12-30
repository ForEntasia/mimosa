import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {icon,iconLabel,iconNotice} from '../dist/icons.js';

const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const register=JSON.parse(read('data/interface/icones.json')),known=new Set(register.icones.map(row=>row.cle));

test('chaque icône vient d’un fichier dont la source, la licence et l’empreinte sont connues',()=>{
  assert.ok(register.version&&register.amont&&register.licence&&register.auteurs);
  for(const {cle,fichier,sha256} of register.icones) {
    const source=read('data/interface/'+fichier);
    assert.equal(createHash('sha256').update(source).digest('hex'),sha256,cle);
    assert.ok(icon(cle).includes('<svg class="ico"'),cle);
    assert.doesNotMatch(icon(cle),/href|url\(|https?:/,cle);
  }
  assert.match(iconNotice,/ISC License/);assert.match(iconNotice,/Cole Bemis/);
});
test('un bouton sans dessin fidèle porte un nom, jamais un signe décoratif',()=>{
  for(const {cle,libelle} of register.sansDessin) {
    assert.equal(icon(cle),'',cle);assert.equal(iconLabel(cle),libelle);assert.match(libelle,/^\p{Lu}/u);
  }
  const html=read('dist/index.html');
  for(const [,key] of html.matchAll(/data-icon="([^"]+)"/g)) assert.ok(known.has(key)||iconLabel(key),key);
  for(const file of ['dist/app.js','dist/ecran.js','dist/barre.js','dist/mounteditor.js','dist/ateliers.js','dist/bibliotheque.js'])
    assert.doesNotMatch(read(file),/'[★☆▾▤▥▦⌬⬡⬠✎☰][^']*'/u,file);
});
