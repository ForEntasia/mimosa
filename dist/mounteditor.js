import {solveCircuit,circuitSolutionText} from './circuitsolve.js';
import {circuitReport,nextCircuitReference,numberCircuit} from './electric.js';
import {physicsSections,physicsSectionFor,physicsSymbolGroups,explainedMountTemplates} from './mountlibrary.js';
import {blankMount,chooseMountConnection,connectMount,detachMountNode,gridCoordinate,instantiateMount,mountBounds,mountKinds,mountLinkPath,mountPort,mountAngle,mountOrientation,rotateCoordinates,mountProfile,mountSymbols,moveMountNode,opticalFields,opticalProperties,updateOpticalProperty,orthogonalWire,routeMount,snapMount,splitElectricWire,validateMount} from './mounts.js';
import {mountColors,mountSvgExport,mountSymbolSvg,paintMount} from './mountview.js';

export function initMountEditor(api) {
  const {byId,svg,read,write,status,saveSvg,newId,modal,onScopeChange,drawings,activeDrawing,chooseDrawing}=api;
  const panel=byId('mountsWorkspace'),canvas=byId('mountStage'),scene=byId('mountScene');
  const label=byId('mountLabel'),palette=byId('mountSymbols'),search=byId('mountSearch'),family=byId('mountFamily');
  const appearance=byId('mountAppearance'),value=byId('mountValue'),note=byId('mountNote'),side=byId('mountLabelSide');
  const drawingSelect=byId('mountDrawing'),check=byId('mountCircuitCheck'),report=byId('mountCircuitReport');
  const template=byId('mountTemplate'),templateSearch=byId('mountTemplateSearch'),templateDetails=byId('mountTemplateDetails'),hint=byId('mountHint'),grid=byId('mountGridOverlay'),portType=byId('mountPortType');
  let libraryGroups=[],drawingOptions='';
  let chosen=null,selection=null,anchor=null,mode='select',drag=null,ghost=null,opened=false,showGrid=true;
  let subject='electric',bends=[],staged=null,bodyFrom=null,opticalStart=null;
  const opticalMode=()=>domain==='physics'&&subject==='optics';
  const opticalTool=()=>['axis','ray'].includes(mode);
  const electricMode=()=>domain==='physics'&&subject==='electric';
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
    mode=newMode;anchor=null;ghost=null;hover=null;bends=[];staged=null;bodyFrom=null;opticalStart=null;
    if(mode!=='place') chosen=null;
    byId('mountSelect').setAttribute('aria-pressed',String(mode==='select'));
    byId('mountConnect').setAttribute('aria-pressed',String(mode==='link'));
    byId('mountCallout').setAttribute('aria-pressed',String(mode==='callout'));
    byId('mountAxis').setAttribute('aria-pressed',String(mode==='axis'));
    byId('mountRay').setAttribute('aria-pressed',String(mode==='ray'));
    for(const button of palette.querySelectorAll('button')) button.setAttribute('aria-pressed',String(button.getAttribute('data-mount-choice')===chosen));
    refresh();
  }
  function updateHint() {
    if(opticalTool()) hint.textContent=opticalStart?'Clique sur l’arrivée. Maj aligne le tracé, Alt désactive la grille.':
      mode==='axis'?'Clique sur la première extrémité de l’axe.':'Clique à l’origine du rayon, puis vers sa direction de propagation.';
    else if(mode==='callout') hint.textContent='Clique sur le point que la flèche doit désigner.';
    else if(bodyFrom) hint.textContent='Clique sur un autre objet ou sur sa borne.';
    else if(mode==='place') hint.textContent='Clique dans la grille pour poser '+mountSymbols.get(chosen).name.toLowerCase()+'.';
    else if(anchor) hint.textContent=electricMode()?'Clique sur une borne, un objet ou un fil. Un clic sur la grille fixe un coude.':'Clique sur le deuxième objet ou sur une borne compatible.';
    else if(mode==='link') hint.textContent='Clique sur un objet ou une borne'+(electricMode()?' ou sur un fil.':'.');
    else hint.textContent='Glisse un composant pour le déplacer. Deux clics sur des bornes créent une liaison.';
  }
  function refresh() {
    if(!opened) return;
    const available=drawings();
    byId('mountDrawingRow').hidden=available.length<2;
    const options=JSON.stringify(available);
    if(options!==drawingOptions) {
      drawingOptions=options;
      drawingSelect.replaceChildren(...available.map(({id,label})=>{
        const option=el('option',label);option.value=id;return option;
      }));
    }
    const selectedDrawing=activeDrawing();
    if(drawingSelect.value!==selectedDrawing) drawingSelect.value=selectedDrawing??'';
    const d=current();
    if(bodyFrom&&!d.nodes.some(n=>n.id===bodyFrom.id)) bodyFrom=null;
    if(selection&&!d.nodes.some(n=>n.id===selection)&&!d.links.some(l=>l.id===selection)) selection=null;
    if(anchor&&!(staged??d).nodes.some(n=>n.id===anchor.id)) anchor=null;
    canvas.setAttribute('viewBox',`${camera.x} ${camera.y} ${camera.w} ${camera.h}`);
    grid.style.display=showGrid?'':'none';
    grid.setAttribute('x',camera.x);grid.setAttribute('y',camera.y);
    grid.setAttribute('width',camera.w);grid.setAttribute('height',camera.h);
    const drawing=drag?.preview??staged??d;
    scene.replaceChildren(paintMount(drawing,{interactive:true,selected:selection,from:anchor,rotationPoint:drag?.rotationPoint,mono:appearance.value==='print'}));
    if(anchor&&hover) {
      const first=drawing.nodes.find(n=>n.id===anchor.id);
      if(first) {
        const a=mountPort(first,anchor.port),b={x:gridCoordinate(hover.x),y:gridCoordinate(hover.y),dx:0,dy:0};
        const points=(bends.length?orthogonalWire(a,b,bends):routeMount(a,b,drawing.nodes.filter(n=>n.id!==anchor.id))).map(p=>p.join(',')).join(' ');
        scene.append(svg('polyline',{points,stroke:'#2677bd','stroke-width':1.7,'stroke-dasharray':'5 3',fill:'none','pointer-events':'none'}));
      }
    }
    if(opticalStart&&hover) scene.append(svg('line',{
      x1:opticalStart.x,y1:opticalStart.y,x2:hover.x,y2:hover.y,stroke:mode==='ray'?mountColors.optical:mountColors.opticalAxis,
      'stroke-width':1.7,'stroke-dasharray':'5 3','pointer-events':'none'
    }));
    if(ghost) {
      const cursor=svg('g',{opacity:.56,'pointer-events':'none'});
      cursor.append(mountSymbolSvg(ghost.node,{mono:appearance.value==='print'}));
      if(ghost.a) cursor.append(svg('circle',{cx:ghost.b.x,cy:ghost.b.y,r:8,fill:'none',stroke:'#078868','stroke-width':2.4}));
      scene.append(cursor);
    }
    const selected=d.nodes.find(n=>n.id===selection);
    label.disabled=value.disabled=note.disabled=side.disabled=!selected;
    byId('mountOpticalProperties').hidden=domain!=='physics'||!opticalProperties[selected?.key];
    byId('mountLabelCaption').textContent=domain==='chemistry'?'Étiquette':selected?.key==='netLabel'?'Réseau':'Nom';
    for(const field of ['mountValueRow','mountNoteRow','mountPositionRow']) byId(field).hidden=domain==='chemistry';
    if(document.activeElement!==value) value.value=selected?.value??'';
    if(document.activeElement!==note) note.value=selected?.note??'';
    side.value=selected?.labelSide??'auto';
    if(!report.hidden) report.textContent=circuitReport(d);
    const custom=['custom','chemCustom'].includes(selected?.key);
    byId('mountPortTypeRow').hidden=!custom;
    if(custom) {
      portType.value=selected.portType??mountPort(selected,0).kind;
      portType.disabled=d.links.some(l=>l.a.id===selected.id||l.b.id===selected.id);
    }
    if(document.activeElement!==label) label.value=selected?.label??'';
    byId('mountRotate').disabled=byId('mountAngle').disabled=!selected;
    byId('mountDetach').disabled=!selected||!d.links.some(l=>l.rigid&&(l.a.id===selected.id||l.b.id===selected.id));
    byId('mountDelete').disabled=!selection;
    byId('mountExport').disabled=!d.nodes.length;
    byId('mountNumberNodes').disabled=byId('mountSolveCircuit').disabled=!d.nodes.length;
    byId('mountNumberNodes').setAttribute('aria-pressed',String(!!d.numbered));
    updateHint();
  }
  function buildPalette() {
    const term=normalize(search.value??'');
    const groups=[];
    function makeChoice(key) {
      const s=mountSymbols.get(key);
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
      return button;
    }
    for(const [name,keys] of libraryGroups) {
      if(family.value!=='all'&&family.value!==name) continue;
      const matches=keys.filter(key=>!term||normalize(mountSymbols.get(key).name+' '+key+' '+name).includes(term));
      if(!matches.length) continue;
      const buttons=matches.map(makeChoice);
      if(domain==='chemistry') {
        groups.push(...buttons);
        continue;
      }
      const section=el('section','');section.className='mount-symbol-group';
      const grid=el('div','');grid.className='mount-symbol-grid';grid.append(...buttons);
      section.append(el('h3',name),grid);
      groups.push(section);
    }
    palette.classList.toggle('categorized',domain==='physics');
    palette.replaceChildren(...(groups.length?groups:[el('p','Aucun symbole trouvé.')]));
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
  function makeNode(key,coords,d) {
    return {id:newId(),key,...coords,turn:0,
      label:domain==='physics'?nextCircuitReference(key,d.nodes):mountSymbols.get(key).label};
  }
  function duplicate() {
    const d=current(),n=d.nodes.find(node=>node.id===selection);
    if(!n) return;
    const copy={...n,...makeNode(n.key,{x:n.x+48,y:n.y+48},d),turn:n.turn};
    if(copy.label===mountSymbols.get(n.key).label) copy.label=n.label;
    selection=copy.id;commit({...d,nodes:[...d.nodes,copy]});
  }
  function remove() {
    if(!selection) return;
    const d=current(),id=selection;selection=null;anchor=null;staged=null;bends=[];
    const links=d.links.filter(l=>l.id!==id&&l.a.id!==id&&l.b.id!==id);
    const affected=new Set(d.links.filter(l=>!links.includes(l)).flatMap(l=>[l.a.id,l.b.id]));
    const retained=new Set(links.flatMap(l=>[l.a.id,l.b.id]));
    const nodes=d.nodes.filter(n=>n.id!==id&&(!hiddenOpticalPoints.includes(n.key)||!affected.has(n.id)||retained.has(n.id)));
    commit({...d,nodes,links});
  }
  function attachWire(data,ref) {
    const next=connectMount(data,anchor,ref,newId());
    if(next!==data&&bends.length) next.links.at(-1).bends=bends;
    return next;
  }
  function connectTargets(d,from,to) {
    const {a,b,kind}=chooseMountConnection(d,from,to);
    let next=connectMount(d,a,b,newId());
    if(bends.length&&kind==='electric') next.links.at(-1).bends=bends;
    anchor=null;bends=[];staged=null;bodyFrom=null;
    commit(next);status('Liaison créée · '+mountKinds[kind]);
  }
  function portClick(nodeId,p) {
    const d=staged??current(),ref={id:nodeId,port:p};
    if(anchor?.id===ref.id&&anchor.port===ref.port) {anchor=null;bends=[];staged=null;refresh();return;}
    if(bodyFrom) {connectTargets(d,bodyFrom,ref);return;}
    if(!anchor) {anchor=ref;refresh();return;}
    const next=attachWire(d,ref);
    anchor=null;bends=[];staged=null;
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
      for(const link of fresh.links) if(link.bends) link.bends=link.bends.map(([x,y])=>[x+dx,y+dy]);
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
      if(domain==='physics'&&physicsSectionFor(t)!==subject||term&&!normalize([t.name,t.category,t.purpose,t.law,t.notes].join(' ')).includes(term)) continue;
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
    for(const [key,section] of Object.entries(physicsSections)) byId(section.button).setAttribute('aria-pressed',String(key===subject));
    byId('mountAxis').hidden=byId('mountRay').hidden=!opticalMode();
    byId('mountJunction').hidden=check.hidden=!electricMode();
    byId('mountNumberNodes').hidden=byId('mountSolveCircuit').hidden=!electricMode();
    check.setAttribute('aria-expanded','false');report.hidden=true;
    byId('mountDetach').hidden=electricMode();
    const sections=domain==='physics'?physicsSections[subject]:null;
    libraryGroups=sections?physicsSymbolGroups(subject):profile.families.map((name,index)=>[
      name,[...mountSymbols].filter(([,spec])=>spec.domain===domain&&spec.family===index).map(([key])=>key)
    ]).filter(([,keys])=>keys.length);
    byId('mountLibraryHeading').textContent=sections?.name??'Verrerie et matériel';
    family.replaceChildren(...[['Toutes les catégories','all'],...libraryGroups.map(([name])=>[name,name])].map(([name,value])=>{
      const option=el('option',name);option.value=value;return option;
    }));
    family.value='all';family.hidden=false;search.value='';
    portType.replaceChildren(...profile.kinds.map(key=>{
      const option=el('option',mountKinds[key]);option.value=key;return option;
    }));
    templateSearch.value='';
    buildTemplateList();
    byId('mountKindsLegend').replaceChildren(...(sections?.kinds??profile.kinds).map(key=>{
      const li=el('li',mountKinds[key]);li.style.setProperty?.('--port-color',mountColors[key]);return li;
    }));
    panel.setAttribute('aria-label',domain==='chemistry'?'Atelier de montages de chimie':'Atelier de physique');
  }
  drawingSelect.onchange=()=>chooseDrawing(drawingSelect.value);
  portType.onchange=()=>safely(()=>alterNode(()=>({portType:portType.value})));
  search.oninput=family.onchange=buildPalette;
  function changeScope(next) {subject=next;selection=null;drag=null;populateProfile();buildPalette();pick('select');fit();onScopeChange?.();}
  for(const [key,section] of Object.entries(physicsSections)) byId(section.button).onclick=()=>changeScope(key);
  function opticalPoint(d,p,port,e) {
    if(port) {
      const id=port.getAttribute('data-mount-node'),index=Number(port.getAttribute('data-mount-port'));
      const node=d.nodes.find(node=>node.id===id),point=mountPort(node,index);
      if(point.kind===(mode==='ray'?'optical':'opticalAxis')) return {...point,ref:{id,port:index}};
    }
    const value=e.altKey?{...p}:{x:gridCoordinate(p.x),y:gridCoordinate(p.y)};
    if(e.shiftKey&&opticalStart) {
      const dx=value.x-opticalStart.x,dy=value.y-opticalStart.y;
      if(Math.abs(dx)>=Math.abs(dy)) value.y=opticalStart.y;else value.x=opticalStart.x;
    }
    return value;
  }
  function finishOptical(d,end) {
    if(!opticalStart) {opticalStart=end;refresh();return;}
    if(Math.hypot(end.x-opticalStart.x,end.y-opticalStart.y)<.5) return;
    const nodes=[...d.nodes],key=mode==='axis'?'opticalAxisPoint':'opticalRayPoint';
    const contact=({x,y,ref})=>{
      if(ref) return ref;
      const id=newId();nodes.push({id,key,x,y,turn:0,label:''});return {id,port:0};
    };
    const next=connectMount({...d,nodes},contact(opticalStart),contact(end),newId());
    if(mode==='ray'&&next.links.length>d.links.length) next.links.at(-1).ray=true;
    selection=next.links.at(-1)?.id??null;opticalStart=null;hover=null;commit(next);
  }
  function editOptics() {
    const node=current().nodes.find(n=>n.id===selection),fields=opticalProperties[node?.key];
    if(!fields) return;
    const raw=(entry,name)=>{
      const text=String(entry??'').trim();
      if(!text) return null;
      if(!/^[+−-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(text)) throw Error('Saisis un nombre pour '+name+'.');
      return Number(text.replace('−','-').replace(',','.'));
    };
    const input=(key,title)=>'<label>'+title+'<input type="text" inputmode="decimal" name="'+key+'"></label>';
    const focal=fields.includes('focal');
    modal(mountSymbols.get(node.key).name,fields.map(field=>input(field,opticalFields[field][0])).join('')+
      (focal?input('vergence','Vergence C (dioptries)'):''),
      data=>{
        let next=node;
        for(const field of fields) {
          let value=raw(data.get(field),opticalFields[field][0]);
          if(field==='focal'&&value==null) {
            const c=raw(data.get('vergence'),'la vergence');
            if(c!=null) value=1000/c;
          }
          next={...next,...updateOpticalProperty(next,field,value)};
        }
        commit({...current(),nodes:current().nodes.map(n=>n.id===node.id?next:n)});
      },'Appliquer');
    const inputs=byId('dialogForm').elements;
    if(!inputs) return;
    for(const field of fields) inputs[field].value=node.optics?.[field]??'';
    if(focal) {
      inputs.vergence.value=node.optics?.focal?Number((1000/node.optics.focal).toPrecision(8)):'';
      function sync(first,second) {
        try {
          const value=raw(first.value,'la propriété optique');
          second.value=value?Number((1000/value).toPrecision(10)):'';
        } catch {second.value='';}
      }
      inputs.focal.oninput=()=>sync(inputs.focal,inputs.vergence);
      inputs.vergence.oninput=()=>sync(inputs.vergence,inputs.focal);
    }
  }
  byId('mountOpticalProperties').onclick=()=>safely(editOptics);
  byId('mountAxis').onclick=()=>pick(mode==='axis'?'select':'axis');
  byId('mountRay').onclick=()=>pick(mode==='ray'?'select':'ray');
  function solveDialog() {
    const d=current(),{networks}=numberCircuit(d);
    if(!networks.length) {status('Ajoute un circuit électrique avant de lancer le calcul.');return;}
    if(!d.numbered) commit({...d,numbered:true});
    const result=el('pre','');
    result.className='symbolic-result';
    const reference=networks.some(net=>net.number==='0')?'<p>Masse du schéma · 0 V</p>':
      '<label>Référence (0 V)<select name="reference"><option value="">Automatique</option>'+
      networks.map(net=>'<option>'+net.number+'</option>').join('')+'</select></label>';
    function show(regime,reference) {
      try {result.textContent=circuitSolutionText(solveCircuit(d,{regime,reference}));}
      catch(error) {result.textContent=error.message;}
    }
    modal('Calcul symbolique du circuit','<label>Régime<select name="regime"><option value="laplace">Laplace / sinusoïdal</option>'+
      '<option value="dc">Continu établi</option></select></label>'+reference,data=>{
      show(data.get('regime'),data.get('reference'));return false;
    },'Calculer');
    byId('dialogBody').append(result);show('laplace');
  }
  function calloutDialog(node,point,index) {
    const old=node.callouts?.[index];
    if(!old&&(node.callouts?.length??0)>=16) throw Error('Cet objet a déjà 16 légendes.');
    const [x,y]=old?[old.x,old.y]:rotateCoordinates(point.x-node.x,point.y-node.y,-mountAngle(node));
    modal(old?'Modifier la légende fléchée':'Légende fléchée',
      '<label>Texte<textarea name="text" rows="3" maxlength="480" placeholder="H_{2}O ou cm^{3}"></textarea></label>'+
      '<label>Côté<select name="side"><option value="right">À droite</option><option value="left">À gauche</option></select></label>'+
      (old?'<p class="muted">Laisse le champ vide pour supprimer cette légende.</p>':''),data=>{
        const text=String(data.get('text')??'').trim(),side=data.get('side');
        if(!text&&!old) throw Error('Saisis le texte de la légende.');
        const drawing=current(),target=drawing.nodes.find(n=>n.id===node.id),callouts=[...(target.callouts??[])];
        if(old) callouts.splice(index,1,...(text?[{x,y,text,side}]:[]));
        else callouts.push({x,y,text,side});
        selection=node.id;
        commit({...drawing,nodes:drawing.nodes.map(n=>n.id===node.id?{...n,callouts}:n)});
      },'Appliquer');
    const controls=byId('dialogForm').elements;
    if(controls) {
      controls.text.value=old?.text??'';
      controls.side.value=old?.side??(point.x<node.x-4?'left':'right');
      controls.text.focus();
    }
  }
  byId('mountCallout').onclick=()=>pick(mode==='callout'?'select':'callout');
  byId('mountNumberNodes').onclick=()=>safely(()=>{const d=current();commit({...d,numbered:!d.numbered});});
  byId('mountSolveCircuit').onclick=()=>safely(solveDialog);
  function chooseJunction() {chosen='junction';pick('place');canvas.focus();}
  byId('mountJunction').onclick=chooseJunction;
  check.onclick=()=>{
    report.hidden=!report.hidden;check.setAttribute('aria-expanded',String(!report.hidden));refresh();
  };
  byId('mountSelect').onclick=()=>pick('select');
  byId('mountConnect').onclick=()=>pick(mode==='link'?'select':'link');
  byId('mountAngle').onclick=()=>safely(()=>{
    const node=current().nodes.find(n=>n.id===selection);
    if(!node) return;
    modal('Faire pivoter le montage',
      '<label>Angle (°)<input name="angle" type="number" step="any" value="0" required></label>'+
      '<label>Mode<select name="mode"><option value="relative">Ajouter à l’angle actuel</option><option value="absolute">Fixer l’orientation</option></select></label>',data=>{
        const angle=Number(data.get('angle'));
        if(!Number.isFinite(angle)) throw Error('Saisis un angle valide.');
        alterNode(n=>mountOrientation(angle+(data.get('mode')==='absolute'?0:mountAngle(n))));
      },'Faire pivoter');
  });
  byId('mountRotate').onclick=()=>safely(()=>alterNode(n=>({turn:(n.turn+1)%4})));
  byId('mountDelete').onclick=()=>safely(remove);
  byId('mountDetach').onclick=()=>safely(()=>{if(selection) {commit(detachMountNode(current(),selection));status('Pièce détachée.');}});
  byId('mountFit').onclick=fit;
  byId('mountMinus').onclick=()=>zoom(1.2);
  byId('mountPlus').onclick=()=>zoom(1/1.2);
  byId('mountUseTemplate').onclick=()=>safely(newTemplate);
  byId('mountExport').onclick=()=>safely(()=>saveSvg(new XMLSerializer().serializeToString(mountSvgExport(current(),{mono:appearance.value==='print'}))));
  label.onchange=()=>safely(()=>alterNode(()=>({label:label.value.trim().slice(0,100)})));
  value.onchange=()=>safely(()=>alterNode(()=>({value:value.value.trim()})));
  note.onchange=()=>safely(()=>alterNode(()=>({note:note.value.trim()})));
  side.onchange=()=>safely(()=>alterNode(()=>({labelSide:side.value})));
  appearance.onchange=()=>{showTemplate();refresh();};
  canvas.ondragover=e=>{
    if(!Array.from(e.dataTransfer.types).includes('application/x-orbital-symbol')) return;
    e.preventDefault();e.dataTransfer.dropEffect='copy';
  };
  canvas.ondrop=e=>safely(()=>{
    const key=e.dataTransfer.getData('application/x-orbital-symbol');
    if(mountSymbols.get(key)?.domain!==domain) return;
    e.preventDefault();
    const d=current(),node=makeNode(key,coords(e),d);
    const next=place(d,node,!e.altKey);
    selection=node.id;commit(next);pick('select');canvas.focus();
  });
  canvas.onpointerdown=e=>safely(()=>{
    if(e.button!==0&&e.button!==1) return;
    canvas.focus();
    if(e.button===1) {
      e.preventDefault();drag={pan:{...camera},p:coords(e),screen:{x:e.clientX,y:e.clientY},id:e.pointerId};
      canvas.setPointerCapture(e.pointerId);return;
    }
    const p=coords(e),d=staged??current(),port=e.target.closest('[data-mount-port]'),obj=e.target.closest('[data-mount-node]');
    const link=e.target.closest('[data-mount-link]'),bend=e.target.closest('[data-wire-bend]');
    if(opticalTool()) {finishOptical(d,opticalPoint(d,p,port,e));return;}
    const grip=e.target.closest('[data-mount-rotate]');
    if(grip&&['select','place'].includes(mode)) {
      if(mode==='place') pick('select');
      const n=d.nodes.find(node=>node.id===grip.getAttribute('data-mount-rotate'));
      drag={id:e.pointerId,rotating:n,source:d,startAngle:Math.atan2(p.y-n.y,p.x-n.x),r:Math.hypot(p.y-n.y,p.x-n.x)};
      canvas.setPointerCapture(e.pointerId);return;
    }
    const callout=e.target.closest('[data-mount-callout]');
    if(callout&&['select','callout'].includes(mode)) {
      const node=d.nodes.find(n=>n.id===callout.getAttribute('data-callout-node'));
      calloutDialog(node,p,Number(callout.getAttribute('data-mount-callout')));return;
    }
    const nodeId=obj?.getAttribute('data-mount-node');
    if(mode==='callout') {
      if(!nodeId) {status('Clique sur un objet pour y ancrer la légende.');return;}
      calloutDialog(d.nodes.find(n=>n.id===nodeId),p);return;
    }
    if(bend&&mode==='select') {
      const connection=d.links.find(l=>l.id===link.getAttribute('data-mount-link'));
      drag={id:e.pointerId,wire:connection,points:mountLinkPath(connection,d).slice(1,-1),index:Number(bend.getAttribute('data-wire-bend')),source:d};
      canvas.setPointerCapture(e.pointerId);return;
    }
    if(mode==='place') {
      if(link&&['junction','netLabel'].includes(chosen)) {
        const split=splitElectricWire(d,link.getAttribute('data-mount-link'),p,newId);
        let next=split.data;
        selection=split.ref.id;
        if(chosen==='netLabel') {
          const contact=mountPort(next.nodes.find(n=>n.id===split.ref.id),split.ref.port);
          const node=makeNode(chosen,{x:contact.x,y:contact.y},next);
          next=connectMount({...next,nodes:[...next.nodes,node]},split.ref,{id:node.id,port:0},newId());
          selection=node.id;
        }
        commit(next);pick('select');return;
      }
      const node=makeNode(chosen,p,d);
      const next=place(d,node,!e.altKey);
      selection=node.id;commit(next);ghost=null;refresh();return;
    }
    if(port) {portClick(port.getAttribute('data-mount-node'),Number(port.getAttribute('data-mount-port')));return;}
    if(mode==='link') {
      if(nodeId) {
        const ref={id:nodeId};
        if(anchor||bodyFrom) connectTargets(d,anchor??bodyFrom,ref);
        else {bodyFrom=ref;selection=nodeId;refresh();}
        return;
      }
      if(!electricMode()) return;
      if(link) {
        const split=splitElectricWire(d,link.getAttribute('data-mount-link'),p,newId);
        if(bodyFrom) {connectTargets(split.data,bodyFrom,split.ref);return;}
        if(anchor?.id===split.ref.id&&anchor.port===split.ref.port) return;
        if(anchor) {
          const next=attachWire(split.data,split.ref);
          anchor=null;bends=[];staged=null;commit(next);status('Fil raccordé à la jonction.');
        } else {
          anchor=split.ref;staged=split.data;refresh();
        }
      } else if(anchor&&bends.length<48&&mountPort(d.nodes.find(n=>n.id===anchor.id),anchor.port).kind==='electric') {
        bends=[...bends,[gridCoordinate(p.x),gridCoordinate(p.y)]];hover=p;refresh();
      }
      return;
    }
    if(obj) {
      selection=obj.getAttribute('data-mount-node');
      const n=d.nodes.find(n=>n.id===selection);
      drag={id:e.pointerId,p,n,source:d};canvas.setPointerCapture(e.pointerId);
    } else selection=link?.getAttribute('data-mount-link')??null;
    refresh();
  });
  canvas.ondblclick=e=>{
    const obj=e.target.closest('[data-mount-node]');
    if(!obj||e.target.closest('[data-mount-port]')) return;
    selection=obj.getAttribute('data-mount-node');refresh();label.focus();
  };
  canvas.onpointermove=e=>safely(()=>{
    const p=coords(e),d=current();
    if(opticalTool()&&opticalStart&&!drag) {hover=opticalPoint(d,p,e.target?.closest?.('[data-mount-port]'),e);refresh();return;}
    if(drag?.pan) {
      const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/camera.w,r.height/camera.h)||1;
      camera.x=drag.pan.x-(e.clientX-drag.screen.x)/scale;camera.y=drag.pan.y-(e.clientY-drag.screen.y)/scale;refresh();return;
    }
    if(drag?.rotating&&drag.id===e.pointerId) {
      const {rotating:n,startAngle,source,r}=drag;
      let degrees=(Math.atan2(p.y-n.y,p.x-n.x)-startAngle)*180/Math.PI;
      if(e.shiftKey) degrees=Math.round(degrees/15)*15;
      const theta=startAngle+degrees*Math.PI/180;
      drag.rotationPoint={x:n.x+r*Math.cos(theta),y:n.y+r*Math.sin(theta)};
      drag.preview=moveMountNode(source,n.id,mountOrientation(mountAngle(n)+degrees));
      refresh();return;
    }
    if(drag?.wire&&drag.id===e.pointerId) {
      const {wire,source,index,points}=drag;
      const route=points.map((point,i)=>i===index?[gridCoordinate(p.x),gridCoordinate(p.y)]:point);
      drag.preview={...source,links:source.links.map(l=>l===wire?{...wire,bends:route}:l)};
      refresh();return;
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
      if(state.wire||state.rotating) {commit(state.preview);return;}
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
      e.key==='Escape'?()=>{selection=null;pick('select');}:
      e.key.toLowerCase()==='e'?()=>label.focus():e.key.toLowerCase()==='w'?()=>pick('link'):
      e.key.toLowerCase()==='j'&&electricMode()?chooseJunction:e.key.toLowerCase()==='d'&&electricMode()?duplicate:moves[e.key]?()=>alterNode(n=>({x:n.x+moves[e.key][0],y:n.y+moves[e.key][1]})):null;
    if(action) {e.preventDefault();e.stopPropagation();safely(action);}
  };
  return {
    show(nextDomain='physics',nextSubject) {
      domain=nextDomain;
      if(nextSubject&&Object.hasOwn(physicsSections,nextSubject)) subject=nextSubject;
      opened=true;panel.hidden=false;selection=null;drag=null;
      populateProfile();buildPalette();pick('select');fit();
    },
    hide() {opened=false;panel.hidden=true;drag=null;anchor=null;ghost=null;staged=null;bends=[];bodyFrom=null;opticalStart=null;},
    refresh,fit,
    scope:()=>domain==='chemistry'?'chemistry':subject,
    gridVisible:()=>showGrid,
    toggleGrid(){showGrid=!showGrid;refresh();return showGrid;},
    page() {selection=null;anchor=null;drag=null;ghost=null;staged=null;bends=[];bodyFrom=null;opticalStart=null;if(opened) fit();}
  };
}
