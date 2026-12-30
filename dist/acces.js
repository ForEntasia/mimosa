const all='*',sheet='-structure -draw -course';
const piece='Choisis d’abord une pièce sur la feuille.',atomFirst='Choisis d’abord un atome.',bondFirst='Choisis d’abord une liaison.';
const table=[
  ['mounts','Modifier › Montage',[
    ['Groupes','click mountGroups','grouper dégrouper'],
    ['Remonter dans le groupe','click mountLeaveGroup','sortir parent','Ouvre d’abord un groupe avec Modifier › Groupes.'],
    ['Accrochage','click mountSnap','aimant'],
    ['Calque de la sélection','click mountLayers','ranger dans un calque'],
    ['Nouveau calque','click mountLayers','créer'],
    ['Coordonnées X et Y','field mountInspectX','position abscisse ordonnée',piece],
    ['Échelle','field mountInspectScale','taille agrandir réduire',piece],
    ['Légende et position','field mountLabelSide','étiquette placer',piece],
    ['Style du symbole','click mountScientificStyle','couleur aspect','Choisis d’abord un symbole illustré ou une pièce de verrerie.'],
    ['Nom et valeur','field mountLabel','nommer étiquette',piece],
    ['Note','field mountNote','commentaire',piece]]],
  ['electric','Modifier › Composants et connexions',[
    ['Fiche du composant','click mountComponentSheet','brochage bornes','Choisis d’abord un composant qui possède une fiche.'],
    ['Style électrique','click mountElectricStyle','résistance zigzag','Choisis d’abord un composant électrique.'],
    ['Câblage','click mountWiring','trajet fil','Choisis d’abord un fil.'],
    ['Annotations','click mountAnnotations','tension courant valeur'],
    ['Sens des flèches U et I','click mountSense','convention récepteur générateur'],
    ['Nom du nœud et décalage','context Décaler le nom du nœud','étiquette masse','Choisis d’abord une jonction.']]],
  ['electric','Calculer › Instruments',[
    ['Ouvrir une fiche SPICE','click mountSpice','netlist cir'],
    ['GBF et instruments','click mountGenerator','générateur basses fréquences'],
    ['Plans complexes et stabilité','click mountStability','pôles zéros Nyquist Black']]],
  ['mechanics','Insérer › Mécanique',[
    ['Force','click mountForce','vecteur action'],
    ['Repère et construction','click mountMechanicalGuide','axes projection angle']]],
  ['mechanics','Modifier › Mécanique',[
    ['Liaison mécanique','click mountMechanicalConnection','attache','Choisis d’abord une liaison mécanique.'],
    ['Grille mécanique','click mountMechanicalGrid','pas quadrillage'],
    ['Angle du pendule','click mountPendulumAngle','inclinaison','Choisis d’abord un pendule.']]],
  ['optics','Modifier › Optique',[
    ['Modifier l’étude','click opticsStudyEdit','paramètres graphique','Choisis d’abord une étude posée sur la feuille.'],
    ['Modifier la construction','context Modifier','rayons image',piece],
    ['Tracé et attaches','click mountOpticConnection','rayon type de tracé','Choisis d’abord un rayon ou un axe.']]],
  ['optics','Calculer › Construction',[
    ['Rayon suivant','quick Rayon suivant','un par un','Choisis d’abord l’objet ou la lentille d’une image construite.'],
    ['Image de l’objet','quick Image…','construire','Choisis d’abord l’objet ou la lentille.']]],
  ['optics','Insérer › Bibliothèque personnelle',[['Importer un SVG optique','library Symboles Symbole SVG importé','dessin personnel fichier']]],
  ['chemistry','Modifier › Verrerie',[
    ['Contenu et phases','click mountContents','liquide niveau remplir','Choisis d’abord un récipient.'],
    ['Tuyau','click mountHose','souple raccord','Choisis d’abord un tuyau.'],
    ['Rodages et attaches','click mountDetach','emboîter détacher',piece]]],
  ['structure','Insérer › Écriture chimique',[
    ['Liaison simple','bond 1'],['Liaison double','bond 2','alcène'],['Liaison triple','bond 3','alcyne'],['Liaison aromatique','bond 1.5','benzène'],
    ['Liaison stéréochimique','tool stereo','coin plein hachuré Cram'],
    ['Flèche directe','arrow forward','réaction'],['Flèche inverse','arrow reverse','réaction'],['Flèche d’équilibre','arrow equilibrium','réaction réversible'],
    ['Flèche de rétrosynthèse','arrow retro','réaction'],['Flèche de mésomérie','arrow resonance','résonance'],
    ['Flèche courbe','arrow curved','mécanisme doublet électrons'],['Demi-flèche','arrow fishhook','radical un électron hameçon'],
    ['Étiquette atomique','click structureAtomLabel','symbole affiché alias'],['Texte','tool text','note indice exposant']]],
  ['structure','Insérer › Barre de Structure',[
    ['Atome','tool atom','A'],['Liaison','tool bond','B'],['Chaîne','tool chain','G zigzag'],['Stéréochimie','tool stereo','W'],['Cycle','tool ring','R'],
    ['Groupement','tool fragment','U'],['Doublets','tool pairs','L Lewis'],['Charge','tool charge','Q'],['Flèche','tool arrow','F'],['Correspondance','tool map','J numéros']]],
  ['structure','Modifier › Atome ou liaison',[
    ['Élément et isotope','context Élément et isotope','deutérium carbone 13',atomFirst],
    ['Masquer ou afficher un carbone','context (Masquer|Afficher) ce carbone','symbole C','Choisis d’abord un carbone lié.'],
    ['Affichage automatique du carbone','context Affichage automatique','symbole C','Choisis d’abord un carbone dont l’affichage est forcé.'],
    ['Ordre suivant','context Ordre suivant','simple double triple',bondFirst],
    ['Retourner la liaison','context Retourner la liaison','inverser sens',bondFirst],
    ['Apparence de liaison','context Apparence de liaison','épaisseur couleur',bondFirst],
    ['Doublets non liants','context Doublets non liants','Lewis',atomFirst],
    ['Charge formelle','context Charge formelle','ion',atomFirst]]],
  ['draw','Insérer › Schéma',[
    ['Nœud biologique','tool node','métabolite voie'],['Séparateur +','tool plus','signe'],['Flèche','tool arrow'],['Texte','tool text']]],
  ['structure','Fichier › Exporter',[
    ['CSV des propriétés','export csv','tableur masse formule'],['SMILES','export smi','texte'],['MOL V2000','export mol','molfile'],['MOL V3000','export v3000','molfile'],
    ['SDF V2000','export sdf','collection'],['RXN V2000','export rxn','réaction'],['CDXML','export cdxml','ChemDraw'],['CML','export cml'],['XYZ','export xyz','coordonnées 3D']]],
  ['export','Fichier › Formats',[
    ['Projet .orbproj','export orbproj','toutes les pages Mimosa'],['Page .orbital','export orbital','page active Mimosa'],['SVG','export svg','image vectorielle'],
    ['PNG','export png','image'],['PDF','export pdf','imprimer'],['Writer ODT','export odt','LibreOffice Word'],['Draw ODG','export odg','LibreOffice']]],
  [all,'Bibliothèque › Accès communs',[
    ...['Tout','Symboles','Modèles','Molécules','Réactions','Outils','Mes modèles','Tracés'].map(type=>['Bibliothèque : '+type,'library '+type,type]),
    ['Bibliothèque : filtres Dessin, Calcul, TP','library Modèles','usage']]],
  ['structure','Bibliothèque › Molécules',[
    ['Rechercher une molécule par nom, formule, alias ou CAS','library Molécules','50 092 entrées'],
    ['Collections de molécules : prépa, essentiels, ESOL, NCI et PubChem','run references','92 références catalogue']]],
  ['structure','Bibliothèque › Réactions types',[
    ['Poser une réaction sans le produit','library Réactions','exercice'],['Schéma général d’une réaction','library Réactions','version R']]],
  ['structure','Bibliothèque › Abréviations',[
    ['Placer un groupe replié','run groups','abréviation'],['Gérer les abréviations personnelles','run groups','groupes']]],
  ['mounts','Bibliothèque › Accès rapides',[
    ['Symboles favoris','library Symboles','étoile'],['Huit derniers symboles','library Symboles','récents']]],
  ['drawing','Affichage › Préférences',[
    ['Thème et papier','run settings','couleur fond sombre clair'],['Taille de texte et compacité','run settings','grand petit'],
    ['Représentation, charges, doublets, stéréo','run settings','Lewis topologique'],['Grille et marges','run settings','page'],
    ['Visibilité des panneaux','run settings','inspecteur']]],
  [sheet,'Modifier › Barre de sélection',[
    ['Couleur de la sélection','quick Couleur','peindre','Choisis d’abord un objet coloriable.'],
    ['Inverser le sens de la sélection','quick Inverser','flèche retourner','Choisis d’abord une flèche ou une liaison orientée.'],
    ['Grouper la sélection','quick Grouper','ensemble','Choisis d’abord plusieurs objets.'],
    ['Aligner la sélection','quick Aligner','gauche droite haut bas','Choisis d’abord plusieurs objets.']]],
  ['drawing','Édition › Sélection',[
    ['Objets touchés par la sélection','rule touch','rectangle lasso'],['Objets entièrement inclus dans la sélection','rule inside','rectangle lasso']]],
  [all,'Affichage › Vue et panneaux',[['Vue propre','click cleanView','présentation sans grille']]],
  [all,'Aide › Touches',[
    ['Changer les lettres des raccourcis','click help','clavier personnaliser'],['Réinitialiser les raccourcis','run resetKeys','clavier lettres origine']]],
  [all,'Fichier › Récupération du projet',[
    ['Travailler sur une copie','rescue rescueCopy','conflit onglet'],['Continuer ici','rescue rescueHere','conflit onglet'],
    ['Télécharger les données illisibles','rescue rescueOriginal','réparer'],['Récupérer la copie précédente','rescue rescueOpen','sauvegarde'],
    ['Réactiver la sauvegarde','rescue rescueResume','stockage']]],
  ['course','Modifier › Éditeur de cours',[
    ['Réglages et variables','click toggleModels','paramètres'],['Énoncé et corrigé','command sol','exercice réponse'],
    ['Étiquettes et objets de construction','command ecarte','légendes']]]
];
const physics=['electric','optics','mechanics','thermal','fluids','waves','magnetism','measurements'];
const places={
  mounts:['chemistry',...physics],drawing:['structure','draw'],export:['structure'],
  [sheet]:['draw','chemistry',...physics],[all]:['structure']
};
export const accessRows=table.flatMap(([place,path,rows])=>rows.map(([name,target,words='',need=''])=>{
  const at=target.indexOf(' ');
  return {name,path,words,need,kind:target.slice(0,at),value:target.slice(at+1),places:places[place]??[place],common:[all,'export'].includes(place)};
}));
