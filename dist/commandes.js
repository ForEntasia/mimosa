import {foldSymbol} from './symbolindex.js';
import {commandEntry} from './registre.js';

const vocabulary=[
  ['Bilan de réaction',['Bilan stœchiométrique','Calculateur de réaction','Bilan et réactif limitant'],'reaction'],
  ['Étape de mécanisme',['Mécanisme local','Calculer une étape de mécanisme','Produit de l’étape électronique']],
  ['Vue 3D',['Aperçu spatial','Aperçu spatial et VSEPR','Modèles VSEPR','Aperçu spatial et modèles VSEPR'],'spatial'],
  ['Ouvrir',['Ouvrir / Importer','Importer une structure','Ouvrir ou importer un document','Importer'],'open','folder','Ctrl+O'],
  ['Enregistrer le projet',['Enregistrer','Télécharger le projet']],
  ['Préférences',['Préférences de dessin','Préférences du plan de travail'],'settings','gear'],
  ['Rechercher une commande',['Chercher une commande','Palette de commandes'],'palette','magnifier','Ctrl+K'],
  ['Transformer la structure',[],'commands','transform'],
  ['Bode et échelon',['Diagramme de Bode'],'mountBode'],
  ['Condensateur',['condo']],['Bobine',['self']],['Lampe',['ampoule']],
  ['Banque de réactions',['Toutes les fiches']],
  ['Exemples organiques',['Bibliothèque de réactions organiques']]
];
export const keyLabel={of:key=>key};
const names=new Map();
for(const entry of vocabulary) for(const key of [entry[0],...entry[1]]) names.set(key,entry);

export function commandName(label) {
  const end=label.endsWith('…')?'…':'',key=end?label.slice(0,-1):label;
  return (names.get(key)?.[0]??key)+end;
}
export function labelToolbar(byId) {
  for(const [name,,id,image,key] of vocabulary) {
    if(!id) continue;
    const button=byId(id);
    button.title=name+(key?' ('+key+')':'');
    button.setAttribute('aria-label',name);
    if(image) button.dataset.icon=image;
    if(['open','reaction','spatial'].includes(id)) button.textContent=name;
    if(id==='mountBode') button.textContent=name+'…';
  }
}
export function commandRecord(label,atelier,path,action,shortcut='',words='',enabled=()=>true) {
  const raw=label.replace(/…$/,''),[name,aliases,,image,key]=names.get(raw)??[raw,[]];
  const title=foldSymbol(name),known=commandEntry(raw);
  return {id:known?.key??'',name,label,atelier,path,action,shortcut:shortcut||key||'',image,enabled,title,aliases:aliases.map(foldSymbol),
    terms:foldSymbol([name,...aliases,words,known?.words??'',path,atelier,shortcut||key].join(' '))};
}
export function menuRecords(groups,atelier,skip) {
  const rows=[];
  function walk(entries,path) {
    for(const entry of entries) {
      if(!entry) continue;
      const [name,action,key]=entry;
      if(Array.isArray(action)) walk(action,[...path,name]);
      else if(action!==skip) rows.push(commandRecord(name,atelier,path.join(' › '),action,key&&keyLabel.of(key,atelier)));
    }
  }
  walk(groups,[]);
  return rows;
}

function near(a,b) {
  if(a.length<4||Math.abs(a.length-b.length)>1) return false;
  let i=0;
  while(i<a.length&&a[i]===b[i]) i++;
  if(a.length!==b.length) return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);
  return a.slice(i+1)===b.slice(i+1)||
    (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}
export function withoutRepeats(rows) {
  const seen=new Set();
  return rows.filter(row=>{
    if(['Symboles','Modèles'].includes(row.path)) return true;
    const key=row.name+'|'+row.path;
    return !seen.has(key)&&seen.add(key);
  });
}
export function searchCommands(records,query) {
  const text=foldSymbol(query),terms=text.split(' '),rank=[[],[],[],[],[]];
  for(const row of records) {
    if(!row.enabled()) continue;
    if(!text||row.title===text||row.aliases.includes(text)) rank[0].push(row);
    else if(row.title.startsWith(text)) rank[1].push(row);
    else if(row.title.includes(text)) rank[2].push(row);
    else if(terms.every(t=>row.terms.includes(t))) rank[3].push(row);
    else if(terms.every(t=>row.terms.includes(t)||row.title.split(' ').some(w=>near(t,w)))) rank[4].push(row);
  }
  return rank.slice(0,4).some(group=>group.length)?rank.slice(0,4).flat():rank[4];
}

function menuFilter(label,rows) {
  const box=document.createElement('div'),field=document.createElement('input');
  box.className='menu-filter';field.type='search';field.placeholder='Filtrer';field.setAttribute('aria-label','Filtrer '+label);
  field.oninput=()=>{
    const text=foldSymbol(field.value);
    for(const row of rows) row.hidden=!foldSymbol(row.textContent).includes(text);
  };
  box.append(field);return box;
}
export function renderMenus(root,expandedMenu,studioMenuGroups,showError) {
  const close=()=>expandedMenu(root)?.click();
  function menuButton(label,action,top=false,shortcut='',reason='',blocked=true) {
    const frame=document.createElement('div'),button=document.createElement('button');
    button.type='button';button.textContent=Array.isArray(action)?label:commandName(label);frame.append(button);
    if(!Array.isArray(action)) {
      if(shortcut) {
        const hint=document.createElement('kbd');hint.textContent=keyLabel.of(shortcut);button.append(hint);
      }
      if(reason) {
        const why=document.createElement('small');why.textContent=reason;button.append(why);
        if(blocked) {button.setAttribute('aria-disabled','true');button.onclick=()=>showError(Error(reason));return frame;}
      }
      button.onclick=()=>{close();try {action();}catch(error) {showError(error);}};
      return frame;
    }
    frame.className=top?'menu-root':'menu-branch';
    button.setAttribute('aria-expanded','false');
    const panel=document.createElement('div');
    panel.className='menu-panel';panel.hidden=true;
    button.onclick=()=>{
      const open=panel.hidden;
      for(const sibling of frame.parentElement.children) {
        if(sibling===frame) continue;
        const trigger=sibling.firstElementChild,sub=sibling.lastElementChild;
        if(trigger?.getAttribute('aria-expanded')==='true') {
          trigger.setAttribute('aria-expanded','false');sub.hidden=true;
        }
      }
      panel.hidden=!open;button.setAttribute('aria-expanded',String(open));
      if(open) {
        const entries=top?studioMenuGroups().find(([name])=>name===label)?.[1]??[]:action;
        const rows=entries.map(entry=>{
          if(entry&&!entry[1]) {const note=document.createElement('p');note.className='menu-note';note.textContent=entry[0];return note;}
          if(entry) return menuButton(entry[0],entry[1],false,entry[2],entry[3],entry[4]);
          return document.createElement('hr');
        });
        panel.replaceChildren(...rows);
        if(!top&&rows.length>12) panel.prepend(menuFilter(label,rows));
        if(top) {
          const rect=button.getBoundingClientRect();
          panel.style.top=rect.bottom+'px';
          panel.style.left=Math.max(4,Math.min(rect.left,innerWidth-panel.offsetWidth-5))+'px';
          panel.style.maxHeight=Math.max(100,window.innerHeight-rect.bottom-8)+'px';
        } else {
          button.scrollIntoView?.({block:'nearest'});
        }
      }
    };
    button.onkeydown=e=>{
      if(e.key==='ArrowDown'||e.key==='ArrowRight'&&!top) {
        e.preventDefault();e.stopPropagation();
        if(panel.hidden) button.click();
        panel.querySelector('button')?.focus();
      }
    };
    frame.append(panel);
    return frame;
  }
  root.replaceChildren(...studioMenuGroups().map(([label,entries])=>menuButton(label,entries,true)));
}
