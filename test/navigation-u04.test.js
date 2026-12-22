import test from 'node:test';
import assert from 'node:assert/strict';
import {organizeMenus} from '../dist/navigation.js';

const labels=['Fichier','Édition','Affichage','Insérer','Modifier','Calculer','Pages','Aide'];
const commands=Array.from({length:40},(_,i)=>['Page '+(i+1),()=>i]);
const source=[['Pages',[['Aller à la page',commands]]],['Électricité',[['Calculer U et I…',()=>42],['Numéroter les nœuds',()=>1]]]];
test('M10 · quarante pages, deux niveaux, douze entrées et aucune action perdue',()=>{
  const menus=organizeMenus(source,false,()=>{});
  assert.deepEqual(menus.map(m=>m[0]),labels);
  const actions=[];
  function walk(entries,depth){
    assert.ok(depth<3&&entries.length<=12);
    for(const [,action] of entries) if(Array.isArray(action)) walk(action,depth+1);else actions.push(action);
  }
  for(const [,entries] of menus) walk(entries,1);
  for(const [,fn] of commands) assert.ok(actions.includes(fn));
  assert.equal(menus[5][1][0][1](),42);
  assert.equal(menus[4][1][0][1](),1);
});
test('M24 · accès au mode complet depuis chaque menu simplifié',()=>{
  let called=false;
  for(const [,entries] of organizeMenus(source,true,()=>{called=true;})){
    assert.equal(entries.at(-1)[0],'Voir tous les outils');
    entries.at(-1)[1]();
    assert.ok(called);called=false;
  }
});
