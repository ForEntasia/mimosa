# Inventaire électrique · v78.4

Les ports suivent leur ordre dans le document natif. La colonne Calcul désigne la prise en charge par le solveur symbolique de réseau. Les relations des fiches de dessin restent indicatives.

## Sources et actionneurs · 33

| Composant | Clé | Recherche | Bornes | Calcul | Origine |
|---|---|---|---|---|---|
| Pile | battery | battery voltage | + · − (electric) | Oui | Repris de v78.3 |
| Batterie de piles | cellpack | battery pack | + · − (electric) | Non | Repris de v78.3 |
| Source continue | dc | DC voltage supply | − · + (electric) | Oui | Repris de v78.3 |
| Générateur sinusoïdal | ac | sine voltage source | − · + (electric) | Oui | Repris de v78.3 |
| Source de courant | current | current source | Départ · Arrivée (electric) | Oui | Repris de v78.3 |
| Alternateur | generator | alternator voltage source | − · + (electric) | Oui | Repris de v78.3 |
| Pile, borne positive à droite | cellSupply | DC voltage supply | − · + (electric) | Oui | Repris de v78.3 |
| Source de tension commandée | voltageControlled | controlled voltage | A · B (electric) | Non | Repris de v78.3 |
| Générateur de fonctions | functionGenerator | waveform generator GBF | Signal (signal) | Non | Repris de v78.3 |
| GBF de paillasse | functionElectric | function generator GBF | Sortie · Retour (electric) | Non | Repris de v78.3 |
| Générateur de Thévenin | ecVTH | Thevenin voltage source | + · − (electric) | Non | v78.4 |
| Générateur de Norton | ecINO | Norton current source | + · − (electric) | Non | v78.4 |
| Alternateur triphasé | ecVAC3 | three phase generator | Neutre · A · B · C (electric) | Non | v78.4 |
| Source de courant sinusoïdal | ecIAC | AC current source | A · B (electric) | Non | v78.4 |
| Source de tension pilotée en tension | ecVCVS | voltage controlled voltage source | E+ · E− · S+ · S− (electric) | Non | v78.4 |
| Source de courant pilotée en tension | ecVCCS | voltage controlled current source | E+ · E− · S+ · S− (electric) | Non | v78.4 |
| Source de tension pilotée en courant | ecCCVS | current controlled voltage source | E+ · E− · S+ · S− (electric) | Non | v78.4 |
| Source de courant pilotée en courant | ecCCCS | current controlled current source | E+ · E− · S+ · S− (electric) | Non | v78.4 |
| Générateur d’impulsions | ecPUL | pulse train | + · − (electric) | Non | v78.4 |
| Générateur triangulaire | ecTRI | triangle wave | + · − (electric) | Non | v78.4 |
| Générateur en dents de scie | ecSAW | sawtooth ramp | + · − (electric) | Non | v78.4 |
| Référence de tension de précision | ecVREF | precision voltage reference | Vin · Masse · Vref (electric) | Non | v78.4 |
| Cellule photovoltaïque | ecPV | solar cell | + · − (electric) | Non | v78.4 |
| Pile à combustible | ecFC | fuel cell | + · − (electric) | Non | v78.4 |
| Générateur thermoélectrique | ecTEG | Seebeck generator | + · − (electric) | Non | v78.4 |
| Hacheur abaisseur | ecBUCK | step down converter | Vin · Masse · Vout (electric) | Non | v78.4 |
| Hacheur élévateur | ecBOOST | step up converter | Vin · Masse · Vout (electric) | Non | v78.4 |
| Hacheur inverseur | ecBB | inverting buck boost | Vin · Masse · Vout (electric) | Non | v78.4 |
| Convertisseur à accumulation isolé | ecFLY | flyback converter | E+ · E− · S+ · S− (electric) | Non | v78.4 |
| Convertisseur direct isolé | ecFWD | forward converter | E+ · E− · S+ · S− (electric) | Non | v78.4 |
| Régulateur linéaire faible chute | ecLDO | low dropout regulator | Vin · Masse · Vout (electric) | Non | v78.4 |
| Onduleur monophasé | ecINV | single phase inverter | + · − · A · B (electric) | Non | v78.4 |
| Onduleur triphasé | ecINV3 | three phase inverter | + · − · A · B · C (electric) | Non | v78.4 |

## Résistances et protections · 15

| Composant | Clé | Recherche | Bornes | Calcul | Origine |
|---|---|---|---|---|---|
| Résistance | resistor | passifs resistor ohm | A · B (electric) | Oui | Repris de v78.3 |
| Résistance variable | variable | passifs rheostat variable resistor | A · B (electric) | Oui | Repris de v78.3 |
| Potentiomètre | pot | passifs potentiometer | A · B · Curseur (electric) | Non | Repris de v78.3 |
| Fusible | fuse | passifs fuse | A · B (electric) | Oui | Repris de v78.3 |
| Shunt de courant | shunt | passifs current shunt | A · B (electric) | Oui | Repris de v78.3 |
| Thermistance CTP | ecPTC | positive temperature thermistor | A · B (electric) | Non | v78.4 |
| Varistance à oxyde métallique | ecMOV | metal oxide varistor | A · B (electric) | Non | v78.4 |
| Fusible réarmable | ecPPTC | resettable fuse | A · B (electric) | Non | v78.4 |
| Résistance à quatre fils | ecKEL | Kelvin resistor | I+ · V+ · I− · V− (electric) | Non | v78.4 |
| Diviseur résistif fixe | ecDVR | resistor divider | Entrée · Milieu · Retour (electric) | Non | v78.4 |
| Atténuateur en T | ecATT | T attenuator | Entrée · Masse · Sortie (electric) | Non | v78.4 |
| Atténuateur en π | ecPAD | pi pad | Entrée · Masse · Sortie (electric) | Non | v78.4 |
| Terminaison différentielle | ecTRM | differential termination | D+ · D− (electric) | Non | v78.4 |
| Résistance de freinage | ecBAL | braking resistor | A · B (electric) | Non | v78.4 |
| Éclateur à gaz | ecGDT | gas discharge tube | A · B (electric) | Non | v78.4 |

## Capacités · 11

| Composant | Clé | Recherche | Bornes | Calcul | Origine |
|---|---|---|---|---|---|
| Condensateur | capacitor | passifs capacitor | A · B (electric) | Oui | Repris de v78.3 |
| Condensateur polarisé | polarcap | passifs polarized capacitor | + · − (electric) | Oui | Repris de v78.3 |
| Condensateur variable | ecCVAR | variable capacitor | A · B (electric) | Non | v78.4 |
| Condensateur ajustable | ecCTRM | trimmer capacitor | A · B (electric) | Non | v78.4 |
| Condensateur différentiel | ecCDB | differential capacitor | Commun · A · B (electric) | Non | v78.4 |
| Condensateur de traversée | ecCFT | feedthrough capacitor | Entrée · Sortie · Masse (electric) | Non | v78.4 |
| Supercondensateur | ecSCAP | electric double layer capacitor | + · − (electric) | Non | v78.4 |
| Condensateur avec résistance série | ecCRC | ESR capacitor | A · B (electric) | Non | v78.4 |
| Condensateur avec fuite | ecCLP | leaky capacitor | A · B (electric) | Non | v78.4 |
| Résonateur piézocéramique | ecPIEZ | ceramic resonator | A · B (electric) | Non | v78.4 |
| Condensateur triphasé en triangle | ecC3 | delta capacitor bank | L1 · L2 · L3 (electric) | Non | v78.4 |

## Bobines et transformateurs · 16

| Composant | Clé | Recherche | Bornes | Calcul | Origine |
|---|---|---|---|---|---|
| Bobine | inductor | passifs inductor choke | A · B (electric) | Oui | Repris de v78.3 |
| Quartz | crystal | quartz crystal resonator | A · B (electric) | Non | Repris de v78.3 |
| Transformateur | transformer | transformer winding | P1 · P2 · S1 · S2 (electric) | Non | Repris de v78.3 |
| Bobine à noyau réglable | ecLVAR | variable inductor | A · B (electric) | Non | v78.4 |
| Bobine à prise médiane | ecLCT | center tapped inductor | A · M · B (electric) | Non | v78.4 |
| Inductance saturable | ecLSAT | saturable reactor | A · B (electric) | Non | v78.4 |
| Bobine résistive | ecLR | lossy inductor | A · B (electric) | Non | v78.4 |
| Self de mode commun | ecCMC | common mode choke | A · B · A′ · B′ (electric) | Non | v78.4 |
| Inductances couplées | ecCOUP | coupled inductors | 1+ · 1− · 2+ · 2− (electric) | Non | v78.4 |
| Autotransformateur | ecAUTO | autotransformer | A · Prise · Commun (electric) | Non | v78.4 |
| Transformateur à point milieu | ecTCT | center tapped transformer | P1 · P2 · S1 · M · S2 (electric) | Non | v78.4 |
| Transformateur à deux secondaires | ecT2S | dual secondary transformer | P1 · P2 · A+ · A− · B+ · B− (electric) | Non | v78.4 |
| Transformateur de courant | ecCT | current transformer | P1 · P2 · S1 · S2 (electric) | Non | v78.4 |
| Transformateur étoile étoile | ecT3Y | wye wye transformer | A · B · C · N · a · b · c · n (electric) | Non | v78.4 |
| Transformateur triangle étoile | ecT3D | delta wye transformer | A · B · C · a · b · c · n (electric) | Non | v78.4 |
| Symétriseur | ecBALUN | balanced unbalanced transformer | Signal · Masse · + · − (electric) | Non | v78.4 |

## Instruments · 21

| Composant | Clé | Recherche | Bornes | Calcul | Origine |
|---|---|---|---|---|---|
| Ampèremètre | ammeter | ammeter current | A · B (electric) | Oui | Repris de v78.3 |
| Voltmètre | voltmeter | voltmeter voltage | A · B (electric) | Oui | Repris de v78.3 |
| Ohmmètre | ohmmeter | ohmmeter resistance | A · B (electric) | Non | Repris de v78.3 |
| Oscilloscope | meter | oscilloscope scope | A · B (electric) | Oui | Repris de v78.3 |
| Sonde d’oscilloscope à deux bornes | scopeProbe | oscilloscope probe | A · B (electric) | Oui | Repris de v78.3 |
| Wattmètre | wattmeter | wattmeter power | A · B (electric) | Non | Repris de v78.3 |
| Wattmètre à quatre bornes | ecW4 | four terminal wattmeter | I+ · I− · U+ · U− (electric) | Non | v78.4 |
| Varmètre | ecVAR | reactive power meter | I+ · I− · U+ · U− (electric) | Non | v78.4 |
| Phasemètre | ecPF | phase meter | A · Réf · B (electric) | Non | v78.4 |
| Compteur d’énergie | ecWH | energy meter | L · N · L′ · N′ (electric) | Non | v78.4 |
| Fréquencemètre | ecFREQ | frequency counter | Signal · Masse (electric) | Non | v78.4 |
| Périodemètre | ecPER | period meter | Signal · Masse (electric) | Non | v78.4 |
| Pont RLC | ecLCR | impedance meter | H · L (electric) | Non | v78.4 |
| Pince ampèremétrique | ecCM | clamp meter | + · − (electric) | Non | v78.4 |
| Voltmètre différentiel à garde | ecDVM | guarded voltmeter | H · L · Garde (electric) | Non | v78.4 |
| Oscilloscope deux voies | ecOSC2 | dual channel scope | CH1 · CH2 · Masse (electric) | Non | v78.4 |
| Analyseur de spectre | ecSPEC | spectrum analyzer | RF · Masse (electric) | Non | v78.4 |
| Analyseur de réseau vectoriel | ecVNA | vector network analyzer | P1 · Masse1 · P2 · Masse2 (electric) | Non | v78.4 |
| Détection synchrone | ecLOCK | lock in amplifier | E · Réf · X · Y (electric) | Non | v78.4 |
| Micro-ohmmètre Kelvin | ecOHM4 | four wire ohmmeter | I+ · I− · V+ · V− (electric) | Non | v78.4 |
| Charge électronique à courant constant | ecEL | electronic load | + · − (electric) | Non | v78.4 |

## Machines et actionneurs · 16

| Composant | Clé | Recherche | Bornes | Calcul | Origine |
|---|---|---|---|---|---|
| Moteur | motor | electric motor | A · B (electric) | Non | Repris de v78.3 |
| Lampe | bulb | lamp light bulb | A · B (electric) | Non | Repris de v78.3 |
| Moteur à excitation séparée | ecMDC | separately excited DC motor | A+ · A− · F+ · F− (electric) | Non | v78.4 |
| Moteur série | ecMS | series wound motor | A · B (electric) | Non | v78.4 |
| Moteur sans balais | ecBLDC | brushless DC motor | U · V · W (electric) | Non | v78.4 |
| Machine synchrone à aimants | ecPMSM | permanent magnet synchronous motor | U · V · W (electric) | Non | v78.4 |
| Machine asynchrone triphasée | ecASM | induction motor | U · V · W (electric) | Non | v78.4 |
| Machine asynchrone à rotor bobiné | ecROT | wound rotor motor | U · V · W · K · L · M (electric) | Non | v78.4 |
| Moteur pas à pas bipolaire | ecSTEP | bipolar stepper motor | A+ · A− · B+ · B− (electric) | Non | v78.4 |
| Moteur pas à pas unipolaire | ecUST | unipolar stepper motor | A1 · Ac · A2 · B1 · Bc · B2 (electric) | Non | v78.4 |
| Servomoteur à consigne impulsionnelle | ecSER | RC servo motor | PWM · + · Masse (electric) | Non | v78.4 |
| Génératrice tachymétrique | ecTACH | tachogenerator | + · − (electric) | Non | v78.4 |
| Électroaimant à plongeur | ecSOL | linear solenoid actuator | A · B (electric) | Non | v78.4 |
| Actionneur à bobine mobile | ecVC | voice coil actuator | + · − (electric) | Non | v78.4 |
| Module à effet Peltier | ecTEC | thermoelectric cooler | + · − (electric) | Non | v78.4 |
| Avertisseur piézoélectrique | ecBZ | piezo buzzer | + · − (electric) | Non | v78.4 |

## Commutateurs · 18

| Composant | Clé | Recherche | Bornes | Calcul | Origine |
|---|---|---|---|---|---|
| Interrupteur ouvert | open | open switch | A · B (electric) | Oui | Repris de v78.3 |
| Interrupteur fermé | closed | closed switch | A · B (electric) | Oui | Repris de v78.3 |
| Inverseur électrique | switcher | SPDT changeover switch | Commun · Contact1 · Contact2 (electric) | Oui | Repris de v78.3 |
| Relais | relay | relay | A · B (electric) | Non | Repris de v78.3 |
| Interrupteur analogique | switchAnalog | analog switch | A · B (electric) | Non | Repris de v78.3 |
| Poussoir normalement ouvert | ecNO | momentary push button NO | A · B (electric) | Non | v78.4 |
| Poussoir normalement fermé | ecNC | momentary push button NC | A · B (electric) | Non | v78.4 |
| Interrupteur bipolaire | ecDPST | double pole single throw | A · B · A′ · B′ (electric) | Non | v78.4 |
| Inverseur bipolaire | ecDPDT | double pole double throw | A · B · A1 · A2 · B1 · B2 (electric) | Non | v78.4 |
| Contacteur tripolaire | ec3P | three pole contactor | L1 · L2 · L3 · T1 · T2 · T3 (electric) | Non | v78.4 |
| Interrupteur à lames souples | ecREED | reed switch ILS | A · B (electric) | Non | v78.4 |
| Thermostat bimétallique | ecTH | thermal switch | A · B (electric) | Non | v78.4 |
| Relais statique | ecSSR | solid state relay | C+ · C− · A · B (electric) | Non | v78.4 |
| Relais à fermeture avec bobine | ecRNO | normally open relay | A1 · A2 · COM · NO (electric) | Non | v78.4 |
| Relais à ouverture avec bobine | ecRNC | normally closed relay | A1 · A2 · COM · NC (electric) | Non | v78.4 |
| Relais inverseur avec bobine | ecRCO | changeover relay | A1 · A2 · COM · NC · NO (electric) | Non | v78.4 |
| Disjoncteur magnétothermique | ecCB | circuit breaker | A · B (electric) | Non | v78.4 |
| Interrupteur différentiel | ecRCD | residual current device | L · N · L′ · N′ (electric) | Non | v78.4 |

## Diodes et optoélectronique · 18

| Composant | Clé | Recherche | Bornes | Calcul | Origine |
|---|---|---|---|---|---|
| Diode | diode | rectifier diode | Anode · Cathode (electric) | Non | Repris de v78.3 |
| LED | led | light emitting diode DEL | Anode · Cathode (electric) | Non | Repris de v78.3 |
| Diode Zener | zener | Zener breakdown | Anode · Cathode (electric) | Non | Repris de v78.3 |
| Photodiode | photo | photodiode | Anode · Cathode (electric) | Non | Repris de v78.3 |
| Diode Schottky | schottky | Schottky barrier | Anode · Cathode (electric) | Non | Repris de v78.3 |
| Diode transil unidirectionnelle | ecTVS | transient suppressor | A · K (electric) | Non | v78.4 |
| Transil bidirectionnelle | ecBTVS | bidirectional TVS | A · B (electric) | Non | v78.4 |
| Diode à capacité variable | ecVARI | varactor varicap | A · K (electric) | Non | v78.4 |
| Diode tunnel | ecTUN | Esaki tunnel diode | A · K (electric) | Non | v78.4 |
| Diode PIN radiofréquence | ecPIN | RF PIN diode | A · K (electric) | Non | v78.4 |
| Diode laser | ecLAS | laser diode | A · K (electric) | Non | v78.4 |
| Photodiode à avalanche | ecAPD | avalanche photodiode | A · K (electric) | Non | v78.4 |
| DEL tricolore à cathode commune | ecRGB | RGB common cathode LED | R · V · B · K (electric) | Non | v78.4 |
| DEL bicolore antiparallèle | ecBLED | bicolor LED | A · B (electric) | Non | v78.4 |
| Pont de Graetz | ecBR | full bridge rectifier | AC1 · AC2 · + · − (electric) | Non | v78.4 |
| Pont redresseur triphasé | ecBR3 | three phase rectifier | A · B · C · + · − (electric) | Non | v78.4 |
| Optocoupleur à phototransistor | ecOPTO | optocoupler | A · K · C · E (electric) | Non | v78.4 |
| Optotriac | ecOTR | optotriac coupler | A · K · T1 · T2 (electric) | Non | v78.4 |

## Amplificateurs et traitement · 32

| Composant | Clé | Recherche | Bornes | Calcul | Origine |
|---|---|---|---|---|---|
| ALI européen (DIN / EN) | opamp | operational amplifier | − · + · Sortie (electric) | Oui | Repris de v78.3 |
| ALI européen avec alimentation | opampPower | powered operational amplifier | − · + · Sortie · Vcc · Vee (electric) | Oui | Repris de v78.3 |
| ALI européen, entrée + en haut | opampEuropeanPlus | operational amplifier plus top | − · + · Sortie (electric) | Oui | Repris de v78.3 |
| ALI triangulaire | opampTriangle | operational amplifier | − · + · Sortie (electric) | Oui | Repris de v78.3 |
| Multiplieur analogique ×Y | multiplierXY | analog multiplier | X · Y · Sortie (electric) | Non | Repris de v78.3 |
| Bloc de gain électrique | gainBlockElectric | linear gain | Entrée · Sortie (electric) | Non | Repris de v78.3 |
| Intégrateur | integrator | integrator | Entrée · Sortie (signal) | Non | Repris de v78.3 |
| Dérivateur | derivator | differentiator | Entrée · Sortie (signal) | Non | Repris de v78.3 |
| Amplification | gain | linear gain | Entrée · Sortie (signal) | Non | Repris de v78.3 |
| Filtre | filter | filter transfer function | Entrée · Sortie (signal) | Non | Repris de v78.3 |
| Bloc de transfert | transfer | filter transfer function | Entrée · Sortie (signal) | Non | Repris de v78.3 |
| Somme | sum | adder sum | Entrée · Sortie (signal) | Non | Repris de v78.3 |
| Amplificateur d’instrumentation | ecINA | instrumentation amplifier | + · − · Réf · S (electric) | Non | v78.4 |
| Amplificateur transimpédance | ecTIA | current to voltage amplifier | I · Masse · S (electric) | Non | v78.4 |
| Amplificateur de transconductance | ecOTA | operational transconductance amplifier | + · − · Polarisation · I (electric) | Non | v78.4 |
| Amplificateur différentiel à sorties symétriques | ecFDA | fully differential amplifier | + · − · Vcm · S+ · S− (electric) | Non | v78.4 |
| Amplificateur d’isolement | ecISO | isolation amplifier | E+ · E− · S+ · S− (electric) | Non | v78.4 |
| Amplificateur à gain commandé | ecVGA | variable gain amplifier | E · Commande · S (electric) | Non | v78.4 |
| Amplificateur de charge | ecCHG | charge amplifier | Q · Masse · S (electric) | Non | v78.4 |
| Amplificateur logarithmique | ecLOG | log amplifier | E · S (electric) | Non | v78.4 |
| Amplificateur exponentiel | ecEXP | antilog amplifier | E · S (electric) | Non | v78.4 |
| Comparateur simple | ecCMP | voltage comparator | + · − · S (electric) | Non | v78.4 |
| Comparateur à fenêtre | ecWIN | window comparator | E · Bas · Haut · S (electric) | Non | v78.4 |
| Comparateur à hystérésis | ecSCH | Schmitt trigger | E · S (electric) | Non | v78.4 |
| Échantillonneur bloqueur | ecSH | sample and hold | E · Horloge · S (electric) | Non | v78.4 |
| Détecteur de crête | ecPEAK | peak detector | E · Reset · S (electric) | Non | v78.4 |
| Redresseur de précision | ecABS | absolute value rectifier | E · S (electric) | Non | v78.4 |
| Convertisseur efficace continu | ecRMS | true RMS to DC | E · S (electric) | Non | v78.4 |
| Oscillateur commandé en tension | ecVCO | voltage controlled oscillator | E · S (electric) | Non | v78.4 |
| Convertisseur fréquence tension | ecFVC | frequency to voltage | E · S (electric) | Non | v78.4 |
| Boucle à verrouillage de phase | ecPLL | phase locked loop | Réf · Retour · S (electric) | Non | v78.4 |
| Mélangeur de fréquence | ecMIX | RF mixer | RF · OL · FI (electric) | Non | v78.4 |

## Conversion numérique · 7

| Composant | Clé | Recherche | Bornes | Calcul | Origine |
|---|---|---|---|---|---|
| Convertisseur numérique-analogique | dacBlock | digital to analog DAC | Code · Sortie (electric) | Non | Repris de v78.3 |
| Convertisseur analogique-numérique | adcBlock | analog to digital ADC | Entrée · Code (electric) | Non | Repris de v78.3 |
| CAN à approximations successives | ecSAR | successive approximation ADC | Vin · Vref · CLK · Code · Fin (electric) | Non | v78.4 |
| CAN parallèle | ecFLASH | flash ADC | Vin · Vref · Code (electric) | Non | v78.4 |
| CAN sigma delta | ecDS | delta sigma ADC | Vin · Vref · CLK · Code (electric) | Non | v78.4 |
| CNA en échelle R-2R | ecR2R | ladder DAC | Code · Vref · Vout (electric) | Non | v78.4 |
| Modulateur de largeur d’impulsion | ecPWM | pulse width modulator | Commande · Rampe · Y (electric) | Non | v78.4 |

## Logique séquentielle · 22

| Composant | Clé | Recherche | Bornes | Calcul | Origine |
|---|---|---|---|---|---|
| Compteur d’impulsions | counterIEC | pulse counter | Impulsions · Compte (electric) | Non | Repris de v78.3 |
| Verrou RS actif haut | ecRS | SR latch | S · R · Q · Q̅ (signal) | Non | v78.4 |
| Verrou D transparent | ecDL | D latch | D · EN · Q · Q̅ (signal) | Non | v78.4 |
| Bascule D sur front montant | ecDFF | D flip flop rising edge | D · CLK · Q · Q̅ (signal) | Non | v78.4 |
| Bascule D sur front descendant | ecDFN | D flip flop falling edge | D · CLK · Q · Q̅ (signal) | Non | v78.4 |
| Bascule D à remise à zéro | ecDCLR | D flip flop reset | D · CLK · CLR · Q · Q̅ (signal) | Non | v78.4 |
| Bascule JK | ecJK | JK flip flop | J · K · CLK · Q · Q̅ (signal) | Non | v78.4 |
| Bascule T | ecTFF | toggle flip flop | T · CLK · Q · Q̅ (signal) | Non | v78.4 |
| Monostable | ecONE | one shot monostable | Départ · Reset · Q (signal) | Non | v78.4 |
| Multivibrateur astable | ecAST | astable oscillator | EN · Q (signal) | Non | v78.4 |
| Registre série parallèle | ecSIPO | serial in parallel out | D · CLK · Q0 · Q1 · Q2 · Q3 (signal) | Non | v78.4 |
| Registre parallèle série | ecPISO | parallel in serial out | D0 · D1 · D2 · D3 · CLK · Load · Q (signal) | Non | v78.4 |
| Compteur en anneau à quatre étages | ecRING | ring counter | CLK · Init · Q0 · Q1 · Q2 · Q3 (signal) | Non | v78.4 |
| Compteur Johnson à quatre étages | ecJOHN | twisted ring counter | CLK · Reset · Q0 · Q1 · Q2 · Q3 (signal) | Non | v78.4 |
| Compteur binaire 2 bits | ecUp2 | up counter 2 | CLK · Reset · Q0 · Q1 (signal) | Non | v78.4 |
| Décompteur binaire 2 bits | ecDown2 | down counter 2 | CLK · Reset · Q0 · Q1 (signal) | Non | v78.4 |
| Compteur binaire 3 bits | ecUp3 | up counter 3 | CLK · Reset · Q0 · Q1 · Q2 (signal) | Non | v78.4 |
| Décompteur binaire 3 bits | ecDown3 | down counter 3 | CLK · Reset · Q0 · Q1 · Q2 (signal) | Non | v78.4 |
| Compteur binaire 4 bits | ecUp4 | up counter 4 | CLK · Reset · Q0 · Q1 · Q2 · Q3 (signal) | Non | v78.4 |
| Décompteur binaire 4 bits | ecDown4 | down counter 4 | CLK · Reset · Q0 · Q1 · Q2 · Q3 (signal) | Non | v78.4 |
| Compteur binaire 8 bits | ecUp8 | up counter 8 | CLK · Reset · Q0 · Q1 · Q2 · Q3 · Q4 · Q5 · Q6 · Q7 (signal) | Non | v78.4 |
| Décompteur binaire 8 bits | ecDown8 | down counter 8 | CLK · Reset · Q0 · Q1 · Q2 · Q3 · Q4 · Q5 · Q6 · Q7 (signal) | Non | v78.4 |

## Capteurs · 24

| Composant | Clé | Recherche | Bornes | Calcul | Origine |
|---|---|---|---|---|---|
| Thermistance CTN à deux bornes | ntcResistor | NTC thermistor CTN | A · B (electric) | Oui | Repris de v78.3 |
| Photorésistance | photoresistor | LDR light dependent resistor | A · B (electric) | Oui | Repris de v78.3 |
| Sonde résistive au platine | ecRTD | platinum RTD Pt100 | A · B (electric) | Non | v78.4 |
| Thermocouple | ecTC | thermocouple junction | + · − (electric) | Non | v78.4 |
| Capteur de température intégré | ecTMP | temperature sensor | Vcc · Masse · S (electric) | Non | v78.4 |
| Jauge de déformation | ecSTR | strain gauge | A · B (electric) | Non | v78.4 |
| Cellule de pesée en pont | ecLOAD | load cell | E+ · E− · S+ · S− (electric) | Non | v78.4 |
| Capteur de pression différentielle | ecPRS | differential pressure sensor | Vcc · Masse · S (electric) | Non | v78.4 |
| Accéléromètre triaxial | ecACC | three axis accelerometer | Vcc · Masse · X · Y · Z (electric) | Non | v78.4 |
| Gyromètre | ecGYR | angular rate gyro | Vcc · Masse · S (electric) | Non | v78.4 |
| Sonde Hall intégrée | ecHALL | Hall effect sensor | Vcc · Masse · S (electric) | Non | v78.4 |
| Magnétorésistance | ecMR | magnetoresistor | A · B (electric) | Non | v78.4 |
| Bobine exploratrice | ecFLUX | search coil flux | A · B (electric) | Non | v78.4 |
| Bobine de Rogowski | ecROG | Rogowski current coil | A · B (electric) | Non | v78.4 |
| Capteur inductif différentiel | ecLVDT | linear variable differential transformer | P1 · P2 · S1 · Commun · S2 (electric) | Non | v78.4 |
| Codeur incrémental en quadrature | ecENC | quadrature encoder | Vcc · Masse · A · B · Z (electric) | Non | v78.4 |
| Capteur capacitif de distance | ecCAPS | capacitive displacement sensor | A · B (electric) | Non | v78.4 |
| Hygromètre capacitif | ecHUM | humidity sensor | A · B (electric) | Non | v78.4 |
| Électrode de pH | ecPH | pH electrode | Mesure · Référence (electric) | Non | v78.4 |
| Cellule conductimétrique | ecCOND | conductivity cell | A · B (electric) | Non | v78.4 |
| Débitmètre à impulsions | ecFLOW | pulse flow sensor | Vcc · Masse · S (electric) | Non | v78.4 |
| Microphone électret | ecMIC | electret microphone | + · − (electric) | Non | v78.4 |
| Récepteur infrarouge démodulé | ecIR | infrared receiver | Vcc · Masse · S (electric) | Non | v78.4 |
| Détecteur pyroélectrique | ecPIR | passive infrared motion sensor | Vcc · Masse · S (electric) | Non | v78.4 |

## Logique combinatoire · 62

| Composant | Clé | Recherche | Bornes | Calcul | Origine |
|---|---|---|---|---|---|
| Porte ET | and | and gate | A · B · Y (signal) | Non | Repris de v78.3 |
| Porte OU | or | or gate | A · B · Y (signal) | Non | Repris de v78.3 |
| Porte OU exclusif | xor | xor gate | A · B · Y (signal) | Non | Repris de v78.3 |
| Porte NON-ET | nand | nand gate | A · B · Y (signal) | Non | Repris de v78.3 |
| Porte NON-OU | nor | nor gate | A · B · Y (signal) | Non | Repris de v78.3 |
| Porte NON | not | inverter NOT gate | A · Y (signal) | Non | Repris de v78.3 |
| ET · 3 entrées | ecand3 | and gate 3 input | A · B · C · Y (signal) | Non | v78.4 |
| ET · 4 entrées | ecand4 | and gate 4 input | A · B · C · D · Y (signal) | Non | v78.4 |
| ET · 5 entrées | ecand5 | and gate 5 input | A · B · C · D · E · Y (signal) | Non | v78.4 |
| ET · 6 entrées | ecand6 | and gate 6 input | A · B · C · D · E · F · Y (signal) | Non | v78.4 |
| ET · 8 entrées | ecand8 | and gate 8 input | A · B · C · D · E · F · G · H · Y (signal) | Non | v78.4 |
| OU · 3 entrées | ecor3 | or gate 3 input | A · B · C · Y (signal) | Non | v78.4 |
| OU · 4 entrées | ecor4 | or gate 4 input | A · B · C · D · Y (signal) | Non | v78.4 |
| OU · 5 entrées | ecor5 | or gate 5 input | A · B · C · D · E · Y (signal) | Non | v78.4 |
| OU · 6 entrées | ecor6 | or gate 6 input | A · B · C · D · E · F · Y (signal) | Non | v78.4 |
| OU · 8 entrées | ecor8 | or gate 8 input | A · B · C · D · E · F · G · H · Y (signal) | Non | v78.4 |
| OU exclusif · 3 entrées | ecxor3 | xor gate 3 input | A · B · C · Y (signal) | Non | v78.4 |
| OU exclusif · 4 entrées | ecxor4 | xor gate 4 input | A · B · C · D · Y (signal) | Non | v78.4 |
| OU exclusif · 5 entrées | ecxor5 | xor gate 5 input | A · B · C · D · E · Y (signal) | Non | v78.4 |
| OU exclusif · 6 entrées | ecxor6 | xor gate 6 input | A · B · C · D · E · F · Y (signal) | Non | v78.4 |
| OU exclusif · 8 entrées | ecxor8 | xor gate 8 input | A · B · C · D · E · F · G · H · Y (signal) | Non | v78.4 |
| NON-ET · 3 entrées | ecnand3 | nand gate 3 input | A · B · C · Y (signal) | Non | v78.4 |
| NON-ET · 4 entrées | ecnand4 | nand gate 4 input | A · B · C · D · Y (signal) | Non | v78.4 |
| NON-ET · 5 entrées | ecnand5 | nand gate 5 input | A · B · C · D · E · Y (signal) | Non | v78.4 |
| NON-ET · 6 entrées | ecnand6 | nand gate 6 input | A · B · C · D · E · F · Y (signal) | Non | v78.4 |
| NON-ET · 8 entrées | ecnand8 | nand gate 8 input | A · B · C · D · E · F · G · H · Y (signal) | Non | v78.4 |
| NON-OU · 3 entrées | ecnor3 | nor gate 3 input | A · B · C · Y (signal) | Non | v78.4 |
| NON-OU · 4 entrées | ecnor4 | nor gate 4 input | A · B · C · D · Y (signal) | Non | v78.4 |
| NON-OU · 5 entrées | ecnor5 | nor gate 5 input | A · B · C · D · E · Y (signal) | Non | v78.4 |
| NON-OU · 6 entrées | ecnor6 | nor gate 6 input | A · B · C · D · E · F · Y (signal) | Non | v78.4 |
| NON-OU · 8 entrées | ecnor8 | nor gate 8 input | A · B · C · D · E · F · G · H · Y (signal) | Non | v78.4 |
| Parité paire · 2 entrées | ecxnor2 | xnor gate 2 input | A · B · Y (signal) | Non | v78.4 |
| Parité paire · 3 entrées | ecxnor3 | xnor gate 3 input | A · B · C · Y (signal) | Non | v78.4 |
| Parité paire · 4 entrées | ecxnor4 | xnor gate 4 input | A · B · C · D · Y (signal) | Non | v78.4 |
| Parité paire · 5 entrées | ecxnor5 | xnor gate 5 input | A · B · C · D · E · Y (signal) | Non | v78.4 |
| Parité paire · 6 entrées | ecxnor6 | xnor gate 6 input | A · B · C · D · E · F · Y (signal) | Non | v78.4 |
| Parité paire · 8 entrées | ecxnor8 | xnor gate 8 input | A · B · C · D · E · F · G · H · Y (signal) | Non | v78.4 |
| Tampon logique | ecBUF | logic buffer | A · Y (signal) | Non | v78.4 |
| Tampon trois états | ecTRZ | tri state buffer | A · EN · Y (signal) | Non | v78.4 |
| Inverseur trois états | ecINVZ | tri state inverter | A · EN · Y (signal) | Non | v78.4 |
| Inverseur à collecteur ouvert | ecOC | open collector inverter | A · Y (signal) | Non | v78.4 |
| Majorité à trois entrées | ecMAJ | majority gate | A · B · C · Y (signal) | Non | v78.4 |
| Demi-additionneur | ecHA | half adder | A · B · S · C (signal) | Non | v78.4 |
| Additionneur complet | ecFA | full adder | A · B · Cin · S · Cout (signal) | Non | v78.4 |
| Demi-soustracteur | ecHS | half subtractor | A · B · D · R (signal) | Non | v78.4 |
| Soustracteur complet | ecFS | full subtractor | A · B · Rin · D · Rout (signal) | Non | v78.4 |
| Comparateur logique un bit | ecCMP1 | bit comparator | A · B · Inf · Égal · Sup (signal) | Non | v78.4 |
| Décodeur BCD vers sept segments | ecBCD | seven segment decoder | D3 · D2 · D1 · D0 · a · b · c · d · e · f · g (signal) | Non | v78.4 |
| Convertisseur binaire vers Gray | ecGRAY | binary to Gray code | B3 · B2 · B1 · B0 · G3 · G2 · G1 · G0 (signal) | Non | v78.4 |
| Convertisseur Gray vers binaire | ecBIN | Gray to binary | G3 · G2 · G1 · G0 · B3 · B2 · B1 · B0 (signal) | Non | v78.4 |
| Multiplexeur 2 vers 1 | ecMux2 | multiplexer mux 2 | D0 · D1 · S0 · Y (signal) | Non | v78.4 |
| Démultiplexeur 1 vers 2 | ecDemux2 | demultiplexer demux 2 | D · S0 · Y0 · Y1 (signal) | Non | v78.4 |
| Décodeur 1 vers 2 | ecDec2 | binary decoder 2 | S0 · Y0 · Y1 (signal) | Non | v78.4 |
| Encodeur prioritaire 2 vers 1 | ecEnc2 | priority encoder 2 | D0 · D1 · Y0 · V (signal) | Non | v78.4 |
| Multiplexeur 4 vers 1 | ecMux4 | multiplexer mux 4 | D0 · D1 · D2 · D3 · S0 · S1 · Y (signal) | Non | v78.4 |
| Démultiplexeur 1 vers 4 | ecDemux4 | demultiplexer demux 4 | D · S0 · S1 · Y0 · Y1 · Y2 · Y3 (signal) | Non | v78.4 |
| Décodeur 2 vers 4 | ecDec4 | binary decoder 4 | S0 · S1 · Y0 · Y1 · Y2 · Y3 (signal) | Non | v78.4 |
| Encodeur prioritaire 4 vers 2 | ecEnc4 | priority encoder 4 | D0 · D1 · D2 · D3 · Y0 · Y1 · V (signal) | Non | v78.4 |
| Multiplexeur 8 vers 1 | ecMux8 | multiplexer mux 8 | D0 · D1 · D2 · D3 · D4 · D5 · D6 · D7 · S0 · S1 · S2 · Y (signal) | Non | v78.4 |
| Démultiplexeur 1 vers 8 | ecDemux8 | demultiplexer demux 8 | D · S0 · S1 · S2 · Y0 · Y1 · Y2 · Y3 · Y4 · Y5 · Y6 · Y7 (signal) | Non | v78.4 |
| Décodeur 3 vers 8 | ecDec8 | binary decoder 8 | S0 · S1 · S2 · Y0 · Y1 · Y2 · Y3 · Y4 · Y5 · Y6 · Y7 (signal) | Non | v78.4 |
| Encodeur prioritaire 8 vers 3 | ecEnc8 | priority encoder 8 | D0 · D1 · D2 · D3 · D4 · D5 · D6 · D7 · Y0 · Y1 · Y2 · V (signal) | Non | v78.4 |

## Transistors et thyristors · 20

| Composant | Clé | Recherche | Bornes | Calcul | Origine |
|---|---|---|---|---|---|
| Transistor NPN | npn | bipolar BJT | Base · Collecteur · Émetteur (electric) | Non | Repris de v78.3 |
| Transistor PNP | pnp | bipolar BJT | Base · Collecteur · Émetteur (electric) | Non | Repris de v78.3 |
| MOSFET | mos | MOSFET insulated gate | Grille · Drain · Source (electric) | Non | Repris de v78.3 |
| JFET canal N | ecNJF | N channel junction FET | G · D · S (electric) | Non | v78.4 |
| JFET canal P | ecPJF | P channel junction FET | G · D · S (electric) | Non | v78.4 |
| MOS canal N à enrichissement | ecNMOS | N channel enhancement MOSFET | G · D · S (electric) | Non | v78.4 |
| MOS canal P à enrichissement | ecPMOS | P channel enhancement MOSFET | G · D · S (electric) | Non | v78.4 |
| MOS canal N à déplétion | ecDMN | N depletion MOSFET | G · D · S (electric) | Non | v78.4 |
| MOS canal P à déplétion | ecDMP | P depletion MOSFET | G · D · S (electric) | Non | v78.4 |
| NMOS à substrat accessible | ecN4 | four terminal NMOS | G · B · D · S (electric) | Non | v78.4 |
| PMOS à substrat accessible | ecP4 | four terminal PMOS | G · B · D · S (electric) | Non | v78.4 |
| Transistor bipolaire à grille isolée | ecIGBT | insulated gate bipolar | G · C · E (electric) | Non | v78.4 |
| Darlington NPN | ecDARN | NPN Darlington pair | B · C · E (electric) | Non | v78.4 |
| Darlington PNP | ecDARP | PNP Darlington pair | B · C · E (electric) | Non | v78.4 |
| Phototransistor | ecPTR | phototransistor | C · E (electric) | Non | v78.4 |
| Thyristor | ecSCR | silicon controlled rectifier | G · A · K (electric) | Non | v78.4 |
| Thyristor blocable | ecGTO | gate turn off thyristor | G · A · K (electric) | Non | v78.4 |
| Triac | ecTRIAC | bidirectional thyristor | G · T1 · T2 (electric) | Non | v78.4 |
| Diac | ecDIAC | bidirectional trigger diode | A · B (electric) | Non | v78.4 |
| Transistor unijonction | ecUJT | unijunction transistor | E · B1 · B2 (electric) | Non | v78.4 |
