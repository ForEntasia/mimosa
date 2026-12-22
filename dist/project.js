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
  const pages=input.pages.map(page=>{
    if(!page||typeof page.id!=='string'||!page.id||page.id.length>96||ids.has(page.id)||!Object.hasOwn(paperSizes,page.paper)||
      !['portrait','landscape'].includes(page.orientation)||!Number.isFinite(page.margin)||page.margin<0||page.margin>45) {
      throw Error('Mise en page Mimosa invalide.');
    }
    if(page.schema!=null&&(typeof page.schema!=='object'||!Array.isArray(page.schema.objets)||page.schema.objets.length>50000)) {
      throw Error('Schéma de cours illisible dans ce projet.');
    }
    ids.add(page.id);
    return {...page,document:validateDoc(page.document)};
  });
  return {format:input.format,version:1,pages,active:ids.has(input.active)?input.active:pages[0].id};
}

// Une seule copie précédente, indépendante des versions nommées par l’utilisateur.
export function projectStorage(storage,key) {
  const backup=key+'-backup';
  let raw=storage.getItem(key),project=null,blocked=false;
  if(raw!==null) {
    try { project=validateProject(JSON.parse(raw)); }
    catch { blocked=true; }
  }
  return {
    project,
    get blocked() { return blocked; },
    get original() { return raw; },
    hasBackup() { return storage.getItem(backup)!==null; },
    recover() { return validateProject(JSON.parse(storage.getItem(backup))); },
    save(current,replaceDamaged=false) {
      if(blocked&&!replaceDamaged) throw Error('Sauvegarde illisible conservée.');
      if(storage.getItem(key)!==raw) throw Error('Projet modifié dans une autre fenêtre.');
      const next=JSON.stringify(current);
      if(next===raw) return;
      // Écrire en priorité le projet courant. Un quota serré peut empêcher
      // la copie secondaire sans invalider la sauvegarde principale.
      storage.setItem(key,next);
      if(raw!==null&&!blocked) {
        try { storage.setItem(backup,raw); } catch {}
      }
      raw=next;
      blocked=false;
    }
  };
}
