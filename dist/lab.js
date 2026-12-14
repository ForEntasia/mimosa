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
export function labResult(key,input) {
  const tool=labTools[key];
  const zeroAllowed=new Set(['absorbance','spot','actual','target','equivalence','concentration','massConcentration','first','second']);
  const values=Object.fromEntries(tool.fields.map(([name])=>{
    const value=String(input[name]??'').trim();
    const n=Number(value.replace(',','.'));
    const signed=name==='pka'||name==='pksp';
    if(!value||!Number.isFinite(n)||!signed&&(n<0||n===0&&!zeroAllowed.has(name))) throw Error('Renseigne tous les champs avec des valeurs valides.');
    return [name,n];
  }));
  return tool.compute(values);
}
