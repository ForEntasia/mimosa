import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {modelsFor} from '../dist/schemas.js';
import {schemasModels} from '../dist/schemascatalog.js';
import {schemasPage} from '../dist/schemaspage.js';
import {physicsSections} from '../dist/mountlibrary.js';
import {newProject,validateProject} from '../dist/project.js';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('v78.19.1 · chaque schéma de cours est proposé dans une seule discipline',()=>{
  const all=Object.keys(physicsSections).flatMap(key=>modelsFor(key).map(([name])=>name));
  assert.equal(schemasModels.length,229);
  assert.equal(new Set(all).size,all.length);
  assert.deepEqual([...all].sort(),schemasModels.map(([name])=>name).sort());
  assert.deepEqual(modelsFor('magnetism','SURFACE DE gauss').map(([name])=>name).length>=3,true);
  assert.deepEqual(modelsFor('optics','introuvable'),[]);
});

test('v78.19.1 · la page intégrée contient toutes les sources et ne peut pas couper l’autonome',()=>{
  for(const file of readdirSync(new URL('../schemas/src/code/',import.meta.url))) assert.ok(schemasPage.includes('/* ===== '+file+' ===== */'),file);
  assert.ok(schemasPage.includes(read('schemas/src/hote/hote.js').trim()));
  assert.ok(schemasPage.includes(read('schemas/src/hote/hote.css').trim()));
  assert.doesNotMatch(read('dist/schemaspage.js'),/<(?:\/?script|!--)/);
});

test('v78.19.1 · aucune commande de la v78.19 n’a été retirée',()=>{
  const ids=text=>[...text.split('<script')[0].matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
  const body=text=>text.slice(text.indexOf('<body>'));
  const before=JSON.parse(read('test/documents/identifiants-v78.19.json')),after=new Set(ids(body(read('dist/index.html'))));
  assert.ok(before.length>150);
  assert.deepEqual(before.filter(id=>!after.has(id)),[]);
});

test('v78.19.1 · le projet garde le schéma de chaque page et refuse un schéma illisible',()=>{
  const project=newProject(),schema={id:'a',version:3,objets:[{t:'masse',x:0,y:0}]};
  project.pages[0].schema=schema;
  assert.deepEqual(validateProject(JSON.parse(JSON.stringify(project))).pages[0].schema,schema);
  assert.throws(()=>validateProject({...project,pages:[{...project.pages[0],schema:{objets:3}}]}),/illisible/);
  delete project.pages[0].schema;
  assert.equal('schema' in validateProject(project).pages[0],false);
});
