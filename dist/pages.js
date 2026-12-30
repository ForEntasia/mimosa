import {icon} from './icons.js';
import {keyboard} from './clavier.js';
import {step} from './parcours.js';

// Ce que contient une page, d’après ses objets. Une page mélangée a plusieurs étiquettes.
export function pageKinds(page,subjects={}) {
  const kinds=[],add=(id,name,glyph)=>{if(!kinds.some(k=>k.id===id)) kinds.push({id,name,glyph});},{atoms,items}=page.document;
  if(atoms.length) add('structure','Molécules','hex');
  for(const {mount} of items) if(mount) {
    if(mount.domain==='chemistry') add('chemistryMounts','Montage de chimie','fragment');
    else add(mount.subject??'general',subjects[mount.subject]??'Montage','physics');
  }
  // Les flèches et les textes d’une réaction accompagnent les molécules.
  if(!atoms.length&&items.some(i=>!i.mount)) add('draw','Dessin','shape');
  if(page.schema?.objets?.length) add('course','Schéma de cours','insertModel');
  return kinds;
}
// Atelier où l’on arrive : même famille que ce qui est déjà sur la page ?
export function mixesPage(kinds,target) {
  const family=id=>['structure','draw'].includes(id)?'drawing':id;
  return kinds.length>0&&!kinds.some(kind=>family(kind.id)===family(target));
}
export function movePage(pages,from,to) {
  if(from===to||from<0||to<0||from>=pages.length||to>=pages.length) return false;
  pages.splice(to,0,...pages.splice(from,1));
  return true;
}

// Mêmes gestes sur un onglet et sur une vignette : glisser, double-clic, clic droit.
export function createPageGestures({pages,rename,duplicate,remove,reorder}) {
  const menu=document.createElement('div');menu.id='pageMenu';menu.className='screen-pop';menu.hidden=true;
  let back=null,moving=null;
  function close(focus=false) {if(menu.hidden) return;menu.hidden=true;if(focus) back?.focus();back=null;}
  function open(node,page,x,y) {
    const list=pages(),index=list.indexOf(page);
    const entries=[['Renommer…',()=>rename(page,node)],['Dupliquer',()=>duplicate(page),list.length<40],
      ['Déplacer à gauche',()=>reorder(index,index-1),index>0],['Déplacer à droite',()=>reorder(index,index+1),index<list.length-1],
      ['Supprimer…',()=>remove(page),list.length>1]];
    menu.replaceChildren(...entries.map(([name,action,enabled=true])=>{
      const button=document.createElement('button');button.type='button';button.textContent=name;button.disabled=!enabled;
      button.onclick=()=>{close(true);action();};return button;
    }));
    // Dans une fenêtre ouverte, le menu doit en faire partie pour rester au-dessus.
    (node.closest('dialog[open]')??document.body).append(menu);
    back=node;menu.hidden=false;
    menu.style.left=Math.round(Math.max(6,Math.min(x,innerWidth-menu.offsetWidth-6)))+'px';
    menu.style.top=Math.round(Math.max(6,Math.min(y,innerHeight-menu.offsetHeight-6)))+'px';
    menu.querySelector('button:enabled').focus();
  }
  menu.onkeydown=e=>{
    const next=step(e,[...menu.querySelectorAll('button:enabled')],e.target);
    if(next) {e.preventDefault();e.stopPropagation();next.focus();}
    // Échap ferme le menu seul, pas la fenêtre qui l’entoure.
    if(e.key==='Escape') {e.preventDefault();e.stopPropagation();close(true);}
  };
  document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)) close();},true);
  keyboard.window({project:true,open:()=>menu.hidden===false,close:()=>close(true)});
  return function bind(node,page) {
    node.draggable=true;
    node.addEventListener('dblclick',e=>{e.preventDefault();rename(page,node);});
    node.addEventListener('contextmenu',e=>{
      e.preventDefault();e.stopPropagation();
      const box=node.getBoundingClientRect();open(node,page,e.clientX||box.left,e.clientY||box.top);
    });
    node.addEventListener('keydown',e=>{if(e.key==='F2') {e.preventDefault();rename(page,node);}});
    node.addEventListener('dragstart',e=>{moving=page;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('application/x-mimosa-page',page.id);});
    node.addEventListener('dragend',()=>{moving=null;});
    node.addEventListener('dragover',e=>{if(moving&&moving!==page) {e.preventDefault();e.dataTransfer.dropEffect='move';node.classList.add('page-target');}});
    node.addEventListener('dragleave',()=>node.classList.remove('page-target'));
    node.addEventListener('drop',e=>{
      node.classList.remove('page-target');
      if(!moving) return;
      e.preventDefault();const list=pages(),from=list.indexOf(moving);moving=null;reorder(from,list.indexOf(page));
    });
  };
}
export function kindIcon(kinds) {
  const mark=document.createElement('span');mark.className='page-kind';mark.setAttribute('aria-hidden','true');
  if(kinds.length) mark.innerHTML=icon(kinds[0].glyph)+(kinds.length>1?'<b>+'+(kinds.length-1)+'</b>':'');
  return mark;
}
