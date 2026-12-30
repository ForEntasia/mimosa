import test from 'node:test';
import assert from 'node:assert/strict';
import {commandKeys,commandEntry} from '../dist/registre.js';
import {organizeMenus} from '../dist/navigation.js';

test('chaque commande du registre a une clé unique',()=>{
  assert.equal(new Set(commandKeys).size,commandKeys.length);
  assert.equal(commandEntry('✓ Calculer U et I…').key,'circuit.solve');
  assert.equal(commandEntry('Résistance'),null);
});
test('les deux mésoméries restent distinctes et les renvois ne doublent pas une commande',()=>{
  const full=()=>1,simple=()=>2,balance=()=>3,only=()=>4;
  const menus=new Map(organizeMenus([
    ['Outils',[['Structures',[['Formes mésomères…',full],['Mésomérie simplifiée…',simple]]],['Réactions',[['Bilan et réactif limitant…',balance]]]]],
    ['Extensions',[['Calculateur de réaction…',balance],['Autre calcul…',only]]]
  ],false,()=>{}));
  const leaves=list=>list.flatMap(([name,action])=>Array.isArray(action)?leaves(action):[[name,action]]);
  const actions=leaves(menus.get('Calculer')).map(([,action])=>action);
  for(const action of [full,simple,balance,only]) assert.equal(actions.filter(a=>a===action).length,1);
});
test('écrire U et I se trouve dans Calculer et dans Insérer',()=>{
  const write=()=>1,menus=new Map(organizeMenus([['Électricité',[['Écrire U et I sur le schéma…',write]]]],false,()=>{}));
  assert.equal(menus.get('Calculer')[0][1],write);
  assert.equal(menus.get('Insérer')[0][1][0][1],write);
});
