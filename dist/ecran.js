import {icon} from './icons.js';
import {commandName,keyLabel} from './commandes.js';
import {keyboard} from './clavier.js';

// L’écran simplifié : une barre en haut, les outils à gauche, une bibliothèque, les réglages à droite.
// Les commandes d’origine gardent leur identifiant. Chacune n’est montrée qu’à un seul endroit.
const key='mimosa-ecran';
const elsewhere={
  Fichier:/^(Enregistrer$)/,
  'Édition':/^(Annuler|Rétablir|Dupliquer|Supprimer|Sélection par rectangle|Sélection au lasso|Sélection polygonale|Sélection \/ déplacement|Gomme|Sélectionner un élément|Rechercher une commande|Modifier…)/,
  Affichage:/^(Mode (simple|complet)|Voir tous|Inspecteur|Panneau des|Zoom (avant|arrière)|Avant$|Arrière$|100 %|(✓ )?(Objets et modèles|Réglages)$)/,
  'Insérer':/^(Dessin normal|Dessin continu|Chaîne carbonée|Déplacement du plan|Doublets$|Charges formelles|Flèche de réaction|Séparateur|Correspondance atomique|Texte libre|Relier les éléments|Légende fléchée|Bibliothèque de|Rechercher|Enregistrer la sélection|Insérer (le modèle|une forme)|Ouvrir (cette discipline|le schéma choisi)|Cycles$|Groupements|Stéréochimie$|Réactions et voies)/,
  Calculer:/^(Banque de réactions|Exemples organiques|Autres accès|Paramétrer une étude|Résultats et hypothèses|Exporter les données)/,
  Aide:/^Rechercher une commande/
};
export function placeEntries(title,entries) {
  const skip=elsewhere[title];
  return entries.filter(entry=>entry&&!skip?.test(entry[0])).map(entry=>Array.isArray(entry[1])?[entry[0],placeEntries(title,entry[1])]:entry)
    .filter(entry=>!Array.isArray(entry[1])||entry[1].length);
}
export function commandTree(entries,run,filter='') {
  const box=document.createElement('div'),term=filter.toLowerCase();box.className='command-tree';
  for(const [name,action,shortcut] of entries) {
    if(Array.isArray(action)) {
      const inner=commandTree(action,run,name.toLowerCase().includes(term)?'':filter);
      if(!inner.children.length) continue;
      const group=document.createElement('details'),head=document.createElement('summary');
      head.textContent=name;group.open=Boolean(term);group.append(head,inner);box.append(group);continue;
    }
    if(term&&!name.toLowerCase().includes(term)) continue;
    const button=document.createElement('button');button.type='button';button.textContent=commandName(name);
    if(shortcut) {const hint=document.createElement('kbd');hint.textContent=keyLabel.of(shortcut);button.append(hint);}
    button.onclick=()=>run(action);box.append(button);
  }
  return box;
}

export function createScreen(api) {
  const {byId:$}=api;
  const wide=window.matchMedia?.('(min-width:700px)');
  if(!wide||!document.createElement('div').showPopover) return {active:false,update(){},right:false,symbols:false};
  let wanted=true;
  try {wanted=localStorage.getItem(key)!=='complet';} catch {}
  const make=(tag,id,label)=>{
    const node=document.createElement(tag);node.id=id;if(label) node.setAttribute('aria-label',label);return node;
  };
  const top=make('header','screenTop','Barre principale'),rail=make('nav','screenRail','Outils');
  const strip=make('div','screenStrip','Options de l’outil'),side=make('aside','screenSide','Bibliothèque et calculs');
  const library=make('section','screenLibrary'),calculs=make('section','screenCalculs','Calculs');
  const actions=make('section','screenActions','Modifier');
  const store=make('div','screenStore');store.hidden=true;store.append(actions);
  side.append(library,calculs,store);side.hidden=true;calculs.hidden=true;
  const button=(id,text,action,glyph)=>{
    const node=document.createElement('button');node.type='button';node.id=id;
    if(glyph) node.innerHTML=icon(glyph);
    node.append(text);node.onclick=action;return node;
  };
  const space=document.createElement('span');space.className='screen-space';
  const atelier=button('screenAtelier','',()=>pop(ateliers,atelier)),menu=button('screenMenu','Menu',()=>pop(menus,menu));
  const undo=button('screenUndo','Annuler',()=>$('undo').click(),'undo'),redo=button('screenRedo','Rétablir',()=>$('redo').click(),'redo');
  const find=button('screenFind','Rechercher',api.palette,'magnifier'),save=button('screenSave','Enregistrer',()=>$('save').click(),'save');
  save.className='primary';
  const ateliers=make('div','screenAteliers','Ateliers'),menus=make('div','screenMenus','Menu'),more=make('div','screenMore','Autres outils');
  for(const panel of [ateliers,menus,more]) {panel.className='screen-pop';panel.hidden=true;}
  top.append(atelier,space,undo,redo,find,save,menu);

  // Un emplacement vide marque la place d’origine : l’écran complet se reconstruit à l’identique.
  const moved=[];
  function move(node,target) {
    const mark=document.createComment('place');
    node.before(mark);moved.push([node,mark]);target.append(node);
  }
  function closePops() {
    for(const [panel,trigger] of [[ateliers,atelier],[menus,menu],[more,rail.querySelector('[data-id=more]')]]) {panel.hidden=true;trigger?.setAttribute('aria-expanded','false');}
  }
  function run(action) {
    closePops();
    try {action();} catch(error) {api.showError(error);}
  }
  function pop(panel,trigger) {
    const open=panel.hidden;closePops();
    if(!open) return;
    if(panel===ateliers) {
      panel.replaceChildren(...api.workshops().map(([name,list])=>{
        const column=document.createElement('div'),head=document.createElement('b');head.textContent=name;column.append(head);
        for(const [label,id] of list) {
          const go=document.createElement('button');go.type='button';go.textContent=label;go.dataset.workshop=id;
          go.setAttribute('aria-pressed',String(label===api.workshop()[1]));
          go.onclick=()=>{closePops();run(()=>api.go(id));atelier.focus();};column.append(go);
        }
        return column;
      }));
    } else if(panel===more) panel.replaceChildren(commandTree(api.moreTools(),run));
    else {
      const list=api.menus(),names=['Fichier','Édition','Affichage','Pages','Aide'];
      if(api.course()) names.splice(2,0,'Modifier');
      panel.replaceChildren(commandTree(names.map(name=>{
        const entries=placeEntries(name,list.find(([title])=>title===name)?.[1]??[]);
        entries.push(...api.extras(name));
        return [name,entries];
      }),run));
      for(const group of panel.querySelectorAll('.command-tree>details')) group.name=group.parentElement.parentElement===panel?'menu':'';
    }
    panel.hidden=false;trigger.setAttribute('aria-expanded','true');
    panel.querySelector('button,summary')?.focus();
  }
  const screen={
    undoButtons:[undo,redo],
    active:false,right:false,pinned:false,library:null,
    get symbols() {return !side.hidden&&!library.hidden&&Boolean(screen.library?.native);},
    entries:name=>[...placeEntries(name,api.menus().find(([title])=>title===name)?.[1]??[]),...api.extras(name)],
    run,
    openSide(which) {
      side.hidden=!which;library.hidden=which!=='library';calculs.hidden=which!=='calculs';
      if(which==='calculs') showCalculs();
      if(which==='library'&&!screen.library.started) {screen.library.started=true;api.warm();screen.library.show(api.libraryStart());}
      paint();api.sync();
    },
    openLibrary(options) {
      if(!screen.active) return false;
      screen.openSide('library');screen.library.show(options);screen.library.search.focus();return true;
    },
    pin(on=!screen.pinned) {screen.pinned=on;refresh();},
    set(on) {
      wanted=on;try {localStorage.setItem(key,on?'simple':'complet');} catch {}
      apply();
    },
    update() {if(screen.active&&!pending) {pending=true;requestAnimationFrame(refresh);}}
  };
  let pending=false,lastRight='',lastPlace='';
  function showCalculs() {
    const title=document.createElement('div'),h=document.createElement('h2'),shut=document.createElement('button');
    title.className='library-head';h.textContent='Calculer';shut.type='button';shut.textContent='Fermer';shut.onclick=()=>screen.openSide('');
    title.append(h,shut);
    const optics=$('opticalTools'),entries=screen.entries('Calculer'),studies=api.studies?.(entries);
    calcState=studies?JSON.stringify(studies.map(g=>g.list.map(s=>s.name+s.why))):'';
    calculs.replaceChildren(title,studies?studyTree(studies):commandTree(entries,run),optics);
  }
  let calcState='';
  // Les études qui conviennent au circuit d’abord. Une étude grise dit ce qui lui manque.
  function studyTree(groups) {
    const box=document.createElement('div');box.className='command-tree study-tree';
    for(const {name,list} of groups) {
      const head=document.createElement('h3');head.textContent=name;box.append(head);
      for(const study of list) {
        const node=commandTree([[study.name,study.action]],run).firstElementChild;box.append(node);
        if(!study.why) continue;
        const why=document.createElement('small');why.id='why'+box.children.length;why.textContent=study.why;
        node.setAttribute('aria-disabled','true');node.setAttribute('aria-describedby',why.id);node.onclick=()=>api.tell(study.why);box.append(why);
      }
    }
    return box;
  }
  function paint() {
    const course=api.course(),tools=api.tools();
    const base=[['insert','Insérer','plus',()=>screen.openSide(side.hidden||library.hidden?'library':''),!side.hidden&&!library.hidden]];
    const end=[['calculs','Calculer','scan',()=>screen.openSide(side.hidden||calculs.hidden?'calculs':''),!side.hidden&&!calculs.hidden],
      ['settings','Réglages','sliders',()=>screen.pin(!screen.right),screen.right]];
    const rows=[...base,...tools,['more','Autres outils','select',null,!more.hidden||api.moreActive()],...end],same=rail.children.length===rows.length&&rows.every((row,i)=>rail.children[i].dataset.id===row[0]);
    if(!same) rail.replaceChildren(...rows.map(([id,name,glyph])=>{
      const node=button('',name,null,glyph);node.removeAttribute('id');node.dataset.id=id;return node;
    }));
    rows.forEach(([id,name,,action,pressed,title],i)=>{
      const node=rail.children[i];node.onclick=id==='more'?()=>pop(more,node):()=>{run(action);screen.update();};
      node.setAttribute('aria-pressed',String(Boolean(pressed)));node.title=title??name;
      node.classList.toggle('primary',id==='insert');
    });
  }
  function refresh() {
    pending=false;
    if(!screen.active) return;
    const [family,name]=api.workshop(),place=family+name;
    atelier.replaceChildren(family+' · '+name+' ▾');
    if(place!==lastPlace) {
      lastPlace=place;screen.pinned=false;closePops();
      if(!side.hidden) {
        if(!calculs.hidden) showCalculs();
        else if(!screen.hold) screen.library.show(api.libraryStart());
      }
    }
    screen.hold=false;
    // Le circuit a changé : trier de nouveau, sans perdre la place du clavier.
    if(!side.hidden&&!calculs.hidden&&calcState) {
      const studies=api.studies?.(screen.entries('Calculer'));
      if(studies&&JSON.stringify(studies.map(g=>g.list.map(s=>s.name+s.why)))!==calcState) {
        const label=calculs.contains(document.activeElement)?document.activeElement.textContent:null,top=calculs.scrollTop;
        showCalculs();calculs.scrollTop=top;
        if(label) [...calculs.querySelectorAll('button')].find(b=>b.textContent===label)?.focus();
      }
    }
    undo.disabled=$('undo').disabled;redo.disabled=$('redo').disabled;
    const options=api.options();
    for(const [node,shown] of options) node.classList.toggle('strip-off',!shown);
    strip.hidden=!options.some(([node,shown])=>shown&&!node.hidden);
    screen.right=screen.pinned||api.selected()>0;
    const state=String(screen.right)+api.course();
    if(state!==lastRight) {lastRight=state;api.sync();}
    if(screen.right&&!api.course()) {
      const host=api.panel();
      if(actions.parentElement!==host) host.append(actions);
      const signature=JSON.stringify([place,api.selected()>0,api.extras('Modifier').map(row=>row[0])]);
      if(actions.dataset.state!==signature) {
        const opened=new Set([...actions.querySelectorAll('details[open]>summary')].map(s=>s.textContent));
        actions.dataset.state=signature;
        const head=document.createElement('h2');head.textContent='Modifier';
        const quick=api.selected()>0?api.quick():[];
        actions.querySelector('.command-tree')?.remove();actions.querySelector('h2')?.remove();
        actions.prepend(head,commandTree([...quick,...screen.entries('Modifier')],run));
        for(const group of actions.querySelectorAll('details')) if(opened.has(group.firstElementChild.textContent)) group.open=true;
      }
    }
    // Un bouton du panneau disparaît si « Modifier » propose déjà la même commande.
    if(screen.right&&!api.course()) {
      const plain=text=>text.trim().replace(/…$/,'').toLowerCase();
      const known=new Set([...actions.querySelectorAll('.command-tree button')].map(b=>plain(b.firstChild.textContent)));
      for(const node of api.panel().querySelectorAll('button')) if(!actions.contains(node)&&!node.closest('#mountInspectActions')) node.classList.toggle('screen-twin',known.has(plain(node.textContent)));
    }
    paint();
  }
  function apply() {
    const on=wanted&&wide.matches;
    if(on===screen.active) return;
    screen.active=on;document.body.classList.toggle('ecran',on);
    if(on) {
      document.querySelector('.studio-header').before(top,rail,side,strip,ateliers,menus,more);
      move($('title'),top);move($('saved'),top);space.before($('title'),$('saved'));
      for(const [node] of api.options()) move(node,strip);
      move($('symbolPanel'),library);
      const detail=make('div','libraryDetail');library.append(detail);
      move($('mountTemplateDetails'),detail);move($('mountUseTemplate'),detail);detail.prepend($('mountUseTemplate'));
      move($('opticalTools'),calculs);move($('objectColors'),actions);
      if(!screen.library) screen.library=api.makeLibrary(library,{panel:$('symbolPanel'),detail},()=>{screen.openSide('');});
      else {const old=library.querySelector('.library-list');old.before($('symbolPanel'),detail);}
      lastPlace=lastRight='';
    } else {
      closePops();side.hidden=true;screen.right=screen.pinned=false;store.append(actions);
      while(moved.length) {const [node,mark]=moved.pop();node.classList.remove('strip-off');mark.replaceWith(node);}
      $('libraryDetail')?.remove();delete actions.dataset.state;
      top.remove();rail.remove();side.remove();strip.remove();ateliers.remove();menus.remove();more.remove();
    }
    api.sync();refresh();
  }
  wide.addEventListener('change',apply);
  document.addEventListener('pointerdown',e=>{
    if(screen.active&&!e.target.closest?.('.screen-pop,#screenAtelier,#screenMenu,[data-id=more]')) closePops();
  },true);
  window.addEventListener('blur',()=>{if(screen.active&&document.activeElement?.tagName==='IFRAME') closePops();});
  const popped=()=>!screen.active?null:!ateliers.hidden?atelier:!menus.hidden?menu:!more.hidden?rail.querySelector('[data-id=more]'):null;
  keyboard.window({project:true,open:popped,close() {const trigger=popped();closePops();trigger.focus();}});
  keyboard.window({sheet:true,open:e=>screen.active&&side.contains(e.target),close() {screen.openSide('');rail.firstElementChild.focus();}});
  screen.start=apply;
  return screen;
}
