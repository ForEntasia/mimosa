import test from 'node:test';
import assert from 'node:assert/strict';
import {studies,compareSeries,spice,identifySpice,circuitTex} from '../dist/studies.js';
import {explainedMountTemplates} from '../dist/mountlibrary.js';
import {instantiateMount,validateMount} from '../dist/mounts.js';
import {fromDrawing} from '../dist/digital.js';
import {searchReference} from '../dist/referenceview.js';
import {fromSmiles} from '../dist/formats.js';
import {analyze} from '../dist/model.js';
import {catalogEntry,validateCatalog} from '../dist/catalog.js';

test('500 études indépendantes et éditables',()=>{
  const bank=studies(explainedMountTemplates('physics'));
  assert.equal(bank.length,500);
  assert.equal(new Set(bank.map(t=>t.code)).size,500);
  assert.equal(new Set(bank.map(t=>JSON.stringify([t.nodes,t.links]))).size,500);
  let i=0;
  for(const t of bank){
    const d=instantiateMount(t,()=>String(++i));
    validateMount(JSON.parse(JSON.stringify(d)));
    assert.ok(t.series.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)),t.name);
    if(t.category==='Numérique') assert.equal(fromDrawing(d).text,t.law);
  }
});
test('les formules de prépa correspondent aux structures',()=>{
  assert.equal(searchReference('APTS')[0].formula,'C7H8O3S');
  assert.equal(searchReference('','prepa').length,92);
  for(const e of searchReference('','prepa')) assert.equal(analyze(fromSmiles(e.smiles)).formula,e.formula,e.name);
});
test('régression linéaire et lectures SPICE des fiches passives',()=>{
  const bank=studies(explainedMountTemplates('physics'));
  assert.equal(new Set(bank.map(t=>t.name)).size,500);
  let count=0;
  for(const t of bank){
    const fit=compareSeries(t.series,t.series.map(([,y])=>2*y+1));
    assert.ok(Math.abs(fit.gain-2)<1e-8,t.code);
    if(!spice(t))continue;
    assert.equal(identifySpice(spice(t),bank).code,t.code);
    assert.ok(circuitTex(t).includes('circuitikz'));
    count++;
  }
  assert.equal(count,125);
});
test('la bibliothèque personnelle dépasse 200 structures',()=>{
  const entries=Array.from({length:205},(_,i)=>catalogEntry('Structure '+i,'',fromSmiles('CO')));
  assert.equal(validateCatalog({format:'orbital-library',version:1,entries}).length,205);
});
