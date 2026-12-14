import {explainedMountTemplates} from './mountlibrary.js';
import {blankMount,connectMount,detachMountNode,gridCoordinate,instantiateMount,mountBounds,mountKinds,mountPort,mountProfile,mountSymbols,moveMountNode,routeMount,snapMount,validateMount} from './mounts.js';
import {mountColors,mountSvgExport,mountSymbolSvg,paintMount} from './mountview.js';

export function initMountEditor(api) {
  const {byId,svg,read,write,status,saveSvg,newId}=api;
  const panel=byId('mountsWorkspace'),canvas=byId('mountStage'),scene=byId('mountScene');
  const label=byId('mountLabel'),palette=byId('mountSymbols'),search=byId('mountSearch'),family=byId('mountFamily');
  const appearance=byId('mountAppearance');
  const template=byId('mountTemplate'),templateSearch=byId('mountTemplateSearch'),templateDetails=byId('mountTemplateDetails'),hint=byId('mountHint'),grid=byId('mountGridOverlay'),portType=byId('mountPortType');
  let chosen=null,selection=null,anchor=null,mode='select',drag=null,ghost=null,opened=false,showGrid=true;
  let camera={x:0,y:0,w:960,h:600},hover=null,domain='physics';
  function el(tag,name) {const node=document.createElement(tag);node.textContent=name;return node;}
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  const templateLists={physics:explainedMountTemplates('physics'),chemistry:explainedMountTemplates('chemistry')};
  function safely(action) {try {action();}catch(e){status(e.message);}}
  function current() {return read()??blankMount(domain);}
  function place(data,node,magnet=true) {
    const plan=snapMount(data,node,magnet);
    const exists=data.nodes.some(n=>n.id===node.id),nodes=exists?data.nodes.map(n=>n.id===node.id?plan.node:n):[...data.nodes,plan.node];
    const draft=exists?moveMountNode(data,node.id,plan.node):{...data,nodes};
    return plan.a?connectMount(draft,plan.a,plan.b,newId()):draft;
  }
  function commit(data) {write(validateMount(data));refresh();}
  function coords(event) {
    const r=canvas.getBoundingClientRect();
    const scale=Math.min(r.width/camera.w,r.height/camera.h)||1;
    return {x:camera.x+(event.clientX-r.left-(r.width-camera.w*scale)/2)/scale,
      y:camera.y+(event.clientY-r.top-(r.height-camera.h*scale)/2)/scale};
  }
  function pick(newMode) {
    mode=newMode;anchor=null;ghost=null;hover=null;
    if(mode!=='place') chosen=null;
    byId('mountSelect').setAttribute('aria-pressed',String(mode==='select'));
    byId('mountConnect').setAttribute('aria-pressed',String(mode==='link'));
    for(const button of palette.querySelectorAll('button')) button.setAttribute('aria-pressed',String(button.getAttribute('data-mount-choice')===chosen));
    refresh();
  }
  function updateHint() {
    if(mode==='place') hint.textContent='Clique dans la grille pour poser '+mountSymbols.get(chosen).name.toLowerCase()+'.';
    else if(anchor) hint.textContent='Clique sur la deuxième borne compatible.';
    else if(mode==='link') hint.textContent='Choisis deux bornes du même type.';
    else hint.textContent='Glisse un composant pour le déplacer. Deux clics sur des bornes créent une liaison.';
  }
  function refresh() {
    if(!opened) return;
    const d=current();
    if(selection&&!d.nodes.some(n=>n.id===selection)&&!d.links.some(l=>l.id===selection)) selection=null;
    if(anchor&&!d.nodes.some(n=>n.id===anchor.id)) anchor=null;
    canvas.setAttribute('viewBox',`${camera.x} ${camera.y} ${camera.w} ${camera.h}`);
    grid.style.display=showGrid?'':'none';
    grid.setAttribute('x',camera.x);grid.setAttribute('y',camera.y);
    grid.setAttribute('width',camera.w);grid.setAttribute('height',camera.h);
    const drawing=drag?.preview??d;
    scene.replaceChildren(paintMount(drawing,{interactive:true,selected:selection,from:anchor,mono:appearance.value==='print'}));
    if(anchor&&hover) {
      const first=drawing.nodes.find(n=>n.id===anchor.id);
      if(first) {
        const a=mountPort(first,anchor.port),b={x:gridCoordinate(hover.x),y:gridCoordinate(hover.y),dx:0,dy:0};
        const points=routeMount(a,b,drawing.nodes.filter(n=>n.id!==anchor.id)).map(p=>p.join(',')).join(' ');
        scene.append(svg('polyline',{points,stroke:'#2677bd','stroke-width':1.7,'stroke-dasharray':'5 3',fill:'none','pointer-events':'none'}));
      }
    }
    if(ghost) {
      const cursor=svg('g',{opacity:.56,'pointer-events':'none'});
      cursor.append(mountSymbolSvg(ghost.node,{mono:appearance.value==='print'}));
      if(ghost.a) cursor.append(svg('circle',{cx:ghost.b.x,cy:ghost.b.y,r:8,fill:'none',stroke:'#078868','stroke-width':2.4}));
      scene.append(cursor);
    }
    const selected=d.nodes.find(n=>n.id===selection);
    label.disabled=!selected;
    const custom=['custom','chemCustom'].includes(selected?.key);
    byId('mountPortTypeRow').hidden=!custom;
    if(custom) {
      portType.value=selected.portType??mountPort(selected,0).kind;
      portType.disabled=d.links.some(l=>l.a.id===selected.id||l.b.id===selected.id);
    }
    if(document.activeElement!==label) label.value=selected?.label??'';
    byId('mountRotate').disabled=!selected;
    byId('mountDetach').disabled=!selected||!d.links.some(l=>l.rigid&&(l.a.id===selected.id||l.b.id===selected.id));
    byId('mountDelete').disabled=!selection;
    byId('mountExport').disabled=!d.nodes.length;
    updateHint();
  }
  function buildPalette() {
    const term=normalize(search.value??'');
    const choices=[];
    for(const [key,s] of mountSymbols) {
      if(s.domain!==domain) continue;
      if(family.value&&family.value!=='all'&&Number(family.value)!==s.family||term&&!normalize(s.name+' '+key).includes(term)) continue;
      const button=el('button','');button.type='button';
      button.setAttribute('data-mount-choice',key);
      button.setAttribute('aria-pressed',String(chosen===key));
      button.setAttribute('title',s.name);
      button.draggable=true;
      button.ondragstart=e=>{e.dataTransfer.effectAllowed='copy';e.dataTransfer.setData('application/x-orbital-symbol',key);};
      const thumb=svg('svg',{viewBox:'-38 -37 76 74',width:36,height:31,'aria-hidden':'true'});
      thumb.append(mountSymbolSvg({id:'thumb',key,x:0,y:0,turn:0,label:''},{label:false}));
      if(['annotation','chemNote'].includes(key)) thumb.append(svg('text',{x:0,y:8,'text-anchor':'middle',fill:'currentColor','font-size':23},'T'));
      button.append(thumb,el('span',s.name));
      button.onclick=()=>{chosen=key;pick('place');canvas.focus();};
      choices.push(button);
    }
    palette.replaceChildren(...choices);
    if(!choices.length) palette.append(el('p','Aucun symbole trouvé.'));
  }
  function fit() {
    const d=current();
    if(!d.nodes.length) {camera={x:0,y:0,w:960,h:600};refresh();return;}
    const b=mountBounds(d),r=canvas.getBoundingClientRect(),aspect=r.height?r.width/r.height:1.6;
    const w=Math.max(480,b.w+90,(b.h+90)*aspect),h=w/Math.max(.35,aspect);
    camera={x:b.x+(b.w-w)/2,y:b.y+(b.h-h)/2,w,h};refresh();
  }
  function zoom(factor) {
    const w=Math.min(7000,Math.max(180,camera.w*factor)),h=camera.h*(w/camera.w);
    camera={x:camera.x+(camera.w-w)/2,y:camera.y+(camera.h-h)/2,w,h};refresh();
  }
  function alterNode(action) {
    const d=current(),n=d.nodes.find(n=>n.id===selection);
    if(n) commit(moveMountNode(d,n.id,action(n)));
  }
  function remove() {
    if(!selection) return;
    const d=current(),id=selection;selection=null;anchor=null;
    commit({...d,nodes:d.nodes.filter(n=>n.id!==id),links:d.links.filter(l=>l.id!==id&&l.a.id!==id&&l.b.id!==id)});
  }
  function portClick(nodeId,p) {
    const d=current(),ref={id:nodeId,port:p};
    if(anchor?.id===ref.id&&anchor.port===ref.port) {anchor=null;refresh();return;}
    if(!anchor) {anchor=ref;refresh();return;}
    const next=connectMount(d,anchor,ref,newId());
    anchor=null;
    if(next!==d) {commit(next);status(next.links.at(-1)?.rigid?'Pièces emboîtées.':'Liaison créée.');}
    else {refresh();status('Ces bornes sont déjà reliées.');}
  }
  function newTemplate() {
    const t=templateLists[domain][Number(template.value)];
    if(!t) return;
    const fresh=instantiateMount(t,newId,domain),d=current();
    if(d.nodes.length) {
      const a=mountBounds(d),b=mountBounds(fresh);
      const dx=gridCoordinate(a.x+a.w+120-b.x),dy=gridCoordinate(a.y-b.y);
      for(const node of fresh.nodes) {node.x+=dx;node.y+=dy;}
    }
    commit({...d,nodes:[...d.nodes,...fresh.nodes],links:[...d.links,...fresh.links]});
    pick('select');fit();
  }
  function showTemplate() {
    templateDetails.replaceChildren();
    const t=template.value===''?null:templateLists[domain][Number(template.value)];
    byId('mountUseTemplate').disabled=!t;
    if(!t) {templateDetails.append(el('p','Aucun montage trouvé.'));return;}
    let id=0;
    const diagram=instantiateMount(t,()=>String(++id),domain),sample=mountSvgExport(diagram,{mono:appearance.value==='print'});
    sample.setAttribute('class','mount-template-preview');
    sample.setAttribute('width','100%');
    sample.setAttribute('height','115');
    sample.setAttribute('aria-label','Aperçu de '+t.name);
    const law=el('p',t.law);law.className='mount-template-law';
    templateDetails.append(sample,el('h3',t.name),el('p',t.purpose),law,el('p',t.notes));
  }
  function buildTemplateList() {
    const term=normalize(templateSearch.value??''),groups=new Map(),values=[];
    for(const [index,t] of templateLists[domain].entries()) {
      if(term&&!normalize([t.name,t.category,t.purpose,t.law].join(' ')).includes(term)) continue;
      const option=el('option',t.name);option.value=String(index);values.push(option.value);
      if(!groups.has(t.category)) {
        const group=document.createElement('optgroup');group.label=t.category;groups.set(t.category,group);
      }
      groups.get(t.category).append(option);
    }
    const previous=template.value;
    template.replaceChildren(...groups.values());
    template.value=values.includes(previous)?previous:values[0]??'';
    showTemplate();
  }
  templateSearch.oninput=buildTemplateList;
  template.onchange=showTemplate;
  function populateProfile() {
    const profile=mountProfile(domain);
    family.replaceChildren(...['Toutes les familles',...profile.families].map((name,i)=>{
      const option=el('option',name);option.value=i?String(i-1):'all';return option;
    }));
    family.value='all';search.value='';
    portType.replaceChildren(...profile.kinds.map(key=>{
      const option=el('option',mountKinds[key]);option.value=key;return option;
    }));
    templateSearch.value='';
    buildTemplateList();
    byId('mountKindsLegend').replaceChildren(...profile.kinds.map(key=>{
      const li=el('li',mountKinds[key]);li.style.setProperty?.('--port-color',mountColors[key]);return li;
    }));
    panel.setAttribute('aria-label',domain==='chemistry'?'Atelier de montages de chimie':'Atelier de physique');
  }
  portType.onchange=()=>safely(()=>alterNode(()=>({portType:portType.value})));
  search.oninput=family.onchange=buildPalette;
  byId('mountSelect').onclick=()=>pick('select');
  byId('mountConnect').onclick=()=>pick('link');
  byId('mountRotate').onclick=()=>safely(()=>alterNode(n=>({turn:(n.turn+1)%4})));
  byId('mountDelete').onclick=()=>safely(remove);
  byId('mountDetach').onclick=()=>safely(()=>{if(selection) {commit(detachMountNode(current(),selection));status('Pièce détachée.');}});
  byId('mountFit').onclick=fit;
  byId('mountMinus').onclick=()=>zoom(1.2);
  byId('mountPlus').onclick=()=>zoom(1/1.2);
  byId('mountUseTemplate').onclick=()=>safely(newTemplate);
  byId('mountExport').onclick=()=>safely(()=>saveSvg(new XMLSerializer().serializeToString(mountSvgExport(current(),{mono:appearance.value==='print'}))));
  label.onchange=()=>safely(()=>alterNode(()=>({label:label.value.trim().slice(0,100)})));
  appearance.onchange=()=>{showTemplate();refresh();};
  canvas.ondragover=e=>{
    if(!Array.from(e.dataTransfer.types).includes('application/x-orbital-symbol')) return;
    e.preventDefault();e.dataTransfer.dropEffect='copy';
  };
  canvas.ondrop=e=>safely(()=>{
    const key=e.dataTransfer.getData('application/x-orbital-symbol');
    if(mountSymbols.get(key)?.domain!==domain) return;
    e.preventDefault();
    const node={id:newId(),key,...coords(e),turn:0,label:mountSymbols.get(key).label};
    const next=place(current(),node,!e.altKey);
    selection=node.id;commit(next);pick('select');canvas.focus();
  });
  canvas.onpointerdown=e=>safely(()=>{
    if(e.button!==0&&e.button!==1) return;
    canvas.focus();
    if(e.button===1) {
      e.preventDefault();drag={pan:{...camera},p:coords(e),screen:{x:e.clientX,y:e.clientY},id:e.pointerId};
      canvas.setPointerCapture(e.pointerId);return;
    }
    const p=coords(e),d=current(),port=e.target.closest('[data-mount-port]'),obj=e.target.closest('[data-mount-node]');
    const link=e.target.closest('[data-mount-link]');
    if(mode==='place') {
      const node={id:newId(),key:chosen,x:p.x,y:p.y,turn:0,label:mountSymbols.get(chosen).label};
      const next=place(d,node,!e.altKey);
      selection=node.id;commit(next);ghost=null;refresh();return;
    }
    if(port) {portClick(port.getAttribute('data-mount-node'),Number(port.getAttribute('data-mount-port')));return;}
    if(mode==='link') return;
    if(obj) {
      selection=obj.getAttribute('data-mount-node');
      const n=d.nodes.find(n=>n.id===selection);
      drag={id:e.pointerId,p,n,source:d};canvas.setPointerCapture(e.pointerId);
    } else selection=link?.getAttribute('data-mount-link')??null;
    refresh();
  });
  canvas.onpointermove=e=>safely(()=>{
    const p=coords(e),d=current();
    if(drag?.pan) {
      const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/camera.w,r.height/camera.h)||1;
      camera.x=drag.pan.x-(e.clientX-drag.screen.x)/scale;camera.y=drag.pan.y-(e.clientY-drag.screen.y)/scale;refresh();return;
    }
    if(anchor) {hover=p;refresh();}
    if(mode==='place') {
      ghost=snapMount(d,{id:'ghost-preview',key:chosen,x:p.x,y:p.y,turn:0,label:''},!e.altKey);refresh();
    } else if(drag?.n&&drag.id===e.pointerId) {
      const dx=p.x-drag.p.x,dy=p.y-drag.p.y;
      if(!drag.preview&&Math.hypot(dx,dy)<4) return;
      const node={...drag.n,x:drag.n.x+dx,y:drag.n.y+dy};
      const plan=snapMount(drag.source,node,!e.altKey);
      drag.preview=moveMountNode(drag.source,node.id,plan.node);
      drag.plan=plan;refresh();
    }
  });
  canvas.onpointerup=e=>safely(()=>{
    if(drag?.id!==e.pointerId) return;
    const state=drag;drag=null;
    if(state.preview) {
      const {a,b}=state.plan;
      commit(a?connectMount(state.preview,a,b,newId()):state.preview);
    } else refresh();
  });
  canvas.onpointercancel=()=>{drag=null;refresh();};
  canvas.onpointerleave=()=>{if(!drag&&(ghost||hover)) {ghost=null;hover=null;refresh();}};
  canvas.onkeydown=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey) return;
    const moves={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]};
    const action=e.key==='Delete'||e.key==='Backspace'?remove:e.key.toLowerCase()==='r'?()=>alterNode(n=>({turn:(n.turn+1)%4})):
      e.key==='Escape'?()=>{selection=null;pick('select');}:moves[e.key]?()=>alterNode(n=>({x:n.x+moves[e.key][0],y:n.y+moves[e.key][1]})):null;
    if(action) {e.preventDefault();e.stopPropagation();safely(action);}
  };
  return {
    show(subject='physics') {
      domain=subject;opened=true;panel.hidden=false;selection=null;drag=null;
      populateProfile();buildPalette();pick('select');fit();
    },
    hide() {opened=false;panel.hidden=true;drag=null;anchor=null;ghost=null;},
    refresh,fit,
    gridVisible:()=>showGrid,
    toggleGrid(){showGrid=!showGrid;refresh();return showGrid;},
    page() {selection=null;anchor=null;drag=null;ghost=null;if(opened) fit();}
  };
}
