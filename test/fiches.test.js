import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bank,bankStatus,findReactions,reactionDrawing} from '../dist/reactionbank.js';
import {fromSmiles} from '../dist/formats.js';

const records=bank.filter(e=>!e.example);
test('Fiches · complètes, distinctes et insérables',()=>{
  assert.equal(bank.length,201);assert.equal(new Set(bank.map(e=>e.id)).size,201);assert.equal(records.length,189);
  for(const e of bank){
    for(const k of ['name','family','domain','mechanism','conditions','note']) assert(e[k],e.id+' '+k);
    const d=reactionDrawing(e);assert(d.items.length&&(!e.start||d.atoms.length),e.id);
    if(e.start) for(const smiles of [e.start,e.end]) assert(fromSmiles(smiles).atoms.length,e.id);
  }
  for(const e of records) assert.equal(reactionDrawing(e,false).items[0].text,e.equation);
});
test('Fiches · aucun bilan faux, et une équation ajustée partout où la formule est concrète',()=>{
  const states=records.map(e=>[e.id,bankStatus(e)]);
  assert.deepEqual(states.filter(([,s])=>s.includes('écart')),[]);
  assert.equal(states.filter(([,s])=>s==='Bilan éléments et charge vérifié').length,142);
  for(const e of records.filter(e=>['Couple acide-base','Couple rédox'].includes(e.family))) assert.match(bankStatus(e),/vérifié$/,e.id);
  // Les schémas généraux et les solides, notés (s), sont les seuls à échapper au calcul.
  const organic=records.filter(e=>e.domain==='Organique'&&/non vérifié/.test(bankStatus(e))).map(e=>e.id);
  assert.deepEqual(organic,['substitution','addition','elimination','glucose','nylon']);
});
test('Fiches · les précipitations, notées (s), sont ajustées aussi',()=>{
  for(const id of ['soude','potasse','agi','calcaire','solph','sollig','commun']) {
    const e=records.find(x=>x.id===id);assert.match(bankStatus({equation:e.equation.replaceAll('(s)','')}),/^Bilan/,id);
  }
});
test('Fiches · recherche, filtres et substrat',()=>{
  for(const [q,id] of [['Lindlar','lindlar'],['NaBH4 cetone','bhcet'],['carboglace','mgco2'],['saponification','savon'],['Diels Alder','diels'],['HO-','savon']])
    assert(findReactions(q).some(e=>e.id===id),q);
  assert.deepEqual(findReactions('inexistant'),[]);assert.equal(findReactions('bleu thymol 8,0')[0].id,'thymol2');
  assert(!findReactions('HO-').some(e=>e.id==='fischer'));
  const found=findReactions('ester',{domain:'Organique',mechanism:'Hydrolyse'},fromSmiles('CCCOC(=O)C')).map(e=>e.id);
  assert(found.includes('savon')&&!found.includes('baseamide'));assert(!findReactions('Lindlar',{},fromSmiles('C')).length);
});
test('Fiches · potentiels standard rangés du plus réducteur au plus oxydant',()=>{
  const values=records.filter(e=>e.family==='Couple rédox').map(e=>Number(e.conditions.match(/≈ ([−\d,]+)/)[1].replace('−','-').replace(',','.')));
  assert.equal(values.length,32);assert.deepEqual(values,[...values].sort((a,b)=>a-b));
});
test('Fiches · plus aucun renvoi aux livres dans le programme',()=>{
  for(const name of ['reactionbank','organic','app','commandes']) assert.doesNotMatch(readFileSync(new URL('../dist/'+name+'.js',import.meta.url),'utf8'),/Formulaire PCSI|McMurry|OpenStax/);
});
