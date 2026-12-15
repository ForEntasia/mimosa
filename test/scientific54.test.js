import test from 'node:test';
import assert from 'node:assert/strict';
import {mountNotation} from '../dist/mounts.js';
import {scientificText,measureLabel} from '../dist/scientifictext.js';

test('indices, exposants et grec partagent la notation des montages',()=>{
  assert.deepEqual(mountNotation('x^2 x_{12} θ_0 10^{-3}'),[{text:'x² x₁₂ θ₀ 10⁻³',script:0}]);
  assert.deepEqual(mountNotation('F_{A/B}'),[{text:'F',script:0},{text:'A/B',script:-1}]);
  assert.deepEqual(mountNotation('F_{A/B x^2'),[{text:'F_{A/B x^2',script:0}]);
});
test('les fragments sont des textes SVG positionnés et la cote manuelle reste prioritaire',()=>{
  const svg=(tag,attrs,text)=>({tag,attrs,text,children:[],append(el){this.children.push(el);}});
  const g=scientificText(svg,{x:50,y:20,'font-size':12,'text-anchor':'middle'},'F_{A/B} 10^{-3}');
  assert.deepEqual(g.children.map(n=>n.text),['F','A/B',' 10⁻³']);
  assert.ok(g.children[1].attrs.y>20&&g.children[1].attrs['font-size']<12);
  assert.equal(measureLabel([0,0],[3,4],'θ_0'),'θ_0');
  assert.equal(measureLabel([0,0],[3,4],''),'5.0 u.');
});
