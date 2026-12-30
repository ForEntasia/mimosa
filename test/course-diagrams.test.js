import test from 'node:test';
import assert from 'node:assert/strict';
import {prepaSchemas,prepaChapters,bubble,eutectic,pourbaix,metalSpecies,ellingham,cyclePath,drag} from '../dist/prepaschemas.js';
import {validateDoc,components} from '../dist/model.js';
import {fromSmiles} from '../dist/formats.js';
import {matchGraph} from '../dist/catalog.js';
import {correctQuery,findCards,mergeEntries} from '../dist/bibliotheque.js';
import {transform,transformations,nextStep} from '../dist/transformations.js';
import {reactionTypes,generalPlan,typeDrawing} from '../dist/reactiontypes.js';

test('les schémas types se dessinent et portent un nom unique',()=>{
  assert.ok(prepaSchemas.length>=80);assert.equal(prepaChapters.length,13);
  assert.equal(new Set(prepaSchemas.map(s=>s.name)).size,prepaSchemas.length);
  for(const s of prepaSchemas) {
    const d=validateDoc(s.create());
    assert.ok(d.atoms.length+d.items.length>0,s.name);
    for(const e of [...d.atoms,...d.items]) assert.ok(Number.isFinite(e.x)&&Number.isFinite(e.y),s.name);
  }
});
test('frontières des diagrammes potentiel-pH',()=>{
  const edges=(key,a,b)=>{
    const zones=pourbaix(metalSpecies(key)),find=n=>zones.find(z=>z.label.startsWith(n)).zone;
    return find(a).filter(p=>find(b).some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<1e-6));
  };
  for(const [x] of edges('fer','Fe²⁺','Fe(OH)₂')) assert.ok(Math.abs(x-7.45)<.02,x);
  for(const [x] of edges('fer','Fe³⁺','Fe(OH)₃')) assert.ok(Math.abs(x-2)<.02,x);
  for(const [,e] of edges('fer','Fe²⁺','Fe³⁺')) assert.ok(Math.abs(e-.77)<.01,e);
  for(const [,e] of edges('fer','Fe (s)','Fe²⁺')) assert.ok(Math.abs(e+.5)<.01,e);
  for(const [x] of edges('zinc','Zn²⁺','Zn(OH)₂')) assert.ok(Math.abs(x-6.5)<.02,x);
});
test('mélanges, oxydes, cycles et chute',()=>{
  const mix={first:[30800,353.25],second:[33200,383.8]};
  assert.ok(Math.abs(bubble(1,mix).T-353.25)<.1&&Math.abs(bubble(0,mix).T-383.8)<.1);
  for(const x of [.2,.5,.8]) assert.ok(bubble(x,mix).y>x);
  const e=eutectic([11000,544],[6200,594]);assert.ok(e.T<544&&e.x>0&&e.x<1);
  // Carboréduction de FeO par C : inversion vers 1020 K.
  assert.ok(ellingham('CO',900)>ellingham('Fe',900)&&ellingham('CO',1100)<ellingham('Fe',1100));
  const cycle=cyclePath([1,1],[['isotherme',2],['isochore',.25],['isotherme',1],['isochore',1]]).at(-1).points.at(-1);
  assert.ok(Math.hypot(cycle[0]-1,cycle[1]-1)<1e-9);
  const free=drag(Math.PI/4,0).at(-1)[0],slow=drag(Math.PI/4,1).at(-1)[0];assert.ok(Math.abs(free-1)<.02&&slow<free);
});
const same=(doc,smiles)=>{
  const a=components({...doc,items:[]}),b=components(fromSmiles(smiles));
  return a.length===b.length&&b.every(y=>a.some(x=>x.atoms.length===y.atoms.length&&x.bonds.length===y.bonds.length&&matchGraph(x,y,true)));
};
const product=(smiles,name,minor=false)=>transform(fromSmiles(smiles)).filter(r=>r.rule.name===name&&r.minor===minor)[0]?.product;
test('transformer sa molécule donne le produit attendu',()=>{
  for(const [from,name,to] of [
    ['CCC(C)O','Oxydation en cétone','CCC(C)=O'],['CCC(C)O','Déshydratation','CC=CC'],['CCCO','Bromation par HBr','CCCBr'],['CCCBr','Organomagnésien','CCC[Mg]Br'],['CCC[Mg]Br','Carboxylation','CCCC(=O)O'],
    ['CC=C(C)C','Hydratation acide','CCC(C)(C)O'],['CC=C(C)C','Hydroboration-oxydation','CC(O)C(C)C'],['CC=C(C)C','Coupure oxydante','CC=O.CC(C)=O'],['CCC(=O)OC','Saponification','CCC(=O)[O-]'],
    ['CCC(=O)OC','Double addition de CH₃MgBr','CCC(C)(C)O'],['CC(=O)O','Estérification de Fischer','CC(=O)OCC'],['O=C1CCCCC1','Réduction par NaBH₄','OC1CCCCC1'],['CC(=O)NC','Hydrolyse de l’amide','CC(=O)O'],
    ['CCCC#N','Réduction du nitrile','CCCCN'],['CC(C)(C)Br','Hydrolyse SN1','CC(C)(C)O']])
    assert.ok(same(product(from,name),to),from+' '+name);
  // Ce qui ne réagit pas ne doit pas être proposé.
  const names=s=>transform(fromSmiles(s)).map(r=>r.rule.name);
  assert.deepEqual(names('Oc1ccccc1'),[]);assert.ok(!names('CC(C)(C)O').some(n=>n.startsWith('Oxydation')));assert.ok(!names('CC(=O)O').includes('Réduction par NaBH₄'));
  assert.ok(!names('CC(C)(C)Br').includes('Substitution par CN⁻'));assert.ok(!names('CCC(=O)OC').includes('Alkylation de l’énolate'));
  for(const s of ['CC(=O)c1ccccc1','OC1CCC=CC1','CC#CC','CCOS(=O)(=O)c1ccc(C)cc1']) for(const r of transform(fromSmiles(s))) {
    const d=validateDoc(nextStep(r,{x:0,y:0,w:50,h:50}));
    d.atoms.forEach((a,i)=>d.atoms.slice(i+1).forEach(b=>assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>12,s+' '+r.rule.name)));
  }
  assert.ok(transformations.length>=60);
});
test('la version R garde autant de R de chaque côté',()=>{
  const list=reactionTypes.filter(generalPlan);assert.ok(list.length>=60);
  for(const e of list) {
    const plan=generalPlan(e),total=key=>{const n={};e[key].forEach((s,i)=>plan[key][i].forEach(c=>{n[c.n]=(n[c.n]??0)+s.count;}));return n;};
    assert.deepEqual(total('left'),total('right'),e.name);
    assert.ok(validateDoc(typeDrawing(e,{general:true})).atoms.some(a=>a.displayLabel==='R'),e.name);
  }
});
test('la recherche corrige une faute et classe les mots entiers d’abord',()=>{
  const row=(name,type='Molécules')=>({name,words:'',type,kind:type,subject:'chemistry',run() {}});
  const cards=mergeEntries([row('Aldolisation'),row('Acide valinique'),row('ALI non inverseur','Modèles'),row('Chaise','Outils')]);
  assert.equal(correctQuery(cards,'aldolisatoin'),'aldolisation');
  assert.equal(findCards(cards,{query:'ALI',type:'Tout'})[0].name,'ALI non inverseur');
  assert.ok(!findCards(cards,{query:'',type:'Tout'}).some(c=>c.type==='Outils'));
  assert.equal(findCards(cards,{query:'chaise',type:'Tout'}).length,1);
});
