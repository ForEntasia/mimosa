import test from 'node:test';
import assert from 'node:assert/strict';
import {aspirin,templates} from '../dist/templates.js';
import {analyze,validateDoc,ring,bond,atom,blank} from '../dist/model.js';
import {fromSmiles,toSmiles,fromMol,toMol,fromRxn,toRxn,fromSdf,toSdf} from '../dist/formats.js';

test('aspirin has the expected formula, mass, aromatic peaks and carboxylic proton',()=>{
  const a=analyze(aspirin());
  assert.equal(a.formula,'C9H8O4');
  assert.equal(a.mass.toFixed(2),'180.16');
  assert.equal(a.cycles,1);
  assert.equal(a.issues.length,0);
  assert.ok(a.hPeaks.some(([shift])=>shift>10));
  assert.equal(a.hPeaks.filter(([shift])=>shift===7.05).length,4);
});
test('SMILES cycles, aromatic bonds, isotopes and charged atoms survive export',()=>{
  for(const [text,formula,charge] of [
    ['c1ccccc1','C6H6',0],['[13CH3][NH3+]','CH6N',1],['CC(=O)O','C2H4O2',0],
    ['[Na+].[Cl-]','ClNa',0],['n1ccccc1','C5H5N',0],['[nH]1cccc1','C4H5N',0]
  ]) {
    const doc=fromSmiles(text);
    const a=analyze(fromSmiles(toSmiles(doc)));
    assert.equal(a.formula,formula);
    assert.equal(a.charge,charge);
  }
  assert.throws(()=>fromSmiles('C1CC'),/incomplet/);
  assert.throws(()=>fromSmiles('N[C@@H](C)O'),/non pris en charge/);
});
test('MOL round trips wedges, isotope and explicit hydrogen count',()=>{
  const doc=fromSmiles('[13CH3][NH3+]');
  doc.bonds[0].stereo='down';
  const restored=fromMol(toMol(doc));
  assert.equal(restored.bonds[0].stereo,'down');
  assert.equal(restored.atoms[0].isotope,13);
  assert.equal(restored.atoms[1].h,3);
  assert.equal(restored.atoms[1].charge,1);
  assert.throws(()=>toSmiles(doc),/stéréochimiques/);
});
test('reaction and collection preserve both structures',()=>{
  const source=templates.at(-2)[2]();
  const reaction=fromRxn(toRxn(source));
  assert.equal(reaction.items[0].type,'arrow');
  assert.equal(analyze(reaction).groups,2);
  assert.equal(analyze(fromSdf(toSdf(source))).groups,2);
});
test('duplicate bonds are rejected and overvalence is flagged',()=>{
  const doc=ring();
  doc.bonds.push({...doc.bonds[0],id:'duplicate'});
  assert.throws(()=>validateDoc(doc),/invalide/);
  const illegal=blank();
  illegal.atoms.push(atom(0,0,'F'),atom(32,0,'C'));
  illegal.bonds.push(bond(...illegal.atoms,2));
  assert.equal(analyze(illegal).issues.length,1);
});
