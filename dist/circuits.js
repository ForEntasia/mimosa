const passive='Filtres passifs et résonance';
const transients='Régimes transitoires';
const measurements='Mesures et ponts';
const sources='Sources et équivalents';
const rectifiers='Diodes et alimentation';
const ali='Amplificateurs opérationnels';

function circuit(name,category,purpose,law,notes,draw) {
  const nodes=[],links=[];
  function part(key,x,y,label='',turn=0,value='',labelSide) {
    nodes.push([key,x,y,turn,label,{...(value?{value}:{}),...(labelSide?{labelSide}:{} )}]);
    return nodes.length-1;
  }
  const dot=(x,y,label='',value='')=>part('junction',x,y,label,0,value);
  const bend=(x,y)=>part('corner',x,y);
  const gnd=(x,y)=>part('earth',x,y);
  const input=(x,y,label='uₑ')=>part('terminalIn',x,y,label,0,'','haut');
  const output=(x,y,label='uₛ')=>part('terminalOut',x,y,label,0,'','haut');
  const wire=(a,ap,b,bp,...points)=>links.push([a,ap,b,bp,false,points]);
  draw({part,dot,bend,gnd,input,output,wire});
  return {name,category,purpose,law,notes,nodes,links};
}

const R='resistor',C='capacitor',L='inductor',D='diode';
const symbolNames={resistor:'R',capacitor:'C',inductor:'L'};
function ladder2(name,series1,shunt1,series2,shunt2,law,notes) {
  return circuit(name,passive,'Deux cellules réactives sont reliées en cascade.',law,notes,({part,input,output,gnd,dot,wire})=>{
    const i=input(72,144),a=part(series1,186,144,symbolNames[series1]+'₁',0,'','haut'),x=dot(288,144,'A');
    const b=part(shunt1,288,240,symbolNames[shunt1]+'₁',1,'','gauche'),g1=gnd(288,338);
    const c=part(series2,396,144,symbolNames[series2]+'₂',0,'','haut'),y=dot(516,144,'B'),o=output(660,144);
    const d=part(shunt2,516,240,symbolNames[shunt2]+'₂',1,'','droite'),g2=gnd(516,338);
    wire(i,0,a,0);wire(a,1,x,0);wire(x,0,b,0);wire(b,1,g1,0);wire(x,0,c,0);
    wire(c,1,y,0);wire(y,0,o,0);wire(y,0,d,0);wire(d,1,g2,0);
  });
}

function loop(name,category,keys,law,notes) {
  return circuit(name,category,'On suit les tensions et le courant dans la boucle indiquée.',law,notes,({part,gnd,wire,dot})=>{
    const source=part('cellSupply',96,236,'E',3,'','gauche');
    const sw=part('open',204,130,'K',0,'','haut');
    const a=part(keys[0],320,130,symbolNames[keys[0]]??'R',0,'','haut');
    const b=part(keys[1],440,130,keys[0]===keys[1]?'R_b':symbolNames[keys[1]]??'R',0,'','haut');
    const c=part(keys[2],550,236,symbolNames[keys[2]]??'X',1,'','droite');
    const m=dot(550,340),g=gnd(550,394);
    wire(source,1,sw,0,[96,130]);wire(sw,1,a,0);wire(a,1,b,0);
    wire(b,1,c,0,[550,130]);wire(c,1,m,0);wire(m,0,g,0);
    wire(m,0,source,0,[96,340]);
  });
}

function parallelResonance(name,idealOutput,rSeries,law,notes) {
  return circuit(name,passive,'Une bobine et un condensateur forment un résonateur parallèle.',law,notes,({part,dot,bend,input,output,gnd,wire})=>{
    const i=input(70,144),a=part(R,192,144,'Rₛ',0,rSeries,'haut'),p=dot(310,144),q=dot(450,144),o=output(602,144,idealOutput);
    const l=part(L,310,241,'L',1,'','gauche'),c=part(C,450,241,'C',1,'','droite');
    const b=bend(310,335),d=dot(450,335),g=gnd(450,390);
    wire(i,0,a,0);wire(a,1,p,0);wire(p,0,q,0);wire(q,0,o,0);wire(p,0,l,0);wire(q,0,c,0);
    wire(l,1,b,0);wire(b,0,d,0);wire(c,1,d,0);wire(d,0,g,0);
  });
}

function divider(name,series,branch,law,notes) {
  return circuit(name,passive,'La sortie se lit entre la jonction et la masse.',law,notes,({part,dot,input,output,gnd,wire})=>{
    const i=input(70,144),s=part(series,210,144,symbolNames[series]+'₁',0,'','haut'),j=dot(352,144);
    const b=part(branch,352,236,symbolNames[branch]+'₂',1,'','droite'),o=output(545,144),g=gnd(352,342);
    wire(i,0,s,0);wire(s,1,j,0);wire(j,0,o,0);wire(j,0,b,0);wire(b,1,g,0);
  });
}

function bridge(name,category,armLabels,law,notes) {
  return circuit(name,category,'La mesure différentielle se prend entre les points A et B.',law,notes,({part,gnd,bend,dot,wire})=>{
    const s=part('cellSupply',90,250,'E',3,'5 V','gauche');
    const t1=dot(258,124),t2=bend(530,124),b1=dot(258,374),b2=bend(530,374),g=gnd(258,432);
    const l0=part(R,258,180,armLabels[0],1,'','gauche'),l1=part(R,258,316,armLabels[1],1,'','gauche');
    const r0=part(R,530,180,armLabels[2],1,'','droite'),r1=part(R,530,316,armLabels[3],1,'','droite');
    const a=dot(258,250,'A'),b=dot(530,250,'B'),m=part('voltmeter',394,250,'uAB',0,'','haut');
    wire(s,1,t1,0,[90,124]);wire(t1,0,t2,0);wire(s,0,b1,0,[90,374]);wire(b1,0,b2,0);wire(b1,0,g,0);
    wire(t1,0,l0,0);wire(l0,1,a,0);wire(a,0,l1,0);wire(l1,1,b1,0);
    wire(t2,0,r0,0);wire(r0,1,b,0);wire(b,0,r1,0);wire(r1,1,b2,0);wire(a,0,m,0);wire(m,1,b,0);
  });
}

function graetz(smoothed) {
  return circuit(smoothed?'Pont de Graetz avec filtrage capacitif':'Pont de Graetz à quatre diodes',rectifiers,
    'Le pont retourne les alternances négatives et impose une polarité fixe à la charge.',
    smoothed?'Δu ≈ Icharge/(2 f C) pour une source de fréquence f et une faible ondulation.':'u₊ − u₋ = |uA − uB| avec des diodes idéales.',
    'A et B sont les deux bornes flottantes de la source. Pour chaque sens, le courant traverse deux diodes.',
    ({part,dot,bend,wire})=>{
      const a=dot(240,270),b=dot(430,270),topL=bend(240,120),topR=dot(430,120,'+');
      const bottomL=bend(240,420),bottomR=dot(430,420,'−');
      const da=part(D,240,189,'D₁',3,'','gauche'),db=part(D,430,189,'D₂',3,'','droite');
      const dc=part(D,240,350,'D₃',3,'','gauche'),dd=part(D,430,350,'D₄',3,'','droite');
      const acA=part('terminalIn',100,270,'A ~',0,'','haut'),acB=part('terminalOut',555,270,'B ~',0,'','haut');
      const load=part(R,675,242,'Rcharge',1,'1 kΩ','droite');
      wire(acA,0,a,0);wire(b,0,acB,0);wire(a,0,da,0);wire(b,0,db,0);
      wire(da,1,topL,0);wire(db,1,topR,0);wire(topL,0,topR,0);
      wire(bottomL,0,dc,0);wire(bottomR,0,dd,0);wire(dc,1,a,0);wire(dd,1,b,0);wire(bottomL,0,bottomR,0);
      if(smoothed) {
        const c=part(C,588,350,'C',1,'100 µF','droite'),p=dot(588,120),q=dot(588,420);
        wire(topR,0,p,0);wire(p,0,c,0);wire(bottomR,0,q,0);wire(c,1,q,0);
        wire(p,0,load,0,[675,120]);wire(q,0,load,1,[675,420]);
      } else {
        wire(topR,0,load,0,[675,120]);wire(bottomR,0,load,1,[675,420]);
      }
    });
}

function gainModel(name,powered,law) {
  return circuit(name,ali,'La résistance de retour assure une contre-réaction négative sur l’entrée −.',
    law,powered?'Les deux rails représentent les bornes d’alimentation du modèle. La masse fixe la référence du signal.':
      'Le calcul suppose un ALI idéal en régime linéaire et des tensions compatibles avec l’alimentation.',({part,dot,input,output,gnd,wire})=>{
    const i=input(70,180),r=part(R,200,180,'R₁',0,powered?'10 kΩ':'','haut'),a=dot(310,180);
    const amp=part(powered?'opampPower':'opamp',428,192,'A₁',0,'','bas');
    const f=part(R,428,96,'R₂',0,powered?'47 kΩ':'','haut'),b=dot(555,192),o=output(680,192),g=gnd(350,310);
    wire(i,0,r,0);wire(r,1,a,0);wire(a,0,amp,0);wire(a,0,f,0,[310,96]);
    wire(f,1,b,0,[555,96]);wire(amp,2,b,0);wire(b,0,o,0);wire(amp,1,g,0,[350,204]);
    if(powered) {
      const positive=part('rail',468,126,'+15 V',0,'','droite'),negative=part('rail',468,275,'−15 V',2,'','droite');
      wire(amp,3,positive,0,[428,138]);wire(amp,4,negative,0,[428,263]);
    }
  });
}

function cascade(name,first,second,category,law,notes) {
  return circuit(name,category,'Les deux blocs sont raccordés par un étage séparateur à gain unité.',law,notes,
    ({part,dot,input,output,gnd,wire})=>{
      const i=input(72,172),a=part(first[0],180,172,symbolNames[first[0]]+'₁',0,'','haut'),x=dot(280,172);
      const b=part(first[1],280,268,symbolNames[first[1]]+'₁',1,'','gauche'),g1=gnd(280,375);
      const amp=part('opamp',410,160,'A₁',0,'','bas'),y=dot(490,160),c=part(second[0],590,160,symbolNames[second[0]]+'₂',0,'','haut');
      const z=dot(700,160),d=part(second[1],700,268,symbolNames[second[1]]+'₂',1,'','droite'),g2=gnd(700,375),o=output(820,160);
      wire(i,0,a,0);wire(a,1,x,0);wire(x,0,b,0);wire(b,1,g1,0);wire(x,0,amp,1);wire(amp,2,y,0);
      wire(y,0,amp,0,[490,76],[345,76],[345,148]);wire(y,0,c,0);wire(c,1,z,0);wire(z,0,d,0);wire(d,1,g2,0);wire(z,0,o,0);
    });
}

function equivalent(norton) {
  return circuit(norton?'Générateur équivalent de Norton':'Générateur équivalent de Thévenin',sources,
    norton?'Une source de courant idéale est en parallèle avec la résistance interne.':'Une source de tension idéale est en série avec la résistance interne.',
    norton?'Iₙ = Eₜ/Rₜ et Rₙ = Rₜ.':'Eₜ = U à vide et Rₜ = Eₜ/Icc quand le courant de court-circuit est fini.',
    'Les deux bornes extérieures permettent d’ajouter une charge.',({part,dot,bend,output,wire})=>{
      const s=part(norton?'current':'cellSupply',140,254,norton?'Iₙ':'Eₜ',3,'','gauche');
      const r=part(R,norton?340:265,norton?254:142,norton?'Rₙ':'Rₜ',norton?1:0,'',norton?'gauche':'haut');
      const a=output(550,142,'A'),b=output(550,366,'B');
      const lower=norton?dot(340,366):bend(340,366);
      if(norton) {
        const upper=dot(340,142);wire(s,1,upper,0,[140,142]);wire(upper,0,r,0);wire(r,1,lower,0);wire(upper,0,a,0);
      } else {wire(s,1,r,0,[140,142]);wire(r,1,a,0);}
      wire(s,0,lower,0,[140,366]);wire(lower,0,b,0);
    });
}

function sensorDivider(name,key,law,notes) {
  return circuit(name,measurements,'Le capteur résistif est lu par un diviseur de tension.',law,notes,
    ({part,dot,output,gnd,wire})=>{
      const p=part('rail',315,96,'+5 V',0,'','haut'),r=part(R,315,168,'Rréf',1,'10 kΩ','gauche');
      const j=dot(315,252,'A'),s=part(key,315,330,key==='ntcResistor'?'CTN':'LDR',1,'','gauche');
      const o=output(550,252),g=gnd(315,430);
      wire(p,0,r,0);wire(r,1,j,0);wire(j,0,s,0);wire(j,0,o,0);wire(s,1,g,0);
    });
}

function boundary(name,cls,direction,law,notes) {
  return circuit(name,rectifiers,'La diode fixe une limite à partir de la tension de référence.',law,notes,
    ({part,input,output,dot,wire})=>{
      const i=input(75,144),r=part(R,225,144,'R',0,'1 kΩ','haut'),j=dot(370,144),o=output(575,144);
      const d=part(cls,370,235,'D',direction,'','droite'),v=part('rail',370,341,'Vréf',2,'','droite');
      wire(i,0,r,0);wire(r,1,j,0);wire(j,0,o,0);wire(j,0,d,direction===1?0:1);wire(d,direction===1?1:0,v,0);
    });
}

const discharge=(key,caption,law,notes)=>circuit(caption,transients,
  'Le dipôle stocke initialement de l’énergie et la restitue dans une résistance.',law,notes,({part,output,gnd,dot,wire})=>{
    const d=part(key,174,235,symbolNames[key],1,'','gauche'),r=part(R,426,235,'R',1,'','droite');
    const k=part('closed',287,120,'K',0,'','haut'),x=dot(426,120),y=dot(426,345),g=gnd(426,406),o=output(606,120);
    wire(d,0,k,0,[174,120]);wire(k,1,x,0);wire(x,0,r,0);wire(x,0,o,0);wire(r,1,y,0);wire(y,0,g,0);wire(y,0,d,1,[174,345]);
  });

const seriesParallel = circuit('Résistances en série et parallèle',sources,'Le premier dipôle est en série avec une dérivation à deux bras.',
  'R_eq = R₁ + R₂R₃/(R₂+R₃).','Le courant se partage à la jonction A et se recombine en B.',
  ({part,input,output,dot,wire})=>{
    const a=input(70,185,'Entrée'),r=part(R,198,185,'R₁',0,'1 kΩ','haut'),j=dot(306,185,'A'),k=dot(582,185,'B');
    const t=part(R,443,120,'R₂',0,'2,2 kΩ','haut'),b=part(R,443,253,'R₃',0,'4,7 kΩ','bas'),o=output(702,185,'Retour');
    wire(a,0,r,0);wire(r,1,j,0);wire(j,0,t,0,[306,120]);wire(j,0,b,0,[306,253]);
    wire(t,1,k,0,[582,120]);wire(b,1,k,0,[582,253]);wire(k,0,o,0);
  });

const twinT=circuit('Réjecteur à double T',passive,'Deux réseaux en T sont mis en parallèle entre l’entrée et la sortie.',
  'Avec R, R, 2C et C, C, R/2, le zéro idéal est à f₀=1/(2πRC).','Source idéale et sortie à haute impédance.',
  ({part,input,output,dot,gnd,wire})=>{
    const i=input(60,210),o=output(730,210),a=dot(173,210),b=dot(612,210);
    const r1=part(R,265,117,'R',0,'','haut'),r2=part(R,518,117,'R',0,'','haut'),t1=dot(390,117);
    const c1=part(C,265,292,'C',0,'','bas'),c2=part(C,518,292,'C',0,'','bas'),t2=dot(390,292);
    const c3=part(C,390,185,'2C',1,'','droite'),r3=part(R,390,362,'R/2',1,'','droite');
    const g1=gnd(445,276),g2=gnd(390,454);
    wire(i,0,a,0);wire(a,0,r1,0,[173,117]);wire(a,0,c1,0,[173,292]);wire(r1,1,t1,0);wire(t1,0,r2,0);
    wire(c1,1,t2,0);wire(t2,0,c2,0);wire(r2,1,b,0,[612,117]);wire(c2,1,b,0,[612,292]);wire(b,0,o,0);
    wire(t1,0,c3,0);wire(c3,1,g1,0,[390,236],[445,236]);wire(t2,0,r3,0);wire(r3,1,g2,0);
  });

const hall=circuit('Effet Hall à quatre bornes',measurements,'Le courant circule longitudinalement dans la plaque. La tension transversale se mesure entre les deux prises latérales.',
  'U_H = R_H I B/h pour un champ normal à la plaque et la convention de signe choisie.',
  'Le bloc représente la plaque. La sonde de champ et le champ perpendiculaire sont décrits par les annotations du TP.',
  ({part,input,output,wire})=>{
    const t=part('hallPlate',362,240,''),i=input(90,240,'I'),o=output(630,240,'Retour I');
    const m=part('voltmeter',362,106,'U_H',0,'','haut');
    wire(i,0,t,0);wire(t,1,o,0);wire(t,2,m,0,[362,154],[269,154],[269,106]);
    wire(t,3,m,1,[362,330],[545,330],[545,106]);
  });

const halfBridge=circuit('Deux voies d’oscilloscope dans un filtre RC',measurements,'CH1 mesure l’entrée et CH2 la tension du condensateur.',
  'Le rapport des amplitudes mesure |H|. Le retard temporel donne l’écart de phase à la fréquence étudiée.',
  'Les masses des voies sont au même potentiel. Dans le schéma, elles sont repérées par le symbole de masse.',
  ({part,input,output,dot,gnd,wire})=>{
    const i=input(72,165),j=dot(194,165),r=part(R,325,165,'R',0,'4,7 kΩ','haut'),k=dot(475,165);
    const c=part(C,475,268,'C',1,'47 nF','gauche'),g=gnd(475,386),m1=part('scopeProbe',343,74,'CH1',0,'','haut');
    const m2=part('scopeProbe',697,208,'CH2',0,'','droite'),g1=gnd(279,115),g2=gnd(620,291),o=output(615,165);
    wire(i,0,j,0);wire(j,0,r,0);wire(r,1,k,0);wire(k,0,c,0);wire(c,1,g,0);wire(k,0,o,0);
    wire(j,0,m1,0,[194,62]);wire(m1,1,g1,0,[279,86]);wire(k,0,m2,0,[531,165],[531,196]);
    wire(m2,1,g2,0,[620,220]);
  });

const switchRC=circuit('Charge et décharge RC par commutateur',transients,'Le commutateur sélectionne E ou la masse. Le même R sert à charger et à décharger C.',
  'u_C(t) = u_C(∞) + [u_C(0⁺) − u_C(∞)] exp(−t/RC).','C est repéré par la tension au nœud A. Le condensateur impose la continuité de la tension à la commutation.',
  ({part,output,dot,gnd,wire})=>{
    const supply=part('rail',192,94,'E',0,'5 V','haut'),g0=gnd(192,310);
    const k=part('switcher',304,180,'K',2,'','haut'),r=part(R,456,180,'R',0,'10 kΩ','haut');
    const j=dot(585,180,'A'),c=part(C,585,283,'C',1,'100 nF','droite'),g=gnd(585,405),o=output(748,180,'uC');
    wire(supply,0,k,2,[192,168]);wire(g0,0,k,1,[192,192]);wire(k,0,r,0);wire(r,1,j,0);wire(j,0,o,0);wire(j,0,c,0);wire(c,1,g,0);
  });

function clampModel(upper) {
  return boundary(upper?'Écrêteur supérieur à diode référencée':'Écrêteur inférieur à diode référencée',D,upper?1:3,
    upper?'uₛ reste proche de Vréf + V_D pendant la conduction.':'uₛ reste proche de Vréf − V_D pendant la conduction.',
    'Le plateau dépend de la chute directe de la diode et du courant disponible.');
}
function loadedDivider() {
  return circuit('Diviseur résistif chargé',measurements,'R_L est en parallèle avec R₂ et modifie le rapport du diviseur.',
    'uₛ/uₑ = (R₂ ∥ R_L)/(R₁ + R₂ ∥ R_L).','Comparer la sortie à vide, puis avec la résistance de charge.',
    ({part,input,output,dot,gnd,wire})=>{
      const i=input(72,140),a=part(R,214,140,'R₁',0,'10 kΩ','haut'),j=dot(352,140,'A'),k=dot(505,140);
      const b=part(R,352,243,'R₂',1,'10 kΩ','gauche'),c=part(R,505,243,'R_L',1,'10 kΩ','droite'),g1=gnd(352,340),g2=gnd(505,340),o=output(649,140);
      wire(i,0,a,0);wire(a,1,j,0);wire(j,0,k,0);wire(k,0,o,0);wire(j,0,b,0);wire(b,1,g1,0);wire(k,0,c,0);wire(c,1,g2,0);
    });
}
const signals='Signaux, modulation et acquisition';
function multiplierModel(demodulate) {
  return circuit(demodulate?'Détection synchrone et filtrage passe-bas':'Modulation d’amplitude au multiplieur',signals,
    demodulate?'Le produit avec la référence synchrone contient une composante continue et une composante à 2f.':
      'Le multiplieur reçoit une porteuse et un signal modulant auquel on ajoute une composante continue.',
    demodulate?'Pour u=A cos(ωt+φ) et r=B cos(ωt), la moyenne de ur vaut AB cos(φ)/2.':
      'Le spectre de [U₀+u_m(t)] cos(ω_p t) contient la porteuse et ses bandes latérales.',
    demodulate?'Prendre la coupure du filtre bien en dessous de 2f et au-dessus de la bande utile.':
      'Le bloc représente le multiplieur idéal. Le facteur d’échelle du composant réel est à lire sur sa documentation.',
    ({part,input,output,dot,gnd,wire})=>{
      const a=input(75,158,demodulate?'Signal reçu':'Porteuse');
      const b=part('terminalIn',75,182,demodulate?'Référence':'U₀ + uₘ',0,'','bas');
      const m=part('multiplierXY',262,170,'Multiplieur',0,'','haut');
      wire(a,0,m,0);wire(b,0,m,1);
      const o=output(690,170,demodulate?'Composante utile':'Signal modulé');
      if(demodulate) {
        const r=part(R,385,170,'R',0,'','haut'),j=dot(511,170),c=part(C,511,260,'C',1,'','droite'),g=gnd(511,355);
        wire(m,2,r,0);wire(r,1,j,0);wire(j,0,o,0);wire(j,0,c,0);wire(c,1,g,0);
      } else wire(m,2,o,0);
    });
}

const peakDetector=circuit('Détecteur de crête et d’enveloppe',rectifiers,
  'La diode charge C dans le sens montant. La branche résistive décharge le condensateur entre les crêtes.',
  'En démodulation AM, choisir RC grand devant la période de la porteuse et petit devant le temps de variation de l’enveloppe.',
  'La chute de tension directe de la diode et l’impédance de la charge contribuent à l’erreur.',
  ({part,input,output,dot,gnd,wire})=>{
    const i=input(78,150),d=part(D,225,150,'D',0,'','haut'),a=dot(360,150),b=dot(510,150);
    const c=part(C,360,245,'C',1,'','gauche'),r=part(R,510,245,'R',1,'','droite'),g1=gnd(360,340),g2=gnd(510,340),o=output(665,150);
    wire(i,0,d,0);wire(d,1,a,0);wire(a,0,b,0);wire(b,0,o,0);wire(a,0,c,0);wire(c,1,g1,0);wire(b,0,r,0);wire(r,1,g2,0);
  });

const sampling=circuit('Échantillonneur-bloqueur idéal',signals,
  'Lorsque K se ferme, C suit la tension d’entrée. K ouvert, le suiveur permet de lire la tension mémorisée.',
  'Pour des échantillons uniformes et un signal à bande limitée B, fₑ > 2B est la condition de Nyquist–Shannon.',
  'Le commutateur représente K. La fuite du condensateur et le courant d’entrée imposent une dérive dans un montage réel.',
  ({part,input,output,dot,gnd,wire})=>{
    const i=input(72,174),k=part('open',205,174,'K',0,'','haut'),j=dot(327,174),cap=part(C,327,269,'C',1,'','gauche');
    const g=gnd(327,365),a=part('opamp',474,162,'A₁',0,'','bas'),l=dot(567,162),o=output(698,162);
    wire(i,0,k,0);wire(k,1,j,0);wire(j,0,a,1);wire(j,0,cap,0);wire(cap,1,g,0);
    wire(a,2,l,0);wire(l,0,o,0);wire(l,0,a,0,[567,76],[405,76],[405,150]);
  });

const aq=circuit('Chaîne d’acquisition avec anti-repliement',signals,
  'Le passe-bas limite la bande analogique avant échantillonnage et codage.',
  'Une composante au-delà de fₑ/2 peut se replier dans la bande observée.',
  'Le circuit présente une architecture expérimentale. Le choix du filtre dépend de la réjection et de la bande utile.',
  ({part,input,output,dot,gnd,wire})=>{
    const i=input(60,144),r=part(R,187,144,'R',0,'','haut'),n=dot(315,144),c=part(C,315,226,'C',1,'','droite'),g=gnd(315,307);
    const ad=part('adcBlock',485,144,'Échantillonnage',0,'','haut'),o=output(660,144,'Données');
    wire(i,0,r,0);wire(r,1,n,0);wire(n,0,c,0);wire(c,1,g,0);wire(n,0,ad,0);wire(ad,1,o,0);
  });

const transformerLab=circuit('Transformateur chargé en régime sinusoïdal',measurements,
  'Une source alternative alimente le primaire. La charge et le voltmètre se branchent au secondaire.',
  'Dans le modèle idéal, U₂/U₁=N₂/N₁ avec des conventions de signe compatibles.',
  'Les deux circuits restent galvaniquement séparés. Le modèle ne représente ni les pertes ni la saturation.',
  ({part,dot,wire})=>{
    const i=part('ac',110,232,'u₁',3,'','gauche'),t=part('transformer',332,232,'T',0,'','haut');
    const r=part(R,543,232,'R_L',1,'','gauche'),v=part('voltmeter',696,232,'u₂',1,'','droite');
    const a=dot(543,146),b=dot(543,318);
    wire(i,1,t,0,[110,146],[261,146],[261,220]);wire(i,0,t,1,[110,318],[261,318],[261,244]);
    wire(t,2,a,0,[413,220],[413,146]);wire(t,3,b,0,[413,244],[413,318]);
    wire(a,0,r,0);wire(r,1,b,0);wire(a,0,v,0,[696,146]);wire(b,0,v,1,[696,318]);
  });

const shuntMeasurement=circuit('Mesure de courant par shunt',measurements,
  'Le shunt est inséré en série. La tension mesurée à ses bornes donne le courant.',
  'I = u_sh/R_sh. Pour un shunt de 1 Ω, une chute de 100 mV correspond à 100 mA.',
  'Tenir compte de la chute de tension du shunt et de sa puissance dissipée.',
  ({part,input,output,dot,wire})=>{
    const i=input(70,170,'Source'),s=part('shunt',325,170,'Rsh',0,'1 Ω','bas');
    const a=dot(218,170,'A'),b=dot(463,170,'B'),o=output(626,170,'Charge'),v=part('voltmeter',325,80,'u_sh',0,'','haut');
    wire(i,0,a,0);wire(a,0,s,0);wire(s,1,b,0);wire(b,0,o,0);wire(a,0,v,0,[218,80]);wire(v,1,b,0,[463,80]);
  });

const nonInverting=circuit('ALI · non-inverseur',ali,
  'Le signal arrive sur l’entrée +. La contre-réaction fixe la tension de l’entrée − par le diviseur R₁–R₂.',
  'uₛ/uₑ = 1 + R₂/R₁ en régime linéaire idéal.',
  'Vérifie que la tension de sortie reste entre les limites de saturation.',
  ({part,input,output,dot,gnd,wire})=>{
    const i=input(100,156),amp=part('opampEuropeanPlus',482,168,'A₁',0,'','haut');
    const o=output(684,168),s=dot(577,168),a=dot(361,296),r=part(R,259,296,'R₁',0,'','bas');
    const f=part(R,468,296,'R₂',0,'','bas'),g=gnd(165,359);
    wire(i,0,amp,1);wire(a,0,amp,0,[361,180]);wire(amp,2,s,0);wire(s,0,o,0);wire(a,0,r,1);wire(r,0,g,0,[165,296]);
    wire(a,0,f,0);wire(f,1,s,0,[577,296]);
  });

const follower=circuit('ALI · suiveur de tension',ali,'L’entrée − est reliée directement à la sortie, l’entrée + reçoit le signal.',
  'uₛ ≈ uₑ en régime linéaire idéal.','Le montage adapte les impédances et isole les étages.',
  ({part,input,output,dot,wire})=>{
    const i=input(93,143),amp=part('opampEuropeanPlus',322,155,'A₁',0,'','haut'),a=dot(427,155),o=output(579,155);
    wire(i,0,amp,1);wire(amp,2,a,0);wire(a,0,o,0);wire(a,0,amp,0,[427,257],[242,257],[242,167]);
  });

export const revisedCircuits=[
  gainModel('ALI · inverseur',false,'uₛ/uₑ = −R₂/R₁.'),
  bridge('Pont de Wheatstone',measurements,['R₁','R₂','R₃','Rₓ'],'Pour u_AB = 0, R₁/R₂ = R₃/Rₓ.','Le voltmètre se branche entre les deux points milieux.'),
  graetz(false),nonInverting,follower
];

export const prepCircuits=[
  gainModel('ALI · inverseur avec rails ±15 V',true,'Avec R₁ = 10 kΩ et R₂ = 47 kΩ, uₛ/uₑ = −4,7 en régime linéaire.'),
  divider('Filtre RC passe-bas, sortie sur C',R,C,'H(p)=1/(1+pRC).','Une charge de faible impédance modifie la fréquence de coupure et le gain statique.'),
  ladder2('RC passe-bas à deux cellules non tamponnées',R,C,R,C,'Pour R₁=R₂=R et C₁=C₂=C, H=1/[1+3pRC+(pRC)²].','La deuxième cellule charge la première.'),
  ladder2('RC passe-haut à deux cellules non tamponnées',C,R,C,R,'Pour deux cellules identiques, H=(pRC)²/[1+3pRC+(pRC)²].','Le numérateur s’annule à l’ordre deux en continu.'),
  ladder2('Filtre LC passe-bas à deux cellules',L,C,L,C,'En continu, les bobines idéales sont passantes et les condensateurs ouverts.','La terminaison fixe l’amortissement et la réponse près de la coupure.'),
  cascade('ALI · deux cellules RC passe-bas avec tampon',[R,C],[R,C],ali,'Pour un suiveur idéal, H=H₁H₂.','Le suiveur empêche le chargement direct de la première cellule.'),
  cascade('ALI · passe-bande par cascade RC tamponnée',[C,R],[R,C],ali,'H=H_HP H_PB.','Choisis une coupure du passe-haut inférieure à celle du passe-bas pour obtenir une bande intermédiaire.'),
  parallelResonance('Résonance parallèle LC et résistance de source','u_LC','1 kΩ','Y_LC = pC + 1/(pL). La tension sur le résonateur est maximale près de ω₀=1/√(LC).','Les pertes limitent l’impédance à la résonance.'),
  loop('Échelon appliqué au RLC série',transients,[R,L,C],'LC uCʺ + RC uCʹ + uC = E.','Les conditions initiales fixent les constantes du régime transitoire.'),
  loop('Échelon appliqué à une bobine réelle',transients,[R,R,L],'τ = L/(R + R_b).','La résistance interne R_b de la bobine est représentée en série avec L.'),
  switchRC,
  discharge(C,'Décharge libre d’un condensateur','uC(t)=uC(0⁺) exp(−t/RC).','Le condensateur est initialement chargé. La tension ne saute pas.'),
  discharge(L,'Décroissance du courant d’une bobine dans R','i(t)=i(0⁺) exp(−tR/L).','La boucle reste fermée et le courant initial ne saute pas.'),
  loadedDivider(),
  equivalent(false),equivalent(true),seriesParallel,twinT,
  bridge('Pont de Wheatstone à quatre bras',measurements,['R₁','R₂','R₃','R₄'],'À l’équilibre, R₁/R₂ = R₃/R₄.','Le voltmètre se branche entre les points milieux, avec une grande impédance d’entrée.'),
  bridge('Pont de jauge de contrainte en quart de pont',measurements,['R','R','R+ΔR','R'],'À l’ordre un, uAB ≈ E·ΔR/(4R) avec la polarité A−B du schéma.','Comparer au point d’équilibre sans déformation.'),
  sensorDivider('Mesure de température par thermistance CTN','ntcResistor','uₛ = E R_CTN/(Rréf + R_CTN).','Pour une CTN, la résistance diminue quand la température augmente.'),
  sensorDivider('Mesure lumineuse par photorésistance','photoresistor','uₛ = E R_LDR/(Rréf + R_LDR).','La réponse et sa linéarité dépendent du capteur et de l’éclairement.'),
  halfBridge,hall,transformerLab,shuntMeasurement,graetz(true),clampModel(true),clampModel(false),peakDetector,
  multiplierModel(false),multiplierModel(true),sampling,aq
];
