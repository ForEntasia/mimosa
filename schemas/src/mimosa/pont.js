// Point d'entrée assemblé par build.mjs : ce que l'éditeur utilise de la partie physique de Mimosa.
export {mountSymbols,mountPort,mountExtent,mountBounds,mountLinkPath,mountAngle,instantiateMount,validateMount} from './mounts.js';
export {mountSymbolSvg,paintMount} from './mountview.js';
import {explainedMountTemplates,physicsSymbolGroups,physicsSections} from './mountlibrary.js';
import {studies} from './studies.js';
import {numberCircuit} from './electric.js';
import {solveMeasured} from './measured.js';
import {solveCircuit,circuitSolutionText,supportsCircuitModel} from './circuitsolve.js';
import {fourierDialog} from './fourier.js';
import {generatorDialog} from './generator.js';
import {scopeDialog} from './oscilloscope.js';
import {simulationDialog} from './simulation.js';
import {energyDialog} from './energy.js';
import {transientDialog} from './transient.js';
import {lessonDialog} from './lesson.js';
import {theoremDialog} from './theorems.js';
import {stabilityDialog} from './stability.js';
import {bodeDialog} from './bode.js';
import {digitalDialog} from './digital.js';
import {nonlinearDialog} from './nonlinear.js';
import {ampNetworkDialog} from './ampnetwork.js';
import {amplifierDialog} from './analog.js';
import {opticSources,catalogProvenance} from './opticassets.js';
import {scientificArt} from './scientificcatalog.js';
import {opticalStudies,studyDefaults,diffractionParts,resolveOpticalStudy} from './optics.js';
export {opticalStudies,diffractionParts,resolveOpticalStudy,physicsSymbolGroups,physicsSections,numberCircuit,solveCircuit,solveMeasured,supportsCircuitModel};
export const source=key=>scientificArt.get(key)??catalogProvenance(key)??opticSources[key]??null;
export function bank(){const t=explainedMountTemplates('physics'),names=new Set(t.map(x=>x.name));return [...Object.entries(opticalStudies).map(([key,m])=>({name:m.title,category:'Études d’optique à régler',nodes:[['opticStudy',0,0,0,'',{study:{key,params:studyDefaults(key)}}]],links:[]})),...t,...studies(t).filter(s=>!names.has(s.name))];}
export const texte=(d,regime)=>circuitSolutionText(solveCircuit(d,{regime}));
function solveDialog(d,modal,byId,el){
  const {networks}=numberCircuit(d);
  const result=el('pre','');result.className='symbolic-result';
  const reference=networks.some(n=>n.number==='0')?'<p>Masse du schéma · 0 V</p>':
    '<label>Référence (0 V)<select name="reference"><option value="">Automatique</option>'+networks.map(n=>'<option>'+n.number+'</option>').join('')+'</select></label>';
  const show=(regime,ref)=>{try{result.textContent=circuitSolutionText(solveCircuit(d,{regime,reference:ref}));}catch(e){result.textContent=e.message;}};
  modal('Calcul symbolique du circuit','<label>Régime<select name="regime"><option value="laplace">Laplace / sinusoïdal</option><option value="dc">Continu établi</option></select></label>'+reference,
    data=>{show(data.get('regime'),data.get('reference'));return false;},'Calculer');
  byId('dialogBody').append(result);show('laplace');
}
// [nom, à quoi ça sert, circuit nécessaire, ouverture]
export const tools=[
  ['Calcul symbolique','Tensions, courants et fonctions de transfert, en littéral.',1,(d,s,m,b,el,t)=>solveDialog(d,m,b,el)],
  ['Diagramme de Bode','Gain, phase et réponse à un échelon.',1,(d,s,m,b)=>bodeDialog(d,m,b)],
  ['Simulation','Valeurs en continu ou en sinusoïdal.',1,(d,s,m,b,el,t)=>simulationDialog(d,m,b,el,t)],
  ['Oscilloscope','Tensions en fonction du temps, sur deux voies ou plus.',1,(d,s,m,b,el,t)=>scopeDialog(d,m,b,el,t)],
  ['Régime transitoire','Charge, décharge, réponse après fermeture de K.',1,(d,s,m,b,el)=>transientDialog(d,m,b,el)],
  ['Puissances et énergie','Bilan de puissance de chaque dipôle.',1,(d,s,m,b,el,t)=>energyDialog(d,m,b,el,t)],
  ['Théorèmes','Thévenin, Norton, superposition, triangle-étoile.',1,(d,s,m,b,el,t)=>theoremDialog(d,s,m,b,el,t)],
  ['Résolution rédigée','Les étapes du calcul, prêtes à recopier.',1,(d,s,m,b,el,t,save)=>lessonDialog(d,s,m,b,el,t,save)],
  ['Circuit à diodes et transistors','Point de fonctionnement et caractéristique.',1,(d,s,m,b,el,t)=>nonlinearDialog(d,m,b,t)],
  ['Montage à plusieurs ALI','Régime linéaire et saturation.',1,(d,s,m,b,el,t)=>ampNetworkDialog(d,m,b,t)],
  ['Logique numérique','Table de vérité et chronogramme.',0,(d,s,m,b)=>digitalDialog(d,m,b)],
  ['Générateur (GBF)','Signal, spectre et branchement.',0,(d,s,m,b,el,t)=>generatorDialog(d,m,b,t)],
  ['Fourier','Spectre d’un signal, repliement.',0,(d,s,m,b)=>fourierDialog(m,b)],
  ['Stabilité','Pôles, Nyquist et marges.',0,(d,s,m,b)=>stabilityDialog(m,b)],
  ['ALI usuels','Montages types et leurs formules.',0,(d,s,m,b)=>amplifierDialog(m,b,'')]
];
