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

import {readFileSync} from 'node:fs';
import {icon} from '../dist/icons.js';
import {labelToolbar} from '../dist/commandes.js';

test('M23 · les boutons de fonctions distinctes ont des pictogrammes distincts',()=>{
  const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
  const buttons=new Map();
  for(const [tag,id] of html.matchAll(/<button\b[^>]*\bid="([^"]+)"[^>]*>/g)) {
    buttons.set(id,{dataset:{icon:tag.match(/data-icon="([^"]+)"/)?.[1]},setAttribute(){}});
  }
  const ids=['settings','palette','commands','analysisTab','grid','mountMode','toggleSymbols',
    'periodicButton','plus','mountUseTemplate','addPage','pageSettings','new','mountConnect','export','mountTikz'];
  const pictures=()=>ids.map(id=>{
    const image=icon(buttons.get(id).dataset.icon);
    assert.notEqual(image,icon(''),id);
    return image;
  });
  const initial=pictures();
  assert.equal(new Set(initial).size,ids.length);
  labelToolbar(id=>buttons.get(id));
  assert.deepEqual(pictures(),initial);
  assert.deepEqual(initial.slice(0,3),['gear','magnifier','transform'].map(icon));
});
