import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('keeps the eleven workspace controls and unique panel targets in both entry points',()=>{
  const {version}=JSON.parse(read('package.json'));
  assert.match(version,/^\d+\.\d+\.\d+$/);
  for(const path of ['dist/index.html','mimosa-v'+version+'.html']) {
    const html=read(path).split('<body>')[1].split('<script')[0];
    assert.ok(read(path).includes('<!-- Version actuelle : '+version+' -->'));
    assert.ok(read(path).includes('<title>mimosa v'+version+'</title>'));
    const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    for(const id of ['structureMode','drawMode','chemMountMode','mountElectrical','mountOptics',
      'mountMechanics','mountThermal','mountFluids','mountWaves','mountMagnetism','mountMeasurements',
      'new','open','save','export','undo','redo','stage','mountStage']) {
      assert.equal(ids.filter(x=>x===id).length,1,id);
    }
    for(const [button,panel] of [['panel','inspector'],['toggleSymbols','symbolPanel'],['toggleModels','modelPanel']]) {
      assert.ok(html.includes('id="'+button+'" aria-controls="'+panel+'"'));
      assert.equal(ids.filter(x=>x===panel).length,1,panel);
    }
  }
});
