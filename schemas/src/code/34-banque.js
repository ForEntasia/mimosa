/* ---------- Banque, doublons et vue « Essentiel prépa » ---------- */
const GROUPE = {
  'ALI et amplification': 'Amplificateurs opérationnels',
  'Filtres actifs': 'Amplificateurs opérationnels',
  Oscillateurs: 'Amplificateurs opérationnels',
  Fondamentaux: 'Circuits et filtres passifs',
  Électricité: 'Circuits et filtres passifs',
  Sinusoïdal: 'Circuits et filtres passifs',
  'Filtres passifs': 'Circuits et filtres passifs',
  'Filtres passifs et résonance': 'Circuits et filtres passifs',
  'Sources et équivalents': 'Circuits et filtres passifs',
  Transitoires: 'Régimes transitoires',
  'Diodes et transistors': 'Diodes, transistors et alimentation',
  'Diodes et alimentation': 'Diodes, transistors et alimentation',
  Transistors: 'Diodes, transistors et alimentation',
  Instrumentation: 'Mesures et capteurs',
  'Capteurs et acquisition': 'Mesures et capteurs',
  'Capteurs et mesures': 'Mesures et capteurs',
  'Mesures et ponts': 'Mesures et capteurs',
  'Mesures électriques': 'Mesures et capteurs',
  'Signaux, modulation et acquisition': 'Mesures et capteurs',
  Thermique: 'Thermodynamique',
  'Thermique et laboratoire': 'Thermodynamique',
  Optique: 'Optique géométrique',
};
// Un seul montage par circuit : les répétitions « · R = 1000 Ω » donnent leurs valeurs au montage de base.
const BANK = (() => {
  const g = new Map(),
    natif = new Set(Object.keys(MD).map(k => k.toLowerCase().replace(/’/g, "'")));
  for (const t of MIM.bank()) {
    const n = t.name.replace(/ · [^·]*=.*$/, '');
    if (!g.has(n)) g.set(n, []);
    g.get(n).push(t);
  }
  const l = [];
  for (const [n, v] of g) {
    if (natif.has(n.toLowerCase().replace(/’/g, "'"))) continue;
    const b = v.find(t => t.name == n) || v[0],
      x = v.filter(t => t.name != n),
      m = x[x.length >> 1];
    let t = b;
    if (m && m.nodes.length == b.nodes.length && m.nodes.every((q, i) => q[0] == b.nodes[i][0]))
      t = {
        ...b,
        valeurs: true,
        nodes: b.nodes.map((q, i) => (m.nodes[i][5]?.value ? [...q.slice(0, 5), { ...q[5], value: m.nodes[i][5].value }] : q)),
      };
    l.push({
      t: { ...t, name: n },
      n,
      c: GROUPE[b.category] || b.category,
      tout: /^Logique · /.test(n),
      valeurs: !!t.valeurs,
      syn: n.includes('ALI') ? 'aop amplificateur operationnel' : '',
    });
  }
  return l;
})();
BANQ = BANK;
for (const k of [
  'exchanger',
  'pump',
  'nozzle',
  'counter',
  'frequency',
  'thermocouple',
  'strain',
  'thermistor',
  'thermoReservoir',
  'opamp',
])
  T['m_' + k].hid = true;
for (const [k, n] of Object.entries({ grating: 'Réseau (symbole)', photodiode: 'Photodiode (banc optique)', pipe: 'Tuyau' }))
  T['m_' + k].n = n;
Object.assign(MOTS, {
  functionGenerator: 'gbf',
  functionElectric: 'gbf',
  bath: 'bain marie thermostat',
  ecGYR: 'gyroscope',
  pipe: 'siphon conduite tube coude',
  telescope: 'viseur galilee kepler',
  opticAutocollimator: 'viseur lunette',
  thermalres: 'conduction',
  ecTC: 'temperature',
  ecSTR: 'contrainte',
  parallelplates: 'condensateur plan electrode plaques',
  multisensor: 'voltmetre',
  pendulum: 'pesant',
  ecBR: 'redresseur diode',
  ecBUCK: 'serie buck',
  ecBOOST: 'parallele boost',
  heatsink: 'radiateur',
  beam: 'cube',
  led: 'del',
  npn: 'bipolaire',
  ecNMOS: 'mosfet transistor',
  ecPMOS: 'mosfet transistor',
  ecIGBT: 'igbt',
  opamp: 'aop amplificateur operationnel',
  ecCMP: 'aop',
  ecPMSM: 'moteur alternateur',
  ecASM: 'moteur',
  ecCOUP: 'mutuelle',
  laser: 'source faisceau',
  gear: 'roue dentee',
  helmholtz: 'champ magnetique',
  electromag: 'champ magnetique',
});
ESS = new Set(
  'pointLight extendedLight spectralLamp fiber laser thickConverge thickDiverge parabolicMirror beam sphereInterface doubleSlit grating opaque apertureRound iris polarizer opticFilter wavePlate analyzer opticGoniometer opticSpectrometer opticAutocollimator collimator microscope telescope ccd photodiode ac generator functionGenerator functionElectric ecVTH ecINO ecVCVS ecVCCS ecCCVS ecCCCS ecPV ecBUCK ecBOOST ecINV terminalIn terminalOut netLabel pot fuse polarcap ecLR ecCOUP ecTCT ohmmeter meter wattmeter ecW4 ecMDC ecPMSM ecASM switcher relay ecNO led zener photo ecBR ecLAS multiplierXY integrator derivator filter ecINA ecCMP ecSCH ecSH ecPEAK dacBlock adcBlock ntcResistor photoresistor ecRTD ecTC ecSTR ecHALL and or not nand nor xor npn pnp ecNMOS ecPMOS ecIGBT ecSCR positionSensor speedSensor newtonmeter accelerometer balancePhysics gatePhysics chronograph daq multisensor bench lever pendulum gear axis heater bath thermalres condenser heatsink heatcapacity beaker flask stirrer thermometer pt100 heatFlow speaker mic ultrasource ultrareceiver stringDriver tuningfork kundt waveguide tee pipe valve tank reservoirPair manometer pitot parallelplates antenna helmholtz electromag hallPlate inductionRing fluxmeter'.split(
    ' ',
  ),
);
RANG = c =>
  /sources|machines|commutateurs/.test(c) && c.startsWith('Élec')
    ? 'Sources, machines et commutateurs'
    : /instruments|amplificateurs|conversion|logique|connexions/.test(c)
      ? 'Mesure, amplification et logique'
      : c.startsWith('Électronique')
        ? 'Composants et capteurs'
        : /^(Diagrammes thermo|Transferts)/.test(c)
          ? 'Thermodynamique'
          : c;
