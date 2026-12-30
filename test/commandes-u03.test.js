import test from 'node:test';
import assert from 'node:assert/strict';
import {commandName,commandRecord,searchCommands} from '../dist/commandes.js';
import {examples,organicMatches} from '../dist/organic.js';
import {bank} from '../dist/reactionbank.js';

const record=(name,words='')=>commandRecord(name,'Structure','Outils',()=>{},'',words);
test('M11 · noms des commandes et anciens termes de recherche',()=>{
  assert.equal(commandName('Bilan et réactif limitant…'),'Bilan de réaction…');
  assert.equal(commandName('Ouvrir / Importer…'),'Ouvrir…');
  assert.equal(commandName('Mécanisme local'),'Étape de mécanisme');
  assert.equal(searchCommands([record('Vue 3D')],'vsepr')[0].name,'Vue 3D');
});
test('M13 et M14 · priorité au nom puis aux synonymes et aux fautes isolées',()=>{
  const rows=[record('Bobine','self'),record('Condensateur','condo'),record('Bécher'),record('Condensateur polarisé')];
  for(const [term,name] of [['condo','Condensateur'],['SELF','Bobine'],['becher','Bécher'],['condensatur','Condensateur'],['condensateur','Condensateur']])
    assert.equal(searchCommands(rows,term)[0].name,name);
  assert.equal(searchCommands(rows,'inexistant').length,0);
});
test('M12 · les deux collections restent intégrales',()=>{
  assert.equal(bank.length,201);
  assert.deepEqual(organicMatches({}),examples);
  assert.ok(examples.length>0);
});

import {createHarness as harness} from './harness.js';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

test('M64 · contrôle des commandes dans le fichier autonome',t=>{
  const dir=fs.mkdtempSync(join(tmpdir(),'mimosa-commandes-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const path=join(dir,'controle.html');
  execFileSync('python3',['scripts/offline.py',path]);
  const html=fs.readFileSync(path,'utf8').replace('  const execute=row=>{',"  $('palette').rows=rows;return;const execute=row=>{");
  const ui=harness(html),palette=ui.ids.get('palette');
  palette.click();
  const rows=palette.rows;
  assert.equal(new Set(rows.map(r=>r.atelier)).size,12);
  for(const row of rows){
    assert.ok(row.name&&row.path&&row.atelier);
    assert.equal(typeof row.action,'function');
    assert.equal(typeof row.enabled,'function');
  }
  for(const [term,name] of [['Bode','Bode et échelon'],['self','Bobine'],['ampoule','Lampe'],['condo','Condensateur'],['becher','Bécher'],['imprimer','Imprimer le projet']])
    assert.equal(searchCommands(rows,term)[0].name,name);
  assert.equal(rows.filter(r=>r.atelier==='Schémas de cours'&&r.path.startsWith('Modèles ›')).length,229);
});
