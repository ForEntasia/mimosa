// Device identities are stable document keys. A catalogue law is explanatory,
// never a solver stamp. Native symbols keep their historical port order.
const families={
  R:'Résistances et protections',C:'Capacités',L:'Bobines et transformateurs',
  E:'Sources et actionneurs',D:'Diodes et optoélectronique',Q:'Transistors et thyristors',
  A:'Amplificateurs et traitement',K:'Commutateurs',M:'Machines et actionneurs',
  S:'Capteurs',I:'Instruments',G:'Logique combinatoire',F:'Logique séquentielle',N:'Conversion numérique'
};
const defaults={
  R:['R (Ω), P (W)','U = RI, P = UI','À température et résistance fixes.'],
  C:['C (F), U (V)','q = CU, i = C du/dt','Capacité constante, sans fuite.'],
  L:['L (H), i (A)','u = L di/dt','Inductance constante, sans saturation.'],
  E:['U (V), I (A)','P = UI','Valeurs instantanées, signes selon la convention.'],
  D:['Vf (V), I (A)','P = u i','La tension directe dépend du courant et de la température.'],
  Q:['U (V), I (A)','P = u i','Étage de puissance seul, commande et commutation à étudier séparément.'],
  A:['Gain G, tension (V)','s = G e','Domaine linéaire, alimentation et saturation à vérifier.'],
  K:['État, courant (A)','Ouvert → i = 0, fermé → u = 0','Contacts idéaux, sans rebond.'],
  M:['Couple Γ (N·m), ω (rad/s)','P mécanique = Γω','Arbre en rotation, pertes à évaluer séparément.'],
  S:['Sensibilité S, grandeur x','Δy ≈ S Δx','Linéarisation locale après étalonnage.'],
  I:['Calibre, résolution, unité','Erreur = indication − référence','Étalonnage et charge de mesure non déduits.'],
  G:['Entrées binaires, sortie Y','Y = f(X)','Logique positive, sans délai ni alimentation.'],
  F:['Horloge, état Q','Q⁺ = f(Q, entrées)','Transition idéale, sans temps de maintien ni métastabilité.'],
  N:['Résolution n (bits), étendue E (V)','Pas idéal = E / 2ⁿ','Quantification idéale sans bruit ni saturation.']
};
export const componentCards=new Map();
function register(f,key,name,alias,layout,code,law,parameters,limit,kind){
  if(componentCards.has(key)) throw Error('Identifiant électrique répété · '+key);
  const [params,equation,limits]=defaults[f];
  if(!families[f]||!alias||!layout||name&&(!code||layout.split('/').length!==2))
    throw Error('Définition électrique incomplète · '+key);
  const [left]=layout.split('/'),pins=layout.replace('/',' ').trim().split(/ +/);
  const section='GFN'.includes(f)?'digital':'DQAS'.includes(f)?'semiconductors':'LCM'.includes(f)?'alternating-current':'direct-current';
  componentCards.set(key,{group:f,family:families[f],alias,parameters:parameters||params,law:law||equation,limit:limit||limits,
    origin:name?'Mimosa v78.4 · dessin fonctionnel original':'Mimosa · bibliothèque v78.3',
    reference:'https://www.allaboutcircuits.com/textbook/'+section+'/',pins,inputs:left.split(' ').length,kind,name,code});
}
function legacy(f,keys,alias,layout,law,parameters,limit){
  for(const key of keys.split(' ')) register(f,key,null,alias,layout,null,law,parameters,limit);
}
legacy('R','resistor','passifs resistor ohm','A B');
legacy('R','variable','passifs rheostat variable resistor','A B','U = R(x) I','Position x, R (Ω)','Résistance réglée et fixe pendant le calcul.');
legacy('R','shunt','passifs current shunt','A B','I = U / R');
legacy('R','pot','passifs potentiometer','A B Curseur','Ucurseur/B = α UAB','R (Ω), α de 0 à 1','Curseur à vide.');
legacy('R','fuse','passifs fuse','A B','u = 0 avant fusion','In (A), I²t (A²s)','Le calcul suppose le fusible intact.');
legacy('S','ntcResistor','NTC thermistor CTN','A B','U = R(T) I','R (Ω), T (K)','Le solveur conserve une résistance fixe.');
legacy('S','photoresistor','LDR light dependent resistor','A B','U = R(E) I','R (Ω), E (lx)','Le solveur conserve une résistance fixe.');
legacy('C','capacitor','passifs capacitor','A B');
legacy('C','polarcap','passifs polarized capacitor','+ −',null,null,'Polarité à respecter, non vérifiée par le solveur.');
legacy('L','inductor','passifs inductor choke','A B');
legacy('L','transformer','transformer winding','P1 P2 S1 S2','|Us/Up| = Ns/Np','Tours Np, Ns','Transformateur idéal en alternatif.');
legacy('L','crystal','quartz crystal resonator','A B','fs = 1/(2π√(Lm Cm))','Lm (H), Cm (F)','Branche mécanique série du modèle équivalent.');
legacy('E','battery','battery voltage','+ −','U = E','Force électromotrice (V)','Résistance interne négligée.');
legacy('E','cellpack','battery pack','+ −','U = Σ Eₖ','Tensions Eₖ (V)','Éléments en série sans résistance interne.');
legacy('E','generator','alternator voltage source','− +','U₂ − U₁ = E','E (V)','Source idéale indépendante du régime mécanique.');
legacy('E','dc cellSupply','DC voltage supply','− +','U₂ − U₁ = E','E (V)');
legacy('E','current','current source','Départ Arrivée','i = I','I (A)');
legacy('E','ac','sine voltage source','− +','u = Û sin(2πft + φ)','Û (V), f (Hz), φ (rad)','Le solveur représente la source par un symbole indépendant.');
legacy('E','functionGenerator','waveform generator GBF','Signal','u = f(t)','Amplitude, période');
legacy('E','functionElectric','function generator GBF','Sortie Retour','u = f(t)','Amplitude, période');
legacy('K','open','open switch','A B','i = 0');
legacy('K','closed','closed switch','A B','u = 0');
legacy('K','switcher','SPDT changeover switch','Commun Contact1 Contact2','Ucommun = Ucontact1, Icontact2 = 0',null,'Position dessinée, contact entre les bornes 1 et 2.');
legacy('K','relay','relay','A B',null,null,'Commande implicite sur ce symbole simplifié.');
legacy('K','switchAnalog','analog switch','A B',null,null,'Commande implicite sur ce symbole simplifié.');
legacy('M','motor','electric motor','A B');
legacy('M','bulb','lamp light bulb','A B','P = UI','U (V), I (A)','Rendement lumineux non spécifié.');
legacy('I','ammeter','ammeter current','A B','u = 0','I (A)','Ampèremètre idéal en série.');
for(const [key,alias] of [['voltmeter','voltmeter voltage'],['meter','oscilloscope scope'],['scopeProbe','oscilloscope probe']])
  legacy('I',key,alias,'A B','i = 0','U (V)','Impédance d’entrée infinie.');
legacy('I','ohmmeter','ohmmeter resistance','A B','R = U/I','R (Ω)');
legacy('I','wattmeter','wattmeter power','A B','P = ⟨ui⟩','P (W)','Symbole abrégé à deux bornes, sans voie de tension distincte.');
legacy('D','diode','rectifier diode','Anode Cathode','i = Is (exp(u/nVT) − 1)','Is (A), n, VT (V)','Jonction idéale hors claquage.');
legacy('D','led','light emitting diode DEL','Anode Cathode');
legacy('D','photo','photodiode','Anode Cathode','Iph ≈ S Popt','S (A/W), Popt (W)');
legacy('D','schottky','Schottky barrier','Anode Cathode');
legacy('D','zener','Zener breakdown','Anode Cathode','u ≈ −Vz en inverse','Vz (V), Iz (A)','Zone de régulation uniquement.');
legacy('Q','npn pnp','bipolar BJT','Base Collecteur Émetteur','|Ic| ≈ β |Ib|','Gain β, Ib (A)','Régime actif direct.');
legacy('Q','mos','MOSFET insulated gate','Grille Drain Source','ΔId ≈ gm ΔVgs','gm (S)','Petit signal à Vds fixé.');
legacy('A','opamp opampTriangle','operational amplifier','− + Sortie','V+ = V−, i+ = i− = 0');
legacy('A','opampEuropeanPlus','operational amplifier plus top','− + Sortie','V+ = V−, i+ = i− = 0');
legacy('A','opampPower','powered operational amplifier','− + Sortie Vcc Vee','V+ = V−, i+ = i− = 0',null,'Alimentations dessinées, saturation non calculée.');
legacy('A','multiplierXY','analog multiplier','X Y Sortie','s = kxy','k (V⁻¹)');
legacy('A','gainBlockElectric gain','linear gain','Entrée Sortie');
legacy('A','integrator','integrator','Entrée Sortie','ds/dt = K e','K (s⁻¹)');
legacy('A','derivator','differentiator','Entrée Sortie','s = K de/dt','K (s)');
legacy('A','filter transfer','filter transfer function','Entrée Sortie','S(p) = H(p) E(p)','H(p)');
legacy('A','sum','adder sum','Entrée Sortie','s = Σ eᵢ','Signes','Entrées regroupées sur un seul signal.');
legacy('E','voltageControlled','controlled voltage','A B','u = k Vc','Gain k','Commande implicite.');
legacy('N','dacBlock','digital to analog DAC','Code Sortie');
legacy('N','adcBlock','analog to digital ADC','Entrée Code');
legacy('F','counterIEC','pulse counter','Impulsions Compte','Q⁺ = Q + 1');
const gates={and:['ET','∧'],or:['OU','∨'],xor:['OU exclusif','⊕'],nand:['NON-ET','∧'],nor:['NON-OU','∨'],xnor:['Parité paire','⊕']};
for(const [key,[label,op]] of Object.entries(gates)){
  for(const count of [2,3,4,5,6,8]){
    const inputs='ABCDEFGH'.slice(0,count).split('');
    const law='Y = '+(['nand','nor','xnor'].includes(key)?'¬':'')+'('+inputs.join(' '+op+' ')+')';
    if(count===2&&key!=='xnor') legacy('G',key,key+' gate','A B Y',law);
    else register('G','ec'+key+count,label+' · '+count+' entrées',key+' gate '+count+' input',inputs.join(' ')+'/Y',key.toUpperCase()+count,law,null,null,'signal');
  }
}
legacy('G','not','inverter NOT gate','A Y','Y = ¬A');

// Each row specifies a function, not a component value or a visual style.
// Pin order is left top-to-bottom, then right top-to-bottom.
function blocks(f,rows,kind='electric'){
  for(const row of rows.trim().split('\n')){
    const fields=row.split('|');
    if(fields.length<5||fields.length>7) throw Error('Nombre de champs incorrect · '+row);
    const [code,name,alias,pins,law,params,limit]=fields;
    register(f,'ec'+code,name,alias,pins,code,law,params,limit,kind);
  }
}
blocks('R',`
PTC|Thermistance CTP|positive temperature thermistor|A/B|dR/dT > 0|R (Ω), T (K)|Dans la plage à coefficient positif.
MOV|Varistance à oxyde métallique|metal oxide varistor|A/B|i ≈ k sgn(u) abs(u)ᵅ|k, exposant α|Loi non linéaire locale, hors transitoires.
PPTC|Fusible réarmable|resettable fuse|A/B|P = I²R(T)|I maintien (A)|Déclenchement thermique non simulé.
KEL|Résistance à quatre fils|Kelvin resistor|I+ V+/I− V−|R = ΔV/I|R (Ω)|Mesure de tension à courant négligeable.
DVR|Diviseur résistif fixe|resistor divider|Entrée/Milieu Retour|Us = Ue R₂/(R₁+R₂)|R₁, R₂ (Ω)|Sortie à vide.
ATT|Atténuateur en T|T attenuator|Entrée Masse/Sortie|GdB = 20 log₁₀(abs(Us/Ue))|Gain|À impédances adaptées.
PAD|Atténuateur en π|pi pad|Entrée Masse/Sortie|a = Ue/Us|Rapport a|À charge spécifiée.
TRM|Terminaison différentielle|differential termination|D+/D−|R = Z₀|Z₀ (Ω)|Ligne à impédance caractéristique réelle.
BAL|Résistance de freinage|braking resistor|A/B|E = ∫ R i² dt|R (Ω), énergie (J)|Échauffement impulsionnel à vérifier.
GDT|Éclateur à gaz|gas discharge tube|A/B|Amorçage si U ≥ Ua|Ua (V)|Seuil illustratif, extinction non modélisée.
`);
blocks('C',`
CVAR|Condensateur variable|variable capacitor|A/B|q = C(θ) u|Cmin, Cmax (F)|Position mécanique fixée.
CTRM|Condensateur ajustable|trimmer capacitor|A/B|f₀ = 1/(2π√(LC))|Plage C (F)|Accord initial d’un circuit LC.
CDB|Condensateur différentiel|differential capacitor|Commun/A B|ΔC = C₁ − C₂|C₁, C₂ (F)
CFT|Condensateur de traversée|feedthrough capacitor|Entrée/Sortie Masse|iM = C du/dt|C (F)|Traversée supposée équipotentielle.
SCAP|Supercondensateur|electric double layer capacitor|+/−|E = CU²/2|C (F), Umax (V)|Capacité équivalente, fuite omise.
CRC|Condensateur avec résistance série|ESR capacitor|A/B|Z = Rs + 1/(pC)|Rs (Ω), C (F)|Inductance série négligée.
CLP|Condensateur avec fuite|leaky capacitor|A/B|i = C du/dt + u/Rp|Rp (Ω), C (F)|Fuite linéaire.
PIEZ|Résonateur piézocéramique|ceramic resonator|A/B|fr ≈ 1/(2π√(Lm Cm))|Lm, Cm|Branche de résonance série.
C3|Condensateur triphasé en triangle|delta capacitor bank|L1 L2/L3|Q absorbée = −3ωCU²|C par branche, U entre phases|Réseau équilibré.
`);
blocks('L',`
LVAR|Bobine à noyau réglable|variable inductor|A/B|u = d(Li)/dt|L (H), position
LCT|Bobine à prise médiane|center tapped inductor|A/M B|UAM ≈ UAB/2|N tours|À vide, spires symétriques.
LSAT|Inductance saturable|saturable reactor|A/B|Ldiff = dλ/di|Flux lié λ (Wb)|Courbe magnétique nécessaire.
LR|Bobine résistive|lossy inductor|A/B|u = Ri + L di/dt|R (Ω), L (H)
CMC|Self de mode commun|common mode choke|A B/A′ B′|Lmc = L + M|L, M (H)|Enroulements symétriques.
COUP|Inductances couplées|coupled inductors|1+ 1−/2+ 2−|M = k√(L₁L₂)|k, L₁, L₂|Convention de points à préciser.
AUTO|Autotransformateur|autotransformer|A/Prise Commun|Us/Ue = Ns/Ne|Tours|Sans isolement galvanique.
TCT|Transformateur à point milieu|center tapped transformer|P1 P2/S1 M S2|Us₁ = −Us₂|Rapport n|Tensions relatives à M, idéal.
T2S|Transformateur à deux secondaires|dual secondary transformer|P1 P2/A+ A− B+ B−|Uk/Up = Nk/Np|Np, Na, Nb|À vide.
CT|Transformateur de courant|current transformer|P1 P2/S1 S2|Is ≈ Ip Np/Ns|Tours, courant|En module, charge secondaire faible.
T3Y|Transformateur étoile étoile|wye wye transformer|A B C N/a b c n|Us/Up = Ns/Np|Rapport par phase|Régime équilibré en module.
T3D|Transformateur triangle étoile|delta wye transformer|A B C/a b c n|Us/Up = √3 Ns/Np|Rapport par phase|Tensions composées en module.
BALUN|Symétriseur|balanced unbalanced transformer|Signal Masse/+ −|Zp/Zs = (Np/Ns)²|Tours|Adaptation idéale.
`);
blocks('E',`
VTH|Générateur de Thévenin|Thevenin voltage source|+/−|U = E − Ri|E (V), R (Ω)|Courant débité.
INO|Générateur de Norton|Norton current source|+/−|I = I₀ − U/R|I₀ (A), R (Ω)|Courant débité.
VAC3|Alternateur triphasé|three phase generator|Neutre/A B C|uₖ = Û sin(ωt − 2πk/3)|Û (V), ω (rad/s)|Système direct équilibré.
IAC|Source de courant sinusoïdal|AC current source|A/B|i = Î sin(ωt)|Î (A), ω (rad/s)
VCVS|Source de tension pilotée en tension|voltage controlled voltage source|E+ E−/S+ S−|Us = A Ue|Gain A
VCCS|Source de courant pilotée en tension|voltage controlled current source|E+ E−/S+ S−|Is = gm Ue|gm (S)
CCVS|Source de tension pilotée en courant|current controlled voltage source|E+ E−/S+ S−|Us = Rm Ie|Rm (Ω)
CCCS|Source de courant pilotée en courant|current controlled current source|E+ E−/S+ S−|Is = β Ie|Gain β
PUL|Générateur d’impulsions|pulse train|+/−|D = ton/T|ton, T (s)|Fronts idéaux.
TRI|Générateur triangulaire|triangle wave|+/−|Pente = ±4Û/T|Û (V), T (s)|Signal centré symétrique.
SAW|Générateur en dents de scie|sawtooth ramp|+/−|Pente = ΔU/T|ΔU (V), T (s)|Retour instantané.
VREF|Référence de tension de précision|precision voltage reference|Vin Masse/Vref|Vref ≈ V₀|V₀ (V), dérive|Hors décrochage.
PV|Cellule photovoltaïque|solar cell|+/−|P = UI|Éclairement, T|Point de fonctionnement à déterminer.
FC|Pile à combustible|fuel cell|+/−|P = UI|U à vide, I|Polarisation non modélisée.
TEG|Générateur thermoélectrique|Seebeck generator|+/−|U₀ ≈ S ΔT|S (V/K)|À vide.
BUCK|Hacheur abaisseur|step down converter|Vin Masse/Vout|Us = D Ue|Rapport cyclique D|Idéal en conduction continue.
BOOST|Hacheur élévateur|step up converter|Vin Masse/Vout|Us = Ue/(1−D)|0 ≤ D < 1|Idéal en conduction continue.
BB|Hacheur inverseur|inverting buck boost|Vin Masse/Vout|Us = −D Ue/(1−D)|0 ≤ D < 1|Idéal en conduction continue.
FLY|Convertisseur à accumulation isolé|flyback converter|E+ E−/S+ S−|Us = n D Ue/(1−D)|n = Ns/Np, D|Idéal en conduction continue.
FWD|Convertisseur direct isolé|forward converter|E+ E−/S+ S−|Us = n D Ue|n = Ns/Np, D|Idéal en conduction continue.
LDO|Régulateur linéaire faible chute|low dropout regulator|Vin Masse/Vout|Ppertes ≈ (Ue−Us)I|Chute minimale (V)|Courant de repos négligé.
INV|Onduleur monophasé|single phase inverter|+ −/A B|uAB = ±Udc|Udc (V)|Commande bipolaire idéale.
INV3|Onduleur triphasé|three phase inverter|+ −/A B C|uAB = (a−b) Udc|États a, b binaires|Interrupteurs idéaux.
`);
blocks('D',`
TVS|Diode transil unidirectionnelle|transient suppressor|A/K|u ≈ −Vc en avalanche|Vc (V), I crête|Écrêtage simplifié.
BTVS|Transil bidirectionnelle|bidirectional TVS|A/B|−Vc ≤ u ≤ Vc|Vc (V)|Écrêtage idéal symétrique.
VARI|Diode à capacité variable|varactor varicap|A/K|C = C₀/(1+Vr/Φ)ᵐ|C₀, Φ, m|Polarisation inverse.
TUN|Diode tunnel|Esaki tunnel diode|A/K|dI/dU < 0|Point de repos|Zone de résistance différentielle négative.
PIN|Diode PIN radiofréquence|RF PIN diode|A/K|uRF ≈ rRF iRF|rRF (Ω)|Modèle petit signal en conduction.
LAS|Diode laser|laser diode|A/K|Popt ≈ η(I−Ith)|η (W/A), Ith (A)|Au-dessus du seuil.
APD|Photodiode à avalanche|avalanche photodiode|A/K|Iph ≈ M S Popt|M, S (A/W)|Multiplication moyenne.
RGB|DEL tricolore à cathode commune|RGB common cathode LED|R V B/K|Iₖ = Ir + Iv + Ib|Courants (A)
BLED|DEL bicolore antiparallèle|bicolor LED|A/B|Couleur selon le signe de i
BR|Pont de Graetz|full bridge rectifier|AC1 AC2/+ −|Us = max(0, abs(Ue) − 2Vf)|Vf (V)|Charge résistive.
BR3|Pont redresseur triphasé|three phase rectifier|A B C/+ −|Us = max(uₖ) − min(uₖ)|Tensions simples|Diodes idéales.
OPTO|Optocoupleur à phototransistor|optocoupler|A K/C E|Ic ≈ CTR If|CTR|Régime non saturé.
OTR|Optotriac|optotriac coupler|A K/T1 T2|Amorçage si If ≥ Ift|Ift (A)|Maintien non représenté.
`);
blocks('Q',`
NJF|JFET canal N|N channel junction FET|G/D S|Id = Idss (1−Vgs/Vp)²|Vp < 0, Idss|Pincement, Vp ≤ Vgs ≤ 0.
PJF|JFET canal P|P channel junction FET|G/D S|Id abs = Idss (1−Vgs/Vp)²|Vp > 0, Idss|Pincement, 0 ≤ Vgs ≤ Vp.
NMOS|MOS canal N à enrichissement|N channel enhancement MOSFET|G/D S|Id ≈ K(Vgs−Vt)²|K, Vt > 0|Saturation au-dessus du seuil.
PMOS|MOS canal P à enrichissement|P channel enhancement MOSFET|G/D S|Is ≈ K(Vsg−Vt)²|K, seuil en module|Saturation au-dessus du seuil.
DMN|MOS canal N à déplétion|N depletion MOSFET|G/D S|Id ≈ K(Vgs−Vt)²|K, Vt < 0|Saturation au-dessus du seuil.
DMP|MOS canal P à déplétion|P depletion MOSFET|G/D S|Is ≈ K(Vsg−Vt)²|K, Vt < 0 en Vsg|Saturation au-dessus du seuil.
N4|NMOS à substrat accessible|four terminal NMOS|G B/D S|ΔId = gm ΔVgs + gmb ΔVbs|gm, gmb (S)|Petit signal à Vds fixé.
P4|PMOS à substrat accessible|four terminal PMOS|G B/D S|ΔIs = gm ΔVsg + gmb ΔVsb|gm, gmb (S)|Petit signal à Vsd fixé.
IGBT|Transistor bipolaire à grille isolée|insulated gate bipolar|G/C E|Pcond ≈ Vce Ic
DARN|Darlington NPN|NPN Darlington pair|B/C E|β ≈ β₁β₂|Gains β|Grands gains, régime actif.
DARP|Darlington PNP|PNP Darlington pair|B/C E|β ≈ β₁β₂|Gains β|Grands gains, régime actif.
PTR|Phototransistor|phototransistor|C/E|Ic ≈ β Iph|β, Iph (A)|Hors saturation.
SCR|Thyristor|silicon controlled rectifier|G/A K|Maintien si Ia > Ih|Ih (A)|Après amorçage.
GTO|Thyristor blocable|gate turn off thyristor|G/A K|Extinction par Ig négatif|Courant de gâchette
TRIAC|Triac|bidirectional thyristor|G/T1 T2|Maintien si abs(i) > Ih|Ih (A)
DIAC|Diac|bidirectional trigger diode|A/B|Amorçage si abs(u) ≥ Vbo|Vbo (V)
UJT|Transistor unijonction|unijunction transistor|E/B1 B2|Vp ≈ η VBB + Vd|η, Vd (V)|Seuil approximatif.
`);
blocks('A',`
INA|Amplificateur d’instrumentation|instrumentation amplifier|+ − Réf/S|Us = G(V+−V−) + Vref
TIA|Amplificateur transimpédance|current to voltage amplifier|I Masse/S|Us = −Rf Ie|Rf (Ω)
OTA|Amplificateur de transconductance|operational transconductance amplifier|+ − Polarisation/I|Is = gm (V+−V−)|gm (S)
FDA|Amplificateur différentiel à sorties symétriques|fully differential amplifier|+ − Vcm/S+ S−|S+−S− = G(V+−V−)
ISO|Amplificateur d’isolement|isolation amplifier|E+ E−/S+ S−|Us = G Ue
VGA|Amplificateur à gain commandé|variable gain amplifier|E Commande/S|s = G(c)e|Loi de gain G
CHG|Amplificateur de charge|charge amplifier|Q Masse/S|Us = −Q/Cf|Cf (F)
LOG|Amplificateur logarithmique|log amplifier|E/S|s = K ln(e/E₀)|K, E₀|e/E₀ > 0.
EXP|Amplificateur exponentiel|antilog amplifier|E/S|s = S₀ exp(e/K)|S₀, K
CMP|Comparateur simple|voltage comparator|+ −/S|S = H si V+ > V−, sinon L|H, L|Commutation sans délai.
WIN|Comparateur à fenêtre|window comparator|E Bas Haut/S|S = 1 si Bas < E < Haut|Seuils|Bornes exclues.
SCH|Comparateur à hystérésis|Schmitt trigger|E/S|S mémorisé entre les seuils|Vbas, Vhaut|Seuils ordonnés.
SH|Échantillonneur bloqueur|sample and hold|E Horloge/S|s = e(tₖ) entre deux fronts|Période|Sans dérive.
PEAK|Détecteur de crête|peak detector|E Reset/S|s = max(e) depuis remise à zéro|Crête (V)|Mémoire idéale.
ABS|Redresseur de précision|absolute value rectifier|E/S|s = abs(e)|Gain unitaire|Sans seuil.
RMS|Convertisseur efficace continu|true RMS to DC|E/S|s = √⟨e²⟩|Fenêtre T
VCO|Oscillateur commandé en tension|voltage controlled oscillator|E/S|f = f₀ + Kv e|Kv (Hz/V)
FVC|Convertisseur fréquence tension|frequency to voltage|E/S|s = Kf|K (V/Hz)
PLL|Boucle à verrouillage de phase|phase locked loop|Réf Retour/S|fs = N fréf|Diviseur N|Boucle verrouillée.
MIX|Mélangeur de fréquence|RF mixer|RF OL/FI|fFI = abs(fRF−fOL)|Fréquences (Hz)|Produit de différence sélectionné.
`);
blocks('K',`
NO|Poussoir normalement ouvert|momentary push button NO|A/B|Au repos i = 0
NC|Poussoir normalement fermé|momentary push button NC|A/B|Au repos u = 0
DPST|Interrupteur bipolaire|double pole single throw|A B/A′ B′|Deux contacts solidaires
DPDT|Inverseur bipolaire|double pole double throw|A B/A1 A2 B1 B2|A et B sélectionnent le même indice
3P|Contacteur tripolaire|three pole contactor|L1 L2 L3/T1 T2 T3|Trois contacts solidaires
REED|Interrupteur à lames souples|reed switch ILS|A/B|Fermeture au-delà de Bseuil|Champ B (T)
TH|Thermostat bimétallique|thermal switch|A/B|Ouverture au-delà de Tmax|Température (°C)
SSR|Relais statique|solid state relay|C+ C−/A B|Contact piloté par Uc
RNO|Relais à fermeture avec bobine|normally open relay|A1 A2/COM NO|Ferme si la bobine est excitée
RNC|Relais à ouverture avec bobine|normally closed relay|A1 A2/COM NC|Ouvre si la bobine est excitée
RCO|Relais inverseur avec bobine|changeover relay|A1 A2/COM NC NO|Au repos COM rejoint NC
CB|Disjoncteur magnétothermique|circuit breaker|A/B|Ouverture selon la courbe temps-courant|In, durée|Déclenchement non simulé.
RCD|Interrupteur différentiel|residual current device|L N/L′ N′|IΔ = abs(iL+iN)|IΔ nominal (A)|Courants orientés dans le même sens.
`);
blocks('M',`
MDC|Moteur à excitation séparée|separately excited DC motor|A+ A−/F+ F−|Γ = kΦIa|Flux Φ, Ia (A)
MS|Moteur série|series wound motor|A/B|Γ ≈ kI²|I (A)|Hors saturation.
BLDC|Moteur sans balais|brushless DC motor|U V/W|Γ ≈ Kt I|Kt (N·m/A)|Commutation idéale.
PMSM|Machine synchrone à aimants|permanent magnet synchronous motor|U V/W|ω = 2πf/p|Paires de pôles p, f (Hz)
ASM|Machine asynchrone triphasée|induction motor|U V/W|g = (ωs−ω)/ωs|Glissement g
ROT|Machine asynchrone à rotor bobiné|wound rotor motor|U V W/K L M|fr = abs(g) fs|Glissement g, fs (Hz)
STEP|Moteur pas à pas bipolaire|bipolar stepper motor|A+ A−/B+ B−|θ = N α|Pas α (rad)|Sans perte de pas.
UST|Moteur pas à pas unipolaire|unipolar stepper motor|A1 Ac A2/B1 Bc B2|θ = N α|Pas α (rad)|Commande des demi-enroulements.
SER|Servomoteur à consigne impulsionnelle|RC servo motor|PWM +/Masse|θ ≈ a ton + b|Durée ton|Loi propre au servomoteur.
TACH|Génératrice tachymétrique|tachogenerator|+/−|U = Ke ω|Ke (V·s/rad)|À vide.
SOL|Électroaimant à plongeur|linear solenoid actuator|A/B|F = ½ i² dL/dx|Position x, L (H)|Circuit magnétique linéaire.
VC|Actionneur à bobine mobile|voice coil actuator|+/−|F = Bℓi|B (T), ℓ (m)|Champ uniforme.
TEC|Module à effet Peltier|thermoelectric cooler|+/−|Q̇P = Π I|Π (V)|Terme Peltier seul.
BZ|Avertisseur piézoélectrique|piezo buzzer|+/−|fson ≈ fexc|Fréquence (Hz)|Excitation périodique externe.
`);
blocks('S',`
RTD|Sonde résistive au platine|platinum RTD Pt100|A/B|R ≈ R₀(1+αΔT)|R₀ (Ω), α (K⁻¹)
TC|Thermocouple|thermocouple junction|+/−|U ≈ S(T−Tréf)|S (V/K)
TMP|Capteur de température intégré|temperature sensor|Vcc Masse/S|Us = U₀ + S T|S (V/K)
STR|Jauge de déformation|strain gauge|A/B|ΔR/R = K ε|Facteur K
LOAD|Cellule de pesée en pont|load cell|E+ E−/S+ S−|ΔU = S Ue F|S (N⁻¹)
PRS|Capteur de pression différentielle|differential pressure sensor|Vcc Masse/S|Us = U₀ + S Δp|S (V/Pa)
ACC|Accéléromètre triaxial|three axis accelerometer|Vcc Masse/X Y Z|Uk = U₀ + S ak|S (V·s²/m)
GYR|Gyromètre|angular rate gyro|Vcc Masse/S|Us = U₀ + S ω|S (V·s/rad)
HALL|Sonde Hall intégrée|Hall effect sensor|Vcc Masse/S|Us = U₀ + S B|S (V/T)
MR|Magnétorésistance|magnetoresistor|A/B|ΔR ≈ S ΔB|S (Ω/T)
FLUX|Bobine exploratrice|search coil flux|A/B|u = −N dΦ/dt|N tours, Φ (Wb)|Polarité selon orientation.
ROG|Bobine de Rogowski|Rogowski current coil|A/B|u = M di/dt|M (H)|Intégration requise.
LVDT|Capteur inductif différentiel|linear variable differential transformer|P1 P2/S1 Commun S2|ΔUs ≈ S x|S (V/m)
ENC|Codeur incrémental en quadrature|quadrature encoder|Vcc Masse/A B Z|fA = N ω/(2π)|N périodes par tour|Vitesse positive.
CAPS|Capteur capacitif de distance|capacitive displacement sensor|A/B|C = εA/d|A (m²), d (m)|Plaques parallèles, bords négligés.
HUM|Hygromètre capacitif|humidity sensor|A/B|ΔC = S ΔHR|S (F/%)
PH|Électrode de pH|pH electrode|Mesure/Référence|E ≈ E₀ − RT ln(10) pH/F|Température T (K)|Réponse nernstienne idéale.
COND|Cellule conductimétrique|conductivity cell|A/B|σ = K G|K (m⁻¹), G (S)
FLOW|Débitmètre à impulsions|pulse flow sensor|Vcc Masse/S|f = K Q|K (impulsions/m³)
MIC|Microphone électret|electret microphone|+/−|Δu = S Δp|S (V/Pa)
IR|Récepteur infrarouge démodulé|infrared receiver|Vcc Masse/S|S = détection de porteuse|Fréquence (Hz)|Sortie logique illustrative.
PIR|Détecteur pyroélectrique|passive infrared motion sensor|Vcc Masse/S|i ≈ p A dT/dt|Coefficient p, aire A|Courant interne avant amplification.
`);
blocks('I',`
W4|Wattmètre à quatre bornes|four terminal wattmeter|I+ I−/U+ U−|P = ⟨ui⟩|P (W)
VAR|Varmètre|reactive power meter|I+ I−/U+ U−|Q = UI sin φ|Q (var)|Régime sinusoïdal, valeurs efficaces.
PF|Phasemètre|phase meter|A Réf/B|φ = 2π Δt/T|φ (rad)|Signaux de même fréquence.
WH|Compteur d’énergie|energy meter|L N/L′ N′|E = ∫ ui dt|E (J)
FREQ|Fréquencemètre|frequency counter|Signal/Masse|f = N/Δt|Δt (s)
PER|Périodemètre|period meter|Signal/Masse|T = Δt/N|N cycles
LCR|Pont RLC|impedance meter|H/L|Z = U/I|Z (Ω), f (Hz)|Grandeurs complexes.
CM|Pince ampèremétrique|clamp meter|+/−|Us = S I|S (V/A)|Conducteur primaire externe.
DVM|Voltmètre différentiel à garde|guarded voltmeter|H L/Garde|U = VH−VL|U (V)
OSC2|Oscilloscope deux voies|dual channel scope|CH1 CH2/Masse|Uk = Vk−VM|V/div, s/div|Masse commune.
SPEC|Analyseur de spectre|spectrum analyzer|RF/Masse|X(f) = ℱ{x(t)}|Bande (Hz)
VNA|Analyseur de réseau vectoriel|vector network analyzer|P1 Masse1/P2 Masse2|S₂₁ = b₂/a₁|Fréquence, Z₀|Port 2 adapté.
LOCK|Détection synchrone|lock in amplifier|E Réf/X Y|X = ⟨e cos(ωt)⟩|Fréquence de référence
OHM4|Micro-ohmmètre Kelvin|four wire ohmmeter|I+ I−/V+ V−|R = ΔV/I|R (Ω)
EL|Charge électronique à courant constant|electronic load|+/−|I = Iconsigne|I (A)|Dans la plage de régulation.
`);
blocks('G',`
BUF|Tampon logique|logic buffer|A/Y|Y = A
TRZ|Tampon trois états|tri state buffer|A EN/Y|Y = A si EN, sinon Z
INVZ|Inverseur trois états|tri state inverter|A EN/Y|Y = ¬A si EN, sinon Z
OC|Inverseur à collecteur ouvert|open collector inverter|A/Y|Y = 0 si A, sinon Z|Résistance de rappel|Niveau haut fourni par le rappel externe.
MAJ|Majorité à trois entrées|majority gate|A B C/Y|Y = AB ∨ BC ∨ AC
HA|Demi-additionneur|half adder|A B/S C|S = A ⊕ B, C = AB
FA|Additionneur complet|full adder|A B Cin/S Cout|S + 2 Cout = A + B + Cin
HS|Demi-soustracteur|half subtractor|A B/D R|D − 2R = A − B
FS|Soustracteur complet|full subtractor|A B Rin/D Rout|D − 2 Rout = A − B − Rin
CMP1|Comparateur logique un bit|bit comparator|A B/Inf Égal Sup|Inf = ¬A B, Égal = ¬(A ⊕ B), Sup = A ¬B
BCD|Décodeur BCD vers sept segments|seven segment decoder|D3 D2 D1 D0/a b c d e f g|Affichage de 8D3+4D2+2D1+D0|Chiffre 0 à 9|Codes 10 à 15 non définis.
GRAY|Convertisseur binaire vers Gray|binary to Gray code|B3 B2 B1 B0/G3 G2 G1 G0|G = B ⊕ (B décalé à droite)
BIN|Convertisseur Gray vers binaire|Gray to binary|G3 G2 G1 G0/B3 B2 B1 B0|Bᵢ = G₃ ⊕ … ⊕ Gᵢ
`,'signal');
blocks('F',`
RS|Verrou RS actif haut|SR latch|S R/Q Q̅|S force Q, R efface Q|S, R|S = R = 1 interdit.
DL|Verrou D transparent|D latch|D EN/Q Q̅|Q⁺ = D si EN, sinon Q
DFF|Bascule D sur front montant|D flip flop rising edge|D CLK/Q Q̅|Q⁺ = D au front montant
DFN|Bascule D sur front descendant|D flip flop falling edge|D CLK/Q Q̅|Q⁺ = D au front descendant
DCLR|Bascule D à remise à zéro|D flip flop reset|D CLK CLR/Q Q̅|CLR force Q = 0, sinon D au front montant
JK|Bascule JK|JK flip flop|J K CLK/Q Q̅|Q⁺ = J ¬Q ∨ ¬K Q
TFF|Bascule T|toggle flip flop|T CLK/Q Q̅|Q⁺ = Q ⊕ T
ONE|Monostable|one shot monostable|Départ Reset/Q|Timp = τ|τ (s)|Sans redéclenchement.
AST|Multivibrateur astable|astable oscillator|EN/Q|f = 1/(tH + tL)|Durées (s)
SIPO|Registre série parallèle|serial in parallel out|D CLK/Q0 Q1 Q2 Q3|Q₀⁺ = D, Qₖ⁺ = Qₖ₋₁
PISO|Registre parallèle série|parallel in serial out|D0 D1 D2 D3 CLK Load/Q|Load charge, CLK décale vers Q
RING|Compteur en anneau à quatre étages|ring counter|CLK Init/Q0 Q1 Q2 Q3|Q₀⁺ = Q₃, Qₖ⁺ = Qₖ₋₁|État initial 0001
JOHN|Compteur Johnson à quatre étages|twisted ring counter|CLK Reset/Q0 Q1 Q2 Q3|Q₀⁺ = ¬Q₃, Qₖ⁺ = Qₖ₋₁|État initial 0000
`,'signal');
const bus=(prefix,n)=>Array.from({length:n},(_,i)=>prefix+i).join(' ');
for(const bits of [1,2,3]){
  const n=2**bits,select=bus('S',bits);
  register('G','ecMux'+n,'Multiplexeur '+n+' vers 1','multiplexer mux '+n,bus('D',n)+' '+select+'/Y','MUX'+n,'Y = D[s]',bits+' bits de sélection, S0 faible',null,'signal');
  register('G','ecDemux'+n,'Démultiplexeur 1 vers '+n,'demultiplexer demux '+n,'D '+select+'/'+bus('Y',n),'DMX'+n,'Y[s] = D, autres sorties à 0',bits+' bits de sélection, S0 faible',null,'signal');
  register('G','ecDec'+n,'Décodeur '+bits+' vers '+n,'binary decoder '+n,select+'/'+bus('Y',n),'DEC'+n,'Y[k] = 1 si k = s, sinon 0','S0 bit faible',null,'signal');
  register('G','ecEnc'+n,'Encodeur prioritaire '+n+' vers '+bits,'priority encoder '+n,bus('D',n)+'/'+bus('Y',bits)+' V','ENC'+n,'Y = max {k | D[k] = 1}','Y0 bit faible','V = 0 si aucune entrée active.','signal');
}
for(const bits of [2,3,4,8]){
  for(const [id,title,alias,step] of [['Up','Compteur','up counter','+ 1'],['Down','Décompteur','down counter','− 1']]){
    register('F','ec'+id+bits,title+' binaire '+bits+' bits',alias+' '+bits,'CLK Reset/'+bus('Q',bits),id.toUpperCase()+bits,'Q⁺ = (Q '+step+') modulo '+2**bits,'Q0 bit faible, remise à zéro',null,'signal');
  }
}
blocks('N',`
SAR|CAN à approximations successives|successive approximation ADC|Vin Vref CLK/Code Fin|Un bit décidé par comparaison|n bits|Échantillon maintenu pendant la conversion.
FLASH|CAN parallèle|flash ADC|Vin Vref/Code|Ncomparateurs = 2ⁿ − 1
DS|CAN sigma delta|delta sigma ADC|Vin Vref CLK/Code|Densité moyenne ∝ entrée|Suréchantillonnage|Décimation et filtrage omis.
R2R|CNA en échelle R-2R|ladder DAC|Code Vref/Vout|Us = Vref N/2ⁿ|N entier sur n bits|Sortie idéale non inverseuse.
PWM|Modulateur de largeur d’impulsion|pulse width modulator|Commande Rampe/Y|D = ton/T|D entre 0 et 1|Sortie haute si commande supérieure à la rampe.
`);
