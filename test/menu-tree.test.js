import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {accessRows} from '../dist/acces.js';
import {withoutRepeats} from '../dist/commandes.js';
import {arrowStyles} from '../dist/model.js';
import {transformationNames,transformations} from '../dist/transformations.js';
import {schemasObjects} from '../dist/schemascatalog.js';

const page=fs.readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
test('chaque accès direct vise un bouton, un champ ou un outil qui existe',()=>{
  for(const {name,kind,value,path,places} of accessRows) {
    assert.ok(places.length&&path.includes(' › '),name);
    if(['click','field','rescue'].includes(kind)) assert.ok(page.includes('id="'+value+'"'),name+' · '+value);
    if(kind==='arrow') assert.ok(arrowStyles.includes(value),name);
  }
  const keys=accessRows.flatMap(row=>row.places.map(place=>[place,row.path,row.name].join('|')));
  assert.equal(new Set(keys).size,keys.length);
});
test('une commande commune à plusieurs ateliers sort une seule fois',()=>{
  const row=(name,path,atelier)=>({name,path,atelier});
  const kept=withoutRepeats([row('Groupes','Modifier › Montage','Optique'),row('Groupes','Modifier › Montage','Fluides'),
    row('Texte','Symboles','Optique'),row('Texte','Symboles','Fluides')]);
  assert.deepEqual(kept.map(r=>r.atelier),['Optique','Optique','Fluides']);
});
test('les transformations et les objets de cours ont chacun un nom',()=>{
  assert.equal(new Set(transformationNames.map(r=>r.family+r.name)).size,transformationNames.length);
  assert.ok(transformationNames.length<transformations.length);
  assert.ok(schemasObjects.length>500&&schemasObjects.every(([name,domain])=>name&&domain));
});
