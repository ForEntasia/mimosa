import {modelFor} from './nonideal.js';
import {solvableParts} from './circuitsolve.js';
import {solveMeasured,electricalReading} from './measured.js';
import {seriesLoop} from './transient.js';
import {numberCircuit} from './electric.js';

// M36 : les études d’électricité, rangées comme en cours. Chaque règle rend '' si l’étude convient, sinon ce qui manque.
const drawn=new Set(['earth','junction','node','corner','netLabel']);
const type=n=>modelFor(n.key)?.type,has=(d,...types)=>d.nodes.some(n=>types.includes(type(n)));
const active=n=>['npn','pnp','mos','nmos','pmos','zener'].includes(n.key)||type(n)==='diode';
const unwired=d=>numberCircuit(d).networks.length?'':'Il n’y a pas encore de circuit sur la feuille.';
const linear=d=>unwired(d)||(solvableParts(d.nodes.map(n=>n.key))?'':d.nodes.some(active)?'Un composant n’est pas linéaire : utilise « Électronique non linéaire ».':
  'Un composant du schéma n’a pas de modèle de calcul.');
const source=d=>has(d,'V','I')?'':'Il manque une source.';
const free=()=>'';
const reason=(...rules)=>d=>{for(const rule of rules) {const text=rule(d);if(text) return text;}return '';};
export const studyGroups=['Lois','Temps','Fréquence','Électronique','Autres'];
// nom affiché sans points de suspension, groupe, règle, outil utilisable sans circuit
const rules=[
  ['Calculer U et I','Lois',reason(linear,source)],
  ['Écrire U et I sur le schéma','Lois',reason(unwired,d=>d.nodes.every(n=>drawn.has(n.key)||modelFor(n.key))?'':'Un composant du schéma n’a pas de modèle de calcul.',source)],
  ['Résolution pédagogique','Lois',reason(linear,source)],
  ['Théorèmes de circuits','Lois',reason(linear,source)],
  ['Puissances et énergie','Lois',reason(unwired,d=>has(d,'amp')?'Les alimentations de l’ALI ne sont pas modélisées.':'',source)],
  ['Modèles idéaux et réels','Lois',reason(unwired)],
  ['Équations différentielles','Temps',reason(unwired,d=>has(d,'C','L')?'':'Il manque un condensateur ou une bobine.',d=>{try {seriesLoop(d);return '';} catch {return 'Il faut une seule boucle série : une source, R, puis L ou C.';}})],
  ['Simulation temporelle','Temps',reason(unwired,d=>has(d,'C','L')?'':'Il manque un condensateur ou une bobine.',d=>has(d,'amp','diode')||d.nodes.some(active)?'Réservée aux circuits R, L, C, sources constantes et interrupteurs.':'')],
  ['Oscilloscope virtuel','Temps',reason(unwired)],
  ['Générateur','Temps',free,true],
  ['Bode et échelon','Fréquence',reason(linear,d=>has(d,'V')?'':'Il manque une source de tension ou une borne d’entrée.',d=>has(d,'C','L')?'':'Sans condensateur ni bobine, le gain ne dépend pas de la fréquence.')],
  ['Fourier et échantillonnage','Fréquence',free,true],
  ['Stabilité','Fréquence',free,true],
  ['ALI du schéma','Électronique',d=>d.nodes.some(n=>type(n)==='amp'||n.key==='opampPower')?'':'Il n’y a pas d’ALI sur le schéma.'],
  ['Électronique non linéaire','Électronique',d=>!d.nodes.some(active)?'Il manque une diode, un transistor NPN ou un MOS.':d.nodes.some(n=>n.key==='terminalIn')?'':'Il manque une borne d’entrée.'],
  ['Étudier un ALI','Électronique',free,true],
  ['Électronique numérique','Électronique',free,true]
];
const plain=text=>text.replace(/^✓ /,'').replace(/…$/,'').trim();
// Range les commandes du menu Calculer : celles qui conviennent d’abord, les outils libres ensuite, puis les autres avec leur raison.
export function sortStudies(entries,drawing) {
  const groups=new Map(studyGroups.map(name=>[name,[]]));
  const walk=list=>{for(const [name,action] of list) {
    if(Array.isArray(action)) {walk(action);continue;}
    const rule=rules.find(([title])=>title===plain(name));
    let why='';
    try {why=rule?rule[2](drawing):'';} catch(error) {why=error.message;}
    groups.get(rule?.[1]??'Autres').push({name,action,why,rank:why?2:rule?.[3]?1:0,order:rule?rules.indexOf(rule):99});
  }};
  walk(entries);
  return [...groups].filter(([,list])=>list.length).map(([name,list])=>({name,list:list.sort((a,b)=>a.rank-b.rank||a.order-b.order)}));
}

// U et I écrits près des flèches. Le résultat dépend du circuit, pas de la place des pièces : il est gardé pendant un glissement.
const kept=new Map();
export function circuitReadings(data) {
  if(!data.readings) return null;
  const key=JSON.stringify([data.readings,data.nodes.map(n=>[n.id,n.key,n.value,n.label,n.sense,n.state]),data.links.map(l=>[l.a,l.b,l.mark])]);
  if(kept.has(key)) return kept.get(key);
  let result;
  try {
    const {hz}=data.readings;
    result={values:new Map(solveMeasured(data,{hz}).values.map(row=>[row.id,{u:electricalReading(row.u,'V'),i:electricalReading(row.i,'A')}]))};
  } catch(error) {result={values:new Map(),error:error.message};}
  if(kept.size>=16) kept.delete(kept.keys().next().value);
  kept.set(key,result);
  return result;
}
// Sens des flèches de chaque dipôle. « usual » : générateur pour les sources, récepteur pour le reste.
export function readingSenses(data,{hz=0,rule='usual'}={}) {
  const values=new Map(solveMeasured({...data,nodes:data.nodes.map(({sense,...n})=>n)},{hz}).values.map(row=>[row.id,row]));
  return data.nodes.map(n=>{
    const row=values.get(n.id),kind=type(n);
    if(!row||kind==='amp'||['meter','wire','ammeter','open'].includes(kind)||['terminalIn','rail','refV'].includes(n.key)) return n;
    if(rule==='keep'&&n.sense) return n;
    // La tension affichée est positive quand c’est possible ; le courant suit la convention choisie.
    const u=hz||row.u>=0?1:-1,generator=['V','I'].includes(kind)&&rule!=='receiver';
    return {...n,sense:[u,generator?-u:u]};
  });
}
