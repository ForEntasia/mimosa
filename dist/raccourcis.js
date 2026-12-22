// Les commandes gardent leur lettre d’origine comme identifiant interne.
// Une lettre choisie par la personne est traduite avant d’atteindre l’atelier.
const storageKey='mimosa-raccourcis-v1';
export const mountKeys=[
  ['v','Sélectionner'],['h','Déplacer la feuille'],['t','Légende fléchée'],['f','Cadrer la sélection'],['w','Relier'],
  ['r','Tourner de 30°'],['e','Modifier la légende'],['d','Dupliquer'],['j','Insérer une jonction','electric']
];
export function createShortcuts(storage,sets) {
  let custom={};
  try {
    const saved=JSON.parse(storage.getItem(storageKey)??'{}');
    for(const [scope,rows] of Object.entries(sets)) {
      const wanted=saved?.[scope];
      if(!wanted||typeof wanted!=='object') continue;
      try {custom[scope]=check(rows,wanted);} catch {}
    }
  } catch {}
  function check(rows,wanted) {
    const used=new Map(),result={};
    for(const [key,name] of rows) {
      const letter=String(wanted[key]??key).trim().toLowerCase();
      if(!/^[a-z0-9]$/.test(letter)) throw Error('« '+name+' » : choisis une lettre de A à Z ou un chiffre.');
      if(used.has(letter)) throw Error('La touche '+letter.toUpperCase()+' est déjà prise par « '+used.get(letter)+' ». Choisis-en une autre pour « '+name+' ».');
      used.set(letter,name);
      if(letter!==key) result[key]=letter;
    }
    return result;
  }
  const label=(scope,key)=>(custom[scope]?.[key.toLowerCase()]??key).toUpperCase();
  return {
    label,
    rows:(scope,subject)=>sets[scope].filter(([,,only])=>!subject||!only||only===subject).map(([key,name])=>({key,name,letter:label(scope,key)})),
    // Une touche libérée ne fait plus rien ; les touches étrangères passent telles quelles.
    canonical(scope,typed) {
      const row=sets[scope].find(([key])=>label(scope,key).toLowerCase()===typed);
      return row?row[0]:sets[scope].some(([key])=>key===typed)?'':typed;
    },
    save(scope,wanted) {
      const next={...custom,[scope]:check(sets[scope],wanted)};
      custom=next;
      try {storage.setItem(storageKey,JSON.stringify(next));return true;} catch {return false;}
    }
  };
}
