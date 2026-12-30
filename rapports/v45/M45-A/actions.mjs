// Contrat de recette M45-A. Aucun effet de bord ni dépendance au DOM.
const special = {
  atom: ['element','charge','isotope','doublets'],
  bond: ['reverseBond','cycleBond','bondStyle'],
  item: ['graphicItemCommands'],
  node: ['mountConnected','mountRotate','mountAngle','mountDetach'],
  link: ['mountConnected','mountMechanicalConnection','mountOpticConnection'],
  guide: ['mountMechanicalGuide']
};

export function plan({target, selection=[], keyboard=false, native=false, busy=false,
                      mount=false, available=()=>true, protectedIds=new Set()}) {
  if(native || busy) return null;
  // La sélection effective reste provisoire jusqu’à l’exécution d’une action valide.
  const group=keyboard || (target && selection.some(o=>o.id===target.id));
  const objects=group ? selection : target ? [target] : [];
  const ids=objects.map(o=>o.id);
  if(ids.some(id=>protectedIds.has(id))) return {ids:[],actions:[],reason:'protected'};
  const common=mount
    ? ['mountCopySelection','mountOpticDuplicate','mountFocus','mountArrangeSelection','mountDelete']
    : ['copySelection','duplicateOffset','fitSelection','removeSelection'];
  const actions=ids.length
    ? [...common,...(ids.length===1 ? special[objects[0].kind]??[] : [])]
    : ['new','open','save','export','undo','redo','fit','selectAll',mount?'mountPasteSelection':'pasteFromMenu'];
  return {ids,actions:actions.map(id=>({id,enabled:available(id,ids)}))};
}
