import test from 'node:test';
import assert from 'node:assert/strict';
import {fromSmiles,toSmiles,toMol,fromMol} from '../dist/formats.js';
import {graph,validateDoc,analyze,blank,foldAbbreviation,abbreviationView} from '../dist/model.js';
import {abbreviationByKey,graftAbbreviation} from '../dist/fragments.js';
import {atomLabelVisible} from '../dist/render.js';

test('v72.1 · affichage local sans changement du graphe',()=>{
  const d=fromSmiles('CCO'),[a,b,o]=d.atoms,before=analyze(d),smiles=toSmiles(d);
  const visible=(n,mode='topological')=>atomLabelVisible(n,graph(d).adj.get(n.id),mode);
  assert.equal(visible(a),false);
  a.showCarbon=true;
  assert.ok(visible(a)&&!visible(b));
  b.showCarbon=false;
  for(const mode of ['semi','developed','lewis']) assert.ok(visible(a,mode)&&!visible(b,mode));
  assert.deepEqual(validateDoc(d).atoms.map(n=>n.showCarbon),[true,false,undefined]);
  assert.deepEqual(analyze(d),before);
  assert.equal(toSmiles(d),smiles);
  assert.ok(visible({...b,isotope:13}));
  assert.ok(atomLabelVisible(b,[],'topological'));
  o.showCarbon=true;assert.throws(()=>validateDoc(d));
  delete o.showCarbon;a.showCarbon='yes';assert.throws(()=>validateDoc(d));
});
for(const [key,charge] of [['MgBr',0],['MgBr⁻',-1]]) {
  test('v72.1 · '+key+' libre, greffé, replié et réimporté',()=>{
    for(const attached of [false,true]){
      const d=attached?fromSmiles('C'):blank(),host=d.atoms[0];
      graftAbbreviation(d,host,{x:42,y:0},abbreviationByKey.get(key));
      const [mg,br]=d.atoms.slice(-2);
      assert.deepEqual(d.atoms.map(a=>a.el),attached?['C','Mg','Br']:['Mg','Br']);
      assert.equal(mg.charge,charge);
      assert.deepEqual(graph(d).adj.get(mg.id).map(e=>e.other).sort(),[br.id,...(host?[host.id]:[])].sort());
      foldAbbreviation(d,new Set([mg.id,br.id]),key,mg.id);
      assert.equal(abbreviationView(validateDoc(d)).labels.get(mg.id),key);
      for(const doc of [d,fromSmiles(toSmiles(d)),fromMol(toMol(d))]){
        assert.equal(analyze(doc).charge,charge);
        assert.equal(analyze(doc).formula,attached?'CH3BrMg':'BrMg');
      }
    }
  });
}

import {formulaSpecies} from '../dist/reactions.js';
import {equationText} from '../dist/reporting.js';
test('v72.1 · charge en exposant dans les bilans et les équations',()=>{
  for(const [a,b] of [['MgBr⁻','MgBr-'],['SO₄²⁻','SO4^2-'],['Fe³⁺','Fe^3+'],['NH₄⁺','NH4+']]){
    assert.equal(formulaSpecies(a).charge,formulaSpecies(b).charge);
    assert.deepEqual(formulaSpecies(a).counts,formulaSpecies(b).counts);
    for(const format of ['latex','math']) assert.equal(equationText(a,format),equationText(b,format));
  }
  assert.throws(()=>formulaSpecies('MgBr⁰⁻'));
});
