// Exemples reproductibles pour la revue de chimie, sans accès réseau.
import {fromSmiles,fromSdf,toSdf,toMol} from '../dist/formats.js';
import {analyze} from '../dist/model.js';
import {functionalGroups,detailedAnalysis} from '../dist/chemistry.js';
import {formulaSpecies} from '../dist/reactions.js';
import {readSdfCollection} from '../dist/discovery.js';
import {checkDrawing} from '../dist/inspection.js';
import {spatialCoordinates} from '../dist/spatial.js';
import {systematicName} from '../dist/nomenclature.js';
import {generateResonance} from '../dist/resonance.js';
import {physicalNmr} from '../dist/spectral.js';
import {kineticStudy} from '../dist/workbench.js';
import {huckel} from '../dist/huckel.js';
function probe(key,run){
  try{console.log(key,JSON.stringify(run()));}
  catch(error){console.log(key,error.message);}
}
for(const input of ['MgBr⁻','Fe3+','Fe³⁺','SO₄²⁻','13CH4','2H2O'])
  probe(input,()=>{const f=formulaSpecies(input);return {atoms:[...f.counts],charge:f.charge};});
for(const input of ['[13CH4]','CC(=O)OC','CC(=O)OC(=O)C','C[Mg]Br','[Na+].[Cl-]','c1ccccc1','CCO','C1CCCCC1','[NH4+]']){
  const d=fromSmiles(input);
  probe(input,()=>({formula:analyze(d).formula,mass:analyze(d).mass,detail:detailedAnalysis(d).mass,
    groups:[...functionalGroups(d).keys()],issues:checkDrawing(d).map(i=>i.text),nmr:physicalNmr(d).length}));
}
probe('SDF · champs',()=>{
  const text=toMol(fromSmiles('CCO'))+'\n>  <LOT>\nE-01\n\n$$$$\n';
  return {library:readSdfCollection(text).entries[0].fields,roundtrip:toSdf(fromSdf(text)).includes('E-01')};
});
probe('SDF · sel',()=>toSdf(fromSmiles('[Na+].[Cl-]')).split('$$$$').length-1);
probe('Alias',()=>{
  const d=fromSmiles('CC');
  for(const a of d.atoms) a.displayLabel='XXXXXXXXXXXX';
  return checkDrawing(d).map(i=>i.text);
});
probe('3D partielle',()=>{
  const d=fromSmiles('CCO');d.atoms[0].xyz=[2,2,10];
  return spatialCoordinates(d).points.map(p=>p.xyz[2]);
});
probe('Cycle',()=>systematicName(fromSmiles('C1CCCCC1')));
probe('Carbonyle π',()=>huckel(fromSmiles('CC=O')).levels.length);
probe('Grand système',()=>generateResonance(fromSmiles('C'.repeat(241))).limits);
probe('Cinétique zéro',()=>kineticStudy([[0,2],[1,1],[2,0]],{order:0}).fit);
