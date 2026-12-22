// Le ciblage ne devient une sélection qu'à l'exécution d'une commande disponible.
export function contextIds(selected,target,keyboard) {
  if(keyboard || (target && selected.has(target))) return new Set(selected);
  return new Set(target?[target]:[]);
}

// Le même ordre dans tous les ateliers : modifier, réglages de l’objet, presse-papiers,
// rangement, vue, puis Supprimer. Dans un groupe, l’ordre d’origine est conservé.
const order=[/^(?!)/,/^(Couper|Copier|Coller|Dupliquer)/,/^(Tourner|Rotation|Pivoter|Mettre |Organiser|Aligner|Grouper|Dégrouper)/,
  /^(Sélectionner|Système relié|Tout sélectionner|Cadrer)/,/^Supprimer/];
export function orderEntries(entries) {
  const groups=order.map(()=>[]);
  for(const entry of entries.filter(Boolean)) {
    const place=order.findIndex(pattern=>pattern.test(entry[0]));
    groups[Math.max(0,place)].push(entry);
  }
  groups[0].sort((a,b)=>/^Modifier/.test(b[0])-/^Modifier/.test(a[0]));
  return groups.filter(group=>group.length).flatMap((group,i)=>i?[null,...group]:group);
}

export function bindCanvasMenus(surfaces,onError) {
  let active=null;
  function close(restore=true) {
    if(!active) return;
    const {menu,canvas}=active;
    active=null;
    menu.remove();
    if(restore) canvas.focus({preventScroll:true});
  }
  function show(canvas,resolve,event,keyboard) {
    event.preventDefault();
    event.stopPropagation();
    close(false);
    const plan=resolve(keyboard?null:event.target,keyboard);
    if(!plan) return;
    const menu=document.createElement('div');
    menu.className='canvas-context';
    menu.setAttribute('role','menu');
    menu.setAttribute('aria-label',plan.title);
    const title=document.createElement('div');
    title.className='context-title';
    title.textContent=plan.title;
    menu.append(title);
    const buttons=[],shortcuts=new Map();
    const fold=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    for(const entry of plan.entries) {
      if(!entry) {menu.append(document.createElement('hr'));continue;}
      const [label,run,enabled=true,shortcut]=entry;
      const button=document.createElement('button');
      button.type='button';
      button.tabIndex=-1;
      button.setAttribute('role','menuitem');
      button.setAttribute('aria-label',label);
      button.textContent=label;
      if(shortcut) {
        const hint=document.createElement('kbd');
        hint.textContent=shortcut;
        button.append(hint);
      }
      if(!enabled) button.setAttribute('aria-disabled','true');
      button.onclick=()=>{
        if(!enabled || active?.menu!==menu) return;
        close();
        try {
          if(plan.valid() && plan.select?.()!==false) run();
        } catch(error) {onError(error);}
      };
      if(enabled) {
        buttons.push(button);
        if(shortcut) shortcuts.set(shortcut.toLowerCase(),button);
      }
      menu.append(button);
    }
    if(!buttons.length) return;
    menu.onkeydown=e=>{
      e.stopPropagation();
      const last=buttons.length-1,index=buttons.indexOf(document.activeElement);
      if(e.key==='Escape'||e.key==='Tab') {
        e.preventDefault();close();return;
      }
      if(e.altKey||e.isComposing) return;
      const mod=e.ctrlKey||e.metaKey;
      const key=e.key==='Delete'?'suppr':e.key.toLowerCase();
      const action=shortcuts.get((mod?'ctrl+':'')+(e.shiftKey?'maj+':'')+key);
      if(action) {
        e.preventDefault();
        if(!e.repeat) action.click();
        return;
      }
      if(mod) return;
      if(e.key.length===1 && e.key!==' ') {
        e.preventDefault();
        // Une nouvelle frappe de la même initiale parcourt les homonymes.
        for(let i=1;i<=buttons.length;i++) {
          const candidate=buttons[(index+i)%buttons.length];
          if(fold(candidate.getAttribute('aria-label')).startsWith(fold(e.key))) {
            candidate.focus();
            break;
          }
        }
        return;
      }
      const next={Home:0,End:last,ArrowDown:index===last?0:index+1,ArrowUp:index<=0?last:index-1}[e.key];
      if(typeof next==='number') {e.preventDefault();buttons[next].focus();}
    };
    menu.oncontextmenu=e=>e.preventDefault();
    menu.onfocusout=e=>{
      if(e.relatedTarget&&!menu.contains(e.relatedTarget)&&active?.menu===menu) close(false);
    };
    active={menu,canvas};
    document.body.append(menu);
    const box=canvas.getBoundingClientRect();
    const x=keyboard?box.left+box.width/2:event.clientX;
    const y=keyboard?box.top+box.height/2:event.clientY;
    menu.style.left=Math.max(6,Math.min(x,innerWidth-menu.offsetWidth-6))+'px';
    menu.style.top=Math.max(6,Math.min(y,innerHeight-menu.offsetHeight-6))+'px';
    buttons[0].focus();
  }
  for(const [canvas,resolve] of surfaces) {
    canvas.oncontextmenu=e=>show(canvas,resolve,e,false);
    canvas.addEventListener('keydown',e=>{
      if(e.key==='ContextMenu'||(e.key==='F10'&&e.shiftKey)) show(canvas,resolve,e,true);
    });
  }
  document.addEventListener('pointerdown',e=>{
    if(active&&!active.menu.contains(e.target)) close(false);
  },true);
  window.addEventListener('resize',()=>close());
  window.addEventListener('blur',()=>close(false));
}
