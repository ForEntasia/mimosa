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
  yield:{title:'Rendement',fields:[['actual','Quantité obtenue'],['expected','Quantité théorique, dans la même unité']],
    compute:({actual,expected})=>['Rendement apparent (%)',100*actual/expected]}
};
export function labResult(key,input) {
  const tool=labTools[key];
  const zeroAllowed=new Set(['absorbance','spot','actual','target','equivalence']);
  const values=Object.fromEntries(tool.fields.map(([name])=>{
    const value=String(input[name]??'').trim();
    const n=Number(value.replace(',','.'));
    if(!value||!Number.isFinite(n)||n<0||n===0&&!zeroAllowed.has(name)) throw Error('Renseigne tous les champs avec des valeurs valides.');
    return [name,n];
  }));
  return tool.compute(values);
}
