import test from 'node:test';
import assert from 'node:assert/strict';
import {fromSmiles,toSmiles,toMol} from '../dist/formats.js';
import {stereoDescriptors} from '../dist/stereo.js';
import {compareMolecules,searchStructures,readSdfCollection} from '../dist/discovery.js';
import {atom,bond,item,blank,merge,foldAbbreviation,abbreviationView,validateDoc,analyze} from '../dist/model.js';
import {validateCustomAbbreviation,graftAbbreviation} from '../dist/fragments.js';
import {predictReactions} from '../dist/prediction.js';
import {electronProduct} from '../dist/mechanism.js';
import {mappedReactionChanges} from '../dist/reactions.js';
import {dataPairs,kineticsFit,protonFractions,titrationCurve,nernstPotential,isotopeEnvelope} from '../dist/workbench.js';
import {chairModel,newmanGroups,geometry3d,peptideStructure,polymerRepeat,torsionEnsemble} from '../dist/conformations.js';
import {physicalNmr,tracePeaks} from '../dist/spectral.js';
import {equationText} from '../dist/reporting.js';
import {checkDrawing,cleanDrawing} from '../dist/inspection.js';

test('stereochemical SMILES round trips carbon configuration, directional double bonds and maps',()=>{
  const configs=d=>{
    const report=stereoDescriptors(d);
    return [[...report.atoms.values()].sort(),[...report.bonds.values()].sort()];
  };
  for(const [text,expected] of [
    ['N[C@@H](C)C(=O)O',[['S'],[]]],
    ['[C@H](F)(Cl)Br',[['S'],[]]],
    ['OC1C[C@](Br)(Cl)CCC1',[['S'],[]]],
    ['C/C=C/C',[[],['E']]],
    ['C/C=C\\C',[[],['Z']]],
    ['Cl/C(F)=C(Br)/I',[[],['E']]],
    ['C/C=C/C=C/C',[[],['E','E']]]
  ]) {
    const d=fromSmiles(text);
    assert.deepEqual(configs(d),expected,text);
    assert.deepEqual(configs(fromSmiles(toSmiles(validateDoc(d)))),expected,text);
  }
  assert.equal(fromSmiles(toSmiles(fromSmiles('[CH3:12]O'))).atoms[0].map,12);
  assert.throws(()=>fromSmiles('C/C=C'),/incomplètes/);
});

test('folded abbreviations preserve the graph, persist, remap on copy, and can be registered as grafts',()=>{
  const d=fromSmiles('CC(=O)OC'),group=d.atoms.slice(1).map(a=>a.id);
  const formula=analyze(d).formula;
  const anchor=foldAbbreviation(d,new Set(group),'CO₂Me');
  assert.equal(abbreviationView(d).labels.get(anchor),'CO₂Me');
  assert.equal(abbreviationView(d).hidden.size,3);
  assert.equal(analyze(d).formula,formula);
  const e=blank();merge(e,validateDoc(d),150,120);
  assert.equal(abbreviationView(e).hidden.size,3);
  assert.ok(e.atoms.every(a=>!group.includes(a.id)));
  const fragment=fromSmiles('OC');
  const custom=validateCustomAbbreviation({key:'TestO',document:fragment,anchor:fragment.atoms[0].id});
  const host=atom(0,0),target=blank();target.atoms.push(host);
  graftAbbreviation(target,host,{x:40,y:0},custom);
  assert.equal(analyze(target).formula,'C2H6O');
});

test('structural catalogue, stereochemical comparison and SDF properties',async()=>{
  const r=await searchStructures(fromSmiles('CCO'),{source:'essential',mode:'exact'});
  assert.ok(r.hits.some(e=>e.name==='Éthanol'));
  assert.equal(compareMolecules(fromSmiles('N[C@@H](C)C(=O)O'),fromSmiles('N[C@H](C)C(=O)O')).kind,'enantiomers');
  assert.equal(compareMolecules(fromSmiles('C/C=C/C'),fromSmiles('C/C=C\\C')).kind,'diastereomers');
  const text=toMol(fromSmiles('CCO'))+'\n>  <NOTE>\nEthanol\n\n$$$$\n';
  const imported=readSdfCollection(text);
  assert.equal(imported.entries[0].fields.NOTE,'Ethanol');
  assert.deepEqual(imported.errors,[]);
});

test('cycloaddition arrows survive copying, calculate a product and keep atom counts',()=>{
  const route=predictReactions(fromSmiles('C=CC=C.C=C')).routes.find(r=>r.name.includes('Diels'));
  assert.ok(route);
  const step=route.steps[0];
  assert.equal(analyze(step.after).formula,'C6H10');
  assert.equal(analyze(step.after).cycles,1);
  assert.equal(step.before.items.filter(i=>i.endRef.kind==='newbond').length,2);
  const copied=blank();merge(copied,validateDoc(step.before),0,0);
  assert.equal(analyze(electronProduct(copied,new Set(copied.items.map(i=>i.id)))).formula,'C6H10');
});

test('mapped reaction tracks changes in bond order and oxidation states',()=>{
  const d=blank();
  merge(d,fromSmiles('[CH3:1][CH2:2]O'),-170,0);
  merge(d,fromSmiles('[CH3:1][CH:2]=O'),170,0);
  const arrow=item('arrow',-40,0,{x2:40,y2:0,style:'forward'});
  d.items.push(arrow);
  const r=mappedReactionChanges(d,arrow.id);
  assert.deepEqual(r.sites.map(s=>s.delta),[0,2]);
  assert.equal(r.unmapped,2);
});

test('kinetic fit, pH distributions, titration, potential and isotope peaks',()=>{
  const points=dataPairs('t;c\n0;1,0\n1;0,5\n2;0,25\n3;0,125');
  const fit=kineticsFit(points)[0];
  assert.equal(fit.order,1);
  assert.ok(Math.abs(fit.k-Math.log(2))<1e-10);
  assert.deepEqual(protonFractions([4.76],4.76),[.5,.5]);
  const r=titrationCurve([4.76],.1,20,.1);
  assert.deepEqual(r.equivalents,[20]);
  assert.ok(Math.abs(r.points.find(p=>p[0]===10)[1]-4.76)<.01);
  assert.ok(Math.abs(nernstPotential(0,1,1,298.15)+.05915935)<1e-6);
  const e=isotopeEnvelope(fromSmiles('ClCl'));
  assert.deepEqual(e.peaks.map(p=>p.shift),[0,2,4]);
  assert.ok(e.peaks[0].mz>69.9&&e.peaks[0].relative===100);
  assert.deepEqual(tracePeaks([[0,1],[1,.2],[2,1]],true).map(p=>p.x),[1]);
  assert.deepEqual(physicalNmr(fromSmiles('CC(=O)O')).map(p=>p.h),[3,0]);
});

test('chair flip, Newman, peptide, polymer and geometric diagnostics',()=>{
  const a=chairModel(2,true),b=chairModel(2,true,true);
  assert.deepEqual(a.kinds,['axial','équatorial']);assert.deepEqual(b.kinds,['équatorial','axial']);
  assert.ok(geometry3d(a.doc,a.doc.atoms.slice(0,2).map(a=>a.id)).value>1.4);
  const chain=fromSmiles('CCCC');chain.atoms.forEach((a,i)=>{a.xyz=[[0,0,0],[1,1,0],[2,0,0],[3,1,1]][i];});
  assert.equal(newmanGroups(chain,chain.bonds[1].id).groups[0].length,3);
  assert.equal(torsionEnsemble(chain,chain.bonds[1].id).length,6);
  assert.equal(analyze(peptideStructure('GAS').doc).formula,'C8H15N3O5');
  assert.ok(polymerRepeat('PVC').items.some(i=>i.style==='bracket'));
  const chiral=fromSmiles('N[C@@H](C)C(=O)O');
  cleanDrawing(chiral);assert.deepEqual([...stereoDescriptors(chiral).atoms.values()],['S']);
  assert.ok(checkDrawing(fromSmiles('CC=CC')).some(i=>i.text.includes('géométrie')));
  assert.equal(equationText('2 H2 + O2 → 2 H2O','latex'),'\\ce{2 H2 + O2 -> 2 H2O}');
});
