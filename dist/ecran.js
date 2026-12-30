import {icon} from './icons.js';
import {commandName,keyLabel} from './commandes.js';
import {keyboard} from './clavier.js';

const key='mimosa-ecran',structureKey='mimosa-ecran-structure';
const elsewhere={
  Fichier:/^(Enregistrer( le projet)?$)/,
  'Édition':/^(Annuler|Rétablir|Dupliquer|Supprimer|Sélection par rectangle|Sélection au lasso|Sélection polygonale|Sélection \/ déplacement|Gomme|Sélectionner un élément|Rechercher une commande|Modifier…)/,
  Affichage:/^(Menus (courts|complets)|Voir tous|Inspecteur|Panneau des|Zoom (avant|arrière)|Avant$|Arrière$|100 %|(✓ )?(Objets et modèles|Réglages)$)/,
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
  if(!wide||!document.createElement('div').showPopover) return {active:false,ready:false,update(){},right:false,symbols:false};
  const wanted={others:true,structure:false};
  try {
    wanted.others=localStorage.getItem(key)!=='complet';
    wanted.structure=localStorage.getItem(structureKey)==='simple';
  } catch {}
  const place=()=>api.workshop()[1]==='Structure'?'structure':'others';
  const make=(tag,id,label)=>{
    const node=document.createElement(tag);node.id=id;if(label) node.setAttribute('aria-label',label);return node;
  };
  const rail=make('nav','screenRail','Outils'),strip=make('div','screenStrip','Options du montage');
  const side=make('aside','screenSide','Bibliothèque et calculs');
  const library=make('section','screenLibrary'),calculs=make('section','screenCalculs','Calculs');
  const symbols=make('div','librarySymbols'),detail=make('div','libraryDetail');
  const actions=make('section','screenActions','Modifier');
  const store=make('div','screenStore');store.hidden=true;store.append(actions);
  side.append(library,calculs,store);side.hidden=true;calculs.hidden=true;
  const more=make('div','screenMore','Autres outils');more.className='screen-pop';more.hidden=true;
  const toggle=$('libraryToggle'),options=$('drawingOptions');

  const moved=[];
  function move(node,target) {
    const mark=document.createComment('place');
    node.before(mark);moved.push([node,mark]);target.append(node);
  }
  const moreButton=()=>rail.querySelector('[data-id=more]');
  function closePops() {more.hidden=true;moreButton()?.setAttribute('aria-expanded','false');}
  function run(action) {
    closePops();
    try {action();} catch(error) {api.showError(error);}
  }
  function pop() {
    const trigger=moreButton(),open=more.hidden;closePops();
    if(!open) return;
    more.replaceChildren(commandTree(api.moreTools(),run));
    const box=trigger.getBoundingClientRect();
    more.style.left=Math.round(box.right+6)+'px';more.style.top=Math.round(Math.max(60,Math.min(box.top,innerHeight-420)))+'px';
    more.hidden=false;trigger.setAttribute('aria-expanded','true');
    more.querySelector('button,summary')?.focus();
  }
  const screen={
    active:false,ready:false,right:false,pinned:false,library:null,
    get symbols() {return !side.hidden&&!library.hidden&&Boolean(screen.library?.native);},
    get sideOpen() {return !side.hidden;},
    entries:name=>[...placeEntries(name,api.menus().find(([title])=>title===name)?.[1]??[]),...api.extras(name)],
    run,
    openSide(which) {
      if(which&&!screen.active) api.makeRoom();
      side.hidden=!which;library.hidden=which!=='library';calculs.hidden=which!=='calculs';
      if(which==='calculs') showCalculs();
      if(which==='library'&&!screen.library.started) {screen.library.started=true;api.warm();screen.library.show(api.libraryStart());}
      if(screen.active) paint();
      sync();
    },
    openLibrary(ask) {
      if(!screen.ready) return false;
      screen.openSide('library');screen.library.show(ask);screen.library.search.focus();return true;
    },
    pin(on=!screen.pinned) {screen.pinned=on;refresh();},
    set(on) {
      const scope=place();
      wanted[scope]=on;try {localStorage.setItem(scope==='structure'?structureKey:key,on?'simple':'complet');} catch {}
      apply();
    },
    follow() {if(screen.start) {apply();mark();}},
    update() {if(screen.active&&!pending) {pending=true;requestAnimationFrame(refresh);}}
  };
  function sync() {api.sync();mark();}
  function mark() {
    const open=!side.hidden&&!library.hidden||!screen.active&&api.symbolsShown();
    toggle.setAttribute('aria-expanded',String(open));
  }
  toggle.onclick=()=>{
    if(!screen.active&&api.toggleSymbols(!side.hidden)) {if(!side.hidden) screen.openSide('');else sync();return;}
    const opening=side.hidden||library.hidden;
    screen.openSide(opening?'library':'');
    if(!opening) api.focusSheet();
  };
  let pending=false,lastRight='',lastPlace='';
  let calcState='';
  function showCalculs() {
    const title=document.createElement('div'),h=document.createElement('h2'),shut=document.createElement('button');
    title.className='library-head';h.textContent='Calculer';shut.type='button';shut.textContent='Fermer';shut.onclick=()=>screen.openSide('');
    title.append(h,shut);
    const optics=$('opticalTools'),entries=screen.entries('Calculer'),studies=api.studies?.(entries);
    calcState=studies?JSON.stringify(studies.map(g=>g.list.map(s=>s.name+s.why))):'';
    calculs.replaceChildren(title,studies?studyTree(studies):commandTree(entries,run),optics);
  }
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
    const tools=api.tools();
    const end=[['calculs','Calculer','calculate',()=>screen.openSide(side.hidden||calculs.hidden?'calculs':''),!side.hidden&&!calculs.hidden],
      ['settings','Réglages','sliders',()=>screen.pin(!screen.right),screen.right]];
    const rows=[...tools,['more','Autres outils','',null,!more.hidden||api.moreActive()],...end],same=rail.children.length===rows.length&&rows.every((row,i)=>rail.children[i].dataset.id===row[0]);
    if(!same) rail.replaceChildren(...rows.map(([id,name,glyph])=>{
      const node=document.createElement('button');node.type='button';node.dataset.id=id;
      node.innerHTML=icon(glyph);node.append(name);return node;
    }));
    rows.forEach(([id,name,,action,pressed,title],i)=>{
      const node=rail.children[i];node.onclick=id==='more'?pop:()=>{run(action);screen.update();};
      node.setAttribute('aria-pressed',String(Boolean(pressed)));node.title=title??name;
    });
  }
  function refresh() {
    pending=false;
    if(!screen.active) return;
    const place=api.workshop().join('');
    if(place!==lastPlace) {
      lastPlace=place;screen.pinned=false;closePops();
      if(!side.hidden) {
        if(!calculs.hidden) showCalculs();
        else if(!screen.hold) screen.library.show(api.libraryStart());
      }
    }
    screen.hold=false;
    if(!side.hidden&&!calculs.hidden&&calcState) {
      const studies=api.studies?.(screen.entries('Calculer'));
      if(studies&&JSON.stringify(studies.map(g=>g.list.map(s=>s.name+s.why)))!==calcState) {
        const label=calculs.contains(document.activeElement)?document.activeElement.textContent:null,top=calculs.scrollTop;
        showCalculs();calculs.scrollTop=top;
        if(label) [...calculs.querySelectorAll('button')].find(b=>b.textContent===label)?.focus();
      }
    }
    const shownOptions=api.options();
    for(const [node,shown] of shownOptions) node.classList.toggle('strip-off',!shown);
    strip.hidden=!shownOptions.some(([node,shown])=>shown&&!node.hidden&&strip.contains(node));
    screen.right=screen.pinned||api.selected()>0;
    const state=String(screen.right)+api.course();
    if(state!==lastRight) {lastRight=state;sync();}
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
    if(screen.right&&!api.course()) {
      const plain=text=>text.trim().replace(/…$/,'').toLowerCase();
      const known=new Set([...actions.querySelectorAll('.command-tree button')].map(b=>plain(b.firstChild.textContent)));
      for(const node of api.panel().querySelectorAll('button')) if(!actions.contains(node)&&!node.closest('#mountInspectActions')) node.classList.toggle('screen-twin',known.has(plain(node.textContent)));
    }
    paint();
  }
  function apply() {
    const frame=wide.matches,on=frame&&wanted[place()];
    if(frame!==screen.ready) {
      screen.ready=frame;document.body.classList.toggle('bureau',frame);
      if(frame) {
        document.querySelector('.studio-header').after(side,rail,more);
        document.querySelector('.utility-bar').append(strip);
        screen.library??=api.makeLibrary(library,{panel:symbols,detail},()=>{screen.openSide('');toggle.focus();});
      } else {
        side.hidden=true;side.remove();rail.remove();more.remove();strip.remove();
      }
    }
    if(on===screen.active) return;
    screen.active=on;document.body.classList.toggle('ecran',on);
    if(on) {
      for(const [node] of api.options()) if(!options.contains(node)) move(node,strip);
      move($('symbolPanel'),symbols);
      move($('mountUseTemplate'),detail);move($('mountTemplateDetails'),detail);
      move($('opticalTools'),calculs);move($('objectColors'),actions);
      lastPlace=lastRight='';
    } else {
      closePops();side.hidden=true;screen.right=screen.pinned=false;store.append(actions);
      while(moved.length) {const [node,mark]=moved.pop();mark.replaceWith(node);}
      for(const node of document.querySelectorAll('.strip-off')) node.classList.remove('strip-off');
      delete actions.dataset.state;
    }
    if(screen.library?.started) screen.library.show(api.libraryStart());
    sync();refresh();
  }
  wide.addEventListener('change',apply);
  document.addEventListener('pointerdown',e=>{
    if(!more.hidden&&!e.target.closest?.('.screen-pop,[data-id=more]')) closePops();
  },true);
  window.addEventListener('blur',()=>{if(document.activeElement?.tagName==='IFRAME') closePops();});
  keyboard.window({project:true,open:()=>more.hidden?null:moreButton(),close() {const trigger=moreButton();closePops();trigger?.focus();}});
  keyboard.window({sheet:true,open:e=>screen.ready&&side.contains(e.target),close() {screen.openSide('');toggle.focus();}});
  screen.start=apply;screen.sync=sync;
  return screen;
}
