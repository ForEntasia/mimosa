import {keepTabCopy} from './filet.js';
import {organizeMenus} from './navigation.js';
import {createAteliers} from './ateliers.js';
import {createPanels} from './panneaux.js';
import {creditsHtml} from './credits.js';
import {preferencesDialog} from './preferences.js';
import {bankStatus,bank,findReactions,reactionDrawing} from './reactionbank.js';
import {reactionTypes,reactionLevels,typeDrawing,generalPlan,speciesDrawing} from './reactiontypes.js';
import {prepaSchemas} from './prepaschemas.js';
import {transform,transformationNames,nextStep} from './transformations.js';
import {criteria,examples,organicMatches,organicDrawing} from './organic.js';
import {tipFields,readTips} from './scientifictext.js';
import {defaultTips} from './mechanics.js';
import {inspectorPanel} from './inspectorpanel.js';
import {bindCanvasMenus,contextIds,orderEntries} from './contextmenu.js';
import {selectionArea,bindCanvasZoom,boundedZoom,readRotation,rotationStep,snapRotation} from './canvascontrols.js';
import {mountSubject,physicsSections} from './mountlibrary.js';
import {initMountEditor} from './mounteditor.js';
import {installTips} from './bulles.js';
import {createShortcuts,mountKeys} from './raccourcis.js';
import {keyboard} from './clavier.js';
import {createObjectBar,freeArea} from './barrette.js';
import {alignMove} from './alignement.js';
import {createMessages,errorText,messageKind} from './messages.js';
import {createZones} from './parcours.js';
import {createJournal,describeChange} from './historique.js';
import {createUndoList} from './annulation.js';
import {images} from './images.js';
import {sortStudies} from './etudes.js';
import {pageKinds,mixesPage,movePage,createPageGestures,kindIcon} from './pages.js';
import {mountSvgExport} from './mountview.js';
import {keyLabel,commandName,labelToolbar,commandRecord,menuRecords,searchCommands,renderMenus,withoutRepeats} from './commandes.js';
import {foldSymbol} from './symbolindex.js';
import {barGroups} from './barre.js';
import {createLibrary,libraryTypes} from './bibliotheque.js';
import {createScreen,commandTree} from './ecran.js';
import {modelsFor,courseObjects,initSchemas} from './schemas.js';
import {accessRows} from './acces.js';
import {blankMount,mountBounds,mountSymbols} from './mounts.js';
import {fuseAtoms,overlapPairs,reflectDrawing} from './editing.js';
import {rectifyPlate,migrationFromPhoto,parseLanePlate,plateRows} from './chromatography.js';
import {selectChemical,transformPrecisely,alignBond,topologicalDescriptors} from './editorplus.js';
import {orbitalView} from './orbitalview.js';
import {huckel} from './huckel.js';
import {checkDrawing,cleanDrawing} from './inspection.js';
import {equationText,moleculeReport} from './reporting.js';
import {plot,workbenchViews} from './workbenchview.js';
import {searchStructures,compareMolecules,readSdfCollection} from './discovery.js';
import {exportOpenDocument,importOpenDocument} from './opendocument.js';
import {referenceCount,referenceSources,foldReference,searchReference} from './referenceview.js';
import {magnesiumKeys,abbreviationByKey,abbreviationGroups,previewAbbreviation,graftAbbreviation,validateCustomAbbreviation} from './fragments.js';
import {predictReactions,reactionMedia} from './prediction.js';
import {analyzePolarity} from './polarity.js';
import {calculateOxidation} from './oxidation.js';
import {generateResonance,resonanceChain,simplifiedResonance} from './resonance.js';
import {infraredBands} from './infrared.js';
import {generateStereoisomers} from './stereoisomers.js';
import {modeledValences,lewisState,bondAppearance,contactKinds,blank,atom,bond,item,ring,merge,components,graph,getBounds,validateDoc,arrowStyles,shapeStyles,shapeNames,pathStyles,arrowableShapes,graphicArrowKinds,itemBounds,mapItemGeometry,moveItem,graphicsFonts,atomLabelLimit,safeImage,uid,automaticLonePairs,arrowGeometry,valence,abbreviationView,reconcileAbbreviations,foldAbbreviation} from './model.js';
import {fromSmiles,importText,toMol,toV3000,toSdf,toRxn,toSmiles,toCdxml} from './formats.js';
import {atomLabelVisible,svg,paint,drawItem,imageSvg,electronLayout,spatialSvg} from './render.js';
import {aspirin,templates} from './templates.js';
import {extensionPlan,fusedRingPlan,bondLength,nextBond,constrainedBond,chainPoints,addHydrogens,collapseHydrogens,normalizeBonds,selectionPivot,transformObjects} from './geometry.js';
import {functionalGroups,detailedAnalysis,geometryValues,cutBond,tautomerAlternatives,fragmentNames,insertFragment} from './chemistry.js';
import {electronProduct,mechanismBalance,recordStep,openStep} from './mechanism.js';
import {alignReaction,balanceMatrix,balance,textReaction,reactionFromDrawing,splitReactionDrawing,reactionTable,redoxHalf,redoxCombine,mappedReactionChanges} from './reactions.js';
import {anchoredGraph,anchoredItem,pointForAnchor,syncAnchors} from './anchors.js';
import {newProject,newPage,trashPage,restorePage,validateProject,pageSize,projectStorage,saveUndo,loadUndo} from './project.js';
import {attachXyz,fromXyz,toXyz,fromCml,toCml,propertyCsv,csv} from './extras.js';
import {catalogEntry,validateCatalog,matchGraph,substructureSelection} from './catalog.js';
import {vseprModels,vseprModel} from './spatial.js';
import {dataPairs,regressionRange,linearCalibration,arrheniusFit,vanTHoffFit,gelCalibration} from './workbench.js';
import {labTools,labResult,ionicStrength,uncertaintyBudget} from './lab.js';
import {icon,iconLabel} from './icons.js';
import {analyzeStereo} from './stereo.js';
import {populateStereoReport} from './stereoview.js';
import {periodicElements,periodicBySymbol} from './periodic.js';
import {isotopeReference} from './isotopes.js';

const $=id=>document.getElementById(id);
const stage=$('stage'),scene=$('scene'),overlay=$('overlay');
const key='mimosa-document-v1',preferencesKey='orbital-preferences-v1';
const projectKey='mimosa-project-v3',catalogKey='mimosa-library-v3',abbreviationKey='mimosa-abbreviations-v1';
let personalAbbreviations=new Map();
try {
  const local=JSON.parse(localStorage.getItem(abbreviationKey)??'[]');
  for(const entry of local.slice(0,100)) {
    const checked=validateCustomAbbreviation(entry);personalAbbreviations.set(checked.key,checked);
  }
} catch {}
const abbreviationFor=key=>abbreviationByKey.get(key)??personalAbbreviations.get(key);
const quickFragments={...fragmentNames,...Object.fromEntries(magnesiumKeys.map(key=>[key,key]))};
const allAbbreviations=()=>[...abbreviationGroups,...personalAbbreviations.values()];
const defaults={simpleMenus:false,textScale:'normal',theme:'light',paper:'light',grid:true,compact:false,panel:innerWidth>680,symbols:innerWidth>480,models:innerWidth>850,snap:false,autoPairs:true,
  representation:'topological',chargeStyle:'circle',electronStyle:'line',electronSize:1.55,electronGap:2.5,
  electronDistance:0,stereoLabels:false,monochrome:false,pageGuide:false};
let preferences={...defaults},doc=aspirin(),project=null,catalog=[];
let localProject=null,storageKey=projectKey;
try {
  const copy=sessionStorage.getItem('mimosa-copy');
  if(copy?.startsWith(projectKey+'-copy-')&&localStorage.getItem(copy)!==null) storageKey=copy;
} catch {}
function storageWarning(message) {
  $('saved').textContent='Sauvegarde suspendue';
  $('storageReason').textContent=message+' Télécharge ton travail avant de fermer.';
  let conflict=false;
  try {conflict=!!localProject?.conflict;} catch {}
  $('rescueCopy').hidden=$('rescueHere').hidden=!conflict;
  if(conflict) $('storageReason').textContent='Mimosa est déjà ouvert ailleurs. L’autre fenêtre garde la sauvegarde. Tes changements restent ici.';
  $('storageWarning').hidden=false;
  $('rescueOriginal').hidden=$('rescueResume').hidden=!localProject?.blocked;
  try { $('rescueOpen').hidden=!localProject?.hasBackup(); }
  catch { $('rescueOpen').hidden=true; }
}
try { preferences={...defaults,...JSON.parse(localStorage.getItem(preferencesKey)??'{}')}; }
catch {}
try {
  const former=localStorage.getItem(storageKey);
  if(former?.includes('"data:image/')) images.keepOld(storageKey,former);
  localProject=projectStorage(localStorage,storageKey,images);
  project=localProject.project;
  if(localProject.blocked) storageWarning('Sauvegarde illisible conservée.');
  else if(!project) {
    const stored=localStorage.getItem(key);
    if(stored) doc=validateDoc(JSON.parse(stored));
  }
} catch { storageWarning('Lecture locale impossible.'); }
try {
  const local=localStorage.getItem(catalogKey);
  if(local) catalog=validateCatalog(images.unpack(local));
} catch {}
project??=newProject(doc);
doc=project.pages.find(page=>page.id===project.active).document;
const pageSessions=new Map();
let queryPattern=null;
let queryExact=false;
let view={x:0,y:0,k:1},selection=new Set(),tool='select',nmr='H',currentTab='analysis';
let workMode='structure',continuousAtom=null,mountEditor=null,schemas=null,mountMode=false,mountDomain='physics';
let activeMountIds=new Map(),mountViews=new Map();
const drawTools=new Set(['node','shape','nodes']);
const sharedTools=new Set(['select','box','lasso','contour','pan','erase','measure','template','arrow','plus','text']);
let element='C',elementIsotope=null,order=1,stereo='up',ringSize=6,aromatic=false,arrow='forward',template=null;
let oxygenWithCharge=false;
let placementCursor=null,chargeAction='increase',shapeStyle='rectangle',fragmentStyle='methyl',fragmentFold=false,mappingStart=null;
let measureMode=2,measurement=[];
let draftPath=[],draftEnd=null,contour=[],drawImage=null,imageRequest=0;
let pathArrowTarget=null,pathArrowHover=null,pathArrowTimer=0;
const drawArrangement=['alignLeft','alignCenter','alignRight','alignTop','alignMiddle','alignBottom','spaceX','spaceY','fitX','fitY'];
let drag=null,space=false,history=[],future=[],frame=0,dirtyScene=true,dirtyDetails=true,saveTimer=0,clipboard=null;
const toolDefs=[
  ['select','select','Sélectionner','V'],['pan','hand','Déplacer le plan','H'],['box','selectRectangle','Sélection par rectangle',''],['lasso','selectLasso','Sélection au lasso libre',''],null,
  ['atom','atom','Dessin normal · poser et prolonger','A'],['continuous','continuous','Dessin continu · relier à chaque clic',''],['bond','bond','Tracer une liaison','B'],['chain','chain','Tracer une chaîne carbonée','G'],
  ['ring','ring','Insérer un cycle','R'],['fragment','fragment','Insérer un groupement','U'],['stereo','stereo','Liaison stéréochimique','W'],['pairs','pairs','Doublets','L'],['charge','charge','Charge formelle','Q'],null,
  ['arrow','arrow','Tracer une flèche de réaction ou de mécanisme','F'],['text','text','Ajouter ou modifier du texte','T'],['plus','plus','Ajouter un signe +',''],
  ['node','node','Ajouter un nœud biologique','P'],['shape','shape','Tracer un objet graphique','D'],null,
  ['measure','measure','Mesurer le dessin 2D','M'],['map','map','Associer deux atomes','J'],['erase','erase','Gommer','E']
];
const toolNames={select:'Sélection',pan:'Déplacer',box:'Rectangle',lasso:'Lasso',contour:'Contour',atom:'Dessiner',continuous:'Continu',bond:'Liaison',chain:'Chaîne',ring:'Cycle',
  fragment:'Groupe',stereo:'Stéréo',pairs:'Doublets',charge:'Charge',arrow:'Flèche',text:'Texte',plus:'Signe +',node:'Nœud',shape:'Forme',nodes:'Points',measure:'Mesurer',map:'Associer',erase:'Gommer',
  atomLabel:'Symbole',template:'Modèle'};
const instructions={
  contour:'Clique pour placer les sommets · Entrée termine · Maj ajoute ou retire',
  box:'Glisse pour tracer un rectangle · Maj ajoute ou retire',
  lasso:'Glisse pour entourer les objets · Maj ajoute ou retire',
  select:'Clique pour sélectionner · Glisse la poignée d’une flèche pour régler sa courbure',pan:'Glisse pour déplacer le plan de travail',
  atom:'Clique sur C avec C actif pour prolonger la chaîne · Un autre élément remplace l’atome',bond:'Glisse pour tracer · Clique sur une liaison pour parcourir simple, double et triple',
  fragment:'Clique dans le vide ou sur un atome pour attacher le groupement',
  measure:'Clique sur les atomes dans l’ordre de mesure',
  map:'Clique sur un atome, puis sur son correspondant dans le produit',
  chain:'Glisse pour tracer une chaîne en zigzag de longueur réglable',
  pairs:'Clique sur un atome pour ajouter un doublet. Après six, le cycle repart de zéro. Retrouver la valeur de départ rétablit le mode automatique.',
  charge:'Clique sur un atome pour modifier sa charge formelle',
  stereo:'Glisse du sommet étroit vers l’extrémité large · Clique sur une liaison pour la modifier',
  ring:'Clique à vide ou sur un atome · Clique sur une liaison pour fusionner un cycle',
  shape:'Glisse pour tracer la forme choisie',nodes:'Sélectionne un objet, puis déplace ses nœuds ou ses poignées',
  arrow:'Glisse de l’origine à la pointe de la flèche',text:'Clique pour placer du texte ou sur un texte existant pour le modifier',
  atomLabel:'Clique sur un atome pour modifier son symbole affiché',
  node:'Clique pour placer un métabolite ou une étape',plus:'Clique pour placer un séparateur',
  erase:'Clique sur un objet pour le supprimer',template:'Clique pour insérer le modèle sélectionné'
};
const names={forward:'Directe',equilibrium:'Équilibre',reverse:'Inverse',retro:'Rétrosynthèse',curved:'Courbe',fishhook:'Demi-flèche',resonance:'Mésomérie ↔'};

labelToolbar($);
for(const el of document.querySelectorAll('[data-icon]')) el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)||(el.textContent.trim()?'':iconLabel(el.dataset.icon)));
for(const entry of toolDefs) {
  if(!entry) { const divider=document.createElement('div'); divider.className='tool-separator'; $('tools').append(divider); continue; }
  const [id,glyph,label,shortcut]=entry;
  const button=document.createElement('button');
  button.type='button'; button.className='tool'; button.dataset.tool=id;
  button.title=label+(shortcut?` (${shortcut})`:'');
  button.setAttribute('aria-label',label);
  button.innerHTML=icon(glyph)||'<i class="ico"></i>';button.append(toolNames[id]);
  button.onclick=()=>setTool(id);
  $('tools').append(button);
}
const usable=drawing=>toolDefs.filter(t=>t?.[3]&&(sharedTools.has(t[0])||drawTools.has(t[0])===drawing)).map(t=>[t[3].toLowerCase(),t[2]]);
const shortcuts=createShortcuts(localStorage,{
  structure:[...usable(false),['c','Élément C'],['n','Élément N'],['o','Élément O'],['s','Élément S'],['i','Élément I'],
    ['1','Liaison simple'],['2','Liaison double'],['3','Liaison triple']],
  draw:usable(true),mount:mountKeys
});
const shortcutScope=()=>mountMode?'mount':workMode;
keyLabel.of=(key,atelier)=>{
  if(key.length!==1||atelier==='Schémas de cours'||!atelier&&schemas?.active) return key;
  return shortcuts.label(atelier==='Structure'?'structure':atelier==='Dessin'?'draw':atelier?'mount':shortcutScope(),key);
};
installTips($);
function labelShortcuts() {
  const mark=(button,scope,key)=>{if(button) button.title=(button.title??'').replace(/ \([A-Z0-9]\)$/,'')+' ('+shortcuts.label(scope,key)+')';};
  const scope=workMode==='draw'?'draw':'structure';
  for(const button of $('tools').querySelectorAll('button')) {
    const key=toolDefs.find(t=>t?.[0]===button.dataset.tool)?.[3];
    if(key) mark(button,scope,key);
  }
  for(const button of $('bondOrders').querySelectorAll('button')) {
    const key=button.getAttribute('data-bond-order');
    if(key.length===1) mark(button,'structure',key);
  }
  mark($('structureText'),'structure','t');
  for(const [id,key] of Object.entries({mountSelect:'v',mountPan:'h',mountCallout:'t',mountFocus:'f',mountConnect:'w',mountRotate:'r',mountJunction:'j'})) mark($(id),'mount',key);
}
labelShortcuts();
const messages=createMessages(()=>{
  const sheet=schemas?.active?$('schemasWorkspace'):mountMode?$('mountStage'):$('stage'),box=node=>{const r=node.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height};};
  return sheet.getBoundingClientRect?freeArea(box(sheet),['inspector','modelPanel'].map($).filter(node=>node.getBoundingClientRect).map(box)):null;
});
function setStatus(message,kind) { $('statusText').textContent=message;messages.show(message,kind); }
const mountPanels=[
  ['toggleSymbols','symbolPanel','symbols'],
  ['toggleModels','modelPanel','models']
];
const phoneWidth=window.matchMedia?.('(max-width:699px)');
let drawer='',yielded=false,keepRight=false;
const narrow=window.matchMedia?.('(min-width:700px) and (max-width:1023px)');
const tight=()=>Boolean(narrow?.matches)&&!keepRight;
narrow?.addEventListener('change',()=>{keepRight=false;applyPreferences();});
function showDrawer(next) {
  drawer=next;
  if(next==='models'||next==='inspect') $(next==='models'?'mountModelsTab':'mountInspectTab').click();
  syncPanels();
}
phoneWidth?.addEventListener('change',()=>{showDrawer('');refreshWorkspace();});
for(const [id,key] of [['phoneSymbols','symbols'],['phoneTools','tools'],['phoneModels','models'],['phoneProps','inspect']]) {
  $(id).onclick=()=>showDrawer($(id).getAttribute('aria-expanded')==='true'?'':key);
}
function syncPanels() {
  const mobile=phoneWidth?.matches&&!schemas?.active;
  const inspect=$('mountInspectTab').getAttribute('aria-pressed')==='true';
  const right=drawer==='models'||drawer==='inspect';
  $('mountsWorkspace').dataset.tools=String(drawer==='tools');
  $('phoneSymbols').setAttribute('aria-expanded',String(drawer==='symbols'));
  $('phoneTools').setAttribute('aria-expanded',String(drawer==='tools'));
  $('phoneModels').setAttribute('aria-expanded',String(right&&!inspect));
  $('phoneProps').setAttribute('aria-expanded',String(right&&inspect));
  $('panel').setAttribute('aria-expanded',String(preferences.panel));
  for(const [button,panel,key] of mountPanels) {
    $(button).hidden=!mountMode;
    const visible=screen?.active?(key==='symbols'?screen.symbols:screen.right):mobile?(key==='symbols'?drawer==='symbols':right):preferences[key]&&!(key==='symbols'?screen?.sideOpen:yielded||tight());
    $(button).setAttribute('aria-expanded',String(visible));
    $(panel).hidden=!visible&&!(key==='symbols'&&screen?.active);
    $('mountsWorkspace').dataset[key]=String(visible);
  }
}
function focusMountSearch(symbols) {
  if(screen?.openLibrary({type:symbols?'Symboles':'Modèles',subject:mountEditor.scope()})) return;
  const panel=symbols?'symbolPanel':'modelPanel';
  if($(panel).hidden) $(symbols?'toggleSymbols':'toggleModels').click();
  if(!symbols) $('mountModelsTab').click();
  $(symbols?'mountSearch':'mountTemplateSearch').focus();
}
function applyPreferences() {
  syncPanels();
  document.documentElement.dataset.textScale=preferences.textScale;
  document.documentElement.dataset.theme=preferences.theme;
  document.documentElement.dataset.paper=preferences.paper;
  document.body.dataset.compact=preferences.compact;
  $('representationLabel').textContent={topological:'Topologique',lewis:'Lewis',developed:'Développée',semi:'Semi-développée'}[preferences.representation]??'Lewis';
  const side=screen?.active?screen.right:preferences.panel&&!yielded&&!tight();
  $('inspector').hidden=!side;
  $('panel').setAttribute('aria-pressed',String(side));
  $('workspace').classList.toggle('expanded',!side);
  $('stereoOverlay').setAttribute('aria-pressed',String(preferences.stereoLabels));
  $('grid').setAttribute('aria-pressed',String(mountMode?mountEditor.gridVisible():preferences.grid));
  $('paperGrid').style.display=preferences.grid?'':'none';
  try { localStorage.setItem(preferencesKey,JSON.stringify(preferences)); } catch {}
  schemas?.appear();
  analysisCache=null;
  schedule(true,true);
}
let chemistryModule='structure',cleanView=false,screen=null,ateliers=null,panels=null,schemasReady=null;
const workspaceNames={structure:'Structure',draw:'Dessin',chemistryMounts:'Montages de chimie',mounts:'Physique'};
function currentWorkshop() {
  if(schemas?.active) return ['Physique','Schémas de cours'];
  if(!mountMode) return ['Chimie',workMode==='draw'?'Dessin':'Structure'];
  return mountDomain==='chemistry'?['Chimie','Montages']:['Physique',physicsSections[mountEditor.scope()].name];
}
function workspaceMode() {return mountMode?(mountDomain==='chemistry'?'chemistryMounts':'mounts'):workMode;}
function openSchemas(subject) {
  openMountMode('physics');
  schemas.show();
  if(subject) schemas.domain(subject);
  refreshWorkspace();
}
function placePicture(picture) {
  setWorkMode('draw');
  const scale=Math.min(1,640/picture.w,800/picture.h),w=picture.w*scale,h=picture.h*scale;
  const p=world({x:stage.clientWidth/2,y:stage.clientHeight/2});
  const image=item('shape',p.x-w/2,p.y-h/2,{style:'image',image:picture.data,x2:p.x+w/2,y2:p.y+h/2});
  commit(()=>{doc.items.push(image);selection=new Set([image.id]);});
  setTool('select');
}
async function placeSchema() {
  try {
    const picture=await schemas.image();
    if(!safeImage(picture.data)) throw Error('Ce schéma est trop lourd pour la page Dessin. Exporte-le en SVG ou en PDF.');
    placePicture(picture);
    setStatus('Schéma posé sur la page Dessin. L’original reste modifiable dans Schémas de cours.');
  } catch(error) {showError(error);}
}
let messagePlace='';
const mixedPages=new Set();
const targetKind=()=>schemas?.active?'course':mountMode?(mountDomain==='chemistry'?'chemistryMounts':mountEditor.scope()):workMode;
function untouchedSample() {
  const sample=aspirin();
  return doc.title===sample.title&&!doc.items.length&&doc.atoms.length===sample.atoms.length&&doc.atoms.every((a,i)=>a.el===sample.atoms[i].el&&a.x===sample.atoms[i].x&&a.y===sample.atoms[i].y);
}
function closeAsk() {$('pageAsk')?.remove?.();}
function askPage() {
  closeAsk();
  const page=activePage(),kinds=kindsOf(page),target=targetKind(),key=page.id+target;
  if(!window.matchMedia||!mixesPage(kinds,target)||mixedPages.has(key)||untouchedSample()||project.pages.length>=40) return;
  const box=document.createElement('div'),text=document.createElement('span'),fresh=document.createElement('button'),stay=document.createElement('button');
  box.id='pageAsk';box.setAttribute('role','group');box.setAttribute('aria-label','Page à utiliser');
  text.setAttribute('role','status');text.textContent='« '+doc.title+' » contient déjà : '+kinds.map(k=>k.name).join(', ')+'.';
  fresh.type=stay.type='button';fresh.textContent='Nouvelle page';stay.textContent='Sur cette page';
  const back={mode:schemas?.active?'schemas':workspaceMode(),subject:mountEditor?.scope()};
  fresh.onclick=()=>{closeAsk();appendPage();returnToWorkshop(back);closeAsk();sheetNow().focus?.({preventScroll:true});};
  stay.onclick=()=>{mixedPages.add(key);closeAsk();sheetNow().focus?.({preventScroll:true});};
  box.append(text,fresh,stay);document.body.append(box);
  requestAnimationFrame(()=>{
    const sheet=(schemas?.active?$('schemasWorkspace'):sheetNow()).getBoundingClientRect();
    box.style.left=Math.round(sheet.left+sheet.width/2)+'px';box.style.top=Math.round(sheet.bottom-160)+'px';box.style.maxWidth=Math.max(200,Math.min(620,sheet.width-24))+'px';
  });
}
function answerAsk() {if($('pageAsk')) {mixedPages.add(project.active+targetKind());closeAsk();}}
function refreshWorkspace() {
  const mode=workspaceMode(),structure=mode==='structure',draw=mode==='draw';
  const physics=mode==='mounts';
  if(!physics) chemistryModule=mode;
  screen?.follow?.();
  const place=mode+(physics?mountEditor?.scope():'')+Boolean(schemas?.active);
  if(place!==messagePlace) {if(messagePlace) {messages.clear();askPage();}messagePlace=place;}
  $('chemistryModules').hidden=physics&&!ateliers?.wide;
  $('mountScope').hidden=!physics&&!ateliers?.wide;
  ateliers?.update();
  $('chemistryMode').setAttribute('aria-pressed',String(!physics));
  const tabs={structure:'structureMode',draw:'drawMode',chemistryMounts:'chemMountMode',mounts:'mountMode'};
  for(const [name,id] of Object.entries(tabs)) $(id).setAttribute('aria-pressed',String(name===mode));
  $('commands').hidden=$('stereoTools').hidden=$('representationBadge').hidden=!structure;
  $('panel').hidden=mountMode;
  syncPanels();
  for(const [id,name,other] of [['toggleSymbols','Symboles','Objets'],['toggleModels','Modèles','Réglages']]) {
    const label=$(id).lastChild;
    if(label?.nodeType===3) label.textContent=schemas?.active?other:name;
  }
  $('objectColors').hidden=mountMode;
  $('analysisTab').hidden=!structure;
  $('drawInspectorTab').hidden=!draw;
  $('chemicalLibraryLinks').hidden=$('chemicalLibraryActions').hidden=!structure;
  $('libraryHeading').textContent=draw?'Modèles de dessin':'Bibliothèque';
  stage.setAttribute('aria-label',draw?'Zone de dessin graphique':'Zone de dessin moléculaire');
  const course=Boolean(schemas?.active);
  $('mountSchemas').setAttribute('aria-pressed',String(course));
  if(mountMode) $('grid').setAttribute('aria-pressed',String(course?schemas.state.grille:mountEditor.gridVisible()));
  if(course) for(const {button} of Object.values(physicsSections)) $(button).setAttribute('aria-pressed','false');
  $('courseModels').hidden=!physics;
  if(physics) schemas?.listModels();
  const menu=$('menus'),profile=course?'schemas':mountMode?mountEditor.scope():'';
  menu.setAttribute('aria-label','Menus · '+workspaceNames[mode]);
  const key=mode+':'+profile;
  if(menu.dataset.mode!==key) {
    menu.dataset.mode=key;
    if(!mountMode) {
      switchTab(draw?'drawInspector':'analysis');
      renderCards();
    }
    refreshStudioMenus();
    schedule(true,true);
  } else schedule();
  screen?.update();
}
function setWorkMode(mode) {
  if(mode==='mounts'||mode==='chemistryMounts') {openMountMode(mode==='chemistryMounts'?'chemistry':'physics');return;}
  leaveMountMode();
  workMode=mode;
  setTool(mode==='structure'?'atom':'select');
}
function openMountMode(domain='physics',subject) {
  if(mountMode&&mountDomain===domain&&(!subject||mountEditor.scope()===subject)) return;
  schemas?.hide();
  mountMode=true;mountDomain=domain;
  selection=new Set();
  closePathArrows();
  $('workspace').hidden=true;document.body.dataset.mountMode='true';
  mountEditor.show(domain,subject);
  $('grid').setAttribute('aria-pressed',String(mountEditor.gridVisible()));
  refreshWorkspace();
}
function leaveMountMode() {
  if(!mountMode) return;
  schemas?.hide();
  mountMode=false;mountEditor.hide();
  $('workspace').hidden=false;document.body.dataset.mountMode='false';
  $('grid').setAttribute('aria-pressed',String(preferences.grid));
}
function mountDrawings() {
  const subject=mountEditor?.scope()??'electric';
  return doc.items.filter(item=>item.style==='physics'&&mountSubject(item.mount)===subject);
}
function currentMount() {
  const drawings=mountDrawings(),activeId=activeMountIds.get(mountEditor?.scope()??'electric');
  return drawings.find(item=>item.id===activeId)??drawings[0]??null;
}
function activateMount(item) {
  const domain=item.mount.domain??'physics',subject=mountSubject(item.mount);
  activeMountIds.set(subject,item.id);
  if(mountMode&&mountDomain===domain&&mountEditor.scope()===subject) mountEditor.page();
  else openMountMode(domain,subject);
}
function writeMount(data) {
  const subject=mountEditor.scope(),prior=currentMount(),box=mountBounds(data);
  if(mountDomain==='physics') data={...data,subject};
  if(!prior&&!data.nodes.length&&!data.layers?.length) return;
  commit(()=>{
    if(!data.nodes.length&&!data.layers?.length) {
      doc.items=doc.items.filter(i=>i!==prior);activeMountIds.delete(subject);return;
    }
    const before=prior?mountBounds(prior.mount):{x:0,y:0,w:1,h:1};
    const scale=prior?Math.max(.0001,Math.min(Math.abs(prior.x2-prior.x)/before.w,Math.abs(prior.y2-prior.y)/before.h)):1;
    const others=doc.items.filter(i=>i.style==='physics'&&i!==prior);
    const origin=prior?{x:Math.min(prior.x,prior.x2)-before.x*scale,y:Math.min(prior.y,prior.y2)-before.y*scale}:
      {x:others.length?Math.max(...others.map(i=>Math.max(i.x,i.x2)))+90-box.x:-300,y:-140};
    const x=origin.x+box.x*scale,y=origin.y+box.y*scale;
    const next={x,y,x2:x+box.w*scale,y2:y+box.h*scale,mount:data};
    if(prior) Object.assign(prior,next);
    else {
      const made=item('shape',x,y,{style:'physics',...next});
      doc.items.push(made);activeMountIds.set(subject,made.id);
    }
  });
}
function setTool(next) {
  placementCursor=null;
  leaveMountMode();
  closePathArrows();
  if(next!==tool) { mappingStart=null;measurement=[];continuousAtom=null;draftPath=[];draftEnd=null;contour=[];if(next!=='shape') ++imageRequest; }
  if(!sharedTools.has(next)) workMode=drawTools.has(next)?'draw':'structure';
  tool=next;
  const drawMode=workMode==='draw';
  $('workspace').dataset.mode=workMode;
  $('bondOrders').hidden=drawMode;
  $('drawRail').hidden=!drawMode;
  $('objectTools').hidden=!drawMode;
  $('atomPalette').hidden=drawMode;
  $('structureTextTools').hidden=drawMode;
  $('structureText').setAttribute('aria-pressed',String(tool==='text'));
  $('structureAtomLabel').setAttribute('aria-pressed',String(tool==='atomLabel'));
  $('periodicButton').hidden=drawMode;
  $('referenceTools').hidden=drawMode;
  for(const button of $('drawRail').querySelectorAll('button')) {
    button.setAttribute('aria-pressed',String(tool==='shape'&&button.getAttribute('data-draw-shape')===shapeStyle));
  }
  for(const button of $('bondOrders').querySelectorAll('button')) {
    button.setAttribute('aria-pressed',String(Number(button.getAttribute('data-bond-order'))===order));
  }
  for(const button of $('tools').querySelectorAll('button')) {
    const type=button.dataset.tool;
    button.hidden=!sharedTools.has(type)&&(drawTools.has(type)!==(workMode==='draw'));
    button.classList.toggle('active',type===tool);
    button.setAttribute('aria-pressed',String(button.dataset.tool===tool));
  }
  labelShortcuts();
  const step=tool==='shape'&&['polyline','polygon'].includes(shapeStyle)?
    'Clique pour ajouter des sommets · Entrée termine · Échap annule':instructions[tool];
  $('hint').textContent=$('hint').title=(tool==='shape'?shapeNames[shapeStyle]:toolNames[tool]??'')+' : '+(step??'');
  stage.style.cursor=tool==='pan'||space?'grab':tool==='select'?'default':'crosshair';
  renderOptions();
  renderAtomPalette();
  refreshWorkspace();
}
function renderOptions() {
  const values={
    charge:['increase','decrease','neutral'],stereo:['up','down','either'],ring:[3,4,5,6,7,8,'aromatic'],
    arrow:arrowStyles,fragment:Object.keys(quickFragments),measure:['distance','angle']
  }[tool];
  const options=$('options');
  options.hidden=!values; options.replaceChildren();
  if(!values) return;
  const selected={bond:order,stereo,charge:chargeAction,ring:aromatic?'aromatic':ringSize,arrow,shape:shapeStyle,fragment:fragmentStyle,measure:measureMode===2?'distance':'angle'}[tool];
  if(tool==='fragment'&&abbreviationFor(selected)&&!values.includes(selected)) values.push(selected);
  const display={...fragmentNames,distance:'Distance',angle:'Angle',rectangle:'Rectangle',ellipse:'Ellipse',line:'Ligne',bracket:'Crochets',add:'+ Doublet',subtract:'− Doublet',auto:'Automatique',hide:'Masquer',radical:'Radical •',rotatePair:'Orienter',increase:'⊕ Augmenter',decrease:'⊖ Diminuer',neutral:'Neutre',1:'Simple',2:'Double',3:'Triple',1.5:'Aromatique',up:'Coin plein',down:'Coin hachuré',either:'Ondulée',aromatic:'Aromatique',...names};
  for(const value of values) {
    const button=document.createElement('button');
    button.textContent=tool==='ring'&&typeof value==='number'?value:display[value]??value;
    button.classList.toggle('active',value===selected);
    button.setAttribute('aria-pressed',String(value===selected));
    if(tool==='ring'&&typeof value==='number') button.title=`Cycle à ${value} atomes`;
    button.onclick=()=>{
      if(tool==='stereo') stereo=value;
      if(tool==='charge') chargeAction=value;
      if(tool==='ring') { aromatic=value==='aromatic'; ringSize=aromatic?6:value; }
      if(tool==='arrow') arrow=value;
      if(tool==='fragment') {fragmentStyle=value;fragmentFold=false;}
      if(tool==='measure') { measureMode=value==='distance'?2:3;measurement=[];schedule(); }
      renderOptions();
    };
    options.append(button);
  }
  if(tool==='fragment') {
    const browse=document.createElement('button');
    browse.type='button';browse.textContent='Abréviations…';browse.onclick=()=>referenceDialog('groups');options.append(browse);
  }
  if(tool==='charge') {
    const toggle=document.createElement('button');
    toggle.type='button';
    toggle.textContent='O liés : '+(oxygenWithCharge?'activé':'désactivé');
    toggle.title='Augmenter : ajoute un O par liaison simple. Diminuer : retire un O terminal neutre accessible.';
    toggle.classList.toggle('active',oxygenWithCharge);
    toggle.setAttribute('aria-pressed',String(oxygenWithCharge));
    toggle.onclick=()=>{oxygenWithCharge=!oxygenWithCharge;renderOptions();};
    options.append(toggle);
  }
}
const commonAtoms=['C','H','N','O','F','Na','Si','P','S','Cl','K','Br','I','B'];
const families={alkali:'Alcalin',earth:'Alcalino-terreux',transition:'Métal de transition',other:'Métal du bloc p',metalloid:'Métalloïde',nonmetal:'Non-métal',halogen:'Halogène',noble:'Gaz noble',lanthanide:'Lanthanide',actinide:'Actinide'};
function chooseElement(symbol,isotope=null) {
  element=symbol;elementIsotope=isotope;
  setTool(tool==='continuous'?'continuous':'atom');
  setStatus(`${periodicBySymbol[symbol].name} (${isotope??''}${symbol}) actif`);
}
function renderAtomPalette() {
  const palette=$('atomPalette');
  const symbols=commonAtoms.includes(element)?commonAtoms:[...commonAtoms,element];
  if(Array.from(palette.children).map(button=>button.textContent).join()!==symbols.join()) {
    palette.replaceChildren(...symbols.map(symbol=>{
      const button=document.createElement('button'),entry=periodicBySymbol[symbol];
      button.type='button';button.textContent=symbol;button.dataset.element=symbol;
      button.title=`${entry.name} · Z = ${entry.z}`;
      button.setAttribute('aria-label',`${entry.name} (${symbol})`);
      button.onclick=()=>chooseElement(symbol);
      return button;
    }));
  }
  for(const button of palette.children) {
    const active=button.textContent===element&&['atom','continuous','bond'].includes(tool);
    const entry=periodicBySymbol[button.textContent];
    button.setAttribute('aria-pressed',String(active));
    button.title=`${entry.name} · Z = ${entry.z}`+(active&&elementIsotope!=null?` · Isotope ${elementIsotope}`:'');
  }
}
function formatPeriodicValue(value) {
  return value&&value!=='–'?value.replace(/(\d)\.(\d)/g,'$1,$2'):'—';
}
function openPeriodic(initial,onPick) {
  modal('Tableau périodique',`
    <label class="periodic-search">Filtrer les éléments<input type="search" id="elementSearch" autocomplete="off" placeholder="Symbole, nom ou numéro atomique"></label>
    <div class="periodic-scroll"><div class="periodic-grid" id="periodicGrid" role="group" aria-label="Les 118 éléments"></div></div>
    <div class="periodic-controls">
      <div id="periodicTabs" role="group" aria-label="Données de l’élément"></div>
      <div id="hydrogenIsotopes" role="group" aria-label="Isotopes de l’hydrogène"></div>
    </div>
    <section class="element-details" id="elementDetails" aria-label="Propriétés de l’élément"></section>
    <p class="muted periodic-note">[ ] Nombre de masse d’un isotope de référence · ( ) Valeur estimée · — Donnée indisponible</p>`,null);
  const dialog=$('dialog'),grid=$('periodicGrid'),details=$('elementDetails'),search=$('elementSearch');
  dialog.classList.add('periodic-dialog');
  const normalize=value=>value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
  const states={solid:'Solide',liquid:'Liquide',gas:'Gaz','unknown phase':'Inconnu'};
  const origins={primordial:'Primordial',synthetic:'Synthétique','from decay':'Issu d’une désintégration'};
  let tab='general',previewElement=periodicBySymbol[initial];
  const tabs=Object.entries({general:'Général',nmr:'RMN',mass:'Masse',colors:'Coloration'}).map(([id,label])=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=label;button.setAttribute('aria-pressed',String(tab===id));
    button.onclick=()=>{
      tab=id;
      for(const entry of tabs) entry.button.setAttribute('aria-pressed',String(entry.id===tab));
      preview(previewElement);
    };
    $('periodicTabs').append(button);return {id,button};
  });
  const pick=(symbol,mass=null)=>{dialog.close();onPick(symbol,mass);};
  for(const [label,mass] of [['D',2],['T',3]]) {
    const button=document.createElement('button');
    button.type='button';button.textContent=label;
    button.title=mass===2?'Deutérium · ²H':'Tritium · ³H';
    button.setAttribute('aria-label',button.title);
    button.onclick=()=>pick('H',mass);
    $('hydrogenIsotopes').append(button);
  }
  function preview(e) {
    previewElement=e;
    const heading=document.createElement('h3');
    heading.textContent=`${e.symbol} · ${e.name}`;
    if(tab==='mass'||tab==='nmr') {
      const rows=(isotopeReference[e.symbol]??[]).filter(row=>tab==='mass'||row[3]);
      const table=document.createElement('table'),head=document.createElement('thead'),body=document.createElement('tbody');
      table.className='dialog-table';
      const headers=tab==='mass'?['Isotope','Fraction naturelle','Masse isotopique (Da)']:
        ['Isotope','Fraction naturelle','Spin I','γ (10⁷ rad·s⁻¹·T⁻¹)','Q (barn)','Réceptivité / ¹³C'];
      const headRow=document.createElement('tr');
      for(const label of headers) {
        const th=document.createElement('th');th.textContent=label;th.scope='col';headRow.append(th);
      }
      head.append(headRow);
      for(const [a,f,m,spin,gamma,q,receptivity] of rows) {
        const row=document.createElement('tr');
        const values=tab==='mass'?[f,m]:[f,spin,gamma,q,receptivity];
        const cell=document.createElement('td'),button=document.createElement('button');
        button.type='button';button.textContent=a+e.symbol;button.title='Insérer cet isotope';
        button.onclick=()=>pick(e.symbol,a);cell.append(button);row.append(cell);
        for(const value of values) {
          const td=document.createElement('td');
          td.textContent=formatPeriodicValue(value?.replace(/\^\{(-?\d+)\}/g,(_,n)=>n.replace(/./g,d=>d==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[d])));
          row.append(td);
        }
        body.append(row);
      }
      table.append(head,body);
      const note=document.createElement('p');note.className='muted';
      note.textContent=rows.length?(tab==='mass'?'Fractions représentatives CIAAW · Masses isotopiques NIST.':'Données nucléaires de référence pour les isotopes disponibles.'):'Aucune donnée isotopique de ce type dans la table locale.';
      details.replaceChildren(heading,...(rows.length?[table]:[]),note);
      return;
    }
    if(tab==='colors') {
      const buttons=Object.entries({family:'Famille',phase:'État physique',metal:'Métaux et non-métaux',isotope:'Isotope de référence',none:'Sans couleur'})
        .map(([key,label])=>{
        const button=document.createElement('button');
        button.type='button';button.textContent=label;
        button.setAttribute('aria-pressed',String(key===(grid.dataset.coloring??'family')));
        button.onclick=()=>{grid.dataset.coloring=key;preview(e);};return button;
      });
      details.replaceChildren(heading,...buttons);
      return;
    }
    const list=document.createElement('dl');
    const radioactive=e.mass.startsWith('[');
    for(const [name,value] of [
      ['Numéro atomique',e.z],['Famille',families[e.family]],['Période',e.period],['Groupe',e.group??'—'],['Bloc',e.block],['Configuration électronique',e.configuration],
      [radioactive?'Isotope de référence':'Masse atomique (Da)',formatPeriodicValue(e.mass)],
      ['Électronégativité (Pauling)',formatPeriodicValue(e.en)],['État à 25 °C',states[e.phase]??'—'],
      ['Masse volumique (g·cm⁻³)',formatPeriodicValue(e.density)],['Fusion (K)',formatPeriodicValue(e.melt)],
      ['Ébullition (K)',formatPeriodicValue(e.boil)],['Chaleur massique (J·g⁻¹·K⁻¹)',formatPeriodicValue(e.heat)],
      ['Abondance crustale (mg·kg⁻¹)',formatPeriodicValue(e.abundance)],['Origine',origins[e.origin]??'—']
    ]) {
      const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=name;dd.textContent=value;row.append(dt,dd);list.append(row);
    }
    details.replaceChildren(heading,list);
  }
  for(let group=1;group<=18;group++) {
    const marker=document.createElement('span');
    marker.className='periodic-series';marker.textContent=group;
    marker.style.gridArea=`1 / ${group}`;grid.append(marker);
  }
  for(const period of [6,7]) {
    const label=document.createElement('span');
    label.className='periodic-series';label.textContent=period===6?'57–71':'89–103';
    label.style.gridArea=`${period+1} / 3`;grid.append(label);
  }
  const tiles=periodicElements.map(entry=>{
    const button=document.createElement('button'),number=document.createElement('small'),symbol=document.createElement('strong');
    button.type='button';button.dataset.family=entry.family;button.dataset.element=entry.symbol;
    button.dataset.phase=entry.phase;
    button.dataset.reference=String(entry.mass.startsWith('['));
    button.dataset.metal=String(['alkali','earth','transition','other','lanthanide','actinide'].includes(entry.family));
    button.style.gridArea=`${entry.row+1} / ${entry.column}`;
    button.setAttribute('aria-label',`${entry.z} · ${entry.name} (${entry.symbol})`);
    button.setAttribute('aria-pressed',String(entry.symbol===initial));
    number.textContent=entry.z;symbol.textContent=entry.symbol;button.append(number,symbol);
    button.onpointerenter=button.onfocus=()=>preview(entry);
    button.onclick=()=>pick(entry.symbol);
    grid.append(button);
    return {entry,button};
  });
  const matches=()=>{
    const query=normalize(search.value.trim());
    return tiles.filter(({entry})=>!query||[entry.symbol,entry.name,entry.englishName,String(entry.z)].some(term=>/^\d+$/.test(query)?term===query:normalize(term).includes(query)));
  };
  search.oninput=()=>{
    const active=new Set(matches());
    for(const tile of tiles) tile.button.disabled=!active.has(tile);
    if(active.size) preview(active.values().next().value.entry);
    else details.textContent='Aucun élément correspondant.';
  };
  search.onkeydown=e=>{
    if(e.key!=='Enter') return;
    e.preventDefault();
    const found=matches();
    const exact=found.find(({entry})=>normalize(entry.symbol)===normalize(search.value.trim()));
    (exact??(found.length===1?found[0]:null))?.button.click();
  };
  preview(periodicBySymbol[initial]);
  search.focus();
}
$('periodicButton').onclick=()=>openPeriodic(element,chooseElement);
function chooseBondOrder(value) {
  order=value;
  setTool(['atom','continuous','bond'].includes(tool)?tool:'bond');
}
let rulerKey='';
function renderRulers() {
  const {clientWidth:w,clientHeight:h}=stage;
  const key=[w,h,view.x,view.y,view.k].join();
  if(key===rulerKey) return;
  rulerKey=key;
  for(const [id,length,origin,horizontal] of [['rulerX',w,view.x,true],['rulerY',h,view.y,false]]) {
    const step=[1,2,5,10,20,50,100].find(mm=>mm*96/25.4*view.k>=5)??100;
    const px=step*96/25.4*view.k, marks=document.createDocumentFragment();
    for(let i=Math.ceil(-origin/px);i<=Math.floor((length-origin)/px);i++) {
      const t=origin+px*i,major=i%5===0;
      marks.append(horizontal?svg('line',{x1:t,y1:18,x2:t,y2:major?7:13}):
        svg('line',{x1:23,y1:t,x2:major?15:19,y2:t}));
      if(major) marks.append(horizontal?svg('text',{x:t+2,y:9},String(i*step)):
        svg('text',{x:2,y:t+9},String(i*step)));
    }
    $(id).replaceChildren(marks);
  }
}
function schedule(sceneChanged=false,details=false) {
  dirtyScene ||= sceneChanged;
  dirtyDetails ||= details;
  if(!frame) frame=requestAnimationFrame(render);
}
function paintOpts() {
  const dark=preferences.paper==='dark';
  return {ink:dark?'#e7f5ee':'#19293b',paper:dark?'#182522':'#ffffff',dark,interactive:true,
    autoPairs:preferences.autoPairs,representation:preferences.representation,
    chargeStyle:preferences.chargeStyle,electronStyle:'line',electronSize:preferences.electronSize,
    electronGap:preferences.electronGap,electronDistance:preferences.electronDistance,stereoLabels:workMode==='structure'&&preferences.stereoLabels,
    monochrome:preferences.monochrome};
}
function render() {
  frame=0;
  $('view').setAttribute('transform',`translate(${view.x} ${view.y}) scale(${view.k})`);
  $('zoomLevel').textContent=Math.round(view.k*100)+' %';
  const pattern=$('gridPattern');
  const spacing=24*view.k;
  const step=Math.max(12,spacing);
  pattern.setAttribute('width',step); pattern.setAttribute('height',step);
  pattern.setAttribute('x',view.x%step); pattern.setAttribute('y',view.y%step);
  if(dirtyScene) {
    paint(scene,doc,paintOpts());
    renderPageGuide();
    dirtyScene=false;
  }
  renderOverlay();
  $('objectColors').classList.toggle('idle',!selection.size);
  renderRulers();
  if(dirtyDetails) { renderDetails(); dirtyDetails=false; }
  screen?.update();objectBar.update();
}

let analysisCache;
function activeMolecule() {
  if(!selection.size) return doc;
  const selectedAtoms=new Set(doc.atoms.filter(a=>selection.has(a.id)).map(a=>a.id));
  for(const b of doc.bonds) if(selection.has(b.id)) { selectedAtoms.add(b.a); selectedAtoms.add(b.b); }
  if(!selectedAtoms.size) return doc;
  const parts=compiledParts();
  const ids=new Set(parts.filter(p=>p.atoms.some(a=>selectedAtoms.has(a.id))).flatMap(p=>p.atoms.map(a=>a.id)));
  return {...doc,atoms:doc.atoms.filter(a=>ids.has(a.id)),bonds:doc.bonds.filter(b=>ids.has(b.a)&&ids.has(b.b))};
}
let cachedParts=null;
function compiledParts() { return cachedParts??=components(doc); }
function metric(label,value) {
  const row=document.createElement('div'); row.className='metric';
  const k=document.createElement('span'); k.textContent=label;
  const v=document.createElement('b'); v.textContent=value;
  row.append(k,v); return row;
}
const drawingInspector=inspectorPanel($('drawingGroupInspector'),{
  read:()=>doc,selection:()=>selection,
  scope:()=>!mountMode&&!cleanView&&preferences.panel&&currentTab!=='templates'?workMode:null,
  preview:next=>paint(scene,next,paintOpts()),
  restore:()=>paint(scene,doc,paintOpts()),
  apply:next=>{validateDoc(next);commit(()=>{doc=next;});},status:setStatus
});
function renderDetails() {
  drawingInspector.refresh();
  $('undo').disabled=!journal.next(false);
  $('redo').disabled=!journal.next(true);
  if(schemas?.active) {$('counts').textContent=schemas.state.objets+' objet(s)';return;}
  if(mountMode) {
    const {nodes,links}=currentMount()?.mount??blankMount(mountDomain);
    $('counts').textContent=nodes.length+' élément(s) · '+links.length+' liaison(s)';
    return;
  }
  if(workMode==='draw') {
    $('counts').textContent=doc.items.length+' objet(s) graphique(s)';
    if(preferences.panel&&currentTab==='drawInspector') renderDrawInspector();
    return;
  }
  $('counts').textContent=`${doc.atoms.length} atome${doc.atoms.length===1?'':'s'} · ${doc.bonds.length} liaison${doc.bonds.length===1?'':'s'} · ${doc.items.length} annotation${doc.items.length===1?'':'s'}`;
  if(!preferences.panel || currentTab!=='analysis') return;
  if(!analysisCache) {
    const part=activeMolecule(); analysisCache={a:detailedAnalysis(part),has:part.atoms.length>0,selected:part!==doc};
  }
  const {a,has,selected}=analysisCache;
  const check=document.createElement('div'); check.className='check'+(a.issues.length?' warn':'');
  check.innerHTML=icon(a.issues.length?'warning':'check');
  const checkText=document.createElement('span');
  checkText.textContent=!has?'Aucune structure à analyser':a.issues.length?`Valence dépassée pour ${a.issues.length} atome(s)`:'Valences usuelles compatibles';
  const unknown=activeMolecule().atoms.filter(a=>!modeledValences.has(a.el));
  if(unknown.length) {
    check.className='check warn';
    checkText.textContent=(a.issues.length?checkText.textContent+' · ':'')+'Valence non évaluée pour '+[...new Set(unknown.map(a=>a.el))].join(', ');
  }
  check.title=a.issues.slice(0,12).join('\n');
  if(doc.nmrLinks?.length){
    const live=new Set(doc.atoms.map(z=>z.id));
    if(doc.nmrLinks.some(p=>p.sites.some(id=>!live.has(id)))){
      check.className='check warn';checkText.textContent+=' · Attribution RMN 2D à revoir (site supprimé)';
    }
  }
  check.append(checkText);
  $('summary').replaceChildren(check);
  const formula=a.formula.replace(/\d/g,c=>'₀₁₂₃₄₅₆₇₈₉'[c]);
  $('structureFacts').replaceChildren(...[
    ['Formule brute',formula||'—'],['Masse molaire',has?a.mass.toLocaleString('fr-FR',{minimumFractionDigits:4,maximumFractionDigits:4})+' g·mol⁻¹':'—'],
  ].map(([label,value])=>metric(label,value)));
  $('properties').replaceChildren(...[
    ['Base de masse',a.massNote],['Masse monoisotopique',has&&a.exactMass!=null?a.exactMass.toFixed(5)+' Da':'—'],
    ['Indice d’insaturation',a.dbe??'—'],['Charge formelle',has?(a.charge>0?'+':'')+a.charge:'—'],['Cycles indépendants',has?a.cycles:'—'],
    ['Composants moléculaires',has?a.groups:'—']
  ].map(([label,value])=>metric(label,value)));
  if(selected) $('structureFacts').prepend(metric('Portée','Sélection'));
  $('composition').replaceChildren(
    ...a.composition.map(e=>metric(e.el,`${e.n} · ${e.massPercent.toFixed(2)} % m/m`)),
    ...a.groupsFound.map(e=>metric(e.name,String(e.ids.length))));
  for(const name of ['Organomagnésien','Ester','Anhydride']) if(a.groupsFound.some(e=>e.name===name)){
    const link=document.createElement('button');link.textContent='Banque de réactions · '+name;link.title='Ouvrir la banque de réactions sur '+name;
    link.onclick=()=>organicDialog(name);$('composition').append(link);
  }
  $('compositionDetails').hidden=!has;
  renderSpectrum(has?a:null);
  renderSelection();
}
function graphicItemCommands(i) {
  const commands=[],add=(caption,action)=>commands.push([caption,action]);
  if(i?.type==='node'||i?.type==='text') add('Modifier le texte',()=>editLabels(i,i.type));
  if(i?.type==='shape') {
    if(i.style==='laneplate') {
      add(i.plate.kind==='tlc'?'Modifier la plaque CCM':'Modifier le gel',()=>lanePlateDialog(i.plate.kind,i));
      add('Exporter les positions en CSV',()=>exportLanePlate(i.plate));
      if(i.plate.kind==='gel') add('Étalonner le gel',()=>gelCalibrationDialog(i.plate));
    }
    if(['textbox','callout','table'].includes(i.style)) add('Modifier le contenu',()=>editGraphicContent(i));
    if(i.style==='physics') add('Ouvrir le montage',()=>activateMount(i));
    else if(i.style!=='laneplate') add('Style graphique',graphicStyle);
  }
  if(i?.type==='arrow') {
    if(['curved','fishhook'].includes(i.style)) {
      add('Courbure et attaches',()=>editCurve(i));
    }
    add('Conditions de réaction',()=>editArrow(i));
    add('Inverser le sens',()=>commit(()=>{[i.x,i.x2]=[i.x2,i.x];[i.y,i.y2]=[i.y2,i.y];[i.startRef,i.endRef]=[i.endRef,i.startRef];if(hasCurve(i)) i.curve=-(i.curve??.45);}));
    add('Style suivant',()=>commit(()=>{i.style=arrowStyles[(arrowStyles.indexOf(i.style)+1)%arrowStyles.length];}));
  }
  return commands;
}
function renderDrawInspector() {
  const panel=$('drawInspectorContent'),selected=graphicSelection(),target=selected[0];
  panel.replaceChildren();
  if(!target) {
    const hint=document.createElement('p');hint.className='muted';
    hint.textContent='Sélectionne un tracé, un texte ou une forme pour accéder à ses réglages.';
    panel.append(hint);return;
  }
  panel.append(metric('Sélection',String(selected.length)));
  if(selected.length===1) panel.append(metric('Type',shapeNames[target.style]??
    ({text:'Texte',node:'Nœud',arrow:'Flèche',plus:'Séparateur'})[target.type]??'Schéma'));
  const actions=document.createElement('div');actions.className='small-actions';
  const options=selected.length===1?graphicItemCommands(target):[['Style graphique',graphicStyle]];
  options.push(['Rotation…',rotateSelectionDialog]);
  if(!options.length) options.push(['Style graphique',graphicStyle]);
  if(selected.length===1&&target.type==='shape'&&arrowableShapes.includes(target.style)) options.push(['Pointes de flèche',editPathArrowSelection]);
  for(const [caption,action] of options) {
    const button=document.createElement('button');button.type='button';button.textContent=caption;button.onclick=action;actions.append(button);
  }
  panel.append(actions);
}
function renderSpectrum(a) {
  const h=nmr==='H',limit=h?12:220,step=h?2.4:44;
  const scope=svg('svg',{class:'scope',viewBox:'0 0 252 92',role:'img','aria-label':`Spectre indicatif ${h?'proton':'carbone 13'}`});
  for(let i=0;i<6;i++) {
    const x=14+i*43;
    scope.append(svg('line',{x1:x,y1:13,x2:x,y2:68,stroke:'var(--edge)'}));
    scope.append(svg('text',{x,y:83,'text-anchor':'middle',fill:'var(--muted)','font-size':9},String(Math.round((limit-i*step)*10)/10)));
  }
  scope.append(svg('line',{x1:14,y1:68,x2:235,y2:68,stroke:'var(--dim)'}));
  scope.append(svg('text',{x:239,y:31,fill:'var(--muted)','font-size':8,'text-anchor':'end'},'ppm'));
  const peaks=new Map();
  for(const [ppm,n] of (h?a?.hPeaks:a?.cPeaks)??[]) peaks.set(ppm,(peaks.get(ppm)??0)+n);
  const max=Math.max(1,...peaks.values());
  for(const [ppm,n] of peaks) {
    const x=14+(1-ppm/limit)*215,y=66-48*n/max;
    const line=svg('line',{x1:x,y1:68,x2:x,y2:y,stroke:'var(--accent)','stroke-width':2});
    line.append(svg('title',{},`${ppm.toLocaleString('fr-FR')} ppm`)); scope.append(line);
  }
  const p=document.createElement('p'); p.className='muted';
  p.textContent=peaks.size?'Profil estimé · hauteur relative selon le nombre de noyaux. Aucun multiplet déduit.':'Aucun signal estimé pour ce noyau.';
  $('spectrum').replaceChildren(scope,p);
  if(peaks.size) {
    const save=document.createElement('button');
    save.type='button';save.textContent='Exporter la RMN estimée';save.title='Télécharger les déplacements estimés';
    save.onclick=()=>download([['Provenance','Noyau','Déplacement (ppm)','Nombre de noyaux'],
      ...Array.from(peaks,([ppm,count])=>['Estimation RMN',h?'¹H':'¹³C',ppm,count])]
      .map(row=>row.join(';')).join('\n'),'csv','text/csv;charset=utf-8');
    $('spectrum').append(save);
  }
}
function switchTab(tab) {
  currentTab=tab;
  for(const b of document.querySelectorAll('[data-tab]')) {
    const active=b.dataset.tab===tab;
    b.classList.toggle('active',active); b.setAttribute('aria-pressed',String(active)); $(b.dataset.tab).hidden=!active;
  }
  schedule(false,true);
}
for(const button of document.querySelectorAll('[data-tab]')) button.onclick=()=>switchTab(button.dataset.tab);
for(const button of document.querySelectorAll('[data-nmr]')) button.onclick=()=>{
  nmr=button.dataset.nmr;
  for(const b of document.querySelectorAll('[data-nmr]')) {
    b.classList.toggle('active',b===button); b.setAttribute('aria-pressed',String(b===button));
  }
  schedule(false,true);
};
function renderCards() {
  screen?.library?.changed();
  const search=$('templateSearch').value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
  const cards=$('cards'); cards.replaceChildren();
  const personal=catalog.map(entry=>[entry.name,entry.tags.join(' · '),()=>entry.document]);
  let skipped=0;
  for(const [label,description,create] of [...personal,...templates]) {
    const sample=create(),drawing=workMode==='draw';
    if(drawing?!sample.items.length:!sample.atoms.length&&!sample.items.some(i=>i.type==='node')) continue;
    const searchable=`${label} ${description} ${search&&!drawing?detailedAnalysis(sample).formula:''}`;
    if(!searchable.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').includes(search)) continue;
    if(queryPattern&&!drawing) {
      try { if(!matchGraph(queryPattern,sample,queryExact)) continue; }
      catch { skipped++;continue; }
    }
    const button=document.createElement('button'); button.className='card'; button.title=description;
    const b=getBounds(sample,7),thumbnail=svg('svg',{viewBox:`${b.x} ${b.y} ${b.w} ${b.h}`,'aria-hidden':'true'});
    paint(thumbnail,sample,{ink:'currentColor',paper:'transparent',dark:preferences.theme==='dark'});
    button.append(thumbnail,document.createTextNode(label)); button.onclick=()=>{template=create;setTool('template');setStatus(label+' prêt à insérer'); if(innerWidth<=680) {preferences.panel=false;applyPreferences();} };
    cards.append(button);
  }
  if(!cards.children.length) cards.textContent='Aucun modèle correspondant.';
  if(skipped) setStatus(`${skipped} modèle(s) hors limites pour cette recherche.`);
}
$('templateSearch').addEventListener('input',renderCards);
function guardDraft(dialog,form,editable) {
  const snapshot=()=>JSON.stringify(Array.from(form.querySelectorAll('input,textarea,select'),field=>{
    if(field.type==='checkbox'||field.type==='radio') return [field.name,field.checked];
    if(field.multiple&&field.options) return [field.name,Array.from(field.selectedOptions,o=>o.value)];
    return [field.name,field.value,field.validity?.badInput];
  }));
  let initial;
  const guard=event=>{
    if(initial!==undefined&&snapshot()!==initial&&!window.confirm('Abandonner les modifications non validées ?')) event.preventDefault();
  };
  dialog.oncancel=guard;
  if(editable) Promise.resolve().then(()=>{
    if(dialog.open&&dialog.oncancel===guard) initial=snapshot();
  });
  return guard;
}
function modal(title,body,action,confirm='Valider') {
  const dialog=$('dialog');
  dialog.classList.remove('periodic-dialog','stereo-dialog','chemistry-dialog');
  $('dialogTitle').textContent=commandName(title); $('dialogBody').innerHTML=body;
  const cancel=$('dialogForm').querySelector('footer button[value=cancel]');
  if(cancel) cancel.textContent=action?'Annuler':'Fermer';
  $('confirm').textContent=confirm; $('confirm').hidden=!action;
  const guard=guardDraft(dialog,$('dialogForm'),action);
  $('dialogForm').onsubmit=e=>{
    if(e.submitter?.value!=='ok') {guard(e);return;}
    e.preventDefault();
    try {
      $('dialogBody').querySelector('.form-error')?.remove();
      if(action(new FormData(e.currentTarget))!==false) dialog.close();
    }
    catch(error) {
      let p=$('dialogBody').querySelector('.form-error');
      if(!p) { p=document.createElement('p'); p.className='form-error'; p.setAttribute('role','alert'); $('dialogBody').append(p); }
      p.textContent=error.message;
    }
  };
  if(!dialog.open) dialog.showModal();
}
function editArrow(target) {
  modal('Conditions de réaction','<label>Au-dessus<input name="top" maxlength="240" placeholder="Réactifs, catalyseur"></label><label>Au-dessous<input name="below" maxlength="240" placeholder="Solvant, température ou durée"></label>',data=>{
    commit(()=>{target.text=data.get('top').trim();target.textBelow=data.get('below').trim();});
  });
  const form=$('dialogForm');
  form.elements.top.value=target.text??'';
  form.elements.below.value=target.textBelow??'';
}
function editAtomLabel(a) {
  if(a.abbreviation) {setStatus('Déplie le groupe pour modifier le symbole de cet atome.');return;}
  modal('Symbole affiché de l’atome',`<label>Texte à afficher<input name="label" maxlength="${atomLabelLimit}" placeholder="${a.el}"></label>
    <p class="muted">L’élément chimique reste ${a.el}. Efface le texte pour rétablir son affichage habituel.</p>`,data=>{
    const label=String(data.get('label')??'').trim();
    if(label.length>atomLabelLimit||/[\x00-\x1f]/.test(label)) throw Error('Saisis un texte court sur une seule ligne.');
    if(label===(a.displayLabel??'')) return;
    commit(()=>{if(label) a.displayLabel=label;else delete a.displayLabel;});
  },'Appliquer');
  const input=$('dialogBody').querySelector('input');
  if(input) {input.value=a.displayLabel??'';input.select();}
}
function editFreeText(target,p) {
  modal(target?'Modifier le texte':'Ajouter du texte',`<label>Texte<textarea name="text" rows="5" maxlength="2400" required></textarea></label>
    <div class="text-editor-style">
      <label>Police<select name="font">${graphicsFonts.map(font=>`<option value="${font}">${font==='monospace'?'Chasse fixe':font}</option>`).join('')}</select></label>
      <label>Taille<input name="size" type="number" min="8" max="60" step="any" value="15" required></label>
    </div>
    <div class="text-editor-style">
      <label class="toggle"><input name="bold" type="checkbox"> Gras</label>
      <label class="toggle"><input name="italic" type="checkbox"> Italique</label>
      <label class="toggle"><input name="underline" type="checkbox"> Souligné</label>
    </div>`,data=>{
    const text=String(data.get('text')??'').trim(),textSize=Number(data.get('size'));
    const font=data.get('font');
    if(!text||text.length>2400) throw Error('Saisis un texte de 1 à 2 400 caractères.');
    if(!Number.isFinite(textSize)||textSize<8||textSize>60||!graphicsFonts.includes(font)) throw Error('Vérifie la police et la taille (8 à 60).');
    const changes={text,textSize,font,bold:data.has('bold'),italic:data.has('italic'),underline:data.has('underline')};
    commit(()=>{
      if(target) Object.assign(target,changes);
      else {
        const annotation=item('text',p.x,p.y,changes);
        doc.items.push(annotation);selection=new Set([annotation.id]);
      }
    });
  },target?'Appliquer':'Insérer');
  const body=$('dialogBody'),text=body.querySelector('textarea'),controls=$('dialogForm').elements;
  if(text) {text.value=target?.text??'';text.focus();}
  if(controls&&target) {
    controls.font.value=target.font??'Arial';controls.size.value=target.textSize??15;
    for(const style of ['bold','italic','underline']) controls[style].checked=!!target[style];
  }
}
function editLabels(target,type,p) {
  if(type==='text') {editFreeText(target,p);return;}
  modal(type==='node'?'Nœud biologique':'Étiquette','<label>Texte<input name="text" maxlength="240" required></label>',data=>{
    const text=data.get('text').trim();
    if(!text) throw Error('Saisis un texte.');
    commit(()=>{ if(target) target.text=text; else doc.items.push(item(type,p.x,p.y,{text})); });
  });
  const input=$('dialogBody').querySelector('input'); input.value=target?.text??''; input.select();
}
function batchCarbons(){
  const connected=new Set(doc.bonds.flatMap(b=>[b.a,b.b]));
  const folded=abbreviationView(doc).hidden;
  return doc.atoms.filter(a=>selection.has(a.id)&&a.el==='C'&&connected.has(a.id)&&!a.isotope&&!a.displayLabel&&!a.abbreviation&&!folded.has(a.id));
}
$('carbonMode').onchange=()=>{
  const mode=$('carbonMode').value,atoms=batchCarbons();
  if(!atoms.length||mode==='mixed') return;
  commit(()=>{for(const a of atoms) {
    if(mode==='auto') delete a.showCarbon;else a.showCarbon=mode==='show';
  }});
};
function renderSelection() {
  const carbons=selection.size?batchCarbons():[];
  $('carbonBatch').hidden=carbons.length===0;
  if(carbons.length){
    const modes=new Set(carbons.map(a=>a.showCarbon===undefined?'auto':a.showCarbon?'show':'hide'));
    $('carbonMode').value=modes.size===1?[...modes][0]:'mixed';
  }
  const panel=$('selection');
  if(selection.size!==1) { panel.hidden=true; return; }
  const id=[...selection][0],a=doc.atoms.find(v=>v.id===id),b=doc.bonds.find(v=>v.id===id),i=doc.items.find(v=>v.id===id);
  if(!a&&!b&&!i) { panel.hidden=true; return; }
  panel.hidden=false;
  panel.innerHTML='<h3>Objet sélectionné</h3>';
  if(a) {
    panel.insertAdjacentHTML('beforeend',`<label>Élément<button type="button" id="selectedEl"></button></label><label>Charge formelle<input id="selectedCharge" type="number" step="1" min="-15" max="15"></label><label>Isotope (nombre de masse)<input id="selectedIsotope" type="number" min="1" max="999" placeholder="Naturel"></label><label>Hydrogènes associés<input id="selectedH" type="number" min="0" max="9" placeholder="Automatique"></label><label>Doublets non liants<input id="selectedPairs" type="number" min="0" max="6" placeholder="Automatique"></label><div class="small-actions"><button type="button" id="resetPairs">Rétablir le calcul des doublets</button></div><label>Électrons célibataires<input id="selectedRadical" type="number" min="0" max="2"></label><label>Numéro de correspondance<input id="selectedMap" type="number" min="1" max="999" placeholder="Aucun"></label>`);
    const labelButton=document.createElement('button');
    labelButton.type='button';labelButton.textContent=a.displayLabel?'Symbole affiché · '+a.displayLabel:'Modifier le symbole affiché';
    labelButton.onclick=()=>editAtomLabel(a);panel.append(labelButton);
    $('selectedEl').textContent=`${a.el} · ${periodicBySymbol[a.el].name}`; $('selectedCharge').value=a.charge; $('selectedIsotope').value=a.isotope??''; $('selectedH').value=a.h??'';
    $('selectedPairs').value=a.lonePairs??'';
    const state=lewisState(a,graph(doc).adj.get(a.id));
    $('selectedPairs').placeholder=state.reason?'Non déterminé':'Auto · '+state.pairs;
    const hint=document.createElement('p');
    hint.className='muted';
    hint.textContent=state.reason?state.reason+' Saisie manuelle possible.':
      'Calcul local · '+state.pairs+' doublet(s), '+state.radicals+' célibataire(s)'+(state.vacancy?' · lacune':'')+
      (a.lonePairs!=null&&a.lonePairs!==state.pairs?' · valeur manuelle différente du calcul.':'');
    panel.append(hint);
    $('selectedRadical').value=a.radical??0; $('selectedMap').value=a.map??'';
    $('resetPairs').onclick=()=>commit(()=>{a.lonePairs=null;a.pairAngles=null;});
    $('selectedEl').onclick=()=>openPeriodic(a.el,(symbol,isotope)=>{if(symbol!==a.el||isotope!==(a.isotope??null)) commit(()=>replaceElement(a,symbol,isotope));});
    for(const [input,key,min,max] of [['selectedCharge','charge',-15,15],['selectedIsotope','isotope',1,999],['selectedH','h',0,9],['selectedPairs','lonePairs',0,6],['selectedRadical','radical',0,2],['selectedMap','map',1,999]]) {
      $(input).onchange=e=>{
        const value=e.target.value===''?(['charge','radical'].includes(key)?0:null):Number(e.target.value);
        if(value!==null&&(!Number.isInteger(value)||value<min||value>max)) { e.target.value=a[key]??'';setStatus('Valeur hors limites');return; }
        commit(()=>{a[key]=value;if(key==='lonePairs') a.pairAngles=null;});
      };
    }
  } else {
    const wrap=document.createElement('div'); wrap.className='small-actions'; panel.append(wrap);
    const add=(label,action)=>{const button=document.createElement('button');button.textContent=label;button.onclick=action;wrap.append(button);};
    if(b) {
      add('Retourner la liaison',()=>reverseBond(b));
      add('Ordre suivant',()=>cycleBond(b));
      const first=doc.atoms.find(a=>a.id===b.a),last=doc.atoms.find(a=>a.id===b.b);
      const dx=last.x-first.x,dy=last.y-first.y;
      wrap.append(metric('Longueur dans le dessin',Math.hypot(dx,dy).toFixed(2)),metric('Angle du trait',(Math.atan2(dy,dx)*180/Math.PI).toFixed(1)+'°'));
      add('Apparence de liaison',()=>bondStyleDialog(b));
      if(b.order===2) {
        if(b.ezUnspecified) add('Lire E/Z d’après le dessin',()=>commit(()=>{delete b.ezUnspecified;}));
        else add('Marquer E/Z indéterminé',()=>commit(()=>{b.ezUnspecified=true;}));
      }
    }
    if(i?.type==='shape'&&i.style==='contact') wrap.append(metric('Interaction',contactKinds[i.contactKind]));
    for(const [caption,action] of graphicItemCommands(i)) add(caption,action);
    add('Supprimer',removeSelection);
  }
}
function activePage() { return project.pages.find(page=>page.id===project.active); }
function autosave(replaceDamaged=false) {
  clearTimeout(saveTimer);
  schemas?.flush();
  activePage().document=doc;
  try {
    if(!localProject) throw Error('Stockage indisponible.');
    localProject.save(project,replaceDamaged===true);
    $('saved').innerHTML=storageKey===projectKey?'<i></i> Conservé dans ce navigateur':'<i></i> Copie conservée dans ce navigateur';
    $('storageWarning').hidden=true;
    if(images.busy) imagesToSave=true;
    return true;
  } catch(error) {
    if(images.busy) {imagesToSave=true;$('saved').innerHTML='<i></i> Rangement des images…';return false;}
    storageWarning(error.name==='QuotaExceededError'?'Espace local insuffisant.':error.message);
    return false;
  }
}
let imagesToSave=false;
images.onReady(()=>{if(imagesToSave) {imagesToSave=false;clearTimeout(saveTimer);saveTimer=setTimeout(autosave,60);}});
if(typeof indexedDB!=='undefined') setTimeout(()=>images.tidy().catch(()=>{}),20000);
function changed() {
  drawingInspector.clear();
  const valid=new Set([...doc.atoms,...doc.bonds,...doc.items].map(x=>x.id));
  selection=new Set([...selection].filter(id=>valid.has(id)));
  mappingStart=valid.has(mappingStart)?mappingStart:null;
  measurement=measurement.filter(id=>valid.has(id));
  analysisCache=null; cachedParts=null;
  activePage().document=doc;
  $('title').value=doc.title;
  renderPageTabs();
  clearTimeout(saveTimer); saveTimer=setTimeout(autosave,260);
  schedule(true,true);
  mountEditor?.refresh();
}
function pushHistory(before) {
  history.push(before);
  const max=doc.atoms.length+doc.bonds.length>12000?10:50;
  while(history.length>max) {history.shift();journal.trim(project.active,'doc');}
  answerAsk();
  journal.add({page:project.active,kind:'doc',mode:workspaceMode(),subject:mountEditor?.scope()});
  dropFuture();
}
function dropFuture() {
  future=[];
  for(const session of pageSessions.values()) session.future=[];
}
function commit(operation) {
  const before=structuredClone(doc);
  try { operation();reconcileAbbreviations(doc);syncAnchors(doc,true); }
  catch(error) { doc=before;activePage().document=doc;changed();throw error; }
  pushHistory(before);changed();
}
function replace(next) {
  commit(()=>{doc=next;selection=new Set();}); fit();
}
const journal=createJournal();
const changeNames={symbolName:key=>mountSymbols.get(key)?.name??key,shapeName:key=>({contact:'interaction',laneplate:'plaque'})[key]??shapeNames[key]};
function actionLabel(entry,redo=false) {
  if(entry.label) return entry.label;
  const page=project.pages.find(p=>p.id===entry.page),active=entry.page===project.active,session=pageSessions.get(entry.page);
  const past=active?history:session?.history??[],next=active?future:session?.future??[],now=active?doc:page?.document;
  const rank=journal.rank(entry,redo),stack=redo?next:past;
  const near=rank?stack[stack.length-rank]:now,far=stack[stack.length-1-rank];
  if(!near||!far) return 'modifier la feuille';
  try {return redo?describeChange(near,far,changeNames):describeChange(far,near,changeNames);} catch {return 'modifier la feuille';}
}
const actionPlace=entry=>entry.page===project.active?'':' · '+(project.pages.find(p=>p.id===entry.page)?.document.title??'');
function undo(redo=false) {
  schemas?.flush();
  const entry=journal.next(redo);
  if(!entry) {setStatus(redo?'Rien à rétablir. Fais d’abord une annulation.':'Rien à annuler : la feuille est dans son état de départ.','hint');return;}
  const label=actionLabel(entry,redo),place=actionPlace(entry);
  if(entry.page!==project.active) changePage(entry.page);
  if(entry.kind==='schema') {
    if(!schemas.active) openSchemas();
    journal.move(redo);schemas.step(redo);
  } else {
    const now=schemas?.active?'schemas':workspaceMode();
    if(entry.mode&&(entry.mode!==now||entry.mode==='mounts'&&entry.subject!==mountEditor.scope())) returnToWorkshop(entry);
    const src=redo?future:history,dst=redo?history:future;
    if(!src.length) {journal.forget(entry.page,'doc');changed();return;}
    journal.move(redo);dst.push(doc);doc=src.pop();selection=new Set();changed();
  }
  setStatus((redo?'Rétabli : ':'Annulé : ')+label+place);
  schedule(false,true);
}
function select(ids) {
  drawingInspector.clear();
  selection=ids;
  for(const a of doc.atoms) if(a.abbreviation&&selection.has(a.id)) for(const member of a.abbreviation.members) selection.add(member);
  analysisCache=null;schedule(false,true);
}
function removeSelection() {
  if(!selection.size) return;
  commit(()=>{
    doc.atoms=doc.atoms.filter(x=>!selection.has(x.id));
    doc.bonds=doc.bonds.filter(x=>!selection.has(x.id)&&!selection.has(x.a)&&!selection.has(x.b));
    doc.items=doc.items.filter(x=>!selection.has(x.id));
    selection=new Set();
  });
  setStatus('Sélection supprimée');
}
function subset() {
  const ids=new Set(selection);
  for(const b of doc.bonds) if(ids.has(b.id)) { ids.add(b.a); ids.add(b.b); }
  return {...blank(doc.title),atoms:doc.atoms.filter(a=>ids.has(a.id)),bonds:doc.bonds.filter(b=>ids.has(b.a)&&ids.has(b.b)),items:doc.items.filter(i=>ids.has(i.id))};
}
function exportSubset() {
  const selected=structuredClone(subset());
  reconcileAbbreviations(selected);syncAnchors(selected,true);
  return selected;
}
function stagePoint(e) {
  const rect=stage.getBoundingClientRect();return {x:e.clientX-rect.left,y:e.clientY-rect.top};
}
function world(p) { return {x:(p.x-view.x)/view.k,y:(p.y-view.y)/view.k}; }
function snap(p) {
  if(!preferences.snap) return p;
  return {x:Math.round(p.x/12)*12,y:Math.round(p.y/12)*12};
}
function zoom(factor,center={x:stage.clientWidth/2,y:stage.clientHeight/2}) {
  const w=world(center);
  view.k=boundedZoom(view.k,factor,.08,8);
  view.x=center.x-w.x*view.k;view.y=center.y-w.y*view.k;
  schedule();
}
function fitPageWidth() {
  const [width]=pageSize(activePage()),w=stage.clientWidth;
  view.k=Math.max(.08,Math.min(8,(w-32)/(width*96/25.4)));
  view.x=w/2;view.y=stage.clientHeight/2;schedule();
}
function fitSelection() {
  if(!selection.size) {setStatus('Sélectionne les objets à cadrer.');return;}
  fit(4,subset());
}
function fit(max=2,source=doc) {
  const b=getBounds(source,preferences.representation==='developed'?60:20),w=stage.clientWidth,h=stage.clientHeight;
  const usableWidth=Math.max(50,w-50),usableHeight=Math.max(50,h-140);
  view.k=Math.max(.08,Math.min(max,usableWidth/b.w,usableHeight/b.h));
  view.x=w/2-(b.x+b.w/2)*view.k;
  view.y=h/2-(b.y+b.h/2)*view.k;
  schedule();
}
function hit(target) {
  const tag=target?.closest?.('[data-id]');
  const mark=target?.closest?.('[data-electrons]');
  return tag?{id:tag.dataset.id,kind:tag.dataset.kind,electron:mark?.dataset.electrons,
    index:mark?Number(mark.getAttribute('data-electron-index')):null}:null;
}
function atomNeighbors(a,g=graph(doc)) {
  return (g.adj.get(a.id)??[]).map(({other})=>g.atoms.get(other));
}
function cycleLonePairs(a) {
  const adjacency=graph(doc).adj.get(a.id),automatic=automaticLonePairs(a,adjacency);
  const current=a.lonePairs??(preferences.autoPairs?automatic:0);
  const next=(current+1)%7;
  a.lonePairs=next===(preferences.autoPairs?automatic:0)?null:next;
  a.pairAngles=null;
  return next;
}
function replaceElement(a,symbol,isotope=null) {
  if(a.el!==symbol) {delete a.displayLabel;delete a.showCarbon;}
  Object.assign(a,{el:symbol,h:null,isotope,lonePairs:null,pairAngles:null,aromatic:false});
}
function changeCharge(a,action,coupleOxygen=false) {
  const charge=action==='neutral'?0:Math.max(-15,Math.min(15,a.charge+(action==='increase'?1:-1)));
  if(charge===a.charge) return 'Charge inchangée';
  if(coupleOxygen&&action==='increase') {
    const p=nextBond(a,atomNeighbors(a),{avoid:doc.atoms});
    if(nearbyAtom(p,12)) return 'Espace occupé pour le nouvel oxygène';
    const oxygen=atom(p.x,p.y,'O');
    doc.atoms.push(oxygen);doc.bonds.push(bond(a,oxygen));
  } else if(coupleOxygen&&action==='decrease') {
    const {adj,atoms}=graph(doc);
    const removable=adj.get(a.id).findLast(({b,other})=>{
      const o=atoms.get(other);
      return b.order===1&&!b.stereo&&o.el==='O'&&adj.get(other).length===1&&
        !o.charge&&!o.isotope&&!o.radical&&!o.map&&o.h==null&&o.lonePairs==null;
    });
    if(!removable) return 'Aucun oxygène terminal neutre à retirer';
    doc.atoms=doc.atoms.filter(x=>x.id!==removable.other);
    doc.bonds=doc.bonds.filter(x=>x.id!==removable.b.id);
  }
  a.charge=charge;
  return coupleOxygen&&action!=='neutral'?'Charge et oxygènes liés mis à jour':'Charge formelle mise à jour';
}
function extendCarbon(a) {
  const {point,error}=extensionPlan(doc,a,order);
  if(error) {
    setStatus(error==='valence'?'Ce carbone ne dispose plus de valence libre.':'Espace occupé · Glisse pour choisir une autre direction');
    return;
  }
  commit(()=>{
    const z=drawingAtom(point,'C');
    doc.atoms.push(z);doc.bonds.push(bond(a,z,order));
  });
}
function itemByHit(t) {
  return t?doc[t.kind==='atom'?'atoms':t.kind==='bond'?'bonds':'items'].find(v=>v.id===t.id):null;
}
function mouseHit(e) { return hit(document.elementFromPoint(e.clientX,e.clientY)); }
function nearbyAtom(point,limit=12/view.k) {
  let nearest=null,best=limit**2;
  const hidden=doc.atoms.some(a=>a.abbreviation)?abbreviationView(doc).hidden:null;
  for(const a of doc.atoms) {
    if(hidden?.has(a.id)||a.abbreviation) continue;
    const d=(a.x-point.x)**2+(a.y-point.y)**2;
    if(d>=best) continue;
    nearest=a;best=d;
  }
  return nearest;
}
function arrowAnchor(target,p) {
  if(!target||target.kind==='item') return null;
  if(target.kind==='bond') return {kind:'bond',id:target.id};
  const a=itemByHit(target);
  let dx=p.x-a.x,dy=p.y-a.y;
  if(target.electron) return {kind:target.electron,id:a.id,index:target.index,dx,dy};
  const d=Math.hypot(dx,dy);
  if(d>10) { dx*=10/d;dy*=10/d; }
  return {kind:'atom',id:a.id,dx,dy};
}
function anchorAt(ref,point) {
  if(!ref) return point;
  const g=anchoredGraph(doc),opts=paintOpts();
  return pointForAnchor(ref,g,(a,key)=>electronLayout(a,g,{...opts,autoPairs:true})
    .find(mark=>mark.kind===key.kind&&mark.index===key.index))??point;
}
function hasCurve(i) {
  return i.type==='arrow'&&['curved','fishhook'].includes(i.style);
}
function resolvedArrow(i) {
  const a=anchorAt(i.startRef,i),b=anchorAt(i.endRef,{x:i.x2,y:i.y2});
  return {...i,x:a.x,y:a.y,x2:b.x,y2:b.y};
}
function moveArrowEnd(gesture,event,point) {
  const {target,endpoint}=gesture,start=endpoint==='start';
  const hits=document.elementsFromPoint?.(event.clientX,event.clientY)??[document.elementFromPoint(event.clientX,event.clientY)];
  const targetHit=hits.map(hit).find(t=>t&&(t.kind==='atom'||t.kind==='bond'));
  const ref=event.altKey?null:arrowAnchor(targetHit,point);
  const position=anchorAt(ref,event.altKey?point:snap(point));
  if(ref) target[start?'startRef':'endRef']=ref;
  else delete target[start?'startRef':'endRef'];
  target[start?'x':'x2']=position.x;
  target[start?'y':'y2']=position.y;
}
function moveCurve(gesture,p) {
  const {nx,ny,scale}=gesture.curveBasis;
  const delta=2*(nx*(p.x-gesture.start.x)+ny*(p.y-gesture.start.y))/scale;
  gesture.curveItem.curve=Math.min(2,Math.max(-2,gesture.initialCurve+delta));
}
function drawLine(x1,y1,x2,y2,attrs) { return svg('line',{x1,y1,x2,y2,...attrs}); }
function selectionRotation() {
  const part=subset();
  if(!part.atoms.length&&!part.items.length) return null;
  const box=getBounds(part,0);
  const center=selectionPivot(part);
  return {part,center,height:2*(center.y-box.y)};
}
function rotateSelectionDialog() {
  const geometry=selectionRotation();
  if(!geometry) {setStatus('Sélectionne un objet à faire pivoter.');return;}
  modal('Faire pivoter la sélection',
    '<label>Angle (°)<input name="angle" type="number" step="'+rotationStep+'" value="0" required></label>'+
    '<p class="muted">Un angle positif tourne dans le sens horaire. Tu peux aussi tirer la poignée ronde au-dessus de la sélection.</p>',data=>{
      const angle=readRotation(data.get('angle'));
      commit(()=>transformPrecisely(geometry.part,{angle,pivot:geometry.center}));
    },'Faire pivoter');
}
function rotateGraphicDrag(state,p) {
  const center=state.center,angle=Math.atan2(p.y-center.y,p.x-center.x);
  const degrees=snapRotation((angle-state.startAngle)*180/Math.PI);
  state.rotationAngle=state.startAngle+degrees*Math.PI/180;
  const restored=state.originals.map(([item,copy])=>{
    delete item.rotation;
    Object.assign(item,structuredClone(copy));
    return item;
  });
  const atoms=restored.filter(item=>!item.type),items=restored.filter(item=>item.type);
  transformPrecisely({atoms,items},{angle:degrees,pivot:center});
}
function placementGhost() {
  if(!placementCursor||drag||mountMode) return null;
  const {p,target}=placementCursor,ink='#6a7583';
  const ghost=svg('g',{opacity:.65,'pointer-events':'none','data-placement-preview':tool});
  if(tool==='atom'||tool==='continuous') {
    ghost.append(svg('text',{x:p.x,y:p.y,fill:ink,'text-anchor':'middle','dominant-baseline':'central','font-size':16},element));
  } else if(tool==='ring'||tool==='fragment'||tool==='template') {
    const preview=blank('Aperçu');
    try {
      if(tool==='ring') {
        if(target?.kind==='bond') {
          const edge=itemByHit(target);
          if(!edge) return null;
          const plan=fusedRingPlan(doc,edge,ringSize,aromatic,p);
          if(plan.error) return null;
          preview.atoms=[...doc.atoms.filter(a=>a.id===edge.a||a.id===edge.b),...plan.atoms];
          preview.bonds=plan.bonds;
        } else {
          const part=ring(ringSize,aromatic,p.x,p.y,bondLength/(2*Math.sin(Math.PI/ringSize)),-Math.PI/2+Math.PI/ringSize);
          preview.atoms=part.atoms;preview.bonds=part.bonds;
        }
      } else if(tool==='template'&&template) merge(preview,template(),p.x,p.y);
      else if(tool==='fragment') {
        const entry=abbreviationFor(fragmentStyle);
        if(entry) graftAbbreviation(preview,null,p,entry);else insertFragment(preview,null,p,fragmentStyle);
      } else return null;
      paint(ghost,preview,{ink,paper:'transparent',monochrome:true,representation:'topological'});
    } catch {return null;}
  } else if(tool==='shape') {
    if(target&&arrowableHit(target)) return null;
    const shape=previewGraphic({start:p}, {x:p.x+64,y:p.y+42});
    if(!shape) return null;
    ghost.append(drawItem(shape,{ink}));
  } else if(tool==='arrow') {
    ghost.append(drawItem({id:'arrow-preview',type:'arrow',x:p.x,y:p.y,x2:p.x+92,y2:p.y,style:arrow},{ink}));
  } else if(tool==='plus'||tool==='text') {
    ghost.append(svg('text',{x:p.x,y:p.y,fill:ink,'font-size':17},tool==='plus'?'+':'T'));
  } else return null;
  return ghost;
}
function renderOverlay() {
  if(cleanView) {overlay.replaceChildren();return;}
  const f=document.createDocumentFragment(),stroke=preferences.paper==='dark'?'#9ae9bf':'#2366ac';
  if(selection.size) {
    const selected=subset(),g=graph(selected);
    const hidden=doc.atoms.some(a=>a.abbreviation)?abbreviationView(doc).hidden:null;
    for(const b of selected.bonds) {
      if(!selection.has(b.id)||hidden?.has(b.a)||hidden?.has(b.b)) continue;
      const a=g.atoms.get(b.a),z=g.atoms.get(b.b);
      f.append(drawLine(a.x,a.y,z.x,z.y,{stroke,'stroke-width':9,'stroke-opacity':.24,'stroke-linecap':'round'}));
    }
    for(const a of selected.atoms) if(selection.has(a.id)&&!hidden?.has(a.id)) f.append(svg('circle',{cx:a.x,cy:a.y,r:12,fill:'none',stroke,'stroke-width':1.4,'stroke-dasharray':'3 2'}));
    for(const i of selected.items) {
      if(tool==='select'&&selection.size===1&&hasCurve(i)) {
        const arrow=resolvedArrow(i),{x,y,mx,my,scale}=arrowGeometry(arrow);
        if(scale<1) continue;
        f.append(drawLine(x,y,mx,my,{stroke,'stroke-width':1/view.k,'stroke-dasharray':`${2/view.k} ${3/view.k}`}));
        const handle=svg('circle',{cx:mx,cy:my,r:6/view.k,class:'curve-handle',fill:'var(--canvas-control)',stroke,
          'stroke-width':2/view.k,'data-curve-id':i.id,'pointer-events':'all'});
        handle.append(svg('title',{},'Glisse pour modifier la courbure'));
        f.append(handle);
        for(const [end,cx,cy,ref] of [['start',arrow.x,arrow.y,i.startRef],['end',arrow.x2,arrow.y2,i.endRef]]) {
          const endpoint=svg('circle',{cx,cy,r:4.5/view.k,fill:ref?stroke:'var(--canvas-control)',stroke,
            'stroke-width':1.5/view.k,'data-arrow-end':end,'data-arrow-item':i.id,'pointer-events':'all',style:'cursor:crosshair'});
          endpoint.append(svg('title',{},'Glisse pour déplacer '+(end==='start'?'le départ':'l’arrivée')+' · Alt libère l’ancre'));
          f.append(endpoint);
        }
      } else {
        const b=getBounds({atoms:[],items:[i]},5);
        f.append(svg('rect',{x:b.x,y:b.y,width:b.w,height:b.h,rx:4,fill:'none',stroke,'stroke-width':1.2,'stroke-dasharray':'4 3'}));
      }
    }
  }
  if(tool==='contour'&&contour.length) {
    const points=[...contour,...(draftEnd?[draftEnd]:[])].map(p=>p.x+','+p.y).join(' ');
    f.append(svg('polygon',{points,fill:stroke,'fill-opacity':.14,stroke,'stroke-width':1/view.k,'stroke-dasharray':'4 3'}));
  }
  for(const {axis,at,from,to} of drag?.guides??[]) f.append(drawLine(...(axis==='x'?[at,from,at,to]:[from,at,to,at]),{stroke:'#087d88','stroke-width':1.2/view.k,'stroke-dasharray':`${5/view.k} ${3/view.k}`,'data-snap-axis':axis}));
  if(drag?.moved&&drag.mode==='lasso') {
    f.append(svg('polygon',{points:[...drag.polygon,drag.end].map(p=>p.x+','+p.y).join(' '),
      fill:stroke,'fill-opacity':.14,stroke,'stroke-width':1/view.k,'stroke-dasharray':'4 3'}));
  }
  if(drag?.moved) {
    const p=drag.start,q=drag.end;
    const endpoint=drag.mode==='arrowEnd'?drag.target[drag.endpoint+'Ref']:drag.endRef;
    const magnet=drag.endAtom??(endpoint?anchorAt(endpoint,q):null);
    if(magnet) f.append(svg('circle',{cx:magnet.x,cy:magnet.y,r:12/view.k,stroke:'#078868',
      'stroke-width':2/view.k,fill:'none','pointer-events':'none','data-anchor-preview':'true'}));
    if(drag.mode==='box') {
      f.append(svg('rect',{x:Math.min(p.x,q.x),y:Math.min(p.y,q.y),width:Math.abs(p.x-q.x),height:Math.abs(p.y-q.y),stroke,fill:stroke,'fill-opacity':.12,'stroke-dasharray':'4 3','stroke-width':1/view.k}));
    } else if(['bond','stereo','atom','chain'].includes(drag.mode)) {
      const a=drag.startAtom??snap(p);
      const points=drag.mode==='chain'?chainPoints(a,q):
        [drag.endAtom??constrainedBond(a,snap(q),drag.free)];
      f.append(svg('polyline',{points:[a,...points].map(({x,y})=>x+','+y).join(' '),
        fill:'none',stroke,'stroke-width':2,'stroke-dasharray':'4 3'}));
    } else if(drag.mode==='shape'&&!['polyline','polygon'].includes(shapeStyle)) {
      const ghost=previewGraphic(drag,q);
      if(ghost) f.append(drawItem(ghost,{ink:stroke}));
    } else if(drag.mode==='arrow') {
      const a=drag.startRef?anchorAt(drag.startRef,p):p,z=drag.endRef?anchorAt(drag.endRef,q):q;
      f.append(drawItem({id:'ghost',type:drag.mode,x:a.x,y:a.y,x2:z.x,y2:z.y,style:arrow},{ink:stroke}));
    }
  }
  if(draftPath.length&&draftEnd&&tool!=='contour') {
    const points=[...draftPath,[draftEnd.x,draftEnd.y]];
    f.append(svg('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke,'stroke-width':1.7,'stroke-dasharray':'4 3'}));
  }
  if(workMode==='draw'&&['select','nodes'].includes(tool)&&selection.size===1) {
    const target=doc.items.find(i=>selection.has(i.id));
    if(target?.type==='shape'&&target.style!=='contact'&&!target.rotation) {
      const b=itemBounds(target);
      const points=tool==='nodes'&&target.points?target.points:[[b.x,b.y],[b.x+b.w,b.y+b.h]];
      for(const [index,[x,y]] of points.entries()) {
        f.append(svg('rect',{x:x-4/view.k,y:y-4/view.k,width:8/view.k,height:8/view.k,rx:1,
          class:'draw-handle',fill:'var(--canvas-control)',stroke,'stroke-width':1.5/view.k,
          'data-draw-handle':index,'pointer-events':'all'}));
      }
    }
  }
  if((['select','nodes'].includes(tool)||workMode==='draw'&&tool==='shape'&&!draftPath.length)&&selection.size) {
    const rotation=selectionRotation();
    if(rotation) {
      const active=drag?.mode==='rotate',center=active?drag.center:rotation.center;
      const radius=active?drag.radius:rotation.height/2+22/view.k,angle=active?(drag.rotationAngle??drag.startAngle):-Math.PI/2;
      const x=center.x+radius*Math.cos(angle),y=center.y+radius*Math.sin(angle);
      f.append(drawLine(center.x,center.y,x,y,{stroke,'stroke-width':1/view.k,'stroke-dasharray':`${4/view.k} ${3/view.k}`}));
      const grip=svg('circle',{cx:x,cy:y,r:6/view.k,fill:'var(--canvas-control)',stroke,'stroke-width':1.5/view.k,
        'data-rotation-handle':'true','pointer-events':'all',style:'cursor:grab'});
      grip.append(svg('title',{},'Glisse pour faire pivoter · pas de 30°'));
      f.append(grip);
    }
  }
  const guide=doc.atoms.filter(a=>measurement.includes(a.id)||a.id===mappingStart||a.id===continuousAtom);
  for(const a of guide) f.append(svg('circle',{cx:a.x,cy:a.y,r:16,fill:'none',stroke,'stroke-width':1.4}));
  const ghost=placementGhost();if(ghost) f.append(ghost);
  overlay.replaceChildren(f);
}
function drawingAtom(point,symbol=element) {
  return atom(point.x,point.y,symbol,symbol===element&&elementIsotope!=null?{isotope:elementIsotope}:{});
}
function cycleBond(link) {
  commit(()=>{
    link.order=link.order===1?2:link.order===2?3:1;
    link.stereo='';delete link.ezUnspecified;
  });
}
function placementBond(d,e) {
  const ending=mouseHit(e),start=d.startAtom;
  if(!d.moved&&d.hit?.kind==='bond') {
    const link=itemByHit(d.hit);
    if(d.mode==='stereo') commit(()=>{link.stereo=stereo;link.order=1;delete link.ezUnspecified;});
    else cycleBond(link);
    return;
  }
  const from=start??snap(d.start);
  const end=ending?.kind==='atom'?itemByHit(ending):d.free?null:nearbyAtom(d.end);
  if(d.moved && start && end===start) return;
  const to=d.moved?(end??constrainedBond(from,snap(d.end),d.free)):
    nextBond(from,start?atomNeighbors(start):[]);
  const candidate=!d.moved&&start?nearbyAtom(to,7):null;
  const zEl=['atom','bond'].includes(d.mode)?element:'C';
  const b=(end&&end!==start&&d.moved?end:candidate)??null;
  commit(()=>{
    let a=start??drawingAtom(from,['atom','bond'].includes(d.mode)?element:'C');
    if(!start) doc.atoms.push(a);
    const points=d.mode==='chain'&&d.moved?chainPoints(from,d.end):[to];
    for(let i=0;i<points.length;i++) {
      const last=i===points.length-1,p=points[i];
      const z=last&&b?b:drawingAtom(p,zEl);
      if(z!==b) doc.atoms.push(z);
      const existing=doc.bonds.find(v=>(v.a===a.id&&v.b===z.id)||(v.a===z.id&&v.b===a.id));
      const o=['atom','bond'].includes(d.mode)?order:1;
      if(existing) { existing.a=a.id;existing.b=z.id;existing.order=o;existing.stereo=d.mode==='stereo'?stereo:'';delete existing.ezUnspecified; }
      else doc.bonds.push(bond(a,z,o,d.mode==='stereo'?stereo:''));
      a=z;
    }
  });
}
function placeContinuous(target,point,free) {
  if(target?.kind==='bond') {cycleBond(itemByHit(target));return;}
  const existing=target?.kind==='atom'?itemByHit(target):null;
  const start=doc.atoms.find(a=>a.id===continuousAtom);
  if(existing===start&&start) {continuousAtom=null;schedule();return;}
  if(!start&&existing) {continuousAtom=existing.id;schedule();return;}
  const end=existing??(start?constrainedBond(start,point,free):point);
  const next=existing??nearbyAtom(end,12)??drawingAtom(end);
  if(next===start) return;
  const link=start&&doc.bonds.find(b=>b.a===start.id&&b.b===next.id||b.a===next.id&&b.b===start.id);
  if(link) {continuousAtom=next.id;schedule();return;}
  commit(()=>{
    if(!doc.atoms.includes(next)) doc.atoms.push(next);
    if(start) doc.bonds.push(bond(start,next,order));
    continuousAtom=next.id;
  });
}
function placementRing(target,p) {
  if(target?.kind==='bond') {
    const existing=itemByHit(target);
    const plan=fusedRingPlan(doc,existing,ringSize,aromatic,p);
    if(plan.error) {
      setStatus({crowded:'Les deux côtés de la liaison sont encombrés.',valence:'Fusion impossible · Valence dépassée.',
        incompatible:'Cette liaison ne permet pas la fusion demandée.'}[plan.error]);
      return;
    }
    commit(()=>{
      doc.atoms.push(...plan.atoms);
      doc.bonds.push(...plan.bonds);
      if(aromatic) {
        existing.order=1.5;
        for(const z of doc.atoms) if((z.id===existing.a||z.id===existing.b)&&z.el==='C') z.aromatic=true;
      }
    });
  } else if(target?.kind==='atom') {
    const a=itemByHit(target),r=bondLength/(2*Math.sin(Math.PI/ringSize));
    const extra={b:{order:aromatic?1.5:1}};
    if(valence(a,[...graph(doc).adj.get(a.id),extra,extra]).over) {setStatus('Cycle impossible · Valence dépassée.');return;}
    const direction=nextBond(a,atomNeighbors(a),{avoid:doc.atoms}),t=Math.atan2(direction.y-a.y,direction.x-a.x);
    const shape=ring(ringSize,aromatic,a.x+r*Math.cos(t),a.y+r*Math.sin(t),r,t+Math.PI);
    commit(()=>{
      doc.atoms.push(...shape.atoms.slice(1));
      const root=shape.atoms[0].id;
      for(const b of shape.bonds) doc.bonds.push({...b,a:b.a===root?a.id:b.a,b:b.b===root?a.id:b.b});
    });
  } else commit(()=>{
    const shape=ring(ringSize,aromatic,p.x,p.y,bondLength/(2*Math.sin(Math.PI/ringSize)),-Math.PI/2+Math.PI/ringSize);
    doc.atoms.push(...shape.atoms); doc.bonds.push(...shape.bonds);
  });
}
function movePlateControl(gesture,point) {
  const shape=gesture.target,p=shape.plate,original=gesture.original;
  const w=Math.abs(shape.x2-shape.x),h=Math.abs(shape.y2-shape.y);
  if(w<1||h<1) return;
  const dx=(point.x-gesture.start.x)*p.lanes.length/w;
  const dy=(point.y-gesture.start.y)*p.height/h;
  const limit=(v,min,max)=>Math.min(max,Math.max(min,v));
  const key=gesture.plateControl;
  const up=p.kind==='tlc';
  if(key==='start') p.start=limit(original.start+dy,up?p.end+2.01:3,up?p.height-4:p.end-2.01);
  else if(key==='end') p.end=limit(original.end+dy,up?3:p.start+2.01,up?p.start-2.01:p.height-4);
  else {
    const source=original.marks[key],mark=p.marks[key];
    mark.lane=limit(source.lane+Math.round(dx),1,p.lanes.length);
    mark.ratio=limit(source.ratio+dy/(p.end-p.start),0,1);
  }
}
function closePathArrows() {
  clearTimeout(pathArrowTimer);pathArrowHover=null;pathArrowTarget=null;
  $('pathArrows').hidden=true;
}
function arrowableHit(t) {
  if(workMode!=='draw'||!['select','nodes','shape'].includes(tool)||draftPath.length||t?.kind!=='item') return null;
  const target=itemByHit(t);
  return target?.type==='shape'&&arrowableShapes.includes(target.style)?target:null;
}
function openPathArrows(target,p) {
  if(pathArrowTarget===target.id) return;
  const area=$('pathArrows');
  pathArrowTarget=target.id;
  const labels={none:'—',forward:'→',filled:'➤',reverse:'←',double:'⟷',doubleFilled:'⟺',
    fishhook:'⇀',fishhookOther:'⇁',equilibrium:'⇌',retro:'⇒',resonance:'↔',bar:'⊣',diamond:'◆',circle:'●'};
  const current=target.pathArrow??(target.style==='arrowLine'?'forward':'none');
  const buttons=Object.entries(graphicArrowKinds).map(([key,title])=>{
    const button=document.createElement('button'),symbol=document.createElement('span');
    button.type='button';button.title=title;button.setAttribute('data-path-arrow',key);
    button.setAttribute('aria-pressed',String(!target.tips&&key===current));
    symbol.textContent=labels[key];symbol.setAttribute('aria-hidden','true');
    button.append(symbol,document.createTextNode(title));
    button.onclick=()=>{
      const item=doc.items.find(i=>i.id===target.id);
      if(item&&arrowableShapes.includes(item.style)) commit(()=>{item.pathArrow=key;delete item.tips;});
      closePathArrows();
    };
    return button;
  });
  const custom=document.createElement('button');
  custom.type='button';custom.textContent='Trois pointes…';custom.setAttribute('data-path-arrow','custom');
  custom.setAttribute('aria-pressed',String(!!target.tips));
  custom.onclick=()=>{
    closePathArrows();
    modal('Pointes du tracé',tipFields(target.tips),fields=>{
      const item=doc.items.find(i=>i.id===target.id);
      if(!item) return;
      const tips=readTips(fields,defaultTips(current));
      commit(()=>{if(tips) item.tips=tips;else delete item.tips;});
    });
  };
  area.replaceChildren(...buttons,custom);area.hidden=false;
  const width=area.offsetWidth||260,height=area.offsetHeight||220;
  const sheet=stage.getBoundingClientRect(),frame=area.offsetParent?.getBoundingClientRect()??sheet;
  const left=(sheet.left-frame.left)||0,top=(sheet.top-frame.top)||0;
  area.style.left=Math.max(15,left+Math.min(p.x+12,stage.clientWidth-width-4))+'px';
  area.style.top=Math.max(16,top+Math.min(p.y+14,stage.clientHeight-height-4))+'px';
}

function documentContext(paste,canPaste) {
  const page=activePage(),mode=workspaceMode(),snapshot=doc;
  const click=id=>()=>$(id).click();
  return {
    title:'Document',
    valid:()=>page===activePage()&&mode===workspaceMode()&&snapshot===doc&&!$('dialog').open,
    entries:[
      ['Annuler',click('undo'),!!journal.next(false),'Ctrl+Z'],
      ['Rétablir',click('redo'),!!journal.next(true),'Ctrl+Maj+Z'],null,
      ['Coller',paste,canPaste,'Ctrl+V'],
      ['Tout sélectionner',()=>mountMode?mountEditor.selectAll():selectAll(),true,'Ctrl+A'],
      ['Cadrer le document',click('fit')],null,
      ['Nouveau…',click('new')],['Ouvrir / Importer…',click('open'),true,'Ctrl+O'],
      ['Enregistrer',click('save'),true,'Ctrl+S'],['Exporter…',click('export')]
    ]
  };
}

function reverseBond(b) {
  commit(()=>{[b.a,b.b]=[b.b,b.a];});
}
const canPaste=()=>!!clipboard||!!shared||typeof navigator!=='undefined'&&!!navigator.clipboard?.readText;
function atomField(field) {
  if(!preferences.panel) $('panel').click();
  switchTab('analysis');
  requestAnimationFrame(()=>$(field)?.focus());
}
function objectEditor(value) {
  if(doc.atoms.includes(value)) {
    if(value.abbreviation) return ()=>{commit(()=>{delete value.abbreviation;});setStatus('Groupe déplié');};
    return ()=>openPeriodic(value.el,(symbol,isotope)=>{
      if(symbol!==value.el||isotope!==(value.isotope??null)) commit(()=>replaceElement(value,symbol,isotope));
    });
  }
  if(doc.bonds.includes(value)) return ()=>bondStyleDialog(value);
  if(['node','text'].includes(value.type)) return ()=>editLabels(value,value.type);
  if(value.type==='arrow') return ()=>editArrow(value);
  if(value.type!=='shape') return null;
  if(['textbox','callout','table'].includes(value.style)) return ()=>editGraphicContent(value);
  if(value.style==='laneplate') return ()=>lanePlateDialog(value.plate.kind,value);
  if(value.style==='physics') return ()=>activateMount(value);
  return graphicStyle;
}
function selectMolecule(value) {
  const id=doc.atoms.includes(value)?value.id:value.a;
  const component=compiledParts().find(p=>p.atoms.some(a=>a.id===id));
  if(component) select(new Set([...component.atoms,...component.bonds].map(a=>a.id)));
}
function drawingContext(target,keyboard) {
  if(mountMode||cleanView||drag||draftPath.length||contour.length||continuousAtom||mappingStart) return null;
  const ids=contextIds(selection,hit(target)?.id,keyboard);
  const at=keyboard?null:stageContext;
  if(!ids.size) return documentContext(()=>pasteFromMenu(at),canPaste());
  const page=activePage(),mode=workspaceMode(),snapshot=doc;
  const objects=[...doc.atoms,...doc.bonds,...doc.items].filter(o=>ids.has(o.id));
  if(objects.length!==ids.size) return null;
  const single=objects.length===1?objects[0]:null;
  let title='Sélection · '+ids.size,entries=[];
  if(single&&doc.atoms.includes(single)) {
    title='Atome · '+single.el;
    if(workMode==='structure') entries=[
      ['Élément et isotope…',()=>openPeriodic(single.el,(symbol,isotope)=>{
        if(symbol!==single.el||isotope!==(single.isotope??null)) commit(()=>replaceElement(single,symbol,isotope));
      }),!single.abbreviation],
      ['Charge formelle',()=>atomField('selectedCharge'),!single.abbreviation],
      ['Doublets non liants',()=>atomField('selectedPairs'),!single.abbreviation]
    ];
  } else if(single&&doc.bonds.includes(single)) {
    title='Liaison';
    entries=[['Ordre suivant',()=>cycleBond(single)],['Retourner la liaison',()=>reverseBond(single)],
      ['Apparence de liaison…',()=>bondStyleDialog(single)]];
  } else if(single) {
    title='Objet graphique';
    entries=graphicItemCommands(single);
  }
  const carbon=keyboard?single:itemByHit(hit(target));
  if(workMode==='structure'&&carbon?.el==='C'&&!carbon.abbreviation&&!carbon.displayLabel&&!carbon.isotope) {
    const adj=graph(doc).adj.get(carbon.id);
    if(!adj.length) entries.unshift(['Carbone isolé · symbole nécessaire',null,false]);
    if(adj.length) {
      const shown=atomLabelVisible(carbon,adj,preferences.representation);
      const actions=[[shown?'Masquer ce carbone':'Afficher ce carbone',()=>commit(()=>{carbon.showCarbon=!shown;})]];
      if(carbon.showCarbon!==undefined) actions.push(['Affichage automatique du carbone',()=>commit(()=>{delete carbon.showCarbon;})]);
      entries.unshift(...actions);
    }
  }
  if(carbon?.el==='C'&&!carbon.abbreviation){
    if(carbon.isotope) entries.unshift(['Isotope · symbole conservé',null,false]);
    if(carbon.displayLabel) entries.unshift(['Retirer l’alias · conserver le carbone et son isotope',()=>commit(()=>{delete carbon.displayLabel;})]);
  }
  if(single&&!/^(Modifier|Ouvrir)/.test(entries[0]?.[0]??'')) {
    const edit=objectEditor(single);
    if(edit) entries.unshift(['Modifier…',edit]);
  }
  if(single&&(doc.atoms.includes(single)||doc.bonds.includes(single))) entries.push(['Sélectionner la molécule',()=>selectMolecule(single)]);
  entries.push(['Couper',()=>copySelection(true),true,'Ctrl+X'],['Copier',()=>copySelection(),true,'Ctrl+C'],['Coller',()=>pasteFromMenu(at),canPaste(),'Ctrl+V'],
    ['Dupliquer',duplicateOffset,true,'Ctrl+D'],['Tourner de 30°',()=>applyStructureCommand('rotate',true),!!selectionRotation()],
    ['Cadrer la sélection',fitSelection],['Supprimer',removeSelection,true,'Suppr']);
  return {title,entries:orderEntries(entries),select:()=>select(ids),
    valid:()=>snapshot===doc&&page===activePage()&&mode===workspaceMode()&&!cleanView&&!drag&&!$('dialog').open&&
      objects.every(o=>doc.atoms.includes(o)||doc.bonds.includes(o)||doc.items.includes(o))};
}

function startDrawing(e) {
  if(drag||e.button>1) return;
  if(e.button===1) e.preventDefault();
  stage.focus({preventScroll:true});
  const target=freshTarget(e);
  const p=stagePoint(e),w=world(p),t=hit(target);
  if(!arrowableHit(t)) closePathArrows();
  const curveId=target.closest?.('[data-curve-id]')?.getAttribute('data-curve-id');
  const handle=target.closest?.('[data-draw-handle]');
  const arrowEnd=target.closest?.('[data-arrow-end]');
  const rotation=target.closest?.('[data-rotation-handle]');
  const plateControl=['select','nodes'].includes(tool)&&!e.shiftKey?target.closest?.('[data-plate-control]'):null;
  const mode=space||tool==='pan'||e.button===1?'pan':arrowEnd?'arrowEnd':rotation?'rotate':handle?'drawHandle':plateControl?'plateControl':
    tool==='select'?(curveId?'curve':t?'move':'box'):tool==='nodes'?(t?.kind==='item'?'nodeSelect':'box'):tool;

  if(t?.kind==='atom'&&itemByHit(t)?.abbreviation&&['bond','atom','pairs','charge','stereo','chain','continuous','fragment'].includes(mode)) {
    setStatus('Déplie le groupe pour modifier ses atomes.');
    return;
  }
  drag={id:e.pointerId,mode,hit:t,start:w,end:w,screen:p,origin:{...view},moved:false,shift:e.shiftKey};
  if(mode==='lasso') drag.polygon=[w];
  if(mode==='plateControl') {
    drag.target=itemByHit(t);
    if(!drag.target||drag.target.style!=='laneplate') {drag=null;return;}
    drag.original=structuredClone(drag.target.plate);
    drag.plateControl=plateControl.getAttribute('data-plate-control');
    select(new Set([drag.target.id]));
  }
  if(mode==='rotate') {
    const geometry=selectionRotation();
    if(!geometry) {drag=null;return;}
    drag.center=geometry.center;
    const dx=w.x-drag.center.x,dy=w.y-drag.center.y;
    drag.startAngle=Math.atan2(dy,dx);drag.radius=Math.hypot(dx,dy);
    drag.originals=[...geometry.part.atoms,...geometry.part.items].map(item=>[item,structuredClone(item)]);
  }
  if(mode==='arrowEnd') {
    drag.target=doc.items.find(i=>i.id===arrowEnd.getAttribute('data-arrow-item'));
    if(!drag.target) {drag=null;return;}
    drag.endpoint=arrowEnd.getAttribute('data-arrow-end');
  }
  if(mode==='drawHandle') {
    const target=doc.items.find(i=>selection.has(i.id));
    if(!target) {drag=null;return;}
    drag.target=target;drag.original=structuredClone(target);
    drag.handle=Number(handle.getAttribute('data-draw-handle'));drag.nodeMode=tool==='nodes';
  }
  if(mode==='shape'&&['curve','pencil'].includes(shapeStyle)) drag.stroke=[[w.x,w.y]];
  if(mode==='curve') {
    drag.curveItem=doc.items.find(i=>i.id===curveId);
    drag.curveBasis=arrowGeometry(resolvedArrow(drag.curveItem));
    drag.initialCurve=drag.curveItem.curve??.45;
  }
  if(mode==='move'||mode==='nodeSelect') {
    const sel=new Set(selection),target=itemByHit(t),group=mode==='move'&&target?.group;
    const ids=group?doc.items.filter(i=>i.group===group).map(i=>i.id):target?.abbreviation?.members??[t.id];
    if(e.shiftKey) { if(sel.has(t.id)) ids.forEach(id=>sel.delete(id)); else ids.forEach(id=>sel.add(id)); }
    else if(!sel.has(t.id)||mode==='nodeSelect') { sel.clear();ids.forEach(id=>sel.add(id)); }
    select(sel);
    if(mode==='move'&&e.altKey&&selection.size) {
      const part=subset();
      const fits=['atoms','bonds','items'].every(key=>doc[key].length+part[key].length<=50000);
      if(!fits) {drag=null;setStatus('La copie dépasserait la capacité de la page.');return;}
      drag.duplicate=true;
    }
  }
  if(['bond','stereo','chain','atom'].includes(mode)) drag.startAtom=t?.kind==='atom'?itemByHit(t):!t&&!e.altKey?nearbyAtom(w):null;
  if(mode==='arrow'&&['curved','fishhook'].includes(arrow)&&!e.altKey) drag.startRef=arrowAnchor(t,w);
  if(e.pointerType!=='touch') stage.setPointerCapture(e.pointerId);
}
function freshTarget(e) {
  if(!stalePress) return e.target;
  stalePress=false;
  return document.elementFromPoint(e.clientX,e.clientY)??e.target;
}
let stalePress=false;
for(const type of ['pointerdown','contextmenu','dblclick']) stage.addEventListener(type,()=>{
  stalePress=Boolean(frame);
  if(frame) {cancelAnimationFrame(frame);render();}
},true);
stage.addEventListener('pointerdown',startDrawing);
stage.addEventListener('contextmenu',e=>{stageContext=stagePoint(e);},true);
stage.addEventListener('pointerleave',()=>{placementCursor=stagePointer=null;schedule();});
stage.addEventListener('pointermove',e=>{
  stagePointer=stagePoint(e);
  if(!drag) {
    placementCursor={p:snap(world(stagePoint(e))),target:hit(e.target)};
    if(['atom','continuous','ring','fragment','template','shape','arrow','plus','text'].includes(tool)) schedule();
    const target=arrowableHit(hit(e.target)),id=target?.id??null;
    if(pathArrowHover!==id) {
      clearTimeout(pathArrowTimer);pathArrowHover=id;
      if(target&&!e.shiftKey) pathArrowTimer=setTimeout(()=>openPathArrows(target,stagePoint(e)),220);
    }
  } else if(pathArrowTarget) closePathArrows();
  if(draftPath.length||contour.length) {draftEnd=tool==='contour'?world(stagePoint(e)):snap(world(stagePoint(e)));schedule();}
  if(drag?.id!==e.pointerId) return;
  const p=stagePoint(e),dx=p.x-drag.screen.x,dy=p.y-drag.screen.y;
  if(!drag.moved && Math.hypot(dx,dy)<4) return;
  drag.moved=true; drag.end=world(p);drag.free=e.altKey;
  if(drag.mode==='lasso'&&drag.polygon.length<1024) {
    const last=drag.polygon.at(-1);
    if(Math.hypot(last.x-drag.end.x,last.y-drag.end.y)*view.k>=2) drag.polygon.push(drag.end);
  }
  if(['bond','stereo','atom','chain'].includes(drag.mode)) {
    const target=mouseHit(e);
    drag.endAtom=target?.kind==='atom'&&!itemByHit(target)?.abbreviation?itemByHit(target):e.altKey?null:nearbyAtom(drag.end);
    if(drag.endAtom===drag.startAtom) drag.endAtom=null;
  }
  if(drag.mode==='arrow'&&['curved','fishhook'].includes(arrow)) {
    drag.endRef=e.altKey?null:arrowAnchor(mouseHit(e),drag.end);
  }
  if(drag.mode==='curve') {
    drag.before??=structuredClone(doc);
    moveCurve(drag,drag.end);
  }
  if(drag.stroke&&drag.stroke.length<1023) {
    const [x,y]=drag.stroke.at(-1),q=drag.end;
    if(Math.hypot(x-q.x,y-q.y)>2/view.k) drag.stroke.push([q.x,q.y]);
  }
  if(drag.mode==='plateControl') {
    drag.before??=structuredClone(doc);
    movePlateControl(drag,drag.end);
  }
  if(drag.mode==='rotate') {
    drag.before??=structuredClone(doc);
    rotateGraphicDrag(drag,drag.end);
  }
  if(drag.mode==='arrowEnd') {
    drag.before??=structuredClone(doc);
    moveArrowEnd(drag,e,drag.end);
  }
  if(drag.mode==='drawHandle') {
    drag.before??=structuredClone(doc);
    updateDrawHandle(drag,snap(drag.end));
  }
  if(drag.mode==='pan') { view.x=drag.origin.x+dx;view.y=drag.origin.y+dy; }
  if(drag.mode==='move'&&selection.size) {
    if(!drag.before) {
      drag.before=structuredClone(doc);
      if(drag.duplicate) {
        const source=exportSubset(),box=getBounds(source,0);
        drag.previousSelection=new Set(selection);
        select(merge(doc,source,box.x+box.w/2,box.y+box.h/2));
      }
      const moving=subset();
      drag.positions=[...moving.atoms,...moving.items].map(x=>[x,x.x,x.y,x.x2,x.y2,x.points]);
      const boxes=part=>[...part.atoms.map(a=>({x:a.x,y:a.y,w:0,h:0})),...part.items.filter(i=>!i.startRef&&!i.endRef).map(i=>getBounds({atoms:[],items:[i]},0))];
      const moved=new Set([...moving.atoms,...moving.items].map(o=>o.id));
      drag.own=boxes(moving);drag.others=boxes({atoms:doc.atoms.filter(a=>!moved.has(a.id)),items:doc.items.filter(i=>!moved.has(i.id))});
      if(drag.own.length>1&&!moving.items.length) {const b=getBounds({atoms:moving.atoms,items:[]},0);drag.own.push({x:b.x+b.w/2,y:b.y+b.h/2,w:0,h:0});}
      if(drag.own.length*drag.others.length>20000) drag.others=[];
    }
    const offset=snap({x:dx/view.k,y:dy/view.k});
    drag.guides=[];
    if(!e.altKey) {
      const found=alignMove(drag.own,drag.others,{dx:dx/view.k,dy:dy/view.k,radius:6/view.k});
      for(const guide of found.guides) offset[guide.axis]=guide.axis==='x'?found.dx:found.dy;
      drag.guides=found.guides;
    }
    if(e.shiftKey&&!drag.shift) {
      const held=Math.abs(dx)>Math.abs(dy)?'y':'x';
      offset[held]=0;drag.guides=drag.guides.filter(guide=>guide.axis!==held);
    }
    for(const [a,x,y,x2,y2,points] of drag.positions) {
      a.x=x+offset.x;a.y=y+offset.y;
      if(a.type==='arrow'||a.type==='shape') { a.x2=x2+offset.x;a.y2=y2+offset.y; }
      if(points) a.points=points.map(([x,y])=>[x+offset.x,y+offset.y]);
    }
  }
  schedule(!!drag.before);
});
function cancelGesture() {
  if(!drag) return;
  if(drag.before) {doc=drag.before;if(drag.previousSelection) selection=drag.previousSelection;changed();}
  if(drag.mode==='pan') view=drag.origin;
  drag=null;schedule();
}
stage.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId) cancelGesture();});
stage.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId) return;
  if(drag.mode==='arrowEnd'&&drag.moved) moveArrowEnd(drag,e,world(stagePoint(e)));
  if(drag.mode==='curve'&&drag.moved) moveCurve(drag,world(stagePoint(e)));
  if(drag.mode==='rotate'&&drag.moved) rotateGraphicDrag(drag,world(stagePoint(e)));
  if(drag.mode==='drawHandle'&&drag.moved) updateDrawHandle(drag,snap(world(stagePoint(e))));
  if(drag.mode==='plateControl'&&drag.moved) movePlateControl(drag,world(stagePoint(e)));
  const d=drag; drag=null;
  const p=snap(world(stagePoint(e)));
  const traced=!d.moved&&!d.shift&&['move','nodeSelect','shape'].includes(d.mode)&&arrowableHit(d.hit);
  if(traced) {
    clearTimeout(pathArrowTimer);
    select(new Set([traced.id]));openPathArrows(traced,stagePoint(e));return;
  }
  if(d.before) { syncAnchors(doc,true);pushHistory(d.before);changed(); }
  if(d.mode==='curve'&&d.moved) setStatus('Courbure enregistrée');
  if(d.mode==='contour'&&!d.moved&&contour.length<1024) {
    const vertex=world(stagePoint(e)),last=contour.at(-1);
    if(!last||Math.hypot(vertex.x-last.x,vertex.y-last.y)*view.k>=2) contour.push(vertex);
    draftEnd=null;
  }
  if(d.mode==='lasso') {
    const polygon=d.moved&&d.polygon.length>=2?[...d.polygon,world(stagePoint(e))]:[];
    applyContourSelection(polygon,d.shift);
  }
  if(d.mode==='box') {
    const {x,y}=d.start,end=world(stagePoint(e));
    applyContourSelection(d.moved?[d.start,{x:end.x,y},end,{x,y:end.y}]:[],d.shift);
  }
  if(d.mode==='erase'&&d.hit) { select(new Set([d.hit.id]));removeSelection(); }
  if(d.mode==='continuous'&&!d.moved) placeContinuous(d.hit,p,e.altKey);
  if(d.mode==='atom'&&!d.moved&&d.hit?.kind!=='bond') {
    const existing=d.startAtom;
    if(existing?.el==='C'&&element==='C') extendCarbon(existing);
    else if(existing&&(existing.el!==element||(existing.isotope??null)!==elementIsotope)) commit(()=>replaceElement(existing,element,elementIsotope));
    else if(!existing&&!d.hit) commit(()=>{doc.atoms.push(drawingAtom(p));});
  }
  if(['bond','stereo','chain'].includes(d.mode)||d.mode==='atom'&&(d.moved||d.hit?.kind==='bond')) placementBond(d,e);
  if(['pairs','charge'].includes(d.mode)&&d.hit?.kind==='atom'&&!d.moved) {
    const a=itemByHit(d.hit);
    commit(()=>{
      if(d.mode==='pairs') {const count=cycleLonePairs(a);setStatus(count+' doublet(s) non liant(s)'+(a.lonePairs==null?' · automatique':''));}
      else setStatus(changeCharge(a,chargeAction,oxygenWithCharge));
    });
  }
  if(d.mode==='ring'&&!d.moved) placementRing(d.hit,p);
  if(d.mode==='fragment'&&!d.moved) {
    const root=d.hit?.kind==='atom'?itemByHit(d.hit):null;
    const origin=root?nextBond(root,atomNeighbors(root)):p;
    try {
      const entry=abbreviationFor(fragmentStyle);
      commit(()=>{
        const first=doc.atoms.length;
        selection=entry?graftAbbreviation(doc,root,origin,entry):insertFragment(doc,root,origin,fragmentStyle);
        if(entry&&fragmentFold) {
          const members=doc.atoms.slice(first).map(a=>a.id);
          foldAbbreviation(doc,new Set(members),entry.key,members[0]);
        }
      });
    } catch(error) { setStatus(error.message); }
  }
  if(d.mode==='measure'&&d.hit?.kind==='atom'&&!d.moved) measureAt(d.hit.id);
  if(d.mode==='map'&&d.hit?.kind==='atom'&&!d.moved) mapAt(d.hit.id);
  if(d.mode==='template'&&!d.moved&&template) {
    const next=structuredClone(doc),ids=merge(next,template(),p.x,p.y);
    const conflicts=checkDrawing(next).filter(i=>i.ids.some(id=>ids.has(id))&&i.ids.some(id=>!ids.has(id)));
    const apply=()=>commit(()=>{doc=next;selection=ids;});
    if(conflicts.length){
      modal('Conflits à l’insertion','<p>'+conflicts.length+' chevauchement(s) possible(s). Annuler pour repositionner.</p>',apply,'Insérer quand même');
      $('dialogBody').append(moleculePreview(next));
    } else apply();
  }
  if(d.mode==='shape') finishDrawGesture(d,p);
  if(d.mode==='arrow') {
    const startRef=d.startRef,endRef=d.moved?arrowAnchor(mouseHit(e),p):null;
    const anchoredEnd=e.altKey||!['curved','fishhook'].includes(arrow)?null:endRef;
    const a=anchorAt(startRef,snap(d.start)),b=d.moved?anchorAt(anchoredEnd,p):{x:a.x+92,y:a.y};
    if(Math.hypot(b.x-a.x,b.y-a.y)>5) commit(()=>{
      const created=item('arrow',a.x,a.y,{x2:b.x,y2:b.y,style:arrow,startRef,endRef:anchoredEnd});
      doc.items.push(created);
      if(hasCurve(created)) {
        selection=new Set([created.id]);
        setStatus('Flèche créée · Passe en sélection pour déplacer sa poignée');
      }
    });
  }
  if(d.mode==='text'&&!d.moved) {
    const target=d.hit?.kind==='item'?itemByHit(d.hit):null;
    editFreeText(target?.type==='text'?target:null,p);
  }
  if(d.mode==='node'&&!d.moved) editLabels(null,'node',p);
  if(d.mode==='atomLabel'&&!d.moved) {
    if(d.hit?.kind==='atom') editAtomLabel(itemByHit(d.hit));
    else setStatus('Choisis un atome de la structure.');
  }
  if(d.mode==='plus'&&!d.moved) commit(()=>{doc.items.push(item('plus',p.x,p.y));});
  schedule();
});
stage.addEventListener('dblclick',e=>{
  if(tool==='contour') {finishSelectionContour(e.shiftKey);return;}
  if(tool==='shape'&&['polygon','polyline'].includes(shapeStyle)&&draftPath.length) {finishDraftPath();return;}
  if(!['select','nodes'].includes(tool)) return;
  const t=mouseHit(e),value=itemByHit(t);
  if(!value) return;
  const whole=workMode==='structure'?!e.shiftKey&&!value.abbreviation:e.shiftKey;
  if(whole&&t.kind!=='item') {selectMolecule(value);return;}
  closePathArrows();
  objectEditor(value)?.();
});
bindCanvasZoom(stage,{
  press:startDrawing,cancel:cancelGesture,
  zoom:(factor,event)=>{if(!drag) zoom(factor,Number.isFinite(event.clientX)&&Number.isFinite(event.clientY)?stagePoint(event):undefined);},
  pan:delta=>{if(!drag&&delta) {view.x-=delta;schedule();}}
});
const projectName=()=>project.name??project.pages[0].document.title;
function filename(ext,name=doc.title) {
  return (name.trim().replace(/[^\p{L}\p{N}._-]+/gu,'-').replace(/^[.-]+|[.-]+$/g,'')||'orbital')+'.'+ext;
}
function download(data,ext,mime,name) {
  const blob=data instanceof Blob?data:new Blob([data],{type:mime});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=filename(ext,name);link.click();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function saveFile() {
  autosave();
  download(JSON.stringify(project,null,2),'orbproj','application/json',projectName());
  setStatus(project.trash?.length?'Projet téléchargé avec sa corbeille':'Projet téléchargé · '+project.pages.length+(project.pages.length>1?' pages':' page'));
}
function openDialog() {
  if(workspaceMode()!=='structure') {
    modal('Ouvrir ou importer un document',
      '<div class="small-actions"><button type="button" id="browse">Choisir un fichier</button></div>'+
      '<p class="muted">Document Mimosa, projet multipage ou fichier Draw / Writer exporté par Mimosa.</p>'+
      '<label class="toggle"><input type="checkbox" name="append"> Ajouter au document courant</label>',null);
    $('browse').onclick=()=>$('fileInput').click();return;
  }
  modal('Importer une structure','<div class="small-actions"><button type="button" id="browse">Choisir un fichier</button></div><p class="muted">Mimosa, SMILES, MOL, SDF, RXN, CDXML, CML, XYZ ou ODT/ODG exporté par Mimosa</p><label>Coller un SMILES<textarea name="smiles" placeholder="CC(=O)O" required></textarea></label><label class="toggle"><input type="checkbox" name="append"> Ajouter au document courant</label>',data=>{
    const incoming=fromSmiles(data.get('smiles'));
    importDoc(incoming,data.has('append'));
  },'Importer');
  $('browse').onclick=()=>$('fileInput').click();
}
function importDoc(incoming,append) {
  if(append) {
    const p=world({x:stage.clientWidth/2,y:stage.clientHeight/2});
    commit(()=>{ selection=merge(doc,incoming,p.x,p.y); });
  } else replace(incoming);
  setStatus('Import terminé');
}
$('fileInput').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file) return;
  try {
    const ext=file.name.split('.').pop().toLowerCase(),openDocument=ext==='odt'||ext==='odg';
    const imageType=({png:'png',jpg:'jpeg',jpeg:'jpeg',webp:'webp',gif:'gif'})[ext];
    if(file.type?.startsWith('image/')||imageType) {
      const picture=await decodeLocalRaster(!file.type&&imageType?file.slice(0,file.size,'image/'+imageType):file);
      modal('Ouvrir une image','<p>Poser cette image sur la page Dessin en conservant le contenu actuel ?</p>',()=>{
        placePicture(picture);setStatus('Image ajoutée à la page Dessin.');
      },'Poser sur la page');
      return;
    }
    if(['pdf','doc','docx','docm'].includes(ext)||/pdf|msword|wordprocessingml/.test(file.type??''))
      throw Error('Mimosa ne lit pas directement les fichiers Word ou PDF. Ouvre un fichier Mimosa (.orbital, .orbproj), une image PNG ou JPEG, un fichier MOL, SDF, SMILES ou un ODT ou ODG exporté par Mimosa.');
    const limit=openDocument||ext==='orbproj'?32:8;
    if(file.size>limit*1e6) throw Error(`Le fichier dépasse ${limit} Mo.`);
    const append=$('dialogBody').querySelector('[name=append]')?.checked??false;
    if(openDocument) {
      importDoc(await importOpenDocument(new Uint8Array(await file.arrayBuffer())),append);
      $('dialog').close();
      return;
    }
    const contents=await file.text();
    const native=contents.trimStart().startsWith('{')?JSON.parse(contents):null;
    if(ext==='orbproj'&&native?.format!=='orbital-project') throw Error('Projet Mimosa invalide.');
    if(native?.format==='orbital-project') importProject(validateProject(native),append);
    else if(native?.format==='orbital-library') importCatalog(native);
    else {
      const incoming=ext==='xyz'?fromXyz(contents):ext==='cml'?fromCml(contents):importText(contents,ext);
      importDoc(incoming,append);
    }
    $('dialog').close();
  } catch(error) {
    modal('Import impossible','<p id="importError"></p>',null);
    const damaged=/[.]orbproj$/i.test(file.name);
    const message=damaged?'Projet illisible ou incomplet. Vérifie le fichier .orbproj et sa taille (32 Mo maximum).':
      error.constructor===Error&&/^(Mimosa |Le fichier |Choisis |Lecture de |Image |Document Mimosa |Projet Mimosa |L’ajout |Ce fichier |Format |Fichier )/.test(error.message)
      ?error.message:'Ce fichier est illisible. Vérifie son contenu et son format.';
    $('importError').textContent=message+' Ton travail actuel n’a pas changé.';
    setStatus(message);
  }
};
function equationExportDialog() {
  const part=activeMolecule();
  modal('Équation pour LibreOffice Math ou LaTeX',`<label>Formule ou équation<textarea name="equation" required placeholder="CH4 + 2 O2 → CO2 + 2 H2O"></textarea></label>
    <label>Format<select name="engine"><option value="math">LibreOffice Math</option><option value="latex">LaTeX mhchem</option></select></label>`,data=>{
    const format=data.get('engine'),result=equationText(data.get('equation'),format);
    modal('Code à coller','',null);
    const code=document.createElement('textarea');code.readOnly=true;code.rows=6;code.value=result;code.setAttribute('aria-label','Code de la formule');
    const save=document.createElement('button');save.type='button';save.textContent='Télécharger le code';
    save.onclick=()=>download(result,format==='latex'?'tex':'txt','text/plain;charset=utf-8');
    $('dialogBody').append(code,save);code.select();
    return false;
  },'Générer');
  const formula=part.atoms.length?detailedAnalysis(part):null;
  if(formula) $('dialogForm').elements.equation.value=formula.formula+(formula.charge?`^${Math.abs(formula.charge)}${formula.charge>0?'+':'-'}`:'');
}
function reportExport() {
  const part=analysisSource();
  if(!part) return;
  download(moleculeReport({...part,title:doc.title},paintOpts()),'html','text/html;charset=utf-8');
  setStatus('Fiche d’analyse téléchargée');
}
function exportDialog(initial='svg') {
  modal('Exporter le document',`<label>Format<select name="format" id="format">
    <option value="odt">LibreOffice Writer · objet Draw incorporé</option><option value="odg">LibreOffice Draw · dessin modifiable</option>
    <option value="svg">SVG · image vectorielle</option><option value="pdf">PDF · impression vectorielle</option><option value="png">PNG · image haute résolution</option>
    <option value="orbital">Mimosa · page active</option><option value="orbproj">Mimosa · toutes les pages</option>${workspaceMode()==='structure'?`<option value="csv">CSV · propriétés des molécules</option><option value="smi">SMILES · structure et stéréochimie</option>
    <option value="mol">MOL · structure V2000</option><option value="v3000">MOL · structure V3000</option><option value="sdf">SDF · collection V2000</option>
    <option value="rxn">RXN · réaction V2000</option><option value="cdxml">CDXML · structures 2D</option><option value="cml">CML · structures 2D et 3D</option><option value="xyz">XYZ · coordonnées 3D</option>`:''}</select></label>
    <label class="toggle" id="allPagesOption" hidden><input name="allPages" type="checkbox"> Imprimer toutes les pages</label>
    <label class="toggle" id="transparentOption"><input name="transparent" type="checkbox"> Fond transparent</label>
    <label id="scaleOption" hidden>Résolution<select name="scale"><option value="2">2×</option><option value="3" selected>3×</option><option value="4">4×</option><option value="6">6×</option></select></label>
    <label class="toggle" ${selection.size?'':'hidden'}><input type="checkbox" name="selected"> Sélection uniquement</label>
    <p id="formatHint" class="muted">Conserve le texte et les traits vectoriels.</p><p id="formatLoss" class="muted" hidden>Les annotations graphiques et doublets réglés manuellement sont conservés dans le format Mimosa.</p>`,data=>{
    const source=data.has('selected')?exportSubset():doc;
    const fmt=data.get('format'),encoder={smi:toSmiles,mol:toMol,v3000:toV3000,sdf:toSdf,rxn:toRxn,cdxml:toCdxml,cml:toCml,xyz:toXyz,csv:propertyCsv}[fmt];
    if(!['orbproj','orbital'].includes(fmt)&&!source.atoms.length&&!source.items.length)
      throw Error(activePage().schema?.objets?.length?'Cette page contient seulement un schéma de cours. Utilise Fichier › Schémas de cours › Exporter le schéma.':'Le document est vide. Pose un objet avant d’exporter.');
    if(fmt==='orbproj') {
      schemas?.flush();
      activePage().document=doc;
      download(JSON.stringify(project,null,2),fmt,'application/json',projectName());
    } else if(fmt==='orbital') download(JSON.stringify(source,null,2),fmt,'application/json');
    else if(['odg','odt'].includes(fmt)) download(exportOpenDocument(source,fmt,paintOpts()),fmt);
    else if(encoder) download(encoder(source),fmt==='v3000'?'mol':fmt,fmt==='csv'?'text/csv;charset=utf-8':'text/plain;charset=utf-8');
    else {
      const image=imageSvg(source,data.has('transparent'),paintOpts());
      if(fmt==='svg') download(image.svg,fmt,'image/svg+xml;charset=utf-8');
      else if(fmt==='pdf') {
        const pages=data.has('allPages')&&!data.has('selected')?project.pages:[{...activePage(),document:source}];
        printPages(pages);return;
      }
      else {
        const scale=Number(data.get('scale'));
        if(image.width*scale>16384||image.height*scale>16384||image.width*image.height*scale**2>64000000) throw Error('Choisis une résolution inférieure ou le format SVG.');
        exportPng(image,scale);return;
      }
    }
    setStatus('Export '+fmt.toUpperCase()+' téléchargé');
  },'Exporter');
  const preservation=document.createElement('details');
  preservation.innerHTML='<summary>Que conserve chaque format ?</summary><table class="dialog-table"><tr><th>Format</th><th>Conservé</th><th>Limites</th></tr>'+
    [['Mimosa','Graphe et dessin','Projet pour toutes les pages'],['SVG, PNG, PDF','Aspect des symboles et flèches','Pas de graphe chimique rééditable'],['MOL, SDF','Charges, isotopes, numéros, radicaux','Pas de flèches ni de visibilité locale'],['SMILES','Connectivité et charges','Pas de coordonnées ni de radicaux explicites'],['RXN','Réactifs et produits','Pas d’agents séparés'],['CDXML','Structure 2D et charges','Pas de radicaux ni de correspondances'],['CML','Graphe et coordonnées','Pas de légendes Mimosa'],['XYZ','Positions 3D','Ni liaison ni charge'],['CSV','Propriétés','Pas de dessin']].map(row=>'<tr><td>'+row.join('</td><td>')+'</td></tr>').join('')+'</table><p>Enregistrer aussi le projet Mimosa pour conserver les choix visuels.</p>';
  $('dialogBody').append(preservation);
  const hints={odt:'Crée un document Writer avec un dessin Draw incorporé. Double-clique sur le dessin pour modifier ses éléments. Mimosa peut rouvrir le graphe exporté depuis ce fichier.',
    odg:'Crée un dessin vectoriel modifiable dans Draw, insérable dans Writer comme objet OLE depuis un fichier. Mimosa peut rouvrir le graphe exporté depuis ce fichier.',
    orbproj:'Inclut toutes les pages, les annotations et la mise en page.',
    csv:'Une ligne par molécule, avec les principales propriétés calculées.',
    cml:'Conserve les coordonnées, charges, isotopes et coins stéréochimiques pris en charge.',
    xyz:'Exige des coordonnées 3D déjà disponibles. XYZ conserve les éléments et positions, sans liaisons ni charges.',
    pdf:'Ouvre l’impression du navigateur. Choisis Enregistrer au format PDF.',svg:'Conserve le texte et les traits vectoriels.',png:'L’image est cadrée sur le dessin, sans la grille ni l’interface.',
    orbital:'Conserve les molécules, flèches et annotations.',smi:'Exporte les molécules sans coordonnées ni annotations.',
    mol:'Exporte les atomes, les liaisons et les coordonnées 2D.',v3000:'Adapté aux structures qui dépassent les limites du V2000.',sdf:'Fiches SDF et champs importés conservés. Les fragments dessinés ensemble forment une fiche.',
    rxn:'Une flèche directe, avec des molécules de chaque côté.',cdxml:'Exporte les structures 2D et les liaisons en coin. Les annotations et flèches restent dans Mimosa.'};
  $('format').onchange=e=>{
    const fmt=e.target.value;
    $('allPagesOption').hidden=fmt!=='pdf'||project.pages.length<2;
    $('scaleOption').hidden=fmt!=='png';$('transparentOption').hidden=!['svg','png'].includes(fmt);
    $('formatHint').textContent=hints[fmt];
    const warnings=[];
    if(doc.mechanism&&!['orbital','orbproj'].includes(fmt)) warnings.push('Pour garder toutes les étapes, enregistre la page complète au format Mimosa.');
    const chemical=['smi','mol','v3000','sdf','rxn','cdxml','cml','xyz','csv'].includes(fmt);
    if(chemical&&(doc.items.length||doc.atoms.some(a=>a.lonePairs!=null||a.pairAngles)))
      warnings.push('Conservez les annotations et doublets manuels dans le fichier Mimosa.');
    if(chemical&&doc.atoms.some(a=>a.showCarbon!==undefined))
      warnings.push('La visibilité individuelle des carbones est conservée dans Mimosa et les exports graphiques.');
    if(chemical&&doc.atoms.some(a=>a.displayLabel||a.abbreviation))
      warnings.push('Les alias et groupes repliés peuvent disparaître. Les éléments du graphe restent la référence.');
    if(preferences.representation==='developed'&&doc.atoms.length&&!['svg','pdf','png'].includes(fmt))
      warnings.push('Les H dessinés sont une préférence visuelle. Utilisez SVG, PDF ou PNG pour conserver cette vue.');
    $('formatLoss').textContent=warnings.join(' ');
    $('formatLoss').hidden=!warnings.length;
  };
  const format=$('format');
  format.value=typeof initial==='string'?initial:'svg';
  format.onchange({target:format});
}
function printPages(pages) {
  const page=document.createElement('div'),css=document.createElement('style');
  page.id='printPage';
  const rules=[];
  for(const [index,entry] of pages.entries()) {
    const name='orbitalSheet'+index,[w,h]=pageSize(entry),margin=entry.margin;
    rules.push(`@page ${name} { size:${w}mm ${h}mm; margin:${margin}mm } #printPage .${name} {page:${name}; height:${h-2*margin-1}mm }`);
    const section=document.createElement('section');
    section.className=name;
    const source=imageSvg(entry.document,false,paintOpts()).svg;
    const picture=new DOMParser().parseFromString(source,'image/svg+xml').documentElement;
    section.append(document.importNode(picture,true));page.append(section);
  }
  css.textContent='@media print {'+rules.join('\n')+'}';
  document.head.append(css);document.body.append(page);
  $('dialog').close();
  try { window.print(); } finally { page.remove();css.remove(); }
}
async function exportPng(image,scale) {
  const url=URL.createObjectURL(new Blob([image.svg],{type:'image/svg+xml;charset=utf-8'}));
  try {
    const img=new Image();img.src=url;await img.decode();
    const canvas=document.createElement('canvas');
    canvas.width=image.width*scale;canvas.height=image.height*scale;
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob) throw Error('Le navigateur n’a pas pu générer le PNG.');
    download(blob,'png','image/png');setStatus('PNG haute résolution téléchargé');
  } catch(error) { setStatus(error.message); }
  finally { URL.revokeObjectURL(url); }
}
function structureCommands() {
  const hasSelection=selection.size>0;
  modal('Modifier la structure',`<label>Action<select name="action">
    <option value="clean">Harmoniser les longueurs de liaison</option>
    <option value="rotate">Tourner de 30°</option>
    <option value="flipX">Retourner horizontalement</option>
    <option value="flipY">Retourner verticalement</option>
    <option value="addH">Matérialiser les hydrogènes implicites</option>
    <option value="hideH">Replier les hydrogènes dans les étiquettes</option>
    <option value="number">Numéroter les atomes</option>
    <option value="clearMap">Effacer les numéros</option>
    <option value="autoPairs">Réinitialiser les doublets manuels</option>
    </select></label>
    <label class="toggle" ${hasSelection?'':'hidden'}><input type="checkbox" name="selection" ${hasSelection?'checked':''}> Appliquer à la sélection</label>`,data=>{
    applyStructureCommand(data.get('action'),data.has('selection'));
  },'Appliquer');
}
function applyStructureCommand(action,scoped) {
  const target=scoped?subset():doc;
  if(!target.atoms.length&&!target.items.length) throw Error('Sélectionne des objets ou dessine une structure.');
  commit(()=>{
    const ids=scoped?new Set(target.atoms.map(a=>a.id)):null;
    if(action==='clean') {if(scoped) cleanDrawing(doc,selection);else normalizeBonds(target);}
    else if(action==='addH') addHydrogens(doc,ids);
    else if(action==='hideH') collapseHydrogens(doc,ids);
    else if(action==='number') {
      const used=new Set(doc.atoms.filter(a=>ids&&!ids.has(a.id)).map(a=>a.map).filter(Boolean));
      let next=1;
      for(const a of target.atoms) {
        while(used.has(next)) next++;
        if(next>999) break;
        a.map=next++;
      }
    } else if(action==='clearMap') { for(const a of target.atoms) a.map=null; }
    else if(action==='autoPairs') { for(const a of target.atoms) {a.lonePairs=null;a.pairAngles=null;} }
    else if(action==='rotate') transformPrecisely(target,{angle:rotationStep,pivot:selectionPivot(target)});
    else transformObjects(target,action);
  });
  setStatus('Modification appliquée');
}
function settings() {
  preferencesDialog(modal,$('dialogBody'),workspaceMode(),preferences,defaults,next=>{
    preferences=next;
    applyPreferences();renderCards();schedule(true,true);
  });
}
function newDialog() {
  const structure=workspaceMode()==='structure';
  const startingPoint=structure?'<label>Point de départ<select name="start"><option value="blank">Plan de travail vierge</option><option value="aspirin">Exemple · aspirine</option><option value="reaction">Exemple · réaction</option><option value="pathway">Exemple · voie métabolique</option></select></label>':'';
  modal('Nouveau document',startingPoint+
    '<p class="muted">Le dessin s’ouvre sur une nouvelle page si la page active contient déjà du contenu.</p>',data=>{
    const start=structure?(data.get('start')??'blank'):'blank';
    const create={blank,aspirin,reaction:templates.at(-2)[2],pathway:templates.at(-1)[2]}[start];
    const next=create();
    schemas?.flush();
    if(doc.atoms.length||doc.items.length||activePage().schema?.objets.length||project.pages.length>1) appendPage(next);
    else replace(next);
    if(!mountMode) setTool(structure&&start==='blank'?'atom':'select');
    setStatus('Nouveau document ouvert');
  },'Créer');
}
$('title').onchange=e=>{
  const title=e.target.value.trim()||'Sans titre';
  if(doc.title!==title) commit(()=>{doc.title=title;}); else e.target.value=title;
};
$('new').onclick=newDialog;$('open').onclick=openDialog;$('save').onclick=saveFile;
$('export').onclick=event=>schemas?.active?schemas.command('exp'):exportDialog(event);
$('theme').onclick=()=>{
  const mode=preferences.theme==='dark'?'light':'dark';
  preferences={...preferences,theme:mode,paper:mode==='dark'?'dark':'light'};
  applyPreferences();renderCards();
};
for(const [button,,key] of mountPanels) {
  $(button).onclick=()=>{
    if(screen?.active&&!schemas?.active) {
      if(key==='symbols') screen.openLibrary({type:'Symboles'});else screen.pin();
      return;
    }
    if(schemas?.active&&innerWidth<=900) {schemas.command(key==='symbols'?'bLib':'bProp');return;}
    if(phoneWidth?.matches) {
      drawer=$(button).getAttribute('aria-expanded')==='true'?'':key;
      syncPanels();return;
    }
    if(key==='models'&&yielded) {screen.openSide('');return;}
    if(key==='models'&&narrow?.matches) {keepRight=!keepRight;preferences.models=true;} else preferences[key]=!preferences[key];
    applyPreferences();
  };
}
$('panel').onclick=()=>{if(screen?.active) {screen.pin();return;}if(yielded) {screen.openSide('');return;}if(narrow?.matches) {keepRight=!keepRight;preferences.panel=true;} else preferences.panel=!preferences.panel;applyPreferences();schedule(false,true);};
$('commands').onclick=structureCommands;
$('cleanView').onclick=()=>{
  cleanView=!cleanView;
  $('cleanView').setAttribute('aria-pressed',String(cleanView));
  document.body.dataset.cleanView=String(cleanView);
  closePathArrows();
  mountEditor?.refresh();
  schemas?.appear();
  schedule();
};
$('grid').onclick=()=>{if(schemas?.active) {schemas.command('grid');$('grid').setAttribute('aria-pressed',String(schemas.state.grille));return;}if(mountMode) {$('grid').setAttribute('aria-pressed',String(mountEditor.toggleGrid()));return;}preferences.grid=!preferences.grid;applyPreferences();};
$('undo').onclick=()=>undo();$('redo').onclick=()=>undo(true);$('fit').onclick=()=>schemas?.active?schemas.command('ajuste'):mountMode?mountEditor.fit():fit();
$('minus').onclick=()=>zoom(1/1.2);$('plus').onclick=()=>zoom(1.2);
$('zoomLevel').onclick=()=>zoom(1/view.k);$('settings').onclick=settings;
const plainHtml=text=>String(text).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
function shortcutRows(scope,fixed) {
  const subject=scope==='mount'?mountEditor.scope():'',line=(name,key)=>`<div class="metric"><span>${plainHtml(name)}</span><b>${plainHtml(key)}</b></div>`;
  return '<div class="side-section" id="shortcutList"><h3>Raccourcis de cet atelier</h3>'+
    shortcuts.rows(scope,subject).map(row=>line(row.name,row.letter)).join('')+fixed.map(row=>line(...row)).join('')+
    '</div><button type="button" id="editShortcuts">Changer les lettres…</button>';
}
const commonKeys=[['Tout sélectionner','Ctrl+A'],['Couper / copier / coller','Ctrl+X / Ctrl+C / Ctrl+V'],['Dupliquer','Ctrl+D'],['Changer de zone','F6 / Maj+F6'],['Supprimer','Suppr'],['Annuler / rétablir','Ctrl+Z / Ctrl+Maj+Z'],
  ['Ouvrir','Ctrl+O'],['Enregistrer','Ctrl+S'],['Rechercher une commande','Ctrl+K'],['Annuler le geste','Échap']];
function shortcutsDialog(scope) {
  const rows=shortcuts.rows(scope);
  modal('Changer les lettres','<p>Une lettre ou un chiffre par commande. Mimosa prévient si la touche est déjà prise.</p><div class="shortcut-fields">'+
    rows.map((row,i)=>`<label>${plainHtml(row.name)}<input name="key${i}" value="${row.letter}" maxlength="1" autocomplete="off" required></label>`).join('')+
    '</div><button type="button" id="resetShortcuts">Remettre comme au début</button>',data=>{
    const kept=shortcuts.save(scope,Object.fromEntries(rows.map((row,i)=>[row.key,data.get('key'+i)])));
    labelShortcuts();
    setStatus(kept?'Raccourcis enregistrés.':'Raccourcis changés pour cette séance. Le navigateur refuse de les garder.');
  },'Enregistrer');
  $('resetShortcuts').onclick=()=>rows.forEach((row,i)=>{$('dialogForm').elements['key'+i].value=row.key.toUpperCase();});
}
const commonGestures=scope=>'<div class="side-section"><h3>Les mêmes gestes partout</h3>'+[
  ['Choisir','Clic'],['Ajouter ou retirer','Maj + clic'],['Choisir plusieurs objets','Glisser dans le vide'],['Déplacer','Glisser un objet'],
  ...(scope==='structure'?[['Molécule entière','Double-clic'],['Modifier','Maj + double-clic']]:[['Modifier','Double-clic'],['Molécule entière ou système relié','Maj + double-clic']]),['Commandes de l’objet','Clic droit']
].map(([name,key])=>`<div class="metric"><span>${name}</span><b>${key}</b></div>`).join('')+'<p class="muted">Avec l’outil Sélection.</p></div>';
function showHelp(title,text,scope,fixed=[]) {
  modal(title,text+commonGestures(scope)+shortcutRows(scope,[...fixed,...commonKeys]),null);
  const edit=$('dialogBody').querySelector('#editShortcuts');
  if(edit) edit.onclick=()=>shortcutsDialog(scope);
}
function workspaceHelp() {
  const mode=workspaceMode();
  if(mode==='draw') {
    showHelp('Outils du dessin',
      '<p>Trace les formes depuis la barre de gauche. Clique sur un tracé pour choisir ses pointes. Double-clique sur un texte pour le modifier.</p>','draw',
      [['Déplacer le plan temporairement','Espace + glisser'],['Zoom avant / arrière','+ / −']]);
    return;
  }
  if(schemas?.active) {schemas.command('aid');return;}
  if(mountMode) {
    const key=letter=>shortcuts.label('mount',letter);
    showHelp('Outils · '+workspaceNames[mode],
      `<p>Choisis un symbole dans la bibliothèque ou insère un modèle. Utilise Relier (${key('w')}) pour raccorder deux éléments, et Légende fléchée (${key('t')}) pour annoter un point précis.</p>`+
      '<p>Dans la liste des symboles, les flèches passent d’une carte à l’autre, Entrée pose le symbole, * l’ajoute aux favoris et ? ouvre sa fiche.</p>'+
      '<p>Maj + double-clic sélectionne les objets reliés. Ctrl+D duplique le groupe avec ses raccords.</p>'+
      '<p>Pour changer de borne, sélectionne la liaison et glisse une poignée carrée. Échap annule le geste.</p>'+
      '<p>Les commandes sont rangées dans Sélection, Insérer, Modifier, Calculer et Exporter, au-dessus de la feuille.</p>','mount',
      [['Déplacer la sélection','Flèches']]);
    return;
  }
  showHelp('Outils et raccourcis','<p class="muted">Glisse pour poser une liaison ou une flèche. Avec l’outil Sélection, double-clique sur un atome pour choisir toute la molécule, et Maj + double-clique pour modifier l’atome ou la liaison.</p>','structure',
    [['Longueur et angle libres','Alt + glisser'],['Déplacer le plan temporairement','Espace + glisser'],['Charge sur un atome sélectionné','+ / −'],['Tourner plusieurs atomes sélectionnés de 30°',shortcuts.label('structure','r')]]);
}
$('help').onclick=()=>workspaceHelp();

const projectShortcut=e=>({
  s:saveFile,o:openDialog,k:commandPalette,z:()=>undo(e.shiftKey),y:()=>undo(true)
})[e.key.toLowerCase()];
function sheetShortcut(e,mod) {
  if(schemas?.active) return;
  if(mountMode) mountKey(e,mod);
  else if(!mod) drawingKey(e);
  else if(e.key.toLowerCase()==='a') {e.preventDefault();selectAll();}
  else if(e.key.toLowerCase()==='v') {clearTimeout(pasteWait);pasteWait=setTimeout(()=>pasteFromMenu(stagePointer),150);}
  else if(e.key.toLowerCase()==='d') {e.preventDefault();if(selection.size) duplicateOffset();else setStatus('Choisis un objet, puis Ctrl+D pour le dupliquer.');}
}
function mountKey(e,mod) {
  const typed=e.key.toLowerCase();
  if(mod) {
    if(typed==='a') {e.preventDefault();mountEditor.selectAll();}
    const command={c:'mountCopySelection',x:'mountCutSelection',d:'mountOpticDuplicate'}[typed];
    if(command) {e.preventDefault();$(command).click();}
    if(typed==='v') {e.preventDefault();mountEditor.paste();}
    return;
  }
  if(e.target!==$('mountStage')&&(/^[a-z0-9]$/.test(typed)||['delete','backspace','escape'].includes(typed))) mountEditor.key(e);
}
function drawingKey(e) {
  const char=shortcuts.canonical(workMode,e.key.toLowerCase());
  if(e.altKey) return;
  if(e.key==='Shift') {clearTimeout(pathArrowTimer);closePathArrows();return;}
  if(e.key==='Escape'&&drag) {cancelGesture();e.preventDefault();return;}
  if(e.key==='Escape'&&pathArrowTarget) {closePathArrows();e.preventDefault();return;}
  const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(e.target===stage&&selection.size&&['select','lasso'].includes(tool)&&arrows[e.key]) {
    const [x,y]=arrows[e.key],distance=e.shiftKey?10:1;
    e.preventDefault();commit(()=>transformPrecisely(subset(),{dx:x*distance,dy:y*distance}));return;
  }
  const turns=workMode==='draw'?selection.size>0:['select','box','lasso'].includes(tool)&&
    (doc.atoms.filter(a=>selection.has(a.id)).length>1||doc.items.some(i=>selection.has(i.id)));
  if(char==='r'&&turns) {e.preventDefault();applyStructureCommand('rotate',true);return;}
  const quickElements={c:'C',n:'N',o:'O',s:'S',i:'I'};
  if(workMode==='structure'&&quickElements[char]) {
    e.preventDefault();element=quickElements[char];elementIsotope=null;
    const a=doc.atoms.find(a=>selection.has(a.id));
    if(tool==='select'&&selection.size===1&&a&&a.el!==element) commit(()=>replaceElement(a,element));
    setTool('atom');return;
  }
  if(workMode==='structure'&&['1','2','3'].includes(char)) {
    chooseBondOrder(Number(char));e.preventDefault();return;
  }
  const match=toolDefs.find(t=>t?.[3]?.toLowerCase()===char&&(sharedTools.has(t[0])||drawTools.has(t[0])===(workMode==='draw')));
  if(match) {e.preventDefault();setTool(match[0]);}
  if(char==='delete'||char==='backspace') {e.preventDefault();removeSelection();}
  if(char==='enter'&&tool==='contour') {e.preventDefault();finishSelectionContour(e.shiftKey);return;}
  if(char==='enter'&&draftPath.length) {e.preventDefault();finishDraftPath();return;}
  if(char==='escape') {
    if(draftPath.length||contour.length) {draftPath=[];contour=[];draftEnd=null;schedule();return;}
    if(tool==='continuous'&&continuousAtom) {continuousAtom=null;setStatus('Chaîne interrompue');schedule();}
    else {select(new Set());setTool('select');}
  }
  if(char===' '&&!e.target.closest('button')) {e.preventDefault();space=true;stage.style.cursor='grab';}
  if(workMode==='structure'&&['+','-'].includes(char)&&selection.size===1) {
    const a=doc.atoms.find(a=>selection.has(a.id));
    if(a) {e.preventDefault();commit(()=>changeCharge(a,char==='+'?'increase':'decrease'));return;}
  }
  if(char==='+'||char==='=') zoom(1.2);
  if(char==='-') zoom(1/1.2);
}
const sheetNow=()=>schemas?.active?$('schemasFrame')??$('schemasWorkspace'):mountMode?$('mountStage'):stage;
const moveZone=createZones(()=>[
  ['Barre du haut',document.querySelector('.studio-header')],['Outils',screen?.active?$('screenRail'):mountMode?$('mountToolsBar'):$('tools')],
  ['Bibliothèque',screen?.active||screen?.sideOpen?$('screenSide'):$('symbolPanel')],['Feuille',sheetNow()],['Message',$('sheetMessage')],['Question',$('pageAsk')],['Actions sur la sélection',$('objectBar')],
  ['Réglages',mountMode?$('modelPanel'):$('inspector')],['Pages',document.querySelector('.page-line')]
].filter(([,node])=>node));
const changeZone=back=>{const name=moveZone(back);if(name) $('statusText').textContent='Zone : '+name;};
keyboard.always('F6',e=>changeZone(e.shiftKey));
$('skipSheet').onclick=()=>sheetNow().focus({preventScroll:true});
window.addEventListener('resize',()=>{if(messages.kind) messages.place();});
keyboard.window({open:()=>$('dialog').open});
document.addEventListener('keydown',e=>keyboard.before(e),true);
document.addEventListener('keydown',e=>keyboard.press(e,{project:projectShortcut,sheet:sheetShortcut}));
document.addEventListener('keyup',e=>{if(e.key===' ') {space=false;if(tool!=='pan')stage.style.cursor=tool==='select'?'default':'crosshair';}});
window.addEventListener('blur',()=>{space=false;});
function currentSession() {
  return {history,future,view:pendingFit?null:{...view},bounds:oldBounds,activeMountIds,mountViews,
    mode:schemas?.active?'schemas':workspaceMode(),subject:mountEditor?.scope()};
}
function saveSessions() {
  if(!autosave()) return;
  const sessions=[];
  for(const page of project.pages) {
    const state=page===activePage()?currentSession():pageSessions.get(page.id);
    if(!state) continue;
    const {mode,subject,view,bounds,activeMountIds,mountViews,history}=state;
    sessions.push({id:page.id,mode,subject,view,bounds,ids:[...activeMountIds],views:[...mountViews]});
    try {saveUndo(sessionStorage,storageKey+'-undo-'+page.id,page.document,history,images);} catch {}
  }
  try {localStorage.setItem(storageKey+'-views',JSON.stringify(sessions));} catch {}
}
function readSessions() {
  try {
    const sessions=JSON.parse(localStorage.getItem(storageKey+'-views'));
    if(!Array.isArray(sessions)) return;
    for(const state of sessions.slice(0,40)) {
      const page=project.pages.find(p=>p.id===state?.id);
      if(!page) continue;
      const {mode,subject,view,bounds,ids,views}=state;
      const validView=view&&bounds&&[view.x,view.y,view.k,bounds.w,bounds.h].every(Number.isFinite)&&view.k>=.08&&view.k<=8;
      const mountViews=new Map(views.filter(([,v])=>v&&[v.x,v.y,v.w,v.h].every(Number.isFinite)&&v.w>0&&v.h>0));
      let history=[];
      try {history=loadUndo(sessionStorage,storageKey+'-undo-'+page.id,page.document,images);} catch {}
      pageSessions.set(page.id,{mode,subject,view:validView?view:null,bounds,mountViews,activeMountIds:new Map(ids),history});
    }
    const order=[...project.pages.filter(p=>p.id!==project.active),activePage()];
    journal.clear(order.flatMap(page=>(pageSessions.get(page.id)?.history??[]).map(()=>({page:page.id,kind:'doc'}))));
  } catch {}
}
function returnToWorkshop(session) {
  if(!session) return;
  if(session.mode==='schemas') openSchemas();
  else if(session.mode==='mounts') {
    schemas?.hide();
    openMountMode('physics',session.subject);
    refreshWorkspace();
  }
  else if(['draw','structure','chemistryMounts'].includes(session.mode)) setWorkMode(session.mode);
}
window.addEventListener('pagehide',()=>{
  saveSessions();
  try {keepTabCopy(localStorage,sessionStorage);} catch {}
});
const kindsOf=page=>pageKinds(page===activePage()?{...page,document:doc}:page,Object.fromEntries(Object.entries(physicsSections).map(([id,p])=>[id,p.name])));
const pageTip=(page,kinds)=>page.document.title+' · '+(kinds.length?(kinds.length>1?'Page mélangée : ':'')+kinds.map(k=>k.name).join(', '):'Page vide')+' · Double-clic pour renommer';
function renamePage(page) {
  modal('Renommer la page','<label>Nom de la page<input name="title" maxlength="96" required></label>',data=>{
    const title=data.get('title').trim();
    if(!title) throw Error('Saisis un nom.');
    if(page.id!==project.active) changePage(page.id);
    if(doc.title!==title) commit(()=>{doc.title=title;});
    setStatus('Page renommée · '+title);
  },'Renommer');
  const field=$('dialogForm').elements.title;field.value=page.document.title;field.select();
}
function duplicatePage(page) {
  if(project.pages.length>=40) {setStatus('Limite de 40 pages atteinte');return;}
  schemas?.flush();
  appendPage({...structuredClone(page===activePage()?doc:page.document),title:(page.document.title+' · copie').slice(0,96)},page);
}
function reorderPages(from,to) {
  if(!movePage(project.pages,from,to)) return;
  renderPageTabs();autosave();setStatus('Page déplacée en position '+(to+1));
  if($('dialog').open&&$('pageCards')) pageDialog();
}
const bindPage=createPageGestures({pages:()=>project.pages,rename:renamePage,duplicate:page=>{duplicatePage(page);$('dialog').close();},
  remove(page) {if(page.id!==project.active) changePage(page.id);removePage();},reorder:reorderPages});
function pageCards() {
  const grid=document.createElement('div');grid.id='pageCards';
  for(const page of project.pages) {
    const card=document.createElement('button'),picture=document.createElement('span'),name=document.createElement('b'),note=document.createElement('small');
    const kinds=kindsOf(page),source=page===activePage()?doc:page.document;
    card.type='button';picture.className='page-picture';name.textContent=page.document.title;note.textContent=kinds.map(k=>k.name).join(', ')||'Page vide';
    card.title=pageTip(page,kinds);card.setAttribute('aria-pressed',String(page.id===project.active));
    try {
      let image=null;
      if(source.atoms.length+source.items.length&&source.atoms.length+source.items.length<2000) image=drawingThumb(source);
      else if(page.schema?.objets?.length) {
        const text=schemas?.preview(page.schema.objets);
        if(text) {const box=document.createElement('template');box.innerHTML=text;image=box.content.firstElementChild;}
      }
      if(image) {
        for(const node of image.querySelectorAll?.('[id]')??[]) node.removeAttribute('id');
        image.setAttribute('aria-hidden','true');picture.append(image);
      } else picture.append(kindIcon(kinds));
    } catch {picture.append(kindIcon(kinds));}
    card.append(picture,name,note);
    let timer=0;
    card.onclick=e=>{clearTimeout(timer);if(e.detail>1) return;timer=setTimeout(()=>{if(page.id!==project.active) {changePage(page.id);if($('pageCards')) pageDialog();}},e.detail?260:0);};
    card.addEventListener('dblclick',()=>clearTimeout(timer));
    bindPage(card,page);grid.append(card);
  }
  $('dialogBody').prepend(grid);
  for(const image of grid.querySelectorAll?.('.page-picture svg:not([viewBox])')??[]) {
    const b=image.getBBox?.();if(b&&(b.width||b.height)) image.setAttribute('viewBox',[b.x-6,b.y-6,b.width+12,b.height+12].join(' '));
  }
}
function renderPageTabs() {
  const full=project.pages.length>=40;
  $('addPage').disabled=full;$('addPage').title=full?'Le projet contient déjà 40 pages':'Ajouter une page';
  const tabs=$('pageTabs');
  const buttons=project.pages.map(page=>{
    const button=document.createElement('button'),label=document.createElement('span');
    const active=page.id===project.active;
    const kinds=kindsOf(page);
    label.textContent=page.document.title;button.append(kindIcon(kinds),label);
    button.title=pageTip(page,kinds);button.classList.toggle('active',active);
    button.setAttribute('aria-pressed',String(active));button.onclick=()=>changePage(page.id);
    bindPage(button,page);
    return button;
  });
  tabs.replaceChildren(...buttons);
  $('addPage').disabled=project.pages.length>=40;
}
function renderPageGuide() {
  const guide=$('guide');
  if(!preferences.pageGuide) { guide.replaceChildren();return; }
  const page=activePage(),[w,h]=pageSize(page).map(mm=>mm*96/25.4),m=page.margin*96/25.4;
  const color=preferences.paper==='dark'?'#86ac9b':'#75998b';
  guide.replaceChildren(svg('rect',{x:-w/2,y:-h/2,width:w,height:h,fill:'none',stroke:color,'stroke-width':1}),
    svg('rect',{x:-w/2+m,y:-h/2+m,width:w-2*m,height:h-2*m,fill:'none',stroke:color,'stroke-dasharray':'5 5'}));
}
function changePage(id,force=false) {
  schemas?.flush();closeAsk();
  if(id===project.active&&!force) return;
  if(!force) {
    activePage().document=doc;
    pageSessions.set(project.active,currentSession());
  }
  project.active=id;
  const session=pageSessions.get(id);
  history=session?.history??[];future=session?.future??[];
  activeMountIds=session?.activeMountIds??new Map();
  mountViews=session?.mountViews??new Map();
  doc=activePage().document;returnToWorkshop(session);mountEditor?.page();schemas?.page();
  selection=new Set();measurement=[];mappingStart=null;continuousAtom=null;drag=null;draftPath=[];draftEnd=null;
  changed();
  pendingFit=!session?.view;
  if(session?.view) {
    view={...session.view};
    oldBounds=session.bounds;
  }
  resizeDrawing();
  setStatus('Page '+doc.title);
}
function appendPage(next=blank('Page '+(project.pages.length+1)),source=null,schema=null) {
  if(project.pages.length>=40) throw Error('Le projet contient déjà 40 pages.');
  const page=newPage(next);
  schemas?.flush();
  if(source) Object.assign(page,{paper:source.paper,orientation:source.orientation,margin:source.margin});
  if(source?.schema) page.schema={...structuredClone(source.schema),id:undefined};
  if(schema) page.schema=schema;
  project.pages.push(page);changePage(page.id);
}
let previousProject=null;
const snapshotKey='mimosa-snapshots-v1';
function snapshotsDialog() {
  let records=[];
  try {
    records=images.unpack(localStorage.getItem(snapshotKey)??'[]');
    if(!Array.isArray(records)) records=[];
  } catch {}
  modal('Versions du projet','<label>Nom du point de restauration<input name="name" maxlength="64" required></label>',data=>{
    schemas?.flush();
    const checked=validateProject({...project,pages:project.pages.map(page=>page===activePage()?{...page,document:doc}:page)});
    const name=data.get('name').trim();
    if(!name) throw Error('Saisis un nom.');
    const next=[{name,when:new Date().toISOString(),project:checked},...records].slice(0,6);
    try {localStorage.setItem(snapshotKey,images.pack(next));}
    catch {throw Error('Espace local insuffisant. Enregistre le projet au format Mimosa.');}
    setStatus('Version enregistrée');snapshotsDialog();return false;
  },'Enregistrer la version');
  const list=document.createElement('div');list.className='command-list';
  for(const snap of records.slice(0,6)) {
    if(!snap||typeof snap.name!=='string') continue;
    const b=document.createElement('button');b.type='button';
    b.textContent=`${snap.name} · ${new Date(snap.when).toLocaleString('fr-FR')}`;
    b.onclick=()=>modal('Ouvrir cette version','<p>Le projet courant reste accessible dans Pages → Revenir au projet précédent. Cette version demeure enregistrée.</p>',()=>{
      importProject(validateProject(snap.project),false);setStatus('Version du projet ouverte');
    },'Ouvrir');
    list.append(b);
  }
  $('dialogBody').append(list,storageNote());
}
function storageNote() {
  const box=document.createElement('div'),text=document.createElement('p');box.id='storageUse';text.className='muted';
  const {local,images:count,size,missing}=images.usage(),mo=n=>(n/1e6).toLocaleString('fr-FR',{maximumFractionDigits:1})+' Mo';
  text.textContent='Place utilisée : '+mo(local)+' sur environ 5 Mo'+(count?', et '+count+(count>1?' images rangées à part':' image rangée à part')+' ('+mo(size)+')':'')+'.'+
    (missing?' '+missing+(missing>1?' images introuvables':' image introuvable')+' dans ce navigateur.':'');
  box.append(text);
  images.old(storageKey).then(copy=>{
    if(typeof copy?.text!=='string') return;
    const button=document.createElement('button');button.type='button';
    button.textContent='Télécharger l’ancien travail · '+new Date(copy.when).toLocaleDateString('fr-FR');
    button.onclick=()=>download(copy.text,'orbproj','application/json',projectName()+' ancien');box.append(button);
  });
  return box;
}

function checkDrawingDialog() {
  const part=activeMolecule(),issues=checkDrawing(part);
  modal('Vérifier le dessin','',null);
  const wrapper=document.createElement('div');wrapper.className='command-list';
  for(const {ids,text} of issues) {
    const b=document.createElement('button');b.type='button';b.textContent=text;
    b.onclick=()=>{select(new Set(ids));setTool('select');$('dialog').close();setStatus(text);};wrapper.append(b);
    if(ids.length>1&&/étiquettes|trait sur/.test(text)){
      const move=document.createElement('button');move.type='button';move.textContent='Déplacer la première étiquette…';
      move.onclick=()=>{select(new Set([ids[0]]));$('dialog').close();numericTransformDialog();};wrapper.append(move);
    }
  }
  if(!issues.length) wrapper.textContent='Aucun signalement dans les contrôles du dessin.';
  $('dialogBody').append(wrapper);
}
function cleanDrawingAction() {
  const working=structuredClone(doc);
  const report=cleanDrawing(working,selection.size?selection:null);
  const moved=report.kept&&working.atoms.some((a,i)=>a.x!==doc.atoms[i].x||a.y!==doc.atoms[i].y);
  if(report.skipped){
    modal('Aperçu du nettoyage','',moved?()=>commit(()=>{doc.atoms=working.atoms;}):null,'Appliquer');
    const info=document.createElement('p');
    info.textContent=report.skipped+' composant(s) préservé(s) · '+[...new Set(report.reasons)].join(', ');
    $('dialogBody').append(info,moleculePreview(working));return;
  }
  if(moved) commit(()=>{doc.atoms=working.atoms;});
  setStatus(`${report.kept} composant(s) nettoyé(s)${report.skipped?` · ${report.skipped} ignoré(s) pour préserver les cycles, la stéréochimie ou la taille du dessin`:''}`);
}
function importProject(incoming,append) {
  schemas?.flush();
  if(append) {
    if(project.pages.length+incoming.pages.length>40) throw Error('L’ajout dépasserait la limite de 40 pages.');
    for(const page of incoming.pages) appendPage(page.document,page);
  } else {
    previousProject=project;project=incoming;pageSessions.clear();journal.clear();changePage(project.active,true);
  }
  setStatus('Projet importé');
}
function recoverProject() {
  modal('Récupérer la copie précédente',
    '<p>La copie sera vérifiée avant ouverture. Le projet en cours restera accessible dans Pages → Revenir au projet précédent.</p>',()=>{
      const recovered=localProject.recover();
      importProject(recovered,false);
      setStatus('Copie précédente ouverte');
    },'Récupérer');
}
$('rescueCopy').onclick=()=>{
  const key=projectKey+'-copy-'+uid();
  try {
    schemas?.flush();activePage().document=doc;
    const copy=projectStorage(localStorage,key,images);
    copy.save(project);
    sessionStorage.setItem('mimosa-copy',key);
    storageKey=key;localProject=copy;
    autosave();
    setStatus('Copie indépendante dans cet onglet. Télécharge-la avant de fermer.');
  } catch {setStatus('Copie impossible. Télécharge ton projet avant de fermer.');}
};
$('rescueHere').onclick=()=>{
  try {
    const latest=projectStorage(localStorage,storageKey,images);
    modal('Continuer ici','<p>Cette fenêtre remplacera la sauvegarde de l’autre fenêtre. Une copie de secours sera conservée. L’autre fenêtre ne pourra plus écraser tes changements.</p>',()=>{
      schemas?.flush();activePage().document=doc;
      try {latest.save(project,false,true);}
      catch {throw Error('Reprise impossible. La sauvegarde a changé ou l’espace manque. Télécharge le projet et réessaie.');}
      localProject=latest;autosave();setStatus('Cette fenêtre garde la sauvegarde.');
    },'Continuer ici');
  } catch {setStatus('Sauvegarde inaccessible. Télécharge le projet.');}
};
$('rescueSave').onclick=saveFile;
$('rescueOriginal').onclick=()=>download(localProject.original,'orbproj','application/json');
$('rescueOpen').onclick=recoverProject;
$('rescueResume').onclick=()=>modal('Réactiver la sauvegarde',
  '<p>Le projet ouvert remplacera les données locales illisibles. Télécharge ces données avant de les remplacer si tu souhaites les conserver.</p>',()=>{
    if(!autosave(true)) throw Error('Écriture impossible. Télécharge le projet.');
  },'Remplacer les données illisibles');
function recoverPage(id) {
  changePage(restorePage(project,id));
  setStatus('Page remise · '+doc.title);
}
function pageDialog() {
  const current=activePage(),number=project.pages.indexOf(current)+1;
  modal('Pages du projet',`<label>Nom du projet et du fichier<input name="projectName" maxlength="96"></label>
    <label>Format<select name="paper"><option>A4</option><option>A3</option><option>Letter</option></select></label>
    <label>Orientation<select name="orientation"><option value="portrait">Portrait</option><option value="landscape">Paysage</option></select></label>
    <label>Marge (mm)<input type="number" min="0" max="45" step="1" name="margin" required></label>
    <label class="toggle"><input type="checkbox" name="guide"> Afficher la page et ses marges</label>
    <div class="small-actions"><button type="button" id="duplicatePage">Dupliquer</button>
    <button type="button" id="pageEarlier" ${number===1?'disabled':''}>Déplacer à gauche</button>
    <button type="button" id="pageLater" ${number===project.pages.length?'disabled':''}>Déplacer à droite</button>
    <button type="button" id="dropPage" ${project.pages.length<2?'disabled':''}>Supprimer</button>
    ${previousProject?'<button type="button" id="previousProject">Revenir au projet précédent</button>':''}</div>`,data=>{
    const name=String(data.get('projectName')??'').trim();
    if(name) project.name=name;else delete project.name;
    current.paper=data.get('paper');current.orientation=data.get('orientation');current.margin=Number(data.get('margin'));
    preferences.pageGuide=data.has('guide');applyPreferences();autosave();
  },'Appliquer');
  const form=$('dialogForm').elements;
  if(form.projectName) {form.projectName.value=project.name??'';form.projectName.placeholder=projectName();}
  form.paper.value=current.paper;form.orientation.value=current.orientation;form.margin.value=current.margin;form.guide.checked=preferences.pageGuide;
  try {
    if(localProject?.hasBackup()) {
      const restore=document.createElement('button');
      restore.type='button';restore.id='recoverProject';
      restore.textContent='Récupérer la copie précédente';
      restore.onclick=recoverProject;
      $('dialogBody').append(restore);
    }
  } catch {}
  $('duplicatePage').onclick=()=>{duplicatePage(current);if(project.active!==current.id) $('dialog').close();};
  const reorder=delta=>{
    const index=project.pages.indexOf(current);
    if(movePage(project.pages,index,index+delta)) {renderPageTabs();autosave();pageDialog();}
  };
  $('pageEarlier').onclick=()=>reorder(-1);$('pageLater').onclick=()=>reorder(1);
  if(project.trash?.length) {
    const section=document.createElement('section'),heading=document.createElement('h3');
    section.className='page-trash';
    heading.textContent='Corbeille · '+project.trash.length+' / 10';
    section.append(heading);
    if(project.pages.length>=40) {
      const note=document.createElement('p');
      note.textContent='Limite de 40 pages atteinte. Libère une place pour remettre une page.';
      section.append(note);
    }
    for(const {page,index} of project.trash) {
      const row=document.createElement('p'),button=document.createElement('button');
      button.type='button';
      button.textContent='Remettre';
      button.disabled=project.pages.length>=40;
      button.setAttribute('aria-label','Remettre '+page.document.title);
      button.onclick=()=>{
        $('dialog').close();
        recoverPage(page.id);
      };
      row.append(button,document.createTextNode(' '+page.document.title+' · ancienne page '+(index+1)));
      section.append(row);
    }
    $('dialogBody').append(section);
  }
  pageCards();
  $('dropPage').onclick=removePage;
  if(!project.trash?.length) {const empty=document.createElement('p');empty.className='page-trash';empty.textContent='La corbeille est vide.';$('dialogBody').append(empty);}
  if($('previousProject')) $('previousProject').onclick=()=>{
    const old=previousProject;previousProject=project;project=old;pageSessions.clear();journal.clear();changePage(project.active,true);$('dialog').close();
  };
}
function removePage() {
  const current=activePage();
  modal('Supprimer cette page',
    '<p>La corbeille garde les 10 dernières pages supprimées sans leur historique. Elle est incluse dans le fichier projet (.orbproj).</p>'+
    (project.trash?.length===10?'<p>La page la plus ancienne de la corbeille sera définitivement effacée.</p>':''),()=>{
      schemas?.flush();
      current.document=doc;
      trashPage(project);
      pageSessions.delete(current.id);journal.forget(current.id);
      changePage(project.active,true);
      setStatus('Page supprimée — ');
      const undo=document.createElement('button');
      undo.type='button';
      undo.textContent='Annuler';
      undo.onclick=()=>recoverPage(current.id);
      $('statusText').append(undo);
    },'Supprimer');
}
function editCurve(target) {
  modal('Courbure et attaches',`<label>Courbure signée<input type="number" step=".05" min="-2" max="2" name="curve" required></label>
    <label class="toggle"><input type="checkbox" name="start"> Détacher le départ de ${target.startRef?'son objet':'la position courante'}</label>
    <label class="toggle"><input type="checkbox" name="end"> Détacher l’arrivée de ${target.endRef?'son objet':'la position courante'}</label>`,data=>{
    commit(()=>{
      const g=anchoredGraph(doc);
      const final=anchoredItem(target,g,(a,ref)=>electronLayout(a,g,{...paintOpts(),autoPairs:true})
        .find(p=>p.kind===ref.kind&&p.index===ref.index));
      target.curve=Number(data.get('curve'));
      if(data.has('start')) { delete target.startRef;target.x=final.x;target.y=final.y; }
      if(data.has('end')) { delete target.endRef;target.x2=final.x2;target.y2=final.y2; }
    });
  });
  $('dialogForm').elements.curve.value=target.curve??.45;
}
function measureAt(id) {
  if(measurement.length===measureMode) measurement=[];
  if(measurement.includes(id)) {setStatus('Choisis un autre atome.');return;}
  measurement.push(id);schedule();
  if(measurement.length<measureMode) {setStatus(`${measurement.length} / ${measureMode} atomes choisis`);return;}
  try {
    const m=geometryValues(doc,measurement);
    setStatus(m.distance!=null?`Distance sur le dessin · ${m.distance.toFixed(2)} unités`:`Angle du dessin · ${m.angle.toFixed(2)}°`);
  } catch(error) { setStatus(error.message); }
}
function mapAt(id) {
  if(!mappingStart) {mappingStart=id;setStatus('Sélectionne l’atome correspondant.');schedule();return;}
  const a=doc.atoms.find(a=>a.id===mappingStart),b=doc.atoms.find(a=>a.id===id);
  if(a===b||a.el!==b.el||a.isotope!==b.isotope&&(a.isotope!=null||b.isotope!=null)) {
    setStatus('Les deux atomes doivent être distincts et avoir le même élément et isotope.');return;
  }
  if(compiledParts().some(part=>part.atoms.includes(a)&&part.atoms.includes(b))) {
    setStatus('Choisis deux molécules différentes.');return;
  }
  const used=new Set(doc.atoms.filter(x=>x!==a&&x!==b).map(x=>x.map));
  let n=a.map&&!used.has(a.map)?a.map:b.map&&!used.has(b.map)?b.map:1;
  while(used.has(n)&&n<=999) n++;
  if(n>999) {setStatus('Tous les numéros de correspondance sont utilisés.');return;}
  commit(()=>{a.map=n;b.map=n;});mappingStart=null;schedule();
  setStatus('Correspondance '+n+' enregistrée');
}
function shortNumber(n) { return Number(n.toPrecision(6)).toLocaleString('fr-FR',{maximumFractionDigits:9}); }
function showError(error) {
  const text=errorText(error);
  if(text!==error?.message) console.error(error);
  setStatus(text,messageKind(text)==='hint'?'hint':'error');
}
function reactionChangesDialog() {
  const arrowId=doc.items.find(i=>selection.has(i.id)&&i.type==='arrow')?.id;
  const report=mappedReactionChanges(doc,arrowId);
  modal('Changements entre réactifs et produits','',null);
  const body=$('dialogBody'),coverage=document.createElement('p');
  coverage.textContent=report.unmapped?`${report.unmapped} atome(s) dessiné(s) sans correspondant. Le relevé couvre les atomes numérotés des deux côtés.`:'Tous les atomes dessinés ont un correspondant.';
  body.append(coverage);
  const table=document.createElement('table');
  table.className='dialog-table';
  table.innerHTML='<thead><tr><th>Atome</th><th>N.O. réactif</th><th>N.O. produit</th><th>Variation</th></tr></thead>';
  const list=document.createElement('tbody');
  for(const site of report.sites) {
    const row=document.createElement('tr'),cell=document.createElement('td'),focus=document.createElement('button');
    focus.type='button';focus.textContent=`${site.el}·${site.k}`;
    focus.onclick=()=>{select(new Set([site.before,site.after]));setTool('select');$('dialog').close();};
    cell.append(focus);row.append(cell);
    for(const value of [site.from,site.to,site.delta]) {const td=document.createElement('td');td.textContent=value??'?';row.append(td);}
    list.append(row);
  }
  table.append(list);body.append(table);
  const changes=document.createElement('ul');
  for(const {key,from,to} of report.bonds) {
    const li=document.createElement('li');
    li.textContent=`${key} · ${from===0?'liaison formée':to===0?'liaison rompue':'ordre modifié'} · ${from} → ${to}`;changes.append(li);
  }
  if(report.bonds.length) body.append(changes);
}
function redoxDialog() {
  modal('Équilibrer une réaction rédox',`<label>Première demi-équation<input name="first" required placeholder="MnO4^- → Mn^2+"></label>
    <label>Deuxième demi-équation (facultative)<input name="second" placeholder="Fe^2+ → Fe^3+"></label>
    <label>Milieu<select name="medium"><option value="acid">Acide</option><option value="base">Basique</option></select></label>`,data=>{
    const medium=data.get('medium'),first=redoxHalf(data.get('first'),medium),secondText=data.get('second').trim();
    const second=secondText?redoxHalf(secondText,medium):null;
    const combined=second?redoxCombine(first,second):null;
    modal('Bilan rédox justifié','',null);
    const body=$('dialogBody');
    for(const half of [first,second].filter(Boolean)) {
      const title=document.createElement('h3');
      title.textContent=`${half.electrons>0n?'Réduction':'Oxydation'} · ${half.electrons>0n?half.electrons:-half.electrons} e⁻`;
      const steps=document.createElement('ol');
      for(const {label,equation} of half.steps) {
        const li=document.createElement('li'),p=document.createElement('p');
        li.textContent=label;p.textContent=equation;p.className='redox-equation';li.append(p);steps.append(li);
      }
      body.append(title,steps);
    }
    if(combined) {
      const title=document.createElement('h3'),note=document.createElement('p'),equation=document.createElement('p');
      title.textContent='Équation globale';
      note.textContent=`On multiplie les demi-équations par ${combined.factors[0]} et ${combined.factors[1]}. Les ${combined.electrons} e⁻ échangés se simplifient.`;
      equation.textContent=combined.equation;equation.className='redox-equation';
      body.append(title,note,equation);
    }
    return false;
  },'Équilibrer');
}
function reactionDialog() {
  modal('Bilan stœchiométrique',`<label>Source<select name="mode" id="reactionMode"><option value="drawing">Dessin de la page</option><option value="text">Équation saisie</option></select></label>
    <p class="muted" id="reactionDrawingHelp">Sélectionne la flèche d’une étape ou utilise une seule flèche sur la page.</p>
    <label id="reactionText" hidden>Équation<textarea name="equation" placeholder="Fe2O3 + CO → Fe + CO2"></textarea></label>
    <p class="muted" id="reactionTextHelp" hidden>Sépare les espèces par « espace + espace ». Utilise Fe³⁺ ou Fe^3+, [13C]H4 pour un isotope et 2 H2O pour un coefficient. Le bilan recalcule les coefficients minimaux.</p>
    <pre id="balancePreview" style="white-space:pre-wrap;overflow-wrap:anywhere"></pre>
    <div id="reactionResults"></div>`,data=>{
    const chosen=doc.items.find(i=>selection.has(i.id)&&i.type==='arrow');
    const sides=data.get('mode')==='text'?textReaction(data.get('equation')):reactionFromDrawing(doc,chosen?.id);
    previewBalance(sides);
    const coefficients=balance(...sides);
    fillReactionResults(sides,coefficients);
    return false;
  },'Équilibrer');
  function previewBalance(sides){
    const lines=sides.flat().map(s=>(s.coefficient?s.coefficient+' × ':'')+s.label+' · '+[...s.counts].map(([el,n])=>el+' × '+n).join(', ')+' · charge '+s.charge);
    lines.push('Matrice · réactifs (+), produits (−)',...balanceMatrix(...sides).map(r=>r.key+'   '+r.values.join('   ')));
    $('balancePreview').textContent=lines.join('\n');
  }
  const eq=$('reactionText').querySelector('textarea');
  if(eq) eq.oninput=()=>{
    try {previewBalance(textReaction(eq.value));}catch(e){$('balancePreview').textContent=e.message;}
  };
  const mode=$('reactionMode');
  mode.onchange=()=>{
    $('balancePreview').textContent='';
    const text=mode.value==='text';
    $('reactionText').hidden=!text;$('reactionTextHelp').hidden=!text;$('reactionDrawingHelp').hidden=text;
    $('reactionResults').replaceChildren();
  };
  if(!doc.items.some(i=>i.type==='arrow')) { mode.value='text';mode.onchange(); }
}
function fillReactionResults(sides,coefficients) {
  const results=$('reactionResults'),view=document.createElement('p');
  let i=0;
  const speciesLabel=s=>s.charge&&!/[+\-−⁻⁺]$/.test(s.label)?s.label+'^'+(Math.abs(s.charge)===1?'':Math.abs(s.charge))+(s.charge>0?'+':'−'):s.label;
  const equation=sides.map(side=>side.map(s=>{ const n=coefficients[i++];return (n===1?'':n+' ')+speciesLabel(s); }).join(' + ')).join(' → ');
  view.className='equation-display';view.textContent=equation;
  const detail=document.createElement('p');
  detail.className='muted';detail.textContent='Renseigne les quantités initiales pour calculer l’avancement maximal et les quantités théoriques.';
  const table=document.createElement('table');table.className='dialog-table';
  const head=document.createElement('tr');
  for(const label of ['Espèce','Coeff.','n initial (mol)','n final (mol)','m finale (g)']) {
    const th=document.createElement('th');th.textContent=label;head.append(th);
  }
  table.append(head);
  const fields=[],final=[];
  for(const [i,s] of sides.flat().entries()) {
    const row=document.createElement('tr');
    const cells=Array.from({length:5},()=>document.createElement('td'));
    cells[0].textContent=speciesLabel(s);cells[1].textContent=coefficients[i];
    if(i<sides[0].length) {
      const field=document.createElement('input');field.type='number';field.min='0';field.step='any';
      field.setAttribute('aria-label','Quantité de '+speciesLabel(s));fields.push(field);cells[2].append(field);
    } else cells[2].textContent='0';
    final.push(cells.slice(3));cells[3].textContent='—';cells[4].textContent='—';
    row.append(...cells);table.append(row);
  }
  const actions=document.createElement('div');actions.className='small-actions';
  const solve=document.createElement('button'),save=document.createElement('button'),result=document.createElement('p');
  solve.type='button';solve.textContent='Calculer les quantités';
  save.type='button';save.textContent='Exporter le bilan CSV';
  result.className='muted';
  let quantities=null;
  solve.onclick=()=>{
    try {
      quantities=reactionTable(sides,coefficients,fields.map(field=>field.value.trim()===''?null:Number(field.value)));
      quantities.rows.forEach((v,i)=>{
        final[i][0].textContent=shortNumber(v.moles);final[i][1].textContent=v.grams==null?'—':shortNumber(v.grams);
      });
      result.textContent=`Avancement maximal ${shortNumber(quantities.extent)} mol · Limitant(s) : ${quantities.limiting.map(i=>speciesLabel(sides[0][i])).join(', ')}`;
    } catch(error) { result.textContent=error.message; }
  };
  save.onclick=()=>download(csv([['Espèce','Côté','Coefficient','n final (mol)','m finale (g)'],
    ...sides.flat().map((s,i)=>[speciesLabel(s),i<sides[0].length?'Réactif':'Produit',coefficients[i],
      quantities?.rows[i].moles,quantities?.rows[i].grams])]),'csv','text/csv;charset=utf-8');
  actions.append(solve,save);results.replaceChildren(view,detail,table,actions,result);
}
function labDialog(wanted='') {
  const panel=$('labPanel'),form=$('labForm'),select=$('labTool'),fields=$('labFields');
  const result=$('labResult'),error=$('labError'),origin=document.activeElement;
  const close=()=>{
    panel.hidden=true;
    document.body.classList.remove('lab-open');
    if(origin?.isConnected&&origin.getClientRects().length) origin.focus();
    else $('palette').focus();
    if(panel.contains(document.activeElement)) document.activeElement.blur();
  };
  $('labClose').onclick=close;
  panel.onkeydown=e=>{
    if(e.key==='Escape') {e.preventDefault();close();}
    e.stopPropagation();
  };
  panel.hidden=false;
  document.body.classList.add('lab-open');
  if(!select.options.length) {
    const drafts=new Map();
    const clear=()=>{result.hidden=true;error.textContent='';};
    for(const [key,tool] of Object.entries(labTools)) select.add(new Option(tool.title,key));
    select.onchange=()=>{
      clear();
      const tool=select.value;
      if(!drafts.has(tool)) {
        const group=document.createElement('div');
        for(const [name,title] of labTools[tool].fields) {
          const label=document.createElement('label'),input=document.createElement('input');
          input.name=name;input.inputMode='decimal';input.required=true;
          label.append(title,input);group.append(label);
        }
        drafts.set(tool,group);
      }
      fields.replaceChildren(drafts.get(tool));
    };
    fields.oninput=clear;
    select.onchange();
    form.onsubmit=e=>{
      e.preventDefault();clear();
      try {
        const data=new FormData(form),key=select.value,tool=labTools[key];
        const [label,value]=labResult(key,Object.fromEntries(data));
        if(!Number.isFinite(value)) throw Error('Résultat hors plage.');
        result.textContent=label+' · '+shortNumber(value)+' — '+tool.title+' · '+
          tool.fields.map(([k,name])=>name+' = '+data.get(k)).join(' · ')+
          (['buffer','weakAcid','amphiprotic'].includes(key)?' · Solution idéale, activités approchées par les concentrations réduites.':'');
        result.hidden=false;result.scrollIntoView({block:'nearest'});
      } catch(err) {error.textContent=err.message;error.scrollIntoView({block:'nearest'});}
    };
  }
  if(labTools[wanted]) {select.value=wanted;select.onchange();}
  select.focus();
}
function ionicStrengthDialog() {
  modal('Force ionique','<label>Charge entière et concentration (mol/L)<textarea name="ions" rows="6" placeholder="1;0,10&#10;-1;0,10" required></textarea></label><p class="muted">Une espèce par ligne, deux colonnes séparées par un point-virgule. Utilise les concentrations finales des ions et inclus les contre-ions.</p>',data=>{
    const raw=data.get('ions').trim().split(/\r?\n/).filter(s=>s.trim());
    const rows=raw.map(line=>line.split(';').map(value=>value.trim()?Number(value.trim().replace(',','.')):NaN));
    if(rows.some(row=>row.length!==2)) throw Error('Chaque ligne doit avoir exactement deux colonnes.');
    const {strength,imbalance}=ionicStrength(rows);
    modal('Résultat de force ionique','',null);
    const p=document.createElement('p');p.textContent=`I = ½ Σ cᵢ zᵢ² = ${shortNumber(strength)} mol/L`;
    const q=document.createElement('p');
    q.textContent=Math.abs(imbalance)<=1e-8?'Bilan des charges nul.':`Bilan Σ cᵢ zᵢ = ${shortNumber(imbalance)} mol/L. Vérifie les contre-ions saisis.`;
    $('dialogBody').append(p,q);return false;
  },'Calculer');
}

function uncertaintyDialog() {
  const values=text=>text.trim().split(/[;\s]+/).filter(Boolean).map(s=>Number(s.replace(',','.')));
  modal('Incertitudes de mesure',`<label>Mesures répétées (même unité, séparateur « ; »)<textarea name="samples" rows="4" required></textarea></label>
    <label>Demi-largeurs indépendantes de type B (même unité, facultatives)<input name="rectangular" placeholder="0,05; 0,10"></label>
    <label>Facteur d’élargissement k<input name="k" type="number" step="any" min="0.01" max="10" value="2" required></label>
    <p class="muted">L’incertitude de type A repose sur l’écart-type de la moyenne. Les composantes de type B sont supposées rectangulaires et indépendantes, dans l’unité de la grandeur mesurée. k est fourni par l’utilisateur.</p>`,data=>{
    const report=uncertaintyBudget(values(data.get('samples')),values(data.get('rectangular')),Number(data.get('k')));
    modal('Bilan d’incertitude','',null);
    const entries=[['Moyenne',report.mean],['Écart-type des mesures',report.standardDeviation],['Type A',report.typeA],
      ['Type B',report.typeB],['Incertitude-type composée',report.combined],[`Incertitude élargie (k = ${report.k})`,report.expanded]];
    $('dialogBody').append(...entries.map(([label,value])=>metric(label,shortNumber(value))));
    return false;
  },'Calculer');
}

function topologicalDialog() {
  const source=analysisSource();
  if(!source) return;
  const r=topologicalDescriptors(source);
  const percent=r.fractionSp3===null?'Indéfini (aucun carbone)':(100*r.fractionSp3).toLocaleString('fr-FR',{maximumFractionDigits:2})+' %';
  modal('Descripteurs topologiques',`<div class="equation-display">
    <p>Atomes lourds · ${r.heavy}</p><p>Hétéroatomes · ${r.hetero}</p>
    <p>Fraction de carbone sp³ · ${percent}</p><p>Premier indice de Zagreb · ${r.zagreb}</p></div>
    <p class="muted">Les atomes lourds excluent H, D et T. Les hétéroatomes excluent aussi le carbone. Le premier indice de Zagreb est la somme des carrés des degrés dans le graphe sans hydrogènes. La fraction sp³ repère les carbones neutres, non radicaires et non aromatiques dont les liaisons dessinées sont simples.</p>`,null);
}
function exportLanePlate(plate) {
  download(csv([['Piste','Nom','Position relative','Distance parcourue (mm)','Largeur (mm)','Hauteur (mm)','Intensité','Couleur','Taille du marqueur','Unité'],
    ...plateRows(plate).map(m=>[m.lane,/^[=+@-]/.test(m.name.trim())?"'"+m.name:m.name,m.ratio,m.distance,m.w,m.h,m.opacity,m.color,m.size,plate.unit])]),'csv','text/csv;charset=utf-8');
}

function lanePlateDialog(kind,target=null) {
  const gel=kind==='gel';
  const initial=target?.plate??{width:75,height:100,start:gel?14:84,end:gel?88:13,unit:'pb',
    lanes:gel?['Marqueur','Échantillon']:['Référence','Mélange','Échantillon'],
    marks:gel?[{lane:1,ratio:.15,w:16,h:1.5,opacity:.8,color:'#284c81',size:2300},
      {lane:1,ratio:.30,w:16,h:1.5,opacity:.8,color:'#284c81',size:1500},
      {lane:1,ratio:.62,w:16,h:1.5,opacity:.8,color:'#284c81',size:600},
      {lane:2,ratio:.45,w:16,h:2,opacity:.9,color:'#323b70',size:null}]
      :[{lane:1,ratio:.58,w:5,h:4,opacity:.9,color:'#6e4a95'},{lane:2,ratio:.58,w:6,h:4,opacity:.7,color:'#6e4a95'},
        {lane:2,ratio:.26,w:5,h:6,opacity:.65,color:'#3f7868'},{lane:3,ratio:.26,w:5,h:4,opacity:.8,color:'#3f7868'}]};
  const field=(label,key)=>`<label>${label}<input type="number" step="any" name="${key}" value="${initial[key]}" required></label>`;
  modal(gel?'Gel d’électrophorèse':'Plaque de CCM',
    field('Largeur (mm)','width')+field('Hauteur (mm)','height')+
    field(gel?'Puits, depuis le bord supérieur (mm)':'Ligne de dépôt, depuis le bord supérieur (mm)','start')+
    field('Front de migration, depuis le bord supérieur (mm)','end')+
    (gel?`<label>Unité des marqueurs<select name="unit"><option value="pb">Paires de bases (pb)</option><option value="kDa" ${initial.unit==='kDa'?'selected':''}>Masse (kDa)</option></select></label>`:'')+
    `<label>Une piste par ligne<textarea name="lanes" rows="3" maxlength="700" required></textarea></label>
    <label>Une ${gel?'bande':'tache'} par ligne<textarea name="marks" rows="6" maxlength="15000"></textarea></label>
    <p class="muted">Colonnes séparées par un point-virgule. Piste (1, 2, …), ${gel?'position relative':'Rf'} (0 à 1), largeur (mm), hauteur (mm), intensité (0,05 à 1), couleur hexadécimale${gel?', taille connue du marqueur (facultative)':''}.</p>`,data=>{
      const plate=parseLanePlate(Object.fromEntries(data),kind),k=96/25.4;
      if(target) {
        commit(()=>{
          const signX=target.x2>=target.x?1:-1,signY=target.y2>=target.y?1:-1;
          const sx=Math.abs(target.x2-target.x)/target.plate.width||k;
          const sy=Math.abs(target.y2-target.y)/target.plate.height||k;
          target.x2=target.x+signX*plate.width*sx;
          target.y2=target.y+signY*plate.height*sy;
          target.plate=plate;
        });
      } else {
        const center=world({x:stage.clientWidth/2,y:stage.clientHeight/2});
        const dx=plate.width*k/2,dy=plate.height*k/2;
        const made=item('shape',center.x-dx,center.y-dy,{x2:center.x+dx,y2:center.y+dy,style:'laneplate',plate});
        commit(()=>{doc.items.push(made);selection=new Set([made.id]);});
        setTool('select');
      }
    },target?'Appliquer':'Insérer');
  const dialog=$('dialogBody');
  const laneField=dialog.querySelector('[name=lanes]'),markField=dialog.querySelector('[name=marks]');
  if(laneField&&markField) {
    laneField.value=initial.lanes.join('\n');
    markField.value=initial.marks.map(m=>[m.lane,m.ratio,m.w,m.h,m.opacity,m.color,...(gel?[m.size??'']:[])].join(';')).join('\n');
  }
}

function gelCalibrationDialog(plate) {
  const options=plate.lanes.map((_,i)=>`<option value="${i+1}">Piste ${i+1}</option>`).join('');
  modal('Étalonnage du gel',`<label>Piste du marqueur<select name="lane">${options}</select></label>
    <p class="muted">Au moins trois marqueurs renseignés. Le modèle ajuste log₁₀(taille) en fonction de la position relative. L’estimation reste dans l’intervalle des marqueurs.</p>`,data=>{
    const r=gelCalibration(plate,Number(data.get('lane')));
    const formatted=x=>x===null?'Hors étalonnage (ou indéfini)':x.toLocaleString('fr-FR',{maximumSignificantDigits:5});
    modal('Résultats de l’étalonnage du gel','',null);
    const parent=$('dialogBody'),text=document.createElement('p');
    text.textContent=`R² ${formatted(r.r2)} · pente ${formatted(r.slope)} · ordonnée à l’origine ${formatted(r.offset)}`;
    parent.append(text,plot([{points:r.residuals.map(([x,y])=>[x,y]),dots:true}],{xLabel:'Position relative',yLabel:'log₁₀(taille)'}));
    for(const m of r.estimates) {
      const row=document.createElement('p');
      row.textContent=`Piste ${m.lane} · position ${formatted(m.ratio)} · ${m.estimate===null?formatted(null):formatted(m.estimate)+' '+plate.unit}`;
      parent.append(row);
    }
    return false;
  },'Étalonner');
}

function decodeLocalRaster(file) {
  return new Promise((resolve,reject)=>{
    if(!['image/png','image/jpeg','image/gif','image/webp'].includes(file.type)||file.size>2e6) {
      reject(Error('Choisis une image PNG, JPEG, GIF ou WebP de moins de 2 Mo.'));return;
    }
    const reader=new FileReader();
    reader.onerror=()=>reject(Error('Lecture de l’image impossible.'));
    reader.onload=async()=>{
      if(!safeImage(reader.result)) {reject(Error('Image illisible.'));return;}
      const image=new Image();image.src=reader.result;
      try {
        await image.decode();
        resolve({data:reader.result,w:image.naturalWidth,h:image.naturalHeight});
      } catch {reject(Error('Image illisible.'));}
    };
    reader.readAsDataURL(file);
  });
}
function photoMigrationDialog(gel) {
  let picture=null,points=[],corners=[],request=0,displayScale=1;
  const title=gel?'Mesurer la migration sur une photo de gel':'Mesurer les Rf sur une photo de CCM';
  modal(title,`<label>Photographie locale<input id="migrationPhoto" type="file" accept="image/png,image/jpeg,image/gif,image/webp"></label>
    <label>Distance réelle départ → front en mm (facultative)<input id="migrationDistance" type="number" step="any" min="0.1" max="1000"></label>
    <p class="muted">Choisis le départ et le front sur le même axe de migration, puis clique au centre de chaque ${gel?'bande':'tache'}. Sur une photo oblique, pointe les quatre coins en premier. Les positions sont projetées sur cet axe.</p>
    <label><input id="rectify" type="checkbox"> Corriger la perspective · haut gauche, haut droit, bas droit, bas gauche</label><div id="migrationPreview"></div><p id="migrationStatus" aria-live="polite"></p><div id="migrationTable"></div>
    <div class="small-actions"><button type="button" id="migrationUndo">Retirer le dernier point</button>
    <button type="button" id="migrationCsv">Exporter les mesures en CSV</button></div>`,()=>{
    if(!picture||points.length<3) throw Error('Renseigne le départ, le front et au moins un point de mesure.');
    const measures=measure(),center=world({x:stage.clientWidth/2,y:stage.clientHeight/2}),scale=displayScale*.65;
    const w=picture.w*scale,h=picture.h*scale,x=center.x-w/2,y=center.y-h/2,group=uid();
    const [start,front]=points;
    const pieces=[item('shape',x,y,{style:'image',image:picture.data,x2:x+w,y2:y+h,group}),
      item('shape',x+start.x*scale,y+start.y*scale,{style:'line',x2:x+front.x*scale,y2:y+front.y*scale,
        color:'#f19a21',dash:'dash',strokeSize:1.6,group})];
    for(const [i,p] of points.slice(2).entries()) {
      const px=x+p.x*scale,py=y+p.y*scale,color=measures[i].inRange?'#db2525':'#895000';
      pieces.push(item('shape',px-4,py-4,{style:'ellipse',x2:px+4,y2:py+4,color,strokeSize:1.8,group}),
        item('text',px+5,py-4,{text:String(i+1),textSize:12,color,group}));
    }
    if(doc.items.length+pieces.length>50000) throw Error('Les annotations dépasseraient la capacité de la page.');
    commit(()=>{doc.items.push(...pieces);selection=new Set(pieces.map(p=>p.id));});
    setTool('select');
  },'Insérer la photo annotée');
  const input=$('migrationPhoto'),preview=$('migrationPreview'),distance=$('migrationDistance'),status=$('migrationStatus'),table=$('migrationTable');
  const measure=()=>{
    const [a,b,...rest]=$('rectify').checked?rectifyPlate(corners,points):points;
    return migrationFromPhoto(a,b,rest,distance.value===''?null:Number(distance.value));
  };
  const resultRows=()=>measure().map((m,i)=>[i+1,m.pixels.toFixed(2),m.ratio.toFixed(4),
    m.millimeters?.toFixed(2)??'',m.inRange?'Dans l’intervalle':'Hors intervalle']);
  const headings=['Point','Distance (px)',gel?'Position relative':'Rf','Distance (mm)','État'];
  function redraw() {
    table.replaceChildren();preview.replaceChildren();
    if(!picture) {status.textContent='Choisis une photographie.';return;}
    status.textContent=['Clique sur la ligne de départ.','Clique sur le front.','Clique sur les taches ou bandes à mesurer.'][Math.min(2,points.length)];
    headings[1]=$('rectify').checked?'Distance rectifiée (hauteur = 1000)':'Distance (px)';
    if($('rectify').checked&&corners.length<4) status.textContent='Coin '+(corners.length+1)+' · '+['haut gauche','haut droit','bas droit','bas gauche'][corners.length];
    displayScale=Math.min(1,570/picture.w,410/picture.h);
    const surface=svg('svg',{viewBox:`0 0 ${picture.w} ${picture.h}`,width:picture.w*displayScale,height:picture.h*displayScale,
      role:'img','aria-label':'Photographie pour le pointage manuel'});
    surface.append(svg('image',{href:picture.data,x:0,y:0,width:picture.w,height:picture.h}));
    const radius=4/displayScale;
    for(const p of corners) surface.append(svg('circle',{cx:p.x,cy:p.y,r:radius,fill:'#099'}));
    if(points.length>=2) surface.append(svg('line',{x1:points[0].x,y1:points[0].y,x2:points[1].x,y2:points[1].y,stroke:'#ffb230',
      'stroke-width':2/displayScale,'pointer-events':'none'}));
    for(const [i,p] of points.entries()) {
      surface.append(svg('circle',{cx:p.x,cy:p.y,r:radius,stroke:'#fff','stroke-width':1/displayScale,
        fill:i<2?'#e98b16':'#db2525','pointer-events':'none'}));
      if(i>=2) surface.append(svg('text',{x:p.x+radius*1.6,y:p.y,fill:'#fff',stroke:'#222','stroke-width':1.5/displayScale,
        'paint-order':'stroke','font-size':12/displayScale,'pointer-events':'none'},String(i-1)));
    }
    surface.onclick=e=>{
      if(points.length>=162) {status.textContent='La mesure accepte au plus 160 marques.';return;}
      const r=surface.getBoundingClientRect();
      ($('rectify').checked&&corners.length<4?corners:points).push({x:(e.clientX-r.left)*picture.w/r.width,y:(e.clientY-r.top)*picture.h/r.height});redraw();
    };
    preview.append(surface);
    if(points.length<2) return;
    try {
      const output=document.createElement('table');output.className='dialog-table';
      for(const [i,row] of [headings,...resultRows()].entries()) {
        const tr=document.createElement('tr');
        for(const value of row) {const td=document.createElement(i?'td':'th');td.textContent=String(value);tr.append(td);}
        output.append(tr);
      }
      table.append(output);
    } catch(error) {status.textContent=error.message;}
  }
  input.onchange=async()=>{
    const file=input.files[0],turn=++request;
    if(!file) return;
    try {
      const decoded=await decodeLocalRaster(file);
      if(turn!==request||!input.isConnected) return;
      picture=decoded;corners=[];points=[];redraw();
    } catch(error) {if(turn===request&&input.isConnected) status.textContent=error.message;}
  };
  distance.oninput=redraw;
  $('rectify').onchange=()=>{corners=[];redraw();};
  $('migrationUndo').onclick=()=>{(points.length?points:corners).pop();redraw();};
  $('migrationCsv').onclick=()=>{
    try {
      if(points.length<3) throw Error('Place le départ, le front et au moins un point.');
      download(csv([headings,...resultRows()]),'csv','text/csv;charset=utf-8');
    } catch(error) {status.textContent=error.message;}
  };
  redraw();
}
function experimentalFitDialog(mode='calibration') {
  const arrhenius=mode==='arrhenius',thermo=mode==='vanthoff',thermal=arrhenius||thermo;
  const title=arrhenius?'Ajustement d’Arrhenius':thermo?'Ajustement de Van ’t Hoff':'Droite d’étalonnage';
  const label=arrhenius?'Température (K) et constante k (même unité sur chaque ligne)':thermo?'Température (K) et constante d’équilibre sans dimension':'Concentration et signal dans des unités fixes';
  const example=thermal?'298; 0,018\n308; 0,036\n318; 0,067':'0; 0,01\n1; 0,21\n2; 0,41';
  modal(title,`<label>${label}<textarea name="points" rows="7" placeholder="${example}" required></textarea></label>
    <p class="muted">Deux colonnes séparées par un point-virgule, au moins trois mesures.</p>
    ${arrhenius?'':thermo?'<label>Température cible (K, facultative)<input name="target" inputmode="decimal"></label>':'<label>Signal de l’échantillon (facultatif)<input name="signal" inputmode="decimal"></label>'}
    ${thermal?`<div class="solution-grid"><label>T minimale (K, facultative)<input name="lower"></label>
      <label>T maximale (K, facultative)<input name="upper"></label>
      ${arrhenius?'<label>Unité de k et de A<input name="kUnit" value="s⁻¹" maxlength="32" required></label>':''}</div>`:''}
    <div id="experimentalFitResult"  aria-live="polite"></div>`,data=>{
    const raw=dataPairs(data.get('points'));
    const bound=key=>data.get(key)?.trim()?Number(data.get(key).replace(',','.')):null;
    const points=thermal?regressionRange(raw,bound('lower'),bound('upper')).used:raw;
    const unit=data.get('kUnit')?.trim();
    if(arrhenius&&!unit) throw Error('Précise l’unité de k.');
    const signal=data.get('signal')?.trim()??'';
    const target=data.get('target')?.trim()??'';
    const result=arrhenius?arrheniusFit(points):thermo?vanTHoffFit(points,target?Number(target.replace(',','.')):null):linearCalibration(points,signal?Number(signal.replace(',','.')):null);
    const parent=$('experimentalFitResult');
    const n=x=>x===null?'indéfini':x.toLocaleString('fr-FR',{maximumSignificantDigits:7});
    const add=(line)=>{const p=document.createElement('p');p.textContent=line;parent.append(p);};
    parent.replaceChildren();
    const xLabel=thermal?'1/T (K⁻¹)':'Concentration',yLabel=arrhenius?'ln(k / unité)':thermo?'ln(K)':'Signal';
    if(thermal) add(`Régression sur ${points.length} mesures de ${n(points[0][0])} à ${n(points.at(-1)[0])} K. Cercles rouges mesurés, droite verte ajustée.`);
    add(`${yLabel} en fonction de ${xLabel} · pente ${n(result.slope)} · ordonnée à l’origine ${n(result.offset)} · R² ${n(result.r2)}`);
    if(arrhenius) add(`Énergie d’activation apparente ${n(result.energy)} kJ/mol · facteur préexponentiel ${n(result.preexponential)} ${unit}. Un bon ajustement ne démontre pas un mécanisme.`);
    if(thermo) {
      add(`ΔᵣH° ${n(result.enthalpy)} kJ/mol · ΔᵣS° ${n(result.entropy)} J/(mol·K). Ces valeurs sont supposées constantes sur l’intervalle mesuré.`);
      if(target) add(`K ${n(result.equilibrium)} · ln(K) ${n(result.lnK)} · ΔᵣG° ${n(result.freeEnergy)} kJ/mol${result.extrapolated?' (extrapolation)':''}`);
    }
    if(signal) add(result.inverted===null?'Conversion impossible sur une droite de pente nulle.':
      `Concentration estimée ${n(result.inverted)}${result.extrapolated?' (extrapolation hors de l’intervalle des étalons)':''}`);
    if(!thermal) add('Incertitudes types · pente '+n(result.slopeError)+(result.inverseError==null?'':' · concentration '+n(result.inverseError))+' (régression ordinaire, variance constante, une lecture inconnue).');
    const observed=result.residuals.map(([x,y])=>[x,y]).sort((a,b)=>a[0]-b[0]);
    const fitted=[observed[0][0],observed.at(-1)[0]].map(x=>[x,result.offset+result.slope*x]);
    const compact=parent.clientWidth<520;
    parent.append(plot([{points:fitted},{points:observed,dots:true,ring:true}],
      {xLabel,yLabel,compact}));
    if(thermal) {
      add('Résidus logarithmiques · mesure − calcul');
      parent.append(plot([{points:result.residuals.map(([x,,r])=>[x,r]),dots:true,color:'#ad3853'}],
        {xLabel,yLabel:'Résidu',zero:true,compact}));
    }
    const table=document.createElement('table');table.className='dialog-table';
    for(const [index,row] of [[xLabel,yLabel,'Résidu'],...result.residuals.map(row=>row.map(n))].entries()) {
      const tr=document.createElement('tr');
      for(const value of row) {const td=document.createElement(index?'td':'th');td.textContent=value;tr.append(td);}
      table.append(tr);
    }
    parent.append(table);
    return false;
  },'Ajuster');
  if(thermal) {
    $('dialog').classList.add('chemistry-dialog');
    for(const field of $('dialogBody').querySelectorAll('[name]')) field.oninput=()=>$('experimentalFitResult').replaceChildren();
  }
}
function spatialDialog() {
  let pitch=.35,yaw=.4;
  const current=activeMolecule();
  modal('Aperçu spatial',`<label>Structure<select name="model" id="spatialModel">
    <option value="drawing">Dessin courant</option>${Object.entries(vseprModels).map(([key,[label]])=>`<option value="${key}">${label}</option>`).join('')}</select></label>
    <div id="spatialView"></div><div id="spatialControls"><label>Rotation horizontale<input id="spatialYaw" type="range" min="-180" max="180" value="23"></label>
    <label>Inclinaison<input id="spatialPitch" type="range" min="-180" max="180" value="20"></label></div>
    <p id="spatialNote" class="muted"></p><div class="small-actions"><button id="saveXyz" type="button">Exporter XYZ</button></div>`,data=>{
      const key=data.get('model');
      if(key==='drawing') throw Error('Choisis un modèle VSEPR à insérer.');
      const p=world({x:stage.clientWidth/2,y:stage.clientHeight/2});
      commit(()=>{selection=merge(doc,vseprModel(key),p.x,p.y);});
    },'Insérer le modèle');
  const select=$('spatialModel'),holder=$('spatialView');
  const chosen=()=>select.value==='drawing'?current:vseprModel(select.value);
  const redraw=()=>{
    const molecule=chosen();
    if(molecule.atoms.length>800) { holder.textContent='Sélectionne un composant de 800 atomes au maximum.';$('saveXyz').disabled=true;return; }
    const {board,actual}=spatialSvg(molecule,pitch,yaw);holder.replaceChildren(board);
    $('spatialNote').textContent=select.value!=='drawing'?'Géométrie VSEPR idéale. Les longueurs servent à la visualisation.':
      actual?'Coordonnées 3D de la structure.':'Projection plane · '+molecule.atoms.filter(a=>!a.xyz).length+' atome(s) sans coordonnées 3D. Aucune mesure spatiale sur cette projection.';
    $('saveXyz').disabled=!actual;
  };
  if(!current.atoms.length) select.value='methane';
  select.onchange=redraw;
  $('spatialYaw').oninput=e=>{yaw=Number(e.target.value)*Math.PI/180;redraw();};
  $('spatialPitch').oninput=e=>{pitch=Number(e.target.value)*Math.PI/180;redraw();};
  $('saveXyz').onclick=()=>{try {download(toXyz(chosen()),'xyz','text/plain;charset=utf-8');} catch(error) {showError(error);}};
  redraw();
}
function writeCatalog(next) {
  try { localStorage.setItem(catalogKey,images.pack({format:'orbital-library',version:1,entries:next})); }
  catch { throw Error('Sauvegarde locale de la bibliothèque indisponible.'); }
  catalog=next;renderCards();
}
function importCatalog(native) {
  const additions=validateCatalog(native);
  const collection=new Map(catalog.map(entry=>[entry.id,entry]));
  for(const entry of additions) if(!collection.has(entry.id)) collection.set(entry.id,entry);
  writeCatalog([...collection.values()]);
  setStatus('Bibliothèque importée');
}
function saveCatalogDialog() {
  modal('Enregistrer un modèle',`<label>Nom<input name="name" maxlength="96" required></label>
    <label>Étiquettes séparées par une virgule<input name="tags" maxlength="450" placeholder="Organique, cours"></label>
    <label class="toggle" ${selection.size?'':'hidden'}><input type="checkbox" name="selected" ${selection.size?'checked':''}> Sélection uniquement</label>`,data=>{
    const source=data.has('selected')?exportSubset():doc;
    writeCatalog([...catalog,catalogEntry(data.get('name'),data.get('tags'),source)]);
    setStatus('Modèle enregistré');
  },'Enregistrer');
  $('dialogForm').elements.name.value=doc.title;
}
function structureSearchDialog() {
  const part=activeMolecule();
  modal('Recherche structurale dans le catalogue',`<label>Motif SMILES (vide pour utiliser le dessin)<input name="smiles" placeholder="c1ccccc1"></label>
    <label>Mode<select name="mode"><option value="sub">Sous-structure</option><option value="exact">Graphe exact</option><option value="similar">Similarité d’empreintes</option></select></label>
    <label>Collection<select name="source"><option value="all">Toutes</option>${Object.entries(referenceSources).map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select></label>
    <label>Similarité minimale (mode Similarité)<input name="threshold" type="number" value="0.35" min="0.05" max="1" step="0.05" required></label>`,data=>{
    const encoded=data.get('smiles').trim(),query=encoded?fromSmiles(encoded):part;
    if(!query.atoms.length||query.atoms.length>60) throw Error('Sélectionne un motif de 1 à 60 atomes.');
    const filter={mode:data.get('mode'),source:data.get('source'),minimum:Number(data.get('threshold'))};
    modal('Recherche structurale','',null);
    const container=$('dialogBody'),report=document.createElement('div'),status=document.createElement('p');
    status.setAttribute('role','status');status.textContent='Recherche en cours…';report.append(status);container.append(report);
    const obsolete=()=>!$('dialog').open||report.parentElement!==container;
    searchStructures(query,{...filter,cancelled:obsolete,progress:(n,total)=>{status.textContent=`${n} / ${total} entrées examinées`;}})
      .then(result=>{
        if(!result||obsolete()) return;
        const {hits,skipped}=result;let page=0;
        status.textContent=`${hits.length} résultat${hits.length===1?'':'s'}${skipped?` · ${skipped} entrées au-delà des limites du moteur`:''}`;
        const controls=document.createElement('div'),list=document.createElement('div');
        controls.className='small-actions';list.className='reference-list';
        const prev=document.createElement('button'),next=document.createElement('button'),numbers=document.createElement('span');
        prev.type=next.type='button';prev.textContent='Précédent';next.textContent='Suivant';
        controls.append(prev,numbers,next);report.append(list,controls);
        const size=20,pages=Math.max(1,Math.ceil(hits.length/size));
        const render=()=>{
          prev.disabled=page===0;next.disabled=page+1>=pages;numbers.textContent=`${page+1} / ${pages}`;
          list.replaceChildren(...hits.slice(page*size,(page+1)*size).map(entry=>{
            const b=document.createElement('button');b.type='button';
            b.textContent=`${entry.name} · ${entry.formula}${filter.mode==='similar'?` · ${Math.round(entry.score*100)} %`:''}`;
            b.onclick=()=>{template=()=>fromSmiles(entry.smiles);setTool('template');$('dialog').close();setStatus(`${entry.name} · clique sur le plan pour insérer`);};
            return b;
          }));
        };
        prev.onclick=()=>{page--;render();};next.onclick=()=>{page++;render();};render();
      }).catch(error=>{if(!obsolete()) status.textContent=error.message;});
    return false;
  },'Rechercher');
}
function compareDialog() {
  const drawn=activeMolecule();
  modal('Comparer deux structures',`<label>Première structure SMILES (vide pour utiliser le dessin)<input name="first" placeholder="N[C@@H](C)C(=O)O"></label>
    <label>Deuxième structure SMILES<input name="second" required placeholder="N[C@H](C)C(=O)O"></label>`,data=>{
    const first=data.get('first').trim(),a=first?fromSmiles(first):drawn,b=fromSmiles(data.get('second'));
    const result=compareMolecules(a,b);
    modal('Comparaison des structures','',null);
    const p=document.createElement('p');p.textContent=result.label;
    const pair=document.createElement('div');pair.className='oxidation-layout';
    pair.append(moleculePreview(a),moleculePreview(b));$('dialogBody').append(p,pair);
    return false;
  },'Comparer');
}
function importSdfCatalog() {
  modal('Importer une collection SDF','<label>Fichier SDF<input name="sdf" type="file" accept=".sdf,chemical/x-mdl-sdfile" required></label>',data=>{
    const file=data.get('sdf');
    if(!file?.size||file.size>8e6) throw Error('Sélectionne un fichier SDF de moins de 8 Mo.');
    file.text().then(text=>{
      const {entries,errors}=readSdfCollection(text),accepted=[];
      for(const {name,document,fields} of entries) {
        try { accepted.push({...catalogEntry(name||'Structure importée','SDF',document),fields}); }
        catch(error) { errors.push(`${name} · ${error.message}`); }
      }
      if(accepted.length) writeCatalog([...catalog,...accepted]);
      modal('Import SDF dans la bibliothèque','',null);
      const note=document.createElement('p'),list=document.createElement('ul');
      note.textContent=`${accepted.length} modèle${accepted.length===1?'':'s'} ajouté${accepted.length===1?'':'s'} à la bibliothèque personnelle.`;
      for(const message of errors) {const li=document.createElement('li');li.textContent=message;list.append(li);}
      $('dialogBody').append(note,list);
    }).catch(error=>{
      modal('Import SDF impossible','',null);const p=document.createElement('p');p.textContent=error.message;$('dialogBody').append(p);
    });
    return false;
  },'Importer');
}
function referenceDialog(initial='molecules') {
  if(initial!=='groups') initial='molecules';
  modal('Catalogue de molécules et de groupements','',null);
  const dialog=$('dialog');
  dialog.classList.add('chemistry-dialog');
  const body=$('dialogBody');
  let kind=initial,page=0,selected=null;
  const pageSize=14,modes=['molecules','groups'];
  const control=(name,action)=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=name;button.onclick=action;return button;
  };
  const nav=document.createElement('div'),tools=document.createElement('div'),layout=document.createElement('div');
  nav.className='reference-tabs';tools.className='reference-filters';layout.className='reference-layout';
  const tabs=[
    control('Molécules',()=>switchKind('molecules')),
    control('Abréviations',()=>switchKind('groups'))
  ];
  nav.append(...tabs);
  const search=document.createElement('input'),filter=document.createElement('select');
  search.type='search';search.setAttribute('aria-label','Rechercher dans le catalogue');
  filter.setAttribute('aria-label','Filtrer les résultats');
  tools.append(search,filter);
  const list=document.createElement('div'),side=document.createElement('div'),results=document.createElement('div');
  const count=document.createElement('p'),pages=document.createElement('div'),notice=document.createElement('p');
  list.className='reference-list';side.className='reference-detail';pages.className='reference-pages';notice.className='muted';
  count.className='muted';count.setAttribute('aria-live','polite');
  const prev=control('Précédent',()=>{page--;render();}),next=control('Suivant',()=>{page++;render();});
  const pageNumber=document.createElement('span');pages.append(prev,pageNumber,next);
  results.append(count,list,pages);layout.append(results,side);body.append(nav,tools,layout,notice);

  function switchKind(mode) {
    kind=mode;page=0;selected=null;search.value='';
    for(const [i,button] of tabs.entries()) {
      button.classList.toggle('active',modes[i]===kind);
      button.setAttribute('aria-pressed',String(modes[i]===kind));
    }
    const groups=[...new Set(allAbbreviations().map(entry=>entry.category))].map(name=>[name,name]);
    const choices=kind==='molecules'?Object.entries(referenceSources):groups;
    filter.replaceChildren(...[['all',kind==='molecules'?'Toutes les collections':'Toutes les familles'],...choices].map(([value,label])=>{
      const option=document.createElement('option');option.value=value;option.textContent=label;return option;
    }));
    filter.value='all';
    search.placeholder=kind==='molecules'?'Nom, formule, NCI, CAS ou CID':'Abréviation ou nom, par ex. Boc, OMe, sulfonyle';
    notice.textContent=kind==='molecules'?
      'Les entrées sont disponibles hors ligne. Les SMILES intégrés représentent la connectivité. La configuration doit être vérifiée pour les molécules stéréogènes.':
      'Le cercle repère l’atome de greffe. Clique sur un atome pour greffer le groupe ou sur le fond pour le poser. MgBr et MgBr⁻ se posent sans ajout d’hydrogène.';
    render();search.focus();
  }

  function show(entry) {
    selected=entry;
    for(const button of list.children) {
      button.setAttribute('aria-pressed',String(button.referenceEntry===entry));
    }
    side.replaceChildren();
    if(!entry) return;
    const isMolecule=kind==='molecules';
    const sample=isMolecule?fromSmiles(entry.smiles):previewAbbreviation(entry);
    const heading=document.createElement('h3'),meta=document.createElement('p');
    heading.textContent=isMolecule?entry.name:`${entry.key} · ${entry.name}`;
    meta.className='muted';
    meta.textContent=isMolecule?`${entry.formula} · ${referenceSources[entry.source]}${entry.source==='esol'?` · entrée ${entry.id}`:entry.source==='pubchem'?` · CID ${entry.id} · CAS ${entry.cas}${entry.aliases?' · '+entry.aliases:''}`:''}`:
      `${entry.category}${entry.aliases?` · ${entry.aliases}`:''}`;
    if(isMolecule&&entry.source==="prepa") meta.textContent+=" · "+entry.aliases;
    if(!isMolecule&&entry.key==='MgBr⁻') meta.textContent+=' · Charge formelle −1 portée par Mg dans le dessin.';
    const plot=document.createElement('div');plot.className='chemistry-plot reference-structure';
    const image=moleculePreview(sample);
    if(!isMolecule) {
      const anchor=sample.atoms.find(a=>a.id===sample.attachment);
      image.append(svg('circle',{cx:anchor.x,cy:anchor.y,r:11,fill:'none',stroke:'#127785','stroke-width':2,'pointer-events':'none'}));
    }
    plot.append(image);
    const actions=document.createElement('div');actions.className='small-actions';
    if(isMolecule) {
      const place=control('Placer au clic',()=>{
        template=()=>fromSmiles(entry.smiles);setTool('template');dialog.close();
        setStatus(`${entry.name} · clique sur le plan pour insérer`);
      });
      const center=control('Insérer au centre',()=>{
        const point=world({x:stage.clientWidth/2,y:stage.clientHeight/2});
        try {
          commit(()=>{selection=merge(doc,sample,point.x,point.y);});
          setTool('select');dialog.close();setStatus(`${entry.name} insérée`);
        } catch(error) { noteError(error.message); }
      });
      place.className='primary';actions.append(place,center);
    } else {
      const place=control('Greffer ou placer',()=>{
        pickFragment(entry.key);dialog.close();setStatus(`${entry.key} · clique sur un atome ou sur le plan`);
      });
      const folded=control('Placer replié',()=>{
        pickFragment(entry.key,true);dialog.close();setStatus(`${entry.key} · clique pour placer le groupe abrégé`);
      });
      place.className='primary';actions.append(place,folded);
    }
    side.append(heading,meta,plot,actions);
  }

  function noteError(message) {
    const error=document.createElement('p');error.className='form-error';error.textContent=message;side.append(error);
  }
  function render() {
    const query=foldReference(search.value);
    const match=kind==='molecules'?searchReference(search.value,filter.value):allAbbreviations().filter(entry=>{
      const searchable=foldReference(`${entry.key} ${entry.name} ${entry.aliases} ${entry.category}`);
      return (filter.value==='all'||filter.value===entry.category)&&query.split(/\s+/).every(token=>searchable.includes(token));
    }).sort((a,b)=>Number(foldReference(b.key)===query)-Number(foldReference(a.key)===query));
    const total=Math.max(1,Math.ceil(match.length/pageSize));
    page=Math.max(0,Math.min(page,total-1));
    const visible=match.slice(page*pageSize,page*pageSize+pageSize);
    const options=visible.map(entry=>{
      const button=control('',()=>show(entry)),name=document.createElement('span'),desc=document.createElement('small');
      name.textContent=kind==='molecules'?entry.name:`${entry.key} · ${entry.name}`;
      desc.textContent=kind==='molecules'?entry.formula:entry.category;
      button.append(name,desc);button.referenceEntry=entry;
      return button;
    });
    list.replaceChildren(...options);
    count.textContent=`${match.length.toLocaleString('fr-FR')} résultat${match.length===1?'':'s'}`;
    prev.disabled=page===0;next.disabled=page+1>=total;pageNumber.textContent=`${page+1} / ${total}`;
    show(visible.includes(selected)?selected:visible[0]);
  }
  search.oninput=filter.onchange=()=>{page=0;render();};
  search.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();list.children[0]?.focus();}});
  switchKind(initial);
}
function catalogDialog() {
  modal('Bibliothèque locale',`<label>Motif SMILES<input name="pattern" placeholder="c1ccccc1"></label>
    <label>Recherche<select name="kind"><option value="sub">Sous-structure</option><option value="exact">Graphe exact</option></select></label>
    <div class="small-actions"><button id="clearCatalogFilter" type="button">Effacer le filtre</button><button id="exportCatalog" type="button">Exporter mes modèles</button></div>
    <div id="personalModels" class="command-list"></div>`,data=>{
    const text=data.get('pattern').trim();
    queryPattern=text?fromSmiles(text):null;queryExact=data.get('kind')==='exact';
    preferences.panel=true;applyPreferences();renderCards();switchTab('templates');
    if(queryPattern) setStatus(queryExact?'Filtre par graphe exact':'Filtre de sous-structure');
  },'Rechercher');
  $('exportCatalog').onclick=()=>download(JSON.stringify({format:'orbital-library',version:1,entries:catalog},null,2),'orbcat','application/json');
  $('clearCatalogFilter').onclick=()=>{queryPattern=null;renderCards();$('dialog').close();setStatus('Filtre de structure effacé');};
  const list=$('personalModels');
  for(const model of catalog) {
    const button=document.createElement('button');button.type='button';button.textContent='Gérer · '+model.name;
    button.onclick=()=>editCatalogModel(model);
    list.append(button);
  }
}
function editCatalogModel(model) {
  modal('Modifier le modèle','<label>Nom<input name="name" maxlength="96" required></label><label>Étiquettes<input name="tags" maxlength="450"></label><button type="button" id="removeModel">Supprimer ce modèle</button>',data=>{
    const update={...catalogEntry(data.get('name'),data.get('tags'),model.document),...(model.fields?{fields:model.fields}:{})};
    writeCatalog(catalog.map(entry=>entry===model?{...update,id:model.id}:entry));
  },'Enregistrer');
  const form=$('dialogForm').elements;
  form.name.value=model.name;form.tags.value=model.tags.join(', ');
  if(model.fields) {
    const details=document.createElement('details'),summary=document.createElement('summary'),p=document.createElement('pre');
    summary.textContent='Champs SDF';p.textContent=Object.entries(model.fields).map(([k,v])=>k+'\n'+v).join('\n\n');
    details.append(summary,p);$('dialogBody').append(details);
  }
  $('removeModel').onclick=()=>modal('Supprimer le modèle','<p>Le modèle est retiré de ta bibliothèque personnelle.</p>',
    ()=>writeCatalog(catalog.filter(entry=>entry!==model)),'Supprimer');
}
function chemistryPreview(title,forms,source) {
  modal(title,`<label>Proposition<select name="form" id="resonanceForm">
    ${forms.map(({label},i)=>`<option value="${i}">${label}${forms.length>1?' '+(i+1):''}</option>`).join('')}</select></label>
    <div id="resonancePreview" class="spatial-board"></div>`,data=>{
    const {document:next}=forms[Number(data.get('form'))],b=getBounds(source);
    const clean={...next,items:[]};
    commit(()=>{selection=merge(doc,clean,b.x+b.w*1.65,b.y+b.h/2);});
  },'Insérer à côté');
  const redraw=()=>{
    const {document:current}=forms[Number($('resonanceForm').value)],b=getBounds(current,18);
    const preview=svg('svg',{viewBox:`${b.x} ${b.y} ${b.w} ${b.h}`,width:'100%',height:195});
    paint(preview,{...current,items:[]},{ink:'#e2f0ec',paper:'#14221e',dark:true,autoPairs:true});
    $('resonancePreview').replaceChildren(preview);
  };
  $('resonanceForm').onchange=redraw;redraw();
}
function resonanceDialog(tautomer=false) {
  if(!tautomer) return allResonanceDialog();
  const source=activeMolecule(),forms=tautomerAlternatives(source);
  if(!forms.length) throw Error('Aucun motif carbonyle/énol compatible.');
  chemistryPreview('Tautomères cétone/énol',forms,source);
}
function predictionDialog() {
  const part=activeMolecule();
  const drawn=selection.size&&part===doc?blank():{...part,items:[]};
  const sourceForInsertion=drawn.atoms.length?drawn:doc;
  modal('Prédire une réaction',
    '<p class="muted">Les voies sont des hypothèses fondées sur les fonctions chimiques, le milieu et le chauffage. Les flèches représentent le déplacement de doublets. La liste ne donne ni rendement ni cinétique.</p>',null);
  $('dialog').classList.add('chemistry-dialog');
  const body=$('dialogBody'),form=document.createElement('div'),results=document.createElement('section');
  form.className='prediction-form';results.className='prediction-results';
  const selectControl=(label,choices)=>{
    const field=document.createElement('label'),select=document.createElement('select');
    field.textContent=label;
    for(const [key,name] of choices) {
      const option=document.createElement('option');option.value=key;option.textContent=name;select.append(option);
    }
    field.append(select);return {field,select};
  };
  const button=(label,action)=>{
    const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=action;return button;
  };
  const inputLabel=document.createElement('label'),input=document.createElement('input');
  inputLabel.textContent='Réactifs en SMILES, séparés par des points';
  input.placeholder=drawn.atoms.length?'Champ vide pour utiliser le dessin':'Ex. CBr.[OH-]';
  input.maxLength=2000;inputLabel.append(input);
  const medium=selectControl('Milieu',Object.entries(reactionMedia));medium.select.value='unknown';
  const temp=selectControl('Température',[['ambient','Ambiante ou non précisée'],['warm','Chauffage']]);temp.select.value='ambient';
  const example=selectControl('Exemples',[
    ['','Choisir un exemple'],['sn2','Bromométhane et hydroxyde'],['e2','2-bromopropane et base'],
    ['solvolysis','Solvolyse du bromure de tert-butyle'],['acid','Hydratation en milieu acide'],['ester','Saponification d’un ester']
  ]);example.select.value='';
  const samples={
    sn2:['CBr.[OH-]','aprotic','ambient'],e2:['CC(Br)C.[OH-]','base','warm'],
    solvolysis:['CC(Br)(C)C','water','ambient'],acid:['CC=O','acid','ambient'],ester:['CC(=O)OC','base','ambient']
  };
  example.select.onchange=()=>{
    if(example.select.value) [input.value,medium.select.value,temp.select.value]=samples[example.select.value];
  };
  const analyze=button('Proposer les mécanismes',run);
  analyze.className='primary';
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run();}});
  form.append(inputLabel,medium.field,temp.field,example.field,analyze);
  body.append(form,results);

  function mixtureView(source) {
    const b=components(source).map(part=>getBounds(part,0)).sort((a,b)=>a.x-b.x);
    const signs=[];
    for(let i=1;i<b.length;i++) {
      const left=b[i-1].x+b[i-1].w,right=b[i].x;
      if(right-left>10) signs.push(item('plus',(left+right)/2,(b[i-1].y+b[i-1].h/2+b[i].y+b[i].h/2)/2,{textSize:16}));
    }
    return {...source,items:[...source.items,...signs]};
  }

  function run() {
    results.replaceChildren();
    function note(value,cls='muted') {
      const node=document.createElement('p');node.textContent=value;node.className=cls;
      results.append(node);return node;
    }
    try {
      const reactants=input.value.trim()?fromSmiles(input.value.trim()):drawn;
      const {routes,warnings}=predictReactions(reactants,{medium:medium.select.value,warm:temp.select.value==='warm'});
      for(const warning of warnings) note(warning);
      if(!routes.length) {
        note('Aucune voie reconnue pour ces réactifs et ces conditions. Le moteur couvre les transferts de proton, SN1/SN2, E1/E2, certaines additions sur carbonyle, la saponification et la cycloaddition de Diels–Alder.');
        return;
      }
      const choice=selectControl('Voie proposée',routes.map((r,i)=>[i,`${i+1} · ${r.name} · ${r.steps.length} étape${r.steps.length===1?'':'s'}`]));
      choice.select.value='0';results.append(choice.field);
      const explanation=note('');
      const steps=selectControl('Étape du mécanisme',[]);results.append(steps.field);
      const gallery=document.createElement('div');gallery.className='resonance-gallery prediction-gallery';
      results.append(gallery);
      const selectedRoute=()=>routes[Number(choice.select.value)];
      const currentPictures=()=>{
        const {before,after}=selectedRoute().steps[Number(steps.select.value)];
        return [mixtureView(before),mixtureView(after)];
      };
      const refresh=()=>{
        const [before,after]=currentPictures(),arrow=document.createElement('span');
        arrow.textContent='→';arrow.className='resonance-sign';
        gallery.replaceChildren(moleculePreview(before,true),arrow,moleculePreview(after,true));
      };
      const changeRoute=()=>{
        const route=selectedRoute();explanation.textContent=route.explanation+' · Motifs détectés · '+([...functionalGroups(reactants).keys()].join(', ')||'voir les sites du mécanisme')+
          (medium.select.value==='unknown'?' · Milieu inconnu, la solvatation peut changer le classement des voies.':' · Milieu retenu · '+reactionMedia[medium.select.value])+
          (temp.select.value==='warm'?' · Chauffage.':' · Température non quantifiée.');
        steps.select.replaceChildren(...route.steps.map((s,i)=>{
          const option=document.createElement('option');option.value=i;option.textContent=`${i+1} · ${s.label}`;return option;
        }));
        steps.select.value='0';refresh();
      };
      choice.select.onchange=changeRoute;steps.select.onchange=refresh;
      const insert=button('Insérer le mécanisme complet',()=>{
        try {
          const route=selectedRoute();
          insertAnalysisResults(sourceForInsertion,route.steps.map((s,i)=>({
            label:`${route.name} · ${i+1}. ${s.label}`,pictures:[mixtureView(s.before),mixtureView(s.after)],style:'forward'
          })));
          $('dialog').close();
        } catch(error) { note(error.message,'form-error'); }
      });
      insert.className='secondary-analysis';results.append(insert);changeRoute();
    } catch(error) { note(error.message,'form-error'); }
  }
}
function sequenceDialog() {
  const {steps=[],cursor=0}=doc.mechanism??{};
  const current=steps[cursor];
  const fields=()=>({medium:$('stepMedium').value,note:$('stepNote').value});
  modal('Mécanisme par étapes',`
    <p class="muted">Place toutes les espèces sur cette page, ions spectateurs compris. Trace les flèches courbes depuis les doublets ou les liaisons. Une étape conserve le dessin de départ et ouvre le produit sur la feuille.</p>
    <div id="stepHistory"></div>
    <h3>Étape ${cursor+1} · ${current?'Révision du dessin':'Dessin actuel'}</h3>
    <div class="step-fields">
      <label>Milieu et conditions<input id="stepMedium" maxlength="160" placeholder="Solvant, température…"></label>
      <label>Annotation<input id="stepNote" maxlength="500" placeholder="Commentaire de cette étape"></label>
    </div>
    <p id="stepBalance" role="status"></p>
    <div id="stepPreview" class="resonance-gallery"></div>
    <p class="muted">La validation contrôle les atomes, les liaisons et la charge. Elle ne prédit pas la faisabilité de la réaction. Enregistre la page complète au format Mimosa pour conserver la suite.</p>`,()=>{
      replace(recordStep(doc,cursor,fields()));
      setTool('select');
      setStatus('Étape '+(cursor+1)+' mémorisée · '+(cursor+1<steps.length?'Étapes suivantes à réexaminer':'Produit prêt à éditer'));
    },current?'Mettre à jour et avancer':'Enregistrer et avancer');
  $('dialog').classList.add('chemistry-dialog');
  $('stepMedium').value=current?.medium??'';
  $('stepNote').value=current?.note??'';
  function view(source,product){
    const sign=document.createElement('span');sign.textContent='→';sign.className='resonance-sign';
    const left=moleculePreview(source,true),right=moleculePreview(product,true);
    left.setAttribute('aria-label','Réactifs et mouvements électroniques');
    right.setAttribute('aria-label','Produit et autres espèces');
    $('stepPreview').replaceChildren(left,sign,right);
  }
  for(const [index,s] of steps.entries()){
    const row=document.createElement('div'),title=document.createElement('span');
    row.className='step-row';
    const valid=mechanismBalance(s.source,s.product).complete;
    title.textContent=[(index+1)+'. '+(!valid?'Bilan incomplet':s.stale?'À réexaminer':'Enregistrée'),s.medium,s.note].filter(Boolean).join(' · ');
    row.append(title);
    for(const [text,product] of [['Modifier',false],['Reprendre du produit',true]]){
      const b=document.createElement('button');b.type='button';b.textContent=text;
      b.disabled=product&&(s.stale||!valid);
      b.onclick=()=>{replace(openStep(doc,index,product));$('dialog').close();setTool('select');};
      row.append(b);
    }
    $('stepHistory').append(row);
  }
  const status=$('stepBalance');
  try {
    const next=recordStep(doc,cursor,fields()),s=next.mechanism.steps[cursor];
    const {from,to}=mechanismBalance(s.source,s.product);
    const bonds=d=>new Map(d.bonds.map(b=>[b.id,b.order]));
    const a=bonds(s.source),b=bonds(s.product);
    const lost=[...a.keys()].filter(k=>!b.has(k)).length,added=[...b.keys()].filter(k=>!a.has(k)).length;
    const modified=[...a.keys()].filter(k=>b.has(k)&&a.get(k)!==b.get(k)).length;
    status.textContent=`Bilan complet · ${s.source.atoms.length} atomes explicites · charge nette ${from} → ${to} · liaisons formées ${added}, rompues ${lost}, modifiées ${modified}.`+
      (cursor+1<steps.length?' Les étapes suivantes seront à réexaminer.':'');
    const sites=new Map(s.source.atoms.map((z,i)=>[z.id,z.el+'·'+(i+1)]));
    const changes=[];
    for(const z of s.source.atoms){
      const after=s.product.atoms.find(q=>q.id===z.id);
      if(z.charge!==after.charge) changes.push(sites.get(z.id)+' charge '+z.charge+' → '+after.charge);
      if((z.radical??0)!==(after.radical??0)) changes.push(sites.get(z.id)+' électrons célibataires '+(z.radical??0)+' → '+(after.radical??0));
    }
    for(const edge of [...s.source.bonds,...s.product.bonds.filter(e=>!a.has(e.id))])
      if(a.get(edge.id)!==b.get(edge.id)) changes.push(sites.get(edge.a)+'–'+sites.get(edge.b)+' ordre '+(a.get(edge.id)??0)+' → '+(b.get(edge.id)??0));
    status.textContent+=' '+changes.join(' · ');
    view(s.source,s.product);
  } catch(error) {
    $('confirm').hidden=true;
    status.textContent=error.message;
    const anchors=doc.items.filter(i=>['curved','fishhook'].includes(i.style)).flatMap(i=>[i.startRef?.id,i.endRef?.id]).filter(Boolean);
    if(anchors.length){
      const locate=document.createElement('button');locate.type='button';locate.textContent='Cadrer les sites des flèches';
      locate.onclick=()=>{$('dialog').close();select(new Set(anchors));fitSelection();};status.append(locate);
    }
    if(steps.length&&cursor===steps.length){
      const previous=steps.at(-1);
      view(previous.source,previous.product);
      status.textContent+=' Aperçu de la dernière étape enregistrée.';
    } else $('stepPreview').hidden=true;
  }
}
function mechanismDialog() {
  const curves=doc.items.filter(i=>i.type==='arrow'&&['curved','fishhook'].includes(i.style));
  const chosen=curves.filter(i=>selection.has(i.id));
  const arrows=chosen.length?chosen:curves;
  const targetIds=new Set(arrows.flatMap(i=>[i.startRef?.id,i.endRef?.id,i.endRef?.other]));
  const sourceIds=new Set(doc.atoms.filter(a=>targetIds.has(a.id)).map(a=>a.id));
  for(const b of doc.bonds) if(targetIds.has(b.id)) {sourceIds.add(b.a);sourceIds.add(b.b);}
  const involved=compiledParts().filter(p=>p.atoms.some(a=>sourceIds.has(a.id)));
  const source={...doc,atoms:involved.flatMap(p=>p.atoms),bonds:involved.flatMap(p=>p.bonds),items:arrows};
  const product=electronProduct(source,new Set(arrows.map(a=>a.id)));
  chemistryPreview('Produit de l’étape électronique',[{label:'Graphe après déplacement · bilan conservé',document:product}],source);
}
function fragmentSpectrum() {
  const selected=doc.bonds.filter(b=>selection.has(b.id));
  if(selected.length!==1) throw Error('Sélectionne une seule liaison à scinder.');
  const fragments=cutBond(doc,selected[0].id);
  const rows=fragments.map((p,i)=>metric('Fragment '+(i+1),p.formula+' · '+(p.exactMass?.toFixed(5)??'—')+' Da'));
  modal('Masses après coupure','<p class="muted">Formules avant réarrangement, avec les hydrogènes déjà présents. Les masses sont celles des atomes neutres. Aucun spectre expérimental n’est prédit.</p><div id="cutMasses"></div>',null);
  $('cutMasses').append(...rows);
}
function representation(kind) {
  preferences.representation=kind;applyPreferences();
}
const workbench=workbenchViews({
  modal,body:()=>$('dialogBody'),close:()=>$('dialog').close(),download,source:analysisSource,preview:moleculePreview,
  linkPeak:(peak,kind,sites)=>commit(()=>{
    const others=(doc.nmrLinks??[]).filter(p=>p.kind!==kind||p.x!==peak.x||p.y!==peak.y);
    if(others.length>=2000) throw Error('Limite de 2 000 corrélations.');
    doc.nmrLinks=[...others,{kind,x:peak.x,y:peak.y,sites}];
  }),
  selection:()=>selection,documentSource:()=>doc,insert:part=>{
    const p=world({x:stage.clientWidth/2,y:stage.clientHeight/2});
    commit(()=>{selection=merge(doc,part,p.x,p.y);});setTool('select');
  }
});
function atelierDialog() {
  const links=[
    ['Structure et 3D',[
      ['Replier un groupe',foldSelectionDialog],['Comparer deux structures',compareDialog],['Vérifier le dessin',checkDrawingDialog],
      ['Projection de Newman',workbench.newman],['Chaises',workbench.chair],['Conformères 3D',workbench.conformers],
      ['Fischer et Haworth',workbench.sugars],['Nomenclature assistée',workbench.names]
    ]],
    ['Spectres et solution',[
      ['Spectre expérimental',workbench.spectrum],['Enveloppe isotopique',workbench.isotopes],['RMN ¹³C et DEPT',workbench.dept],['Cartes RMN 2D',workbench.nmr2d],
      ['Cinétique',workbench.kinetics],['Titrage',workbench.titration],['Distribution acide–base',workbench.distribution]
    ]],
    ['Réactions et documents',[
      ['Test de nombres d’oxydation',oxidationPractice],['Rendement cumulé',yieldDialog],['Orbitales de Diels–Alder',workbench.frontierOrbitals],
      ['Comparer les atomes d’une réaction',reactionChangesDialog],['Fiche d’analyse',reportExport],['Équation Math / LaTeX',equationExportDialog]
    ]]
  ];
  modal('Atelier','',null);
  const target=$('dialogBody');
  for(const [name,entries] of links) {
    const heading=document.createElement('h3'),list=document.createElement('div');
    heading.textContent=name;list.className='small-actions';
    for(const [label,action] of entries) {
      const b=document.createElement('button');b.type='button';b.textContent=label;
      b.onclick=()=>{try {action();}catch(error){const p=document.createElement('p');p.className='form-error';p.textContent=error.message;list.append(p);}};
      list.append(b);
    }
    target.append(heading,list);
  }
}
function oxidationPractice() {
  const part=analysisSource();
  if(!part) return;
  const {rows}=calculateOxidation(part);
  const candidates=rows.filter(r=>r.value!==null);
  if(!candidates.length) throw Error('Aucun nombre d’oxydation calculable pour cette structure.');
  modal('Exercice · nombres d’oxydation','',null);
  const panel=$('dialogBody'),plot=document.createElement('div'),selectAtom=document.createElement('select');
  const label=document.createElement('label'),input=document.createElement('input'),status=document.createElement('p'),controls=document.createElement('div');
  selectAtom.setAttribute('aria-label','Choisir l’atome');
  plot.className='chemistry-plot';input.type='number';input.step='1';label.textContent='Nombre d’oxydation proposé';
  label.append(input);status.setAttribute('aria-live','polite');controls.className='small-actions';
  for(const r of candidates) {
    const option=document.createElement('option');option.value=r.index;option.textContent=`${r.atom.el}·${r.index}`;selectAtom.append(option);
  }
  selectAtom.value=String(candidates[0].index);
  const current=()=>candidates.find(r=>r.index===Number(selectAtom.value));
  const check=document.createElement('button'),solution=document.createElement('button');
  check.type=solution.type='button';check.textContent='Vérifier';solution.textContent='Afficher la justification';
  check.onclick=()=>{
    if(!input.value.trim()) {status.textContent='Saisis un nombre.';return;}
    status.textContent=Number(input.value)===current().value?'Correct.':'Recompte la charge formelle et les contributions de toutes les liaisons.';
  };
  solution.onclick=oxidationDialog;
  function refresh() {
    const r=current(),p=moleculePreview(part);
    p.append(svg('circle',{cx:r.atom.x,cy:r.atom.y,r:12,stroke:'#127785','stroke-width':2,fill:'none'}));
    plot.replaceChildren(p);status.textContent='';input.value='';
  }
  selectAtom.onchange=refresh;input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();check.click();}};
  controls.append(check,solution);panel.append(selectAtom,plot,label,controls,status);refresh();
}
function yieldDialog() {
  modal('Rendement cumulé d’une synthèse','<label>Rendements des étapes (%) séparés par des points-virgules<input name="yields" value="85; 92; 76" required></label>',data=>{
    const values=data.get('yields').split(/\s*;\s*/);
    if(!values.length||values.length>40||values.some(v=>!v.trim())) throw Error('Renseigne de 1 à 40 rendements.');
    const yields=values.map(v=>Number(v.replace(',','.')));
    if(yields.some(v=>!Number.isFinite(v)||v<0||v>100)) throw Error('Chaque rendement doit être compris entre 0 et 100 %.');
    const result=yields.reduce((a,b)=>a*b/100,100);
    modal('Rendement cumulé','',null);
    const p=document.createElement('p');p.textContent=`${yields.map(y=>`(${y} / 100)`).join(' × ')} × 100 = ${result.toLocaleString('fr-FR',{maximumFractionDigits:4})} %`;
    $('dialogBody').append(p);return false;
  },'Calculer');
}
function applyContourSelection(polygon,add) {
  const area=selectionArea(polygon.map(p=>[p.x,p.y]),$('selectionRule').value);
  const ids=add?new Set(selection):new Set(),hits=new Set();
  if(area.valid) {
    const hidden=doc.atoms.some(a=>a.abbreviation)?abbreviationView(doc).hidden:null;
    const atoms=new Map(doc.atoms.filter(a=>!hidden?.has(a.id)).map(a=>[a.id,[a.x,a.y]]));
    for(const [id,p] of atoms) if(area.contains(p)) hits.add(id);
    for(const b of doc.bonds) if(atoms.has(b.a)&&atoms.has(b.b)&&area.segment(atoms.get(b.a),atoms.get(b.b))) hits.add(b.id);
    for(const i of doc.items) {
      const b=itemBounds(i);
      if(area.box(b.x,b.y,b.w,b.h)) hits.add(i.id);
    }
    const groups=new Set(doc.items.filter(i=>hits.has(i.id)&&i.group).map(i=>i.group));
    for(const i of doc.items) if(i.group&&groups.has(i.group)) hits.add(i.id);
  }
  for(const id of hits) {
    if(ids.has(id)) ids.delete(id);else ids.add(id);
  }
  select(ids);setStatus(`${selection.size} objet(s) sélectionné(s)`);
}
function finishSelectionContour(add) {
  if(contour.length<3) {setStatus('Place au moins trois sommets.');return;}
  applyContourSelection(contour,add);contour=[];draftEnd=null;setTool('select');
}
function pickSimilar() {
  if(selection.size!==1) throw Error('Sélectionne un seul objet de référence.');
  const id=[...selection][0],a=doc.atoms.find(x=>x.id===id),b=doc.bonds.find(x=>x.id===id),i=doc.items.find(x=>x.id===id);
  const items=a?doc.atoms.filter(x=>x.el===a.el&&x.charge===a.charge&&(x.isotope??null)===(a.isotope??null)):
    b?doc.bonds.filter(x=>x.order===b.order&&x.stereo===b.stereo):doc.items.filter(x=>x.type===i.type&&x.style===i.style&&x.contactKind===i.contactKind);
  select(new Set(items.map(x=>x.id)));
  setStatus(`${items.length} objet(s) similaire(s)`);
}
function selectSubstructureDialog() {
  modal('Sélection par sous-structure','<label>Motif SMILES connexe<input name="pattern" required maxlength="2000" placeholder="C=O"></label><p class="muted">Les correspondances conservent les éléments, les charges, les isotopes et les ordres des liaisons du motif. La sélection réunit les occurrences sur la page active.</p>',data=>{
    const ids=substructureSelection(fromSmiles(data.get('pattern')),doc);
    select(ids);setTool('select');setStatus(ids.size?`${ids.size} objet(s) correspondant au motif`:'Aucune correspondance sur cette page');
  },'Sélectionner');
}
function selectReactionSide(side) {
  const arrows=doc.items.filter(i=>i.type==='arrow'&&['forward','equilibrium','reverse'].includes(i.style)&&selection.has(i.id));
  const result=splitReactionDrawing(doc,arrows.length===1?arrows[0].id:null);
  const ids=new Set();
  for(const [index,species] of result.sides.entries()) if(side===null||side===index) for(const {document} of species) {
    for(const a of document.atoms) ids.add(a.id);
    for(const b of document.bonds) ids.add(b.id);
  }
  if(side===null) {ids.add(result.arrow.id);for(const i of doc.items) if(i.type==='plus') ids.add(i.id);}
  select(ids);setTool('select');setStatus(`${ids.size} objet(s) sélectionné(s)`);
}
function fusionCommand(kind) {
  const ids=[...selection];
  if(ids.length!==2) throw Error('Sélectionne exactement deux objets de référence.');
  const first=doc.atoms.find(a=>a.id===ids[0]),second=doc.atoms.find(a=>a.id===ids[1]);
  if(kind!=='bonds'&&(!first||!second)) throw Error('Sélectionne deux atomes.');
  const apply=pairs=>{
    const merged=fuseAtoms(doc,pairs);
    commit(()=>{doc=merged;selection=new Set(pairs.map(([keep])=>keep));});
    setTool('select');setStatus(`${pairs.length} paire(s) fusionnée(s)`);
  };
  if(kind==='atoms') {apply([[first.id,second.id]]);return;}
  if(kind==='overlap') {
    modal('Fusion par superposition','<label>Tolérance du dessin<input name="distance" type="number" step="any" min="0.1" max="60" value="8" required></label><p class="muted">Chaque nœud du premier fragment conserve sa position. Les correspondances doivent être uniques.</p>',data=>
      apply(overlapPairs(doc,first.id,second.id,Number(data.get('distance')))),'Fusionner');
    return;
  }
  const bonds=ids.map(id=>doc.bonds.find(b=>b.id===id));
  if(bonds.some(b=>!b)||new Set(bonds.flatMap(b=>[b.a,b.b])).size!==4||bonds[0].order!==bonds[1].order) {
    throw Error('Sélectionne deux liaisons de même ordre aux quatre extrémités distinctes.');
  }
  const [a,b]=bonds;
  modal('Fusion de deux liaisons','<label>Correspondance des extrémités<select name="direction"><option value="same">Même sens</option><option value="reverse">Sens opposés</option></select></label><p class="muted">Le premier trait sélectionné fixe les deux points conservés.</p>',data=>{
    const end=data.get('direction')==='reverse'?[b.b,b.a]:[b.a,b.b];
    apply([[a.a,end[0]],[a.b,end[1]]]);
  },'Fusionner');
}
function reflectThroughSelection() {
  const ids=[...selection],g=graph(doc);
  const axis=ids.length===1?doc.bonds.find(b=>b.id===ids[0]):null;
  const [first,second]=(axis?[axis.a,axis.b]:ids).map(id=>g.atoms.get(id));
  if((!axis&&ids.length!==2)||!first||!second) throw Error('Sélectionne une liaison ou deux atomes pour définir l’axe.');
  const chosen=components(doc,g).filter(p=>p.atoms.some(a=>a.id===first.id||a.id===second.id));
  const part={atoms:chosen.flatMap(p=>p.atoms),bonds:chosen.flatMap(p=>p.bonds),items:[]};
  commit(()=>reflectDrawing(part,first,second));
  setStatus('Dessin réfléchi autour de l’axe choisi');
}
function chemicalSelectionDialog() {
  const elements=Object.keys(periodicBySymbol),groups=[...functionalGroups(doc).keys()].sort();
  const options=[['charged','','Atomes chargés'],['aromatic','','Atomes du système aromatique représenté'],['stereo','','Sites stéréogènes détectés'],
    ...[1,2,3,1.5].map(x=>['order',x,'Liaisons d’ordre '+x]),...elements.map(x=>['element',x,'Élément '+x]),...groups.map(x=>['groups',x,'Fonction '+x])];
  modal('Sélection chimique',`<label>Critère<select name="mode">${options.map((entry,i)=>`<option value="${i}">${entry[2]}</option>`).join('')}</select></label>`,data=>{
    const [mode,value]=options[Number(data.get('mode'))];
    select(selectChemical(doc,mode,value));setTool('select');
    setStatus(`${selection.size} objet(s) sélectionné(s)`);
  },'Sélectionner');
}
function numericTransformDialog() {
  if(!selection.size) throw Error('Sélectionne les objets à transformer.');
  const field=(label,key,value,min,max,step='any')=>`<label>${label}<input type="number" name="${key}" value="${value}" min="${min}" max="${max}" step="${step}" required></label>`;
  modal('Transformation numérique',
    field('Déplacement horizontal (unités du dessin)','dx',0,-100000,100000)+
    field('Déplacement vertical (unités du dessin)','dy',0,-100000,100000)+
    field('Rotation (degrés, sens horaire)','angle',0,-3600,3600,rotationStep)+
    field('Facteur de redimensionnement','factor',1,.05,10)+
    '<label>Pivot<select name="pivot"><option value="center">Centre moyen des objets</option><option value="atom">Premier atome sélectionné</option></select></label>',data=>{
      const part=subset(),pivot=data.get('pivot')==='atom'?part.atoms.find(a=>selection.has(a.id)):selectionPivot(part);
      if(data.get('pivot')==='atom'&&!pivot) throw Error('Choisis un atome pour définir le pivot.');
      commit(()=>transformPrecisely(part,{dx:Number(data.get('dx')),dy:Number(data.get('dy')),angle:readRotation(data.get('angle')),factor:Number(data.get('factor')),pivot}));
    });
}
function alignSelectedBond(vertical) {
  const links=doc.bonds.filter(b=>selection.has(b.id));
  if(links.length!==1) throw Error('Sélectionne une seule liaison de référence.');
  const ids=new Set([links[0].a]);
  const part=components(doc).find(m=>m.atoms.some(a=>ids.has(a.id)));
  commit(()=>alignBond(part,links[0],vertical));
}
function duplicateOffset() {
  const source=exportSubset();
  if(!source.atoms.length&&!source.items.length) throw Error('Sélectionne des objets à dupliquer.');
  const box=getBounds(source,0);
  commit(()=>{selection=merge(doc,source,box.x+box.w/2+24,box.y+box.h/2+24);});
  setTool('select');
}
function contactDialog() {
  const ids=[...selection].filter(id=>doc.atoms.some(a=>a.id===id));
  if(ids.length!==2) throw Error('Sélectionne deux atomes. Pour une coordination, choisis d’abord le donneur.');
  const [a,b]=ids.map(id=>doc.atoms.find(atom=>atom.id===id));
  modal('Interaction entre deux atomes',`<label>Type<select name="contact">${Object.entries(contactKinds).map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select></label>
    <p class="muted">L’annotation suit les atomes. Pour la coordination représentée, la flèche va du premier au second atome. Le graphe covalent et ses valences restent inchangés.</p>`,data=>{
      commit(()=>{
        const made=item('shape',a.x,a.y,{x2:b.x,y2:b.y,style:'contact',contactKind:data.get('contact'),startRef:{kind:'atom',id:a.id},endRef:{kind:'atom',id:b.id}});
        doc.items.push(made);selection=new Set([made.id]);
      });
      setTool('select');
    },'Insérer');
}
function bondStyleDialog(b) {
  const defaults={width:1.85,spacing:4.5,wedge:6,hatches:7,opacity:1,side:'auto',stroke:'solid'};
  const ap=b.appearance??defaults;
  const field=(label,key,min,max,step='any')=>`<label>${label}<input type="number" name="${key}" value="${ap[key]}" min="${min}" max="${max}" step="${step}" required></label>`;
  const choice=(label,key,pairs)=>`<label>${label}<select name="${key}">${pairs.map(([v,n])=>`<option value="${v}" ${ap[key]===v?'selected':''}>${n}</option>`).join('')}</select></label>`;
  modal('Apparence de liaison',field('Épaisseur','width',.5,12)+field('Espacement des traits','spacing',1,20)+
    field('Demi-largeur du coin','wedge',2,20)+field('Nombre de hachures','hatches',2,20,1)+field('Opacité','opacity',.05,1)+
    choice('Position du deuxième trait','side',[['auto','Automatique'],['center','Centré'],['left','Gauche'],['right','Droite']])+
    choice('Trait','stroke',[['solid','Continu'],['dash','Tirets'],['dot','Pointillé']])+
    '<label class="toggle"><input name="reset" type="checkbox"> Rétablir l’apparence par défaut</label>',data=>{
      commit(()=>{
        if(data.has('reset')) {delete b.appearance;return;}
        b.appearance=bondAppearance({...Object.fromEntries(['width','spacing','wedge','hatches','opacity'].map(key=>[key,Number(data.get(key))])),
          side:data.get('side'),stroke:data.get('stroke')});
      });
    });
}
function exploreOrbitals(initial={}) {
  orbitalView({modal,source:activeMolecule(),download,body:$('dialogBody')},initial);
}
function huckelDialog() {
  const source=analysisSource();
  if(!source) return;
  modal('Orbitales π · calcul de Hückel','<label>α (unité d’énergie choisie)<input name="alpha" type="number" step="any" value="0" required></label><label>β (négatif)<input name="beta" type="number" step="any" value="-1" required></label><p class="muted">Système π neutre. Un électron par site. Pour C=O, αO = α + hβ et βCO = kβ. Valeurs pédagogiques réglables.</p><label><input type="checkbox" name="carbonyl"> Inclure O carbonyle</label><label>h<input type="number" step="any" name="oxygenH" value="1"></label><label>k<input type="number" step="any" name="oxygenK" value="1"></label><p>Modèle qualitatif.</p>',data=>{
    const oxygen=data.has('carbonyl')?{h:Number(data.get('oxygenH')),k:Number(data.get('oxygenK'))}:null;
    const r=huckel(source,Number(data.get('alpha')),Number(data.get('beta')),oxygen);
    modal('Résultats de Hückel','',null);
    const parent=$('dialogBody');
    const intro=document.createElement('p');
    const n=x=>Math.abs(x)<1e-10?'0':x.toFixed(5);
    intro.textContent=`Énergie π totale ${n(r.energy)} · écart frontière ${n(r.gap??0)} dans l’unité choisie. Les signes des coefficients sont définis à une phase globale près.`;
    const explore=document.createElement('button');
    explore.type='button';explore.textContent='Explorer les phases et les nœuds';
    explore.onclick=()=>exploreOrbitals({alpha:data.get('alpha'),beta:data.get('beta'),mode:'pi'});
    if(oxygen) intro.textContent+=' · O carbonyle · h = '+oxygen.h+' et k = '+oxygen.k;
    parent.append(intro);if(!oxygen) parent.append(explore);
    const preview=moleculePreview(source);
    for(const [index,site] of r.atoms.entries()) {
      preview.append(svg('text',{x:site.x+7,y:site.y-7,fill:'#16488b',stroke:'#fff','stroke-width':3,
        'paint-order':'stroke','font-family':'Arial, sans-serif','font-size':11},String(index+1)));
    }
    preview.setAttribute('aria-label','Sites π numérotés selon l’ordre des coefficients');
    parent.append(preview);
    const minimum=r.levels[0].energy,maximum=r.levels.at(-1).energy;
    const ladder=svg('svg',{viewBox:'0 0 530 240',width:'100%',role:'img','aria-label':'Diagramme des niveaux d’énergie π'});
    ladder.append(svg('rect',{width:530,height:240,fill:'#fff'}),
      svg('path',{d:'M 51 24 l -4 8 m 4 -8 l 4 8 M 51 24 V 216',stroke:'#243c54',fill:'none'}),
      svg('text',{x:38,y:24,fill:'#243c54','font-size':12},'E'));
    for(const [index,level] of r.levels.entries()) {
      const x=75+index*(425/r.levels.length),y=202-156*(level.energy-minimum)/(maximum-minimum||1);
      const color=level.occupation?'#1f5a8d':'#7652a2';
      const bar=svg('line',{x1:x,x2:x+Math.min(56,375/r.levels.length),y1:y,y2:y,stroke:color,'stroke-width':2.4});
      bar.append(svg('title',{},`Niveau ${index+1} · ${n(level.energy)} · occupation ${n(level.occupation)}`));
      ladder.append(bar);
      if(r.levels.length<=10) ladder.append(svg('text',{x,y:y-6,fill:color,'font-size':11},n(level.energy)));
    }
    parent.append(ladder);
    const writeTable=(title,head,rows)=>{
      const h=document.createElement('h3'),table=document.createElement('table');
      h.textContent=title;table.className='dialog-table';
      for(const [index,values] of [head,...rows].entries()) {
        const tr=document.createElement('tr');
        for(const value of values) {
          const td=document.createElement(index?'td':'th');td.textContent=value;tr.append(td);
        }
        table.append(tr);
      }
      parent.append(h,table);
    };
    writeTable('Niveaux et coefficients',['Niveau','Énergie','Occupation','Coefficients suivant l’ordre des sites'],
      r.levels.map((o,i)=>[i+1+(i===r.ho?' · HO':'')+(i===r.bv?' · BV':''),n(o.energy),n(o.occupation),o.coefficients.map(n).join(' · ')]));
    writeTable('Populations et indices π',['Site ou paire','Valeur'],[
      ...r.population.map((v,i)=>[`C${i+1} (atome ${source.atoms.findIndex(a=>a.id===r.atoms[i].id)+1})`,n(v)]),
      ...r.indices.map(b=>[`C${b.a+1}–C${b.b+1}`,n(b.value)])]);
    return false;
  },'Calculer');
}

function structureShortcuts() {
  return [
    ['Sélection polygonale','Structure',()=>setTool('contour')],['Sélection par sous-structure','Structure',selectSubstructureDialog],
    ['Fusionner deux atomes','Structure',()=>fusionCommand('atoms')],['Fusion par superposition','Structure',()=>fusionCommand('overlap')],
    ['Sélection au lasso','Structure',()=>setTool('lasso')],['Sélection chimique','Structure',chemicalSelectionDialog],
    ['Transformation numérique','Structure',numericTransformDialog],['Dupliquer avec décalage','Édition',duplicateOffset],
    ['Interaction entre deux atomes','Structure',contactDialog],['Orbitales π · calcul de Hückel','Analyse',huckelDialog],
    ['Orbitales atomiques et moléculaires','Analyse',()=>exploreOrbitals()],
    ['Descripteurs topologiques','Analyse',topologicalDialog],['Droite d’étalonnage','Analyse',()=>experimentalFitDialog()],
    ['Ajustement d’Arrhenius','Analyse',()=>experimentalFitDialog('arrhenius')],
    ['Ajustement de Van ’t Hoff','Analyse',()=>experimentalFitDialog('vanthoff')],
    ['Analyses instrumentales · CCM, chromatogramme et motif isotopique','Analyse',workbench.instruments],
    ['Analyser un chromatogramme CSV','Analyse',workbench.chromatography],
    ['Atelier','Analyse',atelierDialog],['Exercice de nombres d’oxydation','Analyse',oxidationPractice],['Rendement cumulé','Réaction',yieldDialog],
    ['Vérifier le dessin','Structure',checkDrawingDialog],['Nettoyer la géométrie 2D','Structure',cleanDrawingAction],['Versions du projet','Fichier',snapshotsDialog],
    ['Recherche structurale du catalogue','Bibliothèque',structureSearchDialog],
    ['Comparer deux structures','Structure',compareDialog],['Importer une collection SDF','Bibliothèque',importSdfCatalog],
    ['Comparer réactifs et produits','Réaction',reactionChangesDialog],['Conformères par rotation 3D','Structure',workbench.conformers],
    ['Projection de Newman','Structure',workbench.newman],['Chaises de cyclohexane','Structure',workbench.chair],
    ['Fischer et Haworth','Structure',workbench.sugars],['Nomenclature assistée','Analyse',workbench.names],
    ['Mesure 3D','Structure',workbench.measure3d],['Orbitales de Diels–Alder','Structure',workbench.frontierOrbitals],['Ajustement cinétique','Analyse',workbench.kinetics],
    ['Diagramme d’état · isothermes du gaz parfait','Analyse',workbench.isotherms],
    ['Distribution acide–base','Analyse',workbench.distribution],['Courbe de titrage','Analyse',workbench.titration],
    ['Potentiel de Nernst','Analyse',workbench.nernst],['Enveloppe isotopique','Analyse',workbench.isotopes],
    ['Importer un spectre expérimental','Analyse',workbench.spectrum],['Carte RMN 2D','Analyse',workbench.nmr2d],['RMN ¹³C et DEPT','Analyse',workbench.dept],
    ['Éditeur de peptide','Structure',workbench.peptide],['Motif polymère','Structure',workbench.polymer],
    ['Replier en abréviation','Structure',foldSelectionDialog],['Déplier les abréviations','Structure',unfoldSelection],
    ['Équation pour LibreOffice Math ou LaTeX','Fichier',equationExportDialog],['Exporter une fiche d’analyse HTML','Fichier',reportExport],
    ['Exporter vers LibreOffice','Fichier',()=>exportDialog('odt')],
    ['Équilibrage rédox justifié','Réaction',redoxDialog],['Bilan stœchiométrique','Réaction',reactionDialog],['Aperçu spatial et VSEPR','Structure',spatialDialog],
    ['Catalogue de molécules','Bibliothèque',referenceDialog],['Abréviations de groupes','Bibliothèque',()=>referenceDialog('groups')],
    ['Calculs de laboratoire','Analyse',labDialog],['Masses après coupure','Analyse',fragmentSpectrum],
    ['Charges partielles et polarité','Analyse',polarityDialog],['Nombres d’oxydation','Analyse',oxidationDialog],['Spectre IR','Analyse',infraredDialog],['Générer les stéréoisomères','Structure',stereoVariantsDialog],
    ['Formes mésomères','Structure',()=>resonanceDialog()],['Mésomérie simplifiée','Structure',()=>allResonanceDialog(true)],
    ['Tautomères carbonyle et énol','Structure',()=>resonanceDialog(true)],
    ['Prédire une réaction et son mécanisme','Réaction',predictionDialog],['Banque de réactions','Réaction',organicDialog],['Bibliothèque de réactions organiques','Réaction',legacyOrganicDialog],['Mécanisme par étapes','Réaction',sequenceDialog],['Calculer une étape de mécanisme','Réaction',mechanismDialog],['Propriétés et transformations','Structure',structureCommands],
    ['Stéréodescripteurs justifiés','Structure',stereoReportDialog],
    ['Afficher les descripteurs R/S et E/Z','Structure',()=>{preferences.stereoLabels=!preferences.stereoLabels;applyPreferences();}],
    ['Mode Lewis','Affichage',()=>representation('lewis')],['Mode topologique','Affichage',()=>representation('topological')],
    ['Mode développé','Affichage',()=>representation('developed')],['Mode semi-développé','Affichage',()=>representation('semi')],
    ['Mise en page et impression','Fichier',pageDialog],['Nouvelle page','Fichier',()=>appendPage()],
    ['Exporter la sélection ou la page','Fichier',exportDialog],['Importer une structure','Fichier',openDialog],
    ['Préférences de dessin','Affichage',settings],['Rechercher dans les modèles','Bibliothèque',catalogDialog],
    ['Enregistrer un modèle','Bibliothèque',saveCatalogDialog],['Copier sous un format chimique','Édition',copyAsDialog],
    ['Inverser la sélection','Édition',()=>selectAll(true)]
  ];
}
function openResources(ask) {
  if(screen?.openLibrary(ask)) return;
  if(mountMode) focusMountSearch(ask.type!=='Modèles');
  else if(ask.type==='Molécules') referenceDialog(ask.query??'');
  else {showTemplates();if(ask.query) {$('templateSearch').value=ask.query;$('templateSearch').oninput?.();}}
}
function objectChoice(name) {
  const found=(mountMode?mountEditor.quickActions(objectPalette):drawingActions())?.actions.find(([label])=>label.startsWith(name));
  if(!found) return false;
  const [title,action]=found;
  if(!Array.isArray(action)) {action();return true;}
  modal(title,'<div class="command-list"></div>',null);
  for(const [label,run] of action) {
    const button=document.createElement('button');button.type='button';button.textContent=label;
    button.onclick=()=>{$('dialog').close();run();};$('dialogBody').querySelector('.command-list').append(button);
  }
  return true;
}
function runAccess({kind,value,need,name}) {
  const missing=()=>{throw Error(need||name+' n’est pas disponible ici.');};
  if(kind==='click') {
    const button=$(value);
    if(button.hidden||button.disabled) missing();
    button.click();
  } else if(kind==='tool') setTool(value);
  else if(kind==='bond') {setTool('bond');$('bondOrders').querySelector('[data-bond-order="'+value+'"]').click();}
  else if(kind==='arrow') {arrow=value;setTool('arrow');}
  else if(kind==='export') exportDialog(value);
  else if(kind==='library') {
    const type=libraryTypes.find(entry=>value===entry||value.startsWith(entry+' '))??'Tout';
    openResources({type,subject:mountMode?mountEditor.scope():'',query:value.slice(type.length+1)});
  } else if(kind==='rule') {$('selectionRule').value=value;setStatus(name);}
  else if(kind==='command') schemas.command(value);
  else if(kind==='rescue') $(value).click();
  else if(kind==='run') ({settings,references:()=>referenceDialog(),groups:()=>referenceDialog('groups'),resetKeys})[value]();
  else if(kind==='field') {
    if(!mountEditor.selected()) missing();
    if(screen?.active&&!screen.right||!screen?.active&&$('modelPanel').hidden) $(screen?.active?'panel':'toggleModels').click();
    $('mountInspectTab').click();
    requestAnimationFrame(()=>{const field=$(value);if(field.offsetParent) field.focus();else showError(Error(need));});
  } else if(kind==='quick') {if(!objectChoice(value)) missing();}
  else if(kind==='context') {
    const entry=(mountMode?mountEditor.mountContext($('mountStage'),true):drawingContext(stage,true))?.entries.find(row=>row&&new RegExp('^'+value).test(row[0]));
    if(!entry||entry[2]===false) missing();
    entry[1]();
  }
}
function resetKeys() {
  modal('Réinitialiser les raccourcis','<p>Toutes les lettres modifiées reprennent leur valeur d’origine, dans tous les ateliers.</p>',()=>{
    for(const scope of ['structure','draw','mount']) shortcuts.save(scope,{});
    labelShortcuts();setStatus('Raccourcis d’origine rétablis');
  },'Réinitialiser');
}
function commandPalette() {
  const commands=workspaceMode()==='structure'?structureShortcuts():
    menuRecords(studioMenuGroups(),'',commandPalette).map(row=>[row.label,row.path,row.action]);
  modal('Chercher une commande','<input id="commandSearch" type="search" placeholder="Commande, symbole ou modèle dans les 12 ateliers" aria-label="Rechercher une commande"><div class="command-list" id="commandList"></div>',null);
  const input=$('commandSearch'),list=$('commandList');
  const current=schemas?.active?'course':mountMode?mountEditor.scope():workMode;
  const labels={structure:'Structure',draw:'Dessin',chemistry:'Montages de chimie',course:'Schémas de cours',
    ...Object.fromEntries(Object.entries(physicsSections).map(([id,p])=>[id,p.name]))};
  const rows=[],seen=new Set();
  function add(id,row) {
    const key=JSON.stringify([id,row.aliases.length?'':row.path,row.name]);
    if(seen.has(key)) return;
    seen.add(key);
    rows.push({...row,id,atelier:labels[id]});
  }
  for(const id of new Set([current,...Object.keys(labels)])) {
    const mode=id==='chemistry'?'chemistryMounts':physicsSections[id]||id==='course'?'mounts':id;
    const groups=id===current?studioMenuGroups():menusFor(mode,id,id==='course');
    for(const row of menuRecords(navigation(groups,mode,id,id==='course',false),labels[id],commandPalette)) add(id,row);
    const extras=id==='structure'?(id===current?commands:structureShortcuts()):[];
    for(const [name,path,action] of extras) add(id,commandRecord(name,labels[id],path,action));
  }
  for(const id of Object.keys(labels)) add(id,commandRecord(labels[id],labels[id],'Ateliers › '+(id==='course'||physicsSections[id]?'Physique':'Chimie'),()=>{},'','ouvrir atelier'));
  const reached=new Set();
  for(const access of accessRows) {
    if(access.kind==='click') reached.add(access.value);
    const visible=()=>access.kind!=='rescue'||!$('storageWarning').hidden&&!$(access.value).hidden;
    for(const id of access.common?[current]:access.places) add(id,commandRecord(access.name,labels[id],access.path,()=>runAccess(access),'',access.words,visible));
  }
  for(const [key,entry] of Object.entries(labTools)) add('structure',commandRecord(entry.title,labels.structure,'Calculer › Calculs de laboratoire',()=>labDialog(key),'','calcul labo TP'));
  for(const rule of transformationNames) add('structure',commandRecord(rule.name,labels.structure,'Calculer › Transformations › '+rule.family,()=>transformDialog(rule.name),'',[rule.above,rule.below].join(' ')));
  for(const [menu,groups] of barGroups) for(const [group,ids] of groups) for(const key of ids.split(' ')) {
    if(key==='Appearance') continue;
    const button=$('mount'+key),path=group?menu+' › '+group:menu;
    const name=button.getAttribute('aria-label')||button.title||button.textContent;
    if(!name||reached.has('mount'+key)||/^(Optic(?!Duplicate)|Ray|Axis|Beam|Diffraction|Mechanical|Pendulum|Force|Tikz|Contents|Scientific)/.test(key)) continue;
    const [short,...rest]=name.split(' : ');
    add('electric',commandRecord(short,'Électricité',path,()=>button.click(),'',[key,...rest].join(' ')));
  }
  for(const {subject,name,text,kind,run} of mountEditor.catalogEntries()) {
    add(subject,commandRecord(name,labels[subject],kind,()=>{focusMountSearch(kind==='Symboles');run();},'',text));
  }
  for(const subject of Object.keys(physicsSections)) for(const [name,category] of modelsFor(subject)) {
    add('course',commandRecord(name,labels.course,'Modèles › '+category,()=>schemas.model(name)));
  }
  const execute=row=>{
    $('dialog').close();
    try {
      if(row.id!==current) {
        if(row.id==='course') openSchemas();
        else if(physicsSections[row.id]) {
          schemas.hide();openMountMode('physics',row.id);refreshWorkspace();
        } else setWorkMode(row.id==='chemistry'?'chemistryMounts':row.id);
      }
      row.action();
    } catch(error) {showError(error);}
  };
  const searchLibrary=()=>{const query=input.value.trim();$('dialog').close();openResources({type:'Tout',subject:'',query});};
  let items=[];
  function render(start=0) {
    if(!start) list.replaceChildren();
    for(const row of items.slice(start,start+60)) {
      const button=document.createElement('button'),type=document.createElement('small');
      button.type='button';button.textContent=row.name;
      type.textContent=(row.id===current?'':'Trouvé en ')+row.atelier+' › '+row.path+(row.shortcut?' · '+row.shortcut:'');
      button.append(type);button.onclick=()=>execute(row);list.append(button);
    }
    if(items.length>start+60) {
      const more=document.createElement('button');more.type='button';more.textContent='Afficher la suite';
      more.onclick=()=>{more.remove();render(start+60);};list.append(more);
    }
    if(!items.length) list.textContent='Aucune commande avec ces mots.';
    if(input.value.trim()&&start+60>=items.length) {
      const more=document.createElement('button'),where=document.createElement('small');more.type='button';more.id='commandLibrary';
      more.textContent='Chercher « '+input.value.trim()+' » dans la bibliothèque';where.textContent='Molécules, réactions, fiches et abréviations';
      more.append(where);more.onclick=searchLibrary;list.append(more);
    }
  }
  input.oninput=()=>{items=withoutRepeats(searchCommands(rows,input.value));render();};
  input.onkeydown=e=>{
    if(e.key==='Enter'&&(items.length||input.value.trim())) {e.preventDefault();if(items.length) execute(items[0]);else searchLibrary();}
    if(e.key==='Escape') {e.preventDefault();e.stopPropagation();$('dialog').close();}
  };
  input.focus();input.oninput();
}
function copyAsDialog(initial='orbital') {
  modal('Copier une représentation',`<label>Format<select name="format" id="copyFormat">
    <option value="orbital">Mimosa JSON</option><option value="smi">SMILES</option><option value="mol">MOL V2000</option>
    <option value="v3000">MOL V3000</option><option value="cml">CML</option><option value="cdxml">CDXML</option></select></label>
    <label>Texte à copier<textarea id="copyText" readonly></textarea></label>`,null);
  const refresh=()=>{
    const source=selection.size?exportSubset():doc;
    const t=$('copyText'),fmt=$('copyFormat').value;
    try {
      const writer={smi:toSmiles,mol:toMol,v3000:toV3000,cml:toCml,cdxml:toCdxml}[fmt];
      t.value=writer?writer(source):JSON.stringify(source,null,2);t.select();
    } catch(error) {t.value=error.message;}
  };
  $('copyFormat').value=initial;$('copyFormat').onchange=refresh;refresh();
}
function insertNamedTemplate(name) {
  const entry=templates.find(([label])=>label===name);
  if(!entry) return;
  template=entry[2];setTool('template');setStatus(name+' prêt à insérer');
}
function openDrawClipboard(e,cut=false) {
  if(mountMode||$('dialog').open||e.target.closest?.('input,textarea,select,[contenteditable]')||!selection.size) return;
  clipboard=exportSubset();shareCopy({kind:'drawing',data:clipboard,from:workMode==='draw'?'Dessin':'Structure'});
  if(e.clipboardData) {
    e.clipboardData.setData('text/plain',JSON.stringify(clipboard));
    e.preventDefault();
  }
  if(cut) removeSelection();else setStatus('Sélection copiée');
}
document.addEventListener('copy',e=>openDrawClipboard(e));
document.addEventListener('cut',e=>openDrawClipboard(e,true));
let pasteWait=0;
document.addEventListener('paste',e=>{
  clearTimeout(pasteWait);
  if(mountMode||$('dialog').open||e.target.closest?.('input,textarea,select,[contenteditable]')) return;
  const text=e.clipboardData?.getData('text/plain')?.trim()??'';
  try {
    const copy=foreignCopy({kind:'drawing'});
    if(copy&&(copy.synced?text===copyMark(copy.id):!text||!clipboard||text.startsWith('{')||text.startsWith('Mimosa · copie'))) {e.preventDefault();offerPicture(copy);return;}
    if(pasteDrawing(text,stagePointer)) e.preventDefault();
  }
  catch(error) { setStatus('Collage impossible · '+error.message); }
});
function renderReferences() {
  const rail=$('referenceTools');
  const fragment=(key,label)=>[label,fragmentNames[key],()=>pickFragment(key)];
  const entries=[
    ['Modèles','Bibliothèque de modèles',showTemplates],['Molécules','Catalogue de molécules',referenceDialog],['Groupes','Abréviations de groupes',()=>referenceDialog('groups')],
    ['Benzène','Benzène',()=>insertNamedTemplate('Benzène')],
    ['C₆H₁₂','Cyclohexane',()=>insertNamedTemplate('Cyclohexane')],
    ['C₅H₁₀','Cyclopentane',()=>insertNamedTemplate('Cyclopentane')],
    fragment('methyl','Me'),fragment('ethyl','Et'),fragment('isopropyl','i‑Pr'),fragment('tertbutyl','t‑Bu'),
    fragment('acetyl','COCH₃'),fragment('carboxyl','CO₂H'),fragment('benzoyl','COPh'),fragment('nitro','NO₂'),fragment('acetoxy','OAc'),
    fragment('sulfonic','SO₃H'),fragment('phosphonic','PO₃H₂'),
    ...magnesiumKeys.map(key=>[key,abbreviationByKey.get(key).name,()=>pickFragment(key)])
  ];
  for(const [label,title,action] of entries) {
    const button=document.createElement('button');
    button.type='button';button.textContent=label;button.title=title;
    button.setAttribute('aria-label',title);button.onclick=action;rail.append(button);
  }
}
function pickFragment(key,folded=false) { fragmentStyle=key;fragmentFold=folded;setTool('fragment'); }
function foldSelectionDialog() {
  const members=new Set(subset().atoms.map(a=>a.id));
  if(!members.size) throw Error('Sélectionne les atomes du groupe à replier.');
  modal('Replier en abréviation','<label>Abréviation<input name="label" maxlength="20" required></label><label class="toggle"><input type="checkbox" name="save"> Ajouter à mes groupements greffables</label><p class="muted">Le point d’attache est déterminé par la liaison vers le reste de la structure. Double-clique sur le groupe pour le déplier.</p>',data=>{
    const fragment=exportSubset(),label=data.get('label');
    commit(()=>{
      const anchorId=foldAbbreviation(doc,members,label);
      if(!data.has('save')) return;
      const anchor=doc.atoms.find(a=>a.id===anchorId);
      const outside=graph(doc).adj.get(anchorId).find(l=>!members.has(l.other));
      const host=outside&&doc.atoms.find(a=>a.id===outside.other);
      const angle=host?Math.atan2(anchor.y-host.y,anchor.x-host.x):0;
      const entry=validateCustomAbbreviation({key:label.trim(),document:{...fragment,items:[]},anchor:anchorId,angle});
      if(personalAbbreviations.has(entry.key)) throw Error('Cette abréviation personnelle existe déjà.');
      if(personalAbbreviations.size>=100) throw Error('La bibliothèque accepte au maximum 100 groupes personnels.');
      const next=new Map(personalAbbreviations);next.set(entry.key,entry);
      localStorage.setItem(abbreviationKey,JSON.stringify([...next.values()]));
      personalAbbreviations=next;
      $('groupCatalog').textContent=`Abréviations (${allAbbreviations().length})`;
    });
    setTool('select');setStatus('Groupe replié');
  },'Replier');
}
function unfoldSelection() {
  const groups=doc.atoms.filter(a=>a.abbreviation&&selection.has(a.id));
  if(!groups.length) throw Error('Sélectionne une abréviation repliée.');
  commit(()=>{for(const a of groups) delete a.abbreviation;});
  setStatus('Groupes dépliés');
}
function showTemplates() {
  if(screen?.openLibrary({type:'Modèles',subject:workMode==='draw'?'draw':'chemistry'})) return;
  preferences.panel=true;applyPreferences();switchTab('templates');
}
const objectPalette=[['Couleur automatique',null],['Ardoise','#233a48'],['Rouge','#be3044'],['Orange','#b85b18'],
  ['Vert','#007657'],['Bleu','#175ca8'],['Violet','#773c9e'],['Brun','#81533d'],['Gris','#52606b']];
function colorSelection(label,color) {
  if(!selection.size) {setStatus('Sélectionne les objets à colorer.');return;}
  commit(()=>{
    for(const entry of [...doc.atoms,...doc.bonds,...doc.items]) {
      if(!selection.has(entry.id)) continue;
      if(color) entry.color=color;else delete entry.color;
    }
  });
  setStatus(label+' appliqué à la sélection');
}
function drawingActions() {
  if(!selection.size||drag||cleanView||draftPath.length||contour.length||!['select','nodes'].includes(tool)) return null;
  const chosen=[...doc.atoms,...doc.bonds,...doc.items].filter(o=>selection.has(o.id));
  const only=chosen.length===1?chosen[0]:null,again=run=>()=>{const now=[...doc.atoms,...doc.bonds,...doc.items].find(o=>o.id===only.id);if(now) run(now);};
  const actions=[],colors=['Couleur',objectPalette.map(([name,color])=>[name,()=>colorSelection(name,color),{color}])];
  if(only&&doc.bonds.includes(only)) actions.push(['Style…',again(bondStyleDialog)],['Inverser',again(reverseBond)],colors);
  else if(only?.type==='arrow') actions.push(['Style',arrowStyles.map(style=>[names[style],again(i=>commit(()=>{i.style=style;}))])],
    ['Inverser',again(i=>graphicItemCommands(i).find(([name])=>name==='Inverser le sens')[1]())],['Dupliquer',duplicateOffset],colors);
  else {
    const graphics=graphicSelection(),alone=!chosen.some(o=>!o.type),units=new Set(graphics.map(i=>i.group??i.id)).size;
    if(only?.el===undefined) actions.push(['Tourner',()=>applyStructureCommand('rotate',true),{title:'Tourner de 30°'}]);
    if(alone&&units>1) actions.push(['Aligner',drawArrangement.slice(0,6).map((key,i)=>[['À gauche','Au centre','À droite','En haut','Au milieu','En bas'][i],()=>arrangeGraphics(key)])],
      ['Grouper',()=>changeGroup(true)]);
    actions.push(['Dupliquer',duplicateOffset],colors);
  }
  actions.push(['Supprimer',removeSelection,{title:'Supprimer (Suppr)'}]);
  return {ids:selection,actions};
}
const objectBar=createObjectBar({
  run(action) {try {action();}catch(error) {showError(error);}},
  panels:()=>['inspector','modelPanel','screenSide','screenStrip','pathArrows','labPanel','mountHint','sheetMessage','pageAsk'].map($).concat([...document.querySelectorAll('.mount-zoom,.canvas-badge')]).filter(Boolean),
  read() {
    if(schemas?.active||!mountEditor) return null;
    const found=mountMode?mountEditor.quickActions(objectPalette):drawingActions();
    if(!found) return null;
    const stageNow=mountMode?$('mountStage'):stage,area=$(mountMode?'mountScene':'scene');
    const attributes=mountMode?['data-mount-node','data-mount-link','data-mount-guide']:['data-id'];
    const id=node=>attributes.map(name=>node.getAttribute(name)).find(Boolean);
    const nodes=[...area.querySelectorAll(attributes.map(name=>'['+name+']').join(','))];
    if(nodes.length>600) return null;
    const handles=[...stageNow.querySelectorAll('[data-rotation-handle],[data-mount-rotate],[data-mount-resize],[data-rewire],[data-draw-handle],[data-arrow-end],[data-curve-id]')];
    return {...found,stage:stageNow,nodes,id,handles};
  }
});
function renderColorPalette() {
  const palette=$('objectColors');
  for(const [label,color] of objectPalette) {
    const button=document.createElement('button');
    button.type='button';button.title=label;button.setAttribute('aria-label',label);
    if(color) {button.className='swatch';button.style.backgroundColor=color;}
    else button.textContent='Auto';
    button.onclick=()=>colorSelection(label,color);
    palette.append(button);
  }
}
function showAnalysis() {
  preferences.panel=true;applyPreferences();switchTab('analysis');
}
function selectAll(invert=false) {
  const ids=[...doc.atoms,...doc.bonds,...doc.items].map(entry=>entry.id);
  select(new Set(invert?ids.filter(id=>!selection.has(id)):ids));
  setTool('select');
}
function shiftPage(direction) {
  const index=project.pages.indexOf(activePage())+direction;
  if(project.pages[index]) changePage(project.pages[index].id);
}
let shared=null;
const copyMark=id=>'Mimosa · copie '+id;
function shareCopy(copy) {
  shared={...copy,id:uid(),synced:false};
  const own=shared;
  if(copy.kind!=='drawing'&&typeof navigator!=='undefined') navigator.clipboard?.writeText?.(copyMark(own.id)).then(()=>{own.synced=true;},()=>{});
}
const foreignCopy=here=>shared&&(shared.kind!==here.kind||shared.scope!==here.scope)?shared:null;
const mountHere=()=>({kind:'mount',scope:mountEditor?.scope()});
async function copyPicture(copy) {
  if(copy.kind==='course') return schemas.copyImage();
  const image=copy.kind==='drawing'?imageSvg(copy.data,true,paintOpts()):(()=>{
    const root=mountSvgExport(copy.data);
    return {svg:new XMLSerializer().serializeToString(root),width:Number(root.getAttribute('width')),height:Number(root.getAttribute('height'))};
  })();
  const url=URL.createObjectURL(new Blob([image.svg],{type:'image/svg+xml;charset=utf-8'}));
  try {
    const picture=new Image();picture.src=url;await picture.decode();
    for(const wanted of [3,2,1]) {
      const scale=Math.min(wanted,6000/Math.max(image.width,image.height)),canvas=document.createElement('canvas');
      canvas.width=Math.ceil(image.width*scale);canvas.height=Math.ceil(image.height*scale);
      canvas.getContext('2d').drawImage(picture,0,0,canvas.width,canvas.height);
      const data=canvas.toDataURL('image/png');
      if(safeImage(data)) return {data,w:image.width,h:image.height};
    }
  } finally {URL.revokeObjectURL(url);}
  throw Error('Cette sélection est trop lourde pour devenir une image. Choisis moins d’objets.');
}
function offerPicture(copy) {
  modal('Coller en image','<p>Ces objets viennent de « '+copy.from+' » et ne sont pas modifiables ici.</p>'+
    '<p>Mimosa peut les poser en image sur la feuille Dessin. L’original reste modifiable dans son atelier.</p>',()=>{
      copyPicture(copy).then(picture=>{placePicture(picture);setStatus('Image posée sur la feuille Dessin.');},showError);
    },'Poser l’image');
}
function pasteForeign(here) {
  const copy=foreignCopy(here);
  if(!copy) return false;
  if(here.kind==='course'&&copy.kind==='mount'&&copy.scope!=='chemistry') {schemas.mount(structuredClone(copy.data));setStatus('Montage repris en objets modifiables.');}
  else offerPicture(copy);
  return true;
}
function copySelection(cut=false) {
  if(!selection.size) {setStatus('Sélectionne d’abord les objets à copier.');return;}
  clipboard=exportSubset();shareCopy({kind:'drawing',data:clipboard,from:workMode==='draw'?'Dessin':'Structure'});
  navigator.clipboard?.writeText(JSON.stringify(clipboard)).catch(()=>{});
  if(cut) removeSelection();
  setStatus(cut?'Sélection coupée':'Sélection copiée');
}
let stagePointer=null,stageContext=null,pasteRow={x:NaN,y:NaN,count:0};
function pasteSpot(point,source) {
  if(!point) return world({x:stage.clientWidth/2+18,y:stage.clientHeight/2+18});
  const b=getBounds(source,0),q=world(point),kept=new Set([...doc.atoms,...doc.items].map(o=>o.id)),place=[b.x,b.y,b.w,b.h].join();
  if(q.x>=b.x-12&&q.x<=b.x+b.w+12&&q.y>=b.y-12&&q.y<=b.y+b.h+12&&[...source.atoms,...source.items].some(o=>kept.has(o.id))) {
    pasteRow={x:NaN,y:NaN,count:pasteRow.beside===place?pasteRow.count+1:1,beside:place};
    return {x:b.x+b.w/2+24*pasteRow.count,y:b.y+b.h/2+24*pasteRow.count};
  }
  const same=Math.hypot(point.x-pasteRow.x,point.y-pasteRow.y)<2;
  pasteRow={...point,count:same?pasteRow.count+1:0};
  const p=snap(world(point));
  return {x:p.x+24*pasteRow.count,y:p.y+24*pasteRow.count};
}
function pasteDrawing(text='',point=null) {
  if(text.length>8e6) throw Error('Le contenu collé dépasse 8 Mo.');
  const source=text.startsWith('{')?validateDoc(JSON.parse(text)):text?importText(text):clipboard;
  if(!source) return false;
  const p=pasteSpot(point,text?source:clipboard);
  commit(()=>{selection=merge(doc,source,p.x,p.y);});
  setTool('select');setStatus('Dessin collé');
  return true;
}
async function pasteFromMenu(point=null) {
  try {
    if(pasteForeign({kind:'drawing'})) return;
    let text='';
    if(!clipboard&&navigator.clipboard?.readText) {
      try { text=(await navigator.clipboard.readText()).trim(); } catch {}
    }
    if(!pasteDrawing(text,point)) setStatus('Utilise Ctrl+V pour coller depuis le presse-papiers du système.');
  } catch(error) { showError(error); }
}
function stereoReportDialog() {
  const source=activeMolecule();
  const hasMolecularSelection=source!==doc||selection.size===0;
  if(!hasMolecularSelection||!source.atoms.length) {
    setStatus('Sélectionne un atome ou une liaison de la molécule à analyser.');
    return;
  }
  const {reports}=analyzeStereo(source);
  modal('Stéréodescripteurs justifiés',
    '<div id="stereoReportBody"></div><p class="muted">Règles CIP 1a, 1b et 2 uniquement. Les branches délocalisées et les priorités nécessitant des descripteurs auxiliaires peuvent rester indéterminées. La projection est reconstruite à partir du schéma 2D et des liaisons stéréochimiques.</p>',null);
  $('dialog').classList.add('stereo-dialog');
  populateStereoReport($('stereoReportBody'),source,reports,{...paintOpts(),ink:'#1c2938',paper:'#fff',dark:false},(figure,descriptor)=>{
    const str=new XMLSerializer().serializeToString(figure);
    download(str,descriptor+'.svg','image/svg+xml;charset=utf-8');
  });
}
function chooseShape(style) {
  shapeStyle=style;draftPath=[];draftEnd=null;++imageRequest;
  setTool('shape');
  if(style==='image') {drawImage=null;++imageRequest;$('drawImageInput').click();}
}
function createGraphic(style,a,b,extra={}) {
  return item('shape',a.x,a.y,{x2:b.x,y2:b.y,style,...extra});
}
function previewGraphic(gesture,p) {
  const a=snap(gesture.start),b=snap(p);
  if(shapeStyle==='image'&&!drawImage) return null;
  let points=gesture.stroke?.length>=2?gesture.stroke:undefined;
  if(shapeStyle==='arc') {
    const {cx,cy}=arrowGeometry({x:a.x,y:a.y,x2:b.x,y2:b.y,curve:.55});
    points=[[a.x,a.y],[cx,cy],[b.x,b.y]];
  }
  return createGraphic(shapeStyle,a,b,{
    ...(points?{points}:{}),...(shapeStyle==='image'?{image:drawImage.data}:{}),
    ...(shapeStyle==='table'?{rows:[['',''],['','']]}:{})
  });
}
function appendGraphic(i) {
  commit(()=>{doc.items.push(i);selection=new Set([i.id]);});
}
function finishDraftPath() {
  const minimum=shapeStyle==='polygon'?3:2;
  if(draftPath.length<minimum) {setStatus(`Il faut au moins ${minimum} sommets.`);return;}
  const points=draftPath;
  const [x,y]=points[0],[x2,y2]=points.at(-1);
  appendGraphic(createGraphic(shapeStyle,{x,y},{x:x2,y:y2},{points}));
  draftPath=[];draftEnd=null;schedule();
}
function readTable(text) {
  const rows=text.trim().split(/\r?\n/).map(line=>line.split(/[\t;]/).map(cell=>cell.trim()));
  const width=Math.max(...rows.map(row=>row.length));
  if(!text.trim()||rows.length>20||width>12||rows.some(row=>row.some(cell=>cell.length>120))) {
    throw Error('Saisis entre 1 et 20 lignes, avec au plus 12 colonnes et 120 caractères par case.');
  }
  return rows.map(row=>Array.from({length:width},(_,i)=>row[i]??''));
}
function editGraphicContent(i,create=false) {
  const table=i.style==='table';
  modal(table?'Tableau':'Texte de l’objet',
    `<label>${table?'Une ligne par rangée, colonnes séparées par une tabulation ou un point-virgule':'Contenu'}
     <textarea id="graphicContent" name="content" rows="6" required maxlength="${table?30000:2400}"></textarea></label>`,data=>{
    const value=String(data.get('content'));
    const changes=table?{rows:readTable(value)}:{text:value};
    if(create) appendGraphic(Object.assign(i,changes));
    else commit(()=>Object.assign(i,changes));
  },create?'Insérer':'Appliquer');
  $('graphicContent').value=table?(i.rows??[['Étape','Produit'],['1','']]).map(row=>row.join('\t')).join('\n'):i.text??'';
}
function finishDrawGesture(gesture,p) {
  if(['polygon','polyline'].includes(shapeStyle)) {
    const last=draftPath.at(-1);
    if(!last||Math.hypot(last[0]-p.x,last[1]-p.y)>3/view.k) draftPath.push([p.x,p.y]);
    draftEnd=p;if(draftPath.length>=1024) finishDraftPath();
    return;
  }
  let graphic=previewGraphic(gesture,p);
  if(!graphic) return;
  const width=Math.abs(graphic.x2-graphic.x),height=Math.abs(graphic.y2-graphic.y);
  const usesStroke=pathStyles.includes(shapeStyle);
  if(usesStroke&&(!gesture.moved||!graphic.points)) return;
  if(shapeStyle==='arc'&&Math.hypot(width,height)<4) return;
  if(gesture.stroke&&gesture.moved) {
    const last=graphic.points.at(-1);
    if(last[0]!==p.x||last[1]!==p.y) graphic.points.push([p.x,p.y]);
  }
  if(['line','arrowLine'].includes(shapeStyle)&&Math.hypot(width,height)<4) return;
  if(['textbox','callout','table','image'].includes(shapeStyle)&&(!gesture.moved||width<8||height<8)) {
    const h=shapeStyle==='image'?Math.min(260,240*drawImage.h/drawImage.w):shapeStyle==='table'?85:64;
    const w=shapeStyle==='image'?Math.min(300,h*drawImage.w/drawImage.h):220;
    graphic=createGraphic(shapeStyle,p,{x:p.x+w,y:p.y+h},shapeStyle==='image'?{image:drawImage.data}:{});
  } else if(!usesStroke&&!['line','arrowLine'].includes(shapeStyle)&&(width<3||height<3)) return;
  if(['textbox','callout','table'].includes(shapeStyle)) editGraphicContent(graphic,true);
  else appendGraphic(graphic);
}
function updateDrawHandle(gesture,p) {
  const {target,original,handle}=gesture;
  if(gesture.nodeMode&&original.points) {
    target.points=original.points.map((q,i)=>i===handle?[p.x,p.y]:q);
    [target.x,target.y]=target.points[0];
    [target.x2,target.y2]=target.points.at(-1);
    return;
  }
  const b=itemBounds(original),fixed=handle===0?[b.x+b.w,b.y+b.h]:[b.x,b.y];
  const sx=b.w?(handle===0?fixed[0]-p.x:p.x-fixed[0])/b.w:1;
  const sy=b.h?(handle===0?fixed[1]-p.y:p.y-fixed[1])/b.h:1;
  Object.assign(target,original);
  mapItemGeometry(target,(x,y)=>[fixed[0]+(x-fixed[0])*sx,fixed[1]+(y-fixed[1])*sy]);
  if(!original.points&&['line','arrowLine'].includes(original.style)) {
    const firstAtMin=original.x<original.x2||original.x===original.x2&&original.y<original.y2;
    if((handle===0)===firstAtMin) {target.x=p.x;target.y=p.y;}
    else {target.x2=p.x;target.y2=p.y;}
  }
}
function graphicStyle() {
  const targets=doc.items.filter(i=>selection.has(i.id));
  if(!targets.length) {setStatus('Sélectionne un ou plusieurs objets graphiques.');return;}
  modal('Style graphique',`
    <label>Couleur du trait<input name="ink" type="color" value="${targets[0].color??'#19293b'}"></label>
    <label>Épaisseur<input name="width" type="number" min=".5" max="12" step=".1" value="${targets[0].strokeSize??1.7}" required></label>
    <label>Trait<select name="dash"><option value="">Continu</option><option value="dash">Tirets</option><option value="dot">Pointillé</option></select></label>
    <label class="toggle"><input name="filled" type="checkbox" ${targets[0].fill?'checked':''}> Appliquer un remplissage</label>
    <label>Couleur du remplissage<input name="fill" type="color" value="${targets[0].fill??'#ddecea'}"></label>
    <label>Police<select name="font">${graphicsFonts.map(font=>`<option>${font}</option>`).join('')}</select></label>
    <label>Taille du texte<input name="size" type="number" min="8" max="60" value="${targets[0].textSize??15}" required></label>
    <label>Alignement du texte<select name="align"><option value="start">Gauche</option><option value="middle">Centré</option><option value="end">Droite</option></select></label>
    <label class="toggle"><input name="bold" type="checkbox" ${targets[0].bold?'checked':''}> Gras</label>
  `,data=>{
    commit(()=>{
      for(const i of targets) {
        i.color=data.get('ink');i.strokeSize=Number(data.get('width'));i.dash=data.get('dash')||undefined;
        i.fill=data.has('filled')?data.get('fill'):undefined;
        i.textSize=Number(data.get('size'));i.font=data.get('font');i.align=data.get('align');i.bold=data.has('bold');
      }
    });
  },'Appliquer');
  const controls=$('dialogForm').elements;
  controls.dash.value=targets[0].dash??'';
  controls.font.value=targets[0].font??'Arial';
  controls.align.value=targets[0].align??'start';
}
function graphicSelection() {
  const groups=new Set(doc.items.filter(i=>selection.has(i.id)&&i.group).map(i=>i.group));
  return doc.items.filter(i=>selection.has(i.id)||groups.has(i.group));
}
function changeGroup(grouped) {
  const targets=graphicSelection(),groups=new Set(targets.map(i=>i.group).filter(Boolean));
  if(grouped&&targets.length<2||!grouped&&!groups.size) {setStatus('Sélectionne des objets graphiques à grouper ou dégrouper.');return;}
  const key=grouped?uid():undefined;
  commit(()=>{
    for(const i of doc.items) if(selection.has(i.id)||groups.has(i.group)) i.group=key;
  });
}
function arrangeGraphics(action) {
  const targets=graphicSelection();
  if(!targets.length) {setStatus('Sélectionne des objets graphiques.');return;}
  if(['front','back'].includes(action)) {
    commit(()=>{
      const chosen=new Set(targets.map(i=>i.id));
      const rest=doc.items.filter(i=>!chosen.has(i.id));
      doc.items=action==='front'?[...rest,...targets]:[...targets,...rest];
    });
    return;
  }
  const groups=new Map();
  for(const i of targets) {
    const key=i.group??i.id;
    if(!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(i);
  }
  const entries=[...groups.values()].map(items=>({items,b:getBounds({atoms:[],items},0)}));
  if(entries.length<2||targets.some(i=>i.startRef||i.endRef)) {
    setStatus('Il faut plusieurs objets ou groupes graphiques sans flèche attachée.');
    return;
  }
  const horizontal=['alignLeft','alignCenter','alignRight','spaceX','fitX'].includes(action);
  const coord=horizontal?'x':'y',size=horizontal?'w':'h';
  const low=Math.min(...entries.map(e=>e.b[coord])),high=Math.max(...entries.map(e=>e.b[coord]+e.b[size]));
  const anchor=['alignRight','alignBottom'].includes(action)?1:['alignCenter','alignMiddle'].includes(action)?.5:0;
  if(action.startsWith('space')&&entries.length<3) {setStatus('Sélectionne trois objets ou groupes pour répartir les espacements.');return;}
  entries.sort((a,b)=>a.b[coord]-b.b[coord]);
  const gap=(high-low-entries.reduce((sum,e)=>sum+e.b[size],0))/(entries.length-1);
  let cursor=low;
  commit(()=>{
    for(const {items,b} of entries) {
      if(action.startsWith('fit')) {
        const extent=b[size];
        if(extent<1e-8) continue;
        const factor=(high-low)/extent;
        for(const i of items) mapItemGeometry(i,(x,y)=>horizontal?[low+(x-b.x)*factor,y]:[x,low+(y-b.y)*factor]);
        continue;
      }
      const position=action.startsWith('space')?cursor:low+(high-low-b[size])*anchor;
      const delta=position-b[coord];
      for(const i of items) moveItem(i,horizontal?delta:0,horizontal?0:delta);
      cursor+=b[size]+gap;
    }
  });
}
function editSelectedContent() {
  const targets=graphicSelection(),i=targets[0];
  if(targets.length!==1) {setStatus('Sélectionne l’objet à modifier.');return;}
  if(i.type==='shape'&&['textbox','callout','table'].includes(i.style)) editGraphicContent(i);
  else if(i.type==='shape'&&i.style==='laneplate') lanePlateDialog(i.plate.kind,i);
  else if(['text','node'].includes(i.type)) editLabels(i,i.type);
  else if(i.type==='arrow') editArrow(i);
  else graphicStyle();
}
const arrangeLabels=['Aligner à gauche','Centrer horizontalement','Aligner à droite','Aligner en haut','Centrer verticalement','Aligner en bas',
  'Répartir horizontalement','Répartir verticalement','Ajuster à la largeur','Ajuster à la hauteur'];
function linearizeGraphics(join=false) {
  function sample(i) {
    if(i.style==='arc') {
      const [a,b,c]=i.points;
      return Array.from({length:17},(_,k)=>{
        const t=k/16,s=1-t;
        return [s*s*a[0]+2*s*t*b[0]+t*t*c[0],s*s*a[1]+2*s*t*b[1]+t*t*c[1]];
      });
    }
    if(i.points?.length&&i.style!=='polygon') return i.points.map(p=>[...p]);
    if(i.style==='line'||i.style==='arrowLine') return [[i.x,i.y],[i.x2,i.y2]];
    if(join) return null;
    const {x,y,w,h}=itemBounds(i);
    if(i.style==='ellipse') return Array.from({length:33},(_,k)=>{
      const theta=k*Math.PI/16;return [x+w*(1+Math.cos(theta))/2,y+h*(1+Math.sin(theta))/2];
    });
    if(['rounded','rectangle','polygon'].includes(i.style)) {
      const vertices=i.points??[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
      return [...vertices,vertices[0]];
    }
    return null;
  }
  const picked=graphicSelection(),targets=picked.filter(i=>i.type==='shape').map(i=>({i,points:sample(i)})).filter(e=>e.points&&e.points.length<=1024);
  if(!targets.length||join&&(targets.length!==2||picked.length!==2)) {
    setStatus(join?'Sélectionne deux tracés ouverts à relier.':'Sélectionne des lignes, courbes ou formes convertibles.');return;
  }
  const apply=(i,points)=>{
    const [x,y]=points[0],[x2,y2]=points.at(-1);
    Object.assign(i,{style:'polyline',points,x,y,x2,y2});
  };
  if(!join) {commit(()=>{for(const {i,points} of targets) apply(i,points);});return;}
  const [a,b]=targets;
  const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  const candidates=[a.points,[...a.points].reverse()].flatMap(left=>[b.points,[...b.points].reverse()]
    .map(right=>({left,right,d:distance(left.at(-1),right[0])}))).sort((a,b)=>a.d-b.d);
  const {left,right,d}=candidates[0],points=[...left,...right.slice(d<.001?1:0)];
  if(points.length>1024) {setStatus('Le tracé joint dépasserait 1 024 nœuds.');return;}
  commit(()=>{
    apply(a.i,points);doc.items=doc.items.filter(i=>i!==b.i);
    selection=new Set([a.i.id]);
  });
}
function drawObjectCommands() {
  return [
    ['Éditer les nœuds',()=>setTool('nodes')],['Modifier le contenu',editSelectedContent],['Style graphique…',graphicStyle],
    ['Grouper',()=>changeGroup(true)],['Dégrouper',()=>changeGroup(false)],
    ['Premier plan',()=>arrangeGraphics('front')],['Arrière-plan',()=>arrangeGraphics('back')]
  ];
}
function editPathArrowSelection() {
  const shapes=graphicSelection(),shape=shapes.length===1?shapes[0]:null;
  if(shape?.type!=='shape'||!arrowableShapes.includes(shape.style)) {
    setStatus('Sélectionne un tracé ouvert dans la zone de dessin.');return;
  }
  if(pathArrowTarget===shape.id) closePathArrows();
  else openPathArrows(shape,{x:20,y:25});
}
function installDrawMode() {
  const rail=$('drawRail'),bar=$('objectTools');
  for(const style of shapeStyles) {
    const button=document.createElement('button');
    button.type='button';button.title=shapeNames[style];button.innerHTML=icon(style==='textbox'?'text':style)||iconLabel(style);
    button.setAttribute('aria-label',shapeNames[style]);button.setAttribute('data-draw-shape',style);
    button.onclick=()=>chooseShape(style);rail.append(button);
  }
  const templatesButton=document.createElement('button');
  templatesButton.type='button';templatesButton.innerHTML=iconLabel('models');templatesButton.title='Modèles de schémas';
  templatesButton.setAttribute('aria-label',templatesButton.title);templatesButton.onclick=showTemplates;rail.append(templatesButton);
  const shortcuts=['Nœuds','Texte','Style','Grouper','Dégrouper','Avant','Arrière'];
  drawObjectCommands().forEach(([name,action],i)=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=shortcuts[i];button.title=name;button.onclick=action;bar.append(button);
  });
  const arrange=document.createElement('button');
  arrange.type='button';arrange.textContent='Aligner et répartir';arrange.title='Aligner et répartir les objets sélectionnés';arrange.onclick=()=>modal('Aligner et répartir',
    `<label>Action<select name="action">${drawArrangement.map((key,i)=>`<option value="${key}">${arrangeLabels[i]}</option>`).join('')}</select></label>`,
    data=>arrangeGraphics(data.get('action')),'Appliquer');
  bar.append(arrange);
  $('drawImageInput').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';
    if(!file) return;
    const request=++imageRequest;
    try {
      const picture=await decodeLocalRaster(file);
      if(request!==imageRequest) return;
      drawImage=picture;setStatus('Image prête à placer sur le dessin.');
    } catch(error) {if(request===imageRequest) setStatus(error.message);}
  };
}

function analysisSource() {
  const part=activeMolecule();
  if(!part.atoms.length||selection.size&&part===doc) {
    setStatus('Sélectionne un atome ou une liaison de la molécule.');
    return null;
  }
  return {...part,items:[]};
}
function moleculePreview(d,withPairs=false) {
  const b=getBounds(d,17);
  const surface=svg('svg',{viewBox:`${b.x} ${b.y} ${b.w} ${b.h}`,width:'100%',height:245,role:'img','aria-label':'Structure moléculaire'});
  paint(surface,d,{ink:'#203344',paper:'#fff',dark:false,expandAbbreviations:true,autoPairs:withPairs,
    representation:withPairs?'lewis':'topological',stereoLabels:!withPairs});
  return surface;
}
function polarityDialog() {
  const source=analysisSource();
  if(!source) return;
  const report=analyzePolarity(source);
  const number=(n,d=2)=>n.toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d});
  const symbol=q=>q===null?'?':q>.0049?'δ⁺':q<-.0049?'δ⁻':'δ ≈ 0';
  const signed=q=>q===null?'—':(q>.0005?'+':q<-.0005?'−':'')+number(Math.abs(q),3);
  const vector=v=>v?'('+v.map(signed).join(' / ')+')':'—';
  const angle=report.angle===null?'':` · forme ${report.angle>179.95?'linéaire':'coudée'} (${number(report.angle,1)}°)`;
  const summary=report.debye===null?report.reason:
    `Dipôle total estimé ≈ ${number(report.debye)} D · ${report.classification} · ${report.geometry}${angle}.`;
  modal('Charges partielles et polarité',
    `<p><strong>${summary}</strong></p>
    ${report.vector?`<p>Somme des vecteurs (x / y / z) ≈ ${vector(report.vector)} D</p>`:''}
    <p>Les flèches du dessin vont vers δ⁻. Les vecteurs physiques vont vers δ⁺. Le dessin 2D ne détermine pas la polarité.</p>
    <details class="oxidation-method"><summary>Hypothèses du modèle</summary>
      <p>Pour chaque liaison A–B, |q| = 1 − exp(−Δχ²/4), avec les électronégativités de Pauling. Le pôle le plus électronégatif reçoit −|q|. Chaque liaison compte une fois, quel que soit son ordre. Les charges partielles cumulent ces contributions en charges élémentaires (e), hors charges formelles et nombres d’oxydation.</p>
      <p>Le calcul utilise les coordonnées 3D complètes avec H explicites, sinon une géométrie idéalisée si disponible. Un seul conformère peut ne pas représenter la molécule en solution. Une symétrie peut suffire à conclure sans connaître les longueurs.</p>
      <p>Chaque dipôle vaut 4,8032 × |q| × distance (Å) en debyes (D). On additionne les vecteurs avant de comparer la norme au seuil de 0,05 D. Un tiret indique une valeur indisponible.</p>
    </details>`,null);
  $('dialog').classList.add('chemistry-dialog');
  const body=$('dialogBody'),plot=document.createElement('div'),table=document.createElement('table');
  plot.className='chemistry-plot';table.className='dialog-table';
  const scrollTable=element=>{
    const wrap=document.createElement('div');
    wrap.className='property-table';
    wrap.append(element);
    return wrap;
  };
  const heading=document.createElement('h3');
  heading.textContent='Charges partielles par atome';
  body.append(plot,heading,scrollTable(table));
  const bounds=getBounds(source,34);
  const surface=svg('svg',{viewBox:`${bounds.x} ${bounds.y} ${bounds.w} ${bounds.h}`,width:'100%',height:300,
    role:'img','aria-label':'Molécule annotée avec les signes des charges partielles et les dipôles de liaison'});
  paint(surface,source,{ink:'#203344',paper:'#fff',dark:false,expandAbbreviations:true,representation:'topological',monochrome:true,interactive:false});
  const labels=new Map(report.rows.map(({atom},i)=>[atom.id,`${atom.el}·${i+1}`]));
  for(const {a,b,q,bond} of report.dipoles) {
    if(!bond||q===null||Math.abs(q)<.005) continue;
    const [positive,negative]=q>0?[a,b]:[b,a],dx=negative.x-positive.x,dy=negative.y-positive.y,d=Math.hypot(dx,dy);
    if(d<18) continue;
    const ux=dx/d,uy=dy/d,nx=-uy,ny=ux;
    const x=(a.x+b.x)/2+nx*8,y=(a.y+b.y)/2+ny*8,span=Math.min(d*.34,16);
    const x1=x-ux*span,y1=y-uy*span,x2=x+ux*span,y2=y+uy*span;
    const color={stroke:'#127785','stroke-width':1.45};
    surface.append(drawLine(x1,y1,x2,y2,color),drawLine(x1+nx*3,y1+ny*3,x1-nx*3,y1-ny*3,color),
      svg('path',{d:`M${x2-ux*5+nx*2.7} ${y2-uy*5+ny*2.7} L${x2} ${y2} L${x2-ux*5-nx*2.7} ${y2-uy*5-ny*2.7}`,fill:'none',...color}));
  }
  table.innerHTML='<thead><tr><th>Atome</th><th>Polarisation</th><th>Charge partielle (e)</th><th>H implicites (e par H)</th></tr></thead>';
  const list=document.createElement('tbody');table.append(list);
  for(const {atom,partial,implicit,hydrogen} of report.rows) {
    const name=labels.get(atom.id),caption=`${name}  ${symbol(partial)}`;
    const width=caption.length*5.7+8,x=atom.x+4,y=atom.y-18;
    const color=partial>0?'#874019':partial<0?'#155e86':'#41546a';
    surface.append(svg('rect',{x:x-width/2,y:y-9,width,height:14,rx:4,fill:'#fff',stroke:color}),
      svg('text',{x,y:y+1,'text-anchor':'middle',fill:color,'font-size':9.2,'font-weight':700},caption));
    const row=document.createElement('tr');
    for(const text of [name,symbol(partial),signed(partial),implicit?`${implicit} × ${signed(hydrogen)}`:'—']) {
      const cell=document.createElement('td');cell.textContent=text;row.append(cell);
    }
    list.append(row);
  }
  plot.append(surface);
  const balance=document.createElement('p'),title=document.createElement('h3');
  balance.textContent=`Somme des charges de liaison, H inclus ≈ ${signed(report.partialTotal)} e`;
  title.textContent='Dipôles de liaison';
  const bonds=document.createElement('table'),terms=document.createElement('tbody');
  bonds.className='dialog-table bond-dipoles';
  bonds.innerHTML='<thead><tr><th>A–B</th><th>χ A / B</th><th>q sur A (e)</th><th>q sur B (e)</th><th>Distance (Å)</th><th>|μ| (D)</th><th>Vecteur x / y / z (D)</th></tr></thead>';
  bonds.append(terms);
  const en=n=>n===null?'—':number(n);
  for(const d of report.dipoles) {
    const row=document.createElement('tr');
    const label=labels.get(d.a.id)+'–'+(d.bond?labels.get(d.b.id):`H${d.hIndex} (implicite)`);
    for(const text of [label,en(d.enA)+' / '+en(d.enB),signed(d.q),signed(d.q===null?null:-d.q),
      d.distance===null?'—':number(d.distance,3),d.debye===null?'—':number(d.debye,3),vector(d.vector)]) {
      const cell=document.createElement('td');cell.textContent=text;row.append(cell);
    }
    terms.append(row);
  }
  body.append(balance,title,scrollTable(bonds));
}
function oxidationDialog() {
  const source=analysisSource();
  if(!source) return;
  const {rows,averages,charge,unknown,total}=calculateOxidation(source);
  const names=new Map(rows.map(({atom,index})=>[atom.id,`${atom.isotope?`[${atom.isotope}${atom.el}]`:atom.el}·${index}`]));
  const signed=n=>n===null?'?':n===0?'0':(n<0?'−':'+')+Math.abs(n).toLocaleString('fr-FR',{maximumFractionDigits:3});
  const chi=n=>n===null?'?':n.toLocaleString('fr-FR',{maximumFractionDigits:3});
  modal('Nombres d’oxydation',
    `<details class="oxidation-method"><summary>Méthode de calcul</summary>
      <p><strong>N.O. = charge formelle + somme des contributions de liaison.</strong></p>
      <ol>
        <li>Compare les électronégativités χ sur l’échelle d’Allen. L’atome le plus électronégatif reçoit les électrons de la liaison.</li>
        <li>Celui qui reçoit les électrons soustrait l’ordre de liaison. L’autre l’ajoute. Cela donne ±1 pour une liaison simple, ±2 pour une double et ±3 pour une triple.</li>
        <li>Entre deux atomes du même élément, les électrons se partagent également et la contribution vaut zéro. Chaque liaison à un hydrogène implicite compte comme une liaison simple.</li>
      </ol>
      <p>La somme des N.O. doit égaler la charge totale. Certains complexes de coordination nécessitent une attribution manuelle.</p>
    </details>`,null);
  $('dialog').classList.add('chemistry-dialog');
  const body=$('dialogBody');
  const summary=document.createElement('p');
  const atomCount=averages.reduce((sum,group)=>sum+group.count,0);
  const check=unknown?`Somme indéterminée (${unknown} N.O. inconnu${unknown===1?'':'s'} sur ${atomCount} atomes, H implicites compris).`:
    total===charge?`Somme des nombres d’oxydation ${signed(total)}, égale à la charge totale.`:
      `Somme ${signed(total)}. La somme diffère de la charge totale.`;
  summary.textContent=`Charge totale ${signed(charge)}. ${check}`;
  body.append(summary);
  const averagesHeading=document.createElement('h3');
  averagesHeading.textContent='Moyennes par élément';
  const averagesNote=document.createElement('p');
  averagesNote.className='muted';
  averagesNote.textContent='Pour chaque élément, on additionne les nombres d’oxydation de ses atomes, puis on divise par leur effectif. Les H explicites et implicites sont comptés ensemble.';
  const averagesTable=document.createElement('table');
  averagesTable.className='dialog-table oxidation-averages';
  averagesTable.innerHTML='<thead><tr><th>Élément</th><th>Effectif</th><th>N.O. individuels × effectif</th><th>Calcul de la moyenne</th></tr></thead>';
  const averagesList=document.createElement('tbody');
  for(const group of averages) {
    const {element,count,implicit,distribution,sum,unknown:missing,mean}=group;
    const label=periodicBySymbol[element]?.name;
    const quantity=implicit?`${count} (dont ${implicit} implicite${implicit===1?'':'s'})`:String(count);
    const values=distribution.map(([value,n])=>`${signed(value)} × ${n}`);
    if(missing) values.push(`? × ${missing}`);
    const exact=(sum*1000)%count===0;
    const calculation=mean===null?`Indéterminée (${missing} N.O. inconnu${missing===1?'':'s'})`:
      `(${signed(sum)}) ÷ ${count} ${exact?'=':'≈'} ${signed(mean)}`;
    const tr=document.createElement('tr');
    const header=document.createElement('th');
    header.setAttribute('scope','row');
    header.textContent=label?`${element} · ${label}`:element;
    tr.append(header);
    for(const text of [quantity,values.join(' · '),calculation]) {
      const cell=document.createElement('td');cell.textContent=text;tr.append(cell);
    }
    averagesList.append(tr);
  }
  averagesTable.append(averagesList);
  body.append(averagesHeading,averagesNote,averagesTable);
  const individual=document.createElement('h3');
  individual.textContent='Calcul par atome';
  const instruction=document.createElement('p');
  instruction.className='muted';
  instruction.textContent='Clique sur un repère de la molécule ou sur un atome dans le tableau pour voir son calcul.';
  body.append(individual,instruction);

  const layout=document.createElement('div'),plot=document.createElement('div');
  const side=document.createElement('div'),table=document.createElement('table'),details=document.createElement('div');
  layout.className='oxidation-layout';plot.className='chemistry-plot oxidation-plot';
  table.className='dialog-table oxidation-table';details.className='oxidation-details';
  details.setAttribute('aria-live','polite');
  layout.append(plot,side);side.append(details,table);body.append(layout);
  table.innerHTML='<thead><tr><th>Atome</th><th>N.O.</th><th>H implicites</th></tr></thead>';
  const list=document.createElement('tbody');table.append(list);

  const b=getBounds(source,44);
  const surface=svg('svg',{viewBox:`${b.x} ${b.y} ${b.w} ${b.h}`,width:'100%',height:350,role:'img',
    'aria-label':'Structure avec le nombre d’oxydation de chaque atome dessiné'});
  paint(surface,source,{ink:'#203344',paper:'#fff',dark:false,expandAbbreviations:true,representation:'topological',monochrome:true});
  const focusRing=svg('circle',{r:13,fill:'none',stroke:'#127785','stroke-width':2,'pointer-events':'none'});
  surface.append(focusRing);plot.append(surface);
  const markers=[],buttons=[];
  const occupied=[];
  const offsets=[[20,-21],[-20,-21],[20,21],[-20,21],[0,-30],[0,30],[36,0],[-36,0]];
  for(const row of rows) {
    const {atom,value,hydrogen}=row,name=names.get(atom.id);
    const button=document.createElement('button');
    button.type='button';button.textContent=name;buttons.push(button);
    const tr=document.createElement('tr');
    const nameCell=document.createElement('td'),valueCell=document.createElement('td'),hCell=document.createElement('td');
    nameCell.append(button);
    valueCell.textContent=value===null?'Indéterminé':signed(value);
    hCell.textContent=hydrogen?`${hydrogen.count} × ${signed(hydrogen.delta===null?null:-hydrogen.delta)}`:'—';
    tr.append(nameCell,valueCell,hCell);list.append(tr);
    const caption=`${name}  ${signed(value)}`;
    const width=caption.length*5.7+10;
    const positions=offsets.map(([dx,dy])=>({x:atom.x+dx,y:atom.y+dy}));
    const position=rows.length<=250?positions.find(({x,y})=>
      rows.every(({atom:a})=>Math.abs(a.x-x)>width/2+8||Math.abs(a.y-y)>13)&&
      occupied.every(p=>Math.abs(p.x-x)>(width+p.width)/2+3||Math.abs(p.y-y)>17)
    ):null;
    const {x,y}=position??positions[0];
    occupied.push({x,y,width});
    const marker=svg('g',{class:'oxidation-marker'});
    marker.append(svg('title',{},`${name}, nombre d’oxydation ${value===null?'indéterminé':signed(value)}`),
      drawLine(atom.x+(x-atom.x)*.34,atom.y+(y-atom.y)*.34,x,y,{stroke:'#7c929d'}),
      svg('rect',{x:x-width/2,y:y-8,width,height:16,rx:4}),
      svg('text',{x,y:y+3.4,'text-anchor':'middle'},caption));
    marker.onclick=button.onclick=()=>show(row);
    surface.append(marker);markers.push(marker);
  }

  let selected=null;
  function show(row) {
    if(selected){
      const previous=selected.index-1;
      buttons[previous].setAttribute('aria-pressed','false');
      markers[previous].classList.remove('selected');
    }
    selected=row;
    focusRing.setAttribute('cx',row.atom.x);focusRing.setAttribute('cy',row.atom.y);
    buttons[row.index-1].setAttribute('aria-pressed','true');
    markers[row.index-1].classList.add('selected');
    const heading=document.createElement('strong');
    heading.textContent=`Calcul pour ${names.get(row.atom.id)}`;
    const equation=document.createElement('p');
    const operands=[signed(row.charge),...row.bonds.map(({delta})=>`(${signed(delta)})`)];
    if(row.hydrogen) operands.push(`${row.hydrogen.count} × (${signed(row.hydrogen.delta)})`);
    equation.textContent=`N.O. = ${operands.join(' + ')} = ${row.value===null?'indéterminé':signed(row.value)}`;
    const terms=document.createElement('ul');
    const addTerm=text=>{
      const li=document.createElement('li');li.textContent=text;terms.append(li);
    };
    const comparison=(term,other)=>term.chi===null||term.neighborChi===null?
      `χ(${row.atom.el}) = ${chi(term.chi)}, χ(${other}) = ${chi(term.neighborChi)}`:
      `χ(${row.atom.el}) = ${chi(term.chi)} ${term.chi<term.neighborChi?'<':term.chi>term.neighborChi?'>':'='} ${chi(term.neighborChi)} = χ(${other})`;
    const allocation=(term,order)=>term.assigned===null?'Attribution indéterminée.':
      `Par liaison, ${term.assigned} e⁻ sur ${names.get(row.atom.id)} et ${2*order-term.assigned} e⁻ sur le voisin.`;
    addTerm(`Charge formelle de départ ${signed(row.charge)}.`);
    for(const term of row.bonds) {
      const {neighbor,order,delta,reason}=term;
      const kind=order===1?'simple':order===2?'double':order===3?'triple':'aromatique';
      addTerm(`Liaison ${kind} avec ${names.get(neighbor.id)} (${comparison(term,neighbor.el)}) · contribution ${signed(delta)}. ${reason} ${allocation(term,order)}`);
    }
    if(row.hydrogen) {
      const {count,delta,reason}=row.hydrogen;
      addTerm(`${count} H implicite${count===1?'':'s'} (${comparison(row.hydrogen,'H')}) · contribution ${signed(delta)} par liaison. ${reason} ${allocation(row.hydrogen,1)}`);
      addTerm(`N.O. de chaque H implicite ${signed(delta===null?null:-delta)}.`);
    }
    details.replaceChildren(heading,equation,terms);
  }
  for(const button of buttons) button.setAttribute('aria-pressed','false');
  show(rows[0]);
}
function infraredDialog() {
  const source=analysisSource();
  if(!source) return;
  const bands=infraredBands(source);
  modal('Spectre infrarouge indicatif',`<div id="irPlot" class="chemistry-plot"></div>
    <p class="muted">Bandes caractéristiques estimées. Les intensités sont schématiques et la zone d’empreinte est partielle.</p>
    <table class="dialog-table"><thead><tr><th>Attribution</th><th>Plage (cm⁻¹)</th></tr></thead><tbody>
    ${bands.map(b=>`<tr><td>${b.label}</td><td>${b.lo}–${b.hi}</td></tr>`).join('')}</tbody></table>
    ${bands.length?'':'<p>Aucune bande caractéristique reconnue.</p>'}`,null);
  $('dialog').classList.add('chemistry-dialog');
  if(!bands.length) return;
  const w=680,h=250,x=n=>48+(4000-n)/3500*595,y=t=>16+(1-t)*180;
  const scope=svg('svg',{viewBox:`0 0 ${w} ${h}`,width:'100%',role:'img','aria-label':'Spectre IR. Transmittance relative en fonction du nombre d’onde.'});
  scope.append(svg('rect',{width:w,height:h,fill:'#fff'}));
  for(let n=4000;n>=500;n-=500) {
    scope.append(drawLine(x(n),16,x(n),196,{stroke:'#dbe3eb'}),svg('text',{x:x(n),y:216,'text-anchor':'middle',fill:'#33465a','font-size':11},String(n)));
  }
  for(const p of [0,.25,.5,.75,1]) {
    const Y=y(p);
    scope.append(drawLine(48,Y,643,Y,{stroke:'#dbe3eb'}),svg('text',{x:43,y:Y+4,'text-anchor':'end',fill:'#33465a','font-size':11},String(p*100)));
  }
  const points=[];
  for(let n=4000;n>=500;n-=5) {
    const absorption=bands.reduce((sum,b)=>{
      const center=(b.hi+b.lo)/2,width=Math.max(9,(b.hi-b.lo)/2.5);
      return sum+b.strength*Math.exp(-.5*((n-center)/width)**2);
    },0);
    points.push(x(n)+','+y(Math.exp(-absorption*1.65)));
  }
  scope.append(svg('polyline',{points:points.join(' '),fill:'none',stroke:'#166477','stroke-width':2.4}),
    svg('text',{x:345,y:239,'text-anchor':'middle',fill:'#33465a','font-size':12},'Nombre d’onde (cm⁻¹)'),
    svg('text',{x:13,y:111,transform:'rotate(-90 13 111)','text-anchor':'middle',fill:'#33465a','font-size':11},'Transmittance (%)'));
  $('irPlot').replaceChildren(scope);
  const save=document.createElement('button');
  save.type='button';save.textContent='Exporter les bandes estimées';
  save.onclick=()=>download([['Provenance','Attribution','Début (cm⁻¹)','Fin (cm⁻¹)'],
    ...bands.map(b=>['Estimation IR',b.label,b.lo,b.hi])].map(row=>row.join(';')).join('\n'),'csv','text/csv;charset=utf-8');
  $('dialogBody').append(save);
}
function insertAnalysisResults(source,rows) {
  for(const key of ['atoms','bonds','items']) {
    const total=rows.reduce((n,r)=>n+r.pictures.reduce((s,d)=>s+d[key].length,0),doc[key].length);
    if(total+(key==='items'?rows.length*2:0)>50000) throw Error('Cet ajout dépasserait la capacité de la page.');
  }
  const box=getBounds(source),start=box.x+box.w+60;
  let y=box.y;
  commit(()=>{
    selection=new Set();
    for(const {pictures,label,style='resonance',comparison} of rows) {
      const boxes=pictures.map(d=>getBounds(d,comparison?48:34)),height=Math.max(...boxes.map(b=>b.h));
      const cy=y+height/2;
      for(const [i,d] of pictures.entries()) {
        const x=i===0?start:start+boxes[0].w+90;
        for(const id of merge(doc,d,x+boxes[i].w/2,cy)) selection.add(id);
      }
      if(pictures.length===2) {
        const x=start+boxes[0].w+12;
        const sign=item('arrow',x,cy,{style,x2:x+66,y2:cy});
        selection.add(sign.id);doc.items.push(sign);
      }
      const note=item('text',start,y+height+4,{text:label,textSize:12});
      selection.add(note.id);doc.items.push(note);
      y+=height+46;
    }
  });
  setTool('select');
}
const reactionSearch='<label>Rechercher dans les deux banques<input id="orgSearch" type="search" placeholder="NaBH4, Lindlar, acétone…" autofocus></label>';
function reactionTabs(legacy,query,filter) {
  const tabs=document.createElement('div'),input=$('orgSearch');
  tabs.className='reaction-tabs';
  tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Banques de réactions');
  input.value=typeof query==='string'?query:'';
  const count=()=> {
    const term=input.value;
    tabs.children[0].textContent='Toutes les fiches ('+findReactions(term,{},null).length+')';
    tabs.children[1].textContent='Exemples organiques ('+matchingExamples(term).length+')';
  };
  for(const [i,open] of [organicDialog,legacyOrganicDialog].entries()) {
    const button=document.createElement('button');
    button.type='button';button.setAttribute('aria-pressed',String(Boolean(i)===legacy));
    button.onclick=()=>{if(Boolean(i)!==legacy) open(input.value);};
    tabs.append(button);
  }
  $('dialogBody').insertBefore(tabs,$('dialogBody').children[1]??null);
  input.oninput=()=>{count();filter();};
  count();filter();
}
function matchingExamples(query,rows=examples) {
  const terms=foldSymbol(query).split(' ');
  return rows.filter(row=>{
    const text=foldSymbol(Object.values(row).join(' '));
    return terms.every(t=>text.includes(t));
  });
}
function organicDialog(query='') {
  const source=activeMolecule();
  const fields={domain:'Domaine',family:'Fonction ou famille',mechanism:'Mécanisme'};
  const selectors=Object.entries(fields).map(([k,title])=>
    `<label>${title}<select id="org-${k}"><option value="">Tous</option></select></label>`).join('');
  let drawing,matches=[];
  modal('Réactions',`
    ${reactionSearch}
    <div class="organic-filters">${selectors}
      <label>Collection<select id="orgCollection"><option value="">Toutes</option><option>Fiches</option><option>Exemples commentés</option></select></label>
    </div>
    <label class="org-exact"><input type="checkbox" id="orgExact" ${source.atoms.length?'':'disabled'}> Substrat identique au dessin ou à la sélection</label>
    <label><span id="orgCount"></span><select id="orgList"></select></label>
    <label id="orgModeLabel">Insérer<select id="orgMode"><option value="text">Équation modifiable</option><option value="structure">Illustration partielle</option></select></label>
    <div id="orgDetails" aria-live="polite"></div>`,()=>{
      if(!drawing) return false;
      insertDiagram(drawing);
    },'Insérer une copie');
  $('dialog').classList.add('chemistry-dialog');
  const list=$('orgList'),details=$('orgDetails'),mode=$('orgMode');
  function show() {
    const e=matches[list.selectedIndex];
    drawing=null;
    $('confirm').hidden=!e;
    $('orgModeLabel').hidden=!(e?.start&&e.equation);
    details.replaceChildren();
    if(!e) {details.textContent='Aucun résultat. Élargis les filtres ou désactive la recherche par substrat.';return;}
    const illustrated=e.start&&(!e.equation||mode.value==='structure');
    drawing=reactionDrawing(e,illustrated);
    if(illustrated){
      const preview=moleculePreview(drawing);
      preview.setAttribute('height',145);
      details.append(preview);
    }
    if(illustrated&&!e.example){
      const hint=document.createElement('p');
      hint.textContent='Exemple de connectivité. Certains réactifs, coproduits et détails stéréochimiques sont omis.';
      details.append(hint);
    }
    for(const [tag,value] of [['strong',e.equation],['p',[e.mechanism,e.conditions,e.medium,e.level].filter(Boolean).join(' · ')],
      ['p',e.note],['p',e.alternative],['p',e.exception],['small',[
        illustrated?'Illustration partielle':null,bankStatus(e),e.reference].filter(Boolean).join(' · ')]]) {
      if(!value) continue;
      const line=document.createElement(tag);line.textContent=value;details.append(line);
    }
  }
  function filter() {
    const filters=Object.fromEntries(Object.keys(fields).map(k=>[k,$('org-'+k).value]));
    const collection=$('orgCollection').value;
    matches=findReactions($('orgSearch').value,filters,$('orgExact').checked?source:null)
      .filter(e=>!collection||(e.example?'Exemples commentés':'Fiches')===collection);
    $('orgCount').textContent=matches.length+' résultat'+(matches.length===1?'':'s');
    list.replaceChildren(...matches.map(e=>new Option(e.name+' · '+e.conditions,e.id)));
    list.disabled=!matches.length;
    show();
  }
  for(const k of Object.keys(fields)){
    const select=$('org-'+k);
    for(const value of [...new Set(bank.map(e=>e[k]))].sort((a,b)=>a.localeCompare(b,'fr'))) select.add(new Option(value));
    select.onchange=filter;
  }
  $('orgExact').onchange=$('orgCollection').onchange=filter;
  list.onchange=mode.onchange=show;
  reactionTabs(false,query,filter);
}
function legacyOrganicDialog(query='') {
  const source=activeMolecule();
  const selectors=Object.entries(criteria).map(([k,title])=>
    `<label>${title}<select id="org-${k}"><option value="">Tous</option>${[...new Set(examples.map(e=>e[k]))].map(v=>`<option>${v}</option>`).join('')}</select></label>`).join('');
  let drawing;
  modal('Réactions',`${reactionSearch}
    <div class="organic-filters">${selectors}</div>
    <label class="org-exact"><input type="checkbox" id="orgExact" ${source.atoms.length?'':'disabled'}> Substrat identique au dessin ou à la sélection</label>
    <label>Exemple commenté<select id="orgList"></select></label>
    <div id="orgDetails" aria-live="polite"></div>`,()=>{
      if(!drawing) return false;
      insertDiagram(drawing);
    },'Insérer une copie');
  $('dialog').classList.add('chemistry-dialog');
  const list=$('orgList'),details=$('orgDetails');
  let matches=[];
  function show() {
    const e=matches[list.selectedIndex];
    drawing=null;$('confirm').hidden=!e;
    if(!e) {details.textContent='Produit inconnu pour cette combinaison. Élargis les filtres pour consulter d’autres exemples.';return;}
    drawing=organicDrawing(e);
    const preview=moleculePreview(drawing);
    preview.setAttribute('height',145);
    details.innerHTML=`<p><b>${e.conditions}</b> · ${e.medium} · ${e.level}</p>
      <p><b>Hypothèse</b> · ${e.hypothesis}</p><p><b>Alternative</b> · ${e.alternative}</p>
      <p><b>Limite</b> · ${e.exception}</p><small>Produit organique illustré, bilan partiel. ${e.reference}.</small>`;
    details.prepend(preview);
  }
  function filter() {
    const filters=Object.fromEntries(Object.keys(criteria).map(k=>[k,$('org-'+k).value]));
    matches=matchingExamples($('orgSearch').value,organicMatches(filters,$('orgExact').checked?source:null));
    list.replaceChildren(...matches.map(e=>new Option(e.start+' · '+e.change+' · '+e.selectivity+' · '+e.conditions)));
    list.disabled=!matches.length;show();
  }
  for(const k of Object.keys(criteria)) $('org-'+k).onchange=filter;
  $('orgExact').onchange=filter;list.onchange=show;reactionTabs(true,query,filter);
}
function insertDiagram(drawing) {
  for(const key of ['atoms','bonds','items']) if(doc[key].length+drawing[key].length>50000)
    throw Error('Cet ajout dépasserait la capacité de la page.');
  const b=getBounds(doc),d=getBounds(drawing,0);
  commit(()=>{selection=new Set(merge(doc,drawing,b.x+d.w/2,b.y+b.h+60+d.h/2));});
  setTool('select');fit();
}
function analysisGallery(title,summary,messages,options,source,withPairs=false) {
  modal(title,`<p>${summary}</p>${messages.filter(Boolean).map(s=>`<p class="muted">${s}</p>`).join('')}
    <label>Afficher<select name="view" id="analysisChoice">${options.map((o,i)=>`<option value="${i}">${o.label}</option>`).join('')}</select></label>
    ${withPairs?'<p id="resonanceChanges" aria-live="polite"></p>':''}
    <div id="analysisGallery"  class="resonance-gallery"></div>
    <button type="button" class="secondary-analysis" id="insertAllAnalysis">${withPairs?'Insérer toutes les formes':'Insérer toutes les configurations obtenues'}</button>`,data=>{
    const view=options[Number(data.get('view'))];
    if(view.chain) insertDiagram(view.pictures[0]);else insertAnalysisResults(source,[view]);
  },'Insérer la vue');
  $('dialog').classList.add('chemistry-dialog');
  const menu=$('analysisChoice'),gallery=$('analysisGallery');menu.value='0';
  const refresh=()=>{
    const {pictures,detail,chain}=options[Number(menu.value)];
    if(withPairs) $('resonanceChanges').textContent=detail??'';
    const views=pictures.map(d=>moleculePreview(d,withPairs));
    if(chain) {
      const b=getBounds(pictures[0],17);
      views[0].setAttribute('style','min-width:'+Math.min(800,b.w)+'px;margin:auto;max-width:'+(42*b.w/b.h)+'vh;height:auto;aspect-ratio:'+b.w+'/'+b.h);
      views[0].setAttribute('aria-label','Chaîne mésomère par lignes de quatre');
    }
    if(withPairs&&views.length===2) {
      const box=getBounds(pictures[0],26);
      views.forEach((v,i)=>{
        v.setAttribute('viewBox',`${box.x} ${box.y} ${box.w} ${box.h}`);
        v.setAttribute('aria-label',i?'Forme d’arrivée':'Forme de départ avec flèches');
      });
    }
    if(views.length===2) {
      const arrow=document.createElement('span');arrow.textContent='↔';arrow.className='resonance-sign';
      views.splice(1,0,arrow);
    }
    gallery.replaceChildren(...views);
  };
  menu.onchange=refresh;refresh();
  $('insertAllAnalysis').onclick=()=>{
    try {
      if(withPairs) insertDiagram(options[0].pictures[0]);else insertAnalysisResults(source,options.filter(o=>!o.comparison));
      $('dialog').close();
    } catch(error) {
      let warning=$('dialogBody').querySelector('.analysis-error');
      if(!warning) {
        warning=document.createElement('p');warning.className='analysis-error';warning.setAttribute('role','alert');$('dialogBody').append(warning);
      }
      warning.textContent=error.message;
    }
  };
}
function stereoVariantsDialog() {
  const source=analysisSource();
  if(!source) return;
  const result=generateStereoisomers(source),forms=result.forms;
  if(!forms.length) {
    modal('Stéréoisomères',`<p>${result.limited?'La molécule dépasse la limite de calcul.':'Aucune combinaison R/S ou E/Z indépendante n’a pu être représentée pour ce dessin.'}</p>`,null);
    return;
  }
  analysisGallery('Stéréoisomères',`${forms.length} configuration(s) obtenue(s) pour ${result.count} unité(s) stéréogène(s).`,[
    `${result.theoretical} combinaisons théoriques avant symétrie. ${result.examined} combinaison(s) examinée(s) · ${result.duplicates} doublon(s) de symétrie retiré(s).`,
    result.limited?'Énumération partielle, limitée aux 64 premières combinaisons.':'',
    result.unresolved?'Certains centres ou certaines doubles liaisons cycliques restent hors de l’énumération.':'',
    result.failed?`${result.failed} combinaison(s) n’ont pas pu être représentées avec cette géométrie.`:'',
    result.symmetryLimited?'Limite de vérification des symétries atteinte. Des doublons peuvent subsister.':''
  ],forms.map((f,i)=>({label:`${i+1} · ${f.label}`,pictures:[f.document]})),source);
}
function allResonanceDialog(simple=false) {
  let source=analysisSource(),fragmentOnly=false;
  if(!source) return;
  if(source.atoms.length>240&&selection.size){
    const fragment=exportSubset();
    if(fragment.atoms.length>=2&&fragment.atoms.length<=240){source={...fragment,items:[]};fragmentOnly=true;}
  }
  const full=generateResonance(source);
  const {forms,steps,directedSteps,limits,localized,unsupported,selectionInfo}=simple?simplifiedResonance(full):full;
  const title=simple?'Mésomérie simplifiée':'Formes mésomères';
  const reasons={forms:'64 formes',budget:'4 500 essais',cycles:'budget de recherche des cycles',atoms:'240 atomes'};
  const warning=limits.length?'Énumération interrompue ('+limits.map(k=>reasons[k]).join(', ')+'). Résultats partiels.':'';
  if(!steps.length) {
    modal(title,`<p>${source.atoms.some(a=>a.radical)?'Radicaux hors domaine.':limits.length?'Calcul tronqué. Sélectionner un fragment conjugué plus petit.':'Aucun déplacement électronique compatible trouvé.'}</p>
      ${warning?'<p>'+warning+'</p>':''}
      ${unsupported?'<p class="muted">Ce système aromatique, radicalaire ou trop grand dépasse le domaine du moteur.</p>':''}`,null);
    return;
  }
  const sites=new Map(source.atoms.map((a,i)=>[a.id,a.el+(a.map!=null?'·'+a.map:' nº'+(i+1))]));
  const charge=n=>n>0?'+'+n:String(n).replace('-','−');
  const net=source.atoms.reduce((total,a)=>total+a.charge,0);
  const pictures=forms.map(({document:d})=>{
    const g=graph(d);
    return {...d,atoms:d.atoms.map(a=>({...a,lonePairs:automaticLonePairs(a,g.adj.get(a.id))})),items:[]};
  });
  const describe=step=>{
    const {charges,bonds}=step.changes;
    const values=charges.map(c=>sites.get(c.id)+' ('+charge(c.from)+' → '+charge(c.to)+')');
    const orders=bonds.map(b=>sites.get(b.a)+'–'+sites.get(b.b)+' ('+b.from+' → '+b.to+')');
    return [values.length?'Charges modifiées · '+values.join(', '):'Charges inchangées',
      'Ordres de liaison · '+orders.join(', ')].join('   /   ');
  };
  const {drawing,numbers,repeated}=resonanceChain(pictures,directedSteps);
  const views=forms.map((form,index)=>{
    const outgoing=directedSteps.filter(step=>step.from===index);
    const step=outgoing.find(s=>s.to===index+1)??outgoing.find(s=>s.to>index)??outgoing[0];
    const name='Forme '+numbers.get(index)+(selectionInfo?.intermediates.includes(index)?' · intermédiaire':'');
    const label=step?name+' → forme '+numbers.get(step.to)+' · '+step.label:name;
    return {label,detail:step?describe(step):'',pictures:[{...pictures[index],items:step?.arrows??[]}]};
  });
  views.sort((a,b)=>a.label.localeCompare(b.label,'fr',{numeric:true}));
  views.unshift({chain:true,label:simple?'Sélection · 4 formes par ligne':'Chaîne complète · 4 formes par ligne',pictures:[drawing],
    detail:'Suivre ↔ en alternant le sens de lecture à chaque ligne.'+(repeated?' Un numéro répété indique un retour à une bifurcation.':'')});
  for(const step of directedSteps) views.push({
    label:'Comparer '+numbers.get(step.from)+' → '+numbers.get(step.to)+' · '+step.label,
    detail:describe(step),comparison:true,
    pictures:[{...pictures[step.from],items:step.arrows},pictures[step.to]]
  });
  const count=simple?forms.length+' formes retenues sur '+full.forms.length:forms.length+' formes';
  analysisGallery(title,`${count} · ${steps.length} transition(s) · charge totale ${charge(net)}
    <button id="switchResonance" class="secondary-analysis" type="button">${simple?'Voir toutes les formes':'Mésomérie simplifiée'}</button>`,[
    fragmentOnly?'Calcul sur le fragment sélectionné. Les valences aux coupures sont complétées implicitement.':'',
    selectionInfo?.omitted.length?'Indices écartés dans le calcul initial (départ 0) · '+selectionInfo.omitted.join(', '):'',
    simple?(full.forms.length-forms.length)+' forme(s) écartée(s). Classement qualitatif, sans populations mesurées. Sélection indicative de 8 formes distinctes au maximum. Priorité aux octets complets et aux charges peu séparées. La forme 0 et les passages nécessaires sont conservés.':'',
    'Les flèches courbes suivent les doublets. Choisis « Comparer » pour voir les deux écritures du même squelette.',
    localized?'Les cycles aromatiques simples sont représentés en formes de Kekulé.':'',
    unsupported?'Une partie du système électronique est hors des règles prises en charge.':'',warning
  ],views,source,true);
  $('switchResonance').onclick=()=>allResonanceDialog(!simple);
  if(simple) $('insertAllAnalysis').textContent='Insérer les formes retenues';
}
function mountAppearance(value) {$('mountAppearance').value=value;$('mountAppearance').onchange();}
function localWorkspaceMenus(mode,open,use,transform,pref,pageList,subject,course) {
  const draw=mode==='draw',chem=mode==='chemistryMounts';
  const profile=draw||chem?null:physicsSections[subject];
  const file=['Fichier',[
    ['Nouveau…',newDialog],['Ouvrir / Importer…',openDialog,'Ctrl+O'],['Enregistrer',saveFile,'Ctrl+S'],null,
    ...(!draw&&!course?[['Exporter le montage en SVG',open('mountExport')]]:[]),
    ['Exporter la page…',exportDialog],['Exporter vers LibreOffice…',()=>exportDialog('odt')],
    ['Versions du projet…',snapshotsDialog],['Format de page…',pageDialog]
  ]];
  const edit=['Édition',[
    ['Annuler',()=>undo(),'Ctrl+Z'],['Rétablir',()=>undo(true),'Ctrl+Maj+Z'],null,
    ...(draw?[
      ['Couper',()=>copySelection(true),'Ctrl+X'],['Copier',()=>copySelection(),'Ctrl+C'],['Coller',()=>pasteFromMenu(),'Ctrl+V'],
      ['Tout sélectionner',()=>selectAll(),'Ctrl+A'],['Sélection par rectangle',use('box')],['Sélection au lasso',use('lasso')],['Sélection polygonale',use('contour')],
      ['Dupliquer avec décalage',duplicateOffset,'Ctrl+D'],['Supprimer la sélection',removeSelection,'Suppr']
    ]:[
      ['Couper',open('mountCutSelection'),'Ctrl+X'],['Copier',open('mountCopySelection'),'Ctrl+C'],['Coller',open('mountPasteSelection'),'Ctrl+V'],
      ['Dupliquer',open('mountOpticDuplicate'),'Ctrl+D'],['Organiser la sélection…',open('mountArrangeSelection')],
      ['Sélectionner le système relié',open('mountConnected')],['Cadrer la sélection',open('mountFocus'),'F'],null,
      ['Sélectionner un élément',open('mountSelect')],['Tout sélectionner',()=>mountEditor.selectAll(),'Ctrl+A'],
      ['Sélection par rectangle',open('mountRectangleSelect')],['Sélection au lasso',open('mountLassoSelect')],
      ['Tourner l’élément de 30°',open('mountRotate'),'R'],
      ['Rotation par angle…',open('mountAngle')],['Supprimer l’élément sélectionné',open('mountDelete'),'Suppr']
    ])
  ]];
  const pages=['Pages',[
    ['Nouvelle page',()=>appendPage()],['Dupliquer la page',()=>appendPage({...structuredClone(doc),title:(doc.title+' · copie').slice(0,96)},activePage())],
    ['Page précédente',()=>shiftPage(-1)],['Page suivante',()=>shiftPage(1)],['Aller à la page',pageList()],['Disposition, ordre et suppression…',pageDialog]
  ]];
  const options=['Affichage',[
    ['Grille',open('grid')],['Cadrer',open('fit')],...(draw?[['Cadrer la sélection',fitSelection]]:[]),['Zoom avant',open(draw?'plus':'mountPlus')],['Zoom arrière',open(draw?'minus':'mountMinus')],
    ...(draw?[['Inspecteur d’objets',open('panel')],['Accrochage à la grille',pref('snap')],['Guide de mise en page',pref('pageGuide')]]:[]),
    ...(draw?[]:[['Couleurs du schéma',[['En couleurs',()=>mountAppearance('color')],['En noir et blanc',()=>mountAppearance('print')]]]]),
    ['Thème clair / sombre',open('theme')],['Préférences…',settings]
  ]];
  const help=['Aide',[
    ['Outils et raccourcis…',workspaceHelp],['Rechercher une commande…',commandPalette,'Ctrl+K']
  ]];
  if(course) return courseMenus(file,pages,help);
  if(draw) return [file,edit,pages,['Objets',[
    ['Insérer une forme',shapeStyles.map(style=>[shapeNames[style],()=>chooseShape(style)])],
    ['Texte libre',use('text'),'T'],['Pointes de flèche',editPathArrowSelection],...drawObjectCommands(),null,
    ['Convertir en polyligne',()=>linearizeGraphics()],['Relier deux tracés',()=>linearizeGraphics(true)],
    ['Aligner, répartir et ajuster',drawArrangement.map((key,i)=>[arrangeLabels[i],()=>arrangeGraphics(key)])],
    ['Rotation…',rotateSelectionDialog],['Rotation de 30°',transform('rotate')],['Symétrie horizontale',transform('flipX')],['Symétrie verticale',transform('flipY')]
  ]],['Modèles',[
    ['Bibliothèque de dessins',showTemplates],['Plaque de CCM paramétrable…',()=>lanePlateDialog('tlc')],
    ['Gel d’électrophorèse…',()=>lanePlateDialog('gel')],['Mesurer sur une photo de CCM…',()=>photoMigrationDialog(false)],
    ['Mesurer sur une photo de gel…',()=>photoMigrationDialog(true)]
  ]],options,help];
  const montage=['Montage',[
    ['Relier les éléments',open('mountConnect'),'W'],['Légende fléchée',open('mountCallout')],
    ...(chem?[['Détacher la verrerie',open('mountDetach')]]:[]),
    ['Rechercher un symbole',()=>focusMountSearch(true)],['Rechercher un montage',()=>focusMountSearch(false)],
    ['Insérer le modèle sélectionné',open('mountUseTemplate')]
  ]];
  const context=profile?.button==='mountElectrical'?['Électricité',[
    ['Insérer une jonction',open('mountJunction'),'J'],['Numéroter les nœuds',open('mountNumberNodes')],
    ['Afficher les réseaux',open('mountCircuitCheck')],['Calculer U et I…',open('mountSolveCircuit')],['Écrire U et I sur le schéma…',open('mountReadings')],['Modèles idéaux et réels…',open('mountMeasured')],['Théorèmes de circuits…',open('mountTheorems')],['Résolution pédagogique…',open('mountLesson')],['Équations différentielles…',open('mountTransient')],['Puissances et énergie…',open('mountEnergy')],['Simulation temporelle…',open('mountSimulation')],['Oscilloscope virtuel…',open('mountOscilloscope')]
  ]]:profile?.button==='mountOptics'?['Optique',[
    ['Tracer un axe optique',open('mountAxis')],['Tracer un rayon lumineux',open('mountRay')],
    ['Faisceau parallèle',open('mountBeam')],['Diffraction…',open('mountDiffraction')],['Caractéristiques optiques…',open('mountOpticalProperties')],['Symboles classiques ou illustrés',open('mountOpticalDrawing')],['Construire l’image',open('mountOpticConstruction')],
    ['Type de tracé et attaches…',open('mountOpticConnection')],['Grilles et accrochage…',open('mountOpticGrid')],
    ['Paramétrer une étude…',open('opticsStudyAdd')],['Résultats et hypothèses…',open('opticsStudyResult')],['Exporter les données (CSV)',open('opticsStudyCsv')]
  ]]:null;
  const schemasMenu=['Schémas de cours',[
    ['Ouvrir cette discipline',()=>openSchemas(mountEditor.scope())],['Ouvrir le schéma choisi',open('courseOpen')],
    ['Reprendre ce montage',open('courseMount')]
  ]];
  return [file,edit,pages,montage,...(context?[context]:[]),...(chem?[]:[schemasMenu]),options,help];
}
function courseMenus(file,pages,help) {
  const clickOn=id=>()=>$(id).click();
  const run=id=>()=>schemas.command(id),{corrige,alertes,grille}=schemas.state;
  const shown=(on,label)=>(on?'✓ ':'')+label;
  return [file,['Édition',schemas.edition().map(entry=>entry&&[
    entry.nom,()=>{if(entry.possible) entry.faire();else setStatus('Rien à faire : '+entry.nom.toLowerCase());},entry.touche
  ])],pages,['Schéma',[
    ['Mes schémas…',run('miens')],['Nouveau schéma',run('new')],null,
    ['Ouvrir un schéma…',run('open')],['Enregistrer le schéma',run('save')],['Exporter le schéma…',run('exp')],
    ['Placer dans Dessin',()=>placeSchema()],['Partager par un lien…',run('part')],['Intégrer dans une page web…',run('integ')],null,
    ['Mesurer et calculer…',run('outils')],['Écarter les étiquettes',run('ecarte')]
  ]],['Affichage',[
    [shown(grille,'Grille'),clickOn('grid')],[shown(corrige,'Corrigé'),run('sol')],[shown(alertes,'Alertes de physique'),run('ass')],null,
    ['Cadrer',run('ajuste')],['Zoom avant',run('zi')],['Zoom arrière',run('zo')],
    [shown(preferences.symbols,'Objets et modèles'),clickOn('toggleSymbols')],[shown(preferences.models,'Réglages'),clickOn('toggleModels')],
    ['Thème clair / sombre',clickOn('theme')],['Préférences…',settings]
  ]],['Aide',[['Aide des schémas de cours…',run('aid')],...help[1].slice(1)]]];
}

function mountInventory() {
  const d=currentMount()?.mount??blankMount(mountDomain),counts=new Map();
  for(const node of d.nodes) {
    const name=mountSymbols.get(node.key).name;
    counts.set(name,(counts.get(name)??0)+1);
  }
  modal('Inventaire du montage','<p>'+d.nodes.length+' objets · '+d.links.length+' liaisons</p>',null);
  for(const [name,count] of counts) $('dialogBody').append(metric(name,count));
}
function toggleMenus() {
  preferences.simpleMenus=!preferences.simpleMenus;
  applyPreferences();refreshStudioMenus();
  setStatus(preferences.simpleMenus?'Menus courts. Ctrl+K donne accès à toutes les commandes.':'Menus complets. Toutes les commandes sont visibles.');
}
function navigation(groups,mode,subject,course,simple) {
  const extra=[],add=(menu,name,action,group)=>extra.push([menu,group,[name,action]]);
  const click=id=>()=>$(id).click();
  if(course) add('Édition','Rechercher une commande…',commandPalette);
  if(mode!=='structure') add('Fichier','Imprimer le projet…',()=>printPages(project.pages));
  add('Aide','Crédits et licences…',()=>modal('Crédits et licences',creditsHtml,null));
  add('Pages','Renommer la page',()=>{$('title').focus();$('title').select();});
  add('Pages','Corbeille…',()=>{pageDialog();$('dialogBody').querySelector('.page-trash')?.scrollIntoView?.({block:'start'});});
  if(!course&&['mounts','chemistryMounts'].includes(mode)) {
    add('Calculer','Inventaire du montage',mountInventory);
    add('Modifier','Calques…',click('mountLayers'));
    add('Affichage','Panneau des symboles',click('toggleSymbols'));
    add('Affichage','Panneau des modèles et propriétés',click('toggleModels'));
    if(mountMode&&!schemas?.active&&subject===mountEditor?.scope()) for(const id of ['Annotations','Sense','Contents','ComponentSheet','PendulumAngle','ScientificStyle','ElectricStyle','Wiring','Hose','MechanicalConnection','Detach','Groups','Snap','MechanicalGrid','Spice']) {
      const button=$('mount'+id);
      if(button.hidden||id==='Detach'&&mode==='chemistryMounts') continue;
      extra.push(['Modifier',null,[button.textContent.trim(),click('mount'+id),'',button.disabled?'Choisis d’abord un objet qui a cette option.':'']]);
    }
    if(subject==='mechanics') {
      add('Fichier','Exporter en TikZ',click('mountTikz'));
      add('Insérer','Construction mécanique…',click('mountMechanicalGuide'));
      add('Calculer','Bilan des forces…',click('mountForceBalance'));
    }
    if(subject==='electric') {
      for(const [name,id] of [['Bode et échelon…','Bode'],['Stabilité…','Stability'],['Fourier et échantillonnage…','Fourier'],['Générateur…','Generator']])
        add('Calculer',name,click('mount'+id),'Fréquence et signaux');
      for(const [name,id] of [['Étudier un ALI…','Amp'],['ALI du schéma…','AmpNetwork'],['Électronique non linéaire…','Nonlinear'],['Électronique numérique…','Digital']])
        add('Calculer',name,click('mount'+id),'Électronique');
    }
  }
  if(mode==='draw') add('Calculer','Mesure dans le plan',()=>setTool('measure'));
  if(screen?.ready) {
    const scope=mode==='structure'&&!course?'Écran de Structure uniquement':'Écran des autres ateliers';
    for(const [name,on] of [['Écran complet',false],['Écran simplifié',true]])
      add('Affichage',(screen.active===on?'✓ ':'')+name,()=>{screen.set(on);refreshStudioMenus();setStatus(name+(mode==='structure'&&!course?' pour Structure uniquement.':' pour les ateliers autres que Structure.'));},scope);
  }
  return organizeMenus(groups,simple,toggleMenus,extra);
}
function visibleMenus() {
  const menus=navigation(studioMenuGroups(),workspaceMode(),mountEditor?.scope(),Boolean(schemas?.active),preferences.simpleMenus);
  if(!mountMode||schemas?.active||mountEditor.scope()!=='electric') return menus;
  const reasons=new Map(sortStudies(menus.find(([name])=>name==='Calculer')[1],mountEditor.drawing()).flatMap(g=>g.list.map(s=>[s.action,s.why])));
  const explain=list=>list.map(entry=>!entry||Array.isArray(entry[1])?entry&&[entry[0],explain(entry[1])]:reasons.get(entry[1])?[entry[0],entry[1],entry[2],reasons.get(entry[1]),false]:entry);
  const texts=[...reasons.values()].filter(Boolean),common=texts.find(text=>texts.filter(t=>t===text).length>3);
  for(const [action,text] of reasons) if(text===common) reasons.delete(action);
  return menus.map(([name,list])=>[name,!['Calculer','Insérer'].includes(name)?list:[...(common&&name==='Calculer'?[[common,null]]:[]),...explain(list)]]);
}
function studioMenuGroups() {
  return menusFor(workspaceMode(),mountEditor?.scope(),Boolean(schemas?.active));
}
function menusFor(mode,subject,course=false) {
  const open=id=>()=>$(id).click();
  const use=id=>()=>setTool(id);
  const transform=id=>()=>applyStructureCommand(id,selection.size>0);
  const pref=id=>()=>{preferences[id]=!preferences[id];applyPreferences();};
  const pageList=()=>project.pages.map((page,index)=>[
    `${index+1}. ${page.document.title}`,()=>changePage(page.id)
  ]);
  if(mode!=='structure') return localWorkspaceMenus(mode,open,use,transform,pref,pageList,subject,course);
  return [
    ['Fichier',[
      ['Nouveau…',newDialog],['Ouvrir / Importer…',openDialog,'Ctrl+O'],
      ['Enregistrer',saveFile,'Ctrl+S'],['Exporter…',()=>exportDialog()],['Exporter vers LibreOffice…',()=>exportDialog('odt')],['Équation pour Math / LaTeX…',equationExportDialog],['Exporter une fiche d’analyse HTML',reportExport],null,
      ['Versions du projet…',snapshotsDialog],['Format de page…',pageDialog],['Imprimer le projet…',()=>printPages(project.pages)]
    ]],
    ['Édition',[
      ['Annuler',()=>undo(),'Ctrl+Z'],['Rétablir',()=>undo(true),'Ctrl+Maj+Z'],null,
      ['Couper',()=>copySelection(true),'Ctrl+X'],['Copier',()=>copySelection(),'Ctrl+C'],
      ['Coller',()=>pasteFromMenu(),'Ctrl+V'],['Copier dans un format chimique…',copyAsDialog],null,
      ['Tout sélectionner',()=>selectAll(),'Ctrl+A'],['Inverser la sélection',()=>selectAll(true)],
      ['Sélection par rectangle',use('box')],['Sélection au lasso',use('lasso')],['Sélection polygonale',use('contour')],['Sélection par sous-structure…',selectSubstructureDialog],
      ['Sélectionner les objets similaires',pickSimilar],['Sélection chimique…',chemicalSelectionDialog],['Dupliquer avec décalage',duplicateOffset],
      ['Désélectionner',()=>select(new Set())],['Supprimer la sélection',removeSelection,'Suppr']
    ]],
    ['Pages',[
      ['Nouvelle page',()=>appendPage()],['Dupliquer la page',()=>appendPage({...structuredClone(doc),title:(doc.title+' · copie').slice(0,96)},activePage())],
      ['Page précédente',()=>shiftPage(-1)],['Page suivante',()=>shiftPage(1)],
      ['Aller à la page',pageList()],['Disposition, ordre et suppression…',pageDialog]
    ]],
    ['Outils',[
      ['Atelier…',atelierDialog],
      ['Modes de tracé',[
        ['Dessin normal',use('atom'),'A'],['Dessin continu',use('continuous')],['Chaîne carbonée',use('chain'),'G'],
        ['Sélection / déplacement',use('select'),'V'],['Déplacement du plan',use('pan'),'H'],['Gomme',use('erase'),'E']
      ]],
      ['Structures',[
        ['Fusionner deux atomes',()=>fusionCommand('atoms')],['Fusionner deux liaisons…',()=>fusionCommand('bonds')],
        ['Fusion par superposition…',()=>fusionCommand('overlap')],['Réfléchir autour de l’axe sélectionné',reflectThroughSelection],
        ['Transformation numérique…',numericTransformDialog],['Rotation…',rotateSelectionDialog],['Orienter une liaison à l’horizontale',()=>alignSelectedBond(false)],
        ['Orienter une liaison à la verticale',()=>alignSelectedBond(true)],['Interaction entre deux atomes…',contactDialog],
        ['Harmoniser les longueurs',transform('clean')],['Nettoyage 2D avec contrôle stéréo',cleanDrawingAction],['Vérifier le dessin…',checkDrawingDialog],['Tourner de 30°',transform('rotate')],
        ['Retournement horizontal',transform('flipX')],['Retournement vertical',transform('flipY')],
        ['Afficher les hydrogènes explicites',transform('addH')],['Replier les hydrogènes',transform('hideH')],
        ['Numéroter les atomes',transform('number')],['Effacer la numérotation',transform('clearMap')],
        ['Doublets',use('pairs')],['Charges formelles',use('charge')],
        ['Replier en abréviation…',foldSelectionDialog],['Déplier les abréviations',unfoldSelection],['Formes mésomères…',()=>resonanceDialog()],['Mésomérie simplifiée…',()=>allResonanceDialog(true)],['Tautomères carbonyle / énol…',()=>resonanceDialog(true)]
      ]],
      ['Réactions',[
        ['Aligner les étapes sur les flèches',()=>replace(alignReaction(doc))],
        ['Rôle de la sélection…',()=>{
          const part=activeMolecule();
          if(part===doc) throw Error('Sélectionne un atome ou une liaison du composé.');
          modal('Rôle du composé','<label>Rôle<select name="role"><option value="">Automatique</option><option value="reactant">Réactif</option><option value="product">Produit</option><option value="catalyst">Catalyseur</option><option value="solvent">Solvant</option></select></label>',data=>commit(()=>{
            for(const a of part.atoms) if(data.get('role')) a.role=data.get('role');else delete a.role;
          }));
          $('dialogForm').elements.role.value=part.atoms[0].role??'';
        }],
        ['Associer des coordonnées XYZ…',()=>modal('Coordonnées XYZ','<label>Bloc XYZ de la page entière<textarea name="xyz" required rows="8"></textarea></label><p>Respecte l’ordre des atomes. Une permutation de deux éléments identiques est indétectable. L’annulation restaure les coordonnées antérieures.</p>',data=>replace(attachXyz(doc,data.get('xyz'))))],
        ['Sélectionner l’étape',()=>selectReactionSide(null)],['Sélectionner les réactifs',()=>selectReactionSide(0)],
        ['Sélectionner les produits',()=>selectReactionSide(1)],
        ['Flèche de réaction ou de mécanisme',use('arrow')],['Séparateur +',use('plus')],
        ['Correspondance atomique',use('map')],['Comparer réactifs et produits…',reactionChangesDialog],['Bilan et réactif limitant…',reactionDialog],['Équilibrage rédox justifié…',redoxDialog],['Rendement cumulé…',yieldDialog],
        ['Transformer une molécule…',()=>transformDialog()],['Cartes de révision…',revisionDialog],['Exercice de nombres d’oxydation…',oxidationPractice],['Prédire une réaction et son mécanisme…',predictionDialog],['Banque de réactions…',organicDialog],['Bibliothèque de réactions organiques…',legacyOrganicDialog],['Mécanisme par étapes…',sequenceDialog],['Calculer une étape de mécanisme…',mechanismDialog]
      ]],
      ['Conformations',[
        ['Projection de Newman…',workbench.newman],['Conformères par rotation 3D…',workbench.conformers],['Chaises du cyclohexane…',workbench.chair],['Fischer et Haworth…',workbench.sugars],
        ['Distance, angle et dièdre 3D…',workbench.measure3d],['Comparer deux structures…',compareDialog],
        ['Orbitales frontières de Diels–Alder…',workbench.frontierOrbitals],['Orbitales atomiques et moléculaires…',()=>exploreOrbitals()],['Orbitales π · Hückel…',huckelDialog]
      ]],
      ['Analyses expérimentales',[
        ['Importer un spectre CSV ou JCAMP-DX…',workbench.spectrum],['Enveloppe isotopique…',workbench.isotopes],['RMN ¹³C et DEPT…',workbench.dept],['Cartes RMN 2D…',workbench.nmr2d],
        ['Analyses instrumentales…',workbench.instruments],['Analyser un chromatogramme CSV…',workbench.chromatography],['Ajustement cinétique…',workbench.kinetics],['Isothermes du gaz parfait…',workbench.isotherms],['Ajustement d’Arrhenius…',()=>experimentalFitDialog('arrhenius')],['Ajustement de Van ’t Hoff…',()=>experimentalFitDialog('vanthoff')],['Droite d’étalonnage…',()=>experimentalFitDialog()],['Distribution acide–base…',workbench.distribution],
        ['Courbe de titrage…',workbench.titration],['Potentiel de Nernst…',workbench.nernst]
      ]],
      ['Calculer',[
        ['Propriétés et RMN',showAnalysis],['Descripteurs topologiques…',topologicalDialog],['Nomenclature assistée…',workbench.names],['Charges partielles et polarité…',polarityDialog],['Nombres d’oxydation…',oxidationDialog],['Spectre IR…',infraredDialog],['Mesure dans le plan',use('measure')],
        ['Masses après coupure…',fragmentSpectrum],['Calculs de laboratoire…',labDialog],['Force ionique…',ionicStrengthDialog],['Incertitudes de mesure…',uncertaintyDialog],['Aperçu spatial et VSEPR…',spatialDialog]
      ]],
      ['Générer',[
        ['Notation SMILES…',()=>copyAsDialog('smi')],['Structure depuis un SMILES…',openDialog],
        ['Descripteurs R/S et E/Z',pref('stereoLabels')],['Stéréodescripteurs justifiés…',stereoReportDialog],['Générer les stéréoisomères…',stereoVariantsDialog]
      ]]
    ]],
    ['Modèles',[
      ['Recherche structurale du catalogue…',structureSearchDialog],['Importer une collection SDF…',importSdfCatalog],
      ['Éditeur de peptide…',workbench.peptide],['Motif polymère…',workbench.polymer],
      ['Catalogue de molécules…',referenceDialog],['Abréviations de groupes…',()=>referenceDialog('groups')],
      ['Bibliothèque de modèles',showTemplates],['Rechercher / gérer…',catalogDialog],['Enregistrer la sélection…',saveCatalogDialog],
      ['Cycles',[...templates.slice(0,4),...templates.filter(([n])=>['Naphtalène','Décaline','Spiro[4.5]décane','Norbornane'].includes(n))].map(([name])=>[name,()=>insertNamedTemplate(name)])],
      ['Groupements',Object.entries(quickFragments).map(([key,name])=>[name,()=>pickFragment(key)])],
      ['Stéréochimie',templates.filter(([name])=>name.startsWith('(')).map(([name])=>[name,()=>insertNamedTemplate(name)])],
      ['Réactions et voies biologiques',templates.slice(-2).map(([name])=>[name,()=>insertNamedTemplate(name)])]
    ]],
    ['Options',[
      ['Préférences…',settings],['Grille',open('grid')],['Accrochage à la grille',pref('snap')],
      ['Guide de mise en page',pref('pageGuide')],['Inspecteur',open('panel')],
      ['Représentation',[
        ['Topologique',()=>representation('topological')],['Lewis',()=>representation('lewis')],
        ['Développée',()=>representation('developed')],['Semi-développée',()=>representation('semi')],['Doublets automatiques',pref('autoPairs')]
      ]],
      ['Zoom',[
        ['Avant',open('plus')],['Arrière',open('minus')],['100 %',()=>zoom(1/view.k)],
        ['Cadrer le dessin',()=>fit()],['Cadrer la sélection',fitSelection],['Largeur de page',()=>fitPageWidth()]
      ]],
      ['Thème clair / sombre',open('theme')],['Tableau périodique…',open('periodicButton')]
    ]],
    ['Documents',pageList()],
    ['Extensions',[
      ['Calculateur de réaction…',reactionDialog],['Calculs de laboratoire…',labDialog],
      ['Banque de réactions…',organicDialog],['Bibliothèque de réactions organiques…',legacyOrganicDialog],['Mécanisme par étapes…',sequenceDialog],['Mécanisme local…',mechanismDialog],['Modèles VSEPR…',spatialDialog]
    ]],
    ['Aide',[
      ['Outils et raccourcis…',open('help')],['Rechercher une commande…',commandPalette,'Ctrl+K'],
      ['Références et compatibilité…',()=>modal('Références et compatibilité',
        '<p>La documentation décrit les gestes de dessin, les menus et le tableau périodique qui ont servi de référence à ce projet.</p><p><a href="https://www.acdlabs.com/wp-content/uploads/download/quickstart/draw/qsg_chemsketch_trial.pdf" target="_blank" rel="noopener noreferrer">Guide de démarrage ACD/Labs</a></p><p><a href="https://studylib.net/doc/18912348/acd-chemsketch-reference-manual--ver-12.0-" target="_blank" rel="noopener noreferrer">Manuel de référence ACD/ChemSketch 12.0</a></p><p>Formats locaux disponibles dans Fichier → Importer et Exporter. La nomenclature générale, InChI, SK2 et les modules tiers demandent un moteur ou un service dédié.</p>',null)]
    ]]
  ];
}
let menusInstalled=false;
function expandedMenu(root) {
  return Array.from(root.children).map(frame=>frame.firstElementChild)
    .find(button=>button?.getAttribute('aria-expanded')==='true');
}
function refreshStudioMenus() {
  if(!menusInstalled) return;
  const root=$('menus');
  renderMenus(root,expandedMenu,visibleMenus,showError);
}
function installStudioMenus() {
  const root=$('menus');
  if(phoneWidth) {
    new MutationObserver(()=>{if(phoneWidth.matches&&drawer) syncPanels();}).observe($('mountInspectTab'),{attributes:true,attributeFilter:['aria-pressed']});
  }
  const phone=$('phoneMenu');
  function closePhoneMenu() {
    expandedMenu(root)?.click();
    phone.setAttribute('aria-expanded','false');
  }
  phone.onclick=()=>{
    if(phone.getAttribute('aria-expanded')==='true') {closePhoneMenu();return;}
    phone.setAttribute('aria-expanded','true');
    root.scrollTop=0;
    root.querySelector('button')?.focus();
  };
  function outside(e) {
    if(!e.target.closest?.('#menus,#phoneMenu')) closePhoneMenu();
  }
  document.addEventListener('pointerdown',outside);
  document.addEventListener('focusin',outside);
  if(phoneWidth) keyboard.window({project:true,open:()=>phone.getAttribute('aria-expanded')==='true',close() {closePhoneMenu();phone.focus();}});
  keyboard.window({project:true,open:()=>expandedMenu(root),close() {const trigger=expandedMenu(root);trigger.click();trigger.focus();}});
  root.addEventListener('click',e=>{
    const button=e.target.closest?.('button');
    if(button&&!button.hasAttribute('aria-expanded')) closePhoneMenu();
  });
  root.addEventListener('focusout',e=>{
    if(e.relatedTarget&&!root.contains(e.relatedTarget)) expandedMenu(root)?.click();
  });
  root.addEventListener('keydown',e=>{
    if(['ArrowDown','ArrowUp'].includes(e.key)) {
      const row=e.target.parentElement,panel=row?.parentElement;
      if(!panel?.classList.contains('menu-panel')) return;
      const buttons=Array.from(panel.children).map(child=>child.firstElementChild).filter(Boolean);
      const index=buttons.indexOf(e.target),delta=e.key==='ArrowDown'?1:-1;
      e.preventDefault();buttons[(index+delta+buttons.length)%buttons.length]?.focus();
    }
  });
  window.addEventListener('resize',closePhoneMenu);
  menusInstalled=true;refreshStudioMenus();
}

$('addPage').onclick=()=>appendPage();
$('pageSettings').onclick=pageDialog;
$('palette').onclick=commandPalette;
$('reaction').onclick=reactionDialog;
$('workbench').onclick=atelierDialog;
$('predict').onclick=predictionDialog;
$('infrared').onclick=infraredDialog;
$('moleculeCatalog').onclick=()=>referenceDialog();
$('groupCatalog').onclick=()=>referenceDialog('groups');
$('moleculeCatalog').textContent=`Molécules (${referenceCount.toLocaleString('fr-FR')})`;
$('groupCatalog').textContent=`Abréviations (${allAbbreviations().length})`;
$('oxidation').onclick=oxidationDialog;
$('polarity').onclick=polarityDialog;
$('stereoVariants').onclick=stereoVariantsDialog;
$('allResonance').onclick=()=>allResonanceDialog();
$('simpleResonance').onclick=()=>allResonanceDialog(true);
$('stereoReport').onclick=stereoReportDialog;
$('stereoOverlay').onclick=()=>{preferences.stereoLabels=!preferences.stereoLabels;applyPreferences();};
$('spatial').onclick=spatialDialog;
$('calculators').onclick=labDialog;
$('catalogSave').onclick=saveCatalogDialog;
$('catalogMore').onclick=catalogDialog;
$('title').value=doc.title;
$('structureMode').onclick=()=>setWorkMode('structure');
$('drawMode').onclick=()=>setWorkMode('draw');
for(const button of $('bondOrders').querySelectorAll('button')) {
  button.onclick=()=>chooseBondOrder(Number(button.getAttribute('data-bond-order')));
}
$('structureText').onclick=()=>setTool('text');
$('structureAtomLabel').onclick=()=>setTool('atomLabel');
installDrawMode();applyPreferences();setTool('atom');switchTab('analysis');renderCards();renderPageTabs();installStudioMenus();renderReferences();renderColorPalette();
let oldBounds={w:stage.clientWidth,h:stage.clientHeight};
fit(1.08);
let pendingFit=false;
function resizeDrawing() {
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h) return;
  if(pendingFit) {
    pendingFit=false;oldBounds={w,h};fit(1.1);return;
  }
  view.x+=(w-oldBounds.w)/2;view.y+=(h-oldBounds.h)/2;
  oldBounds={w,h};schedule();
}
new ResizeObserver(resizeDrawing).observe(stage);

mountEditor=initMountEditor({searchAll:query=>{if(!screen?.openLibrary({type:'Tout',subject:'',query})) commandPalette();},letter:key=>shortcuts.canonical('mount',key),keyLabel:key=>shortcuts.label('mount',key),documentContext,views:()=>mountViews,byId:$,svg,read:()=>currentMount()?.mount??blankMount(mountDomain),write:writeMount,
  drawings:()=>mountDrawings().map((item,index)=>({
    id:item.id,label:(item.mount.subject==='general'?'Montage mixte importé':'Montage')+' '+(index+1)
  })),activeDrawing:()=>currentMount()?.id,
  chooseDrawing:id=>{const selected=mountDrawings().find(item=>item.id===id);if(selected) activateMount(selected);},
  status:setStatus,modal,cleanView:()=>cleanView,fail:showError,copied:(data,scope)=>shareCopy({kind:'mount',scope,data,from:scope==='chemistry'?'Montages de chimie':physicsSections[scope].name}),foreignCopy:()=>foreignCopy(mountHere()),pasteForeign:()=>pasteForeign(mountHere()),refreshed:()=>{screen?.update();objectBar.update();},onScopeChange:()=>{schemas?.hide();refreshWorkspace();},saveCsv:text=>download(text,'csv','text/csv;charset=utf-8'),saveSvg:text=>download(text,'svg','image/svg+xml;charset=utf-8'),saveTikz:text=>download(text,'tex','application/x-tex;charset=utf-8'),newId:uid});
bindCanvasMenus([[stage,drawingContext],[$('mountStage'),mountEditor.mountContext]],showError);
$('chemistryMode').onclick=()=>{if(workspaceMode()==='mounts') setWorkMode(chemistryModule);};
$('mountMode').onclick=()=>openMountMode('physics');
schemas=initSchemas({
  byId:$,status:setStatus,page:activePage,subject:()=>mountEditor.scope(),place:placeSchema,save:saveFile,open:openDialog,palette:commandPalette,
  change(edited=true) {
    if(edited) {clearTimeout(saveTimer);saveTimer=setTimeout(autosave,260);}
    else refreshWorkspace();
    schedule(false,true);
  },
  ready:()=>{if(schemasReady!==schemas.catalogue) {schemasReady=schemas.catalogue;screen?.library?.changed();}screen?.update();},
  models() {
    if(!screen?.active) return false;
    screen.openLibrary({type:'Modèles',subject:'course'});return true;
  },
  copied:()=>shareCopy({kind:'course',from:'Schémas de cours'}),pasteForeign:()=>pasteForeign({kind:'course'}),foreignCopy:()=>foreignCopy({kind:'course'}),
  action(page,label) {
    if(!page) return;
    answerAsk();journal.add({page:page.id,kind:'schema',label});dropFuture();
  },
  forget:page=>{if(page) journal.forget(page.id,'schema');},undo:redo=>undo(redo),can:redo=>journal.next(redo),
  zone:changeZone,selectionRule:()=>$('selectionRule').value,
  appearance() {
    const style=getComputedStyle(document.documentElement);
    return {dark:preferences.theme==='dark',symbols:preferences.symbols,models:screen?.active?screen.right:preferences.models,clean:cleanView,simple:Boolean(screen?.active),
      colors:Object.fromEntries(['bg','panel','raised','edge','text','muted','accent','active'].map(name=>[name,style.getPropertyValue('--'+name)]))};
  }
});
$('mountSchemas').onclick=()=>openSchemas();
$('courseOpen').onclick=()=>{const name=$('courseModel').value;if(!name) return;openSchemas(mountEditor.scope());schemas.model(name);setStatus('Schéma ouvert · '+name);};
$('courseMount').onclick=()=>{
  const mount=currentMount()?.mount;
  if(!mount?.nodes.length) {setStatus('Ce montage est vide.');return;}
  const copy=structuredClone(mount);openSchemas(mountEditor.scope());schemas.mount(copy);
  setStatus('Montage copié dans les schémas de cours. L’original est inchangé.');
};
function openSharedSchema() {
  const code=/^#s=([\w-]+)$/.exec(globalThis.location?.hash??'')?.[1];
  if(!code) return;
  globalThis.history?.replaceState(null,'',location.href.split('#')[0]);
  openSchemas();schemas.link(code);
}
readSessions();
if(pageSessions.has(project.active)) changePage(project.active,true);
window.addEventListener('hashchange',openSharedSchema);
openSharedSchema();
refreshWorkspace();
$('chemMountMode').onclick=()=>openMountMode('chemistry');

const librarySubjects={chemistry:'Chimie',...Object.fromEntries(Object.entries(physicsSections).map(([id,p])=>[id,p.name])),
  quantum:'Physique quantique',draw:'Dessin',course:'Schémas de cours'};
const courseDomains={'Optique':'optics','Électricité et électronique':'electric','Mécanique':'mechanics','Thermodynamique':'thermal','Fluides':'fluids',
  'Électromagnétisme':'magnetism','Ondes':'waves','Physique quantique':'quantum','Mesures et capteurs':'measurements','Courbes, dessin et texte':'draw'};
function drawingThumb(sample) {
  const b=getBounds(sample,7),image=svg('svg',{viewBox:`${b.x} ${b.y} ${b.w} ${b.h}`});
  paint(image,sample,{ink:'#1c302a',paper:'transparent',dark:false});
  return image;
}
function moleculeThumb(sample) {
  const image=moleculePreview(sample);
  image.removeAttribute('height');return image;
}
function openPhysics(id) {
  if(schemas.active||!mountMode||mountDomain!=='physics'||mountEditor.scope()!==id) {
    screen.hold=true;schemas.hide();openMountMode('physics',id);refreshWorkspace();
  }
}
const toolWords={
  'Projection de Newman':'conformation décalée éclipsée anti gauche','Conformères par rotation 3D':'dièdre éclipsée décalée énergie','Chaises du cyclohexane':'chaise axial équatorial conformation',
  'Orbitales frontières de Diels–Alder':'HO BV HOMO LUMO','Orbitales atomiques et moléculaires':'OM diagramme liante antiliante','Orbitales π · Hückel':'OM énergie benzène butadiène',
  'Potentiel de Nernst':'électrochimie pile électrode rédox','Courbe de titrage':'dosage pH-métrie conductimétrie équivalence','Isothermes du gaz parfait':'thermodynamique pression volume Clapeyron',
  'Mécanisme par étapes':'flèches courbes','Prédire une réaction et son mécanisme':'SN1 SN2 E1 E2 flèches courbes produit'
};
function moleculeToTransform() {
  if(selection.size) {
    const part=activeMolecule();
    if(part!==doc&&part.atoms.length) return {...part,items:[]};
  }
  const organic=components(doc).filter(p=>p.atoms.some(a=>a.el==='C')).map(p=>({p,b:getBounds(p,0)}));
  if(!organic.length) return null;
  const low=Math.max(...organic.map(({b})=>b.y+b.h/2));
  return {...organic.filter(({b})=>low-b.y-b.h/2<90).sort((x,y)=>y.b.x+y.b.w-x.b.x-x.b.w)[0].p,items:[]};
}
function transformDialog(start='') {
  if(schemas.active||mountMode||workMode!=='structure') {screen.hold=true;setWorkMode('structure');}
  let molecule=moleculeToTransform(),count=0;
  modal('Transformer une molécule',`<p class="muted">Choisis une réaction : la flèche et le produit se posent à droite. Le produit devient aussitôt le réactif de l’étape suivante.</p>
    <div class="transform-now"><div id="transformMolecule"></div><div><p id="transformStatus" role="status"></p>
    <label>Partir d’une autre molécule (nom ou SMILES)<input id="transformText" maxlength="300" placeholder="Ex. butan-2-ol ou CCC(C)O"></label><button type="button" id="transformUse">Poser et utiliser cette molécule</button></div></div>
    <div class="transform-filters"><input id="transformSearch" type="search" placeholder="Filtrer : alcool, Grignard, NaBH₄…" aria-label="Filtrer les réactions"></div>
    <div id="transformList" class="transform-list"></div>`,null);
  $('dialog').classList.add('chemistry-dialog');
  const list=$('transformList'),status=$('transformStatus'),search=$('transformSearch');search.value=start;
  function render() {
    $('transformMolecule').replaceChildren(...(molecule?[moleculeThumb(molecule)]:[]));list.replaceChildren();
    if(!molecule) {status.textContent='La feuille est vide : écris une molécule ci-dessous.';return;}
    let found=[];
    try {found=transform(molecule,{query:search.value});} catch(error) {status.textContent=error.message;return;}
    status.textContent=(count?'Étape '+count+' posée. ':'')+(found.length?found.length+(found.length>1?' réactions possibles':' réaction possible')+' pour cette molécule.':search.value?'Aucune réaction avec ce mot.':'Aucune réaction de la banque ne s’applique à cette molécule.');
    let title='';
    for(const result of found) {
      if(result.rule.family!==title) {title=result.rule.family;const h=document.createElement('h3');h.textContent=title;list.append(h);}
      const card=document.createElement('button'),name=document.createElement('b'),note=document.createElement('small');card.type='button';
      name.textContent=result.rule.name;note.textContent=[result.rule.above,result.rule.below].filter(Boolean).join(' · ')+(result.minor?' · produit minoritaire':'');
      card.append(moleculeThumb(result.product),name,note);
      card.onclick=()=>{
        try {molecule=placeStep(molecule,result);count++;search.value='';render();list.scrollTop=0;search.focus();} catch(error) {status.textContent=error.message;}
      };
      list.append(card);
    }
  }
  $('transformUse').onclick=()=>{
    const text=$('transformText').value.trim();
    if(!text) return;
    try {
      const known=searchReference(text).find(e=>foldReference(e.name)===foldReference(text))??searchReference(text)[0];
      let smiles=text;
      if(!/^[A-Za-z0-9@+\-[\]()=#/\\.%]+$/.test(text)||known&&foldReference(known.name)===foldReference(text)) {
        if(!known) throw Error('Nom inconnu. Essaie un SMILES, par exemple CCO.');
        smiles=known.smiles;
      }
      const part=speciesDrawing(smiles);
      if(!part.atoms.some(a=>a.el==='C')) throw Error('Écris une molécule contenant du carbone.');
      insertDiagram(part);molecule=moleculeToTransform();count=0;render();
    } catch(error) {status.textContent=error.message;}
  };
  search.oninput=render;render();
}
function placeStep(molecule,result) {
  const box=getBounds(molecule,0);let step=nextStep(result,box);
  const own=new Set(molecule.atoms.map(a=>a.id)),room=getBounds(step,0);
  const rest={...doc,atoms:doc.atoms.filter(a=>!own.has(a.id)),bonds:doc.bonds.filter(b=>!own.has(b.a))};
  const busy=[...components({...rest,items:[]}).map(p=>getBounds(p,0)),...rest.items.map(i=>getBounds({...blank(),items:[i]},0))]
    .some(b=>b.x<room.x+room.w&&b.x+b.w>room.x&&b.y<room.y+room.h&&b.y+b.h>room.y);
  if(busy) {
    const all=getBounds(doc,0),left=blank();merge(left,molecule,all.x+box.w/2,all.y+all.h+50+box.h/2);
    step=nextStep(result,getBounds(left,0));step.atoms.push(...left.atoms);step.bonds.push(...left.bonds);
  }
  const b=getBounds(step,0),made=components({...step,items:[]}).sort((p,q)=>getBounds(q,0).x-getBounds(p,0).x).filter(p=>p.atoms.some(a=>a.el==='C'))[0],index=step.atoms.indexOf(made.atoms[0]);
  let product;
  commit(()=>{
    const before=doc.atoms.length;
    merge(doc,step,b.x+b.w/2,b.y+b.h/2);
    const seed=doc.atoms[before+index];
    product=components(doc).find(p=>p.atoms.some(a=>a.id===seed.id));
    selection.clear();
  });
  setTool('select');fit();
  return {...product,items:[]};
}
function revisionDialog() {
  const store='mimosa-revision';let known={};
  try {known=JSON.parse(localStorage.getItem(store))??{};} catch {}
  const chapters=[...new Set(reactionTypes.map(e=>e.chapter))];
  modal('Cartes de révision',`<div class="revision-filters">
    <label>Je cherche<select id="revisionKind"><option value="product">le produit</option><option value="reagent">le réactif</option><option value="name">la réaction de ce réactif</option></select></label>
    <label>Chapitre<select id="revisionChapter"><option value="">Tous les chapitres</option>${chapters.map(c=>`<option>${c}</option>`).join('')}</select></label>
    <label>Niveau<select id="revisionLevel"><option value="">Tous niveaux</option>${reactionLevels.map(c=>`<option>${c}</option>`).join('')}</select></label></div>
    <p id="revisionCount" role="status"></p><div id="revisionCard" class="revision-card"></div>
    <div class="revision-actions"><button type="button" class="primary" id="revisionTurn">Retourner la carte</button><button type="button" id="revisionYes">Je savais</button><button type="button" id="revisionNo">À revoir</button><button type="button" id="revisionReset">Tout recommencer</button></div>`,null);
  $('dialog').classList.add('chemistry-dialog');
  let queue=[],card=null,turned=false;
  const kind=()=>$('revisionKind').value,id=entry=>kind()+'|'+entry.name;
  const pool=()=>reactionTypes.filter(e=>(!$('revisionChapter').value||e.chapter===$('revisionChapter').value)&&(!$('revisionLevel').value||e.level===$('revisionLevel').value)&&(kind()==='product'||e.above));
  function start() {
    queue=pool().filter(e=>known[id(e)]!==1).map(e=>[Math.random(),e]).sort((a,b)=>a[0]-b[0]).map(r=>r[1]);next();
  }
  function next() {card=queue.shift()??null;turned=false;show();}
  function show() {
    const all=pool(),box=$('revisionCard');
    $('revisionCount').textContent=all.filter(e=>known[id(e)]===1).length+' sue(s) sur '+all.length+' · '+(queue.length+(card?1:0))+' à voir';
    $('revisionTurn').hidden=!card||turned;$('revisionYes').hidden=$('revisionNo').hidden=!card||!turned;
    box.replaceChildren();
    if(!card) {const done=document.createElement('p');done.textContent=all.length?'Toutes les cartes de ce choix sont sues.':'Aucune carte pour ce choix.';box.append(done);return;}
    const title=document.createElement('h3'),text=document.createElement('p');
    if(turned) {
      title.textContent=card.name;text.textContent=[card.chapter,card.level,card.note].filter(Boolean).join(' · ');box.append(title,moleculeThumb(typeDrawing(card)),text);
    } else {
      title.textContent=kind()==='product'?'Que donne cette réaction ?':kind()==='reagent'?'Quel réactif au-dessus de la flèche ?':'À quoi sert ce réactif ?';
      if(kind()==='name') {text.className='revision-reagent';text.textContent=[card.above,card.below].filter(Boolean).join(' · ');box.append(title,text);}
      else box.append(title,moleculeThumb(typeDrawing(card,kind()==='product'?{product:false}:{reagent:false})));
    }
  }
  function answer(ok) {
    known[id(card)]=ok?1:0;
    try {localStorage.setItem(store,JSON.stringify(known));} catch {}
    if(!ok) queue.splice(Math.min(queue.length,4),0,card);
    next();$('revisionTurn').focus();
  }
  $('revisionTurn').onclick=()=>{turned=true;show();$('revisionYes').focus();};
  $('revisionYes').onclick=()=>answer(true);$('revisionNo').onclick=()=>answer(false);
  $('revisionReset').onclick=()=>{for(const e of pool()) delete known[id(e)];try {localStorage.setItem(store,JSON.stringify(known));} catch {}start();};
  for(const key of ['revisionKind','revisionChapter','revisionLevel']) $(key).onchange=start;
  start();
}
function libraryTools() {
  const rows=[],seen=new Set();
  const add=(subject,name,path,open)=>{
    const title=name.replace(/…$/,''),same=title.split(' : ')[0].toLowerCase();
    if(seen.has(same)) return;
    seen.add(same);
    rows.push({name:title,words:path+' outil '+(toolWords[title]??''),caption:path,type:'Outils',kind:'Outil',subject,run:open});
  };
  for(const [mode,subject] of [['structure','chemistry'],['draw','draw'],['mounts','electric'],['mounts','optics'],['mounts','mechanics']]) {
    const physics=mode==='mounts',scope=physics?subject:undefined;
    const walk=(list,path)=>{
      for(const entry of list) {
        if(!entry) continue;
        const [name,action]=entry;
        if(Array.isArray(action)) walk(action,[...path,name]);
        else if(name.endsWith('…')&&action!==commandPalette&&/^(Calculer|Insérer)$/.test(path[0])&&path[1]!=='Autres accès'&&!/^(Enregistrer|Rechercher|Atelier)/.test(name)) add(subject,name,path.join(' › '),()=>{
          if(physics) openPhysics(subject);
          else if(mountMode||workMode!==mode) {screen.hold=true;setWorkMode(mode);}
          action();
        });
      }
    };
    walk(navigation(menusFor(mode,scope),mode,scope,false,false),[]);
  }
  for(const [menu,groups] of barGroups) if(menu==='Calculer') for(const [group,ids] of groups) for(const key of ids.split(' ')) {
    const button=$('mount'+key),name=button&&(button.getAttribute('aria-label')||button.title||button.textContent).trim();
    if(name) add('electric',name,'Électricité › '+(group||menu),()=>{openPhysics('electric');button.click();});
  }
  return rows;
}
const sheetPicture=make=>()=>{const box=document.createElement('template');box.innerHTML=make();return box.content.firstElementChild;};
function fitPicture(image) {
  const b=image.getBBox();if(b.width||b.height) image.setAttribute('viewBox',[b.x-4,b.y-4,b.width+8,b.height+8].join(' '));
}
function libraryEntries() {
  const rows=[],drawn=sample=>!sample.atoms.length&&!sample.items.some(i=>i.type==='node');
  const placeTemplate=(name,create,mode)=>()=>{
    if(mountMode||workMode!==mode) {screen.hold=true;setWorkMode(mode);}
    template=create;setTool('template');setStatus(name+' · clique sur la feuille pour poser');
  };
  for(const [name,words,create] of templates) {
    const sample=create(),graphic=drawn(sample);
    rows.push({name,words,type:graphic||sample.items.length?'Modèles':'Molécules',kind:graphic?'Dessin type':'Structure type',subject:graphic?'draw':'chemistry',
      draw:()=>drawingThumb(create()),run:placeTemplate(name,create,graphic?'draw':'structure')});
  }
  for(const entry of catalog) rows.push({name:entry.name,words:entry.tags.join(' '),type:'Mes modèles',kind:'Mon modèle',subject:drawn(entry.document)?'draw':'chemistry',
    draw:()=>drawingThumb(entry.document),run:placeTemplate(entry.name,()=>entry.document,drawn(entry.document)?'draw':'structure'),
    actions:[{name:'Gérer…',run:()=>editCatalogModel(entry)}]});
  for(const {subject,name,text,kind,code,uses,draw,run} of mountEditor.catalogEntries()) {
    const model=kind==='Modèles';
    rows.push({name,words:text,type:kind,kind:!model?'Symbole':code?'Étude et TP':'Montage',uses,subject,draw,run() {
      if(subject==='chemistry') {
        if(schemas.active||!mountMode||mountDomain!=='chemistry') {screen.hold=true;openMountMode('chemistry');}
      } else openPhysics(subject);
      run();
      if(model&&screen.active) screen.library.detail();
    }});
  }
  const course=schemas.catalogue();
  const take=(name,entry)=>()=>{
    if(!schemas.active) {screen.hold=true;openSchemas();}
    if(entry) schemas.take(entry);else schemas.model(name);
    setStatus(name+' · choisi dans Schémas de cours');
  };
  for(const sheet of schemas.sheets()) {
    const here=()=>project.pages.find(page=>page.schema&&(page.schema.id??'')===sheet.id);
    rows.push({name:sheet.name,words:'mes schémas de cours',type:'Mes modèles',kind:'Mon schéma de cours',note:here()?'déjà dans ce projet':'',subject:'course',draw:sheetPicture(()=>schemas.sheetPicture(sheet.id)),
      fit:fitPicture,async run() {
        const known=here();
        if(known) {changePage(known.id);if(!schemas.active) {screen.hold=true;openSchemas();}setStatus(sheet.name+' · déjà dans ce projet');return;}
        const schema=await schemas.sheet(sheet.id);
        if(!schema) {setStatus('Ce schéma n’a pas pu être relu.');return;}
        appendPage(blank(sheet.name),null,schema);
        if(!schemas.active) {screen.hold=true;openSchemas();}
        autosave();screen.library?.changed();setStatus(sheet.name+' · ajouté au projet');
      }});
  }
  if(course) for(const entry of course) rows.push({name:entry.nom,words:entry.mots,type:entry.t?'Symboles':'Modèles',kind:entry.t?'Objet de cours':'Schéma de cours',
    subject:courseDomains[entry.domaine],also:'course',run:take(entry.nom,entry),draw:sheetPicture(()=>schemas.thumbnail(entry)),fit:fitPicture});
  else {
    for(const subject of Object.keys(physicsSections)) for(const [name,category] of modelsFor(subject))
      rows.push({name,words:category,type:'Modèles',kind:'Schéma de cours',subject,also:'course',run:take(name)});
    for(const [name,domain,words] of courseObjects) rows.push({name,words,type:'Symboles',kind:'Objet de cours',subject:courseDomains[domain],also:'course',
      run() {if(!schemas.active) {screen.hold=true;openSchemas();}schemas.object(name);setStatus(name+' · choisi dans Schémas de cours');}});
  }
  for(const entry of allAbbreviations()) rows.push({name:entry.name+' · '+entry.key,words:entry.aliases+' '+entry.category+' groupement abréviation',type:'Molécules',kind:'Groupement',
    subject:'chemistry',draw:()=>moleculeThumb(previewAbbreviation(entry)),
    run() {if(mountMode||workMode!=='structure') {screen.hold=true;setWorkMode('structure');}pickFragment(entry.key);setStatus(entry.key+' · clique sur un atome ou sur la feuille');},
    actions:[{name:'Placer replié',run() {if(mountMode||workMode!=='structure') {screen.hold=true;setWorkMode('structure');}pickFragment(entry.key,true);setStatus(entry.key+' · clique pour placer le groupe abrégé');}}]});
  const seen=new Set();
  for(const entry of searchReference('')) {
    const same=foldReference(entry.name)+'|'+entry.formula;
    if(seen.has(same)) continue;
    seen.add(same);
    rows.push({name:entry.name,words:[entry.formula,entry.aliases,entry.cas,entry.id].filter(Boolean).join(' '),note:entry.formula,type:'Molécules',kind:'Molécule',subject:'chemistry',
      draw:()=>moleculeThumb(fromSmiles(entry.smiles)),run:placeTemplate(entry.name,()=>fromSmiles(entry.smiles),'structure')});
  }
  const inStructure=action=>()=>{if(mountMode||workMode!=='structure') {screen.hold=true;setWorkMode('structure');}action();};
  const place=(entry,options)=>inStructure(()=>{insertDiagram(typeDrawing(entry,options));selection.clear();schedule(true,true);setStatus(entry.name+' · posée sur la feuille');});
  for(const entry of reactionTypes) rows.push({name:entry.name,words:[entry.chapter,entry.words,entry.above,entry.below,entry.note].join(' '),
    caption:[entry.level,entry.note].join(' · '),chapter:entry.chapter,level:entry.level,type:'Réactions',kind:'Réaction type',subject:'chemistry',
    draw:()=>moleculeThumb(typeDrawing(entry)),run:place(entry),actions:[{name:'Poser sans le produit',run:place(entry,{product:false})},...(generalPlan(entry)?[{name:'Version R',run:place(entry,{general:true})}]:[])]});
  for(const entry of prepaSchemas) {
    const graphic=entry.create().atoms.length===0;
    rows.push({name:entry.name,words:[entry.chapter,entry.words,entry.note].join(' '),caption:[entry.level,entry.note].join(' · '),chapter:entry.chapter,level:entry.level,type:'Modèles',kind:'Schéma type',subject:entry.subject,also:graphic?'draw':undefined,
      draw:()=>drawingThumb(entry.create()),run() {
        const mode=graphic?'draw':'structure';
        if(schemas.active||mountMode||workMode!==mode) {screen.hold=true;setWorkMode(mode);}
        insertDiagram(entry.create());selection.clear();schedule(true,true);setStatus(entry.name+' · posé sur la feuille');
      }});
  }
  rows.push(...libraryTools());
  for(const [key,entry] of Object.entries(labTools)) rows.push({name:entry.title,words:'calcul de laboratoire TP',caption:'Calculs de laboratoire',type:'Outils',kind:'Calcul',subject:'chemistry',run:inStructure(()=>labDialog(key))});
  for(const rule of transformationNames) rows.push({aside:true,chapter:'Transformations · '+rule.family,name:rule.name,words:[rule.family,rule.above,rule.below,rule.words,'transformation'].join(' '),
    caption:[rule.family,rule.above,rule.below].filter(Boolean).join(' · '),type:'Réactions',kind:'Transformation',subject:'chemistry',run:inStructure(()=>transformDialog(rule.name))});
  for(const entry of bank) rows.push({aside:true,chapter:entry.example?'Exemples commentés':'Fiches · '+entry.domain,name:entry.name,words:[entry.domain,entry.family,entry.mechanism,entry.equation,entry.conditions].filter(Boolean).join(' '),note:entry.conditions,
    type:'Réactions',kind:'Fiche',subject:'chemistry',draw:()=>moleculeThumb(reactionDrawing(entry)),
    run:inStructure(()=>entry.example?legacyOrganicDialog(entry.start+' '+entry.conditions):organicDialog(entry.name))});
  return rows;
}
function setupScreen() {
  const press=id=>()=>$(id).click(),pressed=id=>$(id).getAttribute('aria-pressed')==='true';
  const courseMode=()=>Boolean(schemas.active),mounts=()=>mountMode&&!schemas.active;
  const mount=(id,name,glyph)=>[id,name,glyph,press(id),pressed(id),$(id).title||name];
  const main=()=>workMode==='draw'?['select','pan','shape','arrow','text','erase']:['select','pan','atom','ring','arrow','text','erase'];
  screen=createScreen({
    byId:$,showError,tell:setStatus,palette:commandPalette,course:courseMode,
    workshop:currentWorkshop,
    focusSheet:()=>sheetNow().focus?.({preventScroll:true}),
    symbolsShown:()=>mounts()&&preferences.symbols,
    toggleSymbols(open) {
      if(!mounts()) return false;
      if(!open) $('toggleSymbols').click();
      return true;
    },
    makeRoom() {
      if(schemas.active) return;
      const panel=mountMode?$('modelPanel'):$('inspector'),sheet=mountMode?$('mountStage'):stage;
      yielded=!panel.hidden&&sheet.clientWidth<920;
    },
    menus() {
      const groups=navigation(studioMenuGroups(),workspaceMode(),mountEditor.scope(),courseMode(),false);
      if(!courseMode()) return groups;
      const insert=groups.find(([name])=>name==='Insérer')[1];
      return groups.map(([name,list])=>[name,name==='Insérer'?[]:name==='Fichier'?[...list,...insert]:list]);
    },
    // En électricité, les études sont triées d’après le circuit de la feuille.
    studies:entries=>mounts()&&mountEditor.scope()==='electric'?sortStudies(entries,mountEditor.drawing()):null,
    extras(name) {
      const rule=$('selectionRule').value;
      if(name==='Édition') return [['Rectangle et lasso',[
        [(rule==='touch'?'✓ ':'')+'Objets touchés',()=>{$('selectionRule').value='touch';}],
        [(rule==='inside'?'✓ ':'')+'Objets entièrement inclus',()=>{$('selectionRule').value='inside';}]]]];
      
      if(name==='Insérer') return schemas.active?[['Images et photos…',()=>schemas.pictures()]]:[];
      return [];
    },
    quick:()=>mounts()?[['Dupliquer',press('mountOpticDuplicate'),'Ctrl+D'],['Supprimer',press('mountDelete'),'Suppr']]:[['Dupliquer',duplicateOffset,'Ctrl+D'],['Supprimer',removeSelection,'Suppr']],
    tools() {
      if(schemas.active) {
        const current=schemas.tool();
        return [['','Sélection','select'],['fil','Relier','connect'],['vec','Vecteur','arrow'],['trait','Trait','bond'],['texte','Texte','text']]
          .map(([id,name,glyph])=>['c-'+id,name,glyph,()=>schemas.pick(id),current===id]);
      }
      if(mountMode) return [mount('mountSelect','Sélection','select'),mount('mountPan','Déplacer la vue','hand'),mount('mountConnect','Relier','connect'),
        ...(mountEditor.scope()==='mechanics'&&mountDomain==='physics'?[mount('mountForce','Force','arrow')]:[]),mount('mountCallout','Légende','text')];
      return main().map(id=>[id,toolNames[id],toolDefs.find(t=>t?.[0]===id)[1],()=>setTool(id),tool===id,toolDefs.find(t=>t?.[0]===id)[2]]);
    },
    moreTools() {
      if(schemas.active) return [['Images et photos…',()=>schemas.pictures()]];
      if(mountMode) return [['Sélection par rectangle',press('mountRectangleSelect')],['Sélection au lasso',press('mountLassoSelect')]];
      const drawing=workMode==='draw';
      return [...toolDefs.filter(t=>t&&!main().includes(t[0])&&(sharedTools.has(t[0])||drawTools.has(t[0])===drawing)).map(t=>[t[2],()=>setTool(t[0]),t[3]]),
        ['Sélection polygonale',()=>setTool('contour')]];
    },
    moreActive:()=>schemas.active?false:mountMode?pressed('mountRectangleSelect')||pressed('mountLassoSelect'):!main().includes(tool)&&tool!=='template',
    options() {
      const bonds=!mountMode&&workMode==='structure'&&['atom','bond','continuous','chain','stereo'].includes(tool),atoms=bonds&&tool!=='stereo';
      return [[$('periodicButton'),atoms],[$('atomPalette'),atoms],[$('structureAtomLabel'),atoms],[$('bondOrders'),bonds],[$('drawRail'),!mountMode&&workMode==='draw'&&tool==='shape'],
        [$('mountQuickLink'),mounts()&&pressed('mountConnect')],[$('mountLeaveGroup'),mounts()],[$('mountCircuitCheck'),mounts()&&$('mountCircuitCheck').textContent.includes('⚠')]];
    },
    selected:()=>schemas.active?schemas.selected():mountMode?mountEditor.selected():selection.size,
    panel:()=>mountMode?$('modelPanel'):$('inspector'),
    sync() {
      if(!screen.sideOpen) yielded=false;
      syncPanels();
      const side=screen.active?screen.right:preferences.panel&&!yielded&&!tight();
      $('inspector').hidden=!side;$('workspace').classList.toggle('expanded',!side);
      if(screen.right&&mounts()&&$('mountInspectTab').getAttribute('aria-pressed')!=='true') $('mountInspectTab').click();
      if(screen.right&&!mountMode&&currentTab==='templates') switchTab(workMode==='draw'?'drawInspector':'analysis');
      panels?.place();schemas.appear();
    },
    warm:()=>schemas.prepare(),
    libraryStart:()=>!screen.active&&mounts()?{type:'Tout',subject:mountDomain==='chemistry'?'chemistry':mountEditor.scope(),query:''}:schemas.active?{type:'Symboles',subject:'course',query:''}:mountMode?{type:'Symboles',subject:mountDomain==='chemistry'?'chemistry':mountEditor.scope(),query:''}:
      workMode==='draw'?{type:'Modèles',subject:'draw',query:''}:{type:'Molécules',subject:'chemistry',query:''},
    makeLibrary:(root,parts,close)=>createLibrary({root,subjects:librarySubjects,levels:reactionLevels,entries:libraryEntries,status:setStatus,close,
      commands:query=>commandTree(screen.entries('Insérer'),screen.run,query),
      shortcuts:type=>(type==='Mes modèles'?[['Enregistrer la sélection…',saveCatalogDialog],['Rechercher / gérer…',catalogDialog]]:
        type==='Réactions'?[['Transformer ma molécule…',()=>transformDialog()],['Cartes de révision…',revisionDialog],['Fiches de réactions…',()=>organicDialog()]]:[]).map(([name,action])=>{
        const button=document.createElement('button');button.type='button';button.textContent=name;button.onclick=action;return button;
      }),
      native:{...parts,
        available:subject=>screen.active&&mounts()&&subject===(mountDomain==='chemistry'?'chemistry':mountEditor.scope()),
        search(text) {const field=$('mountSearch');if(field.value!==text) {field.value=text;field.oninput?.();}},
        subject() {}
      }})
  });
  ateliers=createAteliers({byId:$,current:currentWorkshop,go(id) {
    const section=Object.entries(physicsSections).find(([,p])=>p.button===id)?.[0];
    if(!section||mountMode&&mountDomain==='physics'&&!schemas.active) return false;
    schemas.hide();openMountMode('physics',section);refreshWorkspace();return true;
  }});
  screen.start?.();
  panels=createPanels({byId:$,panels:{left:['screenSide','symbolPanel'],right:['inspector','modelPanel']}});
  refreshWorkspace();
}
function setupPhoneLibrary() {
  const panel=$('phoneLibraryPanel'),opener=$('phoneLibrary');let library=null;
  const close=()=>{if(panel.hidden) return;panel.hidden=true;opener.focus();};
  opener.onclick=()=>{
    const blankPart=()=>{const node=document.createElement('div');node.hidden=true;return node;};
    library??=createLibrary({root:panel,subjects:librarySubjects,levels:reactionLevels,entries:libraryEntries,status:setStatus,close,placed:close,
      commands:query=>commandTree(navigation(studioMenuGroups(),workspaceMode(),mountEditor.scope(),Boolean(schemas.active),false).find(([name])=>name==='Insérer')?.[1]??[],action=>{close();action();},query),
      shortcuts:type=>type==='Réactions'?[['Transformer ma molécule…',()=>transformDialog()],['Cartes de révision…',revisionDialog]].map(([name,action])=>{
        const button=document.createElement('button');button.type='button';button.textContent=name;button.onclick=()=>{close();action();};return button;
      }):[],
      native:{panel:blankPart(),detail:blankPart(),available:()=>false,search() {},subject() {}}});
    panel.hidden=false;library.changed();library.show({type:'Tout',subject:schemas.active?'course':mountMode?(mountDomain==='chemistry'?'chemistry':mountEditor.scope()):workMode==='draw'?'draw':'chemistry',query:''});
    panel.querySelector('#libraryClose').focus();
  };
  keyboard.window({open:()=>panel.hidden===false,close});
  window.matchMedia?.('(min-width:700px)').addEventListener?.('change',e=>{if(e.matches) {panel.hidden=true;panel.replaceChildren();library=null;}});
}
setupScreen();
setupPhoneLibrary();
if(window.matchMedia) createUndoList({
  pairs:[[$('undo'),false],[$('redo'),true]],
  name(redo) {const entry=journal.next(redo);return entry?actionLabel(entry,redo)+actionPlace(entry):'';},
  rows:redo=>journal.list(redo).slice(0,15).map(entry=>actionLabel(entry,redo)+actionPlace(entry)),
  run(redo,count) {for(let i=0;i<count&&journal.next(redo);i++) undo(redo);}
});
resizeDrawing();
if(frame) render();
