import test from 'node:test';
import assert from 'node:assert/strict';
import * as values from '../dist/measured.js';
const format=(text,key='resistor')=>values.normalizeElectricalValue(key,text);

test('M3 · notations usuelles et préfixes SI',()=>{
  for(const [text,expected] of [['1,5k','1,5 kΩ'],['10 kohm','10 kΩ'],['4k7','4,7 kΩ'],['2R2','2,2 Ω'],['1.2MΩ','1,2 MΩ'],['470 Ω','470 Ω'],['2e3','2 kΩ'],['2m','2 mΩ']]){
    assert.equal(format(text),expected);
    assert.equal(format(expected),expected);
  }
  assert.equal(format('47uF','capacitor'),'47 µF');
  assert.equal(format('-2,5mV','dc'),'-2,5 mV');
  assert.equal(format('0','current'),'0 A');
});
test('M3 · symboles, libellés non électriques, unités incompatibles et erreurs',()=>{
  for(const symbol of ['','R','R₁','C2','α'])assert.equal(format(symbol),symbol);
  assert.equal(format('texte libre','custom'),'texte libre');
  for(const invalid of ['abc','12 V','-1 kΩ','0 Ω','1,,5','1e999','10 kk','1k2k','4k7 V']){
    assert.throws(()=>format(invalid),/10 kΩ/);
  }
});
