import test from 'node:test';
import assert from 'node:assert/strict';
import {plan} from './actions.mjs';

const atom={id:'a',kind:'atom'}, bond={id:'b',kind:'bond'}, item={id:'i',kind:'item'};
const selection=Object.freeze([atom,bond]);
const ids=result=>result.actions.map(a=>a.id);

test('cible extérieure seule, sélection initiale intacte',()=>{
  const result=plan({target:item,selection});
  assert.deepEqual(result.ids,['i']);
  assert.ok(ids(result).includes('graphicItemCommands'));
  assert.deepEqual(selection,[atom,bond]);
});
test('un membre du groupe et Maj+F10 conservent les mêmes objets',()=>{
  const group=plan({target:bond,selection});
  assert.deepEqual(group.ids,['a','b']);
  assert.deepEqual(plan({keyboard:true,selection}),group);
  assert.ok(!ids(group).includes('cycleBond'));
  assert.ok(ids(plan({target:bond})).includes('cycleBond'));
});
test('fond avec sélection et clavier sans sélection donnent le document',()=>{
  const result=plan({selection});
  assert.deepEqual(plan({keyboard:true}),result);
  assert.ok(ids(result).includes('save'));
  assert.ok(!ids(result).includes('removeSelection'));
});
test('saisie native et geste en cours restent hors menu',()=>{
  assert.equal(plan({target:atom,native:true}),null);
  assert.equal(plan({busy:true,selection}),null);
});
for(const [kind,action] of [['node','mountRotate'],['link','mountConnected'],['guide','mountMechanicalGuide']]) {
  test('montage · '+kind,()=>{
    const target={kind,id:'p'};
    const result=plan({mount:true,target,available:key=>key!=='mountDelete'});
    assert.ok(ids(result).includes(action));
    assert.equal(result.actions.find(a=>a.id==='mountDelete').enabled,false);
    assert.deepEqual(plan({mount:true,target,protectedIds:new Set(['p'])}).actions,[]);
  });
}
test('aucune réduction silencieuse du groupe si un objet devient protégé',()=>{
  assert.equal(plan({selection,target:atom,protectedIds:new Set(['b'])}).reason,'protected');
});
