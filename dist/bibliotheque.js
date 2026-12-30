import {singleStop,step,visibleItems} from './parcours.js';
// Une seule bibliothèque pour tous les ateliers. Chaque nom n’a qu’une fiche :
// deux versions différentes du même modèle deviennent deux boutons de cette fiche.
const fold=text=>String(text).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9αβγδλμω]+/g,' ').trim();
// Mêmes sujets, titres différents dans les montages et les schémas de cours.
const cousins=new Map([
  ['polarisation loi de malus','polariseurs et loi de malus'],
  ['champ d un solenoide','champ magnetique d un solenoide'],
  ['levier en equilibre','pour un levier en equilibre'],
  ['minimum de deviation du prisme','prisme proche du minimum de deviation'],
  ['polarisation lame quart d onde','lame quart d onde et polarisation circulaire']
]);
export const libraryTypes=['Tout','Symboles','Modèles','Molécules','Réactions','Outils','Mes modèles','Tracés'];

// À quoi sert un modèle : le dessiner, le calculer, ou le faire en TP.
export const libraryUses=['Dessin','Calcul','TP'];
export function mergeEntries(entries) {
  const cards=[],byName=new Map();
  for(const entry of entries) {
    // Une réaction garde sa propre fiche, même si une molécule porte le même nom.
    const name=fold(entry.name),key=(entry.type==='Réactions'?(entry.aside?'fiche|':'réaction|'):entry.type==='Outils'?'outil|':'')+(cousins.get(name)??name);
    const same=(byName.get(key)??[]).find(card=>!card.variants.some(v=>v.kind===entry.kind)&&card.type!=='Symboles'&&entry.type!=='Symboles');
    if(same) {
      same.variants.push(entry);same.search+=' '+fold(entry.name+' '+(entry.words??''));
      same.types.add(entry.type);for(const use of entry.uses??['Dessin']) same.uses.add(use);for(const id of [entry.subject,entry.also]) if(id) same.subjects.add(id);
      continue;
    }
    const card={name:entry.name,type:entry.type,types:new Set([entry.type]),uses:new Set(entry.uses??['Dessin']),subjects:new Set([entry.subject,entry.also].filter(Boolean)),
      label:name,search:fold(entry.name+' '+(entry.words??'')),variants:[entry]};
    cards.push(card);
    if(!byName.has(key)) byName.set(key,[]);
    byName.get(key).push(card);
  }
  return cards;
}
// Une lettre en trop, oubliée, remplacée, ou deux lettres voisines inversées comptent pour une faute.
export function typos(a,b,most=2) {
  if(Math.abs(a.length-b.length)>most) return most+1;
  let before=[],last=Array.from({length:b.length+1},(_,j)=>j);
  for(let i=1;i<=a.length;i++) {
    const row=[i];
    for(let j=1;j<=b.length;j++) {
      row[j]=Math.min(last[j]+1,row[j-1]+1,last[j-1]+Number(a[i-1]!==b[j-1]));
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) row[j]=Math.min(row[j],before[j-2]+1);
    }
    if(Math.min(...row)>most) return most+1;
    before=last;last=row;
  }
  return last[b.length];
}
// Remplace chaque mot inconnu par le mot le plus proche de la bibliothèque.
export function correctQuery(cards,query) {
  const known=new Map();
  for(const card of cards) for(const w of card.search.split(' ')) if(w.length>2) known.set(w,(known.get(w)??0)+1);
  const all=[...known.keys()];
  const words=fold(query).split(' ').filter(Boolean).map(w=>{
    if(w.length<4||all.some(k=>k.startsWith(w))) return w;
    const most=w.length<7?1:2;let best=w,score=Infinity;
    for(const k of all) {
      if(k[0]!==w[0]&&k[1]!==w[1]) continue;
      const n=typos(w,k,most);
      if(n<=most&&n-Math.min(known.get(k),50)/100<score) {score=n-Math.min(known.get(k),50)/100;best=k;}
    }
    return best;
  }).join(' ');
  return words===fold(query)?'':words;
}
export function findCards(cards,{query='',type='Tout',subject='',chapter='',level='',use=''}={}) {
  const words=fold(query).split(' ').filter(Boolean),text=words.join(' ');
  // Les anciennes fiches et les outils ne paraissent que si on les demande, par une recherche ou par leur collection.
  const found=cards.filter(card=>(!use||card.uses.has(use))&&(!level||card.variants[0].level===level)&&(chapter?card.variants[0].chapter===chapter:!card.variants[0].aside||text)&&
    (type==='Tout'?card.type!=='Outils'||text:card.types.has(type))&&(!subject||card.subjects.has(subject))&&words.every(w=>card.search.includes(w)));
  if(!text) return found;
  // Mot entier, puis début de mot, puis milieu de mot : « ALI » ne doit pas ramener « alimentation ».
  const fit=(where,w)=>where.has(w)?0:[...where].some(k=>k.startsWith(w))?1:2;
  const rows=found.map((card,i)=>{
    card.known??=new Set(card.search.split(' '));card.titled??=new Set(card.label.split(' '));
    const worst=Math.max(...words.map(w=>fit(card.known,w))),title=Math.max(...words.map(w=>fit(card.titled,w)));
    const base=card.label===text?0:title===0?card.label.startsWith(text)?1:2:card.label.startsWith(text)?3:title===1?4:worst===0?5:worst===1?6:words.every(w=>card.label.includes(w))?7:8;
    return [base+(card.variants[0].aside?10:0),i,card,worst];
  }).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const shortest=Math.min(...words.map(w=>w.length)),best=shortest<4&&cards.some(card=>{card.known??=new Set(card.search.split(' '));return words.every(w=>card.known.has(w));})?0:Math.min(...rows.map(row=>row[3]));
  const allowed=shortest<4&&best===0?0:shortest<5&&best<2?1:2;
  return rows.filter(row=>row[3]<=allowed).map(row=>row[2]);
}

export function createLibrary({root,subjects,entries,commands,shortcuts,levels=[],native,status,close,placed=()=>{}}) {
  const el=(tag,text='')=>{const node=document.createElement(tag);node.textContent=text;return node;};
  let type='Tout',subject='',chapter='',level='',use='',cards=null,limit=60,open=null,symbols=false;
  const head=el('div');head.className='library-head';
  const title=el('h2','Bibliothèque'),shut=el('button','Fermer');shut.type='button';shut.id='libraryClose';shut.onclick=close;
  head.append(title,shut);
  const search=el('input');search.type='search';search.id='librarySearch';search.placeholder='Chercher dans la bibliothèque';
  search.setAttribute('aria-label','Chercher dans la bibliothèque');
  const tabs=el('div');tabs.className='library-types';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Type');
  const pick=el('select');pick.id='librarySubject';pick.setAttribute('aria-label','Matière');
  pick.append(new Option('Toutes les matières',''),...Object.entries(subjects).map(([id,name])=>new Option(name,id)));
  const filters=el('div'),part=el('select'),year=el('select'),useful=el('select');filters.className='library-filters';filters.hidden=true;
  part.id='libraryChapter';part.setAttribute('aria-label','Chapitre');year.id='libraryLevel';year.setAttribute('aria-label','Niveau');
  year.append(new Option('Tous niveaux',''),...levels.map(name=>new Option(name)));useful.id='libraryUse';useful.setAttribute('aria-label','Usage');useful.append(new Option('Tous usages',''),...libraryUses.map(name=>new Option(name)));
  filters.append(part,year,useful);
  const count=el('p');count.className='library-count';count.setAttribute('role','status');
  const list=el('div');list.className='library-list';list.id='libraryList';
  const extra=el('div');extra.className='library-extra';
  root.append(head,search,tabs,pick,filters,count,extra,native.panel,native.detail,list);

  const watcher=typeof IntersectionObserver==='function'?new IntersectionObserver(rows=>{
    for(const row of rows) if(row.isIntersecting) {watcher.unobserve(row.target);draw(row.target);}
  },{root:list,rootMargin:'200px'}):null;
  function draw(slot) {
    try {
      const image=slot.draw?.();
      if(image) {
        image.setAttribute('aria-hidden','true');image.removeAttribute('role');image.removeAttribute('aria-label');
        for(const node of [image,...image.querySelectorAll('[id]')]) node.removeAttribute('id');
        slot.replaceChildren(image);slot.fit?.(image);return;
      }
    } catch {}
    slot.textContent=slot.dataset.letter;
  }
  // Aperçu en grand à côté de la bibliothèque, au survol ou au clavier. Un clic pose le modèle.
  const preview=el('div');preview.id='libraryPreview';preview.hidden=true;preview.setAttribute('aria-hidden','true');
  let previewTimer=0;
  function unlook() {clearTimeout(previewTimer);preview.hidden=true;}
  function look(main,card,entry,note) {
    const show=()=>{
      clearTimeout(previewTimer);
      previewTimer=setTimeout(()=>{
        if(!entry.draw||!main.isConnected||root.hidden||innerWidth<700) return;
        const slot=el('span'),name=el('b',card.name),text=el('small',note),uses=el('small',[...card.uses].join(' · '));
        slot.className='library-image';slot.dataset.letter='';slot.draw=entry.draw;slot.fit=entry.fit;
        preview.replaceChildren(slot,name,text,...(card.type==='Modèles'?[uses]:[]));
        if(!preview.isConnected) document.body.append(preview);
        preview.hidden=false;draw(slot);
        const side=root.getBoundingClientRect(),box=main.getBoundingClientRect(),right=side.right+8,wide=preview.offsetWidth;
        preview.style.left=Math.round(right+wide<=innerWidth-6?right:Math.max(6,side.left-wide-8))+'px';
        preview.style.top=Math.round(Math.max(6,Math.min(box.top,innerHeight-preview.offsetHeight-6)))+'px';
      },380);
    };
    main.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse') show();});
    main.addEventListener('pointerleave',unlook);main.addEventListener('blur',unlook);
    main.addEventListener('focus',()=>{if(main.matches?.(':focus-visible')) show();});
  }
  list.addEventListener('scroll',unlook);
  function run(entry) {
    unlook();
    try {entry.run();placed();} catch(error) {status(error.message);}
  }
  function cardNode(card) {
    const node=el('div');node.className='library-card';
    if(card.type==='Réactions') node.classList.add('library-wide');
    if(card.type==='Outils') node.classList.add('library-tool');
    const main=el('button'),slot=el('span'),name=el('b',card.name),kinds=[...new Set(card.variants.map(v=>v.kind))];
    main.type='button';slot.className='library-image';slot.dataset.letter=card.name.trim().slice(0,1).toUpperCase();
    const pictured=card.variants.find(v=>v.draw)??card.variants[0];
    slot.draw=pictured.draw;slot.fit=pictured.fit;
    const where=subjects[card.variants[0].subject]??'';
    const note=el('small',card.variants[0].caption??kinds.join(' ou ')+(where?' · '+where:'')+(card.variants[0].note?' · '+card.variants[0].note:''));
    main.append(slot,name,note);
    node.append(main);look(main,card,pictured,note.textContent);
    if(card.variants.length===1) main.onclick=()=>run(card.variants[0]);
    else {
      main.setAttribute('aria-expanded',String(open===card));
      main.onclick=()=>{open=open===card?null:card;const keep=list.scrollTop;render();list.scrollTop=keep;
        list.querySelector('.library-choice button')?.focus();};
      if(open===card) {
        const choice=el('div');choice.className='library-choice';
        for(const variant of card.variants) {
          const button=el('button',variant.kind);button.type='button';button.onclick=()=>run(variant);choice.append(button);
        }
        node.append(choice);
      }
    }
    for(const action of card.variants.flatMap(v=>v.actions??[])) {
      const button=el('button',action.name);button.type='button';button.className='library-second';
      button.onclick=()=>run(action);node.append(button);
    }
    watcher?watcher.observe(slot):draw(slot);
    return node;
  }
  const items=()=>visibleItems(list,'button,summary'),stopOnce=singleStop(list,items);
  list.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey) return;
    const next=step(e,items(),e.target);
    if(next) {e.preventDefault();e.stopPropagation();next.focus();}
  });
  list.addEventListener('toggle',()=>stopOnce(),true);
  function render() {draw0();if(!symbols) stopOnce();}
  function draw0() {
    unlook();
    for(const button of tabs.children) button.setAttribute('aria-pressed',String(button.textContent===type));
    symbols=type==='Symboles'&&native.available(subject);
    native.panel.hidden=!symbols;native.detail.hidden=true;pick.value=subject;
    list.hidden=symbols;count.hidden=symbols;
    extra.replaceChildren();
    if(symbols||type==='Tracés') filters.hidden=true;
    year.hidden=type!=='Réactions';useful.hidden=type!=='Modèles';
    if(symbols) {pick.hidden=false;native.search(search.value);return;}
    if(type==='Tracés') {
      list.replaceChildren(commands(search.value));count.textContent='';
      pick.hidden=true;return;
    }
    pick.hidden=type==='Réactions';filters.hidden=!['Réactions','Modèles'].includes(type);
    extra.append(...shortcuts(type));
    cards??=mergeEntries(entries());
    const bank=type==='Réactions';
    if(!filters.hidden) {
      const names=[...new Set(cards.filter(c=>c.type===type).map(c=>c.variants[0].chapter).filter(Boolean))],all=bank?'Toutes les réactions types':'Tous les modèles, ou un chapitre de prépa';
      if(!names.includes(chapter)) chapter='';
      if(part.dataset.names!==type+names.length) {part.dataset.names=type+names.length;part.replaceChildren(new Option(all,''),...names.map(n=>new Option(n)));}
      part.value=chapter;year.value=level;useful.value=use;
    } else chapter='';
    const ask={query:search.value,type,subject:bank||chapter?'':subject,chapter,level:bank?level:'',use:type==='Modèles'?use:''};
    let found=findCards(cards,ask),where='',other=null;
    // Rien ici : élargir plutôt que d’afficher une liste vide, en le disant.
    if(!found.length&&search.value.trim()) {
      const wider=[[{subject:''},' dans toutes les matières'],[{subject:'',chapter:'',level:'',use:''},' dans tous les chapitres'],[{type:'Tout',subject:'',chapter:'',level:'',use:''},' dans toute la bibliothèque']];
      const fixed=correctQuery(cards,search.value);
      for(const [query,label] of [[search.value,''],...(fixed?[[fixed,'« '+fixed+' » : ']]:[])]) {
        for(const [change,name] of [[{},''],...wider]) {
          found=findCards(cards,{...ask,query,...change});
          if(found.length) {where=name;other=label;break;}
        }
        if(found.length) break;
      }
    }
    count.textContent=(other??'')+found.length.toLocaleString('fr-FR')+(found.length>1?' résultats':' résultat')+where;
    if(!where&&!other&&subject&&!bank&&!chapter&&search.value.trim()) {
      const more=findCards(cards,{...ask,subject:''}).length-found.length;
      if(more>0) {
        const all=el('button','Voir aussi '+more.toLocaleString('fr-FR')+(more>1?' résultats':' résultat')+' dans les autres matières');
        all.type='button';all.className='library-others';all.onclick=()=>{subject='';limit=60;render();};extra.append(all);
      }
    }
    let title='';
    list.replaceChildren(...found.slice(0,limit).flatMap(card=>{
      const head=card.variants[0].aside?'Autres fiches':card.variants[0].chapter,node=cardNode(card);
      if(!bank||chapter||search.value&&head!=='Autres fiches'||head===title) return [node];
      title=head;const h=el('h3',head);h.className='library-chapter';return [h,node];
    }));
    if(found.length>limit) {
      const more=el('button','Afficher la suite');more.type='button';more.className='library-more';
      more.onclick=()=>{const at=list.scrollTop;limit+=60;render();list.scrollTop=at;};list.append(more);
    }
    if(!found.length) {
      const empty=el('p',type==='Mes modèles'&&!search.value?'Choisis un objet, puis « Enregistrer la sélection… » pour le retrouver ici.':'Aucun résultat. Essaie un autre mot, un autre type ou « Toutes les matières ».');
      empty.className='library-empty';list.append(empty);
    }
  }
  for(const name of libraryTypes) {
    const button=el('button',name);button.type='button';
    button.onclick=()=>{
      type=name;limit=60;open=null;list.scrollTop=0;
      // Les schémas enregistrés dans l’éditeur de cours ont pu changer.
      if(name==='Mes modèles') cards=null;
      // Rien de ce type dans la matière affichée, par exemple les réactions depuis l’optique : montrer toutes les matières.
      if(subject&&name!=='Tracés'&&!native.available(subject)||['Molécules','Réactions','Outils','Mes modèles'].includes(name)) {
        cards??=mergeEntries(entries());
        if(!findCards(cards,{type,subject}).length) subject='';
      }
      render();
    };tabs.append(button);
  }
  part.onchange=year.onchange=useful.onchange=()=>{chapter=part.value;level=year.value;use=useful.value;limit=60;open=null;list.scrollTop=0;render();};
  search.oninput=()=>{limit=60;open=null;list.scrollTop=0;render();};
  pick.onchange=()=>{subject=pick.value;limit=60;list.scrollTop=0;native.subject(subject);render();};
  search.onkeydown=e=>{
    if(e.key!=='ArrowDown'&&e.key!=='Enter') return;
    e.preventDefault();(list.hidden?native.panel.querySelector('[data-mount-choice]'):list.querySelector('button'))?.focus();
  };
  return {
    show(next={}) {
      if(next.type) type=next.type;
      if(next.subject!==undefined) subject=next.subject;
      if(next.query!==undefined) search.value=next.query;
      limit=60;open=null;render();
    },
    detail() {
      symbols=false;native.panel.hidden=true;list.hidden=true;count.hidden=true;native.detail.hidden=false;
      extra.replaceChildren();
      const back=el('button','‹ Retour à la liste');back.type='button';back.onclick=()=>{render();search.focus();};extra.append(back);
    },
    changed() {cards=null;if(!root.hidden) render();},
    get native() {return symbols;},search
  };
}
