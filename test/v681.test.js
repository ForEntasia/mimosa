import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bank,findReactions,reactionDrawing} from '../dist/reactionbank.js';

const records=bank.filter(e=>e.pages.length);
test('Inventaire indépendant par fiche et page imprimée',()=>{
  const expected=new Map();
  for(const row of readFileSync(new URL('../reports/v68.1/inventaire.txt',import.meta.url),'utf8').trim().split('\n')){
    const [pages,ids]=row.split(' | ');
    for(const id of ids.split(' ')){
      assert(!expected.has(id),id);
      expected.set(id,pages.split(' ').map(Number));
    }
  }
  assert.equal(new Set(bank.map(e=>e.id)).size,bank.length);
  assert.deepEqual(new Map(records.map(e=>[e.id,e.pages])),expected);
  assert.equal(bank.length-records.length,12);
});
test('Consultation et insertion de toutes les fiches',()=>{
  for(const e of bank){
    for(const k of ['name','family','domain','mechanism','conditions','note']) assert(e[k],e.id+' '+k);
    const d=reactionDrawing(e);
    assert(d.items.length && (!e.start||d.atoms.length),e.id);
    for(const p of e.pages) assert(findReactions(String(p)).includes(e));
  }
});
test('Filtres du formulaire',()=>{
  for(const [q,id] of [['Lindlar','lindlar'],['NaBH4 cetone','bhcet'],['CO2 301','mgco2'],['saponification','savon'],['Diels Alder','diels']])
    assert(findReactions(q).some(e=>e.id===id),q);
  assert.deepEqual(findReactions('inexistant'),[]);
});

import {fromSmiles} from '../dist/formats.js';
test('Filtre exact, recherche croisée et collection historique',()=>{
  const results=findReactions('ester',{domain:'Organique',mechanism:'Hydrolyse'},fromSmiles('CCOC(=O)C'));
  assert(results.some(e=>e.id==='savon'));
  assert(!results.some(e=>e.id==='baseamide'));
  assert.equal(findReactions('OpenStax').length,12);
  assert(!findReactions('Lindlar',{},fromSmiles('C')).length);
  for(const e of records) assert.equal(reactionDrawing(e,false).items[0].text,e.equation);
});

function inventory(side){
  const totals={charge:0};
  for(const term of side.split(' + ')){
    const [,count='1',formula,charge='',sign='']=term.match(/^(?:(\d+) )?([A-Za-z₀-₉]+)([²³]?)([⁺⁻]?)$/u);
    totals.charge+=Number(count)*Number(charge.normalize('NFKC')||1)*(sign==='⁺'?1:sign==='⁻'?-1:0);
    if(formula==='e') continue;
    for(const [,atom,n] of formula.normalize('NFKC').matchAll(/([A-Z][a-z]?)(\d*)/g))
      totals[atom]=(totals[atom]||0)+Number(count)*Number(n||1);
  }
  return totals;
}
test('Conservation des éléments et de la charge des couples acide-base et rédox',()=>{
  const couples=records.filter(e=>['Couple acide-base','Couple rédox'].includes(e.family));
  assert.equal(couples.filter(e=>e.pages.includes(386)).length,17);
  assert.equal(couples.filter(e=>e.pages.includes(387)).length,25);
  for(const e of couples){
    const [left,right]=e.equation.split(' ⇌ ');
    assert.deepEqual(inventory(left),inventory(right),e.id);
  }
});

test('Virages, provenance des modèles et signe des charges',()=>{
  const indicators=findReactions('388');
  assert.equal(indicators.length,7);
  assert.equal(new Set(indicators.map(e=>e.conditions)).size,7);
  assert(indicators.every(e=>e.derived));
  assert.equal(findReactions('bleu thymol 8,0')[0].id,'thymol2');
  assert(findReactions('HO-').some(e=>e.id==='savon'));
  assert(!findReactions('HO-').some(e=>e.id==='fischer'));
  assert(!findReactions('Cl-').some(e=>e.id==='thionyle'));
});

test('Bilans supplémentaires en solution, hydrogénation et aldolisation',()=>{
  for(const id of 'eau sulfurique sulfate nitrique chlorhydrique soude potasse ammoniaque bicarbonate agi calcaire rhodium aldol'.split(' ')){
    const [left,right]=records.find(e=>e.id===id).equation.replaceAll('(s)','').replaceAll('(OH)','OH').replaceAll('=','').split(/ [⇌→] /);
    assert.deepEqual(inventory(left),inventory(right),id);
  }
});
