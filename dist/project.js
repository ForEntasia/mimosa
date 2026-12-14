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
    throw Error('Projet Orbital invalide ou contenant plus de 40 pages.');
  }
  const ids=new Set();
  const pages=input.pages.map(page=>{
    if(!page||typeof page.id!=='string'||!page.id||page.id.length>96||ids.has(page.id)||!Object.hasOwn(paperSizes,page.paper)||
      !['portrait','landscape'].includes(page.orientation)||!Number.isFinite(page.margin)||page.margin<0||page.margin>45) {
      throw Error('Mise en page Orbital invalide.');
    }
    ids.add(page.id);
    return {...page,document:validateDoc(page.document)};
  });
  return {format:input.format,version:1,pages,active:ids.has(input.active)?input.active:pages[0].id};
}
