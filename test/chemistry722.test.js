import test from 'node:test';
import assert from 'node:assert/strict';
import {analyze,item,validateDoc} from '../dist/model.js';
import {fromSmiles as mol,toSdf,fromSdf} from '../dist/formats.js';
import {alignReaction,splitReactionDrawing,formulaSpecies,textReaction,balanceMatrix} from '../dist/reactions.js';
import {bankStatus} from '../dist/reactionbank.js';
import {detailedAnalysis} from '../dist/chemistry.js';
import {attachXyz,propertyCsv} from '../dist/extras.js';
import {spatialCoordinates} from '../dist/spatial.js';
import {checkDrawing} from '../dist/inspection.js';
import {systematicName} from '../dist/nomenclature.js';
import {newmanGroups,newmanFrame,geometry3d} from '../dist/conformations.js';
import {ketoseViews,furanoseToFischer,ketohexoses} from '../dist/carbohydrates.js';
import {resonanceRoute} from '../dist/resonance.js';
import {radicalProduct} from '../dist/mechanism.js';
import {nmrCandidates,carbonEnvironments,tracePeaks} from '../dist/spectral.js';
import {spectralBlocks} from '../dist/jcamp.js';
import {huckel} from '../dist/huckel.js';
import {kineticStudy,linearCalibration,dataPairs} from '../dist/workbench.js';
import {rectifyPlate,migrationFromPhoto} from '../dist/chromatography.js';
import {calibratedVolume,cleanContents} from '../dist/contents.js';
import {phaseAnchor,jointStatus,validateMount,blankMount} from '../dist/mounts.js';

test('72.2 · coefficients, isotopes et charges',()=>{
  assert.throws(()=>formulaSpecies('Fe3+'),/ambigu/);
  assert.throws(()=>formulaSpecies('13CH4'));
  for(const [s,n] of [['Fe³⁺',3],['Fe^3+',3],['O2−',-1],['NH4+',1]]) assert.equal(formulaSpecies(s).charge,n);
  const [[a,b,c]]=textReaction('2 H2O + [13C]H4 + CuSO4·5H2O → CO2');
  assert.deepEqual([a.coefficient,b.counts.get('13C'),c.counts.get('H')],[2,1,10]);
  assert.deepEqual(balanceMatrix([a],[a]).at(-1).key,'charge');
  assert.match(bankStatus({equation:'2 H2 + O2 → 2 H2O'}),/charge vérifié/);
  assert.match(bankStatus({equation:'H2 + O2 → H2O'}),/écart/);
});
test('72.2 · SDF deux sels, champs multilignes et titres',()=>{
  const text=toSdf(mol('[Na+].[Cl-]')).replace('$$$$',()=>'>  <LOT>\nE-01\nligne 2\n\n$$$$');
  assert.equal(text.split('$$$$').length,2);
  const out=toSdf(validateDoc(fromSdf(text+text.replace('E-01','E-02'))));
  assert.equal(out.split('$$$$').length,3);
  assert.match(out,/E-01\nligne 2/);assert.match(out,/E-02\nligne 2/);
});
test('72.2 · masses et repli explicite',()=>{
  const d=mol('[13CH4]');
  assert.equal(analyze(d).mass,detailedAnalysis(d).mass);
  assert.ok(propertyCsv(d).includes(analyze(d).mass.toFixed(4)));
  d.atoms[0].isotope=19;assert.match(propertyCsv(d),/entier/);
});
test('72.2 · coordonnées originales, ordre et lacunes',()=>{
  const d=mol('CO'),xyz='2\nCO\nC 0 0 1\nO 1 1 2';
  const next=attachXyz(d,xyz);
  assert.equal(next.bonds.length,1);assert.equal(spatialCoordinates(next).missing,0);
  assert.equal(spatialCoordinates(d).missing,2);
  assert.throws(()=>attachXyz(mol('OC'),xyz),/Ordre/);
});
test('72.2 · contre-ions et texte',()=>{
  assert.equal(checkDrawing(mol('[Na+].[Cl-].C')).filter(i=>i.text.includes('isolé')).length,1);
  const d=mol('CC');Object.assign(d.atoms[1],{x:d.atoms[0].x+24,y:0});for(const a of d.atoms) a.displayLabel='ABCDEFGHIJKL';
  assert.ok(checkDrawing(d).some(i=>i.ids.length===2));
});
test('72.2 · deux lignes et rôles persistants',()=>{
  const d=mol('C.C.O.C.C');
  d.atoms.forEach((a,i)=>Object.assign(a,{x:[0,250,300,0,250][i],y:i<3?10:230}));
  d.atoms[2].role='solvent';
  d.items=[0,200].map(y=>item('arrow',90,y,{style:'forward',x2:150,y2:y,text:'T'}));
  const next=validateDoc(alignReaction(d));
  assert.deepEqual(next.atoms.filter(a=>!a.role).map(a=>a.y),[0,0,200,200]);
  assert.deepEqual(splitReactionDrawing(next,next.items[0].id).sides.map(s=>s.length),[1,1]);
});
test('72.2 · familles et noms',()=>{
  const names=s=>detailedAnalysis(mol(s)).groupsFound.map(f=>f.name);
  assert.ok(names('CC(=O)OC').includes('Ester'));
  assert.ok(names('CC(=O)OC(=O)C').includes('Anhydride'));
  assert.ok(names('C[Mg]Br').includes('Organomagnésien'));
  assert.ok(!names('[Mg-]Br').includes('Organomagnésien'));
  assert.equal(systematicName(mol('C1CCCCC1')).name,'cyclohexane');
  assert.match(systematicName(mol('NCCO')).name,/amino/);
});
test('72.2 · axe Newman inversé',()=>{
  const d=mol('CCCC'),axis=newmanGroups(d,d.bonds[1].id);
  for(const reverse of [true,false]){
    const f=newmanFrame(axis,-60,reverse);
    assert.ok(Math.abs(geometry3d(f.doc,f.references).value+60)<1e-6);
  }
});
test('72.2 · 16 projections de cétohexoses',()=>{
  for(const name in ketohexoses) for(const s of ['D','L']) for(const anomer of ['alpha','beta']){
    const v=ketoseViews(name,s,anomer);
    assert.deepEqual(furanoseToFischer(v),{pattern:v.pattern,anomer});validateDoc(v.haworth);
  }
});
test('72.2 · bifurcation de neuf formes',()=>{
  const r=resonanceRoute(9,[0,1,2,3,4,5,6,2].map((from,i)=>({from,to:i+1})));
  assert.equal(new Set(r.map(s=>s.id)).size,9);assert.ok(r.some(s=>s.restart&&s.id===2));
});
test('72.2 · homolyse, recombinaison et flèche orpheline',()=>{
  const d=mol('CC'),refs=d.atoms.map(a=>({kind:'atom',id:a.id}));
  const arrows=refs.map(endRef=>({startRef:{kind:'bond',id:d.bonds[0].id},endRef}));
  assert.throws(()=>radicalProduct(d,arrows.slice(1)));
  const r=radicalProduct(d,arrows);assert.deepEqual(r.atoms.map(a=>a.radical),[1,1]);
  assert.equal(radicalProduct(r,refs.map((startRef,i)=>({startRef,endRef:refs[1-i]}))).bonds.length,1);
});
test('72.2 · RMN et JCAMP',()=>{
  const d=mol('c1ccccc1');
  assert.equal(carbonEnvironments(d)[0].length,6);
  assert.ok(nmrCandidates(d,'C').every(g=>g.lo<g.ppm&&g.ppm<g.hi));
  const pts=Array.from({length:81},(_,i)=>[i,i%2+i*.0001]);
  assert.equal(tracePeaks(pts,false,.02,40).length,40);
  assert.equal(spectralBlocks('##TITLE=A\n##XYDATA=X\n##END=\n'.repeat(2)).length,2);
});
test('72.2 · Hückel conditionnel',()=>{
  assert.throws(()=>huckel(mol('CC=O')),/oxygène/);
  assert.equal(huckel(mol('CC=O'),0,-1,{h:1,k:1}).levels.length,2);
});
test('72.2 · mesures et étalonnage',()=>{
  const pts=dataPairs('t;c\n2;0\n1;1,0\n0;2');
  assert.equal(pts[0].line,4);assert.equal(pts[1].raw,'1;1,0');
  assert.equal(kineticStudy(pts,{order:0}).fit.k,1);
  assert.throws(()=>kineticStudy(pts,{order:1}),/positive/);
  const fit=linearCalibration([[0,0],[1,1],[1,3],[2,4]],2);
  assert.ok(Math.abs(fit.slopeError-Math.SQRT1_2)<1e-8);assert.ok(fit.inverseError>0);
});
test('72.2 · correction de perspective',()=>{
  const photo=([u,v])=>({x:(100*u+50*v)/(1+v),y:200*v/(1+v)});
  const [a,b,p]=rectifyPlate([[0,0],[1,0],[1,1],[0,1]].map(photo),[[.5,1],[.5,0],[.5,.4]].map(photo));
  assert.ok(Math.abs(migrationFromPhoto(a,b,[p])[0].ratio-.6)<1e-7);
});
test('72.2 · volumes, légendes mobiles et rodages',()=>{
  const n={key:'chemErlen',id:'a',turn:0,label:'',x:0,y:0,jointSize:'14/23',contents:{level:50,upper:30,deposit:10,colors:['#654321','#3099ee','#ff9900'],gravity:true}};
  assert.equal(calibratedVolume(n),null);n.contents.calibration=[[0,0],[50,20],[100,100]];
  assert.equal(calibratedVolume(validateMount({...blankMount('chemistry'),nodes:[n]}).nodes[0]),20);
  assert.throws(()=>cleanContents(n.key,{...n.contents,calibration:[[50,10],[25,20]]}));
  const p=phaseAnchor(n,'interface');n.angle=30;assert.notDeepEqual(phaseAnchor(n,'interface'),p);
  assert.equal(calibratedVolume(n),null);n.contents.upper=0;assert.equal(phaseAnchor(n,'interface'),null);
  assert.match(jointStatus(n,{}),/inconnue/);assert.match(jointStatus(n,{jointSize:'19/26'}),/incompatibles/);
});
import {solutionCurve,protonFractions} from '../dist/workbench.js';
test('72.2 · exclusion locale, fractions, dilution et continuité',()=>{
  const rows=[[0,4],[1,2],[2,1],[3,0]];
  assert.equal(kineticStudy(rows,{order:1}).excluded.length,1);
  assert.equal(kineticStudy(rows,{order:0,end:2}).used.length,3);
  assert.equal(rows.length,4);
  for(const ph of [-5,0,3,7,10,25]) assert.ok(Math.abs(protonFractions([3,5,9],ph).reduce((a,b)=>a+b)-1)<1e-12);
  const ph=marker=>solutionCurve({model:'strong',ca:.1,cb:.1,va:10,temp:25,pkw:14,marker}).at[0];
  assert.ok(Math.abs(ph(5)-Math.log10(30))<1e-7);
  assert.ok(ph(10+1e-9)-ph(10-1e-9)<.001);
});
import {stereoDescriptors} from '../dist/stereo.js';
import {generateStereoisomers} from '../dist/stereoisomers.js';
import {graftAbbreviation,abbreviationByKey} from '../dist/fragments.js';
import {foldAbbreviation} from '../dist/model.js';
test('72.2 · deux aryles, écriture aromatique et Kekulé',()=>{
  for(const s of ['F[C@H](c1ccccc1)c1ccc(Cl)cc1','F[C@H](C1=CC=CC=C1)C1=CC=C(Cl)C=C1'])
    assert.deepEqual([...stereoDescriptors(mol(s)).atoms.values()],['R']);
  const r=generateStereoisomers(mol('CC(O)C(O)C'),2);
  assert.equal(r.theoretical,4);assert.ok(r.limited);
});
test('72.2 · projet natif complet, sites RMN conservés et données SDF',()=>{
  const d=mol('[13CH3]C'),[a,b]=d.atoms;
  a.map=7;b.showCarbon=true;
  graftAbbreviation(d,b,{x:120,y:0},abbreviationByKey.get('MgBr⁻'));
  const [mg,br]=d.atoms.slice(-2);
  foldAbbreviation(d,new Set([mg.id,br.id]),'MgBr⁻',mg.id);
  d.items.push(item('arrow',0,100,{style:'forward',x2:90,y2:100}),item('text',20,90,{text:'test'}));
  d.nmrLinks=[{kind:'COSY',sites:[a.id,b.id],x:1,y:2}];
  const copy=validateDoc(JSON.parse(JSON.stringify(d)));
  assert.equal(copy.atoms[2].charge,-1);assert.equal(copy.atoms[1].showCarbon,true);
  assert.equal(copy.atoms[2].abbreviation.label,'MgBr⁻');assert.equal(copy.items.length,2);
  assert.equal(copy.atoms[0].map,7);assert.equal(copy.atoms[0].isotope,13);
  copy.atoms.reverse();assert.deepEqual(validateDoc(copy).nmrLinks,d.nmrLinks);
  const out=fromSdf(toSdf(d));
  assert.equal(analyze(out).charge,-1);assert.equal(out.items.length,0);
  assert.equal(out.atoms[0].isotope,13);assert.equal(out.atoms[0].map,7);
});
