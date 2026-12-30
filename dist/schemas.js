// Neuvième bibliothèque de Physique : l’éditeur « Schémas de cours », dont les sources sont dans schemas/.
// Il s’exécute dans son propre cadre pour que ses raccourcis, styles et données restent séparés des montages.
import {schemasPage} from './schemaspage.js';
import {schemasModels} from './schemascatalog.js';

const subjects={
  'Optique':'optics','Optique ondulatoire':'optics','Électricité':'electric','Signaux et puissance':'electric',
  'Mécanique':'mechanics','Fluides':'fluids','Thermodynamique':'thermal','Électromagnétisme':'magnetism',
  'Ondes':'waves','Quantique':'waves','Graphes':'measurements'
};
const domains={
  electric:'Électricité et électronique',optics:'Optique',mechanics:'Mécanique',thermal:'Thermodynamique',
  fluids:'Fluides',waves:'Ondes',magnetism:'Électromagnétisme',measurements:'Mesures et capteurs'
};
const normalize=value=>value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replaceAll('’',"'");
function subjectOf([name,category]) {
  if(name==='Portrait de phase') return 'mechanics';
  return subjects[category]??'electric';
}
export function modelsFor(subject,search='') {
  const term=normalize(search.trim());
  return schemasModels.filter(model=>subjectOf(model)===subject&&(!term||normalize(model.join(' ')).includes(term)));
}

export function initSchemas(api) {
  const {byId,page,subject,change,place,save,open,palette,status,appearance}=api;
  let active=false,pictures=false,frame=null,editor=null,loaded=null,dirty=null,waiting=[];
  const host={
    change() {dirty=loaded;change();},
    mode:()=>api.ready?.(),modeles:()=>api.models?.(),
    regle:()=>api.selectionRule?.()??'touch',
    copie:()=>api.copied?.(),colle:()=>api.pasteForeign?.()??false,collable:()=>Boolean(api.foreignCopy?.()),
    zone:back=>api.zone?.(back),
    action:label=>api.action?.(loaded,label),oublie:()=>api.forget?.(loaded),annuler:redo=>api.undo?.(redo),peut:redo=>Boolean(api.can?.(redo)),
    placer:()=>place(),enregistrer:()=>save(),importer:()=>open(),commandes:()=>palette()
  };
  function safely(action) {
    try {return action();}
    catch(error) {status(error.message);}
  }
  // Recopie la feuille dans la page du projet à laquelle elle appartient.
  function flush() {
    if(!editor||!dirty) return;
    const target=dirty;dirty=null;
    const state=editor.etat();
    if(state.objets.length||target.schema) target.schema=state;
  }
  function load() {
    if(!editor||loaded===page()) return;
    flush();
    loaded=page();
    safely(()=>editor.ouvre(loaded.schema,loaded.id));
  }
  function appear() {
    if(!editor) return;
    const {colors,dark,symbols,models,clean,simple}=appearance();
    editor.habille(colors,dark);
    editor.affiche({objets:simple?pictures:symbols,reglages:models,propre:clean,ecran:simple});
  }
  function start() {
    if(frame) return;
    frame=document.createElement('iframe');
    frame.id='schemasFrame';frame.title='Éditeur de schémas de cours';
    frame.setAttribute('allow','clipboard-read; clipboard-write; fullscreen');
    window.addEventListener('message',event=>{
      if(editor||event.source!==frame.contentWindow||event.data?.type!=='atelier:pret') return;
      editor=frame.contentWindow.Atelier;
      editor.relie(host);
      byId('schemasWait').hidden=true;
      appear();load();
      for(const action of waiting.splice(0)) safely(action);
      change(false);api.ready?.();
    });
    frame.srcdoc=schemasPage;
    byId('schemasWorkspace').append(frame);
  }
  const later=action=>{if(editor) safely(action);else waiting.push(action);};
  function show() {
    active=true;
    byId('schemasWorkspace').hidden=false;document.body.dataset.schemas='true';
    start();appear();load();
    if(editor) frame.focus();
  }
  function hide() {
    if(!active) return;
    active=false;
    byId('schemasWorkspace').hidden=true;document.body.dataset.schemas='false';
  }
  // Schémas de la discipline, proposés à côté des modèles de montages.
  function listModels() {
    const select=byId('courseModel'),models=modelsFor(subject(),byId('mountTemplateSearch').value??''),groups=new Map();
    const previous=select.value;
    for(const [name,category] of models) {
      if(!groups.has(category)) {
        const group=document.createElement('optgroup');group.label=category;groups.set(category,group);
      }
      const option=document.createElement('option');option.value=option.textContent=name;
      groups.get(category).append(option);
    }
    select.replaceChildren(...groups.values());
    if(models.some(([name])=>name===previous)) select.value=previous;
    byId('courseCount').textContent=models.length?models.length+(models.length>1?' schémas modifiables':' schéma modifiable'):'Aucun schéma pour cette recherche';
    select.hidden=byId('courseOpen').hidden=!models.length;
  }
  byId('mountTemplateSearch').addEventListener('input',listModels);
  return {
    show,hide,flush,listModels,appear,
    get active() {return active;},
    get state() {return editor?.reglages()??{objets:0,annuler:false,retablir:false,vide:true,grille:true,corrige:true,alertes:true};},
    page() {if(active) load();},
    command:id=>later(()=>editor.commande(id)),
    step:redo=>later(()=>editor.pas(redo)),
    edition:()=>editor?.edition()??[],
    zoom:factor=>later(()=>editor.zoom(factor)),
    model:name=>later(()=>editor.modele(name)),
    mount:data=>later(()=>editor.montage(data)),
    // Prépare l’éditeur sans l’afficher, pour montrer ses objets et ses modèles.
    prepare:start,
    catalogue:()=>editor?.catalogue()??null,
    image:()=>editor?editor.image():Promise.reject(Error('L’éditeur se charge encore.')),
    copyImage:()=>editor.imageCopie(),
    thumbnail:entry=>editor.vignette(entry),
    preview:objects=>editor?.apercu(objects)??null,
    sheets:()=>editor?.feuilles()??[],
    sheet:id=>editor?.feuille(id),
    sheetPicture:id=>editor.apercuFeuille(id),
    take:entry=>later(()=>editor.prend(entry)),
    tool:()=>editor?.outil()??'',
    selected:()=>editor?.choisit()??0,
    pick:tool=>later(()=>editor.prendOutil(tool)),
    pictures() {pictures=!pictures;appear();if(pictures) later(()=>editor.images());},
    link:code=>later(()=>editor.lien(code)),
    domain:key=>later(()=>editor.domaine(domains[key]??''))
  };
}
