import test from 'node:test';
import assert from 'node:assert/strict';
import {symbolIndex,foldSymbol} from '../dist/symbolindex.js';
import {mountSymbols,mountProfile} from '../dist/mounts.js';
import {physicsSections,physicsSymbolGroups} from '../dist/mountlibrary.js';

const groups=mountProfile('chemistry').families.map((name,i)=>[name,
  [...mountSymbols].filter(([,s])=>s.domain==='chemistry'&&s.family===i).map(([k])=>k)]);
const chem=symbolIndex('chemistry',groups);
const electrical=symbolIndex('electric',physicsSymbolGroups('electric'));

test('Les variantes du bécher ont les mêmes résultats en français et anglais',()=>{
  const keys=chem.find('bécher');
  assert.equal(keys[0],'chemBeaker');
  assert.ok(keys.includes('chemSamplePH'));
  for(const name of ['BECHER','  beaker  ','Be\u0301cher','beakers']) assert.deepEqual(chem.find(name),keys);
  assert.equal(chem.find('titration beaker')[0],'chemSamplePH');
  assert.equal(chem.find('volumetric flask')[0],'chemMeasureFlask');
  assert.equal(chem.find('washing bottle')[0],'chemWash');
  assert.equal(foldSymbol('Œil – à 90°'),'oeil a 90');
});

test('Les abréviations et catégories ciblent le bon atelier',()=>{
  for(const name of ['AOP','ALI','op-amp','operational amplifier']) assert.ok(electrical.find(name).includes('opamp'));
  assert.ok(electrical.find('passifs résistance').includes('resistor'));
  assert.equal(chem.find('resistor').length,0);
  assert.deepEqual(chem.find('aucunsymboleici'),[]);
  assert.deepEqual(chem.find('',groups[1][1]),groups[1][1]);
  assert.ok(!chem.find('bécher',groups[1][1]).includes('chemBeaker'));
});

test('Clés distinctes, catégories et provenance locale sans modifier les catalogues',()=>{
  const names=new Set();
  for(const scope of Object.keys(physicsSections)) {
    const groups=physicsSymbolGroups(scope),index=symbolIndex(scope,groups);
    for(const [category,keys] of groups) for(const key of keys) {
      const row=index.get(key);
      assert.equal(row.category,category);
      assert.ok(row.origin);
      assert.ok(index.find(row.name).includes(key));
      assert.ok(!names.has(row.id));names.add(row.id);
    }
  }
  assert.ok(chem.get('chemBeaker').license);
  assert.ok(chem.find(chem.get('chemBeaker').provider).includes('chemBeaker'));
  assert.ok(!names.has(chem.get('chemBeaker').id));
  assert.equal(chem.find('chemBeaker')[0],'chemBeaker');
});
