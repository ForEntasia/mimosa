import {commandEntry} from './registre.js';
const titles=['Fichier','Édition','Affichage','Insérer','Modifier','Calculer','Pages','Aide'];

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
  return result;
}

export function organizeMenus(source,simple,toggle,extras=[]) {
  const buckets=new Map(titles.map(name=>[name,[]])),placed=new Set();
  for(const [root,entries] of source) {
    function visit(items,group) {
      for(const entry of items.filter(Boolean)) {
        const [name,action]=entry;
        if(Array.isArray(action)) visit(action,name);
        else {
          if(root==='Extensions'&&placed.has(action)) continue;
          placed.add(action);
          const known=commandEntry(name),[target,section]=known?[known.menu,known.group]:destination(root,group,name);
          buckets.get(target).push([section,entry]);
          if(known?.also) buckets.get(known.also[0]).push([known.also[1],entry]);
        }
      }
    }
    visit(entries);
  }
  for(const [target,section,entry] of extras) {
    const known=commandEntry(entry[0]);
    buckets.get(known?.menu??target).push([known?known.group:section,entry]);
    if(known?.also) buckets.get(known.also[0]).push([known.also[1],entry]);
  }
  return titles.map(title=>{
    let entries=sections(buckets.get(title));
    if(title==='Pages'&&entries.length>12) {
      const links=entries.filter(([,action])=>Array.isArray(action));
      entries=[['Gérer les pages',entries.filter(([,action])=>!Array.isArray(action))],...links];
    }
    if(title==='Affichage') entries.unshift([simple?'Menus complets':'Menus courts',toggle]);
    if(simple) {
      const quick=entries.filter(([name])=>/^(Menus complets|Préférences|Ouvrir|Enregistrer$|Imprimer|Calculer U|Simulation|Annuler|Rétablir|Sélection|Rechercher|Nouvelle page|Disposition|Zoom|Grille|Schémas de cours|Propriétés et mesures|Réactions)/.test(name));
      entries=[...new Set([...quick,...entries])].slice(0,6);
      entries.push(['Voir tous les outils',toggle]);
    }
    return [title,entries];
  });
}
