import {keyboard} from './clavier.js';
// Nom, usage et raccourci éventuel. L’infobulle du navigateur sert à la souris ;
// la même phrase s’affiche au clavier, où title seul reste invisible.
const texts={
  rescueSave:'Enregistrer le projet dans un fichier avant de continuer',rescueCopy:'Garder l’original et travailler sur une copie',
  rescueHere:'Modifier le projet dans cette fenêtre',rescueOriginal:'Garder les données qui n’ont pas pu être lues',
  rescueOpen:'Revenir à la dernière copie enregistrée',rescueResume:'Reprendre l’enregistrement automatique',
  chemistryMode:'Molécules, réactions, dessins et montages de chimie',mountMode:'Montages et schémas de physique',
  structureMode:'Dessiner et analyser une molécule',drawMode:'Formes, textes et images',chemMountMode:'Assembler de la verrerie et du matériel',
  mountElectrical:'Circuits, calculs et instruments',mountOptics:'Lentilles, miroirs et rayons',mountMechanics:'Solides, forces et liaisons',
  mountThermal:'Machines, échanges et transformations',mountFluids:'Conduites, pompes et écoulements',mountWaves:'Sons, cordes et interférences',
  mountMagnetism:'Champs, aimants et induction',mountMeasurements:'Capteurs, afficheurs et chaînes de mesure',
  phoneMenu:'Ouvrir tous les menus',analysisTab:'Formule, masse et calculs de la molécule',drawInspectorTab:'Régler les objets sélectionnés',
  allResonance:'Voir les formes mésomères',carbonMode:'Choisir l’affichage des carbones sélectionnés',
  moleculeCatalog:'Chercher une molécule et l’insérer',groupCatalog:'Chercher un groupement abrégé',
  catalogSave:'Garder la sélection dans ma bibliothèque',catalogMore:'Retrouver, renommer ou supprimer mes éléments',templateSearch:'Filtrer les modèles par nom',
  mountDrawing:'Choisir le montage à modifier dans la page',mountFamily:'Limiter la bibliothèque à une catégorie',
  componentFilter:'Montrer les composants selon les calculs possibles',
  mountSelect:'Choisir et déplacer des objets',mountPan:'Glisser pour déplacer la feuille',mountConnect:'Relier deux bornes',
  mountQuickLink:'Choisir le trait à tracer entre deux points',mountForce:'Tracer une force entre deux points',
  mountAxis:'Placer l’axe en deux clics',mountBeam:'Tracer plusieurs rayons parallèles',mountRay:'Cliquer à l’origine puis vers la propagation',
  mountDiffraction:'Ajouter une figure de diffraction réglable',mountGroups:'Créer, ouvrir ou séparer un groupe',
  mountLeaveGroup:'Sortir du groupe ouvert',mountLayers:'Masquer, verrouiller ou nommer des calques',
  mountOpticConnection:'Changer le type et les attaches du trait choisi',mountMechanicalConnection:'Changer la liaison choisie',
  mountMechanicalGrid:'Choisir la grille et son pas',mountMechanicalGuide:'Ajouter un repère, une cote ou un angle',
  mountPendulumAngle:'Donner l’angle du pendule',mountOpticGrid:'Choisir la grille et l’accrochage',
  mountContents:'Remplir le récipient choisi',mountScientificStyle:'Changer la couleur et l’aspect du symbole choisi',
  mountOpticalProperties:'Régler la focale, l’indice et la source',mountCallout:'Ajouter une légende fléchée à un objet',
  mountNumberNodes:'Afficher ou masquer les numéros des nœuds',mountAmp:'Calculer un montage à amplificateur',
  mountAmpNetwork:'Calculer les amplificateurs présents sur la feuille',mountNonlinear:'Diodes, transistors et points de fonctionnement',
  mountDigital:'Tables de vérité, compteurs et logique',mountComponentSheet:'Lire la fiche du composant choisi',
  mountElectricStyle:'Régler le symbole électrique choisi',
  mountAnnotations:'Ajouter des tensions, courants et valeurs',mountSense:'Orienter les flèches de tension et de courant',
  mountForceBalance:'Du système aux équations, en quatre étapes',mountSolveCircuit:'Calculer tensions et courants du schéma',mountReadings:'Écrire tension et courant près de chaque dipôle',mountOscilloscope:'Observer des tensions au cours du temps',
  mountGenerator:'Régler le générateur et les appareils',mountFourier:'Voir le spectre et l’échantillonnage',
  mountSimulation:'Calculer le circuit au cours du temps',mountEnergy:'Calculer puissances, énergie et rendement',
  mountTransient:'Établir et résoudre l’équation du circuit',mountLesson:'Suivre les étapes de résolution',
  mountTheorems:'Thévenin, Norton, superposition et Millman',mountMeasured:'Comparer un modèle idéal et un appareil réel',
  mountStability:'Pôles, zéros, Nyquist et stabilité',mountWiring:'Changer le trajet et l’aspect des fils',
  mountCircuitCheck:'Vérifier les bornes reliées et les courts-circuits',mountHose:'Régler le tuyau choisi',
  mountAppearance:'Couleurs ou noir et blanc, à l’écran et à l’export',mountExport:'Télécharger le montage en image SVG',
  mountTikz:'Télécharger le montage pour LaTeX',mountPortType:'Choisir ce qui passe par la borne',mountLabelSide:'Placer le nom autour de l’objet',
  phoneSymbols:'Ouvrir la bibliothèque de symboles',phoneTools:'Ouvrir la barre d’outils',phoneModels:'Ouvrir les modèles prêts à poser',phoneProps:'Régler l’objet choisi',
  mountInspectTab:'Régler l’objet choisi',mountModelsTab:'Choisir un montage prêt à poser',mountLayersTab:'Organiser les calques',
  mountSelectionLayer:'Changer le calque des objets choisis',mountCopySelection:'Copier la sélection (Ctrl+C)',mountCutSelection:'Couper la sélection (Ctrl+X)',mountPasteSelection:'Coller la sélection (Ctrl+V)',
  mountArrangeSelection:'Aligner, répartir ou grouper la sélection',mountNewLayer:'Ajouter un calque vide',
  opticsStudyType:'Choisir l’étude optique',opticsStudyAdd:'Donner les valeurs et ajouter l’étude',opticsStudyEdit:'Changer les valeurs de l’étude choisie',
  opticsStudyCsv:'Télécharger les valeurs dans un tableau',opticsStudyResult:'Lire les résultats et les hypothèses',
  studyFamily:'Limiter la liste à une famille d’études',mountTemplateSearch:'Filtrer les montages par nom',mountTemplate:'Choisir un montage prêt à poser',
  mountUseTemplate:'Ajouter ce montage à la feuille',courseModel:'Choisir un schéma de cours',courseOpen:'Ouvrir le schéma dans son atelier'
};

export function installTips(byId) {
  for(const [id,use] of Object.entries(texts)) {
    const item=byId(id);
    if(!item||item.title) continue;
    const name=item.tagName==='SELECT'||item.tagName==='INPUT'?item.getAttribute('aria-label'):
      (item.getAttribute('aria-label')||item.textContent||'').replace(/^☰/,'').replace(/ \([\d\s]+\)$/,'').replace(/[….]+$/,'').trim();
    item.title=name&&name!==use?name+' : '+use.charAt(0).toLowerCase()+use.slice(1):use;
  }
  keyboardTips();
}
// Affichage au clavier, au-dessus des menus et des fenêtres.
function keyboardTips() {
  const tip=document.createElement('div');
  if(!tip.showPopover) return;
  tip.id='keyTip';tip.popover='manual';tip.setAttribute('aria-hidden','true');document.body.append(tip);
  const hide=()=>{if(tip.matches(':popover-open')) tip.hidePopover();};
  document.addEventListener('focusin',e=>{
    hide();
    const item=e.target;
    if(!item.title||!item.matches('button,select')||!item.matches(':focus-visible')) return;
    tip.textContent=item.title;tip.showPopover();
    const box=item.getBoundingClientRect(),size=tip.getBoundingClientRect();
    tip.style.left=Math.max(4,Math.min(box.left,innerWidth-size.width-4))+'px';
    tip.style.top=(box.bottom+size.height+6>innerHeight?box.top-size.height-6:box.bottom+6)+'px';
  });
  for(const name of ['focusout','pointerdown','scroll']) document.addEventListener(name,hide,true);
  keyboard.onEscape(hide);
}
