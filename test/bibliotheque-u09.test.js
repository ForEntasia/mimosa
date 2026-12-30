import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeEntries,findCards,libraryUses} from '../dist/bibliotheque.js';
import {explainedMountTemplates} from '../dist/mountlibrary.js';
import {instantiateMount} from '../dist/mounts.js';
import {solvableParts,solveCircuit} from '../dist/circuitsolve.js';

const entry=(name,more)=>({name,type:'Modèles',kind:'Montage',subject:'electric',run() {},...more});
test('M25 · les usages réunissent ceux des deux versions d’un modèle, sans en perdre',()=>{
  const cards=mergeEntries([entry('Diviseur',{uses:['Dessin','Calcul']}),entry('Diviseur',{kind:'Schéma de cours'}),entry('Pont',{uses:['Dessin','Calcul','TP']}),entry('Poulie')]);
  const names=use=>findCards(cards,{type:'Modèles',use}).map(c=>c.name);
  assert.deepEqual(libraryUses.map(names),[['Diviseur','Pont','Poulie'],['Diviseur','Pont'],['Pont']]);
  assert.equal(cards[0].variants.length,2);
});
test('M25 · seuls quatre comparateurs ont tous leurs composants sans se résoudre',()=>{
  const said=explainedMountTemplates('physics').filter(t=>t.electrical&&solvableParts(t.nodes.map(n=>n[0])));
  assert.ok(said.length>50,String(said.length));
  const failed=said.filter(t=>{let n=0;try {return !solveCircuit(instantiateMount(t,()=>String(++n),'physics'),{regime:'laplace'});} catch {return true;}}).map(t=>t.name);
  assert.equal(failed.length,4);assert.ok(failed.every(name=>/comparateur|Schmitt/.test(name)),failed.join());
});
