import test from 'node:test';
import assert from 'node:assert/strict';
import {aspirin,templates} from '../dist/templates.js';
import {analyze,validateDoc,ring,bond,atom,blank,item,graph,automaticLonePairs,displayedLonePairs} from '../dist/model.js';
import {fromSmiles,toSmiles,fromMol,toMol,fromRxn,toRxn,fromSdf,toSdf,toCdxml,toV3000} from '../dist/formats.js';

import {addHydrogens,collapseHydrogens,nextBond,constrainedBond,chainPoints,normalizeBonds,transformObjects} from '../dist/geometry.js';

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
  assert.ok(toSmiles(fromSmiles('N[C@@H](C)O')).includes('@'));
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

test('Lewis pairs follow valence, charge and aromatic environment',()=>{
  for(const [text,el,pairs] of [
    ['O','O',2],['[OH-]','O',3],['[OH3+]','O',1],['[O-]C','O',3],
    ['N','N',1],['[NH4+]','N',0],['[Cl-]','Cl',4],
    ['n1ccccc1','N',1],['[nH]1cccc1','N',1],['o1cccc1','O',2],
    ['[CH3+]','C',0],['[CH3-]','C',1]
  ]) {
    const doc=fromSmiles(text),g=graph(doc),a=doc.atoms.find(a=>a.el===el);
    const adj=g.adj.get(a.id);
    assert.equal(automaticLonePairs(a,adj),pairs,text);
    assert.equal(displayedLonePairs(a,adj,false),0,text);
    a.lonePairs=1;
    assert.equal(displayedLonePairs(a,adj,false),1,text);
  }
  const doc=blank();
  const carbon=atom(0,0,'C',{radical:1});
  doc.atoms.push(carbon);
  assert.equal(analyze(doc).formula,'CH3');
  assert.equal(automaticLonePairs(carbon,[]),0);
});
test('native document and chemical exchange retain supported electronic attributes',()=>{
  const doc=fromSmiles('[OH-]');
  Object.assign(doc.atoms[0],{map:123,lonePairs:0});
  doc.items.push(item('arrow',0,10,{x2:35,y2:10,style:'forward',text:'Catalyse',textBelow:'Eau'}));
  doc.items.push(item('shape',0,0,{x2:35,y2:35,style:'bracket'}));
  const saved=validateDoc(JSON.parse(JSON.stringify(doc)));
  assert.equal(saved.atoms[0].lonePairs,0);
  assert.equal(saved.atoms[0].map,123);
  assert.equal(saved.items[0].textBelow,'Eau');
  assert.equal(saved.items[1].style,'bracket');
  assert.equal(fromMol(toMol(doc)).atoms[0].map,123);
  assert.equal(fromSmiles(toSmiles(doc)).atoms[0].map,123);
  const radical=blank();
  radical.atoms.push(atom(0,0,'C',{radical:1}));
  assert.equal(fromMol(toMol(radical)).atoms[0].radical,1);
});
test('hydrogen expand and collapse preserve the formula and charges',()=>{
  const doc=fromSmiles('CC(=O)[O-]');
  const formula=analyze(doc).formula;
  addHydrogens(doc);
  assert.equal(doc.atoms.filter(a=>a.el==='H').length,3);
  assert.equal(analyze(doc).formula,formula);
  collapseHydrogens(doc);
  assert.ok(doc.atoms.every(a=>a.el!=='H'));
  assert.equal(analyze(doc).formula,formula);
  assert.equal(analyze(doc).charge,-1);
});
test('fast drawing preserves bond length and produces pure zig-zag segments',()=>{
  const root={x:0,y:0};
  const neighbor={x:-42,y:0};
  const p=nextBond(root,[neighbor]);
  assert.ok(p.x>0);
  for(const point of [p,constrainedBond(root,{x:85,y:12})]) assert.ok(Math.abs(Math.hypot(point.x,point.y)-42)<1e-8);
  assert.deepEqual(constrainedBond(root,{x:85,y:12},true),{x:85,y:12});
  const chain=[root,...chainPoints(root,{x:200,y:0})];
  assert.ok(chain.length>=5);
  for(let i=1;i<chain.length;i++) assert.ok(Math.abs(Math.hypot(chain[i].x-chain[i-1].x,chain[i].y-chain[i-1].y)-42)<1e-8);
});
test('bond normalization and transforms preserve drawing topology and wedge parity',()=>{
  const doc=fromSmiles('CCO');
  doc.bonds[0].stereo='up';
  const g=graph(doc);
  normalizeBonds(doc);
  assert.ok(doc.bonds.every(({a,b})=>Math.abs(Math.hypot(g.atoms.get(a).x-g.atoms.get(b).x,g.atoms.get(a).y-g.atoms.get(b).y)-42)<.1));
  transformObjects(doc,'rotate');
  assert.equal(doc.bonds[0].stereo,'up');
  transformObjects(doc,'flipX');
  assert.equal(doc.bonds[0].stereo,'down');
  assert.equal(analyze(doc).formula,'C2H6O');
});
test('basic CDXML export escapes titles and keeps atom and wedge attributes',()=>{
  const doc=fromSmiles('[13CH3][NH3+]');
  doc.title='A & B "<>"';
  doc.bonds[0].stereo='up';
  const xml=toCdxml(doc);
  assert.match(xml,/Name="A &amp; B &quot;&lt;&gt;&quot;"/);
  assert.match(xml,/Element="6" Isotope="13" NumHydrogens="3"/);
  assert.match(xml,/Element="7" Charge="1"/);
  assert.match(xml,/Display="WedgeBegin"/);
});
test('MOL V3000 round trips electronic annotation and coordinates',()=>{
  const doc=fromSmiles('[13CH3][NH3+]');
  doc.atoms[1].map=928;
  doc.bonds[0].stereo='down';
  const restored=fromMol(toV3000(doc));
  assert.equal(analyze(restored).formula,'CH6N');
  assert.equal(restored.atoms[0].isotope,13);
  assert.equal(restored.atoms[1].map,928);
  assert.equal(restored.atoms[1].charge,1);
  assert.equal(restored.bonds[0].stereo,'down');
});
