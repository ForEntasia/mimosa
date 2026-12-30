import {mountSymbols} from './mounts.js';
import {scientificArt,scientificOpticalKeywords} from './scientificcatalog.js';
import {catalogProvenance,opticSources} from './opticassets.js';

export function foldSymbol(value) {
  return String(value??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
    .replaceAll('œ','oe').replaceAll('æ','ae').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}

const aliases={
  classicConverge:'double flèche lentille mince convergente',classicDiverge:'double flèche inversée lentille mince divergente',
  classicMirror:'miroir hachures',classicBeam:'lame semi réfléchissante beam splitter',classicIris:'iris stop diaphragm',
  chemBeaker:'beaker',beaker:'beaker',chemSamplePH:'titration beaker',
  chemTallBeaker:'tall beaker berzelius',chemCollectBeaker:'collection beaker',chemSampleBeaker:'sample beaker solution',
  chemMeasureFlask:'volumetric flask',chemWash:'wash bottle washing bottle flacon laveur',
  chemSep:'separatory funnel separating funnel décantation',chemSepPhases:'separatory funnel phases',
  chemRound:'round bottom flask single neck',chemFlat:'flat bottom flask',
  chemTwoNeck:'two neck round bottom flask',chemThreeNeck:'three neck round bottom flask',
  chemErlen:'conical flask erlenmeyer',chemTube:'test tube',chemTubeRack:'test tube rack',
  chemCylinder:'graduated measuring cylinder',chemAmber:'amber bottle',chemReagent:'reagent bottle',
  chemVolPipette:'volumetric pipette',chemGraduatedPipette:'graduated pipette',
  chemCondenser:'liebig condenser water cooled',chemReflux:'reflux condenser',
  chemDropper:'dropper bottle',chemWatch:'watch glass',chemHood:'fume hood sorbonne',
  chemPaper:'filter paper',chemBuchner:'buchner funnel filtration',chemKitasato:'filter flask vacuum filtration',
  chemAddition:'dropping addition funnel',chemTlcTank:'thin layer chromatography ccm',
  chemNmr:'nuclear magnetic resonance rmn',chemUvVis:'spectrophotometer ultraviolet visible',
  chemSaltBridge:'salt bridge',chemWaterbath:'water bath',chemHotplate:'hot plate',
  chemBalance:'weighing scale',chemPhMeter:'pH meter',chemStirrer:'magnetic stirrer',
  chemGoggles:'safety glasses',chemGloves:'protective gloves',chemStopper:'rubber stopper',
  resistor:'resistance resistor ohm',pot:'potentiometer',variable:'variable resistor rheostat',
  capacitor:'capacitor capacity condo',bulb:'ampoule lamp lightbulb',polarcap:'polarized capacitor',inductor:'coil inductor inductance self',
  earth:'ground earth gnd',open:'open switch',closed:'closed switch',led:'del light emitting diode',
  dc:'direct current voltage source',ac:'alternating current voltage source',battery:'battery pile',
  converge:'converging convex lens',diverge:'diverging concave lens',grating:'diffraction grating',
  mirror:'plane mirror',doubleSlit:'young double slit',wavePlate:'retarder wave plate',
  spring:'spring stiffness',damper:'dashpot damper',weight:'gravity weight',pulley:'pulley',
  pendulum:'simple pendulum',incline:'inclined plane',field:'electric field',magnetField:'magnetic field',
  solenoid:'solenoid coil',thermometer:'temperature thermometer',pipe:'pipe tube',
  pump:'pump',valve:'valve',speaker:'loudspeaker',mic:'microphone',tuningfork:'tuning fork',
  scopeSignal:'oscilloscope',functionGenerator:'function generator gbf'
};
const disciplines={chemistry:'chimie chemistry',electric:'électricité electronics electrical',
  optics:'optique optics',mechanics:'mécanique mechanics',thermal:'thermodynamique thermal',
  fluids:'fluides fluids',waves:'ondes waves',magnetism:'électromagnétisme magnetism',
  measurements:'mesures capteurs sensors measurements'};

export function symbolIndex(scope,groups) {
  const rows=new Map();
  for(const [category,keys] of groups) for(const key of keys) {
    const {name,component}=mountSymbols.get(key);
    const source=scientificArt.get(key)??catalogProvenance(key)??opticSources[key];
    const {provider,author,license,page}=source??{};
    const origin=[provider,author,license].filter(Boolean).join(' · ')||component?.origin||'Catalogue Mimosa';
    const words=key.replace(/^chem(?=[A-Z])/,'').replace(/([a-z])([A-Z])/g,'$1 $2');
    const extra=key.startsWith('opamp')?'AOP ALI op amp operational amplifier amplificateur opérationnel':'';
    const label=foldSymbol(name),code=foldSymbol(component?.code),alias=foldSymbol(component?.alias);
    const text=foldSymbol([key,words,name,aliases[key],component?.alias,component?.code,component?.family,extra,source?.english,scientificOpticalKeywords[key],
      category,disciplines[scope],component?'Mimosa':origin].join(' '));
    rows.set(key,{id:scope+':'+key,key,category,name,label,text,code,alias,origin,provider,license,page});
  }
  function find(query,keys=rows.keys()) {
    const phrase=foldSymbol(query).replace(/\bbeakers\b/g,'beaker');
    const terms=phrase.split(' '),top=[],rest=[];
    for(const key of new Set(keys)) {
      const row=rows.get(key);
      if(!row||!terms.every(t=>row.text.includes(t))) continue;
      const exact=phrase&&(row.label===phrase||key.toLowerCase()===phrase||aliases[key]===phrase||row.code===phrase||row.alias===phrase);
      (exact?top:rest).push(key);
    }
    return top.concat(rest);
  }
  return {get:key=>rows.get(key),find};
}
