import {unknownFields} from './objets.js';
import {cleanRealModel} from './nonideal.js';
import {componentCards} from './components.js';
import {cleanContents,contentsBands,interiors} from './contents.js';
import {scientificRuns} from './scientifictext.js';
import {scientificArt} from './scientificcatalog.js';
import {validTips,guideGeometry,guideTypes,isSpatialGuide,isMechanicalVector,isMechanicalTrajectory,mechanicalCaption,mechanicalStyles,mechanicalStroke,pulleyStroke} from './mechanics.js';
import {normalizeStudy,projectLensConstruction,sphericalOpticProfile,traceOpticalRay} from './optics.js';
import {catalogOptic,cleanOpticVector,cleanOpticProvenance,opticVectors} from './opticassets.js';
export const mountGrid=12;

const line=(...points)=>({type:'line',points});
const polygon=(...points)=>({type:'polygon',points});
const ellipse=(x,y,rx,ry=rx)=>({type:'ellipse',x,y,rx,ry});
const text=(x,y,value,size=12)=>({type:'text',x,y,value,size});
const box=(x,y,w,h)=>polygon(x,y,x+w,y,x+w,y+h,x,y+h);
const lead=[line(-36,0,-18,0),line(18,0,36,0)];
const axial=(kind='electric')=>[[-36,0,kind],[36,0,kind]];
const vertical=(kind='support')=>[[0,-36,kind],[0,36,kind]];
const branches=(kind='electric')=>[[-36,0,kind],[36,0,kind],[0,-36,kind],[0,36,kind]];
const axialBody=(glyph,kind)=>[...lead,...glyph];
const ringMeter=label=>axialBody([ellipse(0,0,18),text(0,0,label,15)]);
const force=(x,y)=>[line(-28,0,x,y),line(x-9,y-5,x,y,x-9,y+5)];

export const mountFamilies=['Électricité','Électronique','Mécanique','Optique','Fluides','Thermique et laboratoire','Annotations','Ondes et acoustique','Électromagnétisme','Capteurs et mesures'];
export const mountSymbols=new Map();
function add(key,family,name,ports,glyph,label='',domain='physics') {mountSymbols.set(key,{domain,family,name,ports,glyph,label});}
const e=(key,name,glyph,label='')=>add(key,0,name,axial(),axialBody(glyph),label);
e('resistor','Résistance',[box(-18,-7,36,14)],'R');
e('variable','Résistance variable',[box(-18,-7,36,14),line(-11,13,11,-13,4,-12),line(11,-13,11,-6)],'R');
add('pot',0,'Potentiomètre',[...axial(),[0,-36,'electric']],[...lead,box(-18,-7,36,14),line(0,-36,0,-8,-4,-14),line(0,-8,4,-14)],'P');
e('capacitor','Condensateur',[line(-18,0,-5,0),line(5,0,18,0),line(-5,-13,-5,13),line(5,-13,5,13)],'C');
e('polarcap','Condensateur polarisé',[line(-18,0,-5,0),line(5,0,18,0),line(-5,-13,-5,13),line(5,-13,8,0,5,13),text(-12,-12,'+',9)],'C');
e('inductor','Bobine',[line(-18,0,-16,-7,-13,-10,-10,-7,-9,0,-7,-7,-4,-10,-1,-7,0,0,2,-7,5,-10,8,-7,9,0,11,-7,14,-10,17,-7,18,0)],'L');
e('battery','Pile',[line(-18,0,-6,0),line(6,0,18,0),line(-6,-14,-6,14),line(6,-8,6,8),text(-12,-14,'+',10)],'E');
e('cellpack','Batterie de piles',[line(-18,0,-14,0),line(13,0,18,0),line(-14,-13,-14,13),line(-5,-7,-5,7),line(4,-13,4,13),line(13,-7,13,7)]);
for(const [key,name,label] of [['dc','Source continue','±'],['ac','Générateur sinusoïdal','∿'],['current','Source de courant','→'],['ammeter','Ampèremètre','A'],['voltmeter','Voltmètre','V'],['ohmmeter','Ohmmètre','Ω'],['motor','Moteur','M'],['generator','Alternateur','G']]) add(key,0,name,axial(),ringMeter(label));
e('bulb','Lampe',[ellipse(0,0,17),line(-12,-12,12,12),line(-12,12,12,-12)]);
e('fuse','Fusible',[box(-18,-6,36,12),line(-18,0,18,0)],'F');
e('open','Interrupteur ouvert',[ellipse(-15,0,2),ellipse(15,0,2),line(-18,0,-15,0,12,-14),line(15,0,18,0)]);
e('closed','Interrupteur fermé',[line(-18,0,18,0),ellipse(-15,0,2),ellipse(15,0,2)]);
add('earth',0,'Masse électrique',[[0,-24,'electric']],[line(0,-24,0,0),line(-13,0,13,0),line(-8,5,8,5),line(-4,10,4,10)]);
for(const [key,name,kind] of [['node','Jonction électrique','electric'],['tee','Raccord en T','tube'],['bus','Nœud de signal','signal'],['fulcrum','Raccord mécanique','support']]) {
  add(key,kind==='electric'?0:kind==='tube'?4:kind==='signal'?1:2,name,branches(kind),[line(-36,0,36,0),line(0,-36,0,36),ellipse(0,0,3)]);
}
add('meter',0,'Oscilloscope',[[-36,0,'electric'],[36,0,'electric']],[...lead,box(-18,-14,36,28),line(-13,4,-7,4,-7,-5,0,-5,0,4,8,4,8,-5,13,-5)],'CH1');
const diodeGlyph=[line(-18,0,-10,0),polygon(-10,-10,-10,10,9,0),line(9,-11,9,11),line(9,0,18,0)];
add('diode',1,'Diode',axial(),axialBody(diodeGlyph),'D');
add('led',1,'LED',axial(),axialBody([...diodeGlyph,line(3,-11,15,-23,10,-22),line(12,-10,24,-22,19,-21)]),'DEL');
add('zener',1,'Diode Zener',axial(),axialBody([...diodeGlyph,line(5,-14,9,-11),line(9,11,13,14)]),'Z');
add('photo',1,'Photodiode',axial(),axialBody([...diodeGlyph,line(11,-23,-1,-12,4,-12),line(20,-22,8,-11,13,-11)]),'D');
const aliPins=[[-36,-12,'electric'],[-36,12,'electric'],[36,0,'electric']];
const aliGlyph=[box(-21,-25,42,50),line(-36,-12,-21,-12),line(-36,12,-21,12),line(21,0,36,0),
  line(-7,-17,-3,-14,-7,-11,-7,-17),text(5,-14,'∞',12),text(-14,-12,'−',11),text(-14,12,'+',11)];
add('opamp',1,'ALI européen (DIN / EN)',aliPins,aliGlyph,'A₁');
add('opampPower',1,'ALI européen avec alimentation',[...aliPins,[0,-36,'electric'],[0,36,'electric']],
  [...aliGlyph,line(0,-36,0,-25),line(0,25,0,36)],'A₁');
const mirrorAli=aliGlyph.map(g=>g.points?{...g,points:g.points.map((v,i)=>i%2?-v:v)}:{...g,y:-g.y});
add('opampEuropeanPlus',1,'ALI européen, entrée + en haut',aliPins.map(([x,y,kind])=>[x,-y,kind]),mirrorAli,'A₁');
add('cellSupply',0,'Pile, borne positive à droite',axial(),
  [line(-36,0,-5,0),line(5,0,36,0),line(-5,-8,-5,8),line(5,-14,5,14),text(13,-13,'+',9)],'E');
add('opampTriangle',1,'ALI triangulaire',[...aliPins],
  [polygon(-18,-24,-18,24,24,0),line(-36,-12,-18,-12),line(-36,12,-18,12),line(24,0,36,0),text(-11,-12,'−'),text(-11,12,'+')],'A₁');
add('junction',0,'Jonction électrique',[[0,0,'electric']],[ellipse(0,0,2.7)]);
add('looseEnd',6,'Bout libre',[[0,0,'electric']],[ellipse(0,0,3)]);
add('chemLooseEnd',6,'Bout libre',[[0,0,'liquid']],[ellipse(0,0,3)],'','chemistry');
add('corner',0,'Coude de fil',[[0,0,'electric']],[]);
add('netLabel',0,'Étiquette de réseau',[[0,0,'electric']],[line(0,0,5,-9,24,-9)],'Nœud');
add('rail',0,'Borne d’alimentation',[[0,12,'electric']],[line(0,12,0,-2,-5,4),line(0,-2,5,4)],'+V');
add('currentArrow',0,'Flèche de courant',[],[line(-16,0,16,0,10,-4),line(16,0,10,4)],'i');
add('voltageArrow',0,'Flèche de tension',[],[line(-23,0,23,0,16,-5),line(23,0,16,5)],'u');
add('scopeProbe',0,'Sonde d’oscilloscope à deux bornes',[[-36,-12,'electric'],[-36,12,'electric']],
  [box(-20,-23,41,46),line(-36,-12,-20,-12),line(-36,12,-20,12),line(-13,6,-6,6,-6,-6,4,-6,4,6,12,6)],'CH1');
add('hallPlate',0,'Plaque à effet Hall',branches('electric'),
  [box(-23,-21,46,42),line(-36,0,-23,0),line(23,0,36,0),line(0,-36,0,-21),line(0,21,0,36),text(0,0,'Hall',9)]);
add('multiplierXY',1,'Multiplieur analogique ×Y',[[-36,-12,'electric'],[-36,12,'electric'],[36,0,'electric']],
  [box(-21,-22,42,44),line(-36,-12,-21,-12),line(-36,12,-21,12),line(21,0,36,0),
    text(-14,-12,'X',8),text(-14,12,'Y',8),text(5,0,'×',16)]);
add('dacBlock',1,'Convertisseur numérique-analogique',[[-36,0,'electric'],[36,0,'electric']],
  axialBody([box(-18,-16,36,32),text(0,0,'CNA',11)]));
add('adcBlock',1,'Convertisseur analogique-numérique',[[-36,0,'electric'],[36,0,'electric']],
  axialBody([box(-18,-16,36,32),text(0,0,'CAN',11)]));
add('counterIEC',1,'Compteur d’impulsions',[[-36,0,'electric'],[36,0,'electric']],
  axialBody([box(-18,-16,36,32),text(0,0,'CTR',11)]));
add('gainBlockElectric',1,'Bloc de gain électrique',[[-36,0,'electric'],[36,0,'electric']],
  axialBody([box(-18,-16,36,32),text(0,0,'K',11)]));
add('voltageControlled',1,'Source de tension commandée',axial(),[line(-36,0,-16,0),polygon(-16,0,0,-19,16,0,0,19),
  line(16,0,36,0),text(-7,0,'+',9),text(7,0,'−',9)],'A·u');
e('shunt','Shunt de courant',[box(-18,-7,36,14)],'Rsh');
e('ntcResistor','Thermistance CTN à deux bornes',[box(-18,-7,36,14),line(-16,14,-10,14,10,-14),text(14,-13,'T',8)],'CTN');
e('photoresistor','Photorésistance',[box(-16,-6,32,12),ellipse(0,0,22,17),
  line(-15,-27,-7,-17,-12,-18),line(-7,-17,-7,-22),line(-5,-28,3,-18,-2,-19),line(3,-18,3,-23)],'LDR');
e('schottky','Diode Schottky',[...diodeGlyph,line(5,-11,5,-8,9,-8),line(9,8,13,8,13,11)],'D');
e('crystal','Quartz',[line(-18,0,-10,0),line(10,0,18,0),line(-10,-12,-10,12),line(10,-12,10,12),box(-5,-12,10,24)],'X');
for(const [key,name,label] of [['and','Porte ET','&'],['or','Porte OU','≥1'],['xor','Porte OU exclusif','=1'],['nand','Porte NON-ET','&○'],['nor','Porte NON-OU','≥1○']]) {
  add(key,1,name,[[-36,-12,'signal'],[-36,12,'signal'],[36,0,'signal']],[box(-18,-20,36,40),line(-36,-12,-18,-12),line(-36,12,-18,12),text(0,0,label.replace('○','')),
    ...(label.includes('○')?[ellipse(21,0,3),line(24,0,36,0)]:[line(18,0,36,0)])]);
}
add('not',1,'Porte NON',[[-36,0,'signal'],[36,0,'signal']],
  [box(-18,-16,36,32),line(-36,0,-18,0),text(0,0,'1',12),ellipse(21,0,3),line(24,0,36,0)]);
for(const [key,name,label] of [['integrator','Intégrateur','∫'],['derivator','Dérivateur','d/dt'],['gain','Amplification','K'],['filter','Filtre','H(s)'],['transfer','Bloc de transfert','G(s)'],['sum','Somme','Σ']]) {
  add(key,1,name,axial('signal'),axialBody([box(-18,-15,36,30),text(0,0,label)]));
}
for(const [key,name,arrow] of [['npn','Transistor NPN',true],['pnp','Transistor PNP',false],['mos','MOSFET',null]]) {
  const edge=arrow===null?[]:arrow?[line(14,9,20,16,13,15),line(20,16,18,9)]:[line(18,15,12,9,19,10),line(12,9,14,16)];
  add(key,1,name,[[-36,0,'electric'],[24,-36,'electric'],[24,36,'electric']],
    [ellipse(6,0,21),line(-36,0,-4,0),line(-4,-13,-4,13),line(2,-13,2,13),line(2,-8,24,-19,24,-36),line(2,8,24,19,24,36),...edge],'Q');
}
add('transformer',1,'Transformateur',[[-36,-12,'electric'],[-36,12,'electric'],[36,-12,'electric'],[36,12,'electric']],
  [line(-36,-12,-9,-12,-4,-8,-9,-4,-4,0,-9,4,-4,8,-9,12,-36,12),line(36,-12,9,-12,4,-8,9,-4,4,0,9,4,4,8,9,12,36,12),line(-1,-18,-1,18),line(1,-18,1,18)],'T');
const mechanical=(key,name,glyph,label='')=>add(key,2,name,axial('support'),glyph,label);
mechanical('block','Solide / masse',[box(-22,-17,44,34),line(-36,0,-22,0),line(22,0,36,0)],'m');
mountSymbols.get('block').ports.push([0,0,'support'],[0,-17,'support'],[0,17,'support'],
  [-22,-17,'support'],[22,-17,'support'],[-22,17,'support'],[22,17,'support'],[-22,0,'support'],[22,0,'support']);
add('mechanicalPoint',2,'Point matériel',[[0,0,'support']],[ellipse(0,0,3)],'M');
add('mechanicalEnd',2,'Extrémité libre',[[0,0,'support']],[]);
add('mechanicalGround',2,'Surface fixe',[[-30,0,'support',-90],[0,0,'support',-90],[30,0,'support',-90]],
  [line(-36,0,36,0),...[-27,-17,-7,3,13,23,33].map(x=>line(x,0,x-6,7))]);
mechanical('spring','Ressort',[line(-36,0,-24,0,-19,-10,-12,10,-5,-10,2,10,9,-10,16,10,23,0,36,0)],'k');
mechanical('damper','Amortisseur',[line(-36,0,-7,0),line(-7,-12,-7,12),line(-13,-12,14,-12,14,12,-13,12),line(14,0,36,0)],'α');
mechanical('rod','Tige rigide',[line(-36,-3,36,-3),line(-36,3,36,3)]);
mechanical('rope','Corde',[line(-36,0,36,0)]);
mechanical('lever','Levier',[line(-36,0,36,0),polygon(0,1,-10,18,10,18)]);
mechanical('axis','Glissière',[box(-18,-10,36,20),line(-36,0,36,0),line(-25,13,25,13)]);
add('force',2,'Vecteur force',[[ -36,0,'support']],[line(-36,0,-28,0),...force(31,0)],'F⃗');
add('velocity',2,'Vecteur vitesse',[[-36,0,'support']],[line(-36,0,-28,0),...force(31,0)],'v⃗');
add('weight',2,'Poids',[[0,-36,'support']],[line(0,-36,0,22,-5,13),line(0,22,5,13)],'P⃗');
add('pivot',2,'Pivot / palier',vertical(),[line(0,-36,0,-7),ellipse(0,0,7),polygon(0,7,-13,25,13,25),line(-16,25,16,25),line(0,25,0,36)]);
add('pulley',2,'Poulie',[[-24,36,'support'],[24,36,'support'],[0,-36,'support']],
  [ellipse(0,0,22),ellipse(0,0,4),line(0,-36,0,-22),line(-24,0,-24,36),line(24,0,24,36)]);
add('pendulum',2,'Pendule simple',[[0,-36,'support'],[0,-24,'support'],[20,20,'support']],[line(-15,-24,15,-24),line(0,-36,0,-24,17,14),ellipse(20,20,8)]);
const slopeNormal=Math.atan2(-60,-41)*180/Math.PI;
add('incline',2,'Plan incliné',[[0,24,'support'],[0,-.5,'support',slopeNormal],
  [-15,9.75,'support',slopeNormal],[15,-10.75,'support',slopeNormal]],[polygon(-30,20,30,20,30,-21),line(-15,20,-7,26),line(0,20,8,26),line(15,20,23,26)]);
add('gear',2,'Engrenage',axial('support'),[ellipse(0,0,19),ellipse(0,0,6),...Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return line(19*Math.cos(a),19*Math.sin(a),24*Math.cos(a),24*Math.sin(a));})]);
const optical=(key,name,glyph,label='',ports=axial('optical'))=>add(key,3,name,ports,glyph,label);
const lensPorts=[...axial('optical'),[0,0,'optical'],[0,-28,'optical'],[0,28,'optical'],[-48,0,'optical'],[48,0,'optical']];
const focalLenses=['converge','diverge','objective','thickConverge','thickDiverge','planoConvex','planoConcave','meniscusPlus','meniscusMinus','cylinderLens','customLens'];
const lensBody=(left,right)=>polygon(0,-29,left[0],-16,left[1],0,left[0],16,0,29,right[0],16,right[1],0,right[0],-16);

optical('converge','Lentille convergente',[line(0,-28,0,28),line(-5,-21,0,-28,5,-21),line(-5,21,0,28,5,21)],'L',lensPorts);
optical('diverge','Lentille divergente',[line(0,-28,0,28),line(-5,-28,0,-21,5,-28),line(-5,28,0,21,5,28)],'L',lensPorts);
optical('mirror','Miroir plan',[line(0,-25,0,25),...[-19,-10,-1,8,17].map(y=>line(0,y,8,y-6))],'',[...axial('optical'),[0,0,'optical']]);
optical('concave','Miroir concave',[line(8,-27,1,-18,-3,-9,-4,0,-3,9,1,18,8,27),line(1,-16,11,-20),line(-3,0,7,-4),line(1,16,11,12)]);
optical('screen','Écran',[line(0,-25,0,25),line(5,-25,5,25),line(6,-18,12,-22),line(6,-7,12,-11),line(6,4,12,0)]);
optical('slit','Fente',[line(0,-26,0,-5),line(0,5,0,26),line(5,-26,5,-5),line(5,5,5,26)]);
optical('doubleSlit','Fentes de Young',[line(0,-26,0,-10),line(0,-6,0,6),line(0,10,0,26),line(5,-26,5,-10),line(5,-6,5,6),line(5,10,5,26)]);
optical('grating','Réseau de diffraction',[line(0,-25,0,25),...[-20,-12,-4,4,12,20].map(y=>line(-5,y,5,y))],'N');
optical('prism','Prisme',[polygon(-20,17,20,17,0,-22)]);
optical('polarizer','Polariseur',[ellipse(0,0,17,23),line(-12,11,11,-11),line(-12,1,3,-14),line(-1,15,13,1)],'P');
for(const [key,name,ports] of [
  ['benchOptic','Table optique',[]],['opticMirrorMount','Monture de miroir',[]],
  ['opticGoniometer','Goniomètre',axial('optical')],['opticSpectrometer','Spectromètre compact',axial('optical')],
  ['opticAutocollimator','Autocollimateur',axial('optical')],['opticBeamProfile','Profileur de faisceau',axial('optical')],
  ['opticMachZehnder','Interféromètre Mach–Zehnder',axial('optical')],['opticFizeau','Interféromètre de Fizeau',axial('optical')],
  ['opticNeutralDensity','Filtre à densité neutre',axial('optical')],['opticReflectiveGrating','Réseau blazé',axial('optical')]
]) optical(key,name,[],'',ports);
for(const [key,name,shape] of [
  ['thickConverge','Lentille biconvexe',lensBody([-9,-13],[9,13])],
  ['thickDiverge','Lentille biconcave',polygon(-12,-27,-6,-12,-4,0,-6,12,-12,27,12,27,6,12,4,0,6,-12,12,-27)],
  ['planoConvex','Lentille plan-convexe',lensBody([0,0],[12,16])],
  ['planoConcave','Lentille plan-concave',polygon(-8,-28,13,-28,6,-16,3,0,6,16,13,28,-8,28)],
  ['meniscusPlus','Ménisque convergent',polygon(-4,-28,-11,-16,-15,0,-11,16,-4,28,5,28,0,16,-2,0,0,-16,5,-28)],
  ['meniscusMinus','Ménisque divergent',polygon(-9,-28,-13,-16,-15,0,-13,16,-9,28,6,28,-4,16,-10,0,-4,-16,6,-28)],
  ['cylinderLens','Lentille cylindrique',polygon(-10,-27,8,-27,15,-18,15,20,7,27,-10,27)],
  ['customLens','Lentille personnalisable',lensBody([-6,-10],[6,10])]
]) optical(key,name,[shape],'L',lensPorts);
optical('convexMirror','Miroir convexe',[line(-9,-27,-2,-18,3,-9,4,0,3,9,-2,18,-9,27),line(3,0,11,-4),line(-2,-16,7,-20),line(-2,16,7,12)]);
optical('parabolicMirror','Miroir parabolique',[line(14,-28,7,-21,1,-14,-3,-7,-4,0,-3,7,1,14,7,21,14,28),line(-4,0,8,-6)]);
optical('planeInterface','Dioptre plan',[line(0,-28,0,28),line(-15,0,15,0)],'n₁ | n₂');
optical('sphereInterface','Dioptre sphérique',[line(12,-28,6,-22,0,-12,-3,0,0,12,6,22,12,28)],'n₁ | n₂');
optical('plate','Lame à faces parallèles',[box(-7,-27,14,54)]);
optical('medium','Milieu transparent',[box(-24,-21,48,42)],'n');
optical('opaque','Obstacle opaque',[box(-6,-27,12,54),line(-6,13,6,3),line(-6,1,6,-9),line(-6,-11,6,-21)]);
optical('opticFilter','Filtre optique',[box(-5,-27,10,54),line(-5,17,5,8),line(-5,5,5,-4),line(-5,-7,5,-16)],'Filtre');
optical('apertureRound','Ouverture circulaire',[ellipse(0,0,18,24),ellipse(0,0,6,9)]);
optical('apertureRect','Ouverture rectangulaire',[box(-16,-23,32,46),box(-5,-10,10,20)]);
optical('pointLight','Source ponctuelle',[ellipse(0,0,5),line(8,0,19,0),line(7,-7,14,-14),line(7,7,14,14)],'S');
optical('extendedLight','Source étendue',[line(0,-20,0,20),line(3,-15,22,-15),line(3,0,22,0),line(3,15,22,15)],'S');
optical('spectralLamp','Lampe spectrale',[ellipse(0,0,15),line(-5,15,-5,23,5,23,5,15),line(-9,0,9,0)],'Lampe');
optical('collimator','Collimateur',[box(-24,-12,48,24),line(12,-12,12,12),line(-16,-7,-16,7)],'Col.');
optical('wavePlate','Lame retardatrice',[box(-7,-26,14,52),line(-15,13,12,-13),line(12,-13,12,-6),line(12,-13,5,-13)],'Δφ');
optical('analyzer','Analyseur',[ellipse(0,0,16,23),line(-13,-12,13,12)],'A');
optical('jonesPrism','Prisme de Wollaston',[box(-17,-18,34,36),line(-17,18,17,-18)]);
optical('interferometer','Interféromètre',[box(-24,-20,48,40),line(-24,0,0,0,0,-20),line(-10,10,10,-10)],'IF');
optical('microscope','Microscope',[line(-20,25,22,25),line(13,25,13,1,1,-7),line(-8,8,8,8),polygon(-12,-17,-3,-23,11,-7,3,0)],'Mic.');
optical('telescope','Lunette / télescope',[polygon(-23,-14,23,-8,23,8,-23,14),line(-17,-13,-17,13),line(16,-9,16,9)],'Lun.');
optical('ccd','Caméra CCD',[box(-18,-16,36,32),box(-9,-8,18,16),line(-3,-8,-3,8),line(3,-8,3,8),line(-9,0,9,0)],'CCD');
optical('photodiode','Photodiode',[line(-21,-10,-11,-2),line(-20,0,-11,7),polygon(-4,-10,-4,10,11,0),line(11,-12,11,12)],'PD');
optical('opticStudy','Étude / graphique optique',[],'',[]);
optical('opticImported','Symbole SVG importé',[box(-20,-20,40,40)],'',[[0,0,'optical'],[-24,0,'optical'],[24,0,'optical']]);
add('opticalRayPoint',3,'Point de rayon lumineux',[[0,0,'optical']],[]);
add('opticalAxisPoint',3,'Extrémité de l’axe optique',[[0,0,'opticalAxis']],[]);
export const opticalProperties={
  ...Object.fromEntries(focalLenses.map(key=>[key,['focal','diameter','thickness','index','r1','r2']])),
  mirror:['reflectivity'],concave:['radius','diameter','reflectivity'],convexMirror:['radius','diameter','reflectivity'],parabolicMirror:['focal','reflectivity'],
  laser:['wavelength','power','divergence','bandwidth'],pointLight:['wavelength','power','bandwidth'],extendedLight:['wavelength','diameter','bandwidth'],
  spectralLamp:['wavelength','bandwidth'],rayObject:['height'],slit:['width'],doubleSlit:['width','spacing'],grating:['density'],prism:['index','angle'],
  opticImported:['index','diameter','thickness'],medium:['index'],plate:['index','thickness'],planeInterface:['n1','n2'],sphereInterface:['n1','n2','radius','diameter'],apertureRound:['width'],apertureRect:['width','apertureHeight'],opticReflectiveGrating:['density'],
  polarizer:['direction'],analyzer:['direction'],wavePlate:['direction','retardance'],beam:['reflectivity']
};
export const opticalFields={
  focal:['Focale f′ (mm)',v=>v!==0],
  radius:['Rayon de courbure (mm, algébrique pour un dioptre)',v=>v!==0],
  wavelength:['Longueur d’onde (nm)',v=>v>0],
  width:['Largeur de fente (µm)',v=>v>0],
  spacing:['Séparation des fentes (µm)',v=>v>0],
  apertureHeight:['Hauteur de l’ouverture (µm)',v=>v>0],
  density:['Densité (traits/mm)',v=>v>0],
  index:['Indice de réfraction',v=>v>0],
  n1:['Indice du premier milieu',v=>v>0],n2:['Indice du second milieu',v=>v>0],
  diameter:['Diamètre (mm)',v=>v>0],thickness:['Épaisseur (mm)',v=>v>0],
  r1:['Rayon algébrique R₁ (mm)',v=>v!==0],r2:['Rayon algébrique R₂ (mm)',v=>v!==0],
  height:['Hauteur AB (mm)',v=>v!==0&&Math.abs(v)<=300],reflectivity:['Réflectivité (0 à 1)',v=>v>=0&&v<=1],
  power:['Puissance (mW)',v=>v>=0],divergence:['Divergence (mrad)',v=>v>=0],bandwidth:['Largeur spectrale (nm)',v=>v>=0],
  direction:['Orientation de l’axe (°)',()=>true],retardance:['Retard de phase (°)',()=>true],
  angle:['Angle au sommet (°)',v=>v>0&&v<180]
};
export const formatOptical=value=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:4,useGrouping:false}).format(value);
export function updateOpticalProperty(node,field,value) {
  const values={...node.optics};
  if(value==null) delete values[field];
  else {
    if(!opticalProperties[node.key]?.includes(field)||!validOptical(field,value)) throw Error('Valeur optique hors limites.');
    values[field]=value;
  }
  const key=field==='focal'&&typeof value==='number'&&['converge','diverge'].includes(node.key)?(value>0?'converge':'diverge'):node.key;
  return {key,optics:values};
}
function validOptical(field,value) {
  return typeof value==='string'?/^[\p{L}][\p{L}\p{N}_′′'′+ −\-/^()]{0,30}$/u.test(value):
    typeof value==='number'&&Number.isFinite(value)&&Math.abs(value)<1e7&&opticalFields[field]?.[1](value);
}
optical('fiber','Fibre optique',[line(-36,-5,-14,-5,4,5,36,5),line(-36,5,-14,5,4,15,36,15)]);
add('laser',3,'Laser',[[36,0,'optical']],[box(-25,-11,42,22),line(17,0,31,0,26,-4),line(31,0,26,4)],'LASER');
add('beam',3,'Séparatrice',[[-36,0,'optical'],[36,0,'optical'],[0,-36,'optical'],[0,36,'optical']],[box(-16,-16,32,32),line(-16,16,16,-16)]);
const fluid=(key,name,glyph,label='')=>add(key,4,name,axial('tube'),[...lead,...glyph],label);
fluid('pipe','Conduite',[line(-18,0,18,0)]);
fluid('valve','Vanne',[polygon(-18,-10,-18,10,18,-10,18,10),line(0,0,0,-20),line(-7,-20,7,-20)]);
fluid('pump','Pompe',[ellipse(0,0,18),polygon(-7,-8,-7,8,9,0)],'P');
fluid('turbine','Turbine',[ellipse(0,0,18),line(0,-13,0,13),line(-10,-7,10,7),line(-10,7,10,-7)],'T');
fluid('manometer','Manomètre',[ellipse(0,0,18),text(0,0,'p')]);
fluid('filterfluid','Filtre / membrane',[box(-18,-11,36,22),line(-6,-10,-6,10),line(0,-10,0,10),line(6,-10,6,10)]);
fluid('nozzle','Tuyère',[line(-18,-14,0,-5,18,-14),line(-18,14,0,5,18,14)]);
fluid('piston','Piston',[box(-18,-15,36,30),line(-5,-15,-5,15),line(-5,0,18,0)],'S');
add('tank',4,'Réservoir',[[0,36,'tube']], [line(-24,-20,-24,25,24,25,24,-20),line(-24,2,24,2),line(0,25,0,36)]);
add('utube',4,'Tube en U',[[-24,-36,'tube'],[24,-36,'tube']],
  [line(-24,-36,-24,16,-16,24,16,24,24,16,24,-36),line(-17,-31,-17,14,-12,17,12,17,17,14,17,-31)]);
add('beaker',5,'Bécher',[],[line(-25,-21,-21,24,21,24,25,-21),line(-23,4,23,4),line(11,-12,20,-12),line(12,-4,20,-4)]);
add('flask',5,'Erlenmeyer',[[0,-36,'tube']],[line(0,-36,0,-26),line(-8,-26,-8,-8,-25,23,25,23,8,-8,8,-26,-8,-26),line(-17,10,17,10)]);
add('burette',5,'Burette',[[0,36,'tube']],[box(-6,-28,12,42),line(0,14,0,36),line(-12,19,12,19),...[-19,-12,-5,2].map(y=>line(-6,y,0,y))]);
add('thermometer',5,'Thermomètre',[[0,36,'thermal']],[box(-5,-24,10,36),ellipse(0,17,8),line(0,-18,0,17),line(0,25,0,36)],'T');
add('heater',5,'Plaque chauffante',[[0,-36,'thermal']],[box(-24,-9,48,18),line(-16,0,16,0),line(0,-36,0,-9)],'P');
add('bath',5,'Bain thermostaté',vertical('thermal'),[box(-26,-13,52,30),line(-26,-2,26,-2),line(0,-36,0,-13),line(0,17,0,36)],'T');
add('thermalres',5,'Résistance thermique',axial('thermal'),axialBody([box(-18,-8,36,16)]),'Rth');
add('wall',5,'Paroi',axial('thermal'),[box(-10,-24,20,48),line(-36,0,-10,0),line(10,0,36,0),line(-10,16,10,-4),line(-10,3,10,-17)]);
add('exchanger',5,'Échangeur',[...axial('tube'),[0,-36,'thermal'],[0,36,'thermal']],
  [...lead,box(-20,-20,40,40),line(-13,10,-5,-10,5,10,13,-10),line(0,-36,0,-20),line(0,20,0,36)]);
add('arrow',6,'Flèche',[],force(32,0));
add('axes',6,'Repère x, y',[],[line(-19,16,24,16,18,12),line(24,16,18,20),line(-19,16,-19,-22,-23,-16),line(-19,-22,-15,-16),text(24,5,'x'),text(-9,-19,'y')]);
add('annotation',6,'Texte',[],[],'Légende');
add('custom',6,'Bloc générique à quatre ports',branches('signal'),
  [box(-23,-21,46,42),line(-36,0,-23,0),line(23,0,36,0),line(0,-36,0,-21),line(0,21,0,36)],'Système');

add('switcher',0,'Inverseur électrique',[[-36,0,'electric'],[36,-12,'electric'],[36,12,'electric']],
  [line(-36,0,-12,0,14,-12),line(17,-12,36,-12),line(17,12,36,12),ellipse(16,-12,2),ellipse(16,12,2)]);
add('wattmeter',0,'Wattmètre',axial(),ringMeter('W'));
add('charge',2,'Charge ponctuelle',[],[ellipse(0,0,10),text(0,0,'+',14)],'q');
add('field',2,'Champ uniforme',[],[-13,0,13].flatMap(y=>[line(-28,y,28,y,20,y-5),line(28,y,20,y+5)]),'E⃗');
add('magnet',2,'Aimant N–S',[],[box(-25,-13,50,26),line(0,-13,0,13),text(-12,0,'N'),text(12,0,'S')]);
add('bench',2,'Rail / banc horizontal',[],[line(-32,-2,32,-2),line(-32,4,32,4),...[-24,-12,0,12,24].map(x=>line(x,4,x-5,10))]);
add('projectile',2,'Trajectoire parabolique',[],[line(-30,20,-21,6,-13,-4,-4,-11,5,-12,14,-9,24,1,32,16)]);
add('wave',6,'Onde sinusoïdale',[],[line(-32,0,-26,-8,-20,-12,-14,-8,-8,0,-2,8,4,12,10,8,16,0,22,-8,28,-12,34,-8)]);
optical('iris','Diaphragme iris',[ellipse(0,0,16,25),ellipse(0,0,5)]);
optical('objective','Objectif optique',[box(-15,-20,30,40),line(-6,-20,-6,20),line(6,-20,6,20)],'Obj.');
add('detectorLight',3,'Capteur optique',[[-36,0,'optical'],[36,0,'signal']],[...lead,box(-18,-16,36,32),text(0,0,'I')]);
add('pressureTap',4,'Prise de pression',[[-36,0,'tube'],[36,0,'tube'],[0,-36,'tube']],[line(-36,0,36,0),line(0,0,0,-36),ellipse(0,0,3)]);
add('stirrer',5,'Agitateur magnétique',[[0,-36,'thermal']],[box(-24,-8,48,20),ellipse(16,2,3),line(0,-36,0,-8),ellipse(0,-16,8,2)]);
add('condenser',5,'Réfrigérant',[...vertical('tube'),[36,-12,'tube'],[36,12,'tube']],
  [line(0,-36,0,36),box(-11,-22,22,44),line(11,-12,36,-12),line(11,12,36,12)]);
add('retort',5,'Ballon à distiller',[[0,-36,'tube'],[36,-12,'tube']],[ellipse(0,5,21),line(-6,-15,-6,-30,6,-30,6,-15),line(0,-36,0,-30),line(6,-12,36,-12)]);
add('probe',6,'Point de mesure',[],[ellipse(0,0,7),line(-11,0,11,0),line(0,-11,0,11)],'A');

export const opticConnectionStyles={
  ray:'Rayon lumineux',virtual:'Prolongement virtuel',segment:'Segment',arrow:'Flèche',doubleArrow:'Double flèche',
  curve:'Courbe',arc:'Arc schématique',construction:'Ligne de construction',dimension:'Cotation'
};
export const mountKinds={electric:'Électrique',tube:'Fluide',optical:'Optique',opticalAxis:'Axe optique',support:'Support',thermal:'Thermique',signal:'Signal',
  liquid:'Liquide',vapor:'Vapeur',coolant:'Eau de refroidissement',gas:'Gaz',vacuum:'Vide',joint:'Raccord de verrerie',probe:'Sonde',sample:'Échantillon',sound:'Onde acoustique',field:'Champ / induction'};
export const chemistryFamilies=['Verrerie et contenants','Séparation et synthèse','Préparation et chauffage','Mesure et électrochimie','Analyse instrumentale','Équipement et sécurité','Annotations'];
export function mountProfile(domain) {
  return domain==='chemistry'?
    {families:chemistryFamilies,templates:chemistryTemplates,kinds:['liquid','vapor','coolant','gas','vacuum','joint','probe','sample','support','thermal','electric','signal','optical']}:
    {families:mountFamilies,templates:mountTemplates,kinds:['electric','signal','support','optical','opticalAxis','tube','thermal','sound','field']};
}
export const physicsMountSubjects=['electric','optics','mechanics','thermal','fluids','waves','magnetism','measurements','general'];
export const blankMount=(domain='physics')=>domain==='chemistry'?{domain,nodes:[],links:[]}:{nodes:[],links:[]};
const bounded=n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<100000;
const field=s=>typeof s==='string'&&s.length<=100&&!/[\x00-\x1f]/.test(s);
export const mountLabelSides=['auto','haut','droite','bas','gauche'];
const goodId=s=>typeof s==='string'&&/^[\w-]{1,96}$/.test(s);
export const gridCoordinate=n=>Math.round(n/mountGrid)*mountGrid;
const standardLayers=[
  ['objects','Objets'],['connections','Liaisons'],['forces','Forces'],
  ['vectors','Vecteurs'],['guides','Constructions']
];
export function mountLayers(data) {
  const saved=new Map((data.layers??[]).map(layer=>[layer.id,layer]));
  return [...standardLayers.map(([id,name])=>saved.get(id)??{id,name}),
    ...(data.layers??[]).filter(layer=>!standardLayers.some(([id])=>id===layer.id))];
}
export function mountLayerFor(item) {
  if(item.layer) return item.layer;
  const type=item.mechanical?.style??item.key;
  if(['weight','force'].includes(type)) return 'forces';
  if(['velocity','vector'].includes(type)) return 'vectors';
  if(item.a) return 'connections';
  return item.refs?'guides':'objects';
}
export function mountLayerState(data) {
  const layers=new Map(mountLayers(data).map(layer=>[layer.id,layer]));
  const groups=new Map((data.groups??[]).map(g=>[g.id,g])),states=new Map();
  function record(item,refs=[]) {
    const base=layers.get(mountLayerFor(item))??{};
    let hidden=!!base.hidden,locked=!!base.locked;
    const visited=new Set();
    for(let id=item.group;id&&!visited.has(id);id=groups.get(id)?.parent) {
      visited.add(id);
      hidden||=!!groups.get(id)?.hidden;
      locked||=!!groups.get(id)?.locked;
    }
    for(const id of refs) {
      hidden||=!!states.get(id)?.hidden;
      locked||=!!states.get(id)?.locked;
    }
    states.set(item.id,{...base,hidden,locked});
  }
  for(const node of data.nodes) record(node);
  for(const link of data.links) record(link,[link.a.id,link.b.id,link.mechanical?.pulley]);
  for(const guide of data.guides??[]) record(guide,guide.refs);
  return item=>states.get(item.id)??layers.get(mountLayerFor(item))??{};
}
// Tout symbole dessiné peut changer de couleur. Les points d’attache et les études n’ont pas de trait propre.
export const paintable=key=>!['opticStudy','mechanicalEnd','opticalRayPoint','opticalAxisPoint','looseEnd','chemLooseEnd'].includes(key);
export function validateMount(data) {
  function assert(test) {if(!test) throw Error('Montage invalide.');}
  assert(Array.isArray(data?.nodes)&&Array.isArray(data?.links)&&data.nodes.length<=400&&data.links.length<=900);
  const domain=data.domain??'physics';
  assert(['physics','chemistry'].includes(domain));
  assert(data.subject==null||domain==='physics'&&physicsMountSubjects.includes(data.subject));
  assert(data.layers==null||domain==='physics'&&Array.isArray(data.layers)&&data.layers.length<=32);
  const layerIds=new Set(standardLayers.map(([id])=>id)),customLayerIds=new Set();
  const layers=(data.layers??[]).map(layer=>{
    assert(layer&&goodId(layer.id)&&!customLayerIds.has(layer.id)&&field(layer.name)&&layer.name.trim()&&
      (layer.hidden==null||typeof layer.hidden==='boolean')&&(layer.locked==null||typeof layer.locked==='boolean'));
    customLayerIds.add(layer.id);layerIds.add(layer.id);
    return {...unknownFields(layer,'shelf'),id:layer.id,name:layer.name,...(layer.hidden?{hidden:true}:{}),...(layer.locked?{locked:true}:{})};
  });
  // Les groupes ne portent aucune transformation. Les positions restent absolues.
  assert(data.groups==null||Array.isArray(data.groups)&&data.groups.length<=400);
  const parents=new Map();
  const groups=(data.groups??[]).map(g=>{
    assert(g&&goodId(g.id)&&!parents.has(g.id)&&field(g.name)&&g.name.trim()&&
      (g.parent==null||goodId(g.parent))&&(g.hidden==null||typeof g.hidden==='boolean')&&
      (g.locked==null||typeof g.locked==='boolean'));
    parents.set(g.id,g.parent);
    return {...unknownFields(g,'shelf'),id:g.id,name:g.name,...(g.parent?{parent:g.parent}:{}),
      ...(g.hidden?{hidden:true}:{}),...(g.locked?{locked:true}:{})};
  });
  for(const group of groups) {
    const path=new Set();
    for(let id=group.id;id;id=parents.get(id)) {
      if(!parents.has(id)||path.has(id)) throw Error('Groupe parent absent ou cycle de groupes.');
      path.add(id);
    }
  }
  const layerFor=item=>{
    assert(item.layer==null||domain==='physics'&&layerIds.has(item.layer));
    assert(item.group==null||parents.has(item.group));
    return {...(item.layer?{layer:item.layer}:{}),...(item.group?{group:item.group}:{})};
  };
  const known=new Map(),edges=new Set();
  const nodes=data.nodes.map(n=>{
    assert(n&&goodId(n.id)&&!known.has(n.id)&&mountSymbols.get(n.key)?.domain===domain&&bounded(n.x)&&bounded(n.y)&&[0,1,2,3].includes(n.turn)&&
      (n.angle==null||Number.isFinite(n.angle)&&n.angle>=0&&n.angle<90)&&typeof n.label==='string'&&n.label.length<=100&&[n.value,n.note].every(value=>value==null||field(value))&&
      (n.labelSide==null||mountLabelSides.includes(n.labelSide))&&
      (isLooseEnd(n.key)?mountProfile(domain).kinds.includes(n.portType):n.portType==null||['custom','chemCustom'].includes(n.key)&&mountProfile(domain).kinds.includes(n.portType)));
    assert(n.jointSize==null||typeof n.jointSize==='string'&&/^[1-9]\d?\/[1-9]\d?$/.test(n.jointSize));
    assert(n.callouts==null||Array.isArray(n.callouts)&&n.callouts.length<=16&&n.callouts.every(c=>
      c&&(c.target===undefined||['interface','upper','deposit','return'].includes(c.target))&&(c.offset===undefined||Number.isFinite(c.offset)&&Math.abs(c.offset)<=500)&&bounded(c.x)&&bounded(c.y)&&Math.abs(c.x)<=1000&&Math.abs(c.y)<=1000&&['left','right'].includes(c.side)&&
      typeof c.text==='string'&&c.text.trim()&&c.text.length<=480&&!/[\x00-\x08\x0b-\x1f]/.test(c.text)));
    assert(n.optics==null||typeof n.optics==='object'&&!Array.isArray(n.optics)&&Object.entries(n.optics).every(([field,value])=>
      opticalProperties[n.key]?.includes(field)&&validOptical(field,value)));
    assert(n.pendulumAngle==null||n.key==='pendulum'&&Number.isFinite(n.pendulumAngle)&&Math.abs(n.pendulumAngle)<=180);
    const study=n.study===undefined?null:normalizeStudy(n.study);
    assert(study===null||n.key==='opticStudy');
    const vector=n.vector===undefined?null:cleanOpticVector(n.vector);
    const provenance=n.provenance===undefined?null:cleanOpticProvenance(n.provenance);
    assert(!vector||opticVectors[n.key]||n.key==='opticImported'&&provenance);
    assert(!provenance||n.key==='opticImported'&&vector);
    const spec=mountSymbols.get(n.key);
    const glasswarePart=spec.domain==='chemistry'&&spec.family<=1;
    const paint=n.paint;
    assert(paint===undefined||paintable(n.key)&&paint&&
      /^[#][0-9a-f]{6}$/i.test(paint.color)&&Number.isFinite(paint.opacity)&&paint.opacity>=.05&&paint.opacity<=1&&
      Number.isFinite(paint.scale)&&paint.scale>=.25&&paint.scale<=4&&Number.isFinite(paint.weight)&&paint.weight>=.4&&paint.weight<=5);
    assert(n.scale==null||Number.isFinite(n.scale)&&n.scale>=.25&&n.scale<=4);
    assert([n.flipX,n.flipY].every(value=>value==null||(domain==='physics'||glasswarePart||scientificArt.get(n.key)?.usage==='object')&&typeof value==='boolean'));
    assert(n.hideHighlights==null||glasswarePart&&typeof n.hideHighlights==='boolean');
    const copy={...unknownFields(n,'node'),...layerFor(n),...(n.contents===undefined?{}:{contents:cleanContents(n.key,n.contents)}),...(n.hideHighlights?{hideHighlights:true}:{}),...(n.flipX?{flipX:true}:{}),...(n.flipY?{flipY:true}:{}),id:n.id,key:n.key,x:n.x,y:n.y,turn:n.turn,label:n.label,
      ...(n.angle?{angle:n.angle}:{}),...(n.pendulumAngle!=null?{pendulumAngle:n.pendulumAngle}:{}),...(n.scale&&n.scale!==1?{scale:n.scale}:{}),...(n.value?{value:n.value}:{}),...(n.note?{note:n.note}:{}),
      ...(study?{study}:{}),...(vector?{vector}:{}),...(provenance?{provenance}:{}),...(paint?{paint:{color:paint.color,opacity:paint.opacity,scale:paint.scale,weight:paint.weight}}:{}),
      ...(n.labelSide&&n.labelSide!=='auto'?{labelSide:n.labelSide}:{}),...(n.optics&&Object.keys(n.optics).length?{optics:{...n.optics}}:{}),
      ...(n.jointSize?{jointSize:n.jointSize}:{}),...(n.callouts?.length?{callouts:n.callouts.map(({x,y,side,text,offset,target})=>({x,y,side,text,...(target?{target}:{}),...(offset?{offset}:{})}))}:{}),...(n.portType?{portType:n.portType}:{})};
    if(n.electricStyle!==undefined) {
      const style=n.electricStyle;
      assert(style&&typeof style==='object'&&!Array.isArray(style)&&isCircuitSymbol(n.key));
      const {weight,length,shape}=style;
      assert(weight===undefined||Number.isFinite(weight)&&weight>=.4&&weight<=5);
      assert(length===undefined||hasAxialLeads(n.key)&&Number.isFinite(length)&&length>=48&&length<=192);
      assert(shape===undefined||resistorShapes.includes(n.key)&&['eu','us'].includes(shape));
      const clean={};
      if(weight!==undefined&&weight!==1) clean.weight=weight;
      if(length!==undefined&&length!==72) clean.length=length;
      if(shape==='us') clean.shape=shape;
      if(Object.keys(clean).length) copy.electricStyle=clean;
    }
    if(n.netScope!=null) {
      assert(goodId(n.netScope)&&['earth','rail','netLabel'].includes(n.key));
      copy.netScope=n.netScope;
    }
    if(n.realModel!==undefined) copy.realModel=cleanRealModel(n.key,n.realModel);
    if(n.sense!=null) {
      const ports=mountSymbols.get(n.key).ports;
      assert(ports.length===2&&ports.every(p=>p[2]==='electric')&&Array.isArray(n.sense)&&n.sense.length===2&&n.sense.every(x=>x===1||x===-1));
      copy.sense=[...n.sense];
    }
    if(n.netOffset!=null) {
      assert(domain==='physics'&&Array.isArray(n.netOffset)&&n.netOffset.length===2&&n.netOffset.every(v=>Number.isFinite(v)&&Math.abs(v)<=150));
      copy.netOffset=[...n.netOffset];
    }
    known.set(n.id,copy);return copy;
  });
  const point=ref=>{
    const n=known.get(ref?.id);
    assert(n&&Number.isInteger(ref.port)&&mountSymbols.get(n.key).ports[ref.port]);
    return {id:ref.id,port:ref.port};
  };
  const occupied=new Set();
  const nodeRefs=new Map(known);
  const links=data.links.map(l=>{
    assert(l&&goodId(l.id)&&!known.has(l.id));known.set(l.id,null);
    const a=point(l.a),b=point(l.b),key=edgeKey(a,b),p=mountPort(known.get(a.id),a.port),q=mountPort(known.get(b.id),b.port);
    assert(a.id!==b.id&&!edges.has(key)&&p.kind===q.kind&&(l.rigid===undefined||l.rigid===true));
    if(l.rigid) {
      assert(rigidKind(p.kind)&&facing(p,q)&&Math.hypot(p.x-q.x,p.y-q.y)<1e-6&&
        !occupied.has(portKey(a))&&!occupied.has(portKey(b)));
      occupied.add(portKey(a));occupied.add(portKey(b));
    }
    const mechanical=l.mechanical;
    if(mechanical!=null) {
      assert(!l.rigid&&domain==='physics'&&p.kind==='support'&&Object.hasOwn(mechanicalStyles,mechanical.style));
      assert(mechanical.label==null||field(mechanical.label));
      assert(mechanical.coils==null||Number.isInteger(mechanical.coils)&&mechanical.coils>=2&&mechanical.coils<=30);
      assert(mechanical.amplitude==null||Number.isFinite(mechanical.amplitude)&&mechanical.amplitude>=1&&mechanical.amplitude<=50);
      assert(mechanical.tips==null||validTips(mechanical.tips));
      assert(mechanical.offset==null||Number.isFinite(mechanical.offset)&&Math.abs(mechanical.offset)<=500);
      assert(mechanical.extensions==null||typeof mechanical.extensions==='boolean');
      assert(mechanical.curve==null||Number.isFinite(mechanical.curve)&&Math.abs(mechanical.curve)<=2);
      assert(mechanical.pulley==null||mechanical.style==='rope'&&nodeRefs.get(mechanical.pulley)?.key==='pulley'&&
        mechanical.pulley!==a.id&&mechanical.pulley!==b.id);
      assert(mechanical.clockwise==null||typeof mechanical.clockwise==='boolean');
      assert(mechanical.follow==null||['fixed','local'].includes(mechanical.follow)&&['force','vector'].includes(mechanical.style)&&nodeRefs.get(b.id).key==='mechanicalEnd');
    }
    const hose=l.hose;
    if(hose!=null) assert(!l.rigid&&hoseKinds.has(p.kind)&&typeof hose.color==='string'&&
      /^#[0-9a-f]{6}$/i.test(hose.color)&&Number.isFinite(hose.diameter)&&hose.diameter>=0.5&&hose.diameter<=12);
    const bends=l.bends;
    assert(bends===undefined||!l.rigid&&p.kind==='electric'&&
      Array.isArray(bends)&&bends.length<=48&&bends.every(v=>Array.isArray(v)&&v.length===2&&v.every(bounded)));
    assert(l.ray==null||l.ray===true&&p.kind==='optical');
    assert(l.opticStyle==null||p.kind==='optical'&&Object.hasOwn(opticConnectionStyles,l.opticStyle));
    assert(l.simulated==null||p.kind==='optical'&&l.simulated===true);
    const mark=l.mark;
    if(mark!=null) assert(p.kind==='electric'&&[-1,0,1].includes(mark.dir)&&
      Number.isInteger(mark.position)&&mark.position>=5&&mark.position<=95&&
      typeof mark.text==='string'&&mark.text.length<=32);
    edges.add(key);
    return {...unknownFields(l,'link'),...layerFor(l),...(mark?{mark:{dir:mark.dir,position:mark.position,text:mark.text}}:{}),id:l.id,a,b,...(hose?{hose:{color:hose.color,diameter:hose.diameter}}:{}),...(l.ray?{ray:true}:{}),...(l.opticStyle?{opticStyle:l.opticStyle}:{}),...(l.simulated?{simulated:true}:{}),...(l.rigid?{rigid:true}:{}),...(bends?{bends:bends.map(v=>[...v])}:{}),
      ...(mechanical?{mechanical:Object.fromEntries(['tips','offset','extensions','style','label','coils','amplitude','curve','pulley','clockwise','follow']
        .filter(key=>mechanical[key]!=null).map(key=>[key,key==='tips'?[...mechanical.tips]:mechanical[key]]))}:{})};
  });
  let guides=[];
  if(data.guides!=null) {
    assert(domain==='physics'&&Array.isArray(data.guides)&&data.guides.length<=96);
    const linkRefs=new Map(links.map(l=>[l.id,l]));
    guides=data.guides.map(guide=>{
      assert(guide&&goodId(guide.id)&&!known.has(guide.id)&&Object.hasOwn(guideTypes,guide.type));
      const spec=guideTypes[guide.type];
      assert(Array.isArray(guide.refs)&&guide.refs.length===spec.refs.length&&new Set(guide.refs).size===guide.refs.length);
      assert(spec.refs.every((kind,index)=>{
        const id=guide.refs[index];
        if(kind==='point') return nodeRefs.get(id)?.key==='mechanicalPoint';
        return kind==='curve'?isMechanicalTrajectory(linkRefs.get(id)):isMechanicalVector(linkRefs.get(id));
      }));
      known.set(guide.id,null);
      const copy={...unknownFields(guide,'guide'),...layerFor(guide),id:guide.id,type:guide.type,refs:[...guide.refs]};
      if(isSpatialGuide(guide.type)) {
        assert(Number.isFinite(guide.height)&&Math.abs(guide.height)<=5000&&(guide.topView==null||typeof guide.topView==='boolean'));
        assert(guide.angularMode==null||guide.type==='spherical'&&['colatitude','elevation'].includes(guide.angularMode));
        copy.height=guide.height;
        if(guide.topView) copy.topView=true;
        if(guide.angularMode==='elevation') copy.angularMode='elevation';
      }
      if(guide.type==='frenet') {
        assert(Number.isFinite(guide.t)&&guide.t>=0&&guide.t<=1&&(guide.circle==null||typeof guide.circle==='boolean'));
        Object.assign(copy,{t:guide.t,...(guide.circle?{circle:true}:{})});
      }
      if(guide.type==='angle') {
        assert((guide.oriented==null||typeof guide.oriented==='boolean')&&(guide.label==null||field(guide.label)));
        if(guide.oriented) copy.oriented=true;
        if(guide.label) copy.label=guide.label;
      }
      if(guide.type==='sum') {
        assert(guide.subtract==null||typeof guide.subtract==='boolean');
        if(guide.subtract) copy.subtract=true;
      }
      return copy;
    });
  }
  for(const id of parents.keys()) assert(!known.has(id));
  return {...unknownFields(data,'mount'),...blankMount(domain),nodes,links,...(groups.length?{groups}:{}),...(layers.length?{layers}:{}),...(guides.length?{guides}:{}),...Object.fromEntries(['netColors','potentials','loops'].filter(k=>domain==='physics'&&data[k]===true).map(k=>[k,true])),...(domain==='physics'&&data.numbered===true?{numbered:true}:{}),
    ...(domain==='physics'&&data.readings&&Number.isFinite(data.readings.hz)&&data.readings.hz>=0&&data.readings.hz<=1e10?{readings:{hz:data.readings.hz}}:{}),
    ...(data.subject?{subject:data.subject}:{})};
}
export function quarter(x,y,turn) {
  switch(turn) {case 1:return [-y,x];case 2:return [-x,-y];case 3:return [y,-x];default:return [x,y];}
}
export function rotateCoordinates(x,y,degrees) {
  const turn=((degrees%360)+360)%360;
  if(turn===0) return [x,y];
  if(turn===90) return [-y,x];
  if(turn===180) return [-x,-y];
  if(turn===270) return [y,-x];
  const r=turn*Math.PI/180,c=Math.cos(r),s=Math.sin(r);
  return [x*c-y*s,x*s+y*c];
}
export const mountAngle=node=>90*node.turn+(node.angle??0);
export const resistorShapes=['resistor','variable'];
export function isCircuitSymbol(key) {
  const spec=mountSymbols.get(key);
  return spec?.domain==='physics'&&spec.family<=1&&spec.ports.some(p=>p[2]==='electric')&&
    !['corner','junction','netLabel','looseEnd'].includes(key);
}
export function hasAxialLeads(key) {
  const ports=mountSymbols.get(key)?.ports;
  return isCircuitSymbol(key)&&ports.length===2&&ports.every(([x,y,type],i)=>type==='electric'&&y===0&&x===(i?36:-36));
}
// Only the lead ends move. Both the renderer and the router use local coordinates.
export function leadX(node,x,y) {
  return node.electricStyle?.length&&Math.abs(x)===36&&y===0?Math.sign(x)*node.electricStyle.length/2:x;
}
export const mountSize=node=>(node.scale??1)*(node.paint?.scale??1);
export function mountOrientation(degrees) {
  const full=((degrees%360)+360)%360,turn=Math.floor((full+1e-8)/90);
  return {turn:turn%4,angle:Math.max(0,full-turn*90)};
}
const orthogonalDirection=({dx,dy})=>Math.abs(dx)<1e-10&&Math.abs(dy)<1e-10?[0,0]:
  Math.abs(dx)+1e-10>=Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];
function pendulumBob(node) {
  if(node.pendulumAngle==null) return [20,20];
  const theta=node.pendulumAngle*Math.PI/180,radius=Math.hypot(20,44);
  return [radius*Math.sin(theta),-24+radius*Math.cos(theta)];
}
export function pendulumGlyph(node) {
  const [x,y]=pendulumBob(node);
  return [line(-15,-24,15,-24),line(0,-36,0,-24,x,y),ellipse(x,y,8)];
}
export function mountLocal(node,x,y) {
  return rotateCoordinates(node.flipX?-x:x,node.flipY?-y:y,mountAngle(node));
}
export function mountPort(n,index) {
  let [x,y,nominal,direction]=mountSymbols.get(n.key).ports[index];
  if(n.key==='pendulum'&&index===2) [x,y]=pendulumBob(n);
  if(focalLenses.includes(n.key)&&index>=5) {
    const focal=n.optics?.focal;
    if(typeof focal==='number') x=(index===5?-1:1)*focal;
    if(focal===undefined) x=0;
  } else {x=leadX(n,x,y)*mountSize(n);y*=mountSize(n);}
  const kind=n.portType??nominal;
  const [a,b]=mountLocal(n,x,y);
  const horizontal=direction==='horizontal'||(direction!=='vertical'&&Math.abs(x)>=Math.abs(y));
  const explicit=typeof direction==='number';
  const local=explicit?rotateCoordinates(1,0,direction):[horizontal?Math.sign(x):0,horizontal?0:Math.sign(y)];
  const [dx,dy]=mountLocal(n,...local);
  return {x:n.x+a,y:n.y+b,dx,dy,kind,id:n.id,port:index};
}
const portKey=ref=>ref.id+':'+ref.port;
const edgeKey=(a,b)=>[portKey(a),portKey(b)].sort().join('|');
const rigidKind=kind=>kind==='joint'||kind==='support';
const facing=(a,b)=>Math.hypot(a.dx+b.dx,a.dy+b.dy)<1e-8;
const portIsOccupied=(data,r)=>data.links.some(l=>l.rigid&&(portKey(l.a)===portKey(r)||portKey(l.b)===portKey(r)));
export function rigidMembers(data,id) {
  const found=new Set([id]),pending=[id],adj=new Map();
  for(const l of data.links) if(l.rigid) {
    for(const [a,b] of [[l.a.id,l.b.id],[l.b.id,l.a.id]]) {
      if(!adj.has(a)) adj.set(a,[]);
      adj.get(a).push(b);
    }
  }
  while(pending.length) for(const key of adj.get(pending.pop())??[]) {
    if(found.has(key)) continue;
    found.add(key);pending.push(key);
  }
  return found;
}
export function moveMountNode(data,id,changes) {
  const old=data.nodes.find(n=>n.id===id);
  if(!old) throw Error('Composant introuvable.');
  const next={...old,...changes};
  if(!next.angle) delete next.angle;
  const group=rigidMembers(data,id),delta=mountAngle(next)-mountAngle(old),ratio=mountSize(next)/mountSize(old);
  const updated=data.nodes.map(n=>{
    if(n===old) return next;
    if(!group.has(n.id)) return n;
    const [x,y]=rotateCoordinates(n.x-old.x,n.y-old.y,delta);
    const moved={...n,x:next.x+x*ratio,y:next.y+y*ratio,...mountOrientation(mountAngle(n)+delta)};
    if(ratio!==1) moved.scale=Math.max(.25,Math.min(4,(n.scale??1)*ratio));
    if(!moved.angle) delete moved.angle;
    return moved;
  });
  const before=new Map(data.nodes.map(n=>[n.id,n])),after=new Map(updated.map(n=>[n.id,n]));
  for(const link of data.links) {
    if(!link.mechanical?.follow||!group.has(link.a.id)||group.has(link.b.id)) continue;
    const source=before.get(link.a.id),target=after.get(link.a.id),end=before.get(link.b.id);
    const a=mountPort(source,link.a.port),b=mountPort(target,link.a.port);
    const angle=link.mechanical.follow==='local'?mountAngle(target)-mountAngle(source):0;
    const [dx,dy]=rotateCoordinates(end.x-a.x,end.y-a.y,angle);
    after.set(end.id,{...end,x:b.x+dx,y:b.y+dy});
  }
  return {...data,nodes:[...after.values()]};
}
export function connectMount(data,a,b,id,{rigid=null}={}) {
  const first=data.nodes.find(n=>n.id===a.id),next=data.nodes.find(n=>n.id===b.id);
  if(!first||!next||first===next) throw Error('Choisis deux bornes de composants distincts.');
  if(!mountSymbols.get(first.key).ports[a.port]||!mountSymbols.get(next.key).ports[b.port]) throw Error('Borne inconnue.');
  const p=mountPort(first,a.port),q=mountPort(next,b.port);
  if(p.kind!==q.kind) throw Error('Ces deux bornes ne transportent pas le même type de liaison.');
  const attach=rigid??rigidKind(p.kind),key=edgeKey(a,b);
  const existing=data.links.find(l=>edgeKey(l.a,l.b)===key);
  if(existing&&Boolean(existing.rigid)===attach) return data;
  let positioned=data;
  if(attach) {
    if(!rigidKind(p.kind)) throw Error('Ces bornes ne sont pas des points d’emboîtement.');
    if(portIsOccupied(data,a)||portIsOccupied(data,b)) throw Error('Ce raccord est déjà occupé. Détache d’abord la pièce.');
    if(rigidMembers(data,first.id).has(next.id)) {
      if(!facing(p,q)||Math.hypot(p.x-q.x,p.y-q.y)>1e-6) throw Error('Impossible de refermer cet assemblage dans cette position.');
    } else {
      const delta=Math.atan2(-p.dy,-p.dx)-Math.atan2(q.dy,q.dx);
      const orientation=mountOrientation(mountAngle(next)+delta*180/Math.PI);
      const endpoint=mountPort({...next,...orientation},b.port);
      positioned=moveMountNode(data,next.id,{...orientation,x:next.x+p.x-endpoint.x,y:next.y+p.y-endpoint.y});
    }
  }
  const link={id,a:{id:a.id,port:a.port},b:{id:b.id,port:b.port},...(attach?{rigid:true}:{})};
  return {...positioned,links:[...positioned.links.filter(l=>l!==existing),link]};
}
export function mountConnectionOptions(data,from,to,{flexibleSupport=false}={}) {
  const first=data.nodes.find(n=>n.id===from.id),second=data.nodes.find(n=>n.id===to.id);
  if(!first||!second||first===second) throw Error('Choisis deux objets distincts.');
  const candidates=(node,ref)=>mountSymbols.get(node.key).ports.flatMap((_,i)=>{
    const allowed=ref.port!=null?ref.port===i:!flexibleSupport||node.key!=='block'||i>=2;
    return allowed?[mountPort(node,i)]:[];
  });
  const options=[],group=rigidMembers(data,first.id);
  for(const a of candidates(first,from)) for(const b of candidates(second,to)) {
    if(a.kind!==b.kind||(rigidKind(a.kind)&&!(a.kind==='support'&&flexibleSupport)&&(portIsOccupied(data,a)||portIsOccupied(data,b)))) continue;
    if(data.links.some(link=>edgeKey(link.a,link.b)===edgeKey(a,b))) continue;
    const dx=b.x-a.x,dy=b.y-a.y,distance=Math.hypot(dx,dy);
    const penalty=distance?(Math.max(0,-(a.dx*dx+a.dy*dy))+Math.max(0,b.dx*dx+b.dy*dy))/distance*18:0;
    const rigid=rigidKind(a.kind)&&!(a.kind==='support'&&flexibleSupport);
    if(rigid&&group.has(b.id)&&(!facing(a,b)||distance>1e-6)) continue;
    options.push({a,b,kind:a.kind,rigid,score:distance+penalty});
  }
  return options.sort((x,y)=>x.score-y.score);
}
export function chooseMountConnection(data,from,to,settings) {
  const best=mountConnectionOptions(data,from,to,settings)[0];
  if(!best) throw Error('Aucun raccord compatible et libre. Tu peux viser une borne précise.');
  return {a:best.a,b:best.b,kind:best.kind};
}
export const hoseKinds=new Set(['tube','coolant','liquid','vacuum','gas','vapor']);
export const isLooseEnd=key=>key==='looseEnd'||key==='chemLooseEnd';
export function mountLinkMode(link,kind) {
  if(link.rigid) return 'rigid';
  if(kind==='electric') return 'electric';
  return kind==='optical'||kind==='opticalAxis'||link.mechanical?'geometry':'flexible';
}
function editableEnd(data,link,side) {
  if(!link||link.rigid||!['a','b'].includes(side)||!data.links.includes(link)) return false;
  const state=mountLayerState(data)(link);
  return !state.locked&&!state.hidden;
}
// A missing target is cancellation. Only releaseMountEnd creates a free point.
export function rewireMount(data,link,side,ref) {
  if(!ref||!editableEnd(data,link,side)||!Number.isInteger(ref.port)) return data;
  const dest=data.nodes.find(n=>n.id===ref.id),old=link[side],fixed=link[side==='a'?'b':'a'];
  if(!dest||!mountSymbols.get(dest.key).ports[ref.port]||fixed.id===ref.id||
    link.mechanical?.pulley===ref.id||portKey(old)===portKey(ref)) return data;
  const state=mountLayerState(data)(dest);
  if(state.hidden||state.locked||link.mechanical?.follow&&side==='b'&&dest.key!=='mechanicalEnd') return data;
  const origin=data.nodes.find(n=>n.id===old.id);
  if(!origin||mountPort(origin,old.port).kind!==mountPort(dest,ref.port).kind||
    data.links.some(l=>l!==link&&edgeKey(l.a,l.b)===edgeKey(fixed,ref))) return data;
  const links=data.links.map(l=>l===link?{...l,[side]:{id:ref.id,port:ref.port}}:l);
  const remove=isLooseEnd(origin.key)&&!links.some(l=>l.a.id===old.id||l.b.id===old.id);
  return {...data,links,nodes:remove?data.nodes.filter(n=>n!==origin):data.nodes};
}
export function releaseMountEnd(data,link,side,point,id) {
  if(!editableEnd(data,link,side)||!bounded(point?.x)||!bounded(point?.y)||
    !goodId(id)||data.nodes.length>=400||[...data.nodes,...data.links].some(item=>item.id===id)) return data;
  const ref=link[side],origin=data.nodes.find(n=>n.id===ref.id);
  if(!origin) return data;
  const portType=mountPort(origin,ref.port).kind;
  if(mountLinkMode(link,portType)==='geometry'||rigidKind(portType)) return data;
  const key=data.domain==='chemistry'?'chemLooseEnd':'looseEnd';
  const end={id,key,portType,x:point.x,y:point.y,turn:0,label:'',...(link.layer?{layer:link.layer}:{}),...(link.group?{group:link.group}:{})};
  const draft={...data,nodes:[...data.nodes,end]};
  const result=rewireMount(draft,link,side,{id,port:0});
  return result===draft?data:result;
}
export function detachMountNode(data,id,port=null) {
  const matches=r=>r.id===id&&(port===null||r.port===port);
  const links=data.links.filter(l=>!l.rigid||!matches(l.a)&&!matches(l.b));
  return links.length===data.links.length?data:{...data,links};
}
export function mountConnectionTarget(data,from,point,radius,{flexibleSupport=false,wireId=null}={}) {
  const origin=data.nodes.find(node=>node.id===from.id);
  if(!origin) return null;
  const start=mountPort(origin,from.port),layer=mountLayerState(data);
  const rigid=rigidKind(start.kind)&&!(start.kind==='support'&&flexibleSupport);
  const group=rigid?rigidMembers(data,start.id):null,occupied=rigid&&portIsOccupied(data,start);
  const same=(a,b)=>a.id===b.id&&a.port===b.port;
  let candidate=null,blocked=null;
  for(const node of data.nodes) {
    if(layer(node).hidden||layer(node).locked) continue;
    for(const [index] of mountSymbols.get(node.key).ports.entries()) {
      if(origin===node) continue;
      if(flexibleSupport&&node.key==='block'&&index<2) continue;
      if(index>=5&&mountSymbols.get(node.key).family===3&&node.optics?.focal==null) continue;
      const end=mountPort(node,index),distance=Math.hypot(end.x-point.x,end.y-point.y);
      if(distance>radius) continue;
      const duplicate=data.links.some(link=>same(link.a,start)&&same(link.b,end)||same(link.b,start)&&same(link.a,end));
      const joined=group?.has(end.id);
      const possible=start.kind===end.kind&&!duplicate&&(!rigid||!occupied&&!portIsOccupied(data,end))&&
        (!joined||facing(start,end)&&Math.hypot(start.x-end.x,start.y-end.y)<1e-6);
      if(possible) {
        if(!candidate||distance<candidate.distance) candidate={end,distance};
      } else if(!blocked||distance<blocked.distance) blocked={end,distance,blocked:true};
    }
  }
  if(candidate) return candidate;
  if(wireId&&start.kind==='electric') {
    const link=data.links.find(item=>item.id===wireId);
    const node=link&&data.nodes.find(item=>item.id===link.a.id);
    if(node&&!link.rigid&&!layer(link).hidden&&!layer(link).locked&&mountPort(node,link.a.port).kind==='electric') {
      const end=nearestWirePoint(link,data,point);
      if(end&&end.distance<=radius&&Math.hypot(start.x-end.x,start.y-end.y)>1e-6) return {end,wireId};
    }
  }
  return blocked;
}

// The editor supplies CSS pixels per drawing unit. Only port matches may create a link.
export function smartMountSnap(data,node,{scale=1,radius=8,previous,ports=true,geometry=true,exclude=()=>false}={}) {
  const members=rigidMembers(data,node.id),layer=mountLayerState(data);
  const local=(n,x,y)=>{
    const [dx,dy]=mountLocal(n,x*mountSize(n),y*mountSize(n));
    return {x:n.x+dx,y:n.y+dy};
  };
  const occupied=new Set(data.links.filter(l=>l.rigid).flatMap(l=>[portKey(l.a),portKey(l.b)]));
  const available=p=>!rigidKind(p.kind)||!occupied.has(portKey(p));
  const pins=ports?mountSymbols.get(node.key).ports.map((_,i)=>mountPort(node,i)).filter(available):[];
  const surfaces={mechanicalGround:[-36,0,36,0],bench:[-32,-2,32,-2],incline:[-30,20,30,-21]};
  let best=null;
  const axes={};
  function better(old,id,distance,held=previous===id) {
    if(distance>radius) return false;
    const score=distance-(held?3:0);
    return !old||score<old.score||score===old.score&&id<old.id?{id,score}:false;
  }
  function offer(kind,id,to,from=node,pair={}) {
    const dx=to.x-from.x,dy=to.y-from.y,port=kind==='port';
    if(best?.a&&!port) return;
    const rank=better(port&&!best?.a?null:best,id,Math.hypot(dx,dy)*scale);
    if(rank) best={...rank,node:{...node,x:node.x+dx,y:node.y+dy},target:{kind,id,x:to.x,y:to.y},...pair};
  }
  for(const n of data.nodes) {
    if(members.has(n.id)||layer(n).hidden||exclude(n)) continue;
    if(pins.length&&!layer(n).locked) {
      for(const [i] of mountSymbols.get(n.key).ports.entries()) {
        const b=mountPort(n,i);
        if(!available(b)) continue;
        for(const a of pins) if(a.kind===b.kind&&facing(a,b))
          offer('port',n.id+':port:'+i+':'+a.port,b,a,{a,b});
      }
    }
    if(!geometry||best?.a) continue;
    offer(['pivot','fulcrum','pulley'].includes(n.key)?'pivot':'center',n.id+':center',n);
    const [w,h]=n.key==='block'?[22,17]:mountExtent({...n,turn:0,angle:0,scale:1,paint:undefined});
    for(const x of [-w,w]) for(const y of [-h,h]) offer('corner',n.id+':corner:'+x+':'+y,local(n,x,y));
    if(surfaces[n.key]) {
      const [x,y,u,v]=surfaces[n.key],a=local(n,x,y),b=local(n,u,v);
      const foot=node.key==='block'?local(node,0,17):node;
      const dx=b.x-a.x,dy=b.y-a.y,t=((foot.x-a.x)*dx+(foot.y-a.y)*dy)/(dx*dx+dy*dy);
      if(t>=0&&t<=1) offer('surface',n.id+':surface',{x:a.x+t*dx,y:a.y+t*dy},foot);
    }
    for(const axis of ['x','y']) {
      const id=n.id+':'+axis;
      const rank=better(axes[axis],id,Math.abs(node[axis]-n[axis])*scale,previous?.split('|').includes(id));
      if(rank) axes[axis]={...rank,axis,x:n.x,y:n.y};
    }
  }
  if(best) return best;
  if(axes.x&&axes.y&&Math.hypot(axes.x.x-node.x,axes.y.y-node.y)*scale>radius)
    delete axes[axes.x.score<=axes.y.score?'y':'x'];
  const guides=Object.values(axes);
  if(!guides.length) return null;
  const x=axes.x?.x??node.x,y=axes.y?.y??node.y;
  return {node:{...node,x,y},guides,target:{x,y,kind:guides.length===2?'intersection':'axis',id:guides.map(g=>g.id).join('|')}};
}

export function snapMount(data,node,magnet=true) {
  if(!magnet) return {node,a:null,b:null};
  const draft={...node,x:gridCoordinate(node.x),y:gridCoordinate(node.y)},members=rigidMembers(data,node.id);
  let best=null,smallest=18;
  if(magnet) for(const [index] of mountSymbols.get(node.key).ports.entries()) {
    const a=mountPort(draft,index);
    if(rigidKind(a.kind)&&portIsOccupied(data,a)) continue;
    for(const n of data.nodes) {
      if(members.has(n.id)) continue;
      for(const [i] of mountSymbols.get(n.key).ports.entries()) {
        const b=mountPort(n,i);
        if(a.kind!==b.kind||!facing(a,b)||rigidKind(a.kind)&&portIsOccupied(data,b)) continue;
        const distance=Math.hypot(a.x-b.x,a.y-b.y);
        if(distance>=smallest) continue;
        smallest=distance;
        best={a,b,node:{...draft,x:draft.x+b.x-a.x,y:draft.y+b.y-a.y}};
      }
    }
  }
  return best??{node:draft,a:null,b:null};
}
export function routeMount(a,b,obstacles=[]) {
  if(a.x===b.x&&a.y===b.y) return [[a.x,a.y]];
  if(a.kind==='optical'||a.kind==='opticalAxis') return [[a.x,a.y],[b.x,b.y]];
  const [dxA,dyA]=orthogonalDirection(a),[dxB,dyB]=orthogonalDirection(b);
  const start=[a.x,a.y],finish=[b.x,b.y],p=[a.x+12*dxA,a.y+12*dyA],q=[b.x+12*dxB,b.y+12*dyB];
  const lines=[[p,[q[0],p[1]],q],[p,[p[0],q[1]],q]];
  const mids=[gridCoordinate((p[0]+q[0])/2),gridCoordinate((p[1]+q[1])/2)];
  const xs=[mids[0],Math.min(p[0],q[0])-36,Math.max(p[0],q[0])+36];
  const ys=[mids[1],Math.min(p[1],q[1])-36,Math.max(p[1],q[1])+36];
  const minX=Math.min(p[0],q[0])-130,maxX=Math.max(p[0],q[0])+130;
  const minY=Math.min(p[1],q[1])-130,maxY=Math.max(p[1],q[1])+130;
  const walls=obstacles.filter(n=>n.x>minX&&n.x<maxX&&n.y>minY&&n.y<maxY)
    .map(n=>({x:n.x,y:n.y,ext:mountExtent(n)}));
  for(const n of walls.slice(0,24)) {
    const [rx,ry]=n.ext;
    xs.push(gridCoordinate(n.x-rx-14),gridCoordinate(n.x+rx+14));
    ys.push(gridCoordinate(n.y-ry-14),gridCoordinate(n.y+ry+14));
  }
  for(const x of new Set(xs)) lines.push([p,[x,p[1]],[x,q[1]],q]);
  for(const y of new Set(ys)) lines.push([p,[p[0],y],[q[0],y],q]);
  const obstaclePenalty=(u,v)=>{
    const x0=Math.min(u[0],v[0]),x1=Math.max(u[0],v[0]),y0=Math.min(u[1],v[1]),y1=Math.max(u[1],v[1]);
    return walls.reduce((sum,n)=>{
      const [rx,ry]=n.ext,margin=4;
      return sum+(x0<n.x+rx+margin&&x1>n.x-rx-margin&&y0<n.y+ry+margin&&y1>n.y-ry-margin?1500:0);
    },0);
  };
  const score=points=>points.slice(1).reduce((s,v,i)=>{
    const u=points[i];
    return s+Math.abs(v[0]-u[0])+Math.abs(v[1]-u[1])+obstaclePenalty(u,v);
  },points.length*2);
  let best=null,penalty=Infinity;
  for(const route of lines) {
    const distinct=[start,...route,finish].filter((v,i,seq)=>!i||v[0]!==seq[i-1][0]||v[1]!==seq[i-1][1]);
    const path=distinct.filter((q,i,seq)=>{
      if(!i||i===seq.length-1) return true;
      const p=seq[i-1],r=seq[i+1];
      return !((p[0]===q[0]&&q[0]===r[0]&&(q[1]-p[1])*(r[1]-q[1])>0)||
        (p[1]===q[1]&&q[1]===r[1]&&(q[0]-p[0])*(r[0]-q[0])>0));
    });
    // A turn back along a lead would draw the wire over its own component.
    // Prefer opposite sides for the two rails of an inline parallel pair.
    let value=score(path);
    if(a.kind==='electric'&&path.length>1) {
      const first=path[1],last=path.at(-2);
      if(path.some(([x,y],i)=>i&&i<path.length-1&&((x-path[i-1][0])*(path[i+1][0]-x)+(y-path[i-1][1])*(path[i+1][1]-y)<0))||
        (first[0]-a.x)*dxA+(first[1]-a.y)*dyA<0||
        (last[0]-b.x)*dxB+(last[1]-b.y)*dyB<0) value+=3000;
      if(dxA===dxB&&dyA===dyB&&path.length>3&&
        (path[2][1]-a.y)*dxA-(path[2][0]-a.x)*dyA<0) value+=1;
    }
    if(value<penalty) {best=path;penalty=value;}
  }
  // Fast paths above cover ordinary drawings. When blocked, search the
  // rectilinear grid formed by obstacle edges without moving manual bends.
  if(a.kind==='electric'&&walls.length&&walls.length<=32&&best.some((v,i)=>i&&obstaclePenalty(best[i-1],v))) {
    const detour=wireDetour(p,q,walls,obstaclePenalty);
    if(detour) return orthogonalWire(a,b,detour);
  }
  return best;
}
function wireDetour(p,q,walls,blocked) {
  const axes=[0,1].map(i=>{
    const candidates=[p[i],q[i]];
    for(const n of walls){
      const center=i?n.y:n.x,margin=n.ext[i]+8;
      candidates.push(center-margin,center+margin);
    }
    return [...new Set(candidates)].sort((a,b)=>a-b);
  });
  const [xs,ys]=axes,w=xs.length;
  const index=([x,y])=>ys.indexOf(y)*w+xs.indexOf(x);
  const point=i=>[xs[i%w],ys[Math.floor(i/w)]];
  const goal=index(q),start=index(p);
  const queue=[start],parent=new Map([[start,null]]);
  // One breadth-first step covers a full unobstructed horizontal or vertical run.
  for(let head=0;head<queue.length;head++){
    const at=queue[head],origin=point(at);
    if(at===goal){
      const path=[];
      for(let pos=goal;pos!=null;pos=parent.get(pos)) path.push(point(pos));
      return path.reverse();
    }
    for(const step of [1,-1,w,-w]){
      let last=origin;
      for(let j=at+step;j>=0&&j<w*ys.length;j+=step){
        if(Math.abs(step)===1&&Math.floor(j/w)!==Math.floor(at/w)) break;
        const next=point(j);
        if(blocked(last,next)) break;
        if(!parent.has(j)){parent.set(j,at);queue.push(j);}
        last=next;
      }
    }
  }
  return null;
}
export function mountExtent(n) {
  const {glyph}=mountSymbols.get(n.key);
  if(['junction','corner'].includes(n.key)) return [4,4];
  const art=catalogOptic(n.key);
  const imported=scientificArt.get(n.key);
  const [width,height]=imported?.usage==='object'?imported.extent:[0,0];
  let w=n.key==='opticStudy'?180:Math.max(16,width,(art?.size[0]??0)/2);
  let h=n.key==='opticStudy'?118:Math.max(10,height,(art?.size[1]??0)/2);
  for(const [x,y] of sphericalOpticProfile(n)) {
    w=Math.max(w,Math.abs(x)/mountSize(n));h=Math.max(h,Math.abs(y)/mountSize(n));
  }
  for(const stroke of n.vector??[]) for(const [x,y] of stroke) {w=Math.max(w,Math.abs(x));h=Math.max(h,Math.abs(y));}
  if(n.key==='rayObject'&&typeof n.optics?.height==='number') h=Math.abs(n.optics.height);
  for(const shape of (n.pendulumAngle!=null?pendulumGlyph(n):glyph)) {
    if(shape.points) for(let i=0;i<shape.points.length;i+=2) {
      w=Math.max(w,Math.abs(leadX(n,shape.points[i],shape.points[i+1])));h=Math.max(h,Math.abs(shape.points[i+1]));
    }
    else if(shape.type==='ellipse') {w=Math.max(w,Math.abs(shape.x)+shape.rx);h=Math.max(h,Math.abs(shape.y)+shape.ry);}
  }
  w*=mountSize(n);h*=mountSize(n);
  const [c,s]=rotateCoordinates(1,0,mountAngle(n));
  return [Math.abs(c)*w+Math.abs(s)*h,Math.abs(s)*w+Math.abs(c)*h];
}
export function mountResize(data,id,corner,dx,dy,padding=6) {
  const node=data.nodes.find(n=>n.id===id);
  if(!node) throw Error('Composant introuvable.');
  const [w,h]=mountExtent(node),sx=corner.includes('e')?1:-1,sy=corner.includes('s')?1:-1;
  const connected=rigidMembers(data,id),sizes=data.nodes.filter(n=>connected.has(n.id)).map(n=>n.scale??1);
  const a=2*sx*(w+padding),b=2*sy*(h+padding);
  const ratio=Math.max(.25/Math.min(...sizes),Math.min(4/Math.max(...sizes),1+(a*dx+b*dy)/(a*a+b*b)));
  return moveMountNode(data,id,{x:node.x+sx*w*(ratio-1),y:node.y+sy*h*(ratio-1),scale:Math.max(.25,Math.min(4,(node.scale??1)*ratio))});
}
export const mountNotation=scientificRuns;

export function jointStatus(a,b){
  if(!a?.jointSize||!b?.jointSize) return 'Taille inconnue';
  return a.jointSize===b.jointSize?'Même taille':'Rodages incompatibles';
}
export function phaseAnchor(node,target){
  const xy=(x,y)=>mountLocal(node,x*mountSize(node),y*mountSize(node));
  if(target==='return') return node.key==='chemDean'?xy(8,-21):null;
  const profile=interiors[node.key.slice(4)];
  if(!node.contents||!profile) return null;
  const bands=contentsBands(profile,xy,node.contents);
  let points=bands.find(b=>b.index===(target==='deposit'?0:2))?.points;
  if(!points?.length) return null;
  if(target==='interface'){
    const lower=bands.find(b=>b.index===1);
    points=points.filter(([x,y])=>lower?.points.some(([u,v])=>Math.hypot(x-u,y-v)<1e-5));
    if(!points.length) return null;
  }
  return [0,1].map(i=>points.reduce((s,p)=>s+p[i],0)/points.length);
}
export function mountCallouts(data) {
  const result=[],placed=[];
  for(const node of data.nodes) {
    const [extent]=mountExtent(node);
    for(const [index,note] of (node.callouts??[]).entries()) {
      const anchor=note.target&&phaseAnchor(node,note.target);
      const [x,y]=anchor||mountLocal(node,note.x,note.y),tip=[node.x+x,node.y+y];
      const side=note.side==='left'?-1:1,edge=node.x+side*(extent+28),tx=edge+side*25;
      const lines=(note.text+(note.target&&!anchor?' [cible absente]':'')).split('\n').map(line=>mountNotation(line).map(run=>({
        ...run,size:run.script?9:12,width:Array.from(run.text).length*(run.script?5:7)
      })));
      const width=Math.max(2,...lines.map(line=>line.reduce((sum,run)=>sum+run.width,0))),h=lines.length*16;
      const left=side>0?tx:tx-width;
      let top=tip[1]-24+(note.offset??0);
      while(placed.some(box=>left<box.right+8&&left+width>box.left-8&&top<box.bottom+8&&top+h>box.top-8)) top-=h+10;
      const box={left,right:left+width,top,bottom:top+h};
      placed.push(box);
      result.push({node,index,tip,leader:[[edge,top+7],[tx-side*5,top+7]],lines,box});
    }
  }
  return result;
}

export function mountGuideInputs(guide,known,links) {
  function endpoint(ref) {
    const node=known.get(ref?.id);
    if(!node) return null;
    const {x,y}=mountPort(node,ref.port);
    return [x,y];
  }
  return guideTypes[guide.type].refs.map((kind,index)=>{
    const id=guide.refs[index];
    if(kind==='point') {
      const node=known.get(id);
      return node?.key==='mechanicalPoint'?[node.x,node.y]:null;
    }
    const link=links.get(id);
    if(kind==='curve'?!isMechanicalTrajectory(link):!isMechanicalVector(link)) return null;
    const a=endpoint(link.a),b=endpoint(link.b);
    return a&&b?{a,b,bend:link.mechanical.style==='segment'?0:link.mechanical.curve??.28}:null;
  });
}

export function mountGuides(data,known=new Map(data.nodes.map(n=>[n.id,n]))) {
  const links=new Map(data.links.map(l=>[l.id,l]));
  return (data.guides??[]).flatMap(guide=>{
    const refs=mountGuideInputs(guide,known,links);
    const geometry=refs.every(Boolean)?guideGeometry(guide,refs):null;
    return geometry?[{guide,...geometry}]:[];
  });
}

export function mountBounds(data,{visible=false}={}) {
  if(!data.nodes.length) return {x:0,y:0,w:1,h:1};
  let x=Infinity,y=Infinity,x2=-Infinity,y2=-Infinity;
  const include=(a,b)=>{x=Math.min(x,a);y=Math.min(y,b);x2=Math.max(x2,a);y2=Math.max(y2,b);};
  const layer=mountLayerState(data),shown=item=>!visible||!layer(item).hidden;
  const nodes=data.nodes.filter(shown),labels=mountLabels({...data,nodes});
  for(const n of nodes) {
    const [w,h]=mountExtent(n),label=mountLabelText(n).length*3.8;
    if(n.sense) {const side=data.readings?130+mountLabelText(n).length*3:72;include(n.x-side,n.y-72);include(n.x+side,n.y+72);}
    if(n.netOffset&&data.numbered) {
      const [dx,dy]=n.netOffset;
      include(n.x+dx-40,n.y+dy-22);include(n.x+dx+40,n.y+dy+22);
    }
    include(n.x-w-10,n.y-h-14);include(n.x+w+10,n.y+h+14);
    if(mountLabelText(n)) {
      const t=labels.get(n.id);
      include(t.x-(t.anchor==='middle'?label:t.anchor==='end'?label*2:0)-8,t.y-12);
      include(t.x+(t.anchor==='middle'?label:t.anchor==='start'?label*2:0)+8,t.y+12);
    }
    for(const [index] of mountSymbols.get(n.key).ports.entries()) {
      const p=mountPort(n,index);include(p.x-10,p.y-10);include(p.x+10,p.y+10);
    }
  }
  for(const {box,tip,leader} of mountCallouts({...data,nodes})) {
    include(box.left-8,box.top-6);include(box.right+8,box.bottom+6);
    for(const [a,b] of [tip,...leader]) include(a,b);
  }
  const known=new Map(data.nodes.map(n=>[n.id,n]));
  for(const node of nodes) if(node.study?.refs?.every(id=>known.has(id)&&shown(known.get(id)))) {
    const construction=projectLensConstruction(...node.study.refs.map(id=>known.get(id)),node.study);
    for(const {at:[a,b],text} of construction?.labels??[]) {include(a-text.length*3.6,b-12);include(a+text.length*3.6,b+8);}
    for(const line of construction?.lines??[]) for(const [a,b] of line.points) {include(a-12,b-12);include(a+12,b+12);}
  }
  for(const l of data.links.filter(shown)) {
    for(const [a,b] of (l.mechanical?mountMechanicalPaths(l,known).flat():mountLinkPath(l,data,known))) {include(a-8,b-8);include(a+8,b+8);}
    if(l.mark) {
      const anchor=wireAnchor(mountLinkPath(l,data,known),l.mark);
      if(anchor) {
        const w=Math.max(22,l.mark.text.length*5.5)+32;
        include(anchor.x-w,anchor.y-84);include(anchor.x+w,anchor.y+84);
      }
    }
    if(l.mechanical?.label||l.mechanical?.style==='dimension') {
      const path=mountMechanicalPaths(l,known)[0],a=path[0],b=path.at(-1);
      const mid=['arc','trajectory','dimension'].includes(l.mechanical.style)&&path.length>2?path[Math.floor(path.length/2)]:[(a[0]+b[0])/2,(a[1]+b[1])/2];
      const {x,y,anchor}=mechanicalCaption(a,b,mid,l.mechanical.style),width=(l.mechanical.label?.length??12)*7;
      const start=anchor==='middle'?x-width/2:x;
      include(start-4,y-13);include(start+width+4,y+13);
    }
    if(l.simulated) for(const segment of traceMountLink(l,data,known).segments) {
      const [a,b]=segment.to;include(a-8,b-8);include(a+8,b+8);
    }
  }
  for(const geometry of mountGuides(data,known).filter(item=>shown(item.guide))) {
    for(const {a,b} of geometry.paths) for(const [x,y] of [a,b]) {
      include(x-10,y-10);include(x+10,y+10);
    }
    if(geometry.marker) {
      const [x,y]=geometry.marker;include(x-8,y-8);include(x+8,y+8);
    }
    for(const {point:[x,y],radius} of geometry.circles) {
      include(x-radius-2,y-radius-2);include(x+radius+2,y+radius+2);
    }
    for(const {point:[x,y],text} of geometry.labels) {
      const half=text.length*3.5+3;
      include(x-half,y-12);include(x+half,y+12);
    }
  }
  if(!Number.isFinite(x)) return {x:0,y:0,w:1,h:1};
  const extension=data.potentials||data.loops?76:data.numbered?18:0;
  return {x:x-extension,y:y-extension,w:x2-x+2*extension,h:y2-y+2*extension};
}
export function traceMountLink(link,data,known=new Map(data.nodes.map(n=>[n.id,n]))) {
  const a=mountPort(known.get(link.a.id),link.a.port),b=mountPort(known.get(link.b.id),link.b.port);
  return traceOpticalRay({start:[a.x,a.y],end:[b.x,b.y],nodes:data.nodes.filter(node=>node.id!==link.a.id)});
}
export function mountMechanicalPaths(link,known) {
  const a=mountPort(known.get(link.a.id),link.a.port),b=mountPort(known.get(link.b.id),link.b.port);
  const {style,pulley,clockwise}=link.mechanical,start=[a.x,a.y],end=[b.x,b.y];
  const wheel=known.get(pulley);
  if(style==='rope'&&wheel) return [pulleyStroke(start,end,[wheel.x,wheel.y],22*mountSize(wheel),!!clockwise)];
  return mechanicalStroke(start,end,style,link.mechanical);
}
export function mountLinkPath(link,data,known=new Map(data.nodes.map(n=>[n.id,n]))) {
  const a=mountPort(known.get(link.a.id),link.a.port),b=mountPort(known.get(link.b.id),link.b.port);
  if(link.rigid) return [[a.x,a.y]];
  if(link.mechanical) return mountMechanicalPaths(link,known)[0];
  return link.bends?orthogonalWire(a,b,link.bends):routeMount(a,b,data.nodes.filter(n=>![a.id,b.id].includes(n.id)));
}
export function orthogonalWire(a,b,bends=[]) {
  const waypoints=[[a.x,a.y],...bends,[b.x,b.y]],path=[waypoints[0]];
  for(let i=1;i<waypoints.length;i++) {
    const [x,y]=path.at(-1),[u,v]=waypoints[i];
    if(x!==u&&y!==v) {
      const vertical=i===1?orthogonalDirection(a)[1]!==0:i===waypoints.length-1?orthogonalDirection(b)[0]!==0:false;
      path.push(vertical?[x,v]:[u,y]);
    }
    if(x!==u||y!==v) path.push([u,v]);
  }
  return path.filter((q,i,points)=>{
    const p=points[i-1],r=points[i+1];
    return !p||!r||!((p[0]===q[0]&&q[0]===r[0]&&(q[1]-p[1])*(r[1]-q[1])>0)||
      (p[1]===q[1]&&q[1]===r[1]&&(q[0]-p[0])*(r[0]-q[0])>0));
  });
}

export function nearestWirePoint(link,data,{x,y}) {
  const path=mountLinkPath(link,data);
  let nearest=null;
  for(let i=1;i<path.length;i++) {
    const [a,b]=path[i-1],[u,v]=path[i];
    const project=(q,m,n)=>Math.max(Math.min(m,n),Math.min(Math.max(m,n),gridCoordinate(q)));
    const px=a===u?a:project(x,a,u),py=b===v?b:project(y,b,v);
    const distance=Math.hypot(x-px,y-py);
    if(!nearest||distance<nearest.distance) nearest={x:px,y:py,index:i,distance,path};
  }
  return nearest;
}

export function wireAnchor(path,mark) {
  const lengths=path.slice(1).map(([x,y],i)=>Math.hypot(x-path[i][0],y-path[i][1]));
  let distance=lengths.reduce((sum,n)=>sum+n,0)*mark.position/100;
  for(const [i,length] of lengths.entries()) {
    if(!length) continue;
    if(distance>length){distance-=length;continue;}
    const [x,y]=path[i],dx=(path[i+1][0]-x)/length,dy=(path[i+1][1]-y)/length;
    return {x:x+dx*distance,y:y+dy*distance,dx:dx*mark.dir,dy:dy*mark.dir};
  }
  return null;
}

// A cut creates two wires. Keep one annotation at its former distance along the route.
export function splitMark(mark,{path,index,x,y},gap=0) {
  if(!mark) return [];
  const lengths=path.slice(1).map(([u,v],i)=>Math.hypot(u-path[i][0],v-path[i][1]));
  const total=lengths.reduce((sum,n)=>sum+n,0);
  const cut=lengths.slice(0,index-1).reduce((sum,n)=>sum+n,0)+Math.hypot(x-path[index-1][0],y-path[index-1][1]);
  const distance=total*mark.position/100;
  const at=t=>({...mark,position:Math.max(5,Math.min(95,Math.round(t*100)))});
  if(distance<=cut) return [at(distance/Math.max(1,cut-gap))];
  return [undefined,at((distance-cut-gap)/Math.max(1,total-cut-gap))];
}

export function splitElectricWire(data,linkId,at,makeId) {
  const link=data.links.find(l=>l.id===linkId);
  if(!link||link.rigid) throw Error('Choisis un fil électrique.');
  const known=new Map(data.nodes.map(n=>[n.id,n]));
  const a=mountPort(known.get(link.a.id),link.a.port),b=mountPort(known.get(link.b.id),link.b.port);
  if(a.kind!=='electric') throw Error('Seul un fil électrique peut recevoir une jonction.');
  const hit=nearestWirePoint(link,data,at);
  if(!hit) return {data,ref:link.a};
  const {x,y,index,path}=hit;
  if(x===a.x&&y===a.y) return {data,ref:link.a};
  if(x===b.x&&y===b.y) return {data,ref:link.b};
  const node={id:makeId(),key:'junction',x,y,turn:0,label:''};
  const ref={id:node.id,port:0};
  const [before,after]=splitMark(link.mark,hit);
  const first={...link,mark:before,a:link.a,b:ref,bends:path.slice(1,index)};
  const second={...link,mark:after,id:makeId(),a:ref,b:link.b,bends:path.slice(index,-1)};
  const next=validateMount({...data,nodes:[...data.nodes,node],links:[...data.links.filter(l=>l!==link),first,second]});
  return {data:next,ref};
}

export function mountLabelText(node) {
  const show=(key,prefix,unit='')=>{
    const value=node.optics?.[key];
    return value==null?'':prefix+(typeof value==='number'?formatOptical(value)+unit:value);
  };
  const focal=node.optics?.focal;
  const props=[
    show('focal','f′ = ',' mm'),typeof focal==='number'?'C = '+formatOptical(1000/focal)+' D':'',
    show('radius','R = ',' mm'),show('wavelength','λ = ',' nm'),show('width','a = ',' µm'),
    show('spacing','e = ',' µm'),show('apertureHeight','b = ',' µm'),show('density','',' traits/mm'),show('index','n = '),show('angle','A = ','°')
  ];
  return [node.label,node.value,...props].filter(Boolean).join('  ·  ');
}
export function mountLabelPosition(node) {
  const [w,h]=mountExtent(node);
  const preference={
    haut:{x:node.x,y:node.y-h-13,anchor:'middle'},bas:{x:node.x,y:node.y+h+13,anchor:'middle'},
    gauche:{x:node.x-w-10,y:node.y,anchor:'end'},droite:{x:node.x+w+10,y:node.y,anchor:'start'}
  };
  if(node.labelSide&&preference[node.labelSide]) return preference[node.labelSide];
  if(node.key==='netLabel') return {x:node.x+8,y:node.y-18,anchor:'start'};
  if(node.key==='junction') return {x:node.x+8,y:node.y-10,anchor:'start'};
  const chemistryLabels={
    chemSlopedHead:[23,-53,'start'],chemInsetThermometer:[-34,0,'end'],
    chemReceivingBend:[30,30,'start'],chemDADLiquid:[0,-43,'middle'],
    chemSlopedCondenser:[32,-25,'start'],chemProbeTemp:[47,5,'start'],chemColdFeed:[13,32,'middle'],
    chemColdFeedLeft:[-16,31,'middle'],chemColdDrainLeft:[-16,-23,'middle'],chemRefluxLeft:[0,-55,'middle'],chemCrystallizingFlask:[0,-46,'middle'],chemDean:[48,0,'start']
  };
  if(chemistryLabels[node.key]) {
    const [dx,dy,anchor]=chemistryLabels[node.key];
    return {x:node.x+dx,y:node.y+dy,anchor};
  }
  if(node.key==='chemSampleFlask'&&node.label==='Distillat') return {x:node.x+32,y:node.y+12,anchor:'start'};
  const inline=mountSymbols.get(node.key).ports.some(([x,y])=>{const [a,b]=rotateCoordinates(x,y,mountAngle(node));return Math.abs(a)<9&&b>0;});
  return inline&&!['annotation','chemNote'].includes(node.key)?{x:node.x+w*.62+10,y:node.y,anchor:'start'}:
    {x:node.x,y:node.y+(['annotation','chemNote'].includes(node.key)?0:h+15),anchor:'middle'};
}

export function mountLabels(data) {
  const bodies=data.nodes.map(n=>{
    const [w,h]=mountExtent(n);
    return {id:n.id,left:n.x-Math.min(w,25),right:n.x+Math.min(w,25),top:n.y-Math.min(h,26),bottom:n.y+Math.min(h,26)};
  });
  const result=new Map(),placed=[];
  for(const n of data.nodes) {
    const label=mountLabelText(n);
    if(!label) continue;
    const preferred=mountLabelPosition(n),width=label.length*7.6,[w,h]=mountExtent(n);
    const candidates=[preferred,
      {x:n.x+w+12,y:n.y,anchor:'start'},{x:n.x-w-12,y:n.y,anchor:'end'},
      {x:n.x,y:n.y+h+17,anchor:'middle'},{x:n.x,y:n.y-h-15,anchor:'middle'},
      {x:n.x+w+13,y:n.y-h-8,anchor:'start'},{x:n.x-w-13,y:n.y+h+8,anchor:'end'}];
    let best=null,collision=Infinity;
    for(const v of n.labelSide||n.key==='netLabel'?[preferred]:candidates) {
      const left=v.x-(v.anchor==='middle'?width/2:v.anchor==='end'?width:0);
      const rect={left,right:left+width,top:v.y-8,bottom:v.y+8};
      const volume=o=>Math.max(0,Math.min(o.right,rect.right)-Math.max(o.left,rect.left)+3)*
        Math.max(0,Math.min(o.bottom,rect.bottom)-Math.max(o.top,rect.top)+3);
      const score=bodies.reduce((sum,o)=>sum+(o.id===n.id?0:volume(o)*2),0)+placed.reduce((sum,o)=>sum+volume(o),0);
      if(score<collision) {best={v,rect};collision=score;}
      if(score===0) break;
    }
    placed.push(best.rect);result.set(n.id,best.v);
  }
  return result;
}

export const mountTemplates=[
  {name:'Diviseur de tension',nodes:[['dc',192,180,3,'E'],['resistor',312,108,0,'R₁'],['resistor',432,180,1,'R₂'],['earth',312,300,0,'']],
    links:[[0,1,1,0],[1,1,2,0],[2,1,3,0],[0,0,3,0]]},
  {name:'Circuit RLC série',nodes:[['ac',180,204,3,'u(t)'],['resistor',300,108,0,'R'],['inductor',432,108,0,'L'],['capacitor',540,204,1,'C'],['earth',360,336,0,'']],
    links:[[0,1,1,0],[1,1,2,0],[2,1,3,0],[3,1,4,0],[4,0,0,0]]},
  {name:'Masse–ressort–amortisseur',nodes:[['spring',240,132,0,'k'],['damper',240,252,0,'α'],['block',408,192,0,'m'],['fulcrum',132,192,0,'']],
    links:[[3,2,0,0],[3,3,1,0],[0,1,2,0],[1,1,2,0]]},
  {name:'Banc avec lentille',nodes:[['laser',144,192,0,''],['slit',264,192,0,'Fente'],['converge',408,192,0,'L'],['screen',552,192,0,'Écran']],
    links:[[0,0,1,0],[1,1,2,0],[2,1,3,0]]},
  {name:'Boucle hydraulique',nodes:[['tank',240,108,0,'Cuve'],['pump',240,228,0,'Pompe'],['valve',408,228,0,'Vanne'],['manometer',480,108,0,'p']],
    links:[[0,0,1,0],[1,1,2,0],[2,1,3,1],[3,0,0,0]]},
  {name:'Chaîne de traitement',nodes:[['custom',144,180,0,'Capteur'],['gain',276,180,0,'Gain'],['filter',408,180,0,'Filtre'],['custom',540,180,0,'Acquisition']],
    links:[[0,1,1,0],[1,1,2,0],[2,1,3,0]]},
  {name:'Filtre RC passe-bas',nodes:[['ac',132,180,3,'uₑ'],['resistor',276,96,0,'R'],['capacitor',432,180,1,'C'],['earth',276,288,0,''],['voltmeter',564,180,1,'uₛ']],
    links:[[0,1,1,0],[1,1,2,0],[2,1,3,0],[0,0,3,0],[4,0,2,0],[4,1,3,0]]},
  {name:'Montage inverseur à ALI',nodes:[['resistor',156,216,0,'R₁'],['opamp',312,228,0,'ALI'],['resistor',300,96,0,'R₂'],['earth',204,324,0,''],
      ['terminalIn',48,216,0,'uₑ'],['terminalOut',468,228,0,'uₛ']],
    links:[[0,1,1,0],[1,0,2,0],[2,1,1,2],[1,1,3,0],[4,0,0,0],[1,2,5,0]]},
  {name:'Diffraction par une fente',nodes:[['laser',120,192,0,''],['slit',264,192,0,'a'],['screen',540,192,0,'Écran']],
    links:[[0,0,1,0],[1,1,2,0]]},
  {name:'Distillation de laboratoire',nodes:[['heater',144,240,0,'Chauffage'],['retort',144,156,0,'Ballon'],['condenser',288,144,1,'Eau'],['flask',444,204,0,'Collecteur']],
    links:[[1,1,2,1],[2,0,3,0]]},
  {name:'Chaîne thermique',nodes:[['heater',180,204,1,'Source'],['thermalres',312,204,0,'Rth'],['bath',468,204,3,'Bain'],['thermometer',600,204,1,'T']],
    links:[[0,0,1,0],[1,1,2,0],[2,1,3,0]]}
];
export function instantiateMount(template,makeId,domain='physics') {
  if(domain==='chemistry') {
    for(const [i,[key]] of template.nodes.entries()) {
      if(mountSymbols.get(key)?.domain!==domain) throw Error('Pièce '+(i+1)+' introuvable · '+key);
    }
    for(const [a,p,b,q] of template.links) {
      for(const [i,port] of [[a,p],[b,q]]) {
        const key=template.nodes[i]?.[0];
        if(!key) throw Error('Pièce '+(i+1)+' absente du montage.');
        if(!Number.isInteger(port)||!mountSymbols.get(key).ports[port])
          throw Error('Port P'+(port+1)+' absent sur la pièce '+(i+1)+' · '+key);
      }
    }
  }
  const nodes=template.nodes.map(([key,x,y,turn,label,fields])=>({id:makeId(),key,x,y,turn,label,...fields}));
  for(const node of nodes) {
    if(node.study?.refs) node.study={...node.study,refs:node.study.refs.map(index=>nodes[index].id)};
    if(node.study?.diffractionRefs) node.study={...node.study,diffractionRefs:
      Object.fromEntries(Object.entries(node.study.diffractionRefs).map(([role,index])=>[role,nodes[index].id]))};
  }
  let drawing={...blankMount(domain),nodes};
  for(const [n,port,m,target,attach,bends,simulate,mechanical] of template.links) {
    const a={id:nodes[n].id,port},b={id:nodes[m].id,port:target};
    const kind=mountPort(nodes[n],port).kind;
    const next=connectMount(drawing,a,b,makeId(),{rigid:attach??(domain==='chemistry'&&kind==='joint')});
    if(domain==='chemistry'&&next===drawing) throw Error('Raccord impossible entre les pièces '+(n+1)+' et '+(m+1)+'.');
    if(bends&&next!==drawing) next.links.at(-1).bends=bends;
    if(simulate&&next!==drawing) Object.assign(next.links.at(-1),{ray:true,simulated:true});
    if(mechanical&&next!==drawing) {
      const {pulley,...style}=mechanical;
      next.links.at(-1).mechanical={...style,...(pulley==null?{}:{pulley:nodes[pulley].id})};
    }
    drawing=next;
  }
  if(template.guides?.length) {
    drawing.guides=template.guides.map(guide=>({...guide,id:makeId(),
      refs:guideTypes[guide.type].refs.map((kind,i)=>(kind==='point'?drawing.nodes:drawing.links)[guide.refs[i]].id)
    }));
  }
  return validateMount(drawing);
}

const c=(key,family,name,ports,glyph,label='')=>add(key,family,name,ports,glyph,label,'chemistry');
const top=kind=>[0,-36,kind],bottom=kind=>[0,36,kind],left=kind=>[-36,0,kind],right=kind=>[36,0,kind];
const roundFlask=[ellipse(0,7,21),line(-7,-12,-7,-36,7,-36,7,-12)];
const beakerBody=[line(-24,-21,-21,23,21,23,24,-21),line(-22,6,22,6),line(12,-10,21,-10),line(14,-2,21,-2)];
const erlenBody=[line(-8,-28,-8,-10,-24,23,24,23,8,-10,8,-28,-8,-28),line(-16,7,16,7)];
const vial=[box(-11,-17,22,35),box(-12,-22,24,6),line(-9,6,9,6)];
const flaskNeck=[line(0,-36,0,-28)];
const flask=roundFlask;
const labArrow=(a,b)=>[line(0,a,0,b,-4,b-6),line(0,b,4,b-6)];
function glass(key,name,glyph,ports=[],label='') {c(key,0,name,ports,glyph,label);}
glass('chemBeaker','Bécher',beakerBody,[top('liquid')]);
glass('chemTallBeaker','Bécher haut',[line(-16,-28,-14,26,14,26,16,-28),line(-14,6,14,6),line(7,-8,14,-8)],[top('liquid')]);
glass('chemErlen','Erlenmeyer',[...erlenBody,...flaskNeck],[top('liquid')]);
glass('chemRound','Ballon monocol',flask,[top('joint'),bottom('thermal')]);
glass('chemFlat','Ballon à fond plat',[line(-7,-29,-7,-10,-20,1,-23,14,-17,23,17,23,23,14,20,1,7,-10,7,-29),...flaskNeck],[top('joint'),bottom('thermal')]);
glass('chemTwoNeck','Ballon bicol',[...flask,line(13,-9,29,-24,36,-24),line(17,-4,30,-18,36,-18)],[top('joint'),[36,-21,'joint'],bottom('thermal')]);
glass('chemThreeNeck','Ballon tricol',[...flask,line(13,-9,29,-24,36,-24),line(17,-4,30,-18,36,-18),line(-13,-9,-29,-24,-36,-24),line(-17,-4,-30,-18,-36,-18)],
  [top('joint'),[36,-21,'joint'],[-36,-21,'joint'],bottom('thermal')]);
glass('chemMeasureFlask','Fiole jaugée',[line(-5,-28,-5,-8,-16,3,-20,17,-12,25,12,25,20,17,16,3,5,-8,5,-28,-5,-28),line(-8,-16,8,-16),...flaskNeck],[top('liquid')],'V');
glass('chemReagent','Flacon à réactif',vial,[top('liquid')]);
glass('chemAmber','Flacon ambré',[...vial,line(-9,-7,8,7),line(-10,1,3,13)]);
glass('chemDropper','Flacon compte-gouttes',[...vial,ellipse(0,-29,5,6),line(0,-23,0,6)]);
glass('chemWash','Pissette',[...vial,line(0,-22,0,-30,18,-30,28,-19,36,-19)],[[36,-19,'liquid']]);
glass('chemCylinder','Éprouvette graduée',[line(-9,-29,-9,24,9,24,9,-29),line(-19,25,19,25),...[-20,-12,-4,4,12,20].map(y=>line(1,y,9,y))],[top('liquid')]);
glass('chemTube','Tube à essai',[line(-7,-26,-7,21,-4,26,4,26,7,21,7,-26),line(-10,-26,10,-26)],[top('liquid')]);
glass('chemTubeRack','Portoir à tubes',[box(-24,17,48,9),line(-24,-8,24,-8),...[-14,0,14].map(x=>line(x-4,-23,x-4,9,x+4,9,x+4,-23))]);
glass('chemVial','Pilulier / vial',vial,[top('sample')]);
glass('chemHeadspace','Vial headspace',[...vial,ellipse(0,-22,6,2),line(0,-36,0,-22)],[top('gas')]);
glass('chemCuvette','Cuve spectrophotométrique',[box(-8,-24,16,48),line(-7,1,7,1),line(-19,10,19,10)],[left('optical'),right('optical')]);
glass('chemQuartz','Cuve quartz UV',[box(-9,-24,18,48),line(-7,0,7,0),text(0,12,'UV',8)],[left('optical'),right('optical')]);
glass('chemMicrotube','Microtube conique',[line(-8,-19,-8,12,0,26,8,12,8,-19),box(-10,-23,20,4)],[top('sample')]);
glass('chemCentrifugeTube','Tube de centrifugation',[line(-10,-23,-10,13,0,29,10,13,10,-23),box(-12,-28,24,5)],[top('sample')]);
glass('chemPlate','Microplaque',[box(-24,-16,48,32),...[-13,0,13].flatMap(x=>[-8,4].map(y=>ellipse(x,y,4)))]);
glass('chemPetri','Boîte de Petri',[ellipse(0,0,23,12),ellipse(0,4,22,11)]);
glass('chemWatch','Verre de montre',[line(-26,0,-16,8,-6,12,6,12,16,8,26,0)]);
glass('chemCrucible','Creuset',[line(-18,-11,-13,15,13,15,18,-11),ellipse(0,-11,18,5)],[bottom('thermal')]);
glass('chemCapsule','Capsule d’évaporation',[line(-24,-7,-16,13,16,13,24,-7,28,-10),line(-25,-8,21,-8)],[bottom('thermal')]);
glass('chemCrystal','Cristallisoir',[line(-24,-11,-24,17,24,17,24,-11),ellipse(0,-11,24,4),line(-22,5,22,5)]);
glass('chemDesiccator','Dessiccateur',[line(-29,13,-24,24,24,24,29,13,-29,13),line(-29,12,-20,-9,-6,-17,6,-17,20,-9,29,12),ellipse(0,-21,6,4)]);
glass('chemSyringe','Seringue',[box(-19,-8,34,16),line(-33,0,-19,0),line(-33,-9,-33,9),line(15,0,36,0)],[right('liquid')]);
glass('chemPasteur','Pipette Pasteur',[ellipse(0,-22,5,10),line(-3,-14,-3,19,0,34,3,19,3,-14)],[bottom('liquid')]);
glass('chemVolPipette','Pipette jaugée',[line(0,-31,0,-9),ellipse(0,0,6,9),line(0,9,0,36),line(-5,-16,5,-16)],[bottom('liquid')],'V');
glass('chemGraduatedPipette','Pipette graduée',[line(-4,-31,-4,25,0,36,4,25,4,-31),...[-23,-14,-5,4,13].map(y=>line(0,y,4,y))],[bottom('liquid')]);
glass('chemMicropipette','Micropipette',[box(-8,-26,16,32),line(0,-26,0,-32),line(-3,6,0,36,3,6),text(0,-10,'µL',8)],[bottom('sample')]);
glass('chemBurette','Burette graduée',[box(-6,-28,12,42),line(0,14,0,36),line(-12,19,12,19),...[-19,-12,-5,2].map(y=>line(-6,y,0,y))],[bottom('liquid')]);
glass('chemGlassRod','Baguette en verre',[line(-22,20,22,-20),line(-20,21,23,-19)]);
glass('chemWoulff','Flacon de garde',[...erlenBody,line(-16,-4,-27,-4,-27,-18)],[top('vacuum'),[-27,-18,'vacuum']]);
glass('chemSeptum','Flacon à septum',[...vial,ellipse(0,-21,8,3),line(0,-36,0,-23)],[top('gas')]);

const funnelGlyph=[line(-23,-20,23,-20,5,0,5,25,-5,25,-5,0,-23,-20),line(0,25,0,36)];
const separatorGlyph=[line(0,-36,0,-27),ellipse(0,-6,15,21),line(0,15,0,36),line(-9,22,9,22)];
const condenserGlyph=[line(0,-36,0,36),box(-11,-23,22,46),line(11,-12,36,-12),line(11,12,36,12)];
function prep(key,name,ports,glyph,label='') {c(key,1,name,ports,glyph,label);}
prep('chemFunnel','Entonnoir',[top('liquid'),bottom('liquid')],funnelGlyph);
prep('chemPaper','Filtre papier',[],[polygon(-16,-12,16,-12,0,19),line(-8,-6,8,-6)]);
prep('chemBuchner','Entonnoir de Büchner',[top('liquid'),bottom('joint')],
  [box(-20,-20,40,17),line(-20,-3,-5,9,-5,24,5,24,5,9,20,-3),line(0,24,0,36),line(-17,-8,17,-8)]);
prep('chemHirsch','Entonnoir de Hirsch',[top('liquid'),bottom('joint')],
  [polygon(-18,-16,18,-16,7,5,-7,5),line(0,5,0,36),line(-9,0,9,0)]);
prep('chemKitasato','Fiole à vide',[top('joint'),right('vacuum')],[...erlenBody,...flaskNeck,line(9,-9,20,0,36,0)]);
prep('chemSep','Ampoule à décanter',[top('joint'),bottom('liquid')],separatorGlyph);
prep('chemAddition','Ampoule d’addition',[top('joint'),bottom('joint')],
  [...separatorGlyph,line(11,-17,21,-17,21,23,0,23)]);
prep('chemCondenser','Réfrigérant droit (Liebig)',[top('joint'),bottom('joint'),[36,-12,'coolant'],[36,12,'coolant']],condenserGlyph);
prep('chemReflux','Réfrigérant à boules (Allihn)',[top('joint'),bottom('joint'),[36,-12,'coolant'],[36,12,'coolant']],
  [...condenserGlyph,ellipse(0,-12,7,5),ellipse(0,0,7,5),ellipse(0,12,7,5)]);
prep('chemCoil','Réfrigérant à serpentin',[top('joint'),bottom('joint'),[36,-12,'coolant'],[36,12,'coolant']],
  [...condenserGlyph,line(0,-20,-7,-14,7,-9,-7,-4,7,1,-7,6,7,11,0,20)]);
prep('chemVigreux','Colonne Vigreux',[top('joint'),bottom('joint')],
  [box(-8,-25,16,50),line(0,-36,0,-25),line(0,25,0,36),line(-8,-16,2,-12,-8,-8),line(8,-5,-2,-1,8,3),line(-8,7,2,11,-8,15)]);
prep('chemStillhead','Tête de distillation',[top('probe'),bottom('joint'),right('vapor')],
  [line(0,-36,0,36),ellipse(0,0,6),line(6,0,36,0)]);
prep('chemVaporCond','Réfrigérant de distillation',[left('vapor'),right('liquid'),[12,-36,'coolant'],[12,36,'coolant']],
  [line(-36,0,36,0),box(-23,-12,46,24),line(12,-36,12,-12),line(12,12,12,36)]);
prep('chemVaporElbow','Allonge à distiller',[left('liquid'),bottom('liquid')],
  [line(-36,0,-10,0,0,10,0,36),line(-19,-5,-9,-5,5,7,5,23)]);
prep('chemSoxhlet','Extracteur Soxhlet',[top('joint'),bottom('joint')],
  [box(-10,-22,20,44),line(0,-36,0,-22),line(0,22,0,36),line(10,-16,21,-16,21,18,0,18),box(-6,-11,12,22)]);
prep('chemDean','Récepteur Dean–Stark',[top('joint'),bottom('joint')],
  [line(0,-36,0,-19,-13,-10,-13,22,0,22,0,36),line(-13,-3,16,-3,16,13,0,22),line(-19,15,-8,15)]);
prep('chemColumn','Colonne de chromatographie',[top('liquid'),bottom('liquid')],
  [box(-10,-29,20,46),line(0,17,0,36),line(-8,23,8,23),line(-8,-6,8,-6),line(-8,11,8,11)]);
prep('chemTlcTank','Cuve de développement CCM',[],[box(-21,-21,42,45),box(-24,-25,48,5),box(-8,-14,16,32),line(-20,14,20,14),ellipse(-3,8,2)]);
prep('chemSchlenk','Tube de Schlenk',[top('joint'),right('gas')],[...vial,line(11,-3,25,0,36,0),line(24,-6,24,6)]);
prep('chemVacAdapter','Adaptateur à vide',[top('joint'),bottom('joint'),right('vacuum')],
  [line(0,-36,0,36),line(0,0,36,0),line(22,-6,22,6)]);
prep('chemDryTube','Tube de garde',[top('gas'),bottom('joint')],[line(0,-36,0,-19),ellipse(0,0,10,19),line(0,19,0,36),...[-10,-4,2,8].map(y=>line(-6,y,6,y))]);
prep('chemGasWash','Flacon laveur de gaz',[[-18,-36,'gas'],[18,-36,'gas']],
  [...vial,line(-18,-36,-18,-28,-7,-28,-7,12),line(18,-36,18,-27,7,-27,7,-7)]);
prep('chemVacuum','Trompe à eau',[left('vacuum'),top('coolant'),bottom('coolant')],
  [line(0,-36,0,36),line(-36,0,0,0),polygon(-8,-13,8,-13,3,10,-3,10)]);
prep('chemVent','Soupape / évent',[bottom('gas')],[line(0,36,0,0),ellipse(0,0,8),line(0,-8,0,-22)]);
prep('chemTap','Robinet de verrerie',[top('liquid'),bottom('liquid')],
  [line(0,-36,0,36),ellipse(0,0,9),line(-16,0,16,0)]);
prep('chemElbow','Raccord coudé',[left('joint'),bottom('joint')],[line(-36,0,-12,0,0,12,0,36)]);
prep('chemJoint','Raccord rodé droit',[top('joint'),bottom('joint')],[line(0,-36,0,36),polygon(-11,-10,11,-10,6,11,-6,11)]);
prep('chemReducer','Réducteur de rodage',[top('joint'),bottom('joint')],[line(0,-36,0,36),polygon(-15,-16,15,-16,5,14,-5,14)]);
prep('chemHose','Tuyau souple',[left('liquid'),right('liquid')],[line(-36,0,-24,0,-12,-8,0,0,12,8,24,0,36,0)]);
prep('chemCoolLoop','Boucle de refroidissement',[left('coolant'),right('coolant')],[line(-36,0,-22,0,-22,13,22,13,22,0,36,0)]);
prep('chemGasLine','Ligne de gaz',[left('gas'),right('gas')],[line(-36,0,36,0),line(-7,-4,0,0,-7,4)]);
prep('chemJointTube','Tube de transfert',[left('joint'),right('joint')],[line(-36,0,36,0),line(-17,-5,17,-5)]);
prep('chemVacLine','Ligne de vide',[left('vacuum'),right('vacuum')],[line(-36,0,36,0),line(-15,-4,15,-4)]);
prep('chemWaterTap','Arrivée d’eau',[right('coolant')],[line(-20,-9,14,-9,14,0,36,0),line(0,-23,0,-9),line(-10,-23,10,-23)]);
prep('chemDrain','Évacuation d’eau',[left('coolant')],[line(-36,0,-12,0,0,12,20,12),line(-22,19,23,19)]);
prep('chemSolventOut','Sortie liquide',[left('liquid')],[line(-36,0,0,0,10,10),line(4,4,10,10,3,10)]);
prep('chemJointT','Raccord de verrerie en T',[left('joint'),right('joint'),top('joint')],[line(-36,0,36,0),line(0,0,0,-36)]);

function machine(key,family,name,mark,ports=[],detail=[]) {
  c(key,family,name,ports,[box(-26,-20,52,40),box(-22,-15,43,20),text(-.5,-5,mark,Math.min(11,70/Math.max(1,mark.length))),
    ellipse(-17,13,2),ellipse(-10,13,2),...detail,
    ...ports.map(([x,y])=>line(x,y,Math.sign(x)*Math.min(26,Math.abs(x)),Math.sign(y)*Math.min(20,Math.abs(y))))]);
}
function bench(key,name,mark,ports=[],detail=[]) {machine(key,2,name,mark,ports,detail);}
function measure(key,name,mark,ports=[],detail=[]) {machine(key,3,name,mark,ports,detail);}
function instrument(key,name,mark,ports=[],detail=[]) {machine(key,4,name,mark,ports,detail);}
function equip(key,name,mark,ports=[],detail=[]) {machine(key,5,name,mark,ports,detail);}

c('chemStand',2,'Support universel',[[24,-24,'support'],[24,0,'support']],
  [line(-19,-29,-19,25),box(-27,24,49,6),line(-19,-24,24,-24),line(-19,0,24,0)]);
c('chemClamp',2,'Pince et noix',[left('support'),right('support')],[line(-36,0,-12,0,12,-10,28,-10),line(-12,0,12,10,28,10),ellipse(-8,0,4)]);
c('chemRing',2,'Anneau de support',[left('support')],[line(-36,0,-16,0),ellipse(4,0,20,7)]);
c('chemLabJack',2,'Support élévateur',[top('support')],[line(0,-36,0,-20),box(-25,-20,50,5),box(-25,20,50,5),line(-18,-15,18,20),line(18,-15,-18,20)]);
c('chemTripod',2,'Trépied et grille',[],[line(-26,-18,26,-18),line(-20,-18,-28,25),line(20,-18,28,25),line(0,-18,0,18),line(-23,-14,23,-14)]);
c('chemSpatula',2,'Spatule de pesée',[],[line(-24,17,17,-15),polygon(14,-15,20,-21,25,-17,19,-12)]);
c('chemMortar',2,'Mortier et pilon',[],[ellipse(0,0,22,10),line(-22,0,-13,19,13,19,22,0),line(3,3,20,-21),line(7,4,24,-20)]);
c('chemStirBar',2,'Barreau aimanté',[],[ellipse(0,0,21,5),line(-11,0,11,0)]);
bench('chemHotplate','Plaque chauffante','CHAUFFE',[top('thermal')]);
bench('chemStirrer','Agitateur magnétique chauffant','AGITATION',[top('thermal')],[ellipse(12,13,3)]);
bench('chemMantle','Chauffe-ballon','BALLON',[top('thermal')],[line(-17,14,17,14)]);
bench('chemWaterbath','Bain-marie thermostaté','BAIN',[top('thermal')],[line(3,12,21,12)]);
bench('chemIcebath','Bain de glace','GLACE',[top('thermal')],[line(4,11,12,16,19,11)]);
bench('chemOilbath','Bain d’huile','HUILE',[top('thermal')]);
bench('chemHeatBlock','Bloc chauffant','BLOC',[top('thermal')],[ellipse(8,13,2),ellipse(15,13,2)]);
bench('chemReactor','Réacteur avec agitation','RÉACTEUR',[top('joint'),left('gas'),right('liquid'),bottom('thermal')]);
bench('chemUltrasound','Cuve à ultrasons','US',[top('sample')],[line(4,14,8,10,12,14,16,10,20,14)]);
bench('chemVortex','Mélangeur vortex','VORTEX',[top('sample')],[ellipse(12,13,6)]);
bench('chemOrbitalShaker','Agitateur orbital','ORBITAL',[top('sample')]);
bench('chemOverhead','Agitateur mécanique','MOTEUR',[bottom('support')],[line(15,9,15,17)]);
bench('chemCentrifuge','Centrifugeuse de paillasse','CENTRI',[top('sample')],[ellipse(14,12,6,3)]);
bench('chemRapidCentrifuge','Microcentrifugeuse','MICRO-C',[top('sample')]);
bench('chemUltracentrifuge','Ultracentrifugeuse','ULTRA-C',[top('sample')]);
bench('chemRotavap','Évaporateur rotatif','ROTAVAP',[left('joint'),right('vacuum'),[12,-36,'coolant'],[12,36,'coolant']]);
bench('chemLyophilizer','Lyophilisateur','LYOPH.', [left('vacuum'),right('sample')]);
bench('chemOven','Étuve ventilée','ÉTUVE',[left('sample')],[line(6,10,22,10),line(6,15,22,15)]);
bench('chemVacOven','Étuve sous vide','ÉTUVE V',[left('sample'),right('vacuum')]);
bench('chemMuffle','Four à moufle','FOUR',[left('sample')]);
bench('chemFurnace','Four tubulaire','FOUR T',[left('gas'),right('gas')]);
bench('chemFreeze','Congélateur','FROID',[left('sample')]);
bench('chemIncubator','Incubateur','T°C',[left('sample')]);
bench('chemMicrowave','Réacteur micro-ondes','µ-ONDES',[left('sample')]);
bench('chemAutoclave','Autoclave','AUTOCL.', [left('sample')]);
bench('chemPistonPump','Pompe à piston','POMPE',[left('liquid'),right('liquid')]);
bench('chemPeristaltic','Pompe péristaltique','PÉRIST.', [left('liquid'),right('liquid')],[ellipse(13,13,5)]);
bench('chemVacPump','Pompe à vide','VIDE',[left('vacuum')]);
bench('chemCirculator','Cryostat / circulateur','BAIN T',[left('coolant'),right('coolant')]);
bench('chemWater','Purificateur d’eau','EAU',[left('coolant'),right('liquid')]);
bench('chemSonicProbe','Sonde à ultrasons','SONDE US',[bottom('probe')]);
bench('chemMill','Broyeur de laboratoire','BROYEUR',[left('sample')]);
bench('chemSieve','Tamiseuse','TAMIS',[top('sample')]);

measure('chemBalance','Balance de précision','MASSE',[top('sample')],[line(-16,-25,16,-25)]);
measure('chemAnalyticBalance','Balance analytique','0,0000 g',[top('sample')],[box(-17,-30,34,10)]);
measure('chemPhMeter','pH-mètre','pH',[right('probe')]);
measure('chemCondMeter','Conductimètre','κ',[right('probe')]);
measure('chemThermMeter','Thermomètre électronique','T',[right('probe')]);
measure('chemTurbid','Turbidimètre','NTU',[left('sample')]);
measure('chemRefract','Réfractomètre','n',[left('sample')]);
measure('chemPolarim','Polarimètre','α',[left('sample')]);
measure('chemDensity','Densimètre','ρ',[left('sample')]);
measure('chemViscosity','Viscosimètre','η',[left('sample')]);
measure('chemOxygen','Oxygénomètre','O₂',[right('probe')]);
measure('chemPressure','Capteur de pression','p',[left('gas'),right('signal')]);
measure('chemLogger','Acquisition de données','CAPTEURS',[left('signal'),right('probe')]);
measure('chemBuretteAuto','Burette automatique','DOSE',[bottom('liquid')]);
measure('chemTitrator','Titrateur automatique','TITRAGE',[right('probe'),bottom('liquid')]);
measure('chemKarl','Titreur Karl Fischer','KF',[left('sample')]);
measure('chemStat','Potentiostat / galvanostat','POTENTIO.',[right('electric'),[36,12,'electric'],[36,-12,'electric']]);
measure('chemPower','Alimentation continue','U / I',[right('electric'),[36,12,'electric']]);
measure('chemElectropheresis','Alimentation d’électrophorèse','GEL',[right('electric'),[36,12,'electric']]);
c('chemElectroCell',3,'Cellule électrochimique',[[-36,-12,'electric'],[-36,0,'electric'],[-36,12,'electric'],top('sample')],
  [...beakerBody,line(-36,-12,-12,-12,-12,13),line(-36,0,0,0,0,13),line(-36,12,12,12,12,-10)]);
c('chemProbePH',3,'Électrode combinée de pH',[top('probe')],[line(0,-36,0,-25),box(-4,-25,8,43),ellipse(0,20,5,4)],'pH');
c('chemProbeCond',3,'Cellule conductimétrique',[top('probe')],[line(0,-36,0,-24),line(-7,-23,-7,14),line(7,-23,7,14),line(-7,-23,7,-23),line(-4,7,4,7)],'κ');
c('chemProbeTemp',3,'Sonde de température',[top('probe')],[line(0,-36,0,-21),box(-3,-21,6,42),ellipse(0,22,4)]);
c('chemWorkElectrode',3,'Électrode de travail',[top('electric')],[line(0,-36,0,-25),box(-4,-25,8,42),ellipse(0,18,4)],'WE');
c('chemRefElectrode',3,'Électrode de référence',[top('electric')],[line(0,-36,0,-22),box(-5,-22,10,38),line(0,16,0,21)],'RE');
c('chemCounterElectrode',3,'Contre-électrode',[top('electric')],[line(0,-36,0,-15,-4,-10,5,-4,-4,3,5,9,-4,15)],'CE');
c('chemSaltBridge',3,'Pont salin',[[-24,29,'liquid'],[24,29,'liquid']],[line(-24,29,-24,-14,24,-14,24,29),line(-18,24,-18,-8,18,-8,18,24)]);
c('chemGelTank',3,'Cuve d’électrophorèse',[left('electric'),right('electric'),top('sample')],
  [box(-25,-14,50,28),line(-36,0,-25,0),line(25,0,36,0),box(-15,-8,30,16),line(-9,-7,-9,7),line(0,-7,0,7),line(9,-7,9,7)]);
measure('chemMp','Banc de point de fusion','Tf',[left('sample')]);
measure('chemFlame','Photomètre de flamme','FLAMME',[left('sample'),right('gas')]);

instrument('chemUvVis','Spectrophotomètre UV-visible','UV–VIS',[left('sample')],[line(5,14,9,11,14,13,21,9)]);
instrument('chemUvDiode','UV-visible à barrette de diodes','UV–DAD',[left('sample')]);
instrument('chemFTIR','Spectromètre infrarouge FTIR','FTIR',[left('sample')],[line(5,10,9,14,14,10,17,15,21,11)]);
instrument('chemATR','Module ATR','ATR',[left('sample'),right('optical')]);
instrument('chemRaman','Spectromètre Raman','RAMAN',[left('sample'),right('optical')]);
instrument('chemFluorescence','Spectrofluorimètre','FLUO',[left('sample')]);
instrument('chemNmr','Spectromètre RMN','RMN',[top('sample')],[ellipse(15,12,5,3)]);
instrument('chemBenchtopNmr','RMN de paillasse','RMN BAS',[left('sample')]);
instrument('chemMs','Spectromètre de masse','MS',[left('sample'),right('vacuum')]);
instrument('chemESI','Source ESI','ESI',[left('liquid'),right('sample'),top('gas')]);
instrument('chemTof','Analyseur TOF','TOF',[left('sample'),right('vacuum')]);
instrument('chemQq','Triple quadripôle','QQQ',[left('sample'),right('vacuum')]);
instrument('chemHplc','Système HPLC','HPLC',[left('liquid'),right('sample'),top('sample')]);
instrument('chemUhplc','Système UHPLC','UHPLC',[left('liquid'),right('sample'),top('sample')]);
instrument('chemAutoSampler','Passeur d’échantillons','AUTO',[right('sample')],[ellipse(4,13,2),ellipse(10,13,2),ellipse(16,13,2)]);
instrument('chemDAD','Détecteur HPLC UV-DAD','DAD',[left('sample'),right('signal')]);
instrument('chemRID','Détecteur réfractométrique','RID',[left('sample'),right('signal')]);
instrument('chemGC','Chromatographe en phase gazeuse','GC',[left('gas'),right('sample'),top('sample')]);
instrument('chemFID','Détecteur FID','FID',[left('sample'),top('gas'),right('signal')]);
instrument('chemTCD','Détecteur TCD','TCD',[left('sample'),right('signal')]);
instrument('chemIC','Chromatographe ionique','IC',[left('liquid'),right('sample')]);
instrument('chemSEC','Chromatographie d’exclusion (SEC)','SEC',[left('liquid'),right('sample')]);
instrument('chemTlcScanner','Densitomètre CCM','CCM',[left('sample')]);
instrument('chemICPMS','Spectromètre ICP-MS','ICP-MS',[left('sample'),top('gas'),right('vacuum')]);
instrument('chemICPOES','Spectromètre ICP-OES','ICP-OES',[left('sample'),top('gas')]);
instrument('chemAAS','Absorption atomique','AAS',[left('sample'),top('gas')]);
instrument('chemXrd','Diffractomètre à rayons X','DRX',[left('sample')]);
instrument('chemXrf','Fluorescence X','XRF',[left('sample')]);
instrument('chemXps','Spectromètre XPS','XPS',[left('sample'),right('vacuum')]);
instrument('chemSem','Microscope électronique MEB','MEB',[left('sample'),right('vacuum')]);
instrument('chemTem','Microscope électronique MET','MET',[left('sample'),right('vacuum')]);
instrument('chemMicroscope','Microscope optique','MICRO',[left('sample')]);
instrument('chemDsc','Calorimètre DSC','DSC',[left('sample'),top('gas')]);
instrument('chemTga','Analyse thermogravimétrique','ATG',[left('sample'),top('gas')]);
instrument('chemItc','Calorimètre de titrage','ITC',[left('sample'),top('liquid')]);
instrument('chemBomb','Calorimètre à bombe','CALORI.',[left('sample')]);
instrument('chemChns','Analyseur élémentaire CHNS','CHNS',[left('sample'),top('gas')]);
instrument('chemToc','Analyseur de carbone organique','COT',[left('sample'),top('gas')]);
instrument('chemDls','Analyseur DLS','DLS',[left('sample')]);
instrument('chemZeta','Analyseur de potentiel zêta','ζ',[left('sample')]);
instrument('chemRheo','Rhéomètre','RHÉO',[left('sample')]);
instrument('chemGoniometer','Goniomètre d’angle de contact','θ',[left('sample')]);
instrument('chemSurface','Analyseur de surface BET','BET',[left('sample'),top('gas'),right('vacuum')]);
instrument('chemGelDoc','Imageur de gel','GEL DOC',[left('sample')]);
instrument('chemPlateReader','Lecteur de microplaques','PLAQUE',[left('sample')]);
instrument('chemFlowCyt','Cytomètre en flux','FLUX',[left('sample'),right('liquid')]);
instrument('chemQpcr','Thermocycleur','PCR',[left('sample')]);
instrument('chemOsmometer','Osmomètre','OSMO',[left('sample')]);
instrument('chemCoulometer','Coulomètre','Q',[left('electric'),right('probe')]);

equip('chemHood','Sorbonne ventilée','SORBONNE',[],[line(0,5,0,18)]);
equip('chemGlovebox','Boîte à gants','GLOVEBOX',[top('gas')],[ellipse(5,12,4),ellipse(16,12,4)]);
equip('chemLaminar','Poste à flux laminaire','FLUX LAM.');
equip('chemSafetyCab','Armoire de sécurité','ARMOIRE');
equip('chemGasBottle','Bouteille de gaz','GAZ',[top('gas')]);
equip('chemRegulator','Détendeur à gaz','DÉTENT.',[left('gas'),right('gas')]);
equip('chemGasFlow','Débitmètre de gaz','DÉBIT',[left('gas'),right('gas')]);
equip('chemWaste','Bidon de collecte','DÉCHETS',[top('liquid')]);
equip('chemSharps','Collecteur de piquants','PIQUANTS');
equip('chemEyewash','Lave-yeux','LAVE-YEUX');
equip('chemShower','Douche de sécurité','DOUCHE');
equip('chemExtinguisher','Extincteur','FEU');
equip('chemMask','Protection respiratoire','MASQUE');
equip('chemGoggles','Lunettes de protection','LUNETTES');
equip('chemGloves','Gants de protection','GANTS');
equip('chemTimer','Chronomètre','t');
equip('chemUvCabinet','Chambre UV','UV');
equip('chemBurner','Bec de chauffage','CHAUFFE',[top('thermal'),left('gas')]);
equip('chemFridge','Réfrigérateur de laboratoire','FRIGO',[left('sample')]);
equip('chemAirPump','Compresseur / air sec','AIR',[right('gas')]);
equip('chemSolventRack','Range-flacons','FLACONS');
equip('chemCustom','Bloc de laboratoire générique','SYSTÈME',branches('sample'));

c('chemNote',6,'Texte / légende',[],[],'Légende');
c('chemArrow',6,'Flèche de transfert',[],force(32,0));
c('chemAxes',6,'Repère de mesure',[],[line(-21,17,25,17,18,12),line(-21,17,-21,-24,-26,-17),text(24,7,'x'),text(-11,-22,'y')]);
c('chemMark',6,'Point d’échantillonnage',[],[ellipse(0,0,8),line(-12,0,12,0),line(0,-12,0,12)],'A');
c('chemBorder',6,'Zone du montage',[],[box(-30,-24,60,48)],'Zone');
c('chemNozzle',6,'Sens d’écoulement',[],[...labArrow(-23,23)],'Débit');

function phys(key,family,name,ports,glyph,label='') {add(key,family,name,ports,glyph,label);}
const waveGlyph=[line(-26,0,-20,-9,-14,-13,-8,-9,-2,0,4,9,10,13,16,9,22,0,28,-9)];
const sensorGlyph=label=>[...lead,box(-19,-16,38,32),text(0,0,label,10)];
const coilGlyph=[...lead,line(-18,10,-10,-10,-4,10,2,-10,8,10,14,-10,18,0)];
const rectangleWithArrow=[box(-21,-15,42,30),line(-11,5,12,5,7,0),line(12,5,7,10)];
const degreeGlyph=[ellipse(0,0,18),line(-10,6,0,-10,10,6),ellipse(0,0,3)];
phys('speaker',7,'Haut-parleur',[left('electric'),right('sound')], [line(-36,0,-20,0),box(-20,-8,14,16),polygon(-6,-8,13,-21,13,21,-6,8),line(13,0,36,0)]);
phys('mic',7,'Microphone',[left('sound'),right('signal')],sensorGlyph('MIC'));
phys('soundsource',7,'Source acoustique',[right('sound')],[...waveGlyph,line(28,-9,36,0)]);
phys('soundreceiver',7,'Récepteur acoustique',[left('sound'),right('signal')],sensorGlyph('S'));
phys('ultrasource',7,'Émetteur ultrasonore',[left('signal'),right('sound')],sensorGlyph('US'));
phys('ultrareceiver',7,'Récepteur ultrasonore',[left('sound'),right('signal')],sensorGlyph('US'));
phys('buzzer',7,'Vibreur',[left('electric'),right('sound')],sensorGlyph('BZ'));
phys('stringDriver',7,'Excitateur de corde',[left('signal'),right('support')],sensorGlyph('VIB'));
phys('standing',7,'Nœuds et ventres d’une onde',[],[...waveGlyph,line(-26,0,-20,9,-14,13,-8,9,-2,0,4,-9,10,-13,16,-9,22,0,28,9),ellipse(-2,0,2),ellipse(22,0,2)]);
phys('kundt',7,'Tube de Kundt',[left('sound'),right('sound')],[box(-31,-12,62,24),...[-19,-7,7,19].map(x=>ellipse(x,5,2)),...lead]);
phys('resonator',7,'Résonateur acoustique',[left('sound')],[line(-36,0,-23,0),line(-23,-5,-9,-5,-9,-17,20,-17,20,17,-9,17,-9,5,-23,5)]);
phys('drum',7,'Membrane vibrante',[left('sound'),right('sound')],[...lead,ellipse(0,0,16,20),line(-12,10,12,-10)]);
phys('tuningfork',7,'Diapason',[right('sound')],[line(-12,-19,-12,4,0,15,12,4,12,-19),line(0,15,0,26),line(12,0,36,0)]);
phys('antenna',8,'Antenne',[left('electric'),right('field')],[line(-36,0,-10,0,-10,-21,4,-21),line(2,-14,14,-8,14,8,2,14),line(14,0,36,0)]);
phys('solenoid',8,'Solénoïde',[left('electric'),right('electric'),top('field')],[...coilGlyph,line(0,-36,0,-12)]);
phys('helmholtz',8,'Bobines de Helmholtz',[left('electric'),right('electric'),top('field')],
  [...lead,ellipse(-11,0,7,20),ellipse(11,0,7,20),line(0,-36,0,-10),line(-3,-16,0,-10,3,-16)]);
phys('hall',8,'Sonde à effet Hall',[left('field'),right('signal')],sensorGlyph('HALL'));
phys('electromag',8,'Électroaimant',[left('electric'),right('electric'),top('field')],[...coilGlyph,line(-18,14,18,14),line(0,-36,0,-10)]);
phys('magnetField',8,'Aimant avec axe de champ',[right('field')],[box(-28,-11,48,22),line(-4,-11,-4,11),text(-16,0,'N'),text(8,0,'S'),line(20,0,36,0)]);
phys('fluxmeter',8,'Fluxmètre',[left('field'),right('signal')],sensorGlyph('Φ'));
phys('inductionRing',8,'Spire de mesure',[left('field'),[36,-12,'electric'],[36,12,'electric']],[line(-36,0,-18,0),ellipse(0,0,18,12),line(9,-10,20,-12,36,-12),line(9,10,20,12,36,12)]);
phys('faraday',8,'Cage de Faraday',[],[box(-21,-18,42,36),...[-12,0,12].map(x=>line(x,-18,x,18)),line(-20,0,20,0)]);
phys('parallelplates',8,'Armatures parallèles',[left('electric'),right('electric'),top('field')],
  [...lead,line(-18,0,-9,0),line(9,0,18,0),line(-9,-17,-9,17),line(9,-17,9,17),line(0,-36,0,-17)]);
phys('heatsink',9,'Dissipateur à ailettes',[left('thermal')],[line(-36,0,-22,0),box(-22,-7,36,14),...[-18,-9,0,9].map(x=>line(x,-7,x,-23))]);
phys('thermocouple',9,'Thermocouple',[left('thermal'),right('signal')],[...lead,line(-18,0,0,-13,18,0),line(-18,0,0,13,18,0),ellipse(0,0,3)]);
phys('pt100',9,'Sonde Pt100',[left('thermal'),right('signal')],sensorGlyph('Pt100'));
phys('thermistor',9,'Thermistance CTN',[left('thermal'),right('electric')],sensorGlyph('CTN'));
phys('heatFlow',9,'Flux thermique',[left('thermal'),right('thermal')],[...lead,...rectangleWithArrow]);
phys('chronograph',9,'Chronomètre numérique',[left('signal')],[box(-20,-16,40,32),line(-36,0,-20,0),text(0,0,'t')]);
phys('frequency',9,'Fréquencemètre',[left('signal'),right('signal')],sensorGlyph('Hz'));
phys('daq',9,'Interface d’acquisition',[left('signal'),right('signal'),bottom('electric')],[...sensorGlyph('DAQ'),line(0,16,0,36)]);
phys('multisensor',9,'Multimètre numérique',[left('electric'),right('electric')],sensorGlyph('DMM'));
phys('scopeSignal',9,'Oscilloscope à deux entrées',[[-36,-12,'signal'],[-36,12,'signal']],
  [box(-19,-19,39,38),line(-36,-12,-19,-12),line(-36,12,-19,12),line(-14,6,-7,6,-7,-7,3,-7,3,7,13,7)]);
phys('counter',9,'Compteur d’impulsions',[left('signal'),right('signal')],sensorGlyph('N'));
phys('functionGenerator',9,'Générateur de fonctions',[right('signal')],[box(-22,-16,44,32),line(22,0,36,0),text(0,0,'GBF')]);
phys('functionElectric',9,'GBF de paillasse',[right('electric'),[36,12,'electric']],[box(-22,-16,44,32),line(22,0,36,0),line(22,12,36,12),text(0,0,'GBF')]);
phys('beamPower',9,'Puissancemètre optique',[left('optical'),right('signal')],sensorGlyph('Popt'));
phys('positionSensor',9,'Détecteur de position',[left('support'),right('signal')],sensorGlyph('x(t)'));
phys('speedSensor',9,'Capteur de vitesse',[left('support'),right('signal')],sensorGlyph('v(t)'));
phys('encoder',9,'Codeur rotatif',[left('support'),right('signal')],[...lead,...degreeGlyph]);
phys('newtonmeter',9,'Dynamomètre',[left('support'),right('support')],sensorGlyph('N'));
phys('weighing',9,'Capteur de force',[left('support'),right('signal')],sensorGlyph('F'));
phys('accelerometer',9,'Accéléromètre',[left('support'),right('signal')],sensorGlyph('a(t)'));
phys('balancePhysics',9,'Balance de mesure',[top('support')],[box(-24,-11,48,25),line(-20,-16,20,-16),line(0,-36,0,-16),text(0,1,'m')]);
phys('gatePhysics',9,'Barrière photoélectrique',[left('optical'),right('signal')],sensorGlyph('Δt'));
phys('rotor',9,'Moteur avec arbre',[[-36,-12,'electric'],right('support'),[-36,12,'electric']],[ellipse(0,0,18),text(0,0,'M'),line(-36,-12,-14,-12),line(-36,12,-14,12),line(18,0,36,0)]);
phys('strain',9,'Jauge de déformation',[left('support'),right('electric')],sensorGlyph('ε'));
phys('venturi',4,'Venturi',axial('tube'),[line(-36,-16,-16,-16,-7,-7,7,-7,16,-16,36,-16),line(-36,16,-16,16,-7,7,7,7,16,16,36,16)]);
phys('rotameter',4,'Débitmètre à flotteur',vertical('tube'),[line(0,-36,0,-24),line(0,24,0,36),polygon(-15,-24,15,-24,6,24,-6,24),ellipse(0,4,5)]);
phys('pitot',4,'Tube de Pitot',[left('tube'),top('tube')],[line(-36,0,6,0,12,-7,12,-22,0,-22,0,-36),line(-30,7,3,7)]);
phys('reservoirPair',4,'Vases communicants',[left('tube'),right('tube')],[line(-36,0,-25,0,-25,-22),line(-25,0,-25,22,25,22,25,-22),line(25,0,36,0),line(-25,-3,25,-3)]);
phys('waveguide',7,'Guide d’onde',[left('sound'),right('sound')],[line(-36,-12,36,-12),line(-36,12,36,12),...waveGlyph]);
phys('thermalJunction',9,'Nœud thermique',branches('thermal'),[line(-36,0,36,0),line(0,-36,0,36),ellipse(0,0,3)]);
phys('heatcapacity',9,'Capacité thermique',axial('thermal'),sensorGlyph('Cth'));

mountTemplates.push(
  {name:'Mesure de vitesse du son',nodes:[['functionGenerator',132,192,0,'GBF'],['ultrasource',264,192,0,'Émetteur'],['ultrareceiver',432,192,0,'Récepteur'],['scopeSignal',588,204,0,'Oscilloscope']],
    links:[[0,0,1,0],[1,1,2,0],[2,1,3,0]]},
  {name:'Tube de Kundt',nodes:[['soundsource',132,192,0,'Source'],['kundt',300,192,0,'Tube'],['mic',468,192,0,'Micro'],['scopeSignal',624,204,0,'']],
    links:[[0,0,1,0],[1,1,2,0],[2,1,3,0]]},
  {name:'Champ magnétique d’un solénoïde',nodes:[['dc',144,240,3,'I'],['solenoid',324,192,0,'Bobine'],['hall',504,108,0,'Hall'],['daq',660,108,0,'']],
    links:[[0,1,1,0],[0,0,1,1],[1,2,2,0],[2,1,3,0]]},
  {name:'Induction et spire',nodes:[['magnetField',144,192,0,'Aimant'],['inductionRing',324,192,0,'Spire'],['voltmeter',492,192,1,'e(t)']],
    links:[[0,0,1,0],[1,1,2,0],[1,2,2,1]]},
  {name:'Pont de Wheatstone',nodes:[['dc',120,216,3,'E'],['resistor',276,144,0,'R₁'],['resistor',444,144,0,'R₂'],['resistor',276,288,0,'R₃'],['resistor',444,288,0,'Rₓ'],['voltmeter',360,216,1,'V']],
    links:[[0,1,1,0],[0,1,3,0],[0,0,2,1],[0,0,4,1],[1,1,2,0],[3,1,4,0],[1,1,5,0],[3,1,5,1]]},
  {name:'Moteur et transmission',nodes:[['dc',144,168,0,'U'],['rotor',312,168,0,'M'],['encoder',468,168,0,'Codeur'],['daq',624,168,0,'Acquisition']],
    links:[[0,1,1,0],[0,0,1,2],[1,1,2,0],[2,1,3,0]]},
  {name:'Conduction et mesure thermique',nodes:[['heater',144,204,1,'Chauffage'],['thermalres',288,204,0,'Rth'],['thermalJunction',432,204,0,''],['heatsink',576,204,0,'Dissipateur'],['thermocouple',432,348,3,'T']],
    links:[[0,0,1,0],[1,1,2,0],[2,1,3,0],[2,3,4,0]]},
  {name:'Mesure de position sur un rail',nodes:[['bench',264,264,0,'Rail'],['block',264,180,0,'Mobile'],['positionSensor',432,180,0,'Capteur'],['daq',588,180,0,'Acquisition']],
    links:[[1,1,2,0],[2,1,3,0]]},
  {name:'Banc avec séparatrice et détection',nodes:[['laser',132,204,0,''],['beam',312,204,0,''],['screen',516,204,0,'Écran'],['detectorLight',312,96,1,'Capteur'],['daq',456,96,0,'']],
    links:[[0,0,1,0],[1,1,2,0],[1,2,3,0],[3,1,4,0]]}
);

const labStand=(x)=>['chemBenchStand',x,290,0,''];
const grip=(x,y)=>['chemBenchClamp',x,y,0,''];
const drop=(x,y)=>['chemDrops',x,y,0,''];
const titration=(ph=false)=>({
  name:ph?'Titrage pH-métrique':'Titrage à la burette',
  nodes:[labStand(118),grip(190,144),['chemLongBurette',264,152,0,'Burette : titrant'],drop(264,244),
    [ph?'chemSamplePH':'chemSampleFlask',264,286,0,'Solution titrée'],['chemFlatStirrer',264,329,0,'Agitateur magnétique'],
    ...(ph?[['chemDippedPH',276,263,0,''],['chemPhMeter',465,242,2,'pH-mètre']]:[])],
  links:ph?[[6,0,7,0]]:[]
});
function boilingStack(type) {
  const reflux=type==='reflux',fractional=type==='fractional',soxhlet=type==='soxhlet';
  const baseY=fractional||soxhlet?440:372;
  const nodes=[['chemMantle',264,baseY,0,'Chauffe-ballon'],['chemFilledRound',264,baseY-60,0,soxhlet?'Solvant':'Ballon'],
    ['chemTallStand',105,baseY-100,0,''],grip(184,baseY-91)];
  const links=[];
  if(reflux||soxhlet) {
    if(soxhlet) {nodes.push(['chemSoxhletFull',264,baseY-132,0,'Extracteur Soxhlet']);links.push([1,0,4,1,true]);}
    const k=nodes.length;
    const axisY=baseY-(soxhlet?204:132);
    nodes.push([soxhlet?'chemCondenser':'chemReflux',264,axisY,0,'Réfrigérant'],grip(184,axisY-16),
      ['chemColdFeed',484,axisY+53,0,'Entrée d’eau'],['chemColdDrain',484,axisY-50,0,'Sortie d’eau']);
    links.push([soxhlet?4:1,0,k,1,true],[k+2,0,k,3],[k,2,k+3,0]);
    return {name:soxhlet?'Extraction Soxhlet':'Chauffage à reflux',nodes,links};
  }
  if(fractional) {nodes.push(['chemLongVigreux',264,baseY-132,0,'Colonne Vigreux']);links.push([1,0,4,1,true]);}
  const k=nodes.length,y=baseY-(fractional?252:132);
  nodes.push(['chemSlopedHead',264,y,0,'Tête de distillation'],['chemInsetThermometer',264,y-20,0,'Thermomètre'],
    ['chemSlopedCondenser',372,y+31,0,'Réfrigérant droit'],['chemReceivingBend',492,y+73,0,'Allonge ouverte'],
    ['chemSampleFlask',492,y+165,0,'Distillat'],drop(492,y+124),
    ['chemColdFeed',663,y+206,0,'Entrée d’eau'],['chemColdDrain',610,y-34,0,'Sortie d’eau'],
    ['chemShortStand',590,y+115,0,''],['chemBenchClamp',519,y+61,2,'']);
  links.push([fractional?4:1,0,k,1,true],[k,2,k+2,0,true],[k+2,1,k+3,0,true],
    [k+6,0,k+2,3],[k+2,2,k+7,0]);
  return {name:fractional?'Distillation fractionnée':'Distillation simple',nodes,links};
}

export const chemistryTemplates=[
  titration(),titration(true),boilingStack('reflux'),boilingStack('simple'),boilingStack('fractional'),
  {name:'Filtration sur Büchner',nodes:[['chemBenchStand',96,264,0,''],grip(165,193),['chemBuchner',240,144,0,'Büchner + papier filtre'],
      ['chemHeavyKitasato',240,228,0,'Fiole à vide'],['chemVacPump',440,223,0,'Pompe à vide']],
    links:[[2,1,3,0,true],[3,1,4,0]]},
  {name:'Extraction liquide-liquide',nodes:[['chemBenchStand',108,279,0,''],['chemFunnelRing',190,180,0,'Anneau'],
      ['chemSepPhases',264,188,0,'Ampoule à décanter'],drop(264,251),['chemCollectBeaker',264,291,0,'Phase recueillie']],
    links:[]},
  boilingStack('soxhlet'),
  {name:'Chromatographie sur colonne',nodes:[['chemBenchStand',108,270,0,''],grip(180,152),
      ['chemPackedColumn',264,190,0,'Gel de silice'],drop(264,286),['chemTubeRackCollection',264,314,0,'Collecte des fractions']],
    links:[]},
  {name:'Chaîne HPLC–UV',nodes:[['chemHplcBottle',108,114,0,'Phase mobile'],['chemPistonPump',240,216,0,'Pompe HP'],
      ['chemInjector',355,216,0,'Injecteur'],['chemHplcColumn',478,216,0,'Colonne'],['chemDADLiquid',618,216,0,'Détecteur UV'],
      ['chemLogger',766,216,0,'Chromatogramme'],['chemWasteBottle',618,329,0,'Déchets']],
    links:[[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,4,0],[4,1,5,0],[4,2,6,0]]},
  {name:'Chaîne GC–MS',nodes:[['chemGasBottle',108,221,0,'Gaz vecteur'],['chemRegulator',226,146,0,'Détendeur'],
      ['chemGC',409,216,0,'Four et colonne GC'],['chemMs',582,216,0,'Spectromètre de masse'],['chemVacPump',746,216,0,'Pompe à vide']],
    links:[[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,4,0]]},
  {name:'Cellule à trois électrodes',nodes:[['chemStat',165,148,0,'Potentiostat'],['chemClearCell',410,206,0,'Cellule électrochimique']],
    links:[[0,2,1,0],[0,0,1,1],[0,1,1,2]]},
  {name:'Cuve d’électrophorèse',nodes:[['chemElectropheresis',130,126,0,'Alimentation'],
      ['chemClearGelTank',335,234,0,'Gel et cuve de migration'],['chemGelDoc',543,234,0,'Imageur de gel']],
    links:[[0,0,1,0],[0,1,1,1]]},
  {name:'Suivi conductimétrique',nodes:[['chemBenchStand',108,270,0,''],grip(179,210),
      ['chemSampleBeaker',252,255,0,'Solution'],['chemDippedCond',252,234,0,''],['chemCondMeter',452,145,2,'Conductimètre'],
      ['chemFlatStirrer',252,297,0,'Agitation']],
    links:[[3,0,4,0]]}
];

c('chemStopper',0,'Bouchon rodé',[[0,18,'joint']],[polygon(-11,1,11,1,7,18,-7,18),line(-8,1,-8,-10,8,-10,8,1)]);
c('chemSeptumJoint',0,'Septum sur rodage',[bottom('joint'),top('gas')],[box(-11,-9,22,10),polygon(-9,1,9,1,6,18,-6,18),line(0,18,0,36),line(0,-36,0,-9)]);
c('chemProbeAdapter',1,'Adaptateur de sonde sur rodage',[[0,15,'joint'],top('probe')],[box(-8,-11,16,10),polygon(-10,-1,10,-1,6,15,-6,15),line(0,-36,0,-11)]);
c('chemJointNeck',1,'Allonge de rodage',[top('joint'),bottom('joint')],[line(-7,-24,-7,24),line(7,-24,7,24),line(0,-36,0,-24),line(0,24,0,36)]);
phys('terminalIn',0,'Entrée électrique',[right('electric')],[ellipse(-3,0,4),line(1,0,36,0)],'uₑ');
phys('terminalOut',0,'Sortie électrique',[left('electric')],[ellipse(3,0,4),line(-36,0,-1,0)],'uₛ');
phys('refV',0,'Référence de tension',[right('electric')],[box(-23,-10,30,20),text(-8,0,'Vref',8),line(7,0,36,0)],'Vref');
phys('relay',1,'Relais',[left('electric'),right('electric')],sensorGlyph('RELAIS'));
phys('switchAnalog',1,'Interrupteur analogique',axial(),sensorGlyph('S'));
phys('thermoReservoir',5,'Réservoir de thermostat',[right('thermal')],[box(-21,-15,42,30),line(21,0,36,0),text(0,0,'T')],'T₀');
phys('fluidT',4,'Jonction hydraulique',[left('tube'),right('tube'),bottom('tube')],[line(-36,0,36,0),line(0,0,0,36),ellipse(0,0,3)]);
phys('rayObject',3,'Objet optique fléché',[right('optical')],[line(0,0,0,-24,-4,-18),line(0,-24,4,-18),line(0,0,36,0)],'AB');
phys('fringeScreen',3,'Écran à franges',[left('optical')],[line(-36,0,-11,0),box(-11,-25,22,50),...[-17,-9,-1,7,15].map(y=>line(-8,y,8,y))]);

prep('chemUpElbow','Coude de verrerie vers le haut',[left('joint'),top('joint')],[line(-36,0,-12,0,0,-12,0,-36)]);

// Dedicated teaching silhouettes. The ordinary compact catalogue symbols remain available.
function apparatus(key,family,name,ports,bounds) {
  c(key,family,name,ports,[box(-bounds[0],-bounds[1],bounds[0]*2,bounds[1]*2)]);
}
apparatus('chemBenchStand',2,'Potence de paillasse',[],[30,149]);
apparatus('chemTallStand',2,'Potence haute',[],[29,176]);
apparatus('chemShortStand',2,'Potence basse',[],[32,76]);
apparatus('chemBenchClamp',2,'Pince de fixation horizontale',[],[70,7]);
apparatus('chemFunnelRing',2,'Anneau de potence',[],[91,8]);
apparatus('chemDrops',6,'Gouttes libres',[],[4,14]);
apparatus('chemLongBurette',0,'Burette graduée de titrage',[],[16,77]);
apparatus('chemGravityFunnel',1,'Entonnoir avec papier plissé',[],[24,50]);
apparatus('chemSeparatedTube',0,'Tube avec culot et surnageant',[],[15,31]);
apparatus('chemCalorimeter',3,'Calorimètre à enceinte isolée',[],[43,36]);
apparatus('chemVacGuard',1,'Flacon tampon du circuit de vide',[left('vacuum'),right('vacuum')],[36,33]);
apparatus('chemStepArrow',6,'Flèche d’étape',[],[23,7]);
apparatus('chemTlcDevelopment',1,'Cuve CCM avec plaque',[],[36,46]);
apparatus('chemIceBath',0,'Bain de glace',[],[54,36]);
apparatus('chemCrystallizingFlask',0,'Erlenmeyer avec cristaux',[],[24,30]);
apparatus('chemBlankCuvette',3,'Cuve spectrophotométrique avec blanc',[],[13,26]);
apparatus('chemAnalyteCuvette',3,'Cuve spectrophotométrique avec échantillon',[],[13,26]);
apparatus('chemSampleFlask',0,'Erlenmeyer avec prise d’essai',[],[24,30]);
apparatus('chemSampleBeaker',0,'Bécher avec solution',[],[26,26]);
apparatus('chemSamplePH',0,'Bécher de titrage',[],[26,26]);
apparatus('chemCollectBeaker',0,'Bécher de collecte',[],[26,26]);
apparatus('chemFlatStirrer',2,'Agitateur de paillasse',[],[32,19]);
apparatus('chemDippedPH',3,'Électrode pH immergée',[top('probe')],[7,36]);
apparatus('chemDippedCond',3,'Sonde conductimétrique immergée',[top('probe')],[9,36]);
apparatus('chemFilledRound',0,'Ballon de chauffage avec solution',[top('joint'),bottom('thermal')],[24,36]);
apparatus('chemSoxhletFull',1,'Soxhlet avec cartouche',[top('joint'),bottom('joint')],[26,36]);
apparatus('chemRefluxLeft',1,'Réfrigérant à boules, raccords à gauche',
  [top('joint'),bottom('joint'),[-36,-12,'coolant'],[-36,12,'coolant']],[36,36]);
apparatus('chemColdFeedLeft',1,'Alimentation en eau vers la droite',[right('coolant')],[36,25]);
apparatus('chemColdDrainLeft',1,'Évacuation de l’eau vers la gauche',[right('coolant')],[36,25]);
apparatus('chemColdFeed',1,'Arrivée d’eau de refroidissement',[left('coolant')],[36,25]);
apparatus('chemColdDrain',1,'Sortie d’eau de refroidissement',[left('coolant')],[36,25]);
apparatus('chemSlopedHead',1,'Tête de distillation inclinée',[top('probe'),bottom('joint'),[42,12,'joint']],[44,36]);
apparatus('chemInsetThermometer',3,'Thermomètre de tête plongeant',[],[9,63]);
apparatus('chemSlopedCondenser',1,'Liebig incliné à rodages',[[-66,-19,'joint'],[90,35,'joint'],[-26,-37,'coolant'],[48,42,'coolant','vertical']],[90,44]);
apparatus('chemReceivingBend',1,'Allonge de recette ouverte',[[-30,-12,'joint'],[0,36,'liquid']],[37,38]);
apparatus('chemLongVigreux',1,'Vigreux avec pointes',[ [0,-60,'joint'],[0,60,'joint'] ],[18,61]);
apparatus('chemHeavyKitasato',1,'Fiole à vide à paroi épaisse',[top('joint'),right('vacuum')],[36,36]);
apparatus('chemSepPhases',1,'Ampoule avec deux phases',[],[21,56]);
apparatus('chemPackedColumn',1,'Colonne remplie de silice',[],[13,79]);
apparatus('chemTubeRackCollection',0,'Trois tubes de fraction',[],[43,32]);
apparatus('chemHplcBottle',0,'Flacon réservoir HPLC',[bottom('liquid')],[26,35]);
apparatus('chemInjector',4,'Injecteur à boucle',[left('liquid'),right('liquid')],[30,22]);
apparatus('chemHplcColumn',4,'Colonne HPLC analytique',[left('liquid'),right('liquid')],[36,16]);
apparatus('chemDADLiquid',4,'Détecteur UV avec sortie liquide',[left('liquid'),right('signal'),bottom('liquid')],[30,36]);
apparatus('chemWasteBottle',0,'Flacon de déchets liquides',[top('liquid')],[22,36]);
apparatus('chemClearCell',3,'Cellule transparente à trois électrodes',[[-36,-24,'electric'],[-36,-8,'electric'],[-36,8,'electric']],[36,37]);
apparatus('chemClearGelTank',3,'Cuve avec gel et électrodes',[left('electric'),right('electric')],[37,29]);

// Native symbols retain the same glyph and pin numbers. Functional blocks
// use the routing grid and reserve a central area for their mnemonic.
for(const [key,card] of componentCards){
  if(card.name){
    const inputs=card.inputs,outputs=card.pins.length-inputs;
    const h=Math.max(16,6*(Math.max(inputs,outputs)-1)+10);
    const round=inputs===1&&outputs===1&&['I','E','M'].includes(card.group);
    const ports=[],glyph=[round?ellipse(0,0,22,16):box(-22,-h,44,2*h),text(0,0,card.code,Math.min(11,57/card.code.length))];
    for(const side of [-1,1]){
      const n=side<0?inputs:outputs;
      for(let j=0;j<n;j++){
        const y=(j-Math.floor(n/2))*12+(n%2?0:6);
        ports.push([side*36,y,card.kind,'horizontal']);
        glyph.push(line(side*36,y,side*22,y));
      }
    }
    add(key,1,card.name,ports,glyph);
  }
  const spec=mountSymbols.get(key);
  if(!spec||spec.ports.length!==card.pins.length) throw Error('Bornes incohérentes · '+key);
  spec.component={...card,kind:spec.ports[0][2]};
}
