// Fields are SI values. An absent field disables its correction.
export const realFields={
  tolerance:['Tolérance ± (%)',0,99.99],
  alpha:['Coefficient à 20 °C (ppm/K)',-1e6,1e6],
  seriesR:['Résistance série (Ω)',0,1e12],
  leakR:['Résistance de fuite (Ω)',1e-9,1e15],
  strayC:['Capacité parallèle (F)',0,1e3],
  strayL:['Inductance série (H)',0,1e6],
  inputR:['Résistance d’entrée (Ω)',1e-9,1e15],
  outputR:['Résistance de sortie parallèle (Ω)',1e-9,1e15],
  gain:['Gain en boucle ouverte (V/V)',1e-6,1e12],
  drop:['Seuil direct (V)',0,1e4],
  reverseR:['Résistance bloquée (Ω)',1e-9,1e15]
};
const types=new Map();
function group(type,keys,unit,fields){
  for(const key of keys.split(' ')) types.set(key,{type,unit,fields:fields?fields.split(' '):[]});
}
group('R','resistor shunt variable ntcResistor photoresistor','Ω','tolerance alpha strayC strayL');
group('C','capacitor polarcap','F','tolerance seriesR leakR strayL');
group('L','inductor solenoid','H','tolerance seriesR strayC');
group('V','dc ac cellSupply generator battery terminalIn rail refV','V','tolerance seriesR');
group('I','current','A','tolerance outputR');
group('meter','meter scopeProbe voltmeter',null,'inputR strayC');
group('ammeter','ammeter',null,'seriesR');
group('amp','opamp opampTriangle opampEuropeanPlus',null,'gain inputR seriesR');
group('diode','diode schottky led',null,'drop seriesR reverseR');
group('wire','closed fuse',null,'');
group('open','open terminalOut',null,'');
export const modelFor=key=>types.get(key);
export function cleanRealModel(key,input){
  const spec=modelFor(key);
  if(!spec?.fields.length||!input||typeof input!=='object'||Array.isArray(input)) throw Error('Modèle électrique incompatible.');
  const result={};
  for(const [name,value] of Object.entries(input)){
    if(!spec.fields.includes(name)) throw Error('Paramètre électrique incompatible.');
    const [label,min,max]=realFields[name];
    if(!Number.isFinite(value)||value<min||value>max) throw Error(label+' · entre '+min+' et '+max+'.');
    result[name]=value;
  }
  return result;
}
