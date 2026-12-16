import {searchReference,referenceCount} from '../dist/referenceview.js';
import {abbreviationGroups,abbreviationByKey,previewAbbreviation,graftAbbreviation} from '../dist/fragments.js';
import {predictReactions} from '../dist/prediction.js';
import {analyzePolarity} from '../dist/polarity.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {fromSmiles} from '../dist/formats.js';
import {analyze,atom,arrowGeometry,getBounds,merge,blank,validateDoc} from '../dist/model.js';
import {anchoredGraph,anchoredItem} from '../dist/anchors.js';
import {electronProduct} from '../dist/mechanism.js';
import {generateResonance} from '../dist/resonance.js';
import {generateStereoisomers} from '../dist/stereoisomers.js';
import {calculateOxidation} from '../dist/oxidation.js';
import {infraredBands} from '../dist/infrared.js';

test('short resonance arrows have a large visible deviation and preserved chemical anchors',()=>{
  const mol=fromSmiles('CC(=O)[O-]'),r=generateResonance(mol);
  assert.equal(r.steps.length,1);
  const step=r.steps[0],source={...r.forms[step.from].document,items:step.arrows};
  const target=r.forms[step.to].document;
  const graph=anchoredGraph(source),bounds=getBounds(source,0);
  for(const i of step.arrows) {
    const final=anchoredItem(i,graph),g=arrowGeometry(final);
    assert.ok(Math.hypot(g.mx-g.x,g.my-g.y)>=40);
    assert.ok(Math.hypot(i.endRef.dx,i.endRef.dy)>=5);
    assert.ok(g.mx>=bounds.x&&g.mx<=bounds.x+bounds.w&&g.my>=bounds.y&&g.my<=bounds.y+bounds.h);
  }
  const copy=blank();
  merge(copy,source,260,150);
  const saved=validateDoc(copy);
  for(const i of saved.items) assert.equal(i.curveScale,86);
  const product=electronProduct(source,new Set(step.arrows.map(i=>i.id)));
  assert.deepEqual(product.bonds.map(b=>b.order),target.bonds.map(b=>b.order));
  assert.deepEqual(product.atoms.map(a=>a.charge),target.atoms.map(a=>a.charge));
});
test('Kekulé arrows go outside the benzene ring',()=>{
  const r=generateResonance(fromSmiles('c1ccccc1'));
  const d=r.forms[0].document,n=d.atoms.length;
  const x=d.atoms.reduce((s,a)=>s+a.x/n,0),y=d.atoms.reduce((s,a)=>s+a.y/n,0);
  const radius=Math.max(...d.atoms.map(a=>Math.hypot(a.x-x,a.y-y)));
  assert.equal(r.steps[0].arrows.length,3);
  assert.ok(r.steps[0].arrows.every(i=>{
    const g=arrowGeometry(i);
    return Math.hypot(g.mx-x,g.my-y)>radius+20;
  }));
});
test('IR and enumeration of stereo variants are available with the resonance update',()=>{
  assert.ok(infraredBands(fromSmiles('CC(=O)O')).some(b=>b.label==='O–H · acide'));
  assert.equal(generateStereoisomers(fromSmiles('CC(Cl)C(Cl)C')).forms.length,3);
  assert.equal(generateStereoisomers(fromSmiles('CC(O)C=CCl')).forms.length,4);
});

test('oxidation assigns electrons using bond order, formal charge and implicit hydrogen',()=>{
  for(const [smiles,values,charge] of [
    ['CC(=O)O',[-3,3,-2,-2],0],
    ['OO',[-1,-1],0],
    ['FOF',[-1,2,-1],0],
    ['[NH4+]',[-3],1],
    ['[Na][H]',[1,-1],0],
    ['[Cl-]',[-1],-1],
    ['O=O',[0,0],0],
    ['N#N',[0,0],0],
    ['C#N',[2,-3],0],
    ['c1ccccc1',[-1,-1,-1,-1,-1,-1],0],
    ['CC(=O)[O-]',[-3,3,-2,-2],-1]
  ]) {
    const report=calculateOxidation(fromSmiles(smiles));
    assert.deepEqual(report.rows.map(row=>row.value),values,smiles);
    assert.equal(report.charge,charge,smiles);
    assert.equal(report.total,charge,smiles);
  }
  const acid=calculateOxidation(fromSmiles('CC(=O)O'));
  assert.deepEqual(acid.rows[0].bonds.map(b=>b.delta),[0]);
  assert.equal(acid.rows[0].hydrogen.count,3);
  assert.equal(acid.rows[0].hydrogen.delta,-1);
  assert.equal(acid.rows[2].bonds[0].delta,-2);
});

test('oxidation leaves unresolved heteronuclear aromatic links and unknown electronegativities visible',()=>{
  const aromatic=calculateOxidation(fromSmiles('n1ccccc1'));
  assert.deepEqual(aromatic.rows.map(row=>row.value),[null,null,-1,-1,-1,null]);
  assert.equal(aromatic.unknown,3);
  assert.equal(aromatic.total,null);
  assert.equal(calculateOxidation(fromSmiles('[U]Cl')).unknown,2);
  assert.equal(calculateOxidation(fromSmiles('[U+3]')).total,3);
});

test('partial charges conserve charge and 3D dipoles distinguish H2O from symmetric molecules',()=>{
  const water=analyzePolarity(fromSmiles('O'));
  assert.equal(water.classification,'polaire');
  assert.ok(water.debye>1.7&&water.debye<1.9);
  assert.ok(water.rows[0].partial<0&&water.rows[0].hydrogen>0);
  assert.ok(Math.abs(water.rows[0].partial+2*water.rows[0].hydrogen)<1e-12);
  for(const smiles of ['O=C=O','C','ClCl','c1ccccc1','C1=CC=CC=C1','C=C']) {
    assert.ok(analyzePolarity(fromSmiles(smiles)).debye<1e-10,smiles);
  }
  assert.equal(analyzePolarity(fromSmiles('CCO')).classification,'polaire');
  assert.equal(analyzePolarity(fromSmiles('[NH4+]')).debye,null);
  assert.equal(analyzePolarity(fromSmiles('CC=CC')).classification,'indéterminée');
  const linear=fromSmiles('O=C=O');
  linear.atoms.forEach((a,i)=>{a.xyz=[[0,1.2,0],[0,0,0],[1.2,0,0]][i];});
  const imported=analyzePolarity(linear);
  assert.equal(imported.geometry,'Coordonnées 3D du document');
  assert.ok(imported.debye>1);
});

test('the reaction engine ranks competing pathways according to medium and heating',()=>{
  const sn2=predictReactions(fromSmiles('CBr.[OH-]'),{medium:'aprotic'});
  assert.equal(sn2.routes[0].name,'Substitution SN2');
  const products=sn2.routes[0].steps[0].after;
  assert.ok(products.atoms.some(a=>a.el==='Br'&&a.charge===-1));
  assert.ok(products.bonds.some(b=>[b.a,b.b].map(id=>products.atoms.find(a=>a.id===id).el).sort().join('')==='CO'));
  const mix=fromSmiles('CC(Br)C.[OH-]');
  assert.equal(predictReactions(mix,{medium:'aprotic'}).routes[0].name,'Substitution SN2');
  const heated=predictReactions(mix,{medium:'base',warm:true});
  assert.equal(heated.routes[0].name,'Élimination E2');
  assert.equal(heated.routes.filter(r=>r.name==='Élimination E2').length,1);
  assert.equal(heated.routes[0].steps[0].before.items.length,3);
  assert.equal(predictReactions(mix,{medium:'acid'}).routes.length,0);
  const tertiary=fromSmiles('CC(Br)(C)C');
  assert.equal(predictReactions(tertiary,{medium:'water'}).routes[0].steps.length,3);
  assert.equal(predictReactions(tertiary,{medium:'water',warm:true}).routes[0].name,'Élimination E1');
});

test('aqueous acid and base mechanisms include traceable atoms, intermediates and conserved charge',()=>{
  for(const [smiles,medium,name,stepCount] of [
    ['CC(=O)O','base','Transfert de proton',1],
    ['CC=O','acid','Hydratation acido-catalysée du carbonyle',3],
    ['CC(=O)OC','base','Saponification de l’ester',3]
  ]) {
    const {routes}=predictReactions(fromSmiles(smiles),{medium});
    const route=routes.find(r=>r.name===name);
    assert.ok(route,name);
    assert.equal(route.steps.length,stepCount);
    for(const {before,after} of route.steps) {
      assert.equal(analyze(before).formula,analyze(after).formula);
      assert.equal(analyze(before).charge,analyze(after).charge);
      assert.deepEqual(before.atoms.map(a=>a.id),after.atoms.map(a=>a.id));
      for(const a of before.items) assert.equal(a.style,'curved');
    }
  }
});

test('the offline reference index finds named entries, exact formulas and source identifiers',()=>{
  assert.equal(referenceCount,50000+searchReference('','prepa').length);
  const added=searchReference('','pubchem');
  assert.equal(added.length,44153);
  assert.equal(new Set(added.map(e=>e.id)).size,added.length);
  assert.equal(new Set(added.map(e=>e.smiles)).size,added.length);
  for(const query of ['vanilline','CID 1183','121-33-5']) {
    const entry=searchReference(query)[0];
    assert.equal(entry.id,'1183');
    assert.equal(analyze(fromSmiles(entry.smiles)).formula,'C8H8O3');
  }
  assert.equal(searchReference('sérotonine')[0].name,'serotonin');
  assert.deepEqual(['essential','esol','nci'].map(source=>searchReference('',source).length),[115,866,4866]);
  assert.equal(searchReference('acetone')[0].name,'Acétone');
  assert.equal(searchReference('vitamine C')[0].name,'Acide ascorbique (connectivité)');
  const formula=searchReference('C₂H₆O');
  assert.ok(formula.some(entry=>entry.name==='Éthanol'));
  assert.ok(formula.every(entry=>entry.formula==='C2H6O'));
  const entry=searchReference('NCI 42','nci')[0];
  assert.equal(entry.id,'42');
  assert.equal(analyze(fromSmiles(entry.smiles)).formula,entry.formula);
});

test('each abbreviation has a valid attachment and may be placed separately',()=>{
  assert.equal(abbreviationGroups.length,124);
  for(const entry of abbreviationGroups) {
    const preview=previewAbbreviation(entry);
    assert.ok(preview.atoms.some(a=>a.id===preview.attachment),entry.key);
    const d=blank(),host=atom(0,0,'C');d.atoms.push(host);
    const attached=graftAbbreviation(d,host,{x:42,y:0},entry);
    assert.ok(d.bonds.some(b=>b.a===host.id&&attached.has(b.b)),entry.key);
    assert.deepEqual(analyze(d).issues,[],entry.key);
    const alone=blank();
    graftAbbreviation(alone,null,{x:0,y:0},entry);
    assert.deepEqual(analyze(alone).issues,[],entry.key);
  }
  const saturated=fromSmiles('C(C)(C)(C)C'),carbon=saturated.atoms[0];
  const unchanged=structuredClone(saturated);
  assert.throws(()=>graftAbbreviation(saturated,carbon,{x:42,y:0},abbreviationByKey.get('Boc')),/valence/);
  assert.deepEqual(saturated,unchanged);
});

test('oxidation averages use all atoms of each element and preserve fractional means',()=>{
  const data=smiles=>Object.fromEntries(calculateOxidation(fromSmiles(smiles)).averages.map(group=>[group.element,group]));
  const acid=data('CC(=O)O');
  assert.deepEqual(acid.C.distribution,[[-3,1],[3,1]]);
  assert.equal(acid.C.mean,0);
  assert.equal(acid.H.count,4);
  assert.equal(acid.H.mean,1);
  assert.equal(acid.O.mean,-2);
  assert.equal(data('CCC').C.mean,-8/3);
  const mixed=data('[Na][H].O');
  assert.equal(mixed.H.count,3);
  assert.equal(mixed.H.implicit,2);
  assert.deepEqual(mixed.H.distribution,[[-1,1],[1,2]]);
  assert.equal(mixed.H.mean,1/3);
  const aromatic=data('n1ccccc1');
  assert.equal(aromatic.C.mean,null);
  assert.equal(aromatic.C.unknown,2);
  assert.equal(aromatic.H.mean,1);
  const water=calculateOxidation(fromSmiles('O'));
  assert.equal(water.rows[0].hydrogen.chi,3.610);
  assert.equal(water.rows[0].hydrogen.neighborChi,2.300);
});
