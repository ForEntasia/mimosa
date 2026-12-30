import test from 'node:test';
import assert from 'node:assert/strict';
import {sortStudies,circuitReadings,readingSenses} from '../dist/etudes.js';
import {explainedMountTemplates} from '../dist/mountlibrary.js';
import {instantiateMount,blankMount,validateMount} from '../dist/mounts.js';

const names=['Calculer U et I…','Théorèmes de circuits…','Bode et échelon…','Fourier et échantillonnage…','Équations différentielles…','ALI du schéma…','Électronique non linéaire…','Inventaire du montage'];
const entries=[['Divers',names.slice(0,4).map(n=>[n,()=>{}])],...names.slice(4).map(n=>[n,()=>{}])];
const load=name=>{let n=0;return instantiateMount(explainedMountTemplates('physics').find(t=>t.name===name),()=>'n'+(++n),'physics');};
const why=d=>Object.fromEntries(sortStudies(entries,d).flatMap(g=>g.list).map(s=>[s.name.replace('…',''),s.why]));
test('M36 · chaque commande reste, rangée par thème',()=>{
  const groups=sortStudies(entries,blankMount('physics'));
  assert.deepEqual(groups.map(g=>g.name),['Lois','Temps','Fréquence','Électronique','Autres']);
  assert.deepEqual(groups.flatMap(g=>g.list.map(s=>s.name)).sort(),[...names].sort());
});
test('M36 · une étude grise dit ce qui manque',()=>{
  const empty=why(blankMount('physics')),divider=why(load('Diviseur de tension')),rlc=why(load('Circuit RLC série'));
  assert.match(empty['Calculer U et I'],/pas encore de circuit/);assert.equal(empty['Fourier et échantillonnage'],'');
  assert.equal(divider['Calculer U et I'],'');assert.match(divider['Bode et échelon'],/ne dépend pas/);assert.match(divider['Équations différentielles'],/condensateur ou une bobine/);
  assert.equal(rlc['Équations différentielles'],'');assert.equal(rlc['Bode et échelon'],'');assert.match(rlc['ALI du schéma'],/pas d’ALI/);
  const [law]=sortStudies(entries,load('Diviseur de tension'));assert.equal(law.list[0].name,'Calculer U et I…');
});
const values=(d,list)=>({...d,nodes:d.nodes.map(n=>({...n,value:list[n.label]??n.value}))});
test('M36 · U et I du diviseur, conventions et bilan de puissance',()=>{
  const d=values(load('Diviseur de tension'),{E:'12 V','R₁':'1 kΩ','R₂':'2 kΩ'});
  for(const rule of ['usual','receiver']) {
    const shown=validateMount({...d,readings:{hz:0},nodes:readingSenses(d,{rule})}),read=circuitReadings(shown).values;
    const of=label=>shown.nodes.find(n=>n.label===label),get=label=>read.get(of(label).id);
    assert.equal(shown.readings.hz,0);
    assert.deepEqual([get('R₁').u,get('R₂').u,get('E').u],['4 V','8 V','12 V']);
    // La source fournit : courant positif en convention générateur, négatif en récepteur.
    assert.equal(get('E').i,rule==='usual'?'4 mA':'−4 mA');
    for(const label of ['R₁','R₂']) assert.equal(of(label).sense[0],of(label).sense[1]);
    assert.equal(of('E').sense[0]===of('E').sense[1],rule==='receiver');
  }
});
test('M36 · sans valeur, une raison ; et les flèches déjà posées sont respectées',()=>{
  const d=load('Diviseur de tension'),empty={...d,readings:{hz:0},nodes:d.nodes.map(({value,...n})=>n)};
  assert.match(circuitReadings(empty).error,/renseigner une valeur/);
  const set=values(d,{E:'12 V','R₁':'1 kΩ','R₂':'2 kΩ'}),fixed={...set,nodes:set.nodes.map(n=>n.label==='R₁'?{...n,sense:[-1,1]}:n)};
  assert.deepEqual(readingSenses(fixed,{rule:'keep'}).find(n=>n.label==='R₁').sense,[-1,1]);
  assert.equal(circuitReadings(fixed),null);assert.equal(validateMount({...d,readings:{hz:-1}}).readings,undefined);
});
