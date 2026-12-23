import test from 'node:test';
import assert from 'node:assert/strict';
import {keepTabCopy,restoreTabCopy} from '../dist/filet.js';
function memory(entries=[],limit=Infinity) {
  const map=new Map(entries);
  return {map,get length() {return map.size;},key:i=>[...map.keys()][i]??null,getItem:k=>map.get(k)??null,removeItem:k=>map.delete(k),
    setItem(k,v) {if(v.length>limit) throw Error('quota');map.set(k,v);}};
}
const saved=[['mimosa-project-v3','projet'],['orbital-preferences-v1','réglages'],['autre-site','x']];
test('les données perdues au rechargement sont remises, et seulement celles de Mimosa',()=>{
  const local=memory(saved),tab=memory();
  keepTabCopy(local,tab);local.map.clear();
  assert.equal(restoreTabCopy(local,tab),2);
  assert.equal(local.getItem('mimosa-project-v3'),'projet');
  assert.equal(local.getItem('autre-site'),null);
  assert.equal(tab.length,0);
});
test('sans perte, le travail d’une autre fenêtre et les suppressions voulues sont respectés',()=>{
  const local=memory(saved),tab=memory();
  keepTabCopy(local,tab);
  local.setItem('mimosa-project-v3','plus récent');local.removeItem('orbital-preferences-v1');
  assert.equal(restoreTabCopy(local,tab),0);
  assert.equal(local.getItem('mimosa-project-v3'),'plus récent');
  assert.equal(local.getItem('orbital-preferences-v1'),null);
});
test('même après une perte, une donnée présente n’est jamais remplacée',()=>{
  const local=memory(saved),tab=memory();
  keepTabCopy(local,tab);local.map.clear();local.setItem('mimosa-project-v3','plus récent');
  restoreTabCopy(local,tab);
  assert.equal(local.getItem('mimosa-project-v3'),'plus récent');
});
test('si la place manque, le projet passe avant ses copies',()=>{
  const local=memory([...saved,['mimosa-project-v3-backup','b'.repeat(500)]]),tab=memory([],200);
  keepTabCopy(local,tab);local.map.clear();restoreTabCopy(local,tab);
  assert.equal(local.getItem('mimosa-project-v3'),'projet');
  keepTabCopy(memory([['mimosa-project-v3','p'.repeat(900)]]),tab);
  assert.equal(tab.length,0);
});
