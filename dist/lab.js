const phFields=[['concentration','Concentration analytique (mol/L)'],['pkw','pKw (14 à 25 °C dans le modèle idéal)']];
const gasConstant=8.31446261815324;
function idealAcidBase(c,pkw,{pk=null,base=false,amphiprotic=null}={}) {
  if(c>100||pkw<1||pkw>40||[pk,amphiprotic].some(p=>p!==null&&Math.abs(p)>40)) {
    throw Error('Paramètres hors domaine numérique du calcul acide–base.');
  }
  const kw=10**-pkw;
  if(pk===null) {
    const activity=(c+Math.hypot(c,2*Math.sqrt(kw)))/2;
    const value=-Math.log10(activity);
    return ['pH idéal (autoprotolyse comprise)',base?pkw-value:value];
  }
  const ka=10**-pk,k2=amphiprotic===null?null:10**-amphiprotic;
  if(k2!==null&&amphiprotic<=pk) throw Error('Le second pKa doit dépasser le premier.');
  const balance=h=>k2===null?h-kw/h-c*ka/(ka+h):h-kw/h+c*(h*h-ka*k2)/(h*h+ka*h+ka*k2);
  let low=-60,high=10;
  for(let i=0;i<160;i++) {
    const middle=(low+high)/2;
    if(balance(10**middle)>0) high=middle;else low=middle;
  }
  const value=-(low+high)/2;
  return ['pH idéal (bilan de charge et autoprotolyse)',base?pkw-value:value];
}
function fraction(part,total) {
  if(part>total) throw Error('La quantité de la partie doit être inférieure ou égale au total.');
  return part/total;
}

export const labTools={
  dilution:{title:'Dilution',fields:[['stock','Concentration mère (mol/L)'],['target','Concentration finale (mol/L)'],['volume','Volume final (mL)']],
    compute:({stock,target,volume})=>{
      if(target>stock) throw Error('Une dilution ne peut pas augmenter la concentration.');
      return ['Volume de solution mère (mL)',target*volume/stock];
    }},
  preparation:{title:'Préparation à partir du solide',fields:[['mass','Masse molaire (g/mol)'],['concentration','Concentration visée (mol/L)'],['volume','Volume final (mL)']],
    compute:({mass,concentration,volume})=>['Masse à peser (g)',mass*concentration*volume/1000]},
  titration:{title:'Titrage à l’équivalence',fields:[['titrant','Concentration du titrant (mol/L)'],['equivalence','Volume à l’équivalence (mL)'],
    ['aliquot','Volume prélevé (mL)'],['targetCoeff','Coefficient de l’espèce titrée'],['titrantCoeff','Coefficient du titrant']],
    compute:({titrant,equivalence,aliquot,targetCoeff,titrantCoeff})=>['Concentration de l’espèce titrée (mol/L)',
      titrant*equivalence*targetCoeff/(aliquot*titrantCoeff)]},
  beer:{title:'Beer–Lambert',fields:[['absorbance','Absorbance'],['epsilon','Coefficient ε (L/mol/cm)'],['length','Chemin optique (cm)']],
    compute:({absorbance,epsilon,length})=>['Concentration (mol/L)',absorbance/(epsilon*length)]},
  tlc:{title:'Rapport frontal en CCM',fields:[['spot','Distance de la tache (mm)'],['front','Distance du front de solvant (mm)']],
    compute:({spot,front})=>{
      if(spot>front) throw Error('La tache doit se trouver avant le front de solvant.');
      return ['Rapport frontal Rf',spot/front];
    }},
  toMassConcentration:{title:'Concentration molaire → concentration massique',
    fields:[['concentration','Concentration (mol/L)'],['mass','Masse molaire (g/mol)']],
    compute:({concentration,mass})=>['Concentration massique (g/L)',concentration*mass]},
  toMolarConcentration:{title:'Concentration massique → concentration molaire',
    fields:[['massConcentration','Concentration massique (g/L)'],['mass','Masse molaire (g/mol)']],
    compute:({massConcentration,mass})=>['Concentration molaire (mol/L)',massConcentration/mass]},
  successiveDilution:{title:'Dilutions successives',fields:[['stock','Concentration initiale (mol/L)'],
    ['taken1','Volume prélevé, étape 1 (mL)'],['final1','Volume final, étape 1 (mL)'],
    ['taken2','Volume prélevé, étape 2 (mL)'],['final2','Volume final, étape 2 (mL)']],
    compute:({stock,taken1,final1,taken2,final2})=>{
      if(taken1>final1||taken2>final2||taken2>final1) throw Error('Vérifie les volumes prélevés et disponibles aux deux étapes.');
      return ['Concentration finale (mol/L)',stock*(taken1/final1)*(taken2/final2)];
    }},
  solutionMixture:{title:'Mélange de deux solutions du même soluté',fields:[['first','Concentration 1 (mol/L)'],
    ['firstMl','Volume 1 (mL)'],['second','Concentration 2 (mol/L)'],['secondMl','Volume 2 (mL)']],
    compute:({first,firstMl,second,secondMl})=>['Concentration finale (mol/L, volumes additifs)',
      (first*firstMl+second*secondMl)/(firstMl+secondMl)]},
  toMolarity:{title:'Molalité → molarité',fields:[['molality','Molalité (mol/kg de solvant)'],['density','Masse volumique de la solution (kg/L)'],
    ['mass','Masse molaire du soluté (g/mol)']],
    compute:({molality,density,mass})=>['Molarité (mol/L)',molality*density/(1+molality*mass/1000)]},
  toMolality:{title:'Molarité → molalité',fields:[['concentration','Molarité (mol/L)'],['density','Masse volumique de la solution (kg/L)'],
    ['mass','Masse molaire du soluté (g/mol)']],
    compute:({concentration,density,mass})=>{
      const solvent=density-concentration*mass/1000;
      if(solvent<=0) throw Error('La masse de solvant calculée doit être strictement positive.');
      return ['Molalité (mol/kg de solvant)',concentration/solvent];
    }},
  moleFraction:{title:'Fraction molaire',fields:[['portion','Quantité de l’espèce (mol)'],['total','Quantité totale (mol)']],
    compute:({portion,total})=>['Fraction molaire',fraction(portion,total)]},
  massFraction:{title:'Fraction massique',fields:[['portion','Masse de l’espèce (g)'],['total','Masse totale (g)']],
    compute:({portion,total})=>['Fraction massique',fraction(portion,total)]},
  volumePercent:{title:'Pourcentage volumique',fields:[['portion','Volume du constituant avant mélange (mL)'],['total','Volume final de la solution (mL)']],
    compute:({portion,total})=>['Pourcentage volumique (%)',100*fraction(portion,total)]},
  ppm:{title:'Parts par million (massiques)',fields:[['portion','Masse de l’espèce (g)'],['total','Masse totale (g)']],
    compute:({portion,total})=>['Concentration massique relative (ppm m/m)',1e6*fraction(portion,total)]},
  ppb:{title:'Parts par milliard (massiques)',fields:[['portion','Masse de l’espèce (g)'],['total','Masse totale (g)']],
    compute:({portion,total})=>['Concentration massique relative (ppb m/m)',1e9*fraction(portion,total)]},
  equivalents:{title:'Équivalents molaires',fields:[['portion','Quantité de l’espèce (mol)'],['total','Quantité de référence (mol)']],
    compute:({portion,total})=>['Équivalents par rapport à la référence',portion/total]},
  strongAcid:{title:'pH d’un acide fort monoprotique',fields:phFields,
    compute:({concentration,pkw})=>idealAcidBase(concentration,pkw)},
  strongBase:{title:'pH d’une base forte monofonctionnelle',fields:phFields,
    compute:({concentration,pkw})=>idealAcidBase(concentration,pkw,{base:true})},
  weakAcid:{title:'pH d’un acide faible monoprotique',fields:[...phFields,['pka','pKa de l’acide']],
    compute:({concentration,pkw,pka})=>idealAcidBase(concentration,pkw,{pk:pka})},
  weakBase:{title:'pH d’une base faible monofonctionnelle',fields:[...phFields,['pkb','pKb de la base']],
    compute:({concentration,pkw,pkb})=>idealAcidBase(concentration,pkw,{pk:pkb,base:true})},
  amphiprotic:{title:'pH d’un ampholyte issu d’un diacide',fields:[...phFields,['pka','Premier pKa'],['pka2','Second pKa']],
    compute:({concentration,pkw,pka,pka2})=>idealAcidBase(concentration,pkw,{pk:pka,amphiprotic:pka2})},
  gibbs:{title:'Énergie libre standard à partir de K',fields:[['temperature','Température (K)'],['equilibrium','Constante d’équilibre sans dimension']],
    compute:({temperature,equilibrium})=>['ΔᵣG° (kJ/mol)',-gasConstant*temperature*Math.log(equilibrium)/1000]},
  buffer:{title:'pH d’un tampon (Henderson–Hasselbalch)',fields:[['pka','pKa du couple acide/base'],
    ['acid','Concentration de la forme acide (mol/L)'],['base','Concentration de la forme basique (mol/L)']],
    compute:({pka,acid,base})=>['pH approché (solution idéale)',pka+Math.log10(base)-Math.log10(acid)]},
  precipitation:{title:'Seuil de précipitation (produit de solubilité)',fields:[['pksp','pKs = −log₁₀(Ks)'],
    ['known','Concentration libre de l’ion déjà présent (mol/L)'],['knownCoeff','Coefficient de cet ion'],
    ['targetCoeff','Coefficient de l’ion ajouté']],
    compute:({pksp,known,knownCoeff,targetCoeff})=>{
      if(![knownCoeff,targetCoeff].every(n=>Number.isSafeInteger(n)&&n<=50)) throw Error('Les coefficients doivent être des entiers de 1 à 50.');
      const threshold=10**((-pksp-knownCoeff*Math.log10(known))/targetCoeff);
      if(!Number.isFinite(threshold)||threshold<=0) throw Error('Seuil hors plage numérique.');
      return ['Concentration libre seuil de l’ion ajouté (mol/L, activité approchée par c/c°)',threshold];
    }},
  yield:{title:'Rendement',fields:[['actual','Quantité obtenue'],['expected','Quantité théorique, dans la même unité']],
    compute:({actual,expected})=>['Rendement apparent (%)',100*actual/expected]}
};
export function ionicStrength(entries) {
  if(!entries.length||entries.length>100) throw Error('Renseigne de 1 à 100 espèces ioniques.');
  if(entries.some(([z,c])=>!Number.isInteger(z)||Math.abs(z)>15||z===0||!Number.isFinite(c)||c<0||c>100)) {
    throw Error('Chaque ligne attend une charge entière non nulle et une concentration entre 0 et 100 mol/L.');
  }
  return {strength:entries.reduce((sum,[z,c])=>sum+.5*z*z*c,0),
    imbalance:entries.reduce((sum,[z,c])=>sum+z*c,0)};
}
export function labResult(key,input) {
  const tool=labTools[key];
  const zeroAllowed=new Set(['absorbance','spot','actual','target','equivalence','concentration','massConcentration','first','second','portion','molality']);
  const values=Object.fromEntries(tool.fields.map(([name])=>{
    const value=String(input[name]??'').trim();
    const n=Number(value.replace(',','.'));
    const signed=['pka','pka2','pkb','pksp'].includes(name);
    if(!value||!Number.isFinite(n)||!signed&&(n<0||n===0&&!zeroAllowed.has(name))) throw Error('Renseigne tous les champs avec des valeurs valides.');
    return [name,n];
  }));
  return tool.compute(values);
}

export function uncertaintyBudget(samples,components,k=2) {
  if(samples.length<2||samples.length>10000||samples.some(x=>!Number.isFinite(x)||Math.abs(x)>1e100)) {
    throw Error('Renseigne de 2 à 10 000 mesures finies.');
  }
  if(components.length>100||components.some(x=>!Number.isFinite(x)||x<0||x>1e100)||!Number.isFinite(k)||k<=0||k>10) {
    throw Error('Les demi-largeurs de type B et le facteur d’élargissement doivent être valides.');
  }
  let mean=0,m2=0;
  for(const [index,x] of samples.entries()) {
    const delta=x-mean;
    mean+=delta/(index+1);
    m2+=delta*(x-mean);
  }
  const variance=Math.max(0,m2)/(samples.length-1);
  const typeA=Math.sqrt(variance/samples.length);
  const typeB=Math.hypot(...components)/Math.sqrt(3);
  const combined=Math.hypot(typeA,typeB);
  return {mean,standardDeviation:Math.sqrt(variance),typeA,typeB,combined,expanded:k*combined,k};
}
