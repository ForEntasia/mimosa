import test from 'node:test';
import assert from 'node:assert/strict';
import {createJournal,describeChange} from '../dist/historique.js';
import {validateDoc,shapeNames} from '../dist/model.js';
import {mountSymbols} from '../dist/mounts.js';

const names={symbolName:key=>mountSymbols.get(key).name,shapeName:key=>shapeNames[key]};
const base={version:1,title:'t',atoms:[],bonds:[],items:[]},R=(id,x,extra={})=>({id,key:'resistor',x,y:0,turn:0,label:'R'+id,...extra});
const circuit=(nodes,links=[],more={})=>validateDoc({...base,items:[{id:'m',type:'shape',style:'physics',x:0,y:0,x2:9,y2:9,mount:{domain:'physics',subject:'electric',nodes,links,...more}}]});
const say=(a,b)=>describeChange(a,b,names);

test('M75 · un seul ordre entre les pages et les schémas de cours',()=>{
  const j=createJournal();
  for(const [page,kind] of [['1','doc'],['2','doc'],['2','schema'],['1','doc']]) j.add({page,kind});
  const seen=[];while(j.next(false)) {const e=j.move(false);seen.push(e.page+e.kind);}
  assert.deepEqual(seen,['1doc','2schema','2doc','1doc']);
  assert.deepEqual([j.move(true).page,j.move(true).page],['1','2']);
  j.add({page:'3',kind:'doc'});assert.equal(j.next(true),undefined);
});
test('M75 · rang, oubli du plus ancien état et page supprimée',()=>{
  const j=createJournal();for(const page of ['1','1','2','1']) j.add({page,kind:'doc'});
  assert.deepEqual(j.list(false).map(e=>j.rank(e,false)),[0,0,1,2]);
  j.trim('1','doc');assert.deepEqual(j.list(false).map(e=>e.page),['1','2','1']);
  j.forget('1');assert.deepEqual(j.list(false).map(e=>e.page),['2']);
  const small=createJournal(3);for(let i=0;i<9;i++) small.add({page:String(i),kind:'doc'});
  assert.deepEqual(small.list(false).map(e=>e.page),['8','7','6']);
});
test('M32 · l’action porte un nom',()=>{
  const one=circuit([R('1',0)]),two=circuit([R('1',0),R('2',120)]),wire=[{id:'f',a:{id:'1',port:1},b:{id:'2',port:0}}];
  assert.equal(say(base,one),'poser Résistance R1');assert.equal(say(one,base),'supprimer Résistance R1');
  assert.equal(say(two,circuit([R('1',0),R('2',120)],wire)),'relier');
  assert.equal(say(circuit([R('1',0),R('2',120)],wire),two),'supprimer une liaison');
  assert.equal(say(circuit([R('1',0),R('2',120)],wire),circuit([R('1',0),R('2',150)],wire)),'déplacer Résistance R2');
  assert.equal(say(one,circuit([R('1',0,{turn:1})])),'tourner Résistance R1');
  assert.equal(say(one,circuit([R('1',0,{paint:{color:'#aa0000',weight:1,opacity:1,scale:1}})])),'changer la couleur de Résistance R1');
  assert.equal(say(one,circuit([{...R('1',0),label:'Rx'}])),'renommer Résistance Rx');
  assert.equal(say(two,circuit([R('1',12),R('2',132)])),'déplacer 2 objets');
  assert.equal(say(base,validateDoc({...base,atoms:[{id:'a',x:0,y:0,el:'O',charge:0}]})),'poser atome O');
  assert.equal(say(base,{...base,title:'u'}),'renommer la page');
});
