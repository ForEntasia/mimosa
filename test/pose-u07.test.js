import test from 'node:test';
import assert from 'node:assert/strict';
import {physicsSections,physicsSymbolGroups,starterSymbols,firstDrawers} from '../dist/mountlibrary.js';
import {mountSymbols} from '../dist/mounts.js';

test('M27 · huit symboles courants existent dans chacune des neuf bibliothèques',()=>{
  assert.deepEqual(Object.keys(starterSymbols).sort(),['chemistry',...Object.keys(physicsSections)].sort());
  for(const [scope,keys] of Object.entries(starterSymbols)) {
    assert.equal(new Set(keys).size,8,scope);
    const shelf=scope==='chemistry'?[...mountSymbols].filter(([,s])=>s.domain==='chemistry').map(([key])=>key):physicsSymbolGroups(scope).flatMap(([,list])=>list);
    for(const key of keys) assert.ok(shelf.includes(key),scope+' · '+key);
  }
});
test('M27 · favoris, récents, puis de quoi arriver à huit',()=>{
  assert.deepEqual(firstDrawers('electric',new Set(),[]).map(([name,keys])=>[name,keys.length]),[['Symboles courants',8]]);
  const [stars,recent,common]=firstDrawers('electric',new Set(['ac']),['resistor','diode']);
  assert.deepEqual([stars,recent],[['Favoris',['ac']],['Récents',['resistor','diode']]]);
  assert.ok(common[1].length===6&&!common[1].includes('ac')&&!common[1].includes('resistor'));
  assert.equal(firstDrawers('electric',new Set(),Array(8).fill('resistor')).length,1);
});
