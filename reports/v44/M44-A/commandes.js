({menus, tools}) => {
  const rows=[];
  const clean=s=>s?.replace(/\s+/g,' ').trim()||'';
  const keys={save:'Ctrl+S',open:'Ctrl+O',undo:'Ctrl+Z',redo:'Ctrl+Maj+Z / Ctrl+Y',
    mountCopySelection:'Ctrl+C',mountPasteSelection:'Ctrl+V',mountOpticDuplicate:'D / Ctrl+D',
    mountDelete:'Suppr',mountRotate:'R',mountFocus:'F',mountLabel:'E',mountConnect:'W',
    mountConnected:'Maj+double clic',mountJunction:'J',minus:'-',plus:'+'};
  function scan(panel, path) {
    for(const frame of panel.children) {
      const button=frame.querySelector(':scope > button');
      if(!button) continue;
      const name=clean(button.firstChild.textContent);
      if(button.hasAttribute('aria-expanded')) {
        button.click();
        scan(frame.lastElementChild,[...path,name]);
        button.click();
      } else {
        rows.push(['studioMenuGroups → '+[...path,name].join(' / '),name,
          clean(button.querySelector('kbd')?.textContent),path.join(' / '),'menu '+path[0],false]);
      }
    }
  }
  if(menus) scan(document.querySelector('#menus'),[]);
  const selector='button,input,textarea,select,summary,[role=button]';
  for(const el of document.querySelectorAll(selector)) {
    if(el.closest('#menus') || !el.getClientRects().length || getComputedStyle(el).visibility==='hidden') continue;
    if(tools && !el.closest('#options,#pathArrows,#drawInspectorContent')) continue;
    const group=el.querySelector(':scope > small');
    if(group && el.closest('#dialogBody')) {
      const title=clean(el.firstChild.textContent),section=clean(group.textContent);
      rows.push(['commandPalette → '+section+' / '+title,title,'','Palette / '+section,'Palette Ctrl+K',false]);
      continue;
    }
    const clone=el.cloneNode(true);
    clone.querySelectorAll('svg,kbd,option').forEach(n=>n.remove());
    const location=el.parentElement.closest('[id],nav,header,aside,.utility-bar,.zoom,.tabs,.mount-bottom');
    const loc=location?.id||location?.className||el.parentElement.tagName;
    const label=el.id==='format'?'Format':['mountZoom','zoomLevel'].includes(el.id)?'Zoom (%)':clean(el.getAttribute('aria-label')||clone.textContent||el.title||el.labels?.[0]?.firstChild?.textContent?.trim()||el.placeholder||
      el.labels?.[0]?.firstChild?.textContent||el.name||el.id);
    const attr=[...el.attributes].find(a=>a.name.startsWith('data-')&&a.name!=='data-icon');
    const id=el.id?'#'+el.id:attr?attr.name+'='+attr.value:el.name?'name='+el.name:loc+' → '+(label||el.tagName);
    const shortcut=keys[el.id]||(!attr?.name.includes('mount-choice')&&el.title?.match(/\(([^()]{1,14})\)$/)?.[1])||'';
    const access=['new','open','save','export'].includes(el.id)?'Fichier':
      el.closest('#workspaces,#mountScope,#chemistryModules')?'Domaine puis atelier':
      el.closest('aside,#mountSymbols,#mountModelsPane')?'Panneau repliable':
      el.closest('#tools')?'Rangée métier':el.closest('header')?'En-tête':'Conserver '+loc;
    rows.push([id,label,shortcut,loc,access,el.disabled||false]);
  }
  return rows;
}
