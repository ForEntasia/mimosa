import {describeObjects} from './objets.js';

// Un seul ordre pour toutes les actions du projet, quelle que soit la page ou l’atelier.
// Le journal retient où l’action a eu lieu. Les états restent rangés avec leur page ou leur schéma de cours.
export function createJournal(limit=200) {
  let done=[],undone=[];
  const same=(page,kind)=>entry=>entry.page===page&&(!kind||entry.kind===kind);
  return {
    add(entry) {done.push(entry);undone=[];if(done.length>limit) done.shift();},
    // L’état le plus ancien d’une page a été oublié : son entrée part avec lui.
    trim(page,kind) {const i=done.findIndex(same(page,kind));if(i>=0) done.splice(i,1);},
    forget(page,kind) {const match=same(page,kind);done=done.filter(e=>!match(e));undone=undone.filter(e=>!match(e));},
    clear(list=[]) {done=[...list];undone=[];},
    next:redo=>(redo?undone:done).at(-1),
    move(redo) {const entry=(redo?undone:done).pop();if(entry) (redo?done:undone).push(entry);return entry;},
    list:redo=>[...(redo?undone:done)].reverse(),
    // Rang d’une entrée parmi celles de sa page : 0 est la plus récente.
    rank:(entry,redo)=>{const row=(redo?undone:done).filter(same(entry.page,entry.kind));return row.length-1-row.indexOf(entry);}
  };
}

const place=new Set(['x','y']),turned=new Set(['x','y','angle']);
const plural=(count,name)=>count>1?count+' objets':name;
// Une phrase courte pour l’action qui mène d’un dessin à l’autre.
export function describeChange(before,after,names) {
  if(before.title!==after.title&&before.atoms===after.atoms) return 'renommer la page';
  const map=doc=>new Map(describeObjects(doc,names).map(row=>[row.id,row]));
  const a=map(before),b=map(after),added=[],removed=[],changed=[],keys=new Set();
  for(const [id,row] of b) {
    const old=a.get(id);
    if(!old) {added.push(row);continue;}
    const fields=Object.keys(row).filter(key=>JSON.stringify(row[key])!==JSON.stringify(old[key]));
    if(fields.length) {changed.push(row);fields.forEach(key=>keys.add(key));}
  }
  for(const [id,row] of a) if(!b.has(id)) removed.push(row);
  const label=row=>row.kind+(row.name&&row.name.length<=24&&row.type==='pièce'?' '+row.name:'');
  const solid=list=>list.filter(row=>row.type!=='liaison'),only=set=>[...keys].every(key=>set.has(key));
  if(added.length&&!solid(removed).length) {
    const main=solid(added);
    return main.length?'poser '+plural(main.length,label(main[0])):added.some(row=>row.home!=='structure')?'relier':'tracer une liaison';
  }
  if(removed.length&&!solid(added).length) {const main=solid(removed);return 'supprimer '+(main.length?plural(main.length,label(main[0])):plural(removed.length,'une liaison'));}
  if(added.length||removed.length) return 'remplacer '+plural(solid(removed).length||removed.length,label(removed[0]));
  if(!changed.length) return before.title!==after.title?'renommer la page':'modifier la feuille';
  // Les fils suivent leurs pièces : nommer ce qui a vraiment bougé.
  const main=solid(changed).length?solid(changed):changed,what=plural(main.length,label(main[0]));
  if(only(place)) return 'déplacer '+what;
  if(only(turned)) return 'tourner '+what;
  if(keys.has('color')&&only(new Set(['color','propre']))) return 'changer la couleur de '+what;
  if(only(new Set(['name','propre']))&&keys.has('name')) return 'renommer '+what;
  if(only(new Set(['group','propre']))&&keys.has('group')) return main.some(row=>row.group)?'grouper '+what:'dégrouper '+what;
  if(only(new Set(['size','x','y','propre']))&&keys.has('size')) return 'redimensionner '+what;
  return 'modifier '+what;
}
