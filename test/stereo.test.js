import test from 'node:test';
import assert from 'node:assert/strict';
import {atom,blank,bond,validateDoc} from '../dist/model.js';
import {fromSmiles,fromMol,toMol,toV3000} from '../dist/formats.js';
import {analyzeStereo,stereoDescriptors} from '../dist/stereo.js';

const add=(d,el,x,y,extra)=>{const a=atom(x,y,el,extra);d.atoms.push(a);return a;};
const link=(d,a,b,order,stereo)=>{const edge=bond(a,b,order,stereo);d.bonds.push(edge);return edge;};

test('a clockwise projection with H pointing away is R and its mirror is S',()=>{
  const d=blank(),center=add(d,'C',0,0);
  const a=add(d,'Br',0,-43),b=add(d,'Cl',38,22),c=add(d,'F',-38,22),h=add(d,'H',0,42);
  for(const z of [a,b,c]) link(d,center,z);
  link(d,center,h,1,'down');
  const [report]=analyzeStereo(d).reports;
  assert.equal(report.projection.descriptor,'R');
  assert.equal(report.projection.clockwise,true);
  assert.deepEqual(report.ranked.ligands.map(e=>e.atom.el),['Br','Cl','F','H']);
  assert.ok(report.ranked.comparisons.every(c=>c.rule==='1a'&&c.sphere===1));
  for(const a of d.atoms) a.x=-a.x;
  assert.equal(stereoDescriptors(d).atoms.get(center.id),'S');
  d.bonds.at(-1).stereo='either';
  assert.equal(analyzeStereo(d).reports[0].reason,'wedge');
});

test('constitutional priority is resolved at sphere IV before considering isotopes',()=>{
  const d=blank(),center=add(d,'C',0,0);
  const left=add(d,'C',-28,22),right=add(d,'C',28,22,{isotope:13});
  link(d,center,add(d,'O',0,-39),1,'up');
  link(d,center,left);link(d,center,right);
  let u=left,v=right;
  for(let i=0;i<2;i++) {
    const next=add(d,'C',-48-i*35,24+i*12),other=add(d,'C',48+i*35,24+i*12);
    link(d,u,next);link(d,v,other);u=next;v=other;
  }
  link(d,u,add(d,'Cl',-125,35));link(d,v,add(d,'F',125,35));
  const result=analyzeStereo(d).reports.find(r=>r.id===center.id);
  assert.ok(result.projection);
  const [oxygen,first,second,hydrogen]=result.ranked.ligands;
  assert.equal(oxygen.atom.el,'O');
  assert.equal(first.atom.id,left.id);
  assert.equal(second.atom.id,right.id);
  assert.equal(hydrogen.atom,null);
  assert.equal(result.ranked.comparisons[1].sphere,4);
  assert.equal(result.ranked.comparisons[1].rule,'1a');
});

test('multiple-bond duplicate atoms and ring closures appear in the priority trees',()=>{
  const d=fromSmiles('OC(C=O)CC');
  const root=d.atoms[1];
  d.bonds[0].a=root.id;d.bonds[0].b=d.atoms[0].id;d.bonds[0].stereo='up';
  const r=analyzeStereo(d).reports.find(r=>r.id===root.id);
  assert.equal(r.ranked.ligands[1].atom.id,d.atoms[2].id);
  assert.deepEqual(r.ranked.ligands[1].trees[0].children.map(n=>[n.atom.el,n.duplicate??null]),[
    ['O',null],['O','multiple'],['H',null]
  ]);

  const ring=fromSmiles('OC1CC(Cl)CC1');
  const root2=ring.atoms[1];
  const k=analyzeStereo(ring).reports.find(r=>r.id===root2.id);
  assert.equal(k.ranked.reason,null);
  const all=tree=>[tree,...tree.children.flatMap(all)];
  assert.ok(k.ranked.ligands.some(e=>all(e.trees[0]).some(n=>n.duplicate==='cycle'&&n.duplicateDepth===0)));
});

test('deuterium outranks hydrogen only after constitutional equality',()=>{
  const d=blank(),a=add(d,'C',0,0);
  link(d,a,add(d,'O',0,-42),1,'up');
  link(d,a,add(d,'C',42,17));
  link(d,a,add(d,'H',-42,17,{isotope:2}));
  const r=analyzeStereo(d).reports.find(x=>x.id===a.id);
  assert.ok(r.projection);
  assert.deepEqual(r.ranked.ligands.map(e=>[e.atom?.el??'H',e.atom?.isotope??null]),[['O',null],['C',null],['H',2],['H',null]]);
  assert.equal(r.ranked.comparisons.at(-1).rule,'2');
});

test('alkene geometry is relative to the branch of rank 1 at each end',()=>{
  const d=blank(),a=add(d,'C',0,0),b=add(d,'C',45,0);
  const e=link(d,a,b,2);
  link(d,a,add(d,'Cl',-26,-28));
  link(d,a,add(d,'F',-26,28));
  const br=add(d,'Br',75,28),carbon=add(d,'C',75,-28);
  link(d,b,br);link(d,b,carbon);
  let r=analyzeStereo(d).reports.find(r=>r.id===e.id);
  assert.equal(r.projection.descriptor,'E');
  assert.deepEqual(r.sides.map(s=>s.ranked.ligands[0].atom.el),['Cl','Br']);
  br.y=-28;carbon.y=28;
  r=analyzeStereo(d).reports.find(r=>r.id===e.id);
  assert.equal(r.projection.descriptor,'Z');
  br.y=0;
  assert.equal(analyzeStereo(d).reports.find(r=>r.id===e.id).reason,'geometry');
});

test('generated SMILES coordinates cannot silently assign E/Z and survive native and MOL round trips',()=>{
  const d=fromSmiles('CC=CC'),e=d.bonds.find(b=>b.order===2);
  assert.equal(analyzeStereo(d).reports.find(r=>r.id===e.id).reason,'unspecified');
  for(const copy of [validateDoc(d),fromMol(toMol(d)),fromMol(toV3000(d))]) {
    assert.equal(copy.bonds.find(b=>b.order===2).ezUnspecified,true);
    assert.equal(stereoDescriptors(copy).bonds.size,0);
  }
  delete e.ezUnspecified;
  assert.equal(stereoDescriptors(d).bonds.size,1);
});
