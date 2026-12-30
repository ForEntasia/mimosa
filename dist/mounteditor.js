import {studies,studyPanel,identifySpice} from './studies.js';
import {mountToolbar} from './barre.js';
import {digitalDialog} from './digital.js';
import {nonlinearDialog} from './nonlinear.js';
import {ampNetworkDialog} from './ampnetwork.js';
import {stabilityDialog} from './stability.js';
import {fourierDialog} from './fourier.js';
import {generatorDialog} from './generator.js';
import {scopeDialog} from './oscilloscope.js';
import {simulationDialog} from './simulation.js';
import {energyDialog} from './energy.js';
import {transientDialog} from './transient.js';
import {lessonDialog} from './lesson.js';
import {theoremDialog} from './theorems.js';
import {modelFor,cleanRealModel,realFields} from './nonideal.js';
import {compareModels,measurementText,nominalValue,circuitNumbers,normalizeElectricalValue} from './measured.js';
import {bodeDialog} from './bode.js';
import {amplifierDialog} from './analog.js';
import {tipFields,readTips} from './scientifictext.js';
import {symbolIndex} from './symbolindex.js';
import {inspectorPanel} from './inspectorpanel.js';
import {contextIds,orderEntries} from './contextmenu.js';
import {alignMove} from './alignement.js';
import {singleStop,step} from './parcours.js';
import {bindCanvasZoom,boundedZoom,readRotation,rotationStep,snapRotation} from './canvascontrols.js';
import {glassware} from './glassware.js';
import {scientificArt} from './scientificcatalog.js';
import {groupMembers,groupSelection,ungroup,extractMembers,duplicateLayer,stackSelection,arrangeUnits,groupFrame,transformGroup,connectedSelection,copyMountSelection,geometryBounds,mountItems,pasteMountSelection,selectedNodeIds,selectionInArea,transformMountSelection} from './mountselection.js';
import {exportMountTikz} from './tikz.js';
import {defaultTips,guideTypes,isSpatialGuide,isMechanicalTrajectory,isMechanicalVector,mechanicalStroke,mechanicalStyles,nearestTrajectoryParameter} from './mechanics.js';
import {catalogProvenance,opticSources,opticVectors,cleanOpticVector,cleanOpticProvenance,localOpticSvg} from './opticassets.js';
import {circuitReadings,readingSenses} from './etudes.js';
import {isBody,bodySupport,proposeForces,forceBalance,drawBalance} from './bilan.js';
import {describeImage,lensImage,diffractionParts,parallelOpticalBeam,evaluateStudy,opticalFormulaCodes,opticalStudies,opticalStudyCsv,projectLensConstruction,resolveOpticalStudy,studyDefaults} from './optics.js';
import {diagnoseCircuit,supportsCircuitModel,solvableParts,solveCircuit,circuitSolutionText} from './circuitsolve.js';
import {circuitLoops,shortedParts,wireBranch,replaceDipole,convertPair,cleanWires,insertable,insertDipole,joinCrossing,renewCircuitReferences,circuitReport,nextCircuitReference,numberCircuit} from './electric.js';
import {physicsSections,physicsSectionFor,physicsSymbolGroups,explainedMountTemplates,firstDrawers} from './mountlibrary.js';
import {calibratedVolume} from './contents.js';
import {jointStatus,isCircuitSymbol,hasAxialLeads,resistorShapes,mountConnectionOptions,rewireMount,releaseMountEnd,hoseKinds,isLooseEnd,paintable,mountLinkMode,blankMount,chooseMountConnection,connectMount,detachMountNode,gridCoordinate,instantiateMount,mountBounds,mountConnectionTarget,mountExtent,mountResize,mountKinds,opticConnectionStyles,mountLinkPath,mountLayerFor,mountLayers,mountLayerState,mountGuideInputs,traceMountLink,mountPort,mountAngle,mountOrientation,rotateCoordinates,mountProfile,mountSymbols,rigidMembers,moveMountNode,opticalFields,opticalProperties,updateOpticalProperty,orthogonalWire,routeMount,smartMountSnap,splitElectricWire,validateMount} from './mounts.js';
import {fittingPreview,mountColors,mountSvgExport,mountSymbolSvg,paintMount} from './mountview.js';

const freeEndpoints=new Set(['opticalRayPoint','opticalAxisPoint','mechanicalEnd']);

export function initMountEditor(api) {
  const {byId,svg,read,write,status,saveSvg,saveTikz,newId,modal,onScopeChange,drawings,activeDrawing,chooseDrawing,saveCsv,cleanView,letter=key=>key,keyLabel=key=>key.toUpperCase()}=api;
  const panel=byId('mountsWorkspace'),canvas=byId('mountStage'),scene=byId('mountScene');
  const label=byId('mountLabel'),palette=byId('mountSymbols'),search=byId('mountSearch'),family=byId('mountFamily');
  const appearance=byId('mountAppearance'),value=byId('mountValue'),note=byId('mountNote'),side=byId('mountLabelSide');
  const drawingSelect=byId('mountDrawing'),check=byId('mountCircuitCheck'),report=byId('mountCircuitReport');
  const template=byId('mountTemplate'),templateSearch=byId('mountTemplateSearch'),templateDetails=byId('mountTemplateDetails'),hint=byId('mountHint'),grid=byId('mountGridOverlay'),portType=byId('mountPortType');
  let libraryGroups=[],drawingOptions='';
  const quickLink=byId('mountQuickLink'),inspector=byId('mountMechanicsInspector'),props=byId('mountProperties');
  const inspectFields={x:byId('mountInspectX'),y:byId('mountInspectY'),angle:byId('mountInspectAngle'),scale:byId('mountInspectScale')};
  let mechanicsTab='models',inspectSignature='';

  const opticsSelect=byId('opticsStudyType');
  const defaultGrid=()=>({type:'points',step:12,angle:15,snap:true});
  let opticalGrid=defaultGrid(),mechanicalGrid=defaultGrid(),lastPointer=null;
  const grids={points:'Cartésienne pointillée',cartesian:'Cartésienne',axis:'Optique',polar:'Polaire',
    iso:'Isométrique',time:'Temporelle',space:'Spatiale',scientific:'Scientifique',none:'Plan libre'};
  const mechanicalGrids=Object.fromEntries(['points','cartesian','polar','iso','none'].map(type=>[type,grids[type]]));
  let index,starred,recents,starKey,recentKey;
  const localLists=new Map();
  function storedKeys(name) {
    if(!localLists.has(name)) {
      let keys=[];
      try {
        const saved=JSON.parse(localStorage.getItem(name)??'[]');
        if(Array.isArray(saved)) keys=saved.filter(key=>typeof key==='string');
      } catch {}
      localLists.set(name,[...new Set(keys)]);
    }
    return localLists.get(name).filter(key=>index.get(key));
  }
  function saveKeys(name,keys) {
    localLists.set(name,[...keys]);
    try {localStorage.setItem(name,JSON.stringify([...keys]));} catch {}
  }
  try {
    const saved=JSON.parse(localStorage.getItem('orbital-optics-grid')??'null');
    if(saved&&Object.hasOwn(grids,saved.type)&&saved.step>=1&&saved.step<=200&&saved.angle>=5&&saved.angle<=90) opticalGrid=saved;
    const geometry=JSON.parse(localStorage.getItem('orbital-mechanics-grid')??'null');
    if(geometry&&Object.hasOwn(mechanicalGrids,geometry.type)&&geometry.step>=1&&geometry.step<=200&&geometry.angle>=5&&geometry.angle<=90)
      mechanicalGrid=geometry;
  } catch {}
  for(const name of new Set(Object.values(opticalStudies).map(item=>item.group))) {
    const group=el('optgroup','');group.label=name;
    for(const [key,item] of Object.entries(opticalStudies)) if(item.group===name) {
      const option=el('option',item.title);option.value=key;group.append(option);
    }
    opticsSelect.append(group);
  }
  opticsSelect.value='lens';
  const safeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  function readNumber(raw,name) {
    const text=String(raw??'').trim();
    if(!text) return null;
    const value=Number(text.replace('−','-').replace(',','.'));
    if(!Number.isFinite(value)) throw Error('Saisis un nombre pour '+name+'.');
    return value;
  }
  function snapGrid(p,enabled,onAxis=false,settings=opticalGrid) {
    if(!enabled||!settings.snap||settings.type==='none') return p;
    const {step,type,angle}=settings,round=x=>Math.round(x/step)*step;
    if(type==='iso'&&settings===mechanicalGrid) {
      const row=round(p.y),offset=(Math.round(row/step)%2)*step/2;
      return {x:round(p.x-offset)+offset,y:row};
    }
    const origin={x:480,y:300};
    if(type==='polar') {
      const theta=angle*Math.PI/180,rad=round(Math.hypot(p.x-origin.x,p.y-origin.y));
      const a=theta*Math.round(Math.atan2(p.y-origin.y,p.x-origin.x)/theta);
      return {x:origin.x+rad*Math.cos(a),y:origin.y+rad*Math.sin(a)};
    }
    return {x:round(p.x),y:type==='axis'&&onAxis?origin.y:round(p.y)};
  }
  let snapPrefs={enabled:true,radius:8};
  try {
    const saved=JSON.parse(localStorage.getItem('mimosa-mount-snap'));
    if(typeof saved?.enabled==='boolean'&&Number.isInteger(saved.radius)&&saved.radius>=2&&saved.radius<=24)
      snapPrefs={enabled:saved.enabled,radius:saved.radius};
  } catch {}
  byId('mountSnap').onclick=()=>modal('Accrochage des objets',
    '<label><input name="enabled" type="checkbox" '+(snapPrefs.enabled?'checked':'')+'> Activer les cibles et la grille lors du placement</label>'+
    '<label>Tolérance des cibles (pixels)<input name="radius" type="number" min="2" max="24" value="'+snapPrefs.radius+'"></label>'+
    '<p>De 2 à 24 pixels, quel que soit le zoom. Maintiens Alt pour placer librement un objet.</p>',fields=>{
      const radius=Number(fields.get('radius'));
      if(!Number.isInteger(radius)||radius<2||radius>24) throw Error('Choisis un nombre entier de 2 à 24.');
      snapPrefs={enabled:!!fields.get('enabled'),radius};
      try {localStorage.setItem('mimosa-mount-snap',JSON.stringify(snapPrefs));} catch {}
      ghost=null;refresh();
    });
  function mountPlan(data,node,magnet) {
    if(!magnet||!snapPrefs.enabled) return {node};
    const grid=mechanicalMode()?mechanicalGrid:opticalMode()?opticalGrid:null;
    const onAxis=opticalMode()&&(opticalProperties[node.key]?.includes('focal')||['laser','rayObject','screen','slit','doubleSlit','grating','pointLight','plate'].includes(node.key));
    const fallback={node:{...node,...(grid?snapGrid(node,true,onAxis,grid):{x:gridCoordinate(node.x),y:gridCoordinate(node.y)})}};
    if(freeEndpoints.has(node.key)||grid&&(!grid.snap||['none','polar','iso'].includes(grid.type))) return fallback;
    const box=canvas.getBoundingClientRect(),scale=Math.min(box.width/camera.w,box.height/camera.h)||1;
    const previous=drag?.plan?.target?.id??ghost?.target?.id;
    const plan=smartMountSnap(data,node,{scale,previous,radius:snapPrefs.radius,ports:!grid,
      exclude:n=>freeEndpoints.has(n.key)});
    if(onAxis&&grid.type==='axis'&&plan?.node.y!==300) return fallback;
    return plan??(drag?.n?{node}:fallback);
  }
  let insideGroup=null;
  let multi=new Set(),overlap=null,clipboard=null,pasting=0,layerSignature='';
  const selectedIds=()=>multi.size?new Set(multi):new Set(selection?[selection]:[]);
  function selectMany(ids) {
    const ordered=[...ids];
    selection=ordered.length===1?ordered[0]:null;
    multi=ordered.length>1?new Set(ordered):new Set();
  }
  // Orientation du symbole en main, et nombre de poses faites avec Maj.
  let heldAngle=0,heldCount=0;
  const openDrawers=new Map();
  let chosen=null,selection=null,anchor=null,mode='select',drag=null,ghost=null,opened=false,showGrid=true;
  let readingTrouble='',subject='electric',bends=[],staged=null,bodyFrom=null,opticalStart=null,linkTarget=null;
  const opticalMode=()=>domain==='physics'&&subject==='optics';
  const opticalTool=()=>['axis','ray','beam'].includes(mode);
  const mechanicalMode=()=>domain==='physics'&&subject==='mechanics';
  const electricMode=()=>domain==='physics'&&subject==='electric';
  let camera={x:0,y:0,w:960,h:600},hover=null,domain='physics',paletteDrag=null;
  function el(tag,name) {const node=document.createElement(tag);node.textContent=name;return node;}
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  const templateLists={physics:explainedMountTemplates('physics'),chemistry:explainedMountTemplates('chemistry')};
  const arrangeBar=mountToolbar(byId),studyFamily=byId('studyFamily');
  const bank=studies(templateLists.physics);
  templateLists.physics.push(...bank);
  for(const name of new Set(bank.map(t=>t.category))) studyFamily.append(el('option',name));
  studyFamily.onchange=()=>{templateSearch.value='';buildTemplateList();};

  function safely(action) {try {action();}catch(e){if(api.fail) api.fail(e);else status(e.message);}}
  function current() {return read()??blankMount(domain);}
  function place(data,node,magnet=true) {
    const plan=mountPlan(data,node,magnet);
    const exists=data.nodes.some(n=>n.id===node.id),nodes=exists?data.nodes.map(n=>n.id===node.id?plan.node:n):[...data.nodes,plan.node];
    const draft=exists?moveMountNode(data,node.id,plan.node):{...data,nodes};
    return plan.a?connectMount(draft,plan.a,plan.b,newId()):draft;
  }
  function commit(data,{layerChange=false}={}) {
    const before0=current();
    const next=validateMount(data);
    if(!layerChange) {
      const currentData=current(),layer=mountLayerState(currentData),nextLayer=mountLayerState(next);
      const before=new Map(mountItems(currentData).map(item=>[item.id,item]));
      const after=new Map(mountItems(next).map(item=>[item.id,item]));
      const lockedChanged=[...before.values()].some(item=>(layer(item).locked||layer(item).hidden)&&JSON.stringify(item)!==JSON.stringify(after.get(item.id)));
      const lockedAdded=[...after.values()].some(item=>nextLayer(item).locked&&
        (!before.has(item.id)||mountLayerFor(item)!==mountLayerFor(before.get(item.id))));
      if(lockedChanged||lockedAdded) {
        refresh();throw Error('Le calque est verrouillé. Déverrouille-le pour modifier ses éléments.');
      }
    }
    const shorted=electricMode()&&next.links.length>before0.links.length?newShorts(before0,next):'';
    write(next);refresh();
    // Après le message de la commande elle-même.
    if(shorted) Promise.resolve().then(()=>status('Court-circuit aux bornes de '+shorted+'. Annule avec Ctrl+Z, ou supprime le fil.'));
  }
  function handleScale() {
    const box=canvas.getBoundingClientRect();
    const scale=Math.min(box.width/camera.w,box.height/camera.h)||1;
    return Math.max(.25,Math.min(5,1/scale));
  }
  function coords(event) {
    const r=canvas.getBoundingClientRect();
    const scale=Math.min(r.width/camera.w,r.height/camera.h)||1;
    return {x:camera.x+(event.clientX-r.left-(r.width-camera.w*scale)/2)/scale,
      y:camera.y+(event.clientY-r.top-(r.height-camera.h*scale)/2)/scale};
  }
  function pick(newMode) {
    if(['place','link','callout'].includes(newMode)) multi.clear();
    mode=newMode;canvas.setAttribute('data-tool',mode);anchor=null;ghost=null;hover=null;linkTarget=null;bends=[];staged=null;bodyFrom=null;opticalStart=null;
    if(mode!=='place') chosen=null;
    heldAngle=0;heldCount=0;
    byId('mountRectangleSelect').setAttribute('aria-pressed',String(mode==='rectangle'));
    byId('mountLassoSelect').setAttribute('aria-pressed',String(mode==='lasso'));
    byId('mountSelect').setAttribute('aria-pressed',String(mode==='select'));
    byId('mountConnect').setAttribute('aria-pressed',String(mode==='link'));
    byId('mountCallout').setAttribute('aria-pressed',String(mode==='callout'));
    byId('mountAxis').setAttribute('aria-pressed',String(mode==='axis'));
    byId('mountBeam').setAttribute('aria-pressed',String(mode==='beam'));
    byId('mountRay').setAttribute('aria-pressed',String(mode==='ray'));
    byId('mountPan').setAttribute('aria-pressed',String(mode==='pan'));
    byId('mountForce').setAttribute('aria-pressed',String(mode==='link'&&quickLink.value==='force'));
    for(const button of palette.querySelectorAll('[data-mount-choice]')) button.setAttribute('aria-pressed',String(button.getAttribute('data-mount-choice')===chosen));
    refresh();
  }
  function updateHint() {
    if(mode==='pan') hint.textContent='Glisse pour déplacer la feuille · Échap revient à la sélection.';
    else if(mode==='rectangle'||mode==='lasso') hint.textContent='Glisse pour sélectionner · Maj ajoute ou retire · Échap annule.';
    else if(linkTarget?.blocked) hint.textContent='Borne incompatible, déjà utilisée ou déjà reliée.';
    else if(linkTarget?.wireId) hint.textContent='Relâche ou clique pour créer une jonction sur le fil.';
    else if(linkTarget) hint.textContent=(drag?.linkFrom?'Relâche':'Clique')+' pour confirmer · '+mountKinds[linkTarget.end.kind];
    else if(drag?.rewire) hint.textContent=drag.canRelease?'Dans le vide, relâche pour conserver le raccord ou maintiens Alt pour détacher.':'Vise une autre borne · Relâche dans le vide pour conserver le raccord.';
    else if(mode==='select'&&selection&&!anchor&&current().links.some(l=>l.id===selection&&!l.rigid)) hint.textContent='Glisse une poignée carrée pour changer de borne · Échap annule.';
    else if(anchor&&mode==='select') hint.textContent='Vise une borne compatible · Échap annule.';
    else if(mode==='select') hint.textContent=multi.size?multi.size+' éléments sélectionnés · Glisse pour les déplacer.':
      'Glisse un objet pour le déplacer, une borne pour relier ou le fond pour sélectionner.';
    else if(opticalTool()) hint.textContent=opticalStart?'Clique sur l’arrivée. Maj aligne le tracé, Alt désactive la grille.':
      mode==='axis'?'Clique sur la première extrémité de l’axe.':'Clique à l’origine du rayon, puis vers sa direction de propagation.';
    else if(mode==='callout') hint.textContent='Clique sur le point que la flèche doit désigner.';
    else if(bodyFrom) hint.textContent='Clique sur un autre objet ou sur sa borne.';
    else if(mode==='place') hint.textContent='Clique pour poser '+mountSymbols.get(chosen).name.toLowerCase()+(electricMode()&&insertable.includes(chosen)?', aussi sur un fil':'')+' · Maj le garde en main · '+keyLabel('r')+' tourne · Échap le range.';
    else if(anchor) hint.textContent=electricMode()?'Clique sur une borne, un objet ou un fil. Un clic sur la grille fixe un coude.':'Clique sur le deuxième objet ou sur une borne compatible.';
    else if(mode==='link') hint.textContent=mechanicalMode()?'Choisis une ancre ou clique dans le vide pour créer une extrémité libre.':
      'Glisse d’une borne à l’autre ou clique sur deux objets'+(electricMode()?' ou fils.':'.');
    else hint.textContent='Glisse le corps pour déplacer, ou tire un coin du cadre pour redimensionner.';
  }
  function paintWorkspace(d) {
    const drawing=drag?.preview??staged??d;
    scene.replaceChildren(paintMount(cleanView()?d:drawing,{interactive:!cleanView(),
      groupFrame:!cleanView()&&multi.size?groupFrame(drawing,multi):null,
      selected:cleanView()?null:selection,multi:cleanView()?null:multi,from:anchor,rotationPoint:drag?.rotationPoint,
      mechanic:mechanicalMode(),opticPorts:opticalTool()||mode==='link'||!!anchor,mechanicalPorts:mode==='link'||!!anchor,transformHandles:mode==='select',controlScale:handleScale(),mono:appearance.value==='print'}));
    if(!cleanView()) renderMountInteraction(drawing);
  }
  const groupInspector=inspectorPanel(byId('mountGroupInspector'),{
    read:current,selection:selectedIds,scope:()=>opened&&!cleanView()&&!drag&&!staged?scope():null,
    preview:next=>scene.replaceChildren(paintMount(next,{interactive:true,mechanic:mechanicalMode(),
      mono:appearance.value==='print',controlScale:handleScale()})),
    restore:()=>{if(opened) paintWorkspace(current());},apply:commit,status
  });
  const valueError=byId('mountValueError');
  let invalidNode=null;
  function showValueError(message=''){
    invalidNode=message?selection:null;
    value.setAttribute('aria-invalid',String(!!message));
    valueError.textContent=message;
    valueError.hidden=!message;
  }
  function refresh() {
    if(!opened) return;
    api.refreshed?.();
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
    if(!drag?.pan) api.views().set(viewKey(),{...camera});
    if(drawingSelect.value!==selectedDrawing) drawingSelect.value=selectedDrawing??'';
    const d=current();
    const parent=d.groups?.find(g=>g.id===insideGroup);
    if(!parent||parent.hidden||parent.locked) insideGroup=null;
    byId('mountLeaveGroup').hidden=!insideGroup;
    byId('mountLeaveGroup').textContent=insideGroup?'↑ '+parent.name:'Remonter';
    byId('mountLayers').hidden=domain!=='physics';
    if(mechanicalMode()||multi.size||d.groups||d.layers) {
      const layer=mountLayerState(d),available=new Set(mountItems(d).filter(item=>!layer(item).locked&&!layer(item).hidden).map(item=>item.id));
      selectMany([...selectedIds()].filter(id=>available.has(id)));
    }
    if(bodyFrom&&!d.nodes.some(n=>n.id===bodyFrom.id)) bodyFrom=null;
    if(selection&&!d.nodes.some(n=>n.id===selection)&&!d.links.some(l=>l.id===selection)&&!(d.guides??[]).some(g=>g.id===selection)) selection=null;
    if(anchor&&!(staged??d).nodes.some(n=>n.id===anchor.id)) anchor=null;
    byId('mountZoom').textContent=Math.round(96000/camera.w)+' %';
    canvas.setAttribute('viewBox',`${camera.x} ${camera.y} ${camera.w} ${camera.h}`);
    grid.style.display=showGrid&&!cleanView()?'':'none';
    // La grille déborde du cadre : une feuille plus haute ou plus large reste quadrillée partout.
    grid.setAttribute('x',camera.x-camera.w);grid.setAttribute('y',camera.y-camera.h);
    grid.setAttribute('width',3*camera.w);grid.setAttribute('height',3*camera.h);
    paintWorkspace(d);
    if(opticalMode()||mechanicalMode()) renderGrid();
    const selected=d.nodes.find(n=>n.id===selection);
    label.disabled=value.disabled=note.disabled=side.disabled=!selected;
    const sheet=byId('mountComponentSheet');
    sheet.hidden=!electricMode()||!mountSymbols.get(selected?.key)?.component;
    sheet.onclick=()=>safely(()=>componentSheet(selected.key,true));
    byId('mountElectricStyle').hidden=!electricMode();
    byId('mountElectricStyle').disabled=!isCircuitSymbol(selected?.key);
    byId('mountElectricStyle').title=isCircuitSymbol(selected?.key)?'Régler le symbole sélectionné':'Sélectionner un composant électrique';
    byId('mountContents').hidden=!glassware.get(selected?.key)?.interior;
    byId('mountScientificStyle').hidden=!glassware.has(selected?.key)&&scientificArt.get(selected?.key)?.usage!=='object';
    byId('mountOpticalProperties').hidden=domain!=='physics'||!(opticalProperties[selected?.key]||catalogProvenance(selected?.key)||opticVectors[selected?.key]);
    const link=d.links.find(l=>l.id===selection);
    byId('mountHose').hidden=!link||!hoseKinds.has(mountPort(d.nodes.find(n=>n.id===link.a.id),link.a.port).kind);
    byId('mountMechanicalConnection').hidden=!(mechanicalMode()||link?.mechanical);
    byId('mountMechanicalConnection').disabled=!link?.mechanical;
    const guide=d.guides?.find(g=>g.id===selection);
    byId('mountMechanicalGuide').textContent=guide?'Modifier la construction…':'Construction…';
    byId('mountPendulumAngle').hidden=selected?.key!=='pendulum';
    byId('mountOpticConnection').disabled=!link||mountPort(d.nodes.find(n=>n.id===link.a.id),link.a.port).kind!=='optical';
    for(const id of ['opticsStudyEdit','opticsStudyCsv','opticsStudyResult']) byId(id).disabled=!selected?.study;
    byId('mountLabelCaption').textContent=domain==='chemistry'?'Étiquette':selected?.key==='netLabel'?'Réseau':'Nom';
    for(const field of ['mountValueRow','mountNoteRow','mountPositionRow']) byId(field).hidden=domain==='chemistry';
    if(invalidNode&&invalidNode!==selected?.id) showValueError();
    if(!invalidNode&&document.activeElement!==value) value.value=selected?.value??'';
    if(document.activeElement!==note) note.value=selected?.note??'';
    side.value=selected?.labelSide??'auto';
    const shorts=electricMode()?shortedParts(d).length:0;
    check.textContent=shorts?'⚠ Réseaux · '+shorts+' court-circuit(s)':'Réseaux';
    if(!report.hidden) report.textContent=circuitReport(d);
    const custom=['custom','chemCustom'].includes(selected?.key);
    byId('mountPortTypeRow').hidden=!custom;
    if(custom) {
      portType.value=selected.portType??mountPort(selected,0).kind;
      portType.disabled=d.links.some(l=>l.a.id===selected.id||l.b.id===selected.id);
    }
    if(document.activeElement!==label) label.value=selected?.label??'';
    byId('mountRotate').disabled=byId('mountAngle').disabled=!selected&&!(multi.size&&selectedNodeIds(d,multi).length);
    byId('mountFocus').disabled=byId('mountOpticDuplicate').disabled=!selection&&!multi.size;
    byId('mountConnected').disabled=!multi.size&&!selected&&!link;
    byId('mountCopySelection').disabled=byId('mountCutSelection').disabled=!selection&&!multi.size;
    byId('mountPasteSelection').disabled=!pasteReady();
    byId('mountArrangeSelection').disabled=!selectedNodeIds(d,selectedIds()).length;
    byId('mountDetach').disabled=!selected||!d.links.some(l=>l.rigid&&(l.a.id===selected.id||l.b.id===selected.id));
    byId('mountDelete').disabled=!selection&&!multi.size;
    byId('mountExport').disabled=byId('mountTikz').disabled=!d.nodes.length;
    byId('mountNumberNodes').disabled=byId('mountSolveCircuit').disabled=!d.nodes.length;
    byId('mountNumberNodes').setAttribute('aria-pressed',String(!!d.numbered));
    byId('mountReadings').disabled=!d.nodes.length;byId('mountReadings').setAttribute('aria-pressed',String(!!d.readings));
    const trouble=d.readings&&electricMode()?circuitReadings(d)?.error:'';
    if(trouble&&trouble!==readingTrouble) status('U et I non affichés · '+trouble);
    readingTrouble=trouble;
    if(mechanicalMode()) renderMechanicsInspector(d,selected,link,guide);
    else {
      const active=mechanicsTab==='inspect';
      byId('mountPropsPane').hidden=!active;
      byId('mountModelsPane').hidden=active;
      byId('mountInspectTab').setAttribute('aria-pressed',String(active));
      byId('mountModelsTab').setAttribute('aria-pressed',String(!active));
      byId('mountPropsHelp').textContent=selected?mountSymbols.get(selected.key).name:
        link?'Liaison sélectionnée.':multi.size?'Sélection multiple.':'Sélectionne un objet sur la feuille.';
      props.hidden=!selected;
    }
    groupInspector.refresh();
    arrangeBar(scope());
    updateHint();
  }
  function renderMechanicsInspector(d,node,link,guide) {
    const active=mechanicsTab==='inspect',target=node??link??guide,layerPane=mechanicsTab==='layers';
    inspector.hidden=!active;
    byId('mountLayersPane').hidden=!layerPane;
    byId('mountModelsPane').hidden=mechanicsTab!=='models';
    byId('mountLayersTab').setAttribute('aria-pressed',String(layerPane));
    if(layerPane) renderLayers(d);
    byId('mountInspectTab').setAttribute('aria-pressed',String(active));
    byId('mountModelsTab').setAttribute('aria-pressed',String(mechanicsTab==='models'));
    byId('mountInspectTitle').textContent=node?mountSymbols.get(node.key).name:link?
      mechanicalStyles[link.mechanical?.style]??'Liaison':guide?guideTypes[guide.type].name:multi.size?multi.size+' éléments':'Sélection';
    byId('mountInspectHelp').textContent=node?'Position et orientation dans la feuille.':
      link?'Les extrémités libres se déplacent par glissement.':
      guide?'Les points et tracés associés pilotent la construction.':multi.size?'Glisse un objet de la sélection pour déplacer le groupe.':'Clique sur un objet, une liaison ou une construction.';
    byId('mountInspectCoordinates').hidden=!node;
    byId('mountInspectLink').hidden=!link?.mechanical;
    props.hidden=!node;
    if(node) for(const [key,input] of Object.entries(inspectFields)) {
      if(document.activeElement!==input) input.value=String(Number((key==='angle'?mountAngle(node):node[key]??1).toFixed(2)));
    }
    if(link?.mechanical) {
      const field=byId('mountInspectLinkLabel');
      if(document.activeElement!==field) field.value=link.mechanical.label??'';
      const path=mountLinkPath(link,d),a=path[0],b=path.at(-1);
      const distance=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1}).format(Math.hypot(b[0]-a[0],b[1]-a[1]));
      byId('mountInspectLinkLength').textContent='Distance entre les ancres · '+distance+' u.';
    }
    const ids=selectedIds(),layerSelect=byId('mountSelectionLayer'),available=mountLayers(d);
    byId('mountSelectionLayerRow').hidden=!ids.size;

    const layerLabelKey=JSON.stringify(available);
    if(layerSelect.getAttribute('data-layers')!==layerLabelKey) {
      layerSelect.setAttribute('data-layers',layerLabelKey);
      layerSelect.replaceChildren(el('option',''));
      for(const layer of available) {
        const option=el('option',layer.name);option.value=layer.id;layerSelect.append(option);
      }
    }
    const assignments=new Set(mountItems(d).filter(item=>ids.has(item.id)).map(mountLayerFor));
    layerSelect.value=assignments.size===1?[...assignments][0]:'';
    const signature=String(multi.size)+':'+String(target?.id??'')+':'+String(!!link?.mechanical)+':'+String(node?.key??'');
    if(signature===inspectSignature) return;
    inspectSignature=signature;
    const actions=byId('mountInspectActions');actions.replaceChildren();
    function action(text,run) {
      const button=el('button',text);button.type='button';button.onclick=()=>safely(run);actions.append(button);
    }
    if(link?.mechanical) action('Paramètres…',()=>byId('mountMechanicalConnection').onclick());
    if(guide) action('Paramètres…',()=>byId('mountMechanicalGuide').onclick());
    if(node?.key==='pendulum') action('Angle du pendule…',editPendulum);
    if(target||multi.size) action('Dupliquer',duplicate);
    if(target||multi.size) action('Supprimer',remove);
  }
  function groupDialog() {
    const d=current(),groups=d.groups??[],ids=selectedIds();
    const parent=groups.find(g=>g.id===insideGroup);
    const children=groups.filter(g=>(g.parent??null)===insideGroup);
    const caption=parent?'Dans '+parent.name:'Groupes du montage';
    modal(caption,'<p class="muted">Maj + clic ajoute ou retire un élément. Entre dans un groupe pour modifier ses membres.</p>'+
      '<div class="small-actions" id="groupActions"></div><div id="groupList"></div>',null);
    const actions=byId('groupActions'),list=byId('groupList');
    function button(container,text,action,disabled=false) {
      const b=el('button',text);
      b.type='button';b.disabled=disabled;
      b.onclick=()=>safely(()=>{
        if(current()!==d&&d.nodes.length) throw Error('Le montage a changé.');
        byId('dialog').close();action();
      });
      container.append(b);
    }
    button(actions,'Grouper',()=>modal('Grouper la sélection',
      '<label>Nom du groupe<input name="name" required maxlength="100" value="Groupe '+(groups.length+1)+'"></label>',input=>{
        const name=input.get('name').trim();
        if(!name) throw Error('Indique un nom de groupe.');
        commit(groupSelection(d,ids,insideGroup,newId(),name));
        pick('select');
      },'Grouper'),ids.size<2);
    button(actions,'Premier plan',()=>commit(stackSelection(d,ids,true)),!ids.size);
    button(actions,'Arrière-plan',()=>commit(stackSelection(d,ids,false)),!ids.size);
    button(actions,'Aligner et répartir…',arrangeSelection,!selectedNodeIds(d,ids).length);
    if(parent) {
      button(actions,'Sortir la sélection',()=>{
        const result=extractMembers(d,ids,insideGroup);
        commit(result);insideGroup=parent.parent??null;selectMany(ids);pick('select');
      },!ids.size);
      button(actions,'Remonter',()=>enterGroup(parent.parent??null));
    }
    for(const g of children) {
      const row=el('section','');row.className='group-row';
      row.append(el('strong',g.name));
      const tools=el('div','');tools.className='small-actions';row.append(tools);
      const toggle=key=>{
        commit({...d,groups:groups.map(o=>o===g?{...g,[key]:!g[key]}:o)},{layerChange:true});
        groupDialog();
      };
      button(tools,'Sélectionner',()=>{selectMany(groupMembers(d,[g.id],insideGroup));pick('select');canvas.focus();},g.hidden||g.locked);
      button(tools,'Entrer',()=>enterGroup(g.id),g.hidden||g.locked);
      button(tools,g.hidden?'Afficher':'Masquer',()=>toggle('hidden'));
      button(tools,g.locked?'Déverrouiller':'Verrouiller',()=>toggle('locked'));
      button(tools,'Dégrouper',()=>{commit(ungroup(d,g.id));pick('select');},g.hidden||g.locked);
      list.append(row);
    }
    if(!children.length) list.append(el('p','Aucun sous-groupe à ce niveau.'));
  }
  function enterGroup(id) {
    insideGroup=id;selectMany([]);pick('select');canvas.focus();
  }
  function layerDialog() {
    const d=current(),ids=selectedIds(),layers=mountLayers(d);
    modal('Calques du montage','<div class="small-actions"><button type="button" id="newLayerDialog">Nouveau calque</button></div>'+
      (ids.size?'<label>Déplacer la sélection vers<select id="moveToLayer"><option value="">Choisir un calque</option>'+
        layers.map(l=>'<option value="'+safeText(l.id)+'" '+(l.hidden||l.locked?'disabled':'')+'>'+safeText(l.name)+'</option>').join('')+
        '</select></label>':'')+'<div id="layerDialogList"></div>'+
      '<p class="muted">La copie inclut les supports nécessaires aux liaisons. Un raccord disparaît si une extrémité est masquée.</p>',null);
    byId('newLayerDialog').onclick=()=>nameLayer();
    if(ids.size) byId('moveToLayer').onchange=e=>{
      if(!e.target.value) return;
      byId('dialog').close();byId('mountSelectionLayer').onchange(e);
    };
    renderLayers(d,byId('layerDialogList'));
  }
  byId('mountGroups').onclick=()=>safely(groupDialog);
  byId('mountLayers').onclick=()=>safely(layerDialog);
  byId('mountLeaveGroup').onclick=()=>enterGroup(current().groups?.find(g=>g.id===insideGroup)?.parent??null);
  function copyLayer(layer) {
    const d=current(),next=duplicateLayer(d,layer.id,newId);
    if(electricMode()) renewCircuitReferences(d.nodes,next.data.nodes.slice(d.nodes.length));
    commit(next.data);insideGroup=null;selectMany(next.ids);pick('select');canvas.focus();
    status('Calque dupliqué. Les objets de la copie sont sélectionnés.');
  }
  function renderLayers(d,dialogList=null) {
    const layers=mountLayers(d),signature=JSON.stringify(layers);
    if(!dialogList&&signature===layerSignature) return;
    if(!dialogList) layerSignature=signature;
    (dialogList??byId('mountLayerList')).replaceChildren(...layers.map(layer=>{
      const row=el('div','');row.className='mount-layer-row';row.append(el('span',layer.name));
      const button=(caption,title,pressed,run)=>{
        const b=el('button',caption);b.type='button';b.setAttribute('title',title);
        if(pressed!=null) b.setAttribute('aria-pressed',String(pressed));
        b.onclick=()=>safely(()=>{
          if(dialogList) byId('dialog').close();
          run();
          if(dialogList&&pressed!=null) layerDialog();
        });row.append(b);
      };
      button(layer.hidden?'Voir':'Masquer',layer.hidden?'Afficher le calque':'Masquer le calque',!!layer.hidden,
        ()=>updateLayer({...layer,hidden:!layer.hidden}));
      button(layer.locked?'Ouvrir':'Figer',layer.locked?'Déverrouiller le calque':'Verrouiller le calque',!!layer.locked,
        ()=>updateLayer({...layer,locked:!layer.locked}));
      button('Copier','Dupliquer le calque',null,()=>copyLayer(layer));
      button('Nom','Renommer le calque',null,()=>nameLayer(layer));
      return row;
    }));
  }
  function updateLayer(layer) {
    const d=current(),layers=(d.layers??[]).filter(item=>item.id!==layer.id);
    commit({...d,layers:[...layers,layer]},{layerChange:true});
  }
  function nameLayer(layer) {
    modal(layer?'Renommer le calque':'Nouveau calque',
      '<label>Nom <input name="name" required maxlength="100" value="'+safeText(layer?.name??'')+'"></label>',input=>{
        const name=String(input.get('name')??'').trim();
        if(!name) throw Error('Indique un nom de calque.');
        updateLayer({...layer,id:layer?.id??newId(),name});
      });
  }
  byId('mountLayersTab').onclick=()=>{mechanicsTab='layers';refresh();};
  byId('mountNewLayer').onclick=()=>safely(()=>nameLayer());
  byId('mountSelectionLayer').onchange=event=>safely(()=>{
    const d=current(),layer=event.target.value,ids=selectedIds();
    if(!layer||!ids.size) return;
    if(mountLayers(d).some(l=>l.id===layer&&(l.hidden||l.locked))) throw Error('Choisis un calque visible et déverrouillé.');
    const assign=item=>ids.has(item.id)?{...item,layer}:item;
    commit({...d,nodes:d.nodes.map(assign),links:d.links.map(assign),guides:d.guides?.map(assign)});
  });
  const scope=()=>domain==='chemistry'?'chemistry':subject;
  function selectConnected(ids=selectedIds()) {
    const connected=connectedSelection(current(),ids);
    if(!connected.length) return;
    selectMany(connected);openInspector();pick('select');canvas.focus();
  }
  function focusSelection() {
    const sample=copyMountSelection(current(),selectedIds());
    if(sample.nodes.length) {frameDrawing(sample);canvas.focus();}
    else status('Sélectionne les objets à cadrer.');
  }
  byId('mountConnected').onclick=()=>safely(()=>selectConnected());
  byId('mountFocus').onclick=()=>safely(focusSelection);
  function copySelection() {
    const d=current(),sample=copyMountSelection(d,selectedIds());
    if(!sample.nodes.length) {status('Sélectionne des objets ou des tracés à copier.');return;}
    clipboard={sample:structuredClone(sample),scope:scope()};pasting=0;api.copied?.(sample,scope());refresh();status('Sélection copiée.');
    return true;
  }
  function cutSelection() {
    const d=current(),ids=selectedIds();
    if(protectedRemoval(d,withoutSelection(d,ids))) {status('La suppression toucherait un calque masqué ou verrouillé.');return;}
    if(copySelection()) {remove();status('Sélection coupée.');}
  }
  // Un autre atelier peut avoir copié en dernier : l’hôte propose alors une image.
  const pasteReady=()=>Boolean(api.foreignCopy?.())||clipboard?.scope===scope();
  // at : point de la feuille où centrer la copie. Sinon elle se décale de l’original.
  function pasteSelection(sample=null,at=null) {
    const duplicate=!!sample;
    if(!duplicate) {
      if(api.pasteForeign?.()) return;
      if(clipboard?.scope!==scope()) {status('Copie d’abord une sélection dans cet atelier.');return;}
      sample=clipboard.sample;
    }
    if(!sample.nodes.length) return;
    const d=current(),count=duplicate?1:pasting+1;
    const step=sample.nodes.some(n=>n.study)?384:24;
    // La souris encore sur l’original : la copie se décale à côté, comme sans souris.
    const bounds=at&&!duplicate?mountBounds(sample):null;
    const over=bounds&&sample.nodes.some(n=>d.nodes.some(o=>o.id===n.id))&&at.x>=bounds.x&&at.x<=bounds.x+bounds.w&&at.y>=bounds.y&&at.y<=bounds.y+bounds.h;
    const box=over?null:bounds,again=box&&lastPaste&&Math.hypot(at.x-lastPaste.x,at.y-lastPaste.y)<2?lastPaste.again+1:0;
    if(box) lastPaste={...at,again};
    const next=pasteMountSelection(d,sample,newId,box?{x:gridCoordinate(at.x-box.x-box.w/2)+24*again,y:gridCoordinate(at.y-box.y-box.h/2)+24*again}:{x:step*count,y:24*count});
    if(electricMode()) renewCircuitReferences(d.nodes,next.data.nodes.slice(d.nodes.length));
    commit(next.data);
    if(!duplicate&&!box) pasting=count;
    selectMany(next.ids);openInspector();pick('select');canvas.focus();
  }
  function nudgeSelection(dx,dy) {
    const d=current(),ids=new Set(selectedNodeIds(d,selectedIds()));
    if(!ids.size) return;
    const targets=new Map(d.nodes.filter(n=>ids.has(n.id)).map(n=>[n.id,{x:n.x+dx,y:n.y+dy}]));
    commit(transformMountSelection(d,targets));
  }
  function arrangeSelection() {
    const d=current(),ids=selectedNodeIds(d,selectedIds()),nodes=d.nodes.filter(n=>ids.includes(n.id));
    if(!nodes.length) return;
    const options=[
      ['mirrorX','Inverser gauche ↔ droite',1],['mirrorY','Inverser haut ↔ bas',1],
      ['left','Aligner à gauche',2],['right','Aligner à droite',2],['centerX','Aligner sur le même axe vertical',2],
      ['top','Aligner en haut',2],['bottom','Aligner en bas',2],['centerY','Aligner sur le même axe horizontal',2],
      ['spaceX','Répartir horizontalement',3],['spaceY','Répartir verticalement',3]
    ].filter(option=>nodes.length>=option[2]);
    modal('Organiser la sélection','<label>Opération <select name="operation">'+options.map(([id,name])=>
      '<option value="'+id+'">'+name+'</option>').join('')+'</select></label>',input=>{
      const operation=input.get('operation');
      if(operation==='mirrorX'||operation==='mirrorY') {
        const x=operation==='mirrorX',pivot=groupFrame(d,selectedIds());
        commit(transformMountSelection(d,new Map(nodes.map(n=>[n.id,n])),{mirror:{axis:x?'x':'y',value:x?pivot.x:pivot.y}}));return;
      }
      commit(arrangeUnits(d,selectedIds(),insideGroup,operation));
    });
  }
  byId('mountCopySelection').onclick=()=>safely(copySelection);
  byId('mountCutSelection').onclick=()=>safely(cutSelection);
  byId('mountPasteSelection').onclick=()=>safely(()=>pasteSelection());
  byId('mountArrangeSelection').onclick=()=>safely(arrangeSelection);
  function focusLabel() {
    if(label.disabled) return;
    if(byId('modelPanel').hidden) byId('toggleModels').click();
    openInspector();refresh();label.focus();
  }
  function openInspector() {
    mechanicsTab='inspect';
    if(byId('modelPanel').hidden&&innerWidth>850) byId('toggleModels').click();
  }
  byId('mountInspectTab').onclick=()=>{mechanicsTab='inspect';refresh();};
  byId('mountModelsTab').onclick=()=>{mechanicsTab='models';refresh();};
  for(const [key,input] of Object.entries(inspectFields)) input.onchange=()=>safely(()=>{
    const value=Number(input.value);
    alterNode(()=>key==='angle'?mountOrientation(value):{[key]:value});
  });
  byId('mountInspectLinkLabel').onchange=event=>safely(()=>{
    const d=current(),label=event.target.value.trim();
    commit({...d,links:d.links.map(l=>l.id===selection&&l.mechanical?{...l,mechanical:{...l.mechanical,label}}:l)});
  });
  quickLink.onchange=()=>pick('link');
  byId('mountForce').onclick=()=>{quickLink.value='force';pick('link');};
  byId('mountPan').onclick=()=>{pick('pan');canvas.focus();};
  function renderMountInteraction(drawing) {
    if(mode==='select'&&!anchor&&selection) {
      const link=drawing.links.find(l=>l.id===selection&&!l.rigid);
      if(link) for(const side of ['a','b']) {
        const ref=link[side],node=drawing.nodes.find(n=>n.id===ref.id);
        const layer=mountLayerState(drawing);
        if(freeEndpoints.has(node.key)||layer(node).hidden||layer(node).locked||layer(link).locked) continue;
        const {x,y}=mountPort(node,ref.port),size=10*handleScale();
        const handle=svg('rect',{x:x-size/2,y:y-size/2,width:size,height:size,rx:size/5,fill:'#fff',
          stroke:'#076dd0','stroke-width':1.8*handleScale(),style:'cursor:crosshair','data-rewire':side});
        handle.append(svg('title',{},'Glisse pour déplacer cette extrémité'));
        scene.append(handle);
      }
    }
    if(drag?.area&&drag.path.length>1) {
      const polygon=areaPolygon(drag);
      scene.append(svg('polygon',{points:polygon.map(p=>p.join(',')).join(' '),fill:'#137d7222',
        stroke:'#137d72','stroke-width':handleScale(),'stroke-dasharray':'5 3','pointer-events':'none','data-mount-area':drag.area}));
    }
    if(anchor&&hover) {
      const first=drawing.nodes.find(n=>n.id===anchor.id);
      if(first) {
        const a=mountPort(first,anchor.port),target=linkTarget;
        const b=target?.end??{...hover,dx:0,dy:0};
        const shorted=target&&!target.blocked?shortedBy(drawing,anchor,target):'';
        const color=target?.blocked?'#c44238':shorted?'#b85b18':target?'#078868':'#2677bd';
        if(shorted) scene.append(svg('text',{x:b.x+12*handleScale(),y:b.y-12*handleScale(),fill:color,stroke:'white','stroke-width':3*handleScale(),
          'paint-order':'stroke','font-size':13*handleScale(),'pointer-events':'none','data-short-preview':'true'},'Court-circuit · '+shorted));
        if(target) scene.append(svg('circle',{cx:b.x,cy:b.y,r:8*handleScale(),fill:'none',stroke:color,
          'stroke-width':2*handleScale(),'pointer-events':'none','data-mount-link-target':target.blocked?'blocked':'ready'}));
        if(target&&!target.blocked&&(a.kind==='joint'||a.kind==='support'&&!mechanicalMode())) {
          const preview=connectMount(drawing,a,b,'preview-link'),group=rigidMembers(drawing,b.id);
          const ghost=svg('g',{opacity:.55,'pointer-events':'none','data-mount-fit-preview':'true'});
          for(const node of preview.nodes) if(group.has(node.id))
            ghost.append(mountSymbolSvg(node,{stroke:'#68737d',mono:true,label:false}));
          scene.append(ghost);
          const fitted=svg('circle',{cx:a.x,cy:a.y,r:8*handleScale(),fill:'none',stroke:color,
            'stroke-width':2*handleScale(),'pointer-events':'none'});
          scene.append(fitted);
        }
        const style=drag?.rewire?.mechanical?.style??quickLink.value;
        const corners=drag?.rewire?.bends??bends;
        const route=drag?.side==='a'?[...corners].reverse():corners;
        const paths=mechanicalMode()&&a.kind==='support'
          ?style?mechanicalStroke([a.x,a.y],[b.x,b.y],style):[[[a.x,a.y],[b.x,b.y]]]
          :[route.length?orthogonalWire(a,b,route):routeMount(a,b,drawing.nodes.filter(n=>n.id!==anchor.id&&n.id!==b.id))];
        for(const path of paths) scene.append(svg('polyline',{points:path.map(p=>p.join(',')).join(' '),
          stroke:target?.blocked?color:drag?.rewire?.hose?.color??color,'stroke-width':drag?.rewire?.hose?.diameter??1.8*handleScale(),
          'stroke-dasharray':'5 3',fill:'none','pointer-events':'none','data-link-preview':drag?.side??'new'}));
      }
    }
    if(opticalStart&&hover) scene.append(svg('line',{
      x1:opticalStart.x,y1:opticalStart.y,x2:hover.x,y2:hover.y,stroke:mode==='axis'?mountColors.opticalAxis:mountColors.optical,
      'stroke-width':1.7,'stroke-dasharray':'5 3','pointer-events':'none'
    }));
    paintHeld();
  }
  // Le symbole en main se redessine seul : la feuille ne bouge pas sous le pointeur.
  let held=null;
  function paintHeld() {
    held?.remove?.();
    const plan=drag?.plan??ghost,layer=svg('g',{'pointer-events':'none'});
    for(const {axis,at,from,to} of drag?.guides??[]) layer.append(svg('line',{...(axis==='x'?{x1:at,x2:at,y1:from,y2:to}:{x1:from,x2:to,y1:at,y2:at}),stroke:'#087d88',
      'stroke-width':1.2*handleScale(),'stroke-dasharray':'5 3','pointer-events':'none','data-snap-axis':axis}));
    for(const guide of plan?.guides??[]) {
      const {x,y}=plan.node;
      layer.append(svg('line',{x1:x,y1:y,x2:guide.x,y2:guide.y,stroke:'#087d88',
        'stroke-width':1.2*handleScale(),'stroke-dasharray':'5 3','pointer-events':'none','data-snap-axis':guide.axis}));
    }
    if(plan?.target) {
      const {x,y,kind}=plan.target;
      const names={port:'Borne',pivot:'Pivot',corner:'Coin',center:'Centre',surface:'Surface',axis:'Axe',intersection:'Intersection'};
      const unit=handleScale();
      layer.append(svg('text',{x:x+12*unit,y:y-10*unit,fill:'#075b53',stroke:'white','stroke-width':3*unit,
        'paint-order':'stroke','font-size':13*unit,'pointer-events':'none','data-snap-target':kind},names[kind]));
      layer.append(svg('circle',{cx:x,cy:y,r:8*handleScale(),fill:'none',stroke:'#078868',
        'stroke-width':2*handleScale(),'pointer-events':'none','data-mount-snap-preview':'true'}));
    }
    if(ghost) {
      const cursor=svg('g',{opacity:.69,'pointer-events':'none','data-mount-ghost':'true'});
      cursor.append(mountSymbolSvg(ghost.node,{mono:true,stroke:'#626f7e'}));
      if(ghost.a) cursor.append(svg('circle',{cx:ghost.b.x,cy:ghost.b.y,r:8,fill:'none',stroke:'#078868','stroke-width':2.4}));
      layer.append(cursor);
    }
    held=layer;scene.append(layer);
  }
  function rememberSymbol(key) {
    recents=[key,...recents.filter(k=>k!==key)].slice(0,8);
    saveKeys(recentKey,recents);
    if(!['Récents','all'].includes(family.value)) return;
    // Pendant un glisser, la carte de départ doit rester en place jusqu’au bout du geste.
    if(paletteDrag) setTimeout(buildPalette);else buildPalette();
  }
  function insertSymbol(key,point,magnet=true,keep=false) {
    if(cleanView()||!index.get(key)) return;
    const d=current(),node={...makeNode(key,point,d),...mountOrientation(heldAngle)},next=place(d,node,magnet);
    if(!keep) selectMany([node.id]);
    commit(next);posed(key,node.id,keep);
  }
  // Maj garde le symbole en main, avec son orientation. Sinon la pièce posée est choisie.
  function posed(key,id,keep) {
    rememberSymbol(key);
    if(keep) {
      heldCount++;selectMany([]);ghost=null;refresh();
      status(mountSymbols.get(key).name+' · '+heldCount+(heldCount>1?' posés':' posé')+'. Clique pour continuer, Échap pour finir.');
      canvas.focus();return;
    }
    selectMany([id]);openInspector();pick('select');canvas.focus();
    status(mountSymbols.get(key).name+' · insertion effectuée.');
  }
  // Sur un fil, le dipôle s’aligne et se branche. Alt le pose sans le raccorder.
  function wireUnder(e) {
    if(!electricMode()||e.altKey) return null;
    // La feuille se redessine pendant le geste : viser aussi ce qui se trouve maintenant sous le pointeur.
    const hits=[e.target,...(document.elementsFromPoint?.(e.clientX,e.clientY)??[])];
    if(hits.some(node=>node?.closest?.('[data-mount-node]'))) return null;
    return hits.map(node=>node?.closest?.('[data-mount-link]')).find(Boolean)?.getAttribute('data-mount-link')??null;
  }
  function insertOnWire(wire,p,key,keep=false) {
    const {data,ref}=insertDipole(current(),wire,p,key,newId);
    commit(data);posed(key,ref.id,keep);
  }
  function heldGhost(key,p,e) {
    const d=current(),wire=insertable.includes(key)?wireUnder(e):null;
    if(wire) try {
      const {data,ref}=insertDipole(d,wire,p,key,newId);
      return {node:data.nodes.find(n=>n.id===ref.id),wire};
    } catch {}
    return mountPlan(d,{id:'ghost-preview',key,...p,turn:0,label:'',...mountOrientation(heldAngle)},!e.altKey);
  }
  const modelFilter=byId('componentFilter');
  function componentSheet(key,reading=false){
    const spec=mountSymbols.get(key),c=spec.component,solved=supportsCircuitModel(key);
    const rows=[['Famille',c.family],['Recherche',c.alias],['Paramètres',c.parameters],
      ['Relation de référence',c.law],['Limites',c.limit],['Origine',c.origin]];
    const pins=c.pins.map((label,i)=>{
      const [x,y,kind]=spec.ports[i];
      return '<li>P'+(i+1)+' · '+safeText(label)+' · '+(kind==='electric'?'électrique':'signal')+' ('+x+', '+y+')</li>';
    });
    modal(spec.name,'<div class="component-sheet"><strong>'+([solved?'Calcul symbolique · modèle idéal':'',modelFor(key)?'Calcul numérique'+(modelFor(key).type==='diode'?' en continu':''):''].filter(Boolean).join(' · ')||'Dessin uniquement · modèle non calculé')+
      '</strong><div id="componentPreview"></div><dl>'+rows.map(([k,v])=>'<dt>'+k+'</dt><dd>'+safeText(v)+'</dd>').join('')+
      '</dl><h3>Bornes au repos (x, y)</h3><ul>'+pins.join('')+'</ul><a href="'+c.reference+'" target="_blank" rel="noopener noreferrer">Pour approfondir · All About Circuits</a></div>',
      reading?null:()=>insertSymbol(key,{x:camera.x+camera.w/2,y:camera.y+camera.h/2}),'Insérer au centre');
    const [w,h]=mountExtent({key,turn:0}),surface=svg('svg',{viewBox:[-w-26,-h-12,2*w+52,2*h+24].join(' '),width:'100%',height:Math.min(245,h*3+80),'aria-hidden':'true'});
    surface.append(mountSymbolSvg({key,turn:0,x:0,y:0,label:''},{label:false,mono:true}));
    spec.ports.forEach(([x,y],i)=>surface.append(svg('text',{x:x+Math.sign(x)*12,y:y+2,'text-anchor':'middle','font-size':7,fill:'#16568c'},'P'+(i+1))));
    byId('componentPreview').append(surface);
  }
  function symbolThumb(key) {
    const s=mountSymbols.get(key),thumb=svg('svg',{viewBox:'-38 -37 76 74',width:36,height:31,'aria-hidden':'true'});
    if(s.component?.name){
      const h=mountExtent({key,turn:0})[1]+4;
      if(h>37) thumb.setAttribute('viewBox',[-38,-h,76,2*h].join(' '));
    }
    thumb.append(mountSymbolSvg({id:'thumb',key,x:0,y:0,turn:0,label:''},{label:false,mechanic:mechanicalMode(),thumbnail:true}));
    if(['annotation','chemNote'].includes(key)) thumb.append(svg('text',{x:0,y:8,'text-anchor':'middle',fill:'currentColor','font-size':23},'T'));
    return thumb;
  }
  function buildPalette() {
    const groups=[];
    function makeChoice(key) {
      const s=mountSymbols.get(key);
      const button=el('button','');button.type='button';
      button.setAttribute('data-mount-choice',key);
      button.setAttribute('aria-pressed',String(chosen===key));
      const source=index.get(key);
      button.setAttribute('title',[s.name,source.category,source.origin].filter(Boolean).join(' · '));
      button.draggable=!['opticImported','opticStudy'].includes(key);
      button.ondragstart=e=>{
        paletteDrag=key;
        e.dataTransfer.effectAllowed='copy';
        e.dataTransfer.setData('application/x-orbital-symbol',key);
      };
      button.ondragend=()=>{paletteDrag=null;if(ghost) {ghost=null;refresh();}};
      const thumb=symbolThumb(key);
      button.append(thumb,el('span',s.name));
      button.onclick=()=>{if(key==='opticStudy') {editStudy();return;}if(key==='opticImported') {importOpticSvg();return;}chosen=key;pick('place');canvas.focus();};
      button.onkeydown=e=>navigateSymbols(e,button);
      const card=el('div','');card.className='mount-symbol-card';
      const marked=starred.has(key),star=el('button',marked?'★':'☆');
      star.type='button';star.className='mount-symbol-star';
      star.setAttribute('data-mount-favorite',key);
      star.setAttribute('aria-label','Favori · '+s.name);
      star.setAttribute('aria-pressed',String(marked));
      star.setAttribute('title',marked?'Retirer des favoris':'Ajouter aux favoris');
      star.onclick=()=>{
        if(marked) starred.delete(key);else starred.add(key);
        saveKeys(starKey,starred);
        status(s.name+(marked?' retiré des favoris.':' ajouté aux favoris.'));
        buildPalette();
        [...palette.querySelectorAll('[data-mount-favorite]')]
          .find(item=>item.getAttribute('data-mount-favorite')===key)?.focus();
      };
      if(opticalMode()) button.oncontextmenu=e=>{e.preventDefault();star.click();};
      const info=el('details','');info.className='symbol-source';
      const summary=el('summary','Source');summary.setAttribute('aria-label','Source · '+s.name);
      info.append(summary,el('div',source.category),el('div',source.origin));
      if(/^https?:\/\//.test(source.page)) {
        const link=el('a','Voir la source');link.href=source.page;link.target='_blank';link.rel='noopener noreferrer';
        info.append(link);
      }
      if(s.component&&electricMode()){
        const sheet=el('button',(supportsCircuitModel(key)||modelFor(key))?'Fiche · calcul':'Fiche · dessin');
        sheet.type='button';sheet.className='component-sheet-button';
        sheet.setAttribute('data-component-sheet',key);
        sheet.setAttribute('aria-label',sheet.textContent+' · '+s.name);
        sheet.onclick=()=>safely(()=>componentSheet(key));
        card.append(button,star,sheet);
      } else card.append(button,star,info);
      return card;
    }
    const selected=family.value;
    // Au repos, seuls les tiroirs utiles sont ouverts. Une recherche ou une catégorie ouvre tout.
    const resting=selected==='all'&&!search.value&&modelFilter.value==='all',drawers=resting?firstDrawers(scope(),starred,recents):[];
    const shelves=selected==='Favoris'?[['Favoris',starred]]:selected==='Récents'?[['Récents',recents]]:[...drawers,...libraryGroups];
    let count=0;
    for(const [place,[name,keys]] of shelves.entries()) {
      if(selected!=='all'&&selected!==name) continue;
      const first=place<drawers.length;
      const matches=index.find(search.value,keys).filter(key=>!electricMode()||modelFilter.value==='all'||
        mountSymbols.get(key).component&&(modelFilter.value==='numeric'?!!modelFor(key):
          modelFilter.value==='solved'?supportsCircuitModel(key):!supportsCircuitModel(key)&&!modelFor(key)));
      if(!first) count+=matches.length;
      if(!matches.length) continue;
      const buttons=(first?keys.filter(key=>matches.includes(key)):matches).map(makeChoice);
      const section=el('details',''),drawer=scope()+'·'+name;section.className='mount-symbol-group'+(first?' first-drawer':'');
      section.open=!resting||(openDrawers.get(drawer)??first);
      section.ontoggle=()=>{if(resting) openDrawers.set(drawer,section.open);stopOnce();};
      const grid=el('div','');grid.className='mount-symbol-grid';grid.append(...buttons);
      const head=el('summary',name);head.onkeydown=paletteKeys;
      section.append(head,grid);
      groups.push(section);
    }
    palette.classList.add('categorized');
    byId('mountMatches').textContent=count+(count===1?' symbole':' symboles');
    if(!groups.length) {
      const empty=el('div','');empty.className='symbol-empty';
      empty.append(el('p',search.value?'Aucun symbole trouvé.':selected==='Favoris'?'Marque un symbole avec ☆ pour le retrouver ici.':'Aucun symbole utilisé récemment.'));
      const reset=el('button',search.value?'Effacer la recherche':'Toutes les catégories');
      reset.type='button';
      reset.onclick=()=>{if(search.value) search.value='';else {family.value='all';modelFilter.value='all';}buildPalette();search.focus();};
      empty.append(reset);groups.push(empty);
    }
    palette.replaceChildren(...groups);
    stopOnce();
  }
  // Un seul arrêt de tabulation pour toute la liste. Au repos, les titres des tiroirs en font partie.
  const paletteItems=()=>[...palette.querySelectorAll('[data-mount-choice],.mount-symbol-group>summary,.symbol-empty button')].filter(node=>node.tagName==='SUMMARY'||!node.closest('details:not([open])'));
  const stopOnce=singleStop(palette,paletteItems);
  function paletteKeys(e) {
    if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey) return;
    const next=step(e,paletteItems(),e.target);
    if(next) {e.preventDefault();e.stopPropagation();next.focus();}
  }
  function navigateSymbols(e,button=null) {
    if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey) return;
    const choices=[...palette.querySelectorAll('[data-mount-choice]')].filter(b=>!b.closest('details:not([open])'));
    const i=button?choices.indexOf(button):-1;
    if(e.key==='Escape') {
      e.preventDefault();e.stopPropagation();search.value='';buildPalette();search.focus();return;
    }
    if(!choices.length) return;
    if(button&&['*','?'].includes(e.key)) {
      e.preventDefault();e.stopPropagation();
      const key=button.getAttribute('data-mount-choice'),card=button.parentElement;
      if(e.key==='*') {
        card.querySelector('[data-mount-favorite]').click();
        paletteItems().find(node=>node.getAttribute('data-mount-choice')===key)?.focus();
      } else if(card.querySelector('[data-component-sheet]')) card.querySelector('[data-component-sheet]').click();
      else {const more=card.querySelector('.symbol-source');more.open=!more.open;}
      return;
    }
    if(button&&['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(e.key)) {paletteKeys(e);return;}
    if(e.key==='Enter') {
      e.preventDefault();e.stopPropagation();
      if(e.repeat) return;
      const currentButton=button??choices[0],key=currentButton.getAttribute('data-mount-choice');
      if(!currentButton.draggable) {currentButton.click();return;}
      safely(()=>insertSymbol(key,{x:camera.x+camera.w/2,y:camera.y+camera.h/2}));
      return;
    }
    const forward=e.key==='ArrowDown'||(button&&e.key==='ArrowRight');
    const back=e.key==='ArrowUp'||(button&&e.key==='ArrowLeft');
    if(!forward&&!back) return;
    e.preventDefault();e.stopPropagation();
    choices[forward?(i+1)%choices.length:i<=0?choices.length-1:i-1].focus();
  }
  // Session de la page, indépendante des données scientifiques et de l’historique.
  const viewKey=()=>JSON.stringify([scope(),activeDrawing()]);
  function restoreView() {
    const saved=api.views().get(viewKey());
    if(!saved) {fit();return;}
    camera={...saved};refresh();
  }
  function fit() {frameDrawing(current());}
  function frameDrawing(d) {
    if(!d.nodes.length) {camera={x:0,y:0,w:960,h:600};refresh();return;}
    const b=mountBounds(d,{visible:true}),r=canvas.getBoundingClientRect(),aspect=r.height?r.width/r.height:1.6;
    const margin=mechanicalMode()?72:90,minWidth=mechanicalMode()?280:480;
    const w=Math.max(minWidth,b.w+margin,(b.h+margin)*aspect),h=w/Math.max(.35,aspect);
    camera={x:b.x+(b.w-w)/2,y:b.y+(b.h-h)/2,w,h};refresh();
  }
  function zoom(factor,center={x:camera.x+camera.w/2,y:camera.y+camera.h/2}) {
    const w=boundedZoom(camera.w,1/factor,180,7000),ratio=w/camera.w,h=camera.h*ratio;
    camera={x:center.x+(camera.x-center.x)*ratio,y:center.y+(camera.y-center.y)*ratio,w,h};refresh();
  }
  bindCanvasZoom(canvas,{
    press:event=>canvas.onpointerdown(event),cancel:()=>canvas.onpointercancel(),
    zoom:(factor,event)=>{if(!drag) zoom(factor,Number.isFinite(event.clientX)&&Number.isFinite(event.clientY)?coords(event):undefined);},
    pan:delta=>{if(!drag&&delta) {
      const box=canvas.getBoundingClientRect(),scale=Math.min(box.width/camera.w,box.height/camera.h)||1;
      camera.x+=delta/scale;refresh();
    }}
  });
  function selectAll() {
    if(cleanView()||drag) return;
    const d=current();
    selectMany(groupMembers(d,mountItems(d).map(item=>item.id),insideGroup));
    openInspector();pick('select');
  }
  function rotateStep(angle=rotationStep) {
    if(!angle) return;
    if(mode==='place') {
      heldAngle=(heldAngle+angle)%360;
      if(ghost) ghost=ghost.wire?ghost:mountPlan(current(),{...ghost.node,...mountOrientation(heldAngle)},true);
      refresh();status('Symbole tourné de '+heldAngle+'°.');return;
    }
    if(multi.size) {
      const d=current(),frame=groupFrame(d,multi);
      if(frame) commit(transformGroup(d,frame,angle));
      return;
    }
    alterNode(n=>mountOrientation(mountAngle(n)+angle));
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
    pasteSelection(copyMountSelection(current(),selectedIds()));
  }
  function protectedRemoval(d,next) {
    const layer=mountLayerState(d),after=new Map(mountItems(next).map(o=>[o.id,o]));
    return mountItems(d).some(o=>(layer(o).locked||layer(o).hidden)&&after.get(o.id)!==o);
  }
  function remove() {
    const ids=selectedIds();
    if(!ids.size) return;
    const d=current(),next=withoutSelection(d,ids);
    if(protectedRemoval(d,next)) {status('La suppression toucherait un calque masqué ou verrouillé. Ouvre Calques pour le libérer.');return;}
    selectMany([]);anchor=null;staged=null;bends=[];
    commit(next);
  }
  function withoutSelection(d,ids) {
    const links=d.links.filter(l=>!ids.has(l.id)&&!ids.has(l.a.id)&&!ids.has(l.b.id)).map(l=>{
      if(!ids.has(l.mechanical?.pulley)) return l;
      const {pulley,...mechanical}=l.mechanical;
      return {...l,mechanical};
    });
    const affected=new Set(d.links.filter(l=>!links.some(link=>link.id===l.id)).flatMap(l=>[l.a.id,l.b.id]));
    const retained=new Set(links.flatMap(l=>[l.a.id,l.b.id]));
    const nodes=d.nodes.filter(n=>!ids.has(n.id)&&(!(freeEndpoints.has(n.key)||isLooseEnd(n.key))||!affected.has(n.id)||retained.has(n.id)));
    const remaining=new Set([...nodes,...links].map(element=>element.id));
    const guides=d.guides?.filter(g=>!ids.has(g.id)&&g.refs.every(ref=>remaining.has(ref)));
    return {...d,nodes,links,...(guides?{guides}:{})};
  }
  function attachWire(data,ref) {
    const next=connectMount(data,anchor,ref,newId());
    if(next!==data&&bends.length) next.links.at(-1).bends=bends;
    return next;
  }
  function fittingName(kind) {
    if(kind==='joint') return 'Joint de verrerie';
    if(kind==='support') return 'Pince ou support';
    return hoseKinds.has(kind)?'Tuyau · '+mountKinds[kind]:mountKinds[kind];
  }
  function fittingDialog(d,options,detach=false) {
    const snapshot=JSON.stringify(d),linkId=newId();
    cancelLink();refresh();
    const name=ref=>{
      const n=d.nodes.find(node=>node.id===ref.id);
      return (n.label||mountSymbols.get(n.key).name)+' · P'+(ref.port+1);
    };
    const plan=option=>detach?detachMountNode(d,option.a.id,option.a.port):
      connectMount(d,option.a,option.b,linkId);
    const title=detach?'Détacher un raccord':'Relier les pièces';
    modal(title,'',fields=>{
      if(JSON.stringify(current())!==snapshot) throw Error('Montage modifié. Recommence le raccordement.');
      const value=fields.get('fitting');
      const all=detach&&value==='all',option=options[Number(value)];
      if(!all&&(!option||value==null)) throw Error('Choisis un raccord.');
      commit(all?detachMountNode(d,options[0].a.id):plan(option));
      status(all?'Tous les raccords rigides de cette pièce sont détachés.':detach?'Raccord détaché.':fittingName(option.kind)+' · liaison créée.');
    },detach?'Détacher':'Relier');
    const label=document.createElement('label'),select=document.createElement('select');
    label.textContent=detach?'Raccord à libérer':'Raccord proposé';
    select.setAttribute('name','fitting');
    label.style.gridTemplateColumns='minmax(0,1fr)';select.style.minWidth='0';select.style.width='100%';
    function add(value,text){
      const o=document.createElement('option');o.value=value;o.textContent=text;select.append(o);
    }
    options.forEach(({a,b,kind},i)=>add(String(i),'P'+(a.port+1)+' → P'+(b.port+1)+' · '+fittingName(kind)+(kind==='joint'?' · '+jointStatus(...[a,b].map(ref=>d.nodes.find(n=>n.id===ref.id))):'')+(detach?' · '+name(b):'')));
    if(detach) add('all','Tous les raccords rigides de cette pièce');
    const preview=document.createElement('div'),detail=document.createElement('p');
    detail.setAttribute('aria-live','polite');detail.style.overflowWrap='anywhere';
    label.append(select);byId('dialogBody').append(label,preview,detail);
    select.value='0';
    select.onchange=()=>{
      const option=options[Number(select.value)];
      if(!option){
        preview.replaceChildren();
        detail.textContent='Les '+options.length+' raccords rigides seront libérés. Les tuyaux resteront reliés.';
        return;
      }
      const {a,b,rigid}=option;
      preview.replaceChildren(fittingPreview(detach?d:plan(option),a,b));
      detail.textContent=name(a)+' → '+name(b)+' · '+(detach?'Seul ce raccord sera libéré.':
        rigid?'La première pièce reste fixe. La seconde entraîne ses pièces solidaires.':'Raccord souple, sans déplacement des pièces.');
    };
    select.onchange();select.focus();
  }
  function connectTargets(d,from,to) {
    if(domain==='chemistry'&&(from.port==null||to.port==null)){
      const options=mountConnectionOptions(d,from,to);
      if(!options.length) throw Error('Aucun raccord compatible et libre.');
      fittingDialog(d,options);return;
    }
    const {a,b,kind}=chooseMountConnection(d,from,to,{flexibleSupport:mechanicalMode()});
    if(mechanicalMode()&&kind==='support') {
      const style=quickLink.value;
      if(!style) {editMechanicalLink(d,a,b);return;}
      const next=connectMount(d,a,b,newId(),{rigid:false});
      if(next===d) throw Error('Ces ancres sont déjà reliées.');
      const link=next.links.at(-1);
      link.mechanical={style,...(style==='force'?{label:'F'}:style==='vector'?{label:'v'}:{})};
      pick('select');selection=link.id;openInspector();commit(next);
      return;
    }
    let next=connectMount(d,a,b,newId());
    if(bends.length&&kind==='electric') next.links.at(-1).bends=bends;
    anchor=null;bends=[];staged=null;bodyFrom=null;linkTarget=null;hover=null;
    commit(next);status('Liaison créée · '+mountKinds[kind]);
  }
  function aimLink(data,from,p,event) {
    if(drag?.rewire) data={...data,links:data.links.filter(l=>l.id!==drag.rewire.id)};
    const stack=[...(document.elementsFromPoint?.(event.clientX,event.clientY)??[]),event.target];
    const hit=stack.map(node=>node?.closest?.('[data-mount-link]')).find(Boolean);
    return mountConnectionTarget(data,from,p,12*handleScale(),{
      flexibleSupport:mechanicalMode(),wireId:hit?.getAttribute('data-mount-link')
    });
  }
  // Nom du composant que cette liaison mettrait en court-circuit, ou texte vide.
  let shortCheck={};
  function shortedBy(data,from,target) {
    if(!electricMode()||drag?.rewire) return '';
    const key=JSON.stringify([from,target.wireId??[target.end.id,target.end.port]]);
    if(shortCheck.data===data&&shortCheck.key===key) return shortCheck.name;
    let name='';
    try {
      const {data:base,ref}=target.wireId?splitElectricWire(data,target.wireId,lastPointer,newId):{data,ref:target.end};
      name=newShorts(data,connectMount(base,from,ref,'essai'));
    } catch {}
    shortCheck={data,key,name};
    return name;
  }
  function newShorts(before,after) {
    const known=new Set(shortedParts(before).map(n=>n.id));
    return shortedParts(after).filter(n=>!known.has(n.id)).map(n=>n.label||mountSymbols.get(n.key).name).join(', ');
  }
  function finishLinkTarget(data,from,target,p) {
    if(target.wireId) {
      const split=splitElectricWire(data,target.wireId,p,newId);
      connectTargets(split.data,from,split.ref);
    } else connectTargets(data,from,target.end);
  }
  function cancelLink() {
    anchor=null;linkTarget=null;hover=null;bends=[];staged=null;bodyFrom=null;
  }
  function portClick(nodeId,p) {
    const d=staged??current(),ref={id:nodeId,port:p};
    linkTarget=null;
    if(anchor?.id===ref.id&&anchor.port===ref.port) {anchor=null;bends=[];staged=null;refresh();return;}
    if(bodyFrom) {connectTargets(d,bodyFrom,ref);return;}
    if(!anchor) {anchor=ref;refresh();return;}
    if(mechanicalMode()&&mountPort(d.nodes.find(n=>n.id===anchor.id),anchor.port).kind==='support') {
      connectTargets(d,anchor,ref);
      return;
    }
    const next=attachWire(d,ref);
    anchor=null;bends=[];staged=null;
    if(next!==d) {commit(next);status(next.links.at(-1)?.rigid?'Pièces emboîtées.':'Liaison créée.');}
    else {refresh();status('Ces bornes sont déjà reliées. Choisis une autre borne.');}
  }
  function newTemplate() {
    if(template.value==='') return;
    const t=templateLists[domain][Number(template.value)];
    if(!t) return;
    const fresh=instantiateMount(t,newId,domain),d=current();
    if(d.nodes.length) {
      if(electricMode()) renewCircuitReferences(d.nodes,fresh.nodes);
      const a=mountBounds(d),b=mountBounds(fresh);
      const dx=gridCoordinate(a.x+a.w+120-b.x),dy=gridCoordinate(a.y-b.y);
      for(const node of fresh.nodes) {node.x+=dx;node.y+=dy;}
      for(const link of fresh.links) if(link.bends) link.bends=link.bends.map(([x,y])=>[x+dx,y+dy]);
    }
    const study=fresh.nodes.find(n=>n.study);
    if(opticalMode()&&study) selection=study.id;
    const guides=[...(d.guides??[]),...(fresh.guides??[])];
    commit({...d,nodes:[...d.nodes,...fresh.nodes],links:[...d.links,...fresh.links],...(guides.length?{guides}:{})});
    pick('select');fit();
  }
  function showTemplate() {
    templateDetails.replaceChildren();
    const t=template.value===''?null:templateLists[domain][Number(template.value)];
    byId('mountUseTemplate').disabled=!t;
    if(!t) {templateDetails.append(el('p','Aucun montage trouvé.'));return;}
    let id=0;
    let sample;
    try {
      const diagram=instantiateMount(t,()=>String(++id),domain);
      sample=mountSvgExport(diagram,{mono:appearance.value==='print'});
    } catch(error) {
      byId('mountUseTemplate').disabled=true;
      templateDetails.append(el('p',error.message));return;
    }
    sample.setAttribute('class','mount-template-preview');
    sample.setAttribute('width','100%');
    sample.setAttribute('height','115');
    sample.setAttribute('aria-label','Aperçu de '+t.name);
    const law=el('p',t.law);law.className='mount-template-law';
    templateDetails.append(sample,el('h3',t.name),el('p',t.purpose),law,el('p',t.notes));
    if(t.code) templateDetails.append(studyPanel(t));
    if(t.electrical) {
      const {level,family,ports,instruments}=t.electrical;
      templateDetails.append(el('strong',family+' · '+level),el('p',ports));
      if(instruments) templateDetails.append(el('p',instruments));
    }
    if(t.practical) {
      const {parts,connections,flow,variant}=t.practical;
      const list=el('ol','');
      for(const {name,label,role} of parts) {
        const item=el('li','');
        item.append(el('strong',label&&label!==name?name+' · '+label:name),el('div',role));
        list.append(item);
      }
      templateDetails.append(el('h3','Pièces et rôles'),list,el('h3','Assemblage'),
        ...connections.map(line=>el('p',line)),el('h3','Circulation'),el('p',flow),
        el('h3','Variante'),el('p',variant));
    }
  }
  function buildTemplateList() {
    const term=normalize(templateSearch.value??''),groups=new Map(),values=[];
    for(const [index,t] of templateLists[domain].entries()) {
      if(t.code&&!electricMode()) continue;
      if(electricMode()&&studyFamily.value&&studyFamily.value!=='all'&&(!t.code||studyFamily.value!==t.category)) continue;
      if(!t.code&&domain==='physics'&&physicsSectionFor(t)!==subject||term&&!normalize([t.code,t.name,t.category,t.purpose,t.law,t.notes,t.electrical?.level,t.electrical?.family,t.electrical?.ports,t.practical?.parts.map(p=>p.name+' '+p.label).join(' ')].join(' ')).includes(term)) continue;
      const option=el('option',t.name);option.value=String(index);values.push(option.value);
      if(!groups.has(t.category)) {
        const group=document.createElement('optgroup');group.label=t.category;groups.set(t.category,group);
      }
      groups.get(t.category).append(option);
    }
    const previous=template.value;
    template.replaceChildren(...groups.values());
    const starter=mechanicalMode()?String(templateLists.physics.findIndex(t=>t.name==='Bloc sur pente · poids et normale')):'';
    template.value=values.includes(previous)?previous:values.includes(starter)?starter:values[0]??'';
    showTemplate();
  }
  templateSearch.oninput=buildTemplateList;
  template.onchange=showTemplate;
  byId('mountSpice').onclick=()=>{
    const input=el('input','');input.type='file';input.accept='.cir,.net,.txt';
    input.onchange=async()=>{
      const file=input.files[0];if(!file)return;
      try{
        if(file.size>65536)throw Error('Liste SPICE trop longue pour une fiche.');
        const t=identifySpice(await file.text(),bank);
        if(!electricMode())return;
        studyFamily.value=t.category;templateSearch.value=t.code;
        buildTemplateList();status('Fiche reconnue · '+t.name+' · Insérer le modèle pour le poser.');
      }catch(error){status(error.message);}
    };
    input.click();
  };
  function groupsFor(subject) {
    return subject!=='chemistry'?physicsSymbolGroups(subject):mountProfile('chemistry').families.map((name,index)=>[
      name,[...mountSymbols].filter(([key,spec])=>!isLooseEnd(key)&&spec.domain==='chemistry'&&spec.family===index).map(([key])=>key)
    ]).filter(([,keys])=>keys.length);
  }
  // « Calcul » n’est annoncé que si le circuit de départ se résout vraiment : un comparateur, par exemple, n’est pas linéaire.
  const solved=new Map();
  function solves(t) {
    if(!solved.has(t)) solved.set(t,solvableParts(t.nodes.map(n=>n[0]))&&(()=>{
      let n=0;
      try {return Boolean(solveCircuit(instantiateMount(t,()=>String(++n),'physics'),{regime:'laplace'}));} catch {return false;}
    })());
    return solved.get(t);
  }
  function catalogEntries() {
    const rows=[];
    for(const subject of ['chemistry',...Object.keys(physicsSections)]) {
      const library=symbolIndex(subject,groupsFor(subject));
      for(const key of library.find('')) {
        const {name,text}=library.get(key);
        rows.push({subject,name,text,kind:'Symboles',draw:()=>symbolThumb(key),run(){
          family.value=modelFilter.value='all';search.value=name;buildPalette();
          const button=palette.querySelector('[data-mount-choice="'+key+'"]');
          button?.scrollIntoView?.({block:'nearest'});button?.click();
        }});
      }
    }
    for(const [area,list] of Object.entries(templateLists)) list.forEach((t,i)=>{
      const subject=area==='chemistry'?'chemistry':t.code?'electric':physicsSectionFor(t);
      rows.push({subject,name:t.name,text:[t.code,t.category,t.purpose].join(' '),kind:'Modèles',code:t.code,
        // Une étude contient une courbe calculée et une comparaison avec des mesures.
        uses:t.code?['Dessin','Calcul','TP']:[...(area==='chemistry'?['Dessin','TP']:['Dessin']),...(t.electrical&&solves(t)?['Calcul']:[])],
        draw:()=>{let n=0;return mountSvgExport(instantiateMount(t,()=>String(++n),area),{});},run(){
        studyFamily.value='all';templateSearch.value=t.code||t.name;
        buildTemplateList();template.value=String(i);showTemplate();template.focus();
      }});
    });
    return rows;
  }
  function populateProfile() {
    const profile=mountProfile(domain);
    for(const [key,section] of Object.entries(physicsSections)) byId(section.button).setAttribute('aria-pressed',String(key===subject));
    for(const id of ['mountAxis','mountRay','mountBeam','mountDiffraction','mountOpticConstruction','mountOpticConnection','mountOpticGrid','opticalTools','mountOpticalStatus']) {
      byId(id).hidden=!opticalMode();
    }
    gridFrame='';byId('mountOpticGridLines').replaceChildren();grid.style.display=showGrid?'':'none';
    byId('mountPattern').setAttribute('width',12);byId('mountPattern').setAttribute('height',12);
    byId('mountMechanicalGrid').hidden=byId('mountTikz').hidden=!mechanicalMode();
    byId('mountMechanicalGuide').hidden=!mechanicalMode();
    panel.setAttribute('data-subject',mechanicalMode()?'mechanics':subject);
    byId('mountMechanicsTabs').hidden=false;
    byId('mountPropsPane').hidden=true;
    byId('mountLayersTab').hidden=byId('mountQuickLink').hidden=!mechanicalMode();
    byId('mountKindsHelp').hidden=mechanicalMode();
    mechanicsTab='models';
    inspectSignature='';
    if(mechanicalMode()) {
      if(props.parentElement!==inspector) inspector.append(props);
      quickLink.replaceChildren(...[['','Liaison à la carte'],...Object.entries(mechanicalStyles)].map(([key,title])=>{
        const option=el('option',title);option.value=key;return option;
      }));
      quickLink.value='';
    } else {
      byId('mountModelsPane').hidden=false;byId('mountLayersPane').hidden=true;inspector.hidden=true;props.hidden=false;
      const pane=byId('mountPropsPane');
      if(props.parentElement!==pane) pane.append(props);
    }


    byId('mountForce').hidden=byId('mountForceBalance').hidden=!mechanicalMode();
    byId('mountConnectLabel').textContent=({electric:'Relier · fil',fluids:'Relier · tuyau'})[scope()]??'Relier';
    byId('mountSpice').hidden=studyFamily.hidden=!electricMode();
    byId('mountAnnotations').hidden=byId('mountWiring').hidden=byId('mountJunction').hidden=check.hidden=!electricMode();
    byId('mountStability').hidden=byId('mountBode').hidden=byId('mountDigital').hidden=byId('mountNonlinear').hidden=byId('mountAmpNetwork').hidden=byId('mountAmp').hidden=byId('mountSense').hidden=byId('mountReadings').hidden=byId('mountNumberNodes').hidden=byId('mountFourier').hidden=byId('mountGenerator').hidden=byId('mountOscilloscope').hidden=byId('mountSimulation').hidden=byId('mountEnergy').hidden=byId('mountTransient').hidden=byId('mountLesson').hidden=byId('mountTheorems').hidden=byId('mountMeasured').hidden=byId('mountSolveCircuit').hidden=!electricMode();
    check.setAttribute('aria-expanded','false');report.hidden=true;
    byId('mountDetach').hidden=electricMode();
    const sections=domain==='physics'?physicsSections[subject]:null;
    libraryGroups=groupsFor(scope());
    modelFilter.hidden=!electricMode();modelFilter.value='all';
    index=symbolIndex(scope(),libraryGroups);
    starKey=opticalMode()?'orbital-optics-favorites':'mimosa-'+scope()+'-favorites';
    recentKey='mimosa-'+scope()+'-recent';
    starred=new Set(storedKeys(starKey));recents=storedKeys(recentKey).slice(0,8);
    byId('mountLibraryHeading').textContent=sections?.name??'Verrerie et matériel';
    family.replaceChildren(...[['Toutes les catégories','all'],['Favoris','Favoris'],['Récents','Récents'],...libraryGroups.map(([name])=>[name,name])].map(([name,value])=>{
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
  modelFilter.onchange=search.oninput=family.onchange=buildPalette;
  search.onkeydown=e=>navigateSymbols(e);
  function changeScope(next) {insideGroup=null;subject=next;selectMany([]);drag=null;populateProfile();buildPalette();restoreView();pick('select');onScopeChange?.();}
  for(const [key,section] of Object.entries(physicsSections)) byId(section.button).onclick=()=>changeScope(key);
  function opticalPoint(d,p,port,e) {
    if(port) {
      const id=port.getAttribute('data-mount-node'),index=Number(port.getAttribute('data-mount-port'));
      const node=d.nodes.find(node=>node.id===id),point=mountPort(node,index);
      if(point.kind===(mode==='axis'?'opticalAxis':'optical')) return {...point,ref:{id,port:index}};
    }
    const value=snapGrid(p,!e.altKey);
    if(e.shiftKey&&opticalStart) {
      const dx=value.x-opticalStart.x,dy=value.y-opticalStart.y,angle=Math.PI/12;
      const a=Math.round(Math.atan2(dy,dx)/angle)*angle,r=Math.hypot(dx,dy);
      value.x=opticalStart.x+r*Math.cos(a);value.y=opticalStart.y+r*Math.sin(a);
    }
    return value;
  }
  function finishBeam(end) {
    const start=opticalStart;
    opticalStart=null;hover=null;refresh();
    modal('Faisceau parallèle','<label>Nombre de rayons<input name="count" type="number" min="2" max="15" value="5" required></label>'+
      '<label>Largeur totale (mm du dessin)<input name="width" type="number" min="1" max="600" value="36" required></label>'+
      '<label><input name="simulate" type="checkbox" checked> Calculer la propagation</label>',fields=>{
      const rays=parallelOpticalBeam(start,end,Number(fields.get('count')),Number(fields.get('width')));
      const drawing=current(),nodes=[...drawing.nodes],links=[...drawing.links];
      for(const [a,b] of rays) {
        const point=({x,y})=>{const id=newId();nodes.push({id,key:'opticalRayPoint',x,y,turn:0,label:''});return {id,port:0};};
        links.push({id:newId(),a:point(a),b:point(b),ray:true,...(fields.get('simulate')?{simulated:true}:{})});
      }
      selection=links[links.length-Math.ceil(rays.length/2)].id;
      commit({...drawing,nodes,links});pick('select');
    },'Tracer le faisceau');
  }
  function finishOptical(d,end) {
    if(!opticalStart) {opticalStart=end;refresh();return;}
    if(Math.hypot(end.x-opticalStart.x,end.y-opticalStart.y)<.5) return;
    if(mode==='beam') {finishBeam(end);return;}
    const nodes=[...d.nodes],key=mode==='axis'?'opticalAxisPoint':'opticalRayPoint';
    const contact=({x,y,ref})=>{
      if(ref) return ref;
      const id=newId();nodes.push({id,key,x,y,turn:0,label:''});return {id,port:0};
    };
    const next=connectMount({...d,nodes},contact(opticalStart),contact(end),newId());
    if(mode==='ray'&&next.links.length>d.links.length) next.links.at(-1).ray=true;
    selection=next.links.at(-1)?.id??null;opticalStart=null;hover=null;commit(next);
  }
  function opticalStatus() {
    const position=lastPointer?Math.round(lastPointer.x)+' ; '+Math.round(lastPointer.y)+' mm · ':'';
    byId('mountOpticalStatus').textContent=position+'1 unité = 1 mm · '+Math.round(96000/camera.w)+' % · '+
      grids[opticalGrid.type]+' · '+(opticalGrid.snap?'Accrochage actif':'Placement libre');
  }
  let gridFrame='';
  function renderGrid() {
    if(opticalMode()) opticalStatus();
    const host=byId('mountOpticGridLines'),{type,step,angle}=mechanicalMode()?mechanicalGrid:opticalGrid;
    const visible=showGrid&&!cleanView();
    const frame=[subject,visible,type,step,angle,camera.x,camera.y,camera.w,camera.h].join(':');
    grid.style.display=visible&&type==='points'?'':'none';
    const pattern=byId('mountPattern');
    pattern.setAttribute('width',step);pattern.setAttribute('height',step);
    if(frame===gridFrame) return;
    gridFrame=frame;host.replaceChildren();
    if(!visible||type==='none'||type==='points') return;
    const {x,y,w,h}=camera,spacing=step*Math.max(1,Math.ceil(Math.max(w,h)/step/95));
    const ln=(x1,y1,x2,y2,stroke='#aebfd0',extra={})=>svg('line',{x1,y1,x2,y2,stroke,'stroke-width':.85,...extra});
    if(type==='polar') {
      const bound=Math.hypot(Math.max(Math.abs(x-480),Math.abs(x+w-480)),Math.max(Math.abs(y-300),Math.abs(y+h-300)));
      const stride=Math.max(spacing,step*Math.ceil(bound/step/70));
      for(let d=stride;d<bound;d+=stride) host.append(svg('circle',{cx:480,cy:300,r:d,fill:'none',stroke:'#aebfd0'}));
      for(let a=0;a<360;a+=angle) {
        const rad=a*Math.PI/180;host.append(ln(480,300,480+bound*Math.cos(rad),300+bound*Math.sin(rad)));
      }
    } else if(type==='iso'&&mechanicalMode()) {
      const slope=.5,extent=Math.max(w,h)*2;
      for(let Y=Math.floor(y/spacing)*spacing;Y<y+h;Y+=spacing) host.append(ln(x,Y,x+w,Y));
      for(const sign of [-1,1]) {
        const d=sign*slope;
        for(let base=Math.floor((x-y*d-extent)/spacing)*spacing;base<x-y*d+w+extent;base+=spacing)
          host.append(ln(base+y*d,y,base+(y+h)*d,y+h));
      }
    } else {
      for(let X=Math.floor(x/spacing)*spacing;X<x+w;X+=spacing) {
        host.append(ln(X,y,type==='iso'?X+h*.58:X,y+h));
        if(type==='iso') host.append(ln(X,y,X-h*.58,y+h));
      }
      for(let Y=Math.floor(y/spacing)*spacing;Y<y+h;Y+=spacing) host.append(ln(x,Y,x+w,Y));
      if(['axis','time','space','scientific'].includes(type)) {
        const baseline=type==='axis'?300:y+h*.65,origin=type==='axis'?480:x+w*.1;
        host.append(ln(x,baseline,x+w,baseline,'#567692',{...(type==='axis'?{'stroke-dasharray':'7 4'}:{})}),
          ln(origin,baseline-6,origin,baseline+6,'#567692'));
        if(type!=='axis') host.append(ln(origin,y,origin,y+h,'#567692'));
        for(let X=origin;X<x+w;X+=spacing) host.append(ln(X,baseline-3,X,baseline+3,'#567692'));
        host.append(svg('text',{x:origin+6,y:baseline+15,fill:'#4a6078','font-size':12},type==='time'?'t':type==='axis'?'O · axe optique':'x'));
      }
    }
  }
  function editGrid() {
    const mechanics=mechanicalMode(),settings=mechanics?mechanicalGrid:opticalGrid,options=mechanics?mechanicalGrids:grids;
    modal(mechanics?'Grille de l’atelier mécanique':'Grille de l’atelier optique','<label>Repère<select name="type">'+Object.entries(options).map(([id,name])=>
      '<option value="'+id+'" '+(id===settings.type?'selected':'')+'>'+name+'</option>').join('')+'</select></label>'+
      '<label>Pas du dessin<input type="number" name="step" min="1" max="200" value="'+settings.step+'"></label>'+
      '<label>Pas angulaire (°)<input type="number" name="angle" min="5" max="90" value="'+settings.angle+'"></label>'+
      '<label><input type="checkbox" name="snap" '+(settings.snap?'checked':'')+'> Accrocher au repère. Alt désactive temporairement.</label>',
      fields=>{
        const type=fields.get('type'),step=readNumber(fields.get('step'),'le pas'),angle=readNumber(fields.get('angle'),'le pas angulaire');
        if(!Object.hasOwn(options,type)||step==null||step<1||step>200||angle==null||angle<5||angle>90) throw Error('Vérifie le repère et les pas.');
        const drawingGrid={type,step,angle,snap:!!fields.get('snap')};
        if(mechanics) mechanicalGrid=drawingGrid;else opticalGrid=drawingGrid;
        try {localStorage.setItem(mechanics?'orbital-mechanics-grid':'orbital-optics-grid',JSON.stringify(drawingGrid));} catch {}
        refresh();
      });
  }
  function resultFor(node) {return evaluateStudy(resolveOpticalStudy(node.study,current().nodes));}
  function showResult(node) {
    const result=resultFor(node),codes=opticalFormulaCodes(node.study.key);
    const copyable=codes?'<details><summary>Formules à copier</summary>'+
      '<label>LaTeX<textarea rows="2" readonly>'+safeText(codes[0])+'</textarea></label>'+
      '<label>LibreOffice Math<textarea rows="2" readonly>'+safeText(codes[1])+'</textarea></label></details>':'';
    modal(opticalStudies[node.study.key].title,
      '<p><b>'+safeText(result.formula)+'</b></p><p>'+safeText(result.note)+'</p><dl class="optics-results">'+
      result.rows.map(([name,value])=>'<dt>'+safeText(name)+'</dt><dd>'+safeText(value)+'</dd>').join('')+
      '</dl><label>Calcul à copier<textarea rows="6" readonly>'+safeText([result.formula,result.note,...result.rows.map(row=>row.join(' = '))].join('\n'))+'</textarea></label>'+copyable,
      null);
  }
  function editStudy(node=null,key=node?.study.key??opticsSelect.value,graph=false) {
    if(!Object.hasOwn(opticalStudies,key)) return;
    if(node?.study.refs||!node&&key==='lens'&&!graph) {constructImage(node??undefined);return;}
    const model=opticalStudies[key],d=current();
    const parts=diffractionParts[key];
    const apertures=parts?d.nodes.filter(n=>Object.hasOwn(parts,n.key)):[];
    const aperture=apertures.find(n=>n.id===selection)??(apertures.length===1?apertures[0]:null);
    const source=aperture?d.nodes.filter(n=>['laser','spectralLamp','pointLight','extendedLight'].includes(n.key))
      .sort((a,b)=>Math.hypot(a.x-aperture.x,a.y-aperture.y)-Math.hypot(b.x-aperture.x,b.y-aperture.y))[0]:null;
    const refs=node?.study.diffractionRefs??(!node&&aperture?{aperture:aperture.id,...(source?{source:source.id}:{})}:null);
    const initial=node?.study??{key,params:studyDefaults(key),...(refs?{diffractionRefs:refs}:{})};
    const params=resolveOpticalStudy(initial,d.nodes).params;
    const inputs=model.fields.map(([name,label,,kind])=>
      '<label>'+safeText(label)+'<input name="'+name+'" '+
      (kind==='literal'?'':'inputmode="decimal" ')+'value="'+safeText(params[name])+'" required></label>').join('');
    modal(model.title,inputs,
      fields=>{
        const params=Object.fromEntries(model.fields.map(([name])=>[name,fields.get(name)]));
        const study={key,params,...(refs?{diffractionRefs:refs}:{})},state=current();evaluateStudy(study);
        const nodes=state.nodes.map(n=>{
          if(n.id===node?.id) return {...n,study};
          const props=n.id===refs?.source?{wavelength:'lambda'}:n.id===refs?.aperture?parts?.[n.key]:null;
          if(!props) return n;
          const values={...n.optics};
          for(const [field,param] of Object.entries(props)) values[field]=readNumber(params[param],param);
          return {...n,optics:values};
        });
        if(!node) {
          const box=mountBounds(state);
          const position=parts&&state.nodes.length?{x:box.x+box.w/2,y:box.y+box.h+146}:
            {x:camera.x+camera.w/2,y:camera.y+camera.h/2};
          const base=makeNode('opticStudy',position,state);
          selection=base.id;nodes.push({...base,study,label:''});
        }
        commit({...state,nodes});if(!node&&parts) fit();
      },node?'Appliquer':'Insérer sur la grille');
  }
  byId('mountDiffraction').onclick=()=>safely(()=>{
    const selected=current().nodes.find(n=>n.id===selection);
    if(opticalStudies[selected?.study?.key]?.group==='Diffraction') {editStudy(selected);return;}
    const keys=Object.keys(diffractionParts),active=keys.find(k=>Object.hasOwn(diffractionParts[k],selected?.key))??'slit';
    modal('Figure de diffraction','<label>Ouverture et régime<select name="diffraction">'+keys.map(key=>
      '<option value="'+key+'" '+(key===active?'selected':'')+'>'+safeText(opticalStudies[key].title)+'</option>').join('')+'</select></label>',
      data=>{editStudy(null,data.get('diffraction'));return false;},'Régler les paramètres');
  });
  // M37 : une seule fenêtre pour poser, régler et lire l’image d’une lentille.
  const isLens=n=>opticalProperties[n?.key]?.includes('focal')&&n.key!=='parabolicMirror';
  const imageOf=(d,id)=>d.nodes.find(n=>n.study?.refs&&(n.id===id||n.study.refs.includes(id)))??null;
  // Position algébrique de l’objet sur l’axe de la lentille, et l’inverse.
  function lensAxis(lens) {const a=mountAngle(lens)*Math.PI/180;return [Math.cos(a),Math.sin(a)];}
  function constructImage(node=imageOf(current(),selection)) {
    const d=current(),lenses=d.nodes.filter(isLens),objects=d.nodes.filter(n=>n.key==='rayObject');
    const chosen=id=>d.nodes.find(n=>n.id===id);
    const lens0=chosen(node?.study.refs[0])??lenses.find(n=>n.id===selection)??lenses[0]??null;
    const object0=chosen(node?.study.refs[1])??objects.find(n=>n.id===selection)??objects[0]??null;
    const list=(name,title,items,first)=>'<label>'+title+'<select name="'+name+'">'+items.map(n=>'<option value="'+safeText(n.id)+'" '+(n===first?'selected':'')+'>'+
      safeText(n.label||mountSymbols.get(n.key).name)+'</option>').join('')+(items.length?'':'<option value="">Nouveau</option>')+'</select></label>';
    const input=(name,title)=>'<label>'+title+'<input name="'+name+'" inputmode="decimal" required></label>';
    const rays=node?.study.rays??(node?2:3);
    modal('Image par une lentille','<p>1 unité du dessin = 1 mm. Glisse ensuite l’objet : l’image suit.</p>'+
      list('lens','Lentille',lenses,lens0)+list('object','Objet AB',objects,object0)+
      input('focal','Focale image f′ (mm), négative si la lentille est divergente')+input('position','Position OA (mm), négative si l’objet est avant la lentille')+input('height','Hauteur AB (mm)')+
      '<label>Rayons tracés<select name="rays">'+[[1,'1 · parallèle à l’axe'],[2,'2 · et par le centre O'],[3,'3 · et par le foyer objet F']].map(([n,name])=>'<option value="'+n+'" '+(n===rays?'selected':'')+'>'+name+'</option>').join('')+'</select></label>'+
      '<label><input type="checkbox" name="caption" '+(!node||node.study.caption?'checked':'')+'> Écrire F, F′, le sens positif et la nature de l’image</label>'+
      '<p id="imageResult" role="status"></p>'+(node?'<button type="button" id="imageDetails">Voir le calcul…</button>':'<button type="button" id="imageGraph">Insérer seulement le graphique…</button>'),
      fields=>{
        const read=(name,title)=>readNumber(fields.get(name),title),f=read('focal','la focale'),position=read('position','la position'),height=read('height','la hauteur');
        if(!f||!position||!height||[f,position,height].some(v=>!Number.isFinite(v)||Math.abs(v)>5000)) throw Error('Saisis une focale, une position et une hauteur non nulles, jusqu’à 5 000 mm.');
        const nodes=[...d.nodes],fresh=(key,at)=>{const n=makeNode(key,at,{...d,nodes});nodes.push(n);return n;};
        const lens=chosen(fields.get('lens'))??fresh(f<0?'diverge':'converge',{x:Math.round(camera.x+camera.w/2),y:Math.round(camera.y+camera.h/2)});
        const object=chosen(fields.get('object'))??fresh('rayObject',{x:lens.x,y:lens.y});
        const [c,s]=lensAxis(lens),moved={...object,x:lens.x+position*c,y:lens.y+position*s,...updateOpticalProperty(object,'height',height)};
        const focused={...lens,...updateOpticalProperty(lens,'focal',f),...(lens.labelSide?{}:{labelSide:'haut'})};
        const study={key:'lens',params:studyDefaults('lens'),refs:[lens.id,object.id],rays:Number(fields.get('rays')),...(fields.get('caption')?{caption:true}:{})};
        const next=nodes.map(n=>n.id===lens.id?focused:n.id===object.id?moved:n.id===node?.id?{...n,study}:n);
        // Un seul tracé par couple lentille et objet : le reconstruire remplace le précédent.
        const old=node??next.find(n=>n.study?.refs?.[0]===lens.id&&n.study.refs[1]===object.id);
        if(old) commit({...d,nodes:next.map(n=>n.id===old.id?{...n,study}:n)});
        else {
          const box=makeNode('opticStudy',{x:lens.x,y:lens.y+190+Math.max(52,Math.min(400,Math.abs(height*Math.max(1,Math.abs(f/(f+position)||0)))+20))},{...d,nodes:next});
          selection=object.id;commit({...d,nodes:[...next,{...box,study,label:''}]});fit();
        }
      },node?'Appliquer':'Construire');
    const form=byId('dialogForm').elements;
    if(!form) return;
    const fill=()=>{
      const lens=chosen(form.lens.value),object=chosen(form.object.value);
      form.focal.value=typeof lens?.optics?.focal==='number'?lens.optics.focal:lens?.key==='diverge'?-100:100;
      form.height.value=typeof object?.optics?.height==='number'?object.optics.height:object?24:35;
      const [c,s]=lens?lensAxis(lens):[1,0],position=lens&&object?Math.round(((object.x-lens.x)*c+(object.y-lens.y)*s)*10)/10:0;
      form.position.value=position||-200;
    };
    const tell=()=>{
      try {byId('imageResult').textContent=describeImage(lensImage(readNumber(form.focal.value,'la focale'),readNumber(form.position.value,'la position')));}
      catch(error) {byId('imageResult').textContent=error.message;}
    };
    fill();tell();
    form.lens.onchange=form.object.onchange=()=>{fill();tell();};
    form.focal.oninput=form.position.oninput=tell;
    if(node) byId('imageDetails').onclick=()=>safely(()=>showResult(node));
    else byId('imageGraph').onclick=()=>safely(()=>editStudy(null,'lens',true));
  }
  // L’objet d’une image construite glisse le long de l’axe de sa lentille, au millimètre. Alt le libère.
  function slideOnAxis(d,object) {
    const image=d.nodes.find(n=>n.study?.refs?.[1]===object.id),lens=image&&d.nodes.find(n=>n.id===image.study.refs[0]);
    if(!lens) return null;
    const [c,s]=lensAxis(lens),along=Math.round((object.x-lens.x)*c+(object.y-lens.y)*s);
    return {...object,x:lens.x+along*c,y:lens.y+along*s};
  }
  function nextRay(id) {
    const d=current(),node=imageOf(d,id),count=(node.study.rays??2)%3+1;
    commit({...d,nodes:d.nodes.map(n=>n===node?{...n,study:{...n.study,rays:count}}:n)});
    status(['Rayon 1 · parallèle à l’axe, il passe ensuite par F′.','Rayon 2 · par le centre O, il n’est pas dévié. L’image est au croisement.','Rayon 3 · par F, il sort parallèle à l’axe et confirme l’image.'][count-1]);
  }
  function editGuide(type,existing) {
    const d=current(),spec=guideTypes[type],nodes=new Map(d.nodes.map(n=>[n.id,n]));
    const name=node=>node.label||mountSymbols.get(node.key).name;
    const option=(id,title,selected)=>'<option value="'+safeText(id)+'" '+(selected?'selected':'')+'>'+safeText(title)+'</option>';
    const sources={
      point:d.nodes.filter(n=>n.key==='mechanicalPoint').map(n=>[n.id,name(n)+' ('+Math.round(n.x)+', '+Math.round(n.y)+')']),
      curve:d.links.filter(isMechanicalTrajectory).map(l=>[l.id,l.mechanical.label||name(nodes.get(l.a.id))+' → '+name(nodes.get(l.b.id))]),
      vector:d.links.filter(isMechanicalVector).map(l=>[l.id,l.mechanical.label||name(nodes.get(l.a.id))+' → '+name(nodes.get(l.b.id))])
    };
    for(const kind of new Set(spec.refs)) if(sources[kind].length<spec.refs.filter(k=>k===kind).length) {
      const help={point:'Place les points matériels nécessaires.',curve:'Trace un segment, une trajectoire ou une flèche courbe avec Relier.',
        vector:'Trace les forces ou vecteurs nécessaires avec Relier.'};
      throw Error(help[kind]);
    }
    const fields=spec.refs.map((kind,i)=>{
      const ranked=sources[kind],index=ranked.findIndex(([id])=>id===selection);
      const defaults=index<0?ranked:[ranked[index],...ranked.filter((_,j)=>j!==index)];
      const chosen=existing?.refs[i]??defaults[spec.refs.slice(0,i).filter(k=>k===kind).length][0];
      return '<label>'+spec.labels[i]+'<select name="ref'+i+'">'+
        ranked.map(([id,title])=>option(id,title,id===chosen)).join('')+'</select></label>';
    });
    if(isSpatialGuide(type)) fields.push(
      '<label>Altitude z (unités du dessin)<input name="height" type="number" step="any" min="-5000" max="5000" value="'+(existing?.height??70)+'" required></label>',
      '<label><input type="checkbox" name="topView" '+(existing?.topView?'checked':'')+'> Ajouter la vue de dessus</label>');
    if(type==='spherical') fields.push('<label>Convention de φ<select name="angularMode">'+
      option('colatitude','Colatitude depuis +z',existing?.angularMode!=='elevation')+
      option('elevation','Élévation depuis le plan horizontal',existing?.angularMode==='elevation')+'</select></label>');
    if(type==='frenet') fields.push(
      '<label>Paramètre de M sur la trajectoire (0–100 %)<input name="percent" type="number" min="0" max="100" step="any" value="'+
      Number(((existing?.t??.5)*100).toFixed(4))+'" required></label>',
      '<label><input type="checkbox" name="circle" '+(existing?.circle?'checked':'')+'> Afficher le cercle osculateur</label>');
    if(type==='angle') fields.push(
      '<label>Annotation<input name="angleLabel" maxlength="100" placeholder="Mesure automatique en degrés" value="'+safeText(existing?.label??'')+'"></label>',
      '<label><input type="checkbox" name="oriented" '+(existing?.oriented?'checked':'')+'> Angle orienté dans le sens trigonométrique</label>');
    if(type==='sum') fields.push('<label>Opération<select name="sign">'+option('+','u + v',!existing?.subtract)+
      option('-','u − v',existing?.subtract)+'</select></label>');
    modal(spec.name,fields.join(''),input=>{
      const refs=spec.refs.map((_,i)=>input.get('ref'+i));
      if(new Set(refs).size!==refs.length) throw Error('Choisis des références distinctes.');
      const guide={id:existing?.id??newId(),type,refs};
      if(isSpatialGuide(type)) {
        guide.height=Number(input.get('height'));
        if(input.get('topView')) guide.topView=true;
        if(type==='spherical'&&input.get('angularMode')==='elevation') guide.angularMode='elevation';
      }
      if(type==='frenet') Object.assign(guide,{t:Number(input.get('percent'))/100,...(input.get('circle')?{circle:true}:{})});
      if(type==='sum'&&input.get('sign')==='-') guide.subtract=true;
      if(type==='angle') {
        if(input.get('oriented')) guide.oriented=true;
        const label=String(input.get('angleLabel')??'').trim();
        if(label) guide.label=label;
      }
      const guides=existing?d.guides.map(g=>g.id===existing.id?guide:g):[...(d.guides??[]),guide];
      pick('select');
      selection=guide.id;openInspector();commit({...d,guides});
    });
  }
  // M38 : Système, Forces, Repère, Équations. La fenêtre écrit la loi pendant les choix.
  function balanceDialog(id=selection) {
    const d=current(),bodies=d.nodes.filter(isBody);
    if(!bodies.length) throw Error('Pose d’abord un solide, un point matériel ou un pendule.');
    const first=bodies.find(n=>n.id===id)??bodies[0];
    modal('Bilan des forces','<h3>1 · Système</h3><label>Objet étudié<select name="body">'+bodies.map(n=>'<option value="'+safeText(n.id)+'" '+(n===first?'selected':'')+'>'+
      safeText((n.label?n.label+' · ':'')+mountSymbols.get(n.key).name)+'</option>').join('')+'</select></label>'+
      '<h3>2 · Forces</h3><div id="balanceForces"></div>'+
      '<h3>3 · Repère et mouvement</h3><label id="balanceFrame">Axes<select name="frame"><option value="slope">Le long de la pente et suivant la normale</option><option value="flat">Horizontal et vertical</option></select></label>'+
      '<label>Mouvement<select name="motion"><option value="moving">Le système accélère</option><option value="still">Immobile, ou vitesse constante en ligne droite</option></select></label>'+
      '<label><input type="checkbox" name="axes"> Dessiner le repère</label>'+
      '<h3>4 · Équations</h3><pre id="balanceText" class="symbolic-result" aria-live="polite"></pre><label><input type="checkbox" name="write"> Écrire les équations près de l’objet</label>',
      fields=>{
        const {body,forces,balance}=read();
        const next=drawBalance(d,body,forces,newId,{axes:fields.get('axes')?balance.axes:null,text:fields.get('write')?balance.lines.slice(1).join('\n'):''});
        if(next.links.length===d.links.length&&!fields.get('write')) {status('Les forces choisies sont déjà sur le schéma.');return;}
        selection=body.id;commit(next);if(fields.get('axes')||fields.get('write')) fit();status('Forces dessinées · chaque flèche reste modifiable.');
      },'Dessiner sur le schéma');
    const form=byId('dialogForm').elements,box=byId('balanceForces');
    if(!form?.body) return;
    let forces=[];
    const read=()=>{
      const body=d.nodes.find(n=>n.id===form.body.value);
      return {body,forces,balance:forceBalance(d,body,forces,{frame:form.frame.value,still:form.motion.value==='still'})};
    };
    const write=()=>{byId('balanceText').innerHTML=safeText(read().balance.lines.join('\n')).replace(/_\{(.+?)\}/g,'<sub>$1</sub>');};
    const load=()=>{
      const body=d.nodes.find(n=>n.id===form.body.value);
      forces=proposeForces(d,body);byId('balanceFrame').hidden=!bodySupport(d,body)?.tilted;
      box.replaceChildren(...forces.map(force=>{
        const label=el('label',''),check=el('input','');check.type='checkbox';check.checked=force.on;
        check.onchange=()=>{force.on=check.checked;write();};
        label.append(check,' '+force.label.replace(/_\{(.+?)\}/g,'$1')+' · '+force.name+(force.link?' (déjà dessinée)':''));return label;
      }));
      write();
    };
    form.body.onchange=load;form.frame.onchange=form.motion.onchange=write;load();
  }
  byId('mountForceBalance').onclick=()=>safely(()=>balanceDialog());
  byId('mountMechanicalGuide').onclick=()=>safely(()=>{
    const d=current(),guide=d.guides?.find(g=>g.id===selection);
    if(guide) {editGuide(guide.type,guide);return;}
    modal('Construction mécanique',
      '<label>Type<select name="type">'+Object.entries(guideTypes).map(([id,spec])=>'<option value="'+id+'">'+spec.name+'</option>').join('')+
      '</select></label><p class="muted">Les repères utilisent les points matériels. Les constructions vectorielles utilisent les tracés Force et Vecteur.</p>',
      fields=>{editGuide(fields.get('type'));return false;},'Continuer');
  });
  function editMechanicalLink(d,a,b,link=null) {
    const currentStyle=link?.mechanical??{style:'segment'};
    const nodeById=id=>d.nodes.find(n=>n.id===id);
    const canJoin=[a,b].every(ref=>{
      const port=mountPort(nodeById(ref.id),ref.port);
      return Math.hypot(port.dx,port.dy)>0;
    });
    const option=(id,title,selected)=>'<option value="'+safeText(id)+'" '+(selected?'selected':'')+'>'+safeText(title)+'</option>';
    const pulleys=d.nodes.filter(n=>n.key==='pulley'&&n.id!==a.id&&n.id!==b.id);
    modal('Liaison mécanique',
      '<label>Type<select name="style">'+Object.entries(mechanicalStyles).map(([id,title])=>option(id,title,id===currentStyle.style)).join('')+
      (!link&&canJoin?option('joint','Fixation orientée',false):'')+'</select></label>'+
      '<label>Annotation<input name="label" maxlength="100" value="'+safeText(currentStyle.label??'')+'"></label>'+
      '<label>Ressort · spires<input name="coils" type="number" min="2" max="30" value="'+(currentStyle.coils??7)+'"></label>'+
      '<label>Ressort ou amortisseur · amplitude<input name="amp" type="number" min="1" max="50" step="any" value="'+(currentStyle.amplitude??9)+'"></label>'+
      '<fieldset><legend>Pointes du tracé</legend>'+tipFields(currentStyle.tips)+'</fieldset>'+
      '<label>Décalage de la cote<input name="offset" type="number" min="-500" max="500" step="any" value="'+(currentStyle.offset??0)+'"></label>'+
      '<label>Traits de rappel<select name="extensions">'+option('yes','Afficher',currentStyle.extensions!==false)+option('no','Masquer',currentStyle.extensions===false)+'</select></label>'+
      '<label>Courbure (−2 à 2)<input name="curve" type="number" min="-2" max="2" step="any" value="'+(currentStyle.curve??(currentStyle.style==='dimension'?0:.28))+'"></label>'+
      '<label>Fil passant sur une poulie<select name="pulley">'+option('','Aucune',false)+pulleys.map(n=>
        option(n.id,n.label||'Poulie ('+Math.round(n.x)+', '+Math.round(n.y)+')',n.id===currentStyle.pulley)).join('')+'</select></label>'+
      '<label><input type="checkbox" name="clockwise" '+(currentStyle.clockwise?'checked':'')+'> Enroulement horaire</label>'+
      '<label>Direction d’une force ou d’un vecteur<select name="follow">'+option('','Libre',false)+
      option('fixed','Fixe dans la page',currentStyle.follow==='fixed')+
      option('local','Suit l’orientation du solide',currentStyle.follow==='local')+'</select></label>'+
      '<label><input type="checkbox" name="reverse"> Inverser les extrémités</label>'+
      (link?'<label>Libérer une extrémité<select name="detach"><option value="">Aucune</option><option value="a">Départ</option><option value="b">Arrivée</option></select></label>':''),
      fields=>{
        const id=link?.id??newId(),style=fields.get('style'),pulley=fields.get('pulley'),detach=fields.get('detach');
        if(style==='joint'&&!link&&canJoin) {
          const next=connectMount(d,a,b,id,{rigid:true});
          pick('select');commit(next);return;
        }
        const next=link?d:connectMount(d,a,b,id,{rigid:false});
        if(!link&&next===d) throw Error('Ces ancres sont déjà reliées. Sélectionne la liaison pour la modifier.');
        const nodes=[...next.nodes];
        const tips=readTips(fields,defaultTips(style));
        const connection={...link,id,a:{id:a.id,port:a.port},b:{id:b.id,port:b.port},mechanical:{
          ...(tips?{tips}:{}),
          ...(style==='dimension'?{offset:Number(fields.get('offset')||0),extensions:fields.get('extensions')!=='no'}:{}),
          style,label:fields.get('label').trim(),
          ...(style==='spring'?{coils:Number(fields.get('coils')||7)}:{}),
          ...(style==='spring'||style==='damper'?{amplitude:Number(fields.get('amp')||9)}:{}),
          ...(['arc','trajectory','dimension'].includes(style)?{curve:Number(fields.get('curve')||0)}:{}),
          ...(style==='rope'&&pulley?{pulley,clockwise:!!fields.get('clockwise')!==!!fields.get('reverse')}:{})
        }};
        for(const guide of d.guides??[]) {
          const index=guide.refs.indexOf(id);
          if(index<0) continue;
          const kind=guideTypes[guide.type].refs[index];
          if(kind==='curve'&&!isMechanicalTrajectory(connection)||kind==='vector'&&!isMechanicalVector(connection))
            throw Error('Ce tracé est utilisé par une construction. Modifie ou supprime cette construction avant de changer son type.');
        }
        if(detach==='a'||detach==='b') {
          const ref=connection[detach],pt=mountPort(nodes.find(n=>n.id===ref.id),ref.port);
          const free={id:newId(),key:'mechanicalEnd',x:pt.x,y:pt.y,turn:0,label:''};
          nodes.push(free);connection[detach]={id:free.id,port:0};
        }
        const reverse=!!fields.get('reverse');
        if(reverse) {
          [connection.a,connection.b]=[connection.b,connection.a];
          if(['arc','trajectory','dimension'].includes(style)) connection.mechanical.curve*=-1;
          if(style==='dimension') connection.mechanical.offset*=-1;
        }
        const follow=fields.get('follow');
        if(follow&&['vector','force'].includes(style)) {
          if(nodes.find(n=>n.id===connection.b.id).key!=='mechanicalEnd') throw Error('Pour fixer la direction, utilise une extrémité d’arrivée libre.');
          if(next.links.some(l=>l.id!==id&&l.mechanical?.follow&&l.b.id===connection.b.id)) throw Error('Cette extrémité libre est déjà pilotée par un autre vecteur.');
          connection.mechanical.follow=follow;
        }
        anchor=null;bodyFrom=null;staged=null;mode='select';selection=id;openInspector();
        const guides=reverse&&d.guides?.map(g=>g.type==='frenet'&&g.refs[0]===id?{...g,t:1-g.t}:g);
        commit({...next,nodes,links:next.links.map(l=>l.id===id?connection:l),...(guides?{guides}:{})});
        byId('mountSelect').setAttribute('aria-pressed','true');
        byId('mountConnect').setAttribute('aria-pressed','false');
      });
  }
  byId('mountMechanicalConnection').onclick=()=>safely(()=>{
    const d=current(),link=d.links.find(l=>l.id===selection);
    if(link?.mechanical) editMechanicalLink(d,link.a,link.b,link);
  });
  function editPendulum() {
    const d=current(),node=d.nodes.find(n=>n.id===selection);
    if(node?.key!=='pendulum') return;
    modal('Position du pendule',
      '<label>Angle depuis la verticale (°)<input name="theta" type="number" min="-180" max="180" step="any" value="'+(node.pendulumAngle??24.44)+'" required></label>',
      fields=>commit(moveMountNode(d,node.id,{pendulumAngle:Number(fields.get('theta'))})));
  }
  byId('mountPendulumAngle').onclick=()=>safely(editPendulum);
  function changeOpticConnection() {
    const d=current(),link=d.links.find(l=>l.id===selection);
    if(!link||mountPort(d.nodes.find(n=>n.id===link.a.id),link.a.port).kind!=='optical') return;
    const currentStyle=link.opticStyle??(link.ray?'ray':'segment');
    const simulation=link.simulated?traceMountLink(link,d):null;
    const report=simulation?'<p>'+safeText(simulation.termination??'')+' · L = '+simulation.opticalLength.toFixed(2)+
      ' mm.</p><ol>'+simulation.segments.map(segment=>{
        const target=d.nodes.find(node=>node.id===segment.component);
        const name=target?target.label||mountSymbols.get(target.key).name:'Fin du tracé';
        return '<li>'+safeText(name)+' · '+segment.length.toFixed(2)+' mm · n = '+segment.index+
          (segment.event?' · '+segment.event:'')+'</li>';
      }).join('')+'</ol>':'';
    modal('Tracé optique',report+'<label><input type="checkbox" name="simulate" '+(link.simulated?'checked':'')+
      '> Tracer la propagation depuis ce rayon</label><p>Modèle 2D pour lentilles minces, miroirs et dioptres plans ou sphériques et écrans. Saisis le rayon d’une surface sphérique et les indices d’un dioptre.</p><label>Forme<select name="style">'+Object.entries(opticConnectionStyles).map(([id,name])=>
      '<option value="'+id+'" '+(id===currentStyle?'selected':'')+'>'+name+'</option>').join('')+'</select></label>'+
      '<label><input type="checkbox" name="reverse"> Inverser le sens</label>'+
      '<label>Détacher une extrémité<select name="detach"><option value="">Aucune</option><option value="a">Départ</option><option value="b">Arrivée</option></select></label>',
      fields=>{
        const style=fields.get('style'),detach=fields.get('detach'),nodes=[...d.nodes],next={...link,opticStyle:style};
        if(fields.get('simulate')&&style!=='virtual') next.simulated=true;else delete next.simulated;
        if(detach==='a'||detach==='b') {
          const ref=link[detach],pt=mountPort(nodes.find(n=>n.id===ref.id),ref.port);
          const id=newId();nodes.push({id,key:'opticalRayPoint',x:pt.x,y:pt.y,turn:0,label:''});next[detach]={id,port:0};
        }
        if(fields.get('reverse')) [next.a,next.b]=[next.b,next.a];
        commit({...d,nodes,links:d.links.map(l=>l===link?next:l)});
      });
  }
  byId('mountOpticDuplicate').onclick=()=>safely(duplicate);
  byId('mountOpticGrid').onclick=byId('mountMechanicalGrid').onclick=()=>safely(editGrid);
  byId('mountOpticConstruction').onclick=()=>safely(()=>constructImage());
  byId('mountOpticConnection').onclick=()=>safely(changeOpticConnection);
  byId('opticsStudyAdd').onclick=()=>safely(()=>editStudy());
  byId('opticsStudyEdit').onclick=()=>safely(()=>{const n=current().nodes.find(n=>n.id===selection);if(n?.study) editStudy(n);});
  byId('opticsStudyResult').onclick=()=>safely(()=>{const n=current().nodes.find(n=>n.id===selection);if(n?.study) showResult(n);});
  byId('opticsStudyCsv').onclick=()=>safely(()=>{const n=current().nodes.find(n=>n.id===selection);if(n?.study) saveCsv(opticalStudyCsv(resultFor(n)));});
  function importOpticSvg() {
    modal('Importer un symbole SVG',
      '<p>La géométrie devient éditable. Le symbole est enregistré dans ce montage. Seuls les tracés vectoriels pris en charge sont extraits.</p>'+
      '<label>Fichier SVG<input type="file" id="opticalFile" accept=".svg,image/svg+xml"></label>'+
      '<label>Code SVG<textarea id="opticalSource" name="source" rows="6" required></textarea></label>'+
      '<label>Titre<input name="title" maxlength="120" required></label><label>Auteur<input name="author" maxlength="120" required></label>'+
      '<label>Licence<select name="license"><option value="">Choisir une licence</option><option>Travail personnel</option>'+
      '<option>CC0-1.0</option><option>CC-BY-4.0</option><option>CC-BY-SA-4.0</option><option>Apache-2.0</option></select></label>'+
      '<label>Adresse HTTPS de la provenance<input name="page" type="url"></label>',
      fields=>{
        const provenance=cleanOpticProvenance(Object.fromEntries(['title','author','license','page'].map(name=>[name,fields.get(name)])));
        const vector=localOpticSvg(String(fields.get('source')??''));
        const d=current(),node={...makeNode('opticImported',{x:camera.x+camera.w/2,y:camera.y+camera.h/2},d),label:provenance.title.slice(0,100),vector,provenance};
        selection=node.id;commit({...d,nodes:[...d.nodes,node]});
      },'Importer et placer');
    const file=byId('opticalFile');
    if(file) file.onchange=async()=>{
      try {
        const selected=file.files[0];if(!selected) return;
        if(selected.size>150000) throw Error('Choisis un SVG de 150 ko maximum.');
        byId('opticalSource').value=await selected.text();
      } catch(error) {status(error.message);}
    };
  }
  function editOptics() {
    const node=current().nodes.find(n=>n.id===selection);
    if(!node) return;
    const fields=opticalProperties[node.key]??[],source=(node.vector?null:catalogProvenance(node.key))??opticSources[node.key]??node.provenance;
    const raw=(entry,name)=>{
      const text=String(entry??'').trim();
      if(!text) return null;
      if(/^[\p{L}][\p{L}\p{N}_′' +−\-/^()]{0,30}$/u.test(text)) return text;
      if(!/^[+−-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(text)) throw Error('Saisis un nombre ou un symbole pour '+name+'.');
      return Number(text.replace('−','-').replace(',','.'));
    };
    const input=(key,title)=>'<label>'+title+'<input type="text" inputmode="decimal" name="'+key+'"></label>';
    const focal=fields.includes('focal');
    const paint=node.paint??{color:'#26384d',opacity:1,scale:1,weight:1};
    const credit=source?[source.title,source.author,source.license,source.version,source.retrieved,source.changes].filter(Boolean).join(' · '):'';
    const vectorForm=source?'<details><summary>Tracés vectoriels et provenance</summary><p>'+safeText(credit)+'</p>'+
      (source.page?'<p><a href="'+safeText(source.page)+'" target="_blank" rel="noopener noreferrer">Page de provenance</a></p>':'')+
      (source.licenseUrl?'<p><a href="'+safeText(source.licenseUrl)+'" target="_blank" rel="noopener noreferrer">Licence</a></p>':'')+
      '<label>Polylignes dans le repère local<textarea name="vector" rows="5">'+safeText(JSON.stringify(node.vector??opticVectors[node.key]??[]))+
      '</textarea></label></details>':'';
    modal(mountSymbols.get(node.key).name,fields.map(field=>input(field,opticalFields[field][0])).join('')+
      (focal?input('vergence','Vergence C (dioptries)'):'')+
      '<details><summary>Style graphique</summary><label>Couleur <input type="color" name="color" value="'+paint.color+'"></label>'+
      '<label>Échelle du symbole <input name="scale" type="number" step=".05" min=".25" max="4" value="'+paint.scale+'"></label>'+
      '<label>Opacité <input name="opacity" type="number" step=".05" min=".05" max="1" value="'+paint.opacity+'"></label>'+
      '<label>Épaisseur relative <input name="weight" type="number" step=".1" min=".4" max="5" value="'+paint.weight+'"></label></details>'+vectorForm,
      data=>{
        let next=node;
        for(const field of fields) {
          let value=raw(data.get(field),opticalFields[field][0]);
          if(field==='focal'&&value==null) {
            const c=readNumber(data.get('vergence'),'la vergence');
            if(c!=null) value=1000/c;
          }
          next={...next,...updateOpticalProperty(next,field,value)};
        }
        if(data.get('color')) next.paint={color:String(data.get('color')),
          opacity:readNumber(data.get('opacity'),'l’opacité'),scale:readNumber(data.get('scale'),'l’échelle'),
          weight:readNumber(data.get('weight'),'l’épaisseur')};
        if((opticVectors[node.key]||node.vector)&&data.get('vector')&&data.get('vector')!=='[]') next.vector=cleanOpticVector(JSON.parse(data.get('vector')));
        commit({...current(),nodes:current().nodes.map(n=>n.id===node.id?next:n)});
      },'Appliquer');
    const inputs=byId('dialogForm').elements;
    if(!inputs) return;
    for(const field of fields) inputs[field].value=node.optics?.[field]??'';
    if(focal) {
      inputs.vergence.value=typeof node.optics?.focal==='number'?Number((1000/node.optics.focal).toPrecision(8)):'';
      function sync(first,second) {
        try {
          const value=readNumber(first.value,'la propriété optique');
          second.value=value?Number((1000/value).toPrecision(10)):'';
        } catch {second.value='';}
      }
      inputs.focal.oninput=()=>sync(inputs.focal,inputs.vergence);
      inputs.vergence.oninput=()=>sync(inputs.vergence,inputs.focal);
    }
  }
  function editContents() {
    const node=current().nodes.find(n=>n.id===selection);
    if(!glassware.get(node?.key)?.interior) return;
    const c=node.contents??{level:0,upper:0,deposit:0,gravity:true,colors:['#78523c','#459dd8','#efbe49']};
    const percent=(name,title)=>'<label>'+title+' (%)<input type="number" min="0" max="100" step="any" required name="'+name+'" value="'+c[name]+'"></label>';
    const color=(i,title)=>'<label>'+title+'<input type="color" name="phase'+i+'" value="'+c.colors[i]+'"></label>';
    modal('Contenu · '+glassware.get(node.key).name,
      '<p>Hauteur qualitative par défaut. Volume enregistré · '+(calibratedVolume(node)?.toFixed(2)??'indéterminé')+' mL. Interpolation à la verticale uniquement.</p>'+
      '<label>Étalonnage facultatif · hauteur %,mL<input name="calibration" placeholder="0,0;50,20;100,100" value="'+(c.calibration??[]).join(';')+'"></label>'+
      percent('level','Hauteur totale')+
      '<label><input type="checkbox" name="gravity" '+(c.gravity?'checked':'')+'> Gravité graphique · surface horizontale</label>'+
      '<p>Parts de la hauteur remplie, du bas vers le haut. La phase inférieure occupe le reste.</p>'+
      percent('deposit','Précipité')+color(0,'Dépôt')+color(1,'Phase inférieure')+
      percent('upper','Phase supérieure')+color(2,'Phase supérieure')+
      '<p>Pour annoter une quantité, utiliser Légende fléchée sur la phase voulue. Le profil schématique remplace l’illustration lors du remplissage.</p>',
      fields=>{
        const level=Number(fields.get('level')),upper=Number(fields.get('upper')),deposit=Number(fields.get('deposit'));
        if(upper+deposit>100) throw Error('Le précipité et la phase supérieure dépassent 100 %.');
        const raw=String(fields.get('calibration')??'').trim();
        const calibration=raw?raw.split(';').map(s=>s.split(',').map(v=>v.trim()?Number(v):NaN)):undefined;
        alterNode(()=>({contents:{calibration,level,upper,deposit,gravity:fields.has('gravity'),
          colors:[0,1,2].map(i=>fields.get('phase'+i))}}));
      },'Appliquer');
  }
  byId('mountContents').onclick=()=>safely(editContents);
  byId('mountScientificStyle').onclick=()=>safely(()=>{
    const d=current(),node=d.nodes.find(n=>n.id===selection),art=scientificArt.get(node?.key);
    const piece=glassware.get(node?.key);
    if(!piece&&art?.usage!=='object') return;
    const local=piece&&!piece.object;
    const highlights=local&&piece.layers.some(g=>['highlight','shadow'].includes(g.fill??g.color));
    const style=node.paint??{color:node.key.startsWith('chem')?'#224a58':'#26384d',opacity:1,scale:1,weight:1};
    const attached=d.links.some(link=>link.rigid&&(link.a.id===node.id||link.b.id===node.id));
    const checkbox=(key,label)=>'<label><input type="checkbox" name="'+key+'" '+
      (node[key]?'checked ':'')+(attached?'disabled':'')+'> '+label+'</label>';
    modal('Style du symbole',
      '<label>Couleur du trait <input type="color" name="color" value="'+style.color+'"></label>'+
      (isCircuitSymbol(node.key)?'<p>Régler l’épaisseur dans Style électrique.</p>':'<label>Épaisseur relative <input type="number" name="weight" min=".4" max="5" step=".1" value="'+style.weight+'"></label>')+
      '<label>Opacité <input type="number" name="opacity" min=".05" max="1" step=".05" value="'+style.opacity+'"></label>'+
      checkbox('flipX','Miroir gauche / droite')+checkbox('flipY','Miroir haut / bas')+
      (attached&&piece?'<p>Utiliser Organiser… pour retourner tout l’assemblage.</p>':'')+
      (highlights?'<label><input type="checkbox" name="hideHighlights" '+(node.hideHighlights?'checked':'')+'> Masquer les reflets</label>':'')+
      (piece?.ports.some(p=>p.kind==='joint')?'<label>Rodage commun de la pièce<input name="jointSize" placeholder="14/23" value="'+(node.jointSize??'')+'"></label><p>'+d.links.filter(l=>[l.a,l.b].some(r=>r.id===node.id&&mountPort(node,r.port).kind==='joint')).map(l=>jointStatus(...[l.a,l.b].map(r=>current().nodes.find(n=>n.id===r.id)))).join(' · ')+'</p>':'')+
      (piece?'<p>'+safeText([piece.name,piece.graduation,...piece.ports.map(p=>'P'+(p.port+1)+' · '+({joint:'rodage',coolant:'eau',liquid:'liquide',thermal:'chauffage',probe:'sonde',vapor:'vapeur',gas:'gaz',vacuum:'vide',sample:'échantillon',optical:'optique'}[p.kind]??p.kind))].filter(Boolean).join(' — '))+'</p>':'')+
      (local?'<p class="muted">'+safeText(piece.source)+'</p>':
      '<p class="muted">'+safeText([art.provider,art.author,art.license].join(' · '))+'</p>'+
      '<p><a href="'+safeText(art.page)+'" rel="noopener noreferrer" target="_blank">Illustration source</a></p>'),
      fields=>alterNode(()=>({jointSize:fields.get('jointSize')||undefined,paint:{color:String(fields.get('color')),weight:Number(fields.get('weight')??style.weight),
        opacity:Number(fields.get('opacity')),scale:style.scale},
        ...(highlights?{hideHighlights:fields.has('hideHighlights')}:{}),
        ...(attached?{}:{flipX:fields.has('flipX'),flipY:fields.has('flipY')})})));
  });
  byId('mountOpticalProperties').onclick=()=>safely(editOptics);
  byId('mountAxis').onclick=()=>pick(mode==='axis'?'select':'axis');
  byId('mountBeam').onclick=()=>pick(mode==='beam'?'select':'beam');
  byId('mountRay').onclick=()=>pick(mode==='ray'?'select':'ray');
  function measuredDialog(){
    const d=current(),{networks}=numberCircuit(d),layers=mountLayerState(d);
    const editable=d.nodes.filter(n=>modelFor(n.key)?.fields.length);
    if(!editable.length) throw Error('Insère un circuit, par exemple « Charge du voltmètre ».');
    const reference=networks.some(n=>n.number==='0')?'<p>Masse du dessin · 0 V</p>':
      '<label>Référence<select name="reference"><option value="">Automatique</option>'+
      networks.map(n=>'<option>'+safeText(n.number)+'</option>').join('')+'</select></label>';
    const controls=editable.map((n,i)=>{
      const spec=modelFor(n.key),s=mountSymbols.get(n.key),locked=layers(n).locked||layers(n).hidden;
      const title=safeText(n.label||s.name)+(n.label?' · '+safeText(s.name):'');
      const nominal=spec.unit?'<label>Valeur ('+spec.unit+')<input name="v'+i+'" maxlength="100" placeholder="Unité SI ou préfixe" value="'+safeText(n.value??'')+'"></label>':'';
      const fields=spec.fields.map(field=>{
        const [label,min,max]=realFields[field];
        return '<label>'+label+'<input type="number" step="any" name="p'+i+'_'+field+'" min="'+min+'" max="'+max+'" value="'+(n.realModel?.[field]??'')+'" placeholder="Idéal"></label>';
      }).join('');
      return '<details '+(n.id===selection||!n.value&&spec.unit?'open':'')+'><summary>'+title+(locked?' · verrouillé':'')+'</summary>'+
        '<fieldset class="organic-filters" '+(locked?'disabled':'')+'>'+nominal+fields+'</fieldset></details>';
    }).join('');
    const number=(form,key,fallback)=>{
      const value=String(form.get(key)??'').trim();
      return value?Number(value.replace(',','.')):fallback;
    };
    function candidate(form){
      const next=structuredClone(d),nodes=new Map(next.nodes.map(n=>[n.id,n]));
      editable.forEach((n,i)=>{
        if(layers(n).locked||layers(n).hidden) return;
        const spec=modelFor(n.key),target=nodes.get(n.id),fields={};
        if(spec.unit&&form.has('v'+i)){
          target.value=String(form.get('v'+i)).trim();
          if(target.value) nominalValue(target);
        }
        for(const key of spec.fields){
          const value=number(form,'p'+i+'_'+key,undefined);
          if(value!==undefined) fields[key]=value;
        }
        if(Object.keys(fields).length) target.realModel=cleanRealModel(n.key,fields);
        else delete target.realModel;
      });
      return next;
    }
    modal('Modèles idéaux et réels',
      '<p>Les champs vides gardent le modèle idéal. Les valeurs nominales acceptent les préfixes SI, par exemple 10 kΩ. Pour les corrections, saisir les nombres dans les unités indiquées.</p>'+
      '<div class="organic-filters"><label>Température (°C)<input type="number" step="any" name="temperature" value="20"></label>'+
      '<label>Fréquence (Hz, 0 en continu)<input type="number" min="0" step="any" name="hz" value="0"></label>'+reference+'</div>'+
      '<p>Les sources indiquent la valeur imposée dans le régime choisi. En alternatif, elles partagent une phase de 0°. Diodes en continu uniquement. Le gain fini active la résistance de sortie de l’ALI.</p>'+
      '<div class="real-models">'+controls+'</div><p>Comparer sans modifier le dessin. Enregistrer conserve les valeurs et corrections des composants en une opération. Température et fréquence restent propres à cet essai.</p>',
      form=>commit(candidate(form)),'Enregistrer les paramètres');
    const result=el('pre',''),compare=el('button','Comparer maintenant');
    result.className='symbolic-result';result.setAttribute('aria-live','polite');
    compare.type='button';compare.id='compareMeasured';
    function preview(){
      try{
        const form=new FormData(byId('dialogForm'));
        const settings={reference:form.get('reference'),hz:number(form,'hz',0),temperature:number(form,'temperature',20)};
        result.textContent=measurementText(compareModels(candidate(form),settings));
      }catch(error){result.textContent=error.message;}
    }
    compare.onclick=preview;
    const body=byId('dialogBody');
    body.append(compare,result);
    for(const input of body.querySelectorAll('input,select')) input.oninput=()=>{result.textContent='Valeurs modifiées. Relancer la comparaison.';};
    preview();
  }
  byId('mountFourier').onclick=()=>safely(()=>fourierDialog(modal,byId));
  byId('mountGenerator').onclick=()=>safely(()=>generatorDialog(current(),modal,byId,safeText));
  byId('mountOscilloscope').onclick=()=>safely(()=>scopeDialog(current(),modal,byId,el,safeText));
  byId('mountSimulation').onclick=()=>safely(()=>{
    const d=current();
    if(d.nodes.some(n=>['C','L'].includes(modelFor(n.key)?.type))) {
      simulationDialog(d,modal,byId,el,safeText);
      return;
    }
    modal('Simulation temporelle','<p>Il manque un condensateur ou une bobine. Relie ce composant au circuit pour observer son évolution.</p>'+
      '<p>L’exemple simule trois cellules RC sans modifier ton dessin.</p>',null);
    const add=el('button','Ajouter un condensateur'),example=el('button','Voir un exemple');
    add.type=example.type='button';
    add.disabled=cleanView();
    add.onclick=()=>safely(()=>{
      byId('dialog').close();
      insertSymbol('capacitor',{x:camera.x+camera.w/2,y:camera.y+camera.h/2},false);
      status('Condensateur ajouté. Relie ses deux bornes, puis relance la simulation.');
    });
    example.onclick=()=>safely(()=>{
      const sample=templateLists.physics.find(t=>t.name==='Trois cellules RC en cascade');
      simulationDialog(instantiateMount(sample,newId,'physics'),modal,byId,el,safeText);
      byId('dialogTitle').textContent='Exemple · Trois cellules RC en cascade';
    });
    byId('dialogBody').append(add,example);
  });
  byId('mountEnergy').onclick=()=>safely(()=>energyDialog(current(),modal,byId,el,safeText));
  byId('mountTransient').onclick=()=>safely(()=>transientDialog(current(),modal,byId,el));
  byId('mountLesson').onclick=()=>safely(()=>lessonDialog(current(),selection,modal,byId,el,safeText,saveTikz));
  byId('mountTheorems').onclick=()=>safely(()=>theoremDialog(current(),selection,modal,byId,el,safeText));
  byId('mountMeasured').onclick=()=>safely(measuredDialog);
  function solveDialog() {
    const d=current(),{networks}=numberCircuit(d);
    if(!networks.length) {status('Ajoute un circuit électrique avant de lancer le calcul.');return;}
    if(!d.numbered) commit({...d,numbered:true});
    const result=el('pre','');
    result.className='symbolic-result';
    const reference=networks.some(net=>net.number==='0')?'<p>Masse du schéma · 0 V</p>':
      '<label>Référence (0 V)<select name="reference"><option value="">Automatique</option>'+
      networks.map(net=>'<option>'+net.number+'</option>').join('')+'</select></label>';
    const readings=el('section','');
    readings.className='electric-readings';
    readings.setAttribute('aria-live','polite');
    function writeReading(row){
      const drawing=current(),node=drawing.nodes.find(n=>n.id===row.id);
      if(!node) throw Error('Ce composant ne figure plus sur le schéma.');
      const notes=node.callouts??[];
      if(notes.length>=16) throw Error('Cet objet a déjà 16 légendes.');
      const note={x:0,y:0,text:row.answer,side:'right',offset:-28-22*notes.length};
      commit({...drawing,nodes:drawing.nodes.map(n=>n===node?{...n,callouts:[...notes,note]}:n)});
      byId('dialog').close();
      status('Résultat ajouté comme légende modifiable.');
    }
    const technical=el('section','');
    function locate(fault) {
      const node=current().nodes.find(n=>n.id===fault.id);
      if(!node) return;
      byId('dialog').close();
      pick('select');
      selectMany([node.id]);
      focusSelection();
      for(const port of fault.ports) {
        const {x,y}=mountPort(node,port),scale=handleScale();
        scene.append(svg('circle',{cx:x,cy:y,r:12*scale,fill:'none',stroke:'#e04419',
          'stroke-width':4*scale,'pointer-events':'none','data-fault-port':port}));
      }
      status(fault.message);
    }
    function show(regime,reference) {
      readings.replaceChildren();
      const faults=diagnoseCircuit(d,regime);
      for(const fault of faults) {
        const block=el('article',''),button=el('button','Me montrer');
        button.type='button';
        button.onclick=()=>safely(()=>locate(fault));
        block.append(el('strong',fault.message),button);
        readings.append(block);
      }
      if(faults.length) {
        const details=el('details','');
        details.append(el('summary','Détails'),result);
        technical.replaceChildren(details);
      } else technical.replaceChildren(result);
      let solution;
      try {
        solution=solveCircuit(d,{regime,reference});
        result.textContent=circuitSolutionText(solution);
      }catch(error){result.textContent=error.message;return;}
      if(solution.singular||solution.formal) return;
      try {
        const rows=circuitNumbers(d,solution);
        readings.append(el('h3','Application numérique · valeurs en unités SI'));
        for(const row of rows){
          const block=el('article',''),button=el('button','Écrire sur le schéma');
          button.type='button';
          button.setAttribute('data-result-node',row.id);
          button.setAttribute('aria-label','Écrire sur le schéma · '+row.name);
          button.onclick=()=>safely(()=>writeReading(row));
          block.append(el('h4',row.name),el('div','U = '+row.u),el('div','U = '+row.subU),
            el('div','I = '+row.i),el('div','I = '+row.subI),el('strong',row.answer),button);
          readings.append(block);
        }
      }catch(error){readings.append(el('p',error.message));}
    }
    modal('Calcul symbolique du circuit','<label>Régime<select name="regime"><option value="laplace">Laplace / sinusoïdal</option>'+
      '<option value="dc">Continu établi</option></select></label>'+reference,data=>{
      show(data.get('regime'),data.get('reference'));return false;
    },'Calculer');
    byId('dialogBody').append(readings,technical);
    for(const input of byId('dialogBody').querySelectorAll('select')) input.onchange=()=>{
      const values=new FormData(byId('dialogForm'));
      show(values.get('regime'),values.get('reference'));
    };
    show('laplace');
  }
  function calloutDialog(node,point,index) {
    const old=node.callouts?.[index];
    if(!old&&(node.callouts?.length??0)>=16) throw Error('Cet objet a déjà 16 légendes.');
    const [localX,localY]=rotateCoordinates(point.x-node.x,point.y-node.y,-mountAngle(node));
    const [x,y]=old?[old.x,old.y]:[node.flipX?-localX:localX,node.flipY?-localY:localY];
    modal(old?'Modifier la légende fléchée':'Légende fléchée',
      '<label>Ancrage<select name="target"><option value="">Point fixe</option>'+
      (glassware.get(node.key)?.interior?'<option value="upper">Phase supérieure</option><option value="interface">Interface</option><option value="deposit">Précipité</option>':'')+
      (node.key==='chemDean'?'<option value="return">Retour Dean–Stark</option>':'')+'</select></label>'+
      '<label>Texte<textarea name="text" rows="3" maxlength="480" placeholder="H_{2}O ou cm^{3}"></textarea></label>'+
      '<label>Côté<select name="side"><option value="right">À droite</option><option value="left">À gauche</option></select></label>'+
      '<label>Décalage vertical<input name="offset" type="number" min="-500" max="500" value="'+(old?.offset??0)+'"></label>'+
      (old?'<p class="muted">Laisse le champ vide pour supprimer cette légende.</p>':''),data=>{
        const text=String(data.get('text')??'').trim(),side=data.get('side');
        if(!text&&!old) throw Error('Saisis le texte de la légende.');
        const drawing=current(),target=drawing.nodes.find(n=>n.id===node.id),callouts=[...(target.callouts??[])];
        const offset=Number(data.get('offset')??0),note={x,y,text,side,...(offset?{offset}:{})};
        if(data.get('target')) note.target=data.get('target');
        if(old) callouts.splice(index,1,...(text?[note]:[]));
        else callouts.push(note);
        selection=node.id;
        commit({...drawing,nodes:drawing.nodes.map(n=>n.id===node.id?{...n,callouts}:n)});
      },'Appliquer');
    const controls=byId('dialogForm').elements;
    if(controls) {
      if(controls.target) controls.target.value=old?.target??'';
      controls.text.value=old?.text??'';
      controls.side.value=old?.side??(point.x<node.x-4?'left':'right');
      controls.text.focus();
    }
  }
  byId('mountCallout').onclick=()=>pick(mode==='callout'?'select':'callout');
  byId('mountElectricStyle').onclick=()=>safely(()=>{
    const d=current(),node=d.nodes.find(n=>n.id===selection);
    if(!node||!isCircuitSymbol(node.key)) return;
    const style=node.electricStyle??{},axial=hasAxialLeads(node.key),resistor=resistorShapes.includes(node.key);
    const number=(name,title,min,max,step,v)=>'<label>'+title+'<input type="number" required name="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>';
    function changes(form) {
      return {...(node.paint?{paint:{...node.paint,weight:1}}:{}),electricStyle:{weight:Number(form.get('weight')),
        ...(axial?{length:Number(form.get('length'))}:{}),
        ...(resistor?{shape:form.get('shape')}:{})},
        scale:Number(form.get('scale')),labelSide:form.get('side')};
    }
    modal('Style électrique · '+mountSymbols.get(node.key).name,
      '<svg id="circuitSample" role="img" aria-label="Aperçu du symbole" width="100%" height="108" style="background:white;border-radius:8px"></svg>'+
      (resistor?'<label>Résistance<select name="shape"><option value="eu">Européenne · rectangle</option><option value="us">Américaine · zigzag</option></select></label>':'')+
      '<div class="organic-filters electric-dimensions">'+number('weight','Épaisseur',.4,5,'any',style.weight??node.paint?.weight??1)+
      number('scale','Échelle',.25,4,'any',node.scale??1)+
      (axial?number('length','Longueur',48,192,'any',style.length??72):'')+'</div>'+
      '<label>Position de la légende<select name="side">'+side.innerHTML+'</select></label>'+
      '<p class="muted">Longueur avant mise à l’échelle. Exemples de légendes · R_{eq}, U^2.</p>'+
      '<button type="button" id="circuitReset">Réglages d’origine</button>',
      form=>alterNode(()=>changes(form)),'Appliquer');
    const form=byId('dialogForm'),fields=form.elements,preview=byId('circuitSample');
    if(resistor) fields.shape.value=style.shape??'eu';
    fields.side.value=node.labelSide??'auto';
    function draw(){
      if(!form.checkValidity()) return;
      const sample={...node,...changes(new FormData(form)),x:0,y:0};
      preview.replaceChildren(mountSymbolSvg(sample,{mono:appearance.value==='print'}));
      const b=preview.firstChild.getBBox(),w=Math.max(200,b.width+32),h=Math.max(92,b.height+28);
      preview.setAttribute('viewBox',[b.x+b.width/2-w/2,b.y+b.height/2-h/2,w,h].join(' '));
    }
    for(const field of byId('dialogBody').querySelectorAll('input,select')) field.oninput=draw;
    byId('circuitReset').onclick=()=>{
      fields.scale.value=fields.weight.value=1;fields.side.value='auto';
      if(axial) fields.namedItem('length').value=72;
      if(resistor) fields.shape.value='eu';
      draw();
    };
    draw();
  });
  byId('mountStability').onclick=()=>safely(()=>stabilityDialog(modal,byId));
  byId('mountBode').onclick=()=>safely(()=>bodeDialog(current(),modal,byId));
  byId('mountDigital').onclick=()=>safely(()=>digitalDialog(current(),modal,byId));
  byId('mountNonlinear').onclick=()=>safely(()=>nonlinearDialog(current(),modal,byId,safeText));
  byId('mountAmpNetwork').onclick=()=>safely(()=>ampNetworkDialog(current(),modal,byId,safeText));
  byId('mountAmp').onclick=()=>safely(()=>amplifierDialog(modal,byId,templateLists.physics[Number(template.value)]?.name.toLowerCase()??''));
  function annotationDialog() {
    const d=current(),layer=mountLayerState(d),nodes=new Map(d.nodes.map(n=>[n.id,n]));
    const wires=d.links.filter(l=>!layer(l).hidden&&!layer(l).locked&&mountPort(nodes.get(l.a.id),l.a.port).kind==='electric');
    const name=ref=>{
      const n=nodes.get(ref.id);
      return safeText(n.label||mountSymbols.get(n.key).name)+' ('+(ref.port+1)+')';
    };
    const flag=(key,text)=>'<label><input type="checkbox" name="'+key+'" '+(d[key]?'checked':'')+'> '+text+'</label>';
    modal('Annotations électriques',flag('netColors','Colorer les équipotentielles')+flag('potentials','Afficher les potentiels des fils')+
      flag('loops','Numéroter les mailles indépendantes')+
      '<label>Fil à annoter<select name="wire"><option value="">Aucun</option>'+
      wires.map((l,i)=>'<option value="'+safeText(l.id)+'">'+(i+1)+' · '+name(l.a)+' → '+name(l.b)+'</option>').join('')+'</select></label>'+
      '<div id="wireFields"><label>Courant de référence<select name="dir"><option value="0">Sans flèche</option>'+
      '<option value="1">Départ → arrivée</option><option value="-1">Arrivée → départ</option></select></label>'+
      '<label>Position sur le fil (%)<input type="range" name="position" min="5" max="95"></label>'+
      '<label>Texte libre<input name="caption" maxlength="32" placeholder="Numéro automatique si flèche"></label>'+
      '<p class="muted">Pour effacer le repère, retirer la flèche et vider le texte.</p></div>'+
      '<div id="markPreview"></div><p class="muted">Les flèches sur les fils indiquent un sens choisi. Le solveur calcule les potentiels et les courants de dipôle.</p>',
      ()=>commit(candidate()),'Appliquer');
    const fields=byId('dialogForm').elements;
    const field=k=>fields.namedItem(k);
    const drafts=new Map();
    function candidate() {
      const dir=Number(field('dir').value),text=field('caption').value.trim(),position=Number(field('position').value);
      const mark=dir||text?{dir,text,position}:undefined;
      if(field('wire').value) drafts.set(field('wire').value,mark);
      return {...d,netColors:field('netColors').checked,potentials:field('potentials').checked,loops:field('loops').checked,
        links:d.links.map(l=>drafts.has(l.id)?{...l,mark:drafts.get(l.id)}:l)};
    }
    function preview() {
      const data=candidate();
      const loops=data.loops?circuitLoops(data).map((loop,i)=>'M'+(i+1)+' · '+loop.map(n=>n.label||mountSymbols.get(n.key).name).join(' → ')):[];
      wiringPreview(byId('markPreview'),data,loops.join(' / ')||(data.loops?'Aucune maille de dipôles.':''));
    }
    function loadWire() {
      const wire=wires.find(l=>l.id===field('wire').value);
      byId('wireFields').hidden=!wire;
      const mark=drafts.has(wire?.id)?drafts.get(wire.id):wire?.mark;
      field('dir').value=String(mark?.dir??0);
      field('caption').value=mark?.text??'';
      field('position').value=mark?.position??50;
      preview();
    }
    for(const input of byId('dialogBody').querySelectorAll('input,select')) input.oninput=preview;
    field('wire').oninput=loadWire;
    if(wires.some(l=>l.id===selection)) field('wire').value=selection;
    loadWire();
  }
  byId('mountAnnotations').onclick=()=>safely(annotationDialog);
  byId('mountSense').onclick=()=>safely(()=>{
    const d=current(),node=d.nodes.find(n=>n.id===selection);
    if(d.links.some(l=>l.id===selection)) return annotationDialog();
    const ports=node&&mountSymbols.get(node.key).ports;
    if(!ports||ports.length!==2||!ports.every(p=>p[2]==='electric')) throw Error('Sélectionne un dipôle électrique.');
    const sense=node.sense??[1,1];
    modal('Conventions du dipôle',
      '<label>Tension<select name="u"><option value="1">U₁₂ = V₁ − V₂</option><option value="-1">U₂₁ = V₂ − V₁</option></select></label>'+
      '<label>Courant<select name="i"><option value="1">1 → 2</option><option value="-1">2 → 1</option></select></label>'+
      '<p id="senseRule" aria-live="polite"></p><label><input type="checkbox" name="clear"> Retirer les flèches</label>',form=>{
        commit({...d,nodes:d.nodes.map(n=>n===node?{...n,sense:form.has('clear')?undefined:[Number(form.get('u')),Number(form.get('i'))]}:n)});
      },'Appliquer');
    const [u,i]=['u','i'].map(key=>byId('dialogBody').querySelector('[name='+key+']'));
    u.value=String(sense[0]);i.value=String(sense[1]);
    u.oninput=i.oninput=()=>{byId('senseRule').textContent=u.value===i.value?
      'Convention récepteur · P reçue = U·I':'Convention générateur · P reçue = −U·I';};
    u.oninput();
  });
  // U et I de chaque dipôle, près de ses flèches. Les valeurs suivent ensuite le circuit.
  byId('mountReadings').onclick=()=>safely(()=>{
    const d=current();
    if(d.readings) {
      const {readings,...rest}=d;commit(rest);status('Valeurs retirées. Les flèches restent.');return;
    }
    modal('Écrire U et I sur le schéma','<label>Régime<select name="regime"><option value="dc">Continu établi</option><option value="ac">Sinusoïdal, valeurs efficaces des sources</option></select></label>'+
      '<label>Fréquence (Hz)<input name="hz" type="number" min="0.001" step="any" value="50"></label>'+
      '<label>Convention<select name="rule"><option value="usual">Générateur pour les sources, récepteur ailleurs</option><option value="receiver">Récepteur partout</option><option value="keep">Garder les flèches déjà posées</option></select></label>'+
      '<p>Récepteur : U et I de sens opposés, P reçue = U·I. Générateur : U et I de même sens, P fournie = U·I.</p>',form=>{
        const hz=form.get('regime')==='ac'?readNumber(form.get('hz'),'la fréquence'):0;
        if(form.get('regime')==='ac'&&!(hz>0)) throw Error('Saisis une fréquence positive.');
        commit({...d,readings:{hz},nodes:readingSenses(d,{hz,rule:form.get('rule')})});
        status('U et I suivent le circuit. Relance la commande pour les retirer.');
      },'Afficher');
    const fields=byId('dialogForm').elements;
    if(!fields?.regime) return;
    const show=()=>{fields.hz.closest('label').hidden=fields.regime.value!=='ac';};fields.regime.onchange=show;show();
  });
  byId('mountNumberNodes').onclick=()=>safely(()=>{const d=current();commit({...d,numbered:!d.numbered});});
  byId('mountSolveCircuit').onclick=()=>safely(solveDialog);
  function chooseJunction() {chosen='junction';pick('place');canvas.focus();}
  function wiringPreview(root,data,message) {
    const svg=mountSvgExport(data,{mono:appearance.value==='print'});
    svg.setAttribute('width','100%');svg.setAttribute('height','170');
    svg.setAttribute('aria-label','Aperçu du câblage');
    const warnings=shortedParts(data).map(n=>'Court-circuit aux bornes de '+(n.label||mountSymbols.get(n.key).name));
    root.replaceChildren(svg,el('p',[message,...warnings].join(' · ')));
  }
  function wiringDialog() {
    const d=current(),layer=mountLayerState(d),selected=selectedIds();
    const editable=o=>!layer(o).locked&&!layer(o).hidden;
    const parts=d.nodes.filter(n=>editable(n)&&hasAxialLeads(n.key)).sort((a,b)=>Number(selected.has(b.id))-Number(selected.has(a.id)));
    const choices=parts.map((n,i)=>'<option value="'+safeText(n.id)+'">'+(i+1)+' · '+safeText(n.label||mountSymbols.get(n.key).name)+'</option>').join('');
    const types=[...mountSymbols].filter(([key])=>hasAxialLeads(key)).map(([key,s])=>'<option value="'+key+'">'+safeText(s.name)+'</option>').join('');
    let candidate;
    modal('Câblage électrique','<label>Opération<select name="wiring">'+
      '<option value="branch">Sélectionner la branche</option><option value="move">Déplacer ou aligner la branche</option>'+
      '<option value="replace">Remplacer un dipôle</option><option value="parallel">Passer en parallèle</option>'+
      '<option value="series">Passer en série</option><option value="route">Recalculer les trajets</option>'+
      '<option value="clean">Retirer les fils redondants</option></select></label>'+
      '<div id="wireFirst"><label>Dipôle de départ<select name="first">'+choices+'</select></label></div>'+
      '<div id="wireSecond"><label>Second dipôle<select name="second">'+choices+'</select></label></div>'+
      '<div id="wireReplace"><label>Nouveau type<select name="replacement">'+types+'</select></label></div>'+
      '<div id="wireMove"><label>Alignement sur le départ<select name="align"><option value="">Conserver</option>'+
      '<option value="y">Horizontal</option><option value="x">Vertical</option></select></label>'+
      '<label>Décalage X<input name="dx" type="number" value="0"></label><label>Décalage Y<input name="dy" type="number" value="0"></label></div>'+
      '<div id="wirePreview" aria-live="polite"></div>',()=>{
        if(!candidate) return false;
        if(candidate.data!==d) commit(candidate.data);
        selectMany(candidate.ids);pick('select');
      },'Confirmer');
    const body=byId('dialogBody'),field=name=>body.querySelector('[name="'+name+'"]');
    const preview=byId('wirePreview');
    field('second').selectedIndex=1;
    function update() {
      candidate=null;
      const op=field('wiring').value,a=field('first').value,b=field('second').value;
      const global=['clean','route'].includes(op);
      byId('wireFirst').hidden=global;
      byId('wireSecond').hidden=!['series','parallel'].includes(op);
      byId('wireReplace').hidden=op!=='replace';byId('wireMove').hidden=op!=='move';
      let data=d,ids=[a],message;
      try {
        if(!global&&!a) throw Error('Ajoute un dipôle axial sur un calque modifiable.');
        if(op==='branch'||op==='move') {
          ids=[...wireBranch(d,a)];
          const nodes=d.nodes.filter(n=>ids.includes(n.id)),start=parts.find(n=>n.id===a);
          message='Branche jusqu’aux dérivations · '+nodes.map(n=>n.label||mountSymbols.get(n.key).name).join(', ');
          if(op==='move') {
            const axis=field('align').value;
            const targets=new Map(nodes.map(n=>[n.id,{x:(axis==='x'?start:n).x+Number(field('dx').value),
              y:(axis==='y'?start:n).y+Number(field('dy').value)}]));
            if(new Set([...targets.values()].map(p=>p.x+','+p.y)).size<targets.size) throw Error('Cet alignement superpose des éléments.');
            data=transformMountSelection(d,targets);
          }
        } else if(op==='replace') {
          data=replaceDipole(d,a,field('replacement').value);
          if(data===d) throw Error('Choisis un autre type de dipôle.');
          message='Les bornes restent raccordées. La référence est réattribuée et la valeur effacée.';
        } else if(op==='route') {
          const nodes=new Map(d.nodes.map(n=>[n.id,n]));
          data={...d,links:d.links.map(l=>editable(l)&&mountPort(nodes.get(l.a.id),l.a.port).kind==='electric'?{...l,bends:undefined}:l)};
          ids=[];message='Tous les fils électriques modifiables repassent en automatique. Les coudes manuels seront effacés.';
        } else if(op==='clean') {
          data=cleanWires(d);ids=[];message=(d.links.length-data.links.length)+' fil(s) recouvert(s) et redondant(s) à retirer.';
        } else {
          data=convertPair(d,a,b,op,newId);ids=[a,b];
          message='Les raccordements des deux dipôles seront modifiés. Vérifie le schéma avant de confirmer.';
        }
        wiringPreview(preview,data,message);
        candidate={data,ids};
      } catch(error) {preview.textContent=error.message;}
    }
    for(const input of body.querySelectorAll('select,input')) input.oninput=update;
    update();
  }
  byId('mountWiring').onclick=()=>safely(wiringDialog);
  byId('mountJunction').onclick=chooseJunction;
  check.onclick=()=>{
    report.hidden=!report.hidden;check.setAttribute('aria-expanded',String(!report.hidden));refresh();
  };
  byId('mountSelect').onclick=()=>pick('select');
  byId('mountConnect').onclick=()=>pick(mode==='link'?'select':'link');
  byId('mountAngle').onclick=()=>safely(()=>{
    const node=current().nodes.find(n=>n.id===selection);
    if(multi.size) {
      modal('Faire pivoter la sélection','<label>Rotation autour du pivot (°)<input name="angle" type="number" step="30" value="30" required></label>',
        data=>rotateStep(readRotation(data.get('angle'))),'Faire pivoter');
      return;
    }
    if(!node) return;
    modal('Faire pivoter le montage',
      '<label>Angle (°)<input name="angle" type="number" step="'+rotationStep+'" value="0" required></label>'+
      '<label>Mode<select name="mode"><option value="relative">Ajouter à l’angle actuel</option><option value="absolute">Fixer l’orientation</option></select></label>',data=>{
        const angle=readRotation(data.get('angle'));
        alterNode(n=>mountOrientation(angle+(data.get('mode')==='absolute'?0:mountAngle(n))));
      },'Faire pivoter');
  });
  byId('mountRotate').onclick=()=>safely(rotateStep);
  byId('mountDelete').onclick=()=>safely(remove);
  byId('mountRectangleSelect').onclick=()=>pick(mode==='rectangle'?'select':'rectangle');
  byId('mountLassoSelect').onclick=()=>pick(mode==='lasso'?'select':'lasso');
  byId('mountHose').onclick=()=>safely(()=>{
    const d=current(),link=d.links.find(l=>l.id===selection);
    if(!link) return;
    const kind=mountPort(d.nodes.find(n=>n.id===link.a.id),link.a.port).kind;
    if(!hoseKinds.has(kind)) return;
    modal('Aspect du tuyau','<label>Couleur<input type="color" name="color" value="'+(link.hose?.color??mountColors[kind])+'"></label>'+
      '<label>Diamètre du trait (unités du dessin)<input type="number" min="0.5" max="12" step="any" name="diameter" value="'+(link.hose?.diameter??2.45)+'"></label>',fields=>{
        if(current()!==d) throw Error('Le montage a changé. Sélectionne à nouveau le tuyau.');
        const hose={color:fields.get('color'),diameter:readNumber(fields.get('diameter'),'le diamètre')};
        if(!(hose.diameter>=.5&&hose.diameter<=12)) throw Error('Diamètre attendu entre 0,5 et 12.');
        commit({...d,links:d.links.map(l=>l===link?{...l,hose}:l)});
      });
  });
  byId('mountDetach').onclick=()=>safely(()=>{
    const d=current(),node=d.nodes.find(n=>n.id===selection);
    if(!node) return;
    const options=d.links.filter(l=>l.rigid&&(l.a.id===selection||l.b.id===selection)).map(l=>{
      const [a,b]=l.a.id===selection?[l.a,l.b]:[l.b,l.a];
      return {a,b,kind:mountPort(node,a.port).kind,rigid:true};
    }).sort((u,v)=>u.a.port-v.a.port);
    if(!options.length) return;
    if(domain==='chemistry'&&options.length>1) {fittingDialog(d,options,true);return;}
    commit(detachMountNode(d,selection));status('Pièce détachée.');
  });
  byId('mountFit').onclick=fit;
  byId('mountZoom').onclick=()=>zoom(camera.w/960);
  byId('mountMinus').onclick=()=>zoom(1/1.2);
  byId('mountPlus').onclick=()=>zoom(1.2);
  byId('mountUseTemplate').onclick=()=>safely(newTemplate);
  byId('mountExport').onclick=()=>safely(()=>saveSvg(new XMLSerializer().serializeToString(mountSvgExport(current(),{mono:appearance.value==='print'}))));
  byId('mountTikz').onclick=()=>safely(()=>saveTikz(exportMountTikz(current(),{mono:appearance.value==='print'})));
  label.onchange=()=>safely(()=>alterNode(()=>({label:label.value.trim().slice(0,100)})));
  value.oninput=()=>showValueError();
  value.onchange=()=>{
    const node=current().nodes.find(n=>n.id===selection);
    if(!node) return;
    try {
      const next=electricMode()?normalizeElectricalValue(node.key,value.value):value.value.trim();
      showValueError();
      if(next!==(node.value??'')) alterNode(()=>({value:next}));
      value.value=next;
    } catch(error){showValueError(error.message);}
  };
  note.onchange=()=>safely(()=>alterNode(()=>({note:note.value.trim()})));
  side.onchange=()=>safely(()=>alterNode(()=>({labelSide:side.value})));
  appearance.onchange=()=>{showTemplate();refresh();};
  canvas.ondragover=e=>safely(()=>{
    if(cleanView()||!Array.from(e.dataTransfer.types).includes('application/x-orbital-symbol')) return;
    e.preventDefault();e.dataTransfer.dropEffect='copy';
    if(mountSymbols.get(paletteDrag)?.domain!==domain) return;
    // Redessiner toute la feuille retirerait l’élément visé, et le navigateur annulerait le dépôt.
    ghost=heldGhost(paletteDrag,coords(e),e);paintHeld();
  });
  canvas.ondragleave=e=>{
    if(!paletteDrag||canvas.contains(e.relatedTarget)) return;
    ghost=null;refresh();
  };
  canvas.ondrop=e=>safely(()=>{
    const key=e.dataTransfer.getData('application/x-orbital-symbol');
    if(cleanView()||mountSymbols.get(key)?.domain!==domain||['opticImported','opticStudy'].includes(key)) return;
    e.preventDefault();
    const wire=insertable.includes(key)?wireUnder(e):null;
    try {
      if(wire) {ghost=null;insertOnWire(wire,coords(e),key);}
      else insertSymbol(key,coords(e),!e.altKey);
    } finally {paletteDrag=null;}
  });
  function areaPolygon(state) {
    if(state.area==='lasso') return state.path;
    const [[x,y],[a,b]=[x,y]]=state.path;
    return [[x,y],[a,y],[a,b],[x,b]];
  }
  function targetId(target) {
    for(const key of ['data-mount-guide','data-mount-node','data-mount-link']) {
      const match=target.closest('['+key+']');
      if(match) return match.getAttribute(key);
    }
    return null;
  }
  function overlapTarget(d,event,p) {
    const layer=mountLayerState(d),available=new Set(mountItems(d).filter(item=>!layer(item).locked&&!layer(item).hidden).map(item=>item.id));
    const hits=document.elementsFromPoint?.(event.clientX,event.clientY)??[event.target];
    const ids=[...new Set(hits.map(targetId).filter(id=>id&&available.has(id)))];
    if(ids.length<2) {overlap=null;return null;}
    const same=overlap&&Math.hypot(p.x-overlap.x,p.y-overlap.y)<6*handleScale();
    const last=same?overlap.id:selection;
    const id=ids[(ids.indexOf(last)+1)%ids.length];
    overlap={...p,id};
    return id;
  }
  function toggleSelected(id) {
    const ids=selectedIds();
    for(const next of groupMembers(current(),[id],insideGroup)) {
      if(ids.has(next)) ids.delete(next);else ids.add(next);
    }
    selectMany(ids);openInspector();refresh();
  }
  // Le rendu remplace le groupe SVG pendant le clic. Le navigateur peut alors
  // envoyer le double clic au canevas qui a capturé le pointeur.
  function focusComponent() {
    focusLabel();
    if(domain==='physics'&&!value.disabled) {value.focus();value.select?.();}
  }
  let pressedNode=null,pressedLink=null,pressedContents=false,lastTap=null;
  const tapOf=(id,e)=>({id,x:e.clientX,y:e.clientY,time:e.timeStamp});
  const repeated=(previous,id,e)=>previous?.id===id&&e.timeStamp-previous.time<=500&&
    Math.hypot(previous.x-e.clientX,previous.y-e.clientY)<=5;
  let edited=null;
  // Le navigateur peut envoyer, ou non, son propre double-clic après le nôtre.
  function editPressed(id,e,contents=pressedContents) {
    edited={id,time:e.timeStamp};
    if(contents) {selection=id;refresh();safely(editContents);}
    else editObject(id);
  }
  canvas.onpointerdown=e=>safely(()=>{
    const previous=lastTap;
    lastTap=null;
    pressedNode=pressedLink=null;pressedContents=false;
    if(drag&&(drag.pan||e.button===1||drag.id!==e.pointerId)||e.button!==0&&e.button!==1||cleanView()&&e.button===0) return;
    canvas.focus();
    if(e.button===1||mode==='pan') {
      e.preventDefault();drag={pan:{...camera},p:coords(e),screen:{x:e.clientX,y:e.clientY},id:e.pointerId};
      canvas.setPointerCapture(e.pointerId);return;
    }
    const p=coords(e),d=staged??current(),port=e.target.closest('[data-mount-port]'),obj=e.target.closest('[data-mount-node]');
    const link=e.target.closest('[data-mount-link]'),bend=e.target.closest('[data-wire-bend]');
    if(opticalTool()) {finishOptical(d,opticalPoint(d,p,port,e));return;}
    const rewire=e.target.closest('[data-rewire]');
    if(rewire&&mode==='select') {
      e.preventDefault?.(); // Keep keyboard focus on the stage when the handle is redrawn.
      const side=rewire.getAttribute('data-rewire'),connection=d.links.find(l=>l.id===selection);
      if(!connection) return;
      anchor=connection[side==='a'?'b':'a'];
      const kind=mountPort(d.nodes.find(n=>n.id===anchor.id),anchor.port).kind;
      const canRelease=['electric','flexible'].includes(mountLinkMode(connection,kind))&&!['support','joint'].includes(kind);
      drag={id:e.pointerId,linkFrom:anchor,source:d,p,rewire:connection,side,canRelease};
      canvas.setPointerCapture(e.pointerId);refresh();return;
    }
    const id=targetId(e.target);
    const handle=['data-guide-point','data-guide-height','data-mechanical-endpoint','data-mechanical-curve',
      'data-mount-rotate','data-mount-resize'].some(key=>e.target.closest('['+key+']'));
    if(mode==='rectangle'||mode==='lasso'||mode==='select'&&!id&&!handle) {
      if(anchor&&mode==='select') {
        const candidate=aimLink(d,anchor,p,e);
        if(candidate&&!candidate.blocked) {finishLinkTarget(d,anchor,candidate,p);return;}
        cancelLink();
      }
      drag={id:e.pointerId,area:mode==='lasso'?'lasso':'rectangle',path:[[p.x,p.y]],source:d,additive:e.shiftKey};
      canvas.setPointerCapture(e.pointerId);refresh();return;
    }
    if(mode==='select'&&!handle&&!bend) {
      if(e.shiftKey&&id) {
        if(repeated(previous,id,e)) selectConnected(new Set([id]));
        else {toggleSelected(id);lastTap=tapOf(id,e);}
        return;
      }
      const behind=e.altKey?overlapTarget(d,e,p):null;
      if(!e.altKey) overlap=null;
      if(behind) {selectMany(groupMembers(d,[behind],insideGroup));openInspector();refresh();return;}
      if(id&&d.groups&&!multi.has(id)) {
        const members=groupMembers(d,[id],insideGroup);
        if(!members.length) {status('Remonte au groupe parent pour sélectionner cet objet.');return;}
        if(members.length>1) {selectMany(members);openInspector();refresh();}
      }
      if(id&&multi.has(id)) {
        drag={id:e.pointerId,group:[...multi],p,source:d};
        canvas.setPointerCapture(e.pointerId);refresh();return;
      }
      multi.clear();
    }
    const guideTarget=e.target.closest('[data-mount-guide]');
    if(guideTarget&&mode==='select') {
      selection=guideTarget.getAttribute('data-mount-guide');openInspector();
      const marker=e.target.closest('[data-guide-point]'),guide=d.guides?.find(g=>g.id===selection);
      if(marker&&guide?.type==='frenet') {
        const [trajectory]=mountGuideInputs(guide,new Map(d.nodes.map(n=>[n.id,n])),new Map(d.links.map(l=>[l.id,l])));
        if(trajectory) {drag={id:e.pointerId,guide,trajectory,source:d};canvas.setPointerCapture(e.pointerId);}
      } else if(guide&&isSpatialGuide(guide.type)&&e.target.closest('[data-guide-height]')) {
        drag={id:e.pointerId,guide,initialY:p.y,source:d};
        canvas.setPointerCapture(e.pointerId);
      }
      refresh();return;
    }
    const endpoint=e.target.closest('[data-mechanical-endpoint]');
    if(endpoint&&mode==='select') {
      const id=endpoint.getAttribute('data-mechanical-endpoint'),node=d.nodes.find(n=>n.id===id);
      if(node) {drag={id:e.pointerId,endpoint:node,source:d,p};canvas.setPointerCapture(e.pointerId);}
      return;
    }
    const curve=e.target.closest('[data-mechanical-curve]');
    if(curve&&mode==='select') {
      const connection=d.links.find(l=>l.id===curve.getAttribute('data-mechanical-curve'));
      const route=mountLinkPath(connection,d),a=route[0],b=route.at(-1);
      drag={id:e.pointerId,curve:connection,source:d,a,b};
      canvas.setPointerCapture(e.pointerId);return;
    }
    const resize=e.target.closest('[data-mount-resize]');
    if(resize&&mode==='select') {
      const frame=multi.size?groupFrame(d,multi):null;
      if(!frame) selection=resize.getAttribute('data-resize-node');
      drag={id:e.pointerId,frame,resizing:frame||selection,corner:resize.getAttribute('data-mount-resize'),p,source:d,padding:6*handleScale()};
      canvas.setPointerCapture(e.pointerId);return;
    }
    const grip=e.target.closest('[data-mount-rotate]');
    if(grip&&['select','place'].includes(mode)) {
      if(mode==='place') pick('select');
      const frame=multi.size?groupFrame(d,multi):null;
      const n=frame??d.nodes.find(node=>node.id===grip.getAttribute('data-mount-rotate'));
      drag={id:e.pointerId,frame,rotating:n,source:d,startAngle:Math.atan2(p.y-n.y,p.x-n.x),r:Math.hypot(p.y-n.y,p.x-n.x)};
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
      if(electricMode()&&link&&(insertable.includes(chosen)||['junction','netLabel'].includes(chosen))) {
        const wire=link.getAttribute('data-mount-link');
        if(insertable.includes(chosen)&&!e.altKey) return insertOnWire(wire,p,chosen,e.shiftKey);
        if(insertable.includes(chosen)) return insertSymbol(chosen,p,false,e.shiftKey);
        const split=chosen==='junction'?joinCrossing(d,wire,p,newId):splitElectricWire(d,wire,p,newId);
        let next=split.data;
        selection=split.ref.id;
        if(chosen==='netLabel') {
          const contact=mountPort(next.nodes.find(n=>n.id===split.ref.id),split.ref.port);
          const node=makeNode(chosen,{x:contact.x,y:contact.y},next);
          next=connectMount({...next,nodes:[...next.nodes,node]},split.ref,{id:node.id,port:0},newId());
          selection=node.id;
        }
        commit(next);rememberSymbol(chosen);pick('select');return;
      }
      insertSymbol(chosen,p,!e.altKey,e.shiftKey);return;
    }
    if(port&&['select','link'].includes(mode)) {
      const id=port.getAttribute('data-mount-node'),index=Number(port.getAttribute('data-mount-port'));
      if(!anchor&&!bodyFrom) {
        anchor={id,port:index};if(mode==='select') pressedNode=id;
        drag={id:e.pointerId,linkFrom:anchor,source:d,p,tap:tapOf(id,e),repeat:repeated(previous,id,e)};
        canvas.setPointerCapture(e.pointerId);refresh();return;
      }
      portClick(id,index);return;
    }
    if(anchor&&mode==='select') {
      const candidate=aimLink(d,anchor,p,e);
      if(candidate&&!candidate.blocked) {finishLinkTarget(d,anchor,candidate,p);return;}
      cancelLink();
    }
    if(mode==='link') {
      if(anchor) {
        const candidate=aimLink(d,anchor,p,e);
        if(candidate&&!candidate.blocked) {finishLinkTarget(d,anchor,candidate,p);return;}
        if(candidate?.blocked&&!nodeId) {status('Cette borne ne peut pas recevoir la liaison. Vise une borne de même couleur.');return;}
      }
      if(nodeId) {
        const ref={id:nodeId};
        if(anchor||bodyFrom) connectTargets(d,anchor??bodyFrom,ref);
        else {bodyFrom=ref;selection=nodeId;refresh();}
        return;
      }
      if(mechanicalMode()) {
        const point=snapGrid(p,!e.altKey,false,mechanicalGrid);
        const node={id:newId(),key:'mechanicalEnd',...point,turn:0,label:''};
        const drawing={...d,nodes:[...d.nodes,node]},ref={id:node.id,port:0};
        if(anchor||bodyFrom) connectTargets(drawing,anchor??bodyFrom,ref);
        else {anchor=ref;staged=drawing;refresh();}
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
      if(!port&&mode==='select') pressedNode=selection;
      openInspector();
      pressedContents=mode==='select'&&!!e.target.closest('[data-mount-contents]');
      const n=d.nodes.find(n=>n.id===selection);
      drag={id:e.pointerId,p,n,source:d};
      if(pressedNode&&!e.ctrlKey&&!e.metaKey&&!e.altKey) {
        drag.tap=tapOf(selection,e);drag.repeat=repeated(previous,selection,e);
      }
      canvas.setPointerCapture(e.pointerId);
    } else {
      selection=link?.getAttribute('data-mount-link')??null;
      if(mode==='select') pressedLink=selection;
      if(selection) openInspector();
      if(pressedLink) {
        drag={id:e.pointerId,tap:tapOf(pressedLink,e),repeat:repeated(previous,pressedLink,e),source:d};
        canvas.setPointerCapture(e.pointerId);
      }
    }
    refresh();
  });
  // Le double-clic et « Modifier… » partagent la même action, ou aucune si l’objet n’a pas de réglage.
  function editTarget(id) {
    const d=current(),guide=d.guides?.find(g=>g.id===id),link=d.links.find(l=>l.id===id),node=d.nodes.find(n=>n.id===id);
    if(guide) return ()=>safely(()=>editGuide(guide.type,guide));
    if(link) {
      if(link.mechanical) return ()=>safely(()=>editMechanicalLink(d,link.a,link.b,link));
      const kind=mountPort(d.nodes.find(n=>n.id===link.a.id),link.a.port).kind;
      if(hoseKinds.has(kind)) return ()=>byId('mountHose').click();
      if(opticalMode()&&kind==='optical') return ()=>byId('mountOpticConnection').click();
      return electricMode()&&kind==='electric'?()=>byId('mountWiring').click():null;
    }
    if(!node) return null;
    if(node.key==='pendulum') return ()=>safely(editPendulum);
    if(node.study) return ()=>safely(()=>editStudy(node));
    if(opticalMode()&&(opticalProperties[node.key]||catalogProvenance(node.key)||opticVectors[node.key])) return ()=>safely(editOptics);
    return focusComponent;
  }
  // Relit le montage à chaque clic : la barre peut rester affichée après une annulation.
  function reverseLink() {
    const d=current(),link=d.links.find(l=>l.id===selection);
    if(!link) return;
    const next={...link,a:link.b,b:link.a};
    if(link.mechanical) {
      const m=next.mechanical={...link.mechanical};
      if(['arc','trajectory','dimension'].includes(m.style)&&m.curve) m.curve*=-1;
      if(m.style==='dimension'&&m.offset) m.offset*=-1;
    }
    if(link.bends) next.bends=[...link.bends].reverse();
    const guides=d.guides?.map(g=>g.type==='frenet'&&g.refs[0]===link.id?{...g,t:1-g.t}:g);
    commit({...d,links:d.links.map(l=>l===link?next:l),...(guides?{guides}:{})});status('Sens inversé.');
  }
  function paintSelection(color) {
    const d=current(),ids=selectedIds();
    commit({...d,nodes:d.nodes.map(n=>{
      if(!ids.has(n.id)||!paintable(n.key)) return n;
      const plain={weight:1,opacity:1,scale:1,...n.paint,color};
      if(color) return {...n,paint:plain};
      const {paint,...rest}=n;
      return rest;
    })});
  }
  function quickAlign(operation) {commit(arrangeUnits(current(),selectedIds(),insideGroup,operation));}
  function quickGroup() {
    const d=current();
    commit(groupSelection(d,selectedIds(),insideGroup,newId(),'Groupe '+((d.groups??[]).length+1)));pick('select');
  }
  // Actions de la petite barre. null quand aucun objet n’est choisi avec l’outil Sélection.
  function quickActions(colors) {
    if(!opened||cleanView()||drag||anchor||staged||mode!=='select') return null;
    const d=current(),ids=selectedIds();
    if(!ids.size) return null;
    const nodes=d.nodes.filter(n=>ids.has(n.id)),links=d.links.filter(l=>ids.has(l.id)&&!l.rigid),units=selectedNodeIds(d,ids).length;
    const go=run=>()=>safely(run),actions=[];
    const single=ids.size===1&&links.length===1?links[0]:null;
    if(single) {
      if(editTarget(single.id)) actions.push(['Style…',go(()=>editObject(selection))]);
      // Un fil n’a pas de sens. Un vecteur, un rayon ou une corde en a un.
      if((single.mechanical&&!single.mechanical.follow&&!single.mechanical.pulley)||single.opticStyle||single.ray) actions.push(['Inverser',go(reverseLink)]);
    } else {
      if(ids.size===1&&nodes.length===1&&opticalMode()) {
        const image=imageOf(d,nodes[0].id);
        if(image) actions.push(['Rayon suivant',go(()=>nextRay(nodes[0].id)),{title:'Tracer les rayons un par un'}]);
        if(image||isLens(nodes[0])||nodes[0].key==='rayObject') actions.push(['Image…',go(()=>constructImage(image??undefined)),{title:'Construire et régler l’image'}]);
      }
      if(ids.size===1&&mechanicalMode()&&isBody(nodes[0])) actions.push(['Forces…',go(()=>balanceDialog(nodes[0].id)),{title:'Bilan des forces et équations'}]);
      if(units) actions.push(['Tourner',go(()=>rotateStep()),{title:'Tourner de 30° ('+keyLabel('r')+')'}]);
      if(units>1) actions.push(['Aligner',[['À gauche','left'],['Au centre','centerX'],['À droite','right'],['En haut','top'],['Au milieu','centerY'],['En bas','bottom']].map(([name,key])=>[name,go(()=>quickAlign(key))])]);
      if(units>1&&!(d.groups??[]).some(g=>[...ids].every(id=>{const o=mountItems(d).find(item=>item.id===id);return o?.group===g.id;}))) actions.push(['Grouper',go(quickGroup)]);
      if(nodes.length) actions.push(['Dupliquer',go(duplicate),{title:'Dupliquer (Ctrl+D)'}]);
      if(nodes.some(n=>paintable(n.key))) actions.push(['Couleur',colors.map(([name,color])=>[name,go(()=>paintSelection(color)),{color}])]);
    }
    actions.push(['Supprimer',go(remove),{title:'Supprimer (Suppr)'}]);
    return {ids,actions};
  }
  function editObject(id) {
    const edit=editTarget(id);
    if(!edit) return;
    selection=id;refresh();edit();
  }
  canvas.ondblclick=e=>{
    if(cleanView()) return;
    if(e.shiftKey&&mode==='select') {
      const id=targetId(e.target);
      if(id) selectConnected(new Set([id]));
      return;
    }
    // Une borne peut occuper le centre d’une pièce, comme celui d’une lentille : le double-clic modifie la pièce.
    if(e.target.closest('[data-mount-port]')) {if(mode!=='select') return;cancelLink();}
    const id=targetId(e.target)??(pressedNode===selection?pressedNode:null)??(pressedLink===selection?pressedLink:null);
    if(!id||edited?.id===id&&e.timeStamp-edited.time<500) return;
    editPressed(id,e,!!e.target.closest('[data-mount-contents]')||pressedContents&&id===selection);
  };
  canvas.onpointermove=e=>safely(()=>{
    const p=coords(e),d=current();
    lastPointer=p;pointerInside=true;if(opticalMode()) opticalStatus();
    if(opticalTool()&&opticalStart&&!drag) {hover=opticalPoint(d,p,e.target?.closest?.('[data-mount-port]'),e);refresh();return;}
    if(drag?.area&&drag.id===e.pointerId) {
      if(drag.area==='rectangle') drag.path[1]=[p.x,p.y];
      else if(drag.path.length<2000) {
        const [x,y]=drag.path.at(-1);
        if(Math.hypot(p.x-x,p.y-y)>2*handleScale()) drag.path.push([p.x,p.y]);
      }
      refresh();return;
    }
    if(drag?.group&&drag.id===e.pointerId) {
      const {source,p:start,group}=drag;
      let dx=p.x-start.x,dy=p.y-start.y;
      if(Math.hypot(dx,dy)<3*handleScale()&&!drag.preview) return;
      const grid=mechanicalMode()?mechanicalGrid:opticalMode()?opticalGrid:null,free={dx,dy};
      if(!e.altKey&&snapPrefs.enabled&&(!grid||grid.snap&&grid.type!=='none')) {
        const step=grid?.step??12;
        dx=Math.round(dx/step)*step;
        dy=Math.round(dy/step)*step;
      }
      if(e.shiftKey) {
        if(Math.abs(dx)>Math.abs(dy)) dy=0;
        else dx=0;
      }
      const ids=new Set(selectedNodeIds(source,new Set(group)));
      // Aligner les centres du groupe sur ceux des autres pièces. Maj garde l’axe choisi, Alt désactive l’aide.
      drag.guides=[];
      if(!e.altKey&&snapPrefs.enabled) {
        const layer=mountLayerState(source),point=n=>({x:n.x,y:n.y,w:0,h:0});
        const seen=source.nodes.filter(n=>!freeEndpoints.has(n.key)&&!layer(n).hidden);
        const own=seen.filter(n=>ids.has(n.id)),others=seen.filter(n=>!ids.has(n.id));
        if(own.length*others.length<=20000) {
          const aligned=alignMove(own.map(point),others.map(point),{...free,radius:snapPrefs.radius*handleScale()});
          for(const guide of aligned.guides) {
            if(e.shiftKey&&(guide.axis==='x'?dx===0:dy===0)) continue;
            if(guide.axis==='x') dx=aligned.dx;else dy=aligned.dy;
            drag.guides.push(guide);
          }
        }
      }
      const targets=new Map(source.nodes.filter(n=>ids.has(n.id)).map(n=>[n.id,{x:n.x+dx,y:n.y+dy}]));
      drag.preview=transformMountSelection(source,targets);refresh();return;
    }
    if(drag?.linkFrom&&drag.id===e.pointerId) {
      hover=p;linkTarget=aimLink(drag.source,drag.linkFrom,p,e);
      if(drag.rewire?.mechanical?.pulley&&linkTarget?.end.id===drag.rewire.mechanical.pulley) linkTarget.blocked=true;
      refresh();return;
    }
    if(drag?.pan) {
      if(drag.id!==e.pointerId) return;
      const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/camera.w,r.height/camera.h)||1;
      camera.x=drag.pan.x-(e.clientX-drag.screen.x)/scale;camera.y=drag.pan.y-(e.clientY-drag.screen.y)/scale;refresh();return;
    }
    if(drag?.resizing&&drag.id===e.pointerId) {
      const {resizing,corner,source,padding}=drag;
      if(drag.frame) {
        const {w,h}=drag.frame,dx=corner.includes('e')?w:-w,dy=corner.includes('s')?h:-h;
        const ratio=Math.max(.01,1+((p.x-drag.p.x)*dx+(p.y-drag.p.y)*dy)/(w*w+h*h));
        const next=transformGroup(source,drag.frame,0,ratio);
        drag.preview=next===source?null:next;
      } else drag.preview=mountResize(source,resizing,corner,p.x-drag.p.x,p.y-drag.p.y,padding);
      refresh();return;
    }
    if(drag?.rotating&&drag.id===e.pointerId) {
      const {rotating:n,startAngle,source,r}=drag;
      const degrees=snapRotation((Math.atan2(p.y-n.y,p.x-n.x)-startAngle)*180/Math.PI);
      const theta=startAngle+degrees*Math.PI/180;
      drag.rotationPoint={x:n.x+r*Math.cos(theta),y:n.y+r*Math.sin(theta)};
      drag.preview=!degrees?null:drag.frame?transformGroup(source,drag.frame,degrees):
        moveMountNode(source,n.id,mountOrientation(mountAngle(n)+degrees));
      refresh();return;
    }
    if(drag?.curve&&drag.id===e.pointerId) {
      const {curve,source,a,b}=drag,dx=b[0]-a[0],dy=b[1]-a[1];
      const offset=((p.y-a[1])*dx-(p.x-a[0])*dy)/(dx*dx+dy*dy);
      drag.preview={...source,links:source.links.map(l=>l===curve?
        {...l,mechanical:{...l.mechanical,curve:Math.max(-2,Math.min(2,offset))}}:l)};
      refresh();return;
    }
    if(drag?.endpoint&&drag.id===e.pointerId) {
      const {endpoint,source,p:start}=drag;
      const target=snapGrid({x:endpoint.x+p.x-start.x,y:endpoint.y+p.y-start.y},!e.altKey,false,mechanicalGrid);
      drag.preview=moveMountNode(source,endpoint.id,target);refresh();return;
    }
    if(drag?.guide&&drag.id===e.pointerId) {
      const {guide,source,trajectory,initialY}=drag;
      const change=trajectory?{t:nearestTrajectoryParameter(trajectory.a,trajectory.b,trajectory.bend,[p.x,p.y])}:
        {height:Math.max(-5000,Math.min(5000,guide.height+initialY-p.y))};
      drag.preview={...source,guides:source.guides.map(g=>g.id===guide.id?{...g,...change}:g)};
      refresh();return;
    }
    if(drag?.wire&&drag.id===e.pointerId) {
      const {wire,source,index,points}=drag;
      const route=points.map((point,i)=>i===index?[gridCoordinate(p.x),gridCoordinate(p.y)]:point);
      drag.preview={...source,links:source.links.map(l=>l===wire?{...wire,bends:route}:l)};
      refresh();return;
    }
    if(anchor) {hover=p;linkTarget=aimLink(staged??d,anchor,p,e);refresh();}
    if(mode==='place') {
      ghost=heldGhost(chosen,p,e);paintHeld();
    } else if(drag?.n&&drag.id===e.pointerId) {
      let dx=p.x-drag.p.x,dy=p.y-drag.p.y;
      if(e.shiftKey) {
        if(Math.abs(dx)>Math.abs(dy)) dy=0;
        else dx=0;
      }
      if(!drag.preview&&Math.hypot(dx,dy)<4*handleScale()) return;
      const node={...drag.n,x:drag.n.x+dx,y:drag.n.y+dy};
      const onAxis=!e.altKey&&opticalMode()?slideOnAxis(drag.source,node):null,plan=onAxis?{node:onAxis,guides:[]}:mountPlan(drag.source,node,!e.altKey);
      if(e.shiftKey&&!onAxis) {
        const axis=dx===0?'x':'y';
        if(plan.target&&plan.node[axis]!==node[axis]) {plan.a=null;plan.b=null;plan.node=node;plan.target=null;plan.guides=[];}
        plan.node[axis]=node[axis];
        plan.guides=plan.guides?.filter(guide=>guide.axis!==axis);
      }
      drag.preview=moveMountNode(drag.source,node.id,plan.node);
      drag.plan=plan;refresh();
    }
  });
  canvas.onpointerup=e=>safely(()=>{
    if(drag?.id!==e.pointerId) return;
    // Re-evaluate the release position and modifiers even without a last pointermove.
    if(drag.preview&&drag.plan&&drag.n) canvas.onpointermove(e);
    const state=drag;
    if(state.rewire) {
      const {source,rewire,side}=state,point=coords(e);
      const target=current()===source?aimLink(source,state.linkFrom,point,e):null;
      drag=null;cancelLink();refresh();
      if(current()!==source||target?.blocked||Math.hypot(point.x-state.p.x,point.y-state.p.y)<4*handleScale()) return;
      if(!target) {
        if(e.altKey&&state.canRelease) {
          const next=releaseMountEnd(source,rewire,side,point,newId());
          if(next!==source) {commit(next);status('Extrémité libre. Glisse sa poignée pour la raccorder.');}
        }
        return;
      }
      const {data,ref}=target.wireId?splitElectricWire(source,target.wireId,point,newId):{data:source,ref:target.end};
      const next=rewireMount(data,data.links.find(l=>l.id===rewire.id),side,ref);
      if(next!==data) {commit(next);status('Raccord déplacé.');}
      return;
    }
    drag=null;
    if(state.area) {
      const p=coords(e);
      if(state.area==='rectangle') state.path[1]=[p.x,p.y];
      else if(state.path.length>1) state.path.push([p.x,p.y]);
      const [x,y]=state.path[0];
      const moved=state.path.some(([a,b])=>Math.hypot(a-x,b-y)>=3*handleScale());
      const ids=moved?selectionInArea(state.source,areaPolygon(state),byId('selectionRule').value):[];
      const result=state.additive?selectedIds():new Set();
      for(const id of groupMembers(state.source,ids,insideGroup)) {
        if(state.additive&&result.has(id)) result.delete(id);else result.add(id);
      }
      selectMany(result);openInspector();pick('select');return;
    }
    if(state.linkFrom) {
      const p=coords(e);
      // Distance à l’écran : l’ouverture d’un panneau peut déplacer la feuille entre l’appui et le relâchement.
      if(Math.hypot(e.clientX-state.tap.x,e.clientY-state.tap.y)<4) {
        // Avec Sélection, un simple clic sur une borne choisit la pièce. Il ne commence pas de liaison.
        if(mode==='select') {
          cancelLink();selection=state.linkFrom.id;openInspector();refresh();
          if(state.repeat) editPressed(selection,e,false);else lastTap=state.tap;
          return;
        }
        refresh();return;
      }
      const target=aimLink(state.source,state.linkFrom,p,e);
      const from=state.linkFrom,source=state.source;
      const origin=source.nodes.find(n=>n.id===from.id);
      cancelLink();refresh();
      if(target&&!target.blocked) finishLinkTarget(source,from,target,p);
      else if(!target&&mechanicalMode()&&quickLink.value&&mountPort(origin,from.port).kind==='support') {
        const point=snapGrid(p,!e.altKey,false,mechanicalGrid);
        const node={id:newId(),key:'mechanicalEnd',...point,turn:0,label:''};
        connectTargets({...source,nodes:[...source.nodes,node]},from,{id:node.id,port:0});
      } else status(target?'Cette borne ne peut pas recevoir la liaison. Vise une borne de même couleur.':'Liaison annulée. Vise une borne pour raccorder.');
      return;
    }
    if(state.preview) {
      if(state.group||state.wire||state.curve||state.guide||state.endpoint||state.rotating||state.resizing) {commit(state.preview);return;}
      const {a,b}=state.plan;
      commit(a?connectMount(state.preview,a,b,newId()):state.preview);
    } else {
      refresh();
      // Redrawing the SVG between presses can prevent a native dblclick.
      if(state.tap&&state.tap.id===selection&&Math.hypot(e.clientX-state.tap.x,e.clientY-state.tap.y)<=5) {
        if(state.repeat) editPressed(state.tap.id,e);
        else lastTap=state.tap;
      }
    }
  });
  canvas.onpointercancel=e=>{if(e&&drag&&drag.id!==e.pointerId) return;if(drag?.linkFrom) cancelLink();if(drag?.pan) camera=drag.pan;drag=null;hover=null;linkTarget=null;refresh();};
  canvas.onpointerleave=()=>{pointerInside=false;if(!drag&&(ghost||hover)) {ghost=null;hover=null;linkTarget=null;refresh();}};
  function mountContext(target,keyboard) {
    if(!opened||cleanView()||drag||anchor||staged||bodyFrom||opticalStart) return null;
    const owner=target?.closest('[data-callout-node]')?.getAttribute('data-callout-node');
    const ids=new Set(groupMembers(current(),contextIds(selectedIds(),owner||(target&&targetId(target)),keyboard),insideGroup));
    const currentScope=scope();
    if(!ids.size) {const at=keyboard?null:contextPoint;return api.documentContext(()=>safely(()=>pasteSelection(null,at)),pasteReady());}
    const data=current(),layer=mountLayerState(data);
    const items=mountItems(data).filter(o=>ids.has(o.id));
    if(items.length!==ids.size||items.some(o=>layer(o).hidden||layer(o).locked)) return null;
    const single=items.length===1?items[0]:null;
    const node=single&&data.nodes.includes(single),link=single&&data.links.includes(single);
    const click=id=>()=>byId(id).click();
    const entries=[];
    if(node) {
      entries.push(['Tourner de 30°',click('mountRotate'),true,keyLabel('r')],['Rotation par angle…',click('mountAngle')],
        ['Modifier la légende',focusLabel,true,keyLabel('e')]);
      if(electricMode()&&single.key==='junction') entries.push(['Décaler le nom du nœud…',()=>{
        const [x,y]=single.netOffset??[0,0];
        modal('Décalage du nom automatique',['X','Y'].map((k,i)=>'<label>'+k+'<input type="number" min="-150" max="150" name="'+k+'" value="'+[x,y][i]+'"></label>').join(''),
          f=>commit({...data,numbered:true,nodes:data.nodes.map(n=>n===single?{...n,netOffset:[Number(f.get('X')),Number(f.get('Y'))]}:n)}),'Appliquer');
      }]);
      if(!electricMode()) entries.push(['Détacher',click('mountDetach'),
        data.links.some(l=>l.rigid&&(l.a.id===single.id||l.b.id===single.id))]);
      if(glassware.get(single.key)?.interior) entries.push(['Contenu…',click('mountContents')]);
    } else if(link) {
      if(single.mechanical) entries.push(['Liaison mécanique…',click('mountMechanicalConnection')]);
      if(opticalMode()&&mountPort(data.nodes.find(n=>n.id===single.a.id),single.a.port).kind==='optical')
        entries.push(['Modifier le tracé…',click('mountOpticConnection')]);
    } else if(single) entries.push(['Modifier la construction…',click('mountMechanicalGuide')]);
    if(single&&editTarget(single.id)) entries.unshift(['Modifier…',()=>editObject(single.id)]);
    const hasNodes=copyMountSelection(data,ids).nodes.length>0;
    const at=keyboard?null:contextPoint;
    entries.push(['Couper',click('mountCutSelection'),hasNodes,'Ctrl+X'],['Copier',click('mountCopySelection'),hasNodes,'Ctrl+C'],
      ['Coller',()=>safely(()=>pasteSelection(null,at)),pasteReady(),'Ctrl+V'],
      ['Dupliquer',click('mountOpticDuplicate'),hasNodes,'Ctrl+D'],
      ['Cadrer la sélection',click('mountFocus'),hasNodes,keyLabel('f')],
      ['Système relié',click('mountConnected'),connectedSelection(data,ids).length>0],
      ['Organiser la sélection…',click('mountArrangeSelection'),selectedNodeIds(data,ids).length>0],
      ['Supprimer',click('mountDelete'),!protectedRemoval(data,withoutSelection(data,ids)), 'Suppr']);
    return {
      title:node?'Pièce':link?'Liaison':single?'Construction':'Sélection · '+ids.size,
      entries:orderEntries(entries),
      valid:()=>opened&&!cleanView()&&!drag&&scope()===currentScope&&current()===data,
      select:()=>{selectMany(ids);openInspector();refresh();}
    };
  }
  // Présenter au clavier de la feuille la lettre d’origine de la commande.
  function translated(e) {
    if(e.ctrlKey||e.metaKey||e.altKey||!/^[a-z0-9]$/i.test(e.key)) return e;
    const key=letter(e.key.toLowerCase());
    return key===e.key.toLowerCase()?e:{key,shiftKey:e.shiftKey,preventDefault:()=>e.preventDefault(),stopPropagation:()=>e.stopPropagation()};
  }
  let pointerInside=false,contextPoint=null,lastPaste=null;
  const pointerAt=()=>pointerInside?lastPointer:null;
  canvas.addEventListener('contextmenu',e=>{contextPoint=e.button===2||e.clientX?coords(e):null;},true);
  canvas.onkeydown=e=>{
    e=translated(e);
    if(e.key==='Escape'&&drag?.rewire) {
      e.preventDefault();e.stopPropagation();drag=null;cancelLink();refresh();return;
    }
    if(drag&&e.key!=='Escape'&&(e.ctrlKey||e.metaKey||['Delete','Backspace','r','w','d','j','f','v','h','t','e','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key.length===1?e.key.toLowerCase():e.key))) {e.preventDefault();e.stopPropagation();return;}
    if(!cleanView()&&(e.ctrlKey||e.metaKey)&&!e.altKey) {
      const command=e.key.toLowerCase(),action={a:selectAll,c:copySelection,x:cutSelection,v:()=>pasteSelection(null,pointerAt()),d:duplicate}[command];
      if(action) {e.preventDefault();e.stopPropagation();safely(action);return;}
    }
    if(e.ctrlKey||e.metaKey||e.altKey||cleanView()) return;
    const moves={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]};
    const action=e.key==='Delete'||e.key==='Backspace'?remove:e.key.toLowerCase()==='r'?rotateStep:
      e.key==='Escape'?()=>{
        if(drag?.pan) camera=drag.pan;
        if(!drag&&!anchor) selectMany([]);
        drag=null;pick('select');
      }:
      e.key.toLowerCase()==='e'?focusLabel:e.key.toLowerCase()==='w'?()=>pick('link'):
      e.key.toLowerCase()==='v'?()=>pick('select'):e.key.toLowerCase()==='h'?()=>pick('pan'):e.key.toLowerCase()==='t'?()=>pick('callout'):
      e.key.toLowerCase()==='j'&&electricMode()?chooseJunction:e.key.toLowerCase()==='f'?focusSelection:e.key.toLowerCase()==='d'?duplicate:moves[e.key]?()=>mechanicalMode()||multi.size?nudgeSelection(...moves[e.key]):alterNode(n=>({x:n.x+moves[e.key][0],y:n.y+moves[e.key][1]})):null;
    if(action) {e.preventDefault();e.stopPropagation();safely(action);}
  };
  return {
    mountContext,quickActions,paste:()=>safely(()=>pasteSelection(null,pointerAt())),pasteReady,
    show(nextDomain='physics',nextSubject) {
      domain=nextDomain;
      if(nextSubject&&Object.hasOwn(physicsSections,nextSubject)) subject=nextSubject;
      insideGroup=null;opened=true;panel.hidden=false;selectMany([]);drag=null;
      populateProfile();buildPalette();restoreView();pick('select');
    },
    hide() {opened=false;groupInspector.clear();panel.hidden=true;drag=null;anchor=null;ghost=null;linkTarget=null;staged=null;bends=[];bodyFrom=null;opticalStart=null;},
    refresh,fit,selectAll,catalogEntries,drawing:current,selected:()=>selectedIds().size,key:e=>canvas.onkeydown(e),
    scope,
    gridVisible:()=>showGrid,
    toggleGrid(){showGrid=!showGrid;refresh();return showGrid;},
    page() {insideGroup=null;selectMany([]);anchor=null;drag=null;ghost=null;staged=null;bends=[];bodyFrom=null;opticalStart=null;if(opened) restoreView();}
  };
}
