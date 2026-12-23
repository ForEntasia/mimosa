import test from 'node:test';
import assert from 'node:assert/strict';
import {createShortcuts,mountKeys} from '../dist/raccourcis.js';

const memory=(start={})=>{const data={...start};return {data,getItem:k=>data[k]??null,setItem:(k,v)=>{data[k]=v;}};};
const id='mimosa-raccourcis-v1';
test('M60 · les lettres d’origine restent actives et les gestes communs partagent leurs touches',()=>{
  const keys=createShortcuts(memory(),{mount:mountKeys});
  for(const key of 'vhtfwredj') assert.equal(keys.canonical('mount',key),key);
  assert.equal(keys.canonical('mount','escape'),'escape');
  assert.equal(keys.rows('mount','optics').some(r=>r.key==='j'),false);
  assert.equal(keys.rows('mount','electric').some(r=>r.key==='j'),true);
});
test('M60 · deux commandes échangent leurs lettres, une touche prise est refusée sans rien changer',()=>{
  const store=memory(),keys=createShortcuts(store,{mount:mountKeys});
  keys.save('mount',{r:'e',e:'r'});
  assert.equal(keys.canonical('mount','e'),'r');assert.equal(keys.canonical('mount','r'),'e');
  assert.throws(()=>keys.save('mount',{w:'t'}),/La touche T est déjà prise/);
  assert.throws(()=>keys.save('mount',{w:'é'}),/lettre de A à Z/);
  assert.equal(keys.label('mount','r'),'E');
  keys.save('mount',{w:'x'});
  assert.equal(keys.canonical('mount','w'),'');
  assert.equal(createShortcuts(store,{mount:mountKeys}).canonical('mount','x'),'w');
});
test('M60 · un réglage abîmé ou un stockage refusé laisse les lettres d’origine',()=>{
  for(const value of ['{',JSON.stringify({mount:{w:'r'}}),'null'])
    assert.equal(createShortcuts(memory({[id]:value}),{mount:mountKeys}).canonical('mount','w'),'w');
  const refused={getItem(){throw Error();},setItem(){throw Error();}};
  assert.equal(createShortcuts(refused,{mount:mountKeys}).save('mount',{w:'x'}),false);
});
