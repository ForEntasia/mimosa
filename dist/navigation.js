import {keyboard} from './clavier.js';
const titles=['Fichier','Édition','Affichage','Insérer','Modifier','Calculer','Pages','Aide'];

// Chaque feuille conserve sa fonction et son raccourci. Les titres de pages
// sont des données utilisateur et ne doivent jamais servir à classer une action.
function destination(root,group,name) {
  if(root==='Documents') return ['Pages','Documents'];
  if(['Pages','Aide','Fichier'].includes(root)) return [root,group];
  if(root==='Affichage'||root==='Options') return name.startsWith('Tableau périodique')?['Insérer']:['Affichage',group];
  if(root==='Édition') {
    if(name==='Tout sélectionner') return ['Édition'];
    if(/^(Tourner|Rotation|Pivoter|Mettre |Organiser|Grouper|Dégrouper|Aligner)/.test(name)) return ['Modifier'];
    if(name.startsWith('Cadrer')) return ['Affichage'];
    return ['Édition',/lection/i.test(name)&&!/^Supprimer/.test(name)?'Sélection':null];
  }
  if(root==='Modèles') return name.startsWith('Mesurer')?['Calculer']:['Insérer',group||'Bibliothèque'];
  if(root==='Objets'&&/^(Rotation|Symétrie)/.test(name)) return ['Modifier','Rotation et symétrie'];
  if(root==='Objets') return [/^(Insérer|Texte)/.test(group||name)?'Insérer':'Modifier',group];
  if(root==='Montage') return [name.startsWith('Détacher')?'Modifier':'Insérer'];
  if(root==='Schémas de cours') return ['Insérer','Schémas de cours'];
  if(root==='Schéma') {
    if(name.startsWith('Mesurer')) return ['Calculer'];
    if(name.startsWith('Écarter')) return ['Modifier'];
    if(/^(Partager|Intégrer|Exporter|Enregistrer)/.test(name)) return ['Fichier','Schémas de cours'];
    return ['Insérer'];
  }
  if(root==='Électricité') {
    if(name.startsWith('Insérer')) return ['Insérer'];
    if(name.startsWith('Afficher')) return ['Affichage'];
    if(name.startsWith('Numéroter')) return ['Modifier'];
    return ['Calculer'];
  }
  if(root==='Optique') {
    if(/^(Tracer|Faisceau)/.test(name)) return ['Insérer'];
    if(name.startsWith('Grilles')) return ['Affichage'];
    return [/^(Type de tracé|Caractéristiques)/.test(name)?'Modifier':'Calculer'];
  }
  if(root==='Extensions') return ['Calculer','Autres accès'];
  if(root==='Outils') {
    if(/^(Gomme|Sélection)/.test(name)) return ['Édition',group==='Réactions'?'Sélection de réaction':'Sélection'];
    if(/^(Doublets|Notation SMILES|Charges formelles|Interaction|Flèche|Séparateur|Correspondance|Structure depuis)/.test(name)) return ['Insérer','Tracés'];
    if(/^(Aligner|Rôle|Associer des coordonnées)/.test(name)) return ['Modifier','Réactions'];
    if(/^(Tourner|Retournement)/.test(name)) return ['Modifier','Rotation et symétrie'];
    if(group==='Modes de tracé') return ['Insérer','Tracés'];
    if(group==='Structures'&&!/^(Vérifier|Formes mésomères|Mésomérie|Tautomères)/.test(name))
      return ['Modifier',/^(Fusion|Réfléchir|Transformation|Rotation|Orienter|Harmoniser|Nettoyage|Tourner|Retournement)/.test(name)?'Géométrie':'Atomes et groupes'];
    if(group==='Analyses expérimentales'&&/^(Ajustement|Droite|Distribution|Courbe|Potentiel|Isothermes)/.test(name)) return ['Calculer','Courbes et ajustements'];
    return ['Calculer',group==='Calculer'?'Propriétés et mesures':group];
  }
  return [root,group];
}

function sections(rows) {
  const result=[],groups=new Map();
  for(const [group,entry] of rows) {
    if(!group) {result.push(entry);continue;}
    if(!groups.has(group)) {
      const entries=[];groups.set(group,entries);result.push([group,entries]);
    }
    groups.get(group).push(entry);
  }
  const split=result.flatMap(entry=>{
    const [label,items]=entry;
    if(!Array.isArray(items)||items.length<=12) return [entry];
    const blocks=[];
    for(let i=0;i<items.length;i+=12)
      blocks.push([label+' · '+(i+1)+'–'+Math.min(i+12,items.length),items.slice(i,i+12)]);
    return blocks;
  });
  return split;
}

export function organizeMenus(source,simple,toggle,extras=[]) {
  const buckets=new Map(titles.map(name=>[name,[]]));
  for(const [root,entries] of source) {
    function visit(items,group) {
      for(const entry of items.filter(Boolean)) {
        const [name,action]=entry;
        if(Array.isArray(action)) visit(action,name);
        else {
          const [target,section]=destination(root,group,name);
          buckets.get(target).push([section,entry]);
        }
      }
    }
    visit(entries);
  }
  for(const [target,section,entry] of extras) buckets.get(target).push([section,entry]);
  return titles.map(title=>{
    let entries=sections(buckets.get(title));
    if(title==='Pages'&&entries.length>12) {
      const links=entries.filter(([,action])=>Array.isArray(action));
      entries=[['Gérer les pages',entries.filter(([,action])=>!Array.isArray(action))],...links];
    }
    if(title==='Affichage') entries.unshift([simple?'Mode complet':'Mode simple',toggle]);
    if(simple) {
      const quick=entries.filter(([name])=>/^(Mode complet|Préférences|Ouvrir|Enregistrer$|Imprimer|Calculer U|Simulation|Annuler|Rétablir|Sélection|Rechercher|Nouvelle page|Disposition|Zoom|Grille|Schémas de cours|Propriétés et mesures|Réactions)/.test(name));
      entries=[...new Set([...quick,...entries])].slice(0,6);
      entries.push(['Voir tous les outils',toggle]);
    }
    return [title,entries];
  });
}

// Les boutons d’origine restent les cibles des raccourcis et de la recherche.
export function disciplinePicker(nav) {
  if(!window.matchMedia) return ()=>{};
  const buttons=Array.from(nav.children),ids=buttons.map(b=>b.id);

  const key='mimosa-disciplines-v1';
  let recent=[],pinned=[];
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    recent=saved.recent.filter(id=>ids.includes(id));
    pinned=saved.pinned.filter(id=>ids.includes(id)).slice(0,3);
  } catch {}
  const more=document.createElement('button'),panel=document.createElement('div');
  more.type='button';more.textContent='Autres';more.setAttribute('aria-controls','disciplineList');
  panel.id='disciplineList';panel.hidden=true;
  nav.append(more);document.body.append(panel);
  function close() {panel.hidden=true;more.setAttribute('aria-expanded','false');}
  function update() {
    const active=buttons.find(b=>b.getAttribute('aria-pressed')==='true')?.id;
    if(active) recent=[active,...recent.filter(id=>id!==active)].slice(0,9);
    const visible=[...new Set([...pinned,...recent,...ids])].slice(0,4);
    for(const button of buttons) {
      button.classList.toggle('secondary-discipline',!visible.includes(button.id));
      button.classList.toggle('pinned',pinned.includes(button.id));
    }
    more.className='other-disciplines';more.title='Autres : les autres disciplines et leurs favoris';
    try {localStorage.setItem(key,JSON.stringify({recent,pinned}));} catch {}
  }
  function show() {
    const rect=more.getBoundingClientRect();
    panel.style.top=rect.bottom+'px';
    panel.style.left=Math.max(6,Math.min(innerWidth-326,rect.right-320))+'px';
    panel.replaceChildren();
    for(const button of buttons) {
      const go=document.createElement('button'),star=document.createElement('button');
      go.type=star.type='button';go.textContent=button.textContent;
      go.setAttribute('aria-pressed',button.getAttribute('aria-pressed'));
      go.onclick=()=>{close();button.click();button.focus();};
      const marked=pinned.includes(button.id);
      star.textContent=marked?'★':'☆';star.setAttribute('aria-pressed',String(marked));
      star.setAttribute('aria-label',(marked?'Désépingler ':'Épingler ')+button.textContent);
      star.onclick=()=>{
        pinned=marked?pinned.filter(id=>id!==button.id):[button.id,...pinned].slice(0,3);
        update();show();panel.children[buttons.indexOf(button)*2+1].focus();
      };
      panel.append(go,star);
    }
    const note=document.createElement('small');
    note.textContent='Garde jusqu’à trois favoris et une place pour la discipline active.';
    panel.append(note);panel.hidden=false;more.setAttribute('aria-expanded','true');
  }
  more.onclick=()=>{if(panel.hidden){show();panel.firstElementChild.focus();}else close();};
  keyboard.window({project:true,open:()=>panel.hidden===false,close() {close();more.focus();}});
  document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target)&&e.target!==more) close();});
  document.addEventListener('focusin',e=>{if(!panel.contains(e.target)&&e.target!==more) close();});
  window.addEventListener('resize',()=>{close();update();});
  update();
  return update;
}
