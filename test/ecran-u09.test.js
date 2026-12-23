import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeEntries,findCards,libraryTypes} from '../dist/bibliotheque.js';
import {placeEntries} from '../dist/ecran.js';

const row=(name,kind,more={})=>({name,kind,type:'Modèles',subject:'optics',run() {},...more});

test('un modèle présent deux fois donne une seule fiche avec ses deux versions',()=>{
  const cards=mergeEntries([row('Lunette afocale','Montage'),row('lunette  afocale','Schéma de cours',{also:'course'}),row('Prisme','Montage')]);
  assert.equal(cards.length,2);
  assert.deepEqual(cards[0].variants.map(v=>v.kind),['Montage','Schéma de cours']);
  for(const subject of ['optics','course']) assert.equal(findCards(cards,{query:'',type:'Modèles',subject}).some(c=>c.name==='Lunette afocale'),true);
});

test('deux objets distincts de même nom et de même origine restent deux fiches',()=>{
  const cards=mergeEntries([row('Circuit','Montage'),row('Circuit','Montage')]);
  assert.equal(cards.reduce((n,c)=>n+c.variants.length,0),2);
  assert.equal(cards.length,2);
});

test('la recherche ignore les accents et respecte le type',()=>{
  const cards=mergeEntries([row('Éthanol','Molécule',{type:'Molécules',subject:'chemistry'}),row('Étude','Montage')]);
  assert.deepEqual(findCards(cards,{query:'ethanol',type:'Tout',subject:''}).map(c=>c.name),['Éthanol']);
  assert.equal(findCards(cards,{query:'ethanol',type:'Modèles',subject:''}).length,0);
  assert.equal(new Set(libraryTypes).size,libraryTypes.length);
});

test('une commande rangée ailleurs quitte le menu, les autres restent',()=>{
  const run=()=>{};
  const kept=placeEntries('Édition',[['Annuler',run],['Copier',run],['Sélection',[['Sélection au lasso',run],['Tout inverser',run]]],['Vide',[['Rétablir',run]]]]);
  assert.deepEqual(kept.map(([name])=>name),['Copier','Sélection']);
  assert.deepEqual(kept[1][1].map(([name])=>name),['Tout inverser']);
});

test('une réaction ne se mélange pas à la molécule du même nom',()=>{
  const cards=mergeEntries([row('Acide benzoïque','Molécule',{type:'Molécules'}),row('Acide benzoïque','Réaction',{type:'Réactions'})]);
  assert.deepEqual(cards.map(c=>c.type),['Molécules','Réactions']);
});
