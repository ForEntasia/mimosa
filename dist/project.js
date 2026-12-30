import {unknownFields} from './objets.js';
import {blank,uid,validateDoc} from './model.js';
export const paperSizes={A4:[210,297],A3:[297,420],Letter:[215.9,279.4]};
export function newPage(document=blank()) {
  return {id:uid(),paper:'A4',orientation:'portrait',margin:12,document};
}
export function newProject(document=blank()) {
  const page=newPage(document);
  return {format:'orbital-project',version:1,active:page.id,pages:[page]};
}
export function pageSize(page) {
  const size=paperSizes[page.paper];
  return page.orientation==='landscape'?[size[1],size[0]]:size;
}
export function validateProject(input) {
  if(input?.format!=='orbital-project'||input.version!==1||!Array.isArray(input.pages)||input.pages.length<1||input.pages.length>40) {
    throw Error('Projet Mimosa invalide ou contenant plus de 40 pages.');
  }
  const ids=new Set();
  function checkPage(page) {
    if(!page||typeof page.id!=='string'||!page.id||page.id.length>96||ids.has(page.id)||!Object.hasOwn(paperSizes,page.paper)||
      !['portrait','landscape'].includes(page.orientation)||!Number.isFinite(page.margin)||page.margin<0||page.margin>45) {
      throw Error('Mise en page Mimosa invalide.');
    }
    if(page.schema!=null&&(typeof page.schema!=='object'||!Array.isArray(page.schema.objets)||page.schema.objets.length>50000)) {
      throw Error('Schéma de cours illisible dans ce projet.');
    }
    ids.add(page.id);
    return {...page,document:validateDoc(page.document)};
  }
  const pages=input.pages.map(checkPage);
  const project={...unknownFields(input,'project'),format:input.format,version:1,...(typeof input.name==='string'&&input.name.trim()?{name:input.name.trim().slice(0,96)}:{}),pages,active:ids.has(input.active)?input.active:pages[0].id};
  if(input.trash!==undefined) {
    if(!Array.isArray(input.trash)||input.trash.length>10) throw Error('Corbeille de projet invalide.');
    if(input.trash.length) project.trash=input.trash.map(entry=>{
      if(!Number.isInteger(entry?.index)||entry.index<0||entry.index>=40) throw Error('Position de page invalide.');
      return {index:entry.index,page:checkPage(entry.page)};
    });
  }
  return project;
}

export function trashPage(project) {
  const index=project.pages.findIndex(page=>page.id===project.active);
  if(index<0||project.pages.length<2) throw Error('Le projet doit garder au moins une page.');
  const [page]=project.pages.splice(index,1);
  project.trash=[{page,index},...(project.trash??[])].slice(0,10);
  project.active=project.pages[Math.max(0,index-1)].id;
}

// L’appelant active la page après avoir sauvegardé la session courante.
export function restorePage(project,id) {
  const entry=project.trash?.find(item=>item.page.id===id);
  if(!entry) throw Error('Cette page ne figure plus dans la corbeille.');
  if(project.pages.length>=40) throw Error('Limite de 40 pages atteinte.');
  project.pages.splice(Math.min(entry.index,project.pages.length),0,entry.page);
  project.trash.splice(project.trash.indexOf(entry),1);
  if(!project.trash.length) delete project.trash;
  return id;
}

// Une seule copie précédente, indépendante des versions nommées par l’utilisateur.
const plain={pack:value=>JSON.stringify(value),unpack:text=>JSON.parse(text),repack:text=>text};
export function projectStorage(storage,key,{pack,unpack,repack}=plain) {
  const backup=key+'-backup';
  let raw=storage.getItem(key),project=null,blocked=false;
  if(raw!==null) {
    try { project=validateProject(unpack(raw)); }
    catch { blocked=true; }
  }
  // Le même projet relu peut ranger ses champs autrement : ce n’est pas un changement.
  let clean=project&&pack(project);
  return {
    project,
    get blocked() { return blocked; },
    get original() { return raw; },
    hasBackup() { return storage.getItem(backup)!==null; },
    recover() { return validateProject(unpack(storage.getItem(backup))); },
    get conflict() { return storage.getItem(key)!==raw; },
    save(current,replaceDamaged=false,requireBackup=false) {
      if(blocked&&!replaceDamaged) throw Error('Sauvegarde illisible conservée.');
      if(storage.getItem(key)!==raw) throw Error('Projet modifié dans une autre fenêtre.');
      const next=pack(current);
      // Ranger les images ailleurs n’est pas un changement du projet.
      if(clean) clean=repack(clean);
      if(next===raw||next===clean&&!requireBackup) return;
      // Écrire en priorité le projet courant. Un quota serré peut empêcher
      // la copie secondaire sans invalider la sauvegarde principale.
      if(requireBackup&&raw!==null) {
        storage.setItem(backup,raw);
        if(storage.getItem(key)!==raw) throw Error('Projet modifié dans une autre fenêtre.');
      }
      storage.setItem(key,next);
      if(raw!==null&&!blocked&&!requireBackup) {
        try { storage.setItem(backup,raw); } catch {}
      }
      raw=clean=next;
      blocked=false;
    }
  };
}

// L’historique reste dans l’onglet et ne voyage pas avec le fichier partagé.
export function saveUndo(storage,key,document,history,{pack}=plain) {
  storage.removeItem(key);
  const recent=history.slice(-20);
  while(recent.length) {
    try {storage.setItem(key,pack({document,history:recent}));return;}
    catch {recent.shift();}
  }
}
export function loadUndo(storage,key,document,{unpack}=plain) {
  try {
    const saved=unpack(storage.getItem(key));
    if(saved&&Array.isArray(saved.history)&&JSON.stringify(validateDoc(saved.document))===JSON.stringify(validateDoc(document)))
      return saved.history.slice(-20).map(state=>validateDoc(state));
  } catch {}
  return [];
}
