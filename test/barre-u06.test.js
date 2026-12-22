import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {barGroups} from '../dist/barre.js';

const html=fs.readFileSync('dist/index.html','utf8');
const bar=html.slice(html.indexOf('id="mountToolsBar"'),html.indexOf('<svg id="mountStage"'));
const ids=[...bar.matchAll(/<(?:button|select) id="mount(\w+)"/g)].map(m=>m[1]);

test('M18 · chaque commande de la barre est visible ou rangée une seule fois',()=>{
  const grouped=barGroups.flatMap(([,groups])=>groups.flatMap(([,list])=>list.split(' ')));
  assert.equal(new Set(grouped).size,grouped.length);
  for(const id of grouped) assert.ok(ids.includes(id),id);
  const direct=ids.filter(id=>!grouped.includes(id));
  assert.deepEqual(direct,['Select','Connect','QuickLink','Force','LeaveGroup','Callout','CircuitCheck','Hose','Delete']);
  assert.deepEqual(barGroups.map(([name])=>name),['Sélection','Insérer','Modifier','Calculer','Exporter']);
});
test('M18 · le zoom et l’indication sont posés sur la feuille',()=>{
  const sheet=html.slice(html.indexOf('</svg>',html.indexOf('<svg id="mountStage"')),html.indexOf('id="mountToolsInfo"'));
  for(const id of ['mountMinus','mountZoom','mountPlus','mountFit','mountHint']) assert.ok(sheet.includes('id="'+id+'"'),id);
});
