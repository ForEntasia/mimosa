# Mimosa · Feuille de route v44 à v100

[Procédure de reprise](REPRISE.md) · [Prompt pour une IA](PROMPT-REPRISE.md) · [Spécifications par version](specifications/README.md) · [Contrats communs](specifications/COMMUN.md)

**Prochaine priorité après la v78.19** · [Unifier les 12 ateliers en 14 étapes](#unification) avant de commencer la v78.20.

**Versions intégrées jusqu’à la v78.18. [Électronique numérique](reports/v78.18/M78.18-C.md). [Électronique non linéaire](reports/v78.17/M78.17-C.md). [ALI intégrés au solveur](reports/v78.16/M78.16-C.md). [Plans complexes et stabilité](reports/v78.15/M78.15-C.md). [Fourier et échantillonnage](reports/v78.14/M78.14-C.md). [Bode avancé](reports/v78.13/M78.13-C.md). [GBF et instruments](reports/v78.12/M78.12-C.md). [Oscilloscope](reports/v78.11/M78.11-C.md). [Annotations scientifiques](reports/v78.3/M78.3-C.md). [Câblage intelligent](reports/v78.2/M78.2-C.md). [Styles électriques](reports/v78.1/M78.1-C.md). [Contrôles électricité et chimie](reports/v78/M78-C.md). [Recette v68](reports/v68/M68-C-codex.md). [Recette v67](reports/v67/M67-C-codex.md). [Recette v66](reports/v66/M66-C-codex.md). [Recette v65](reports/v65/M65-C-codex.md). [Recette v62](reports/v62/M62-C-codex.md). [Recette v61](reports/v61/M61-C-codex.md). [Recette v60](reports/v60/M60-C-codex.md). [Recette v59](reports/v59/M59-C-codex.md). [Recette v58](reports/v58/M58-C-codex.md). [Recette v57](reports/v57/M57-C-codex.md). [Recette v56](reports/v56/M56-C-codex.md). Voir les rapports [v53](reports/v53/M53-C-codex.md), [v54](reports/v54/M54-C-codex.md) et [v55](reports/v55/M55-C-codex.md).** Voir [la recette v46](reports/v46/M46-C-recette.md) et [la recette v47](reports/v47/M47-C-codex.md). Les titres et l’ordre reprennent le plan produit. Les lots, dépendances techniques et scénarios ci-dessous sont une proposition de mise en œuvre. Certains outils existent déjà en partie. Commencer par constater le comportement et documenter les écarts.

[État](STATUS.json) · [Tâches](TASKS.json) · [Règles](AGENTS.md) · [Rapports](reports/)

## Organisation

Suivre l’ordre du sommaire, avec les étapes U01 à U14 entre la v78.19 et la v78.20. Les dépendances ci-dessous désignent les prérequis fonctionnels pour préparer des travaux indépendants. Après ouverture d’une version, A définit les contrats et les cas témoins, B implémente après A, C peut préparer les tests en parallèle et clôture après B. Relier chaque identifiant à une issue et un rapport. Les chemins indiqués sont des pistes à vérifier, les modules JavaScript courts se trouvent sous dist/.

Chaque lot C comprend aussi annulation, sauvegarde et réouverture, contrôle hors connexion et régression de la version précédente. Une case se coche après intégration des preuves. Ne publier aucun résultat scientifique hors du domaine documenté.

## Sommaire

- [v44 · Interface et documents](#phase-44)
- [v50 · Moteur graphique](#phase-50)
- [v55 · Chimie moléculaire](#phase-55)
- [v63 · Analyses et chimie physique](#phase-63)
- [v69 · Laboratoire](#phase-69)
- [v73 · Électricité](#phase-73)
- [v78.1 à v78.19 · Électricité avancée](#electricite-avancee)
- [Unification · 14 étapes et 80 modifications](#unification)
- [v78.20 · Laboratoire virtuel et audit](#phase-78-20)
- [v79 · Optique](#phase-79)
- [v85 · Mécanique](#phase-85)
- [v91 · Outils transversaux et stabilisation](#phase-91)

<a id="phase-44"></a>

## Interface et documents

### mimosa v44 — Refonte générale de l’interface

Préparation à partir de v43 · Périmètre `index.html`, `style.css`, `icons`, `app`

- [x] **M44-A** · Inventorier chaque commande et son atelier, relever la taille du dessin avant modification.
- [x] **M44-B** · Regrouper fichier et navigation, harmoniser thèmes, icônes et bibliothèques, rendre les panneaux repliables.
- [x] **M44-C** · À 1366 × 768 les onze ateliers restent accessibles sans défilement horizontal de la page, aucune commande perdue et surface utile mesurée avant/après.

### mimosa v45 — Menus contextuels

Préparation à partir de v44 · Périmètre `app`, `mounteditor`, `editing`

- [x] **M45-A** · Définir les actions par cible, sélection et verrouillage.
- [x] **M45-B** · Partager les commandes avec les menus existants, gérer clic droit, clavier, focus et fermeture.
- [x] **M45-C** · Tester cible vide, liaison et sélection multiple aux quatre coins, Échap restitue le focus sans mutation.

### mimosa v46 — Inspecteur universel

Préparation à partir de v45 · Périmètre `inspection`, `app`, `mounteditor`

- [x] **M46-A** · Décrire les champs communs et spécifiques, unités et valeurs mixtes.
- [x] **M46-B** · Prévisualiser, valider ou annuler une saisie groupée dans une seule transaction.
- [x] **M46-C** · Modifier deux objets, annuler, vérifier que les champs distincts non touchés sont intacts.

### mimosa v47 — Bibliothèques et recherche

Préparation à partir de v46 · Périmètre `discovery`, `mountlibrary`, `catalog`, `scientificcatalog`

- [x] **M47-A** · Indexer noms français et anglais, synonymes, catégories et provenance.
- [x] **M47-B** · Présenter miniatures, favoris, récents et résultat vide, navigation au clavier.
- [x] **M47-C** · Hors ligne retrouver bécher avec becher et beaker, insérer la même ressource par clic et glissement.

### mimosa v48 — Navigation

Préparation à partir de v47 · Périmètre `canvascontrols`, `app`, `mounteditor`

- [x] **M48-A** · Uniformiser zoom, déplacement, cadrage de page et sélection.
- [x] **M48-B** · Conserver la vue par page et filtrer les gestes dans les champs.
- [x] **M48-C** · Comparer la position sous le pointeur avant/après pincement et vérifier le retour à la page précédente.

### mimosa v49 — Documents et historique

Préparation à partir de v48 · Périmètre `project`, `model`, `app`

- [x] **M49-A** · Cartographier historique, sauvegarde automatique, reprise et erreurs de format.
- [x] **M49-B** · Séparer les piles par page, proposer duplication et récupération après interruption.
- [x] **M49-C** · Réouvrir un projet mixte, annuler seulement sur la deuxième page, refuser une entrée invalide sans perte.

<a id="phase-50"></a>

## Moteur graphique

### mimosa v50 — Sélection et transformations

Préparation à partir de v49 · Périmètre `mountselection`, `geometry`, `canvascontrols`

- [x] **M50-A** · Définir intersection et inclusion pour lasso et rectangle, exclusions et Ctrl+A.
- [x] **M50-B** · Aligner poignées, pivot, miroir, proportions et pas de 30°.
- [x] **M50-C** · Tourner puis redimensionner une sélection reliée, contrôler les ancres et annuler chaque geste.

### mimosa v51 — Groupes, calques et organisation

Préparation à partir de v50 · Périmètre `model`, `mountselection`, `project`

- [x] **M51-A** · Définir appartenance, ordre, visibilité et verrouillage hérités.
- [x] **M51-B** · Grouper, entrer dans un groupe, répartir, dupliquer et déplacer entre calques.
- [x] **M51-C** · Masquer un calque, exporter puis rouvrir le natif et récupérer tous ses éléments.

### mimosa v52 — Accrochage intelligent

Préparation à partir de v51 · Périmètre `geometry`, `anchors`, `mounteditor`

- [x] **M52-A** · Classer centres, coins, axes, pivots, surfaces et intersections par pertinence.
- [x] **M52-B** · Afficher cible et guides avec tolérance en pixels, proposer Alt et préférences.
- [x] **M52-C** · Comparer la même dépose à 50 et 200 %, Alt laisse la position libre.

### mimosa v53 — Refonte des connexions

Préparation à partir de v52 · Périmètre `mounts`, `anchors`, `mounteditor`, `mountview`

- [x] **M53-A** · Spécifier compatibilités et modes rigide, souple, électrique et géométrique.
- [x] **M53-B** · Prévisualiser et réaffecter chaque extrémité indépendamment, conserver les réglages.
- [x] **M53-C** · Déplacer, copier, supprimer puis annuler un assemblage à trois branches sans lien orphelin.

### mimosa v54 — Texte scientifique, flèches et cotations

Préparation à partir de v53 · Périmètre `model`, `render`, `mountview`, `opendocument`

- [x] **M54-A** · Partager le traitement des indices, exposants, grec et mesures symboliques.
- [x] **M54-B** · Éditer pointe de début, milieu et fin, courbure, décalage et rappels.
- [x] **M54-C** · Vérifier F_{A/B}, 10^{-3} et arc inversé en SVG et après réouverture.

<a id="phase-55"></a>

## Chimie moléculaire

### mimosa v55 — Géométrie moléculaire

Préparation à partir de v54 · Périmètre `editing`, `geometry`, `model`

- [x] **M55-A** · Définir angles préférés, encombrement et contraintes de cycles.
- [x] **M55-B** · Prolonger les chaînes, fusionner les cycles et nettoyer uniquement la sélection.
- [x] **M55-C** · Tracer un zigzag carboné et deux cycles fusionnés, conserver les centres stéréogènes.

### mimosa v56 — Représentations chimiques

Préparation à partir de v55 · Périmètre `render`, `fragments`, `model`

- [x] **M56-A** · Distinguer graphe, labels, abréviations, hydrogènes et affichages.
- [x] **M56-B** · Basculer entre topologique, développée et semi-développée, déplier un groupe.
- [x] **M56-C** · Vérifier la conservation de la formule et des liaisons après deux bascules.

### mimosa v57 — Électrons, valence et charges

Préparation à partir de v56 · Périmètre `chemistry`, `model`, `render`

- [x] **M57-A** · Distinguer charge formelle, radicaux, doublets, lacunes et cas non pris en charge.
- [x] **M57-B** · Placer les traits de Lewis sans chevauchement, cycler manuellement, expliquer les alertes.
- [x] **M57-C** · Contrôler eau, ammonium et carboxylate, aucune création silencieuse d’atomes lourds.

### mimosa v58 — Stéréochimie

Préparation à partir de v57 · Périmètre `stereo`, `stereoview`, `stereoisomers`

- [x] **M58-A** · Expliciter priorités CIP, égalités et géométrie indéterminée.
- [x] **M58-B** · Dessiner arbre, projection avec rang 4 arrière et rotation, comparer les deux côtés E/Z.
- [x] **M58-C** · Tester inversion d’un centre, alcènes E/Z, substituants égaux et dédoublonnage des formes méso.

### mimosa v59 — Conformations et visualisation 3D

Préparation à partir de v58 · Périmètre `spatial`, `conformations`, `stereoview`

- [x] **M59-A** · Lier l’axe choisi aux identifiants atomiques et angles dièdres.
- [x] **M59-B** · Synchroniser Newman, chaise et vue spatiale, signaler toute géométrie illustrative.
- [x] **M59-C** · Faire pivoter le butane puis basculer une chaise sans inverser la configuration des substituants.

### mimosa v60 — Mésomérie

Préparation à partir de v59 · Périmètre `resonance`, `mechanism`, `render`

- [x] **M60-A** · Définir transitions électroniques autorisées et clé de dédoublonnage.
- [x] **M60-B** · Espacer les formes et flèches, afficher doublets, charges et lacunes par étape.
- [x] **M60-C** · Comparer les deux formes étiquetées d’un carboxylate, vérifier squelette et charge totale.

### mimosa v61 — Mécanismes réactionnels

Préparation à partir de v60 · Périmètre `mechanism`, `reactions`, `anchors`

- [x] **M61-A** · Relier la source électronique au doublet ou à la liaison et définir la cible.
- [x] **M61-B** · Créer une suite d’étapes éditables avec courbes décalées, conditions et bilan.
- [x] **M61-C** · Rejouer une substitution simple, déplacer les réactifs, annuler sans casser les flèches.

### mimosa v62 — Bibliothèque de réactions organiques

Préparation à partir de v61 · Périmètre `reactions`, `prediction`, `templates`

- [ ] **M62-A** · Classer par fonction, transformation, milieu et limites.
- [ ] **M62-B** · Filtrer par contexte et distinguer exemples documentés, alternatives et inconnues.
- [ ] **M62-C** · Comparer deux milieux et vérifier qu’un substrat non couvert ne donne pas une certitude artificielle.

<a id="phase-63"></a>

## Analyses et chimie physique

### mimosa v63 — Propriétés moléculaires

Préparation à partir de v57 · Périmètre `oxidation`, `polarity`, `chemistry`

[Recette v63](reports/v63/M63-C-codex.md) · PR #97 sur v62.1.

- [x] **M63-A** · Séparer nombres d’oxydation, charges partielles et estimation du dipôle.
- [x] **M63-B** · Détailler contributions par liaison, moyennes par élément et hypothèses de géométrie.
- [x] **M63-C** · Vérifier somme des nombres d’oxydation et opposer CO₂ linéaire et eau coudée.

### mimosa v64 — Spectroscopie IR et RMN

Préparation à partir de v63 · Périmètre `infrared`, `spectral`, `jcamp`

[Recette v64](reports/v64/M64-C-codex.md) · PR #99.

- [x] **M64-A** · Identifier provenance, unités, direction des axes et type de spectre.
- [x] **M64-B** · Relier pics et groupes, annotations, intégrations et incertitudes.
- [x] **M64-C** · Importer un témoin, vérifier position des pics et distinguer prédiction et mesure dans l’export.

### mimosa v65 — Analyses instrumentales

Préparation à partir de v64 · Périmètre `chromatography`, `isotopes`, `spectral`

[Recette v65](reports/v65/M65-C-codex.md) · PR #101.

- [x] **M65-A** · Définir étalonnage, ligne de base et séries de références.
- [x] **M65-B** · Annoter chromatogrammes, CCM et motifs isotopiques, conserver les données brutes.
- [x] **M65-C** · Contrôler un rapport frontal connu, une échelle vide et deux pics superposés.

### mimosa v66 — Orbitales atomiques et moléculaires

Préparation à partir de v65 · Périmètre `huckel`, `spatial`, `workbench`

[Recette v66](reports/v66/M66-C-codex.md) · PR #103.

- [x] **M66-A** · Documenter base, convention de phase, occupation et simplifications.
- [x] **M66-B** · Éditer lobes, nœuds, diagrammes énergétiques et niveaux dégénérés.
- [x] **M66-C** · Contrôler les orbitales π de l’éthène et l’invariance sous inversion globale de phase.

### mimosa v67 — Chimie des solutions et électrochimie

Préparation à partir de v66 · Périmètre `workbench`, `analysis.test.js`

[Recette v67](reports/v67/M67-C-codex.md) · PR #105.

- [x] **M67-A** · Définir espèces, unités, domaines de pH et hypothèses redox.
- [x] **M67-B** · Tracer distributions, titrages et potentiels avec repères éditables.
- [x] **M67-C** · Comparer un cas acide fort/base forte à l’équivalence et signaler les paramètres manquants.

### mimosa v68 — Thermodynamique et cinétique

Préparation à partir de v67 · Périmètre `workbench`, `workbenchview`

[Recette v68](reports/v68/M68-C-codex.md) · PR #107.

- [x] **M68-A** · Séparer valeurs mesurées, modèle choisi et paramètres ajustés.
- [x] **M68-B** · Tracer lois intégrées, résidus et diagrammes thermodynamiques légendés.
- [x] **M68-C** · Retrouver un jeu synthétique d’ordre 1, signaler données insuffisantes et conserver unités.

### mimosa v68.1 — Banque de réactions

**v68.1 intégrée** · [Autonome](mimosa-v68.1.html) · [Audit](reports/v68.1/AUDIT.md) · [PR nº 109](https://github.com/ForEntasia/mimosa/pull/109)

- [x] Intégrer le relevé, les filtres et l’insertion.
- [ ] Terminer la vérification visuelle du livre et la recette Chromium.

<a id="phase-69"></a>

## Laboratoire

### mimosa v69 — Refonte de la verrerie

Préparation à partir de v54 · Périmètre `mountart`, `scientificcatalog`, `mountlibrary`

**v69 intégrée** · [Autonome](mimosa-v69.html) · [Inventaire](reports/v69/inventaire.md) · [Recette](reports/v69/M69-C-codex.md) · [PR nº 111](https://github.com/ForEntasia/mimosa/pull/111)

- [x] **M69-A** · Recenser pièces, proportions, joints, ouverture, graduations et licences.
- [x] **M69-B** · Normaliser les SVG en conservant couches éditables et ancrages réels.
- [x] **M69-C** · Contrôler ballon bicol, colonne, réfrigérant et ampoule après miroir et rotation.

### mimosa v70 — Assemblage intelligent

Préparation à partir de v69 · Périmètre `mounts`, `mounteditor`, `mountview`

**v70** · [Autonome](mimosa-v70.html) · [Guide](reports/v70/M70-B-codex.md) · [Recette](reports/v70/M70-C-codex.md) · [PR nº 113](https://github.com/ForEntasia/mimosa/pull/113)

- [x] **M70-A** · Décrire orientations compatibles et propagation des raccords rigides.
- [x] **M70-B** · Prévisualiser l’emboîtement, distinguer joint, pince et tuyau, permettre le détachement.
- [x] **M70-C** · Monter puis déplacer un reflux, détacher un seul col sans modifier les autres.

### mimosa v71 — Contenu des récipients

Préparation à partir de v70 · Périmètre `mountart`, `mountview`, `model`

**v71** · [Autonome](mimosa-v71.html) · [Guide](reports/v71/M71-B-codex.md) · [Recette](reports/v71/M71-C-codex.md)

- [x] **M71-A** · Séparer contour, intérieur, phases et annotations.
- [x] **M71-B** · Découper le remplissage au profil du récipient, régler niveau, teinte et légendes multiples.
- [x] **M71-C** · Incliner un erlenmeyer, contrôler limites du liquide et indépendance des légendes verre/contenu.

### mimosa v72 — Bibliothèque complète de TP

Préparation à partir de v71 · Périmètre `mountlibrary`, `lab`, `templates`

**v72** · [Autonome](mimosa-v72.html) · [Guide](reports/v72/M72-B-codex.md) · [Recette](reports/v72/M72-C-codex.md)

- [x] **M72-A** · Répertorier montages PCSI et PC* avec rôle des pièces et variantes.
- [x] **M72-B** · Assembler Dean-Stark, reflux, distillation, extraction, filtration et titrage en objets éditables.
- [x] **M72-C** · Ouvrir chaque modèle hors ligne, déplacer une pièce et exporter une planche lisible.

<a id="phase-73"></a>

## Électricité

### mimosa v73 — Refonte du dessin électrique

Préparation à partir de v54 · Périmètre `electric`, `mounts`, `mountview`

- [x] **M73-A** · Séparer graphe électrique, tracé orthogonal et symboles européens.
- [x] **M73-B** · Éditer coudes, insérer un dipôle sur un fil et différencier pont et jonction.
- [x] **M73-C** · Déplacer une résistance sur une branche, comparer connectivité avant/après et tester un croisement isolé.

### mimosa v74 — Nœuds, tensions et courants

Préparation à partir de v73 · Périmètre `electric`, `circuits`

- [x] **M74-A** · Regrouper les bornes équipotentielles et compter les dipôles distincts.
- [x] **M74-B** · Nommer automatiquement à partir de trois dipôles, ancrer texte, polarités et sens choisis.
- [x] **M74-C** · Tester deux résistances en série puis ajouter une bobine en dérivation, vérifier un nom unique près du nœud.

### mimosa v75 — ALI et électronique analogique

Préparation à partir de v74 · Périmètre `electric`, `circuitsolve`, `mountart`

- [x] **M75-A** · Définir entrées, sortie, alimentations et modes de fonctionnement.
- [x] **M75-B** · Proposer représentations européennes, inverseur, suiveur, comparateur et Schmitt.
- [x] **M75-C** · Contrôler signes après miroir et ne pas imposer l’égalité des entrées en saturation.

### mimosa v76 — Bibliothèque électrique de prépa

Préparation à partir de v75 · Périmètre `mountlibrary`, `circuits`, `templates`

- [x] **M76-A** · Classer continu, transitoire, filtres, oscillateurs et instrumentation.
- [x] **M76-B** · Créer exemples RC, RL, RLC, pont, Sallen-Key et acquisition avec commentaires.
- [x] **M76-C** · Vérifier sur chaque montage références, bornes, masse, valeurs éditables et absence de branche accidentellement ouverte.

### mimosa v77 — Résolution symbolique

Préparation à partir de v76 · Périmètre `circuits`, `circuitalgebra`, `circuitsolve`

- [x] **M77-A** · Établir inconnues, hypothèses et référence de potentiel.
- [x] **M77-B** · Expliquer équations et expressions littérales de tensions et intensités, signaler les singularités.
- [x] **M77-C** · Comparer le diviseur à deux résistances au calcul manuel et refuser un réseau flottant indéterminé.

### mimosa v78 — Analyse fréquentielle et temporelle

Préparation à partir de v77 · Périmètre `circuitsolve`, `circuitalgebra`, `workbenchview`

- [x] **M78-A** · Définir entrée, sortie, conditions initiales et domaine de validité.
- [x] **M78-B** · Tracer gain, phase, asymptotes, réponse indicielle et curseurs.
- [x] **M78-C** · Pour un RC passe-bas contrôler le gain à la coupure et la réponse à une constante de temps.

<a id="electricite-avancee"></a>

## Électricité avancée · v78.1 à v78.19

Les suffixes sont des numéros successifs. Les objectifs de catalogue se comptent en références distinctes. Les versions v79 à v100 conservent leurs numéros.

### [mimosa v78.1 — Symboles et styles de schéma](specifications/v78.1.md)

- [x] **M78.1-A** · Conserver les bornes, la rotation et les schémas v78. Définir les variantes européenne et américaine des résistances.
- [x] **M78.1-B** · Régler longueur des dipôles, échelle, épaisseur et position des légendes. Conserver indices mathématiques, annotations horizontales et impression monochrome dans un rendu de type CircuitikZ.
- [x] **M78.1-C** · Insérer un RC, changer la résistance en zigzag, tourner, annuler, recharger puis contrôler les points de connexion et les exports SVG et TikZ.

### [mimosa v78.2 — Câblage intelligent](specifications/v78.2.md)

- [x] **M78.2-A** · Distinguer connexions réelles, superpositions, branches et obstacles. Définir les règles de conservation des dérivations.
- [x] **M78.2-B** · Router autour des composants, éliminer les doublons, aligner et déplacer une branche. Permettre le glisser-déposer sur fil, le remplacement, la conversion série ou parallèle et signaler les courts-circuits.
- [x] **M78.2-C** · Déplacer un pont, remplacer une résistance et vérifier la liste des réseaux. Confirmer tout changement de topologie intentionnel.

### [mimosa v78.3 — Annotations scientifiques](specifications/v78.3.md)

- [x] **M78.3-A** · Associer tensions, courants et potentiels aux références stables. Définir les conventions générateur et récepteur.
- [x] **M78.3-B** · Régler les flèches sur fils et dipôles, colorer les équipotentielles, repérer mailles et potentiels, numéroter et placer les annotations libres sans chevauchement.
- [x] **M78.3-C** · Inverser une mesure, déplacer une branche puis comparer signe, ancre et puissance.

### [mimosa v78.4 — Catalogue de composants](specifications/v78.4.md)

- [x] **M78.4-A** · Inventorier les symboles existants et viser 300 à 500 composants distincts avec provenance, paramètres, équations et limites.
- [x] **M78.4-B** · Classer résistances, capacités, bobines, sources, diodes, transistors, amplificateurs, commutateurs, machines, capteurs, instruments et logique.
- [x] **M78.4-C** · Contrôler chaque fiche, les ports, les alias, les doublons et les modèles effectivement simulables.

### [mimosa v78.5 — Modèles idéaux et réels](specifications/v78.5.md)

- [x] **M78.5-A** · Définir unités, hypothèses et paramètres mesurables. Garder les modèles idéaux par défaut.
- [x] **M78.5-B** · Intégrer tolérances, température, pertes, fuites et parasites, impédances des sources et instruments, gain fini et modèles de diode.
- [x] **M78.5-C** · Retrouver la limite idéale et quantifier la charge d’un diviseur par un voltmètre réel.

### [mimosa v78.6 — Théorèmes de circuits](specifications/v78.6.md)

- [x] **M78.6-A** · Sélectionner deux bornes, la charge et les sources indépendantes ou commandées.
- [x] **M78.6-B** · Dérouler Ohm, Kirchhoff, diviseurs, Millman, Thévenin, Norton, superposition, étoile-triangle, associations et transfert maximal de puissance. Dessiner les équivalents.
- [x] **M78.6-C** · Comparer tension à vide et courant en charge sur un même réseau. Conserver les sources commandées dans le calcul de résistance.

### [mimosa v78.7 — Résolution pédagogique](specifications/v78.7.md)

- [x] **M78.7-A** · Choisir inconnues, hypothèses, méthode et niveau rapide, standard ou détaillé.
- [x] **M78.7-B** · Justifier les équations, substitutions, simplifications, dimensions, valeurs numériques et limites. Exporter une correction LaTeX.
- [x] **M78.7-C** · Vérifier le même résultat et les unités dans les trois niveaux, puis le document exporté.

### [mimosa v78.8 — Équations différentielles](specifications/v78.8.md)

- [x] **M78.8-A** · Déterminer ordre, variable de sortie, continuités et conditions initiales.
- [x] **M78.8-B** · Calculer polynôme caractéristique, racines, pulsation propre, amortissement, qualité, solutions homogène et particulière et constantes.
- [x] **M78.8-C** · Comparer les trois régimes du RLC série et contrôler les conditions à zéro et à l’infini.

### [mimosa v78.9 — Puissances et énergie](specifications/v78.9.md)

- [x] **M78.9-A** · Fixer conventions de signe, valeurs efficaces et domaine sinusoïdal.
- [x] **M78.9-B** · Présenter puissances instantanée, moyenne, active, réactive et apparente, facteur de puissance, effet Joule, stockage L et C et bilan global.
- [x] **M78.9-C** · Contrôler la conservation de l’énergie d’un RC en charge et le bilan complexe d’un RLC.

### [mimosa v78.10 — Simulation temporelle interactive](specifications/v78.10.md)

- [x] **M78.10-A** · Définir pas de temps, erreurs numériques et états initiaux non nuls pour les ordres supérieurs à deux.
- [x] **M78.10-B** · Jouer, suspendre, réinitialiser, modifier vitesse, composants et interrupteurs. Montrer courants, potentiels et charge des condensateurs.
- [x] **M78.10-C** · Tester convergence, continuité et reprise après pause sur un réseau du troisième ordre.

### [mimosa v78.11 — Oscilloscope virtuel](specifications/v78.11.md)

- [x] **M78.11-A** · Définir deux à quatre voies, références, couplages AC, DC et masse, échelles et base de temps.
- [x] **M78.11-B** · Ajouter déclenchement, offsets, curseurs, mode XY, persistance, amplitudes, crête à crête, moyenne, valeur efficace, fréquence, période, phase, temps de montée et rapport cyclique.
- [x] **M78.11-C** · Mesurer deux sinusoïdes en quadrature et un créneau, puis comparer aux paramètres imposés.

### [mimosa v78.12 — GBF et instruments](specifications/v78.12.md)

- [x] **M78.12-A** · Spécifier amplitude, fréquence, phase, offset, rapport cyclique et résistance de sortie.
- [x] **M78.12-B** · Produire sinus, carré, triangle, dent de scie, échelon, impulsion, signal arbitraire, bruit et balayage. Relier multimètre, V, A, Ω, wattmètre, fréquencemètre et analyseur de spectre.
- [x] **M78.12-C** · Contrôler la tension à vide et sous charge, les unités et la répétabilité du bruit avec graine fixe.

### [mimosa v78.13 — Bode avancé](specifications/v78.13.md)

- [x] **M78.13-A** · Factoriser la fonction de transfert, identifier pôles, zéros et forme canonique.
- [x] **M78.13-B** · Identifier passe-bas, passe-haut, passe-bande, réjecteur, passe-tout, intégrateur et dérivateur. Tracer asymptotes par facteur, coupures, pentes, résonance, bande passante, qualité, phase déroulée, superpositions et export.
- [x] **M78.13-C** · Comparer aux résultats analytiques des ordres 1 et 2, puis contrôler les ruptures et les filtres d’ordre supérieur.

### [mimosa v78.14 — Fourier et échantillonnage](specifications/v78.14.md)

- [x] **M78.14-A** · Définir normalisation, fréquence d’échantillonnage et fenêtres.
- [x] **M78.14-B** · Calculer série, coefficients, FFT, spectres d’amplitude, phase et puissance. Reconstruire progressivement, filtrer les harmoniques et illustrer le repliement.
- [x] **M78.14-C** · Comparer les harmoniques impaires d’un carré, contrôler Parseval et une fréquence repliée.

### [mimosa v78.15 — Représentations complexes et stabilité](specifications/v78.15.md)

- [x] **M78.15-A** · Définir boucle ouverte, boucle fermée, sens de parcours et conventions de phase.
- [x] **M78.15-B** · Tracer Fresnel, Nyquist, pôles, zéros et lieu des racines. Calculer marges, critères de stabilité et conditions de Barkhausen.
- [x] **M78.15-C** · Comparer un système stable, un système instable et un cas limite sans conclure sur une marge indéfinie.

### [mimosa v78.16 — ALI intégrés au solveur](specifications/v78.16.md)

- [x] **M78.16-A** · Déduire le régime de chaque ALI du câblage, des rails et des rétroactions.
- [x] **M78.16-B** · Modéliser gain fini, bande et vitesse de balayage. Traiter inverseur, non-inverseur, sommateur, soustracteur, intégrateur, dérivateur, convertisseur, différentiel, instrumentation, Schmitt, relaxation, Wien et Sallen-Key.
- [x] **M78.16-C** · Vérifier écrêtage, seuils et régimes de plusieurs ALI. Signaler les solutions multiples ou incompatibles.

### [mimosa v78.17 — Électronique non linéaire](specifications/v78.17.md)

- [x] **M78.17-A** · Définir modèles, point de repos, tolérance et convergence du solveur.
- [x] **M78.17-B** · Tracer caractéristiques et droites de charge. Étudier redressement simple et double, Graetz, écrêtage, Zener, commutation, amplification et petits signaux.
- [x] **M78.17-C** · Comparer point statique et variation locale, puis vérifier le diagnostic de non-convergence.

### [mimosa v78.18 — Électronique numérique](specifications/v78.18.md)

- [x] **M78.18-A** · Définir niveaux, horloge, propagation et états indéterminés.
- [x] **M78.18-B** · Construire portes, tables de vérité, Boole, Karnaugh, multiplexeurs, décodeurs, bascules, registres, compteurs, CAN, CNA et chronogrammes.
- [x] **M78.18-C** · Vérifier exhaustivement une table combinatoire et la séquence d’un compteur avec remise à zéro.

### [mimosa v78.19 — Banque de 500 circuits](specifications/v78.19.md)

- [ ] **M78.19-A** · Définir identifiants, classes, difficulté, références et dédoublonnage des modèles existants.
- [ ] **M78.19-B** · Fournir par circuit un schéma éditable, principe, hypothèses, équations, exemple, courbes, erreurs classiques, simulation si prise en charge, sources et rapprochements.
- [ ] **M78.19-C** · Rapprocher chaque identifiant de l’inventaire et contrôler connexions, valeurs, références et indépendance des copies.

<a id="unification"></a>

## Unifier Mimosa avant la v78.20

**Ordre de livraison** · Terminer la revue de la [v78.19](reports/v78.19/M78.19-C.md), vérifier la base v78.19.1 et sa sauvegarde, puis valider les 14 étapes ci-dessous. La v78.20 et les v79 à v100 attendent la clôture de l’étape 14. Elles gardent leurs numéros et leurs objectifs.

Les repères U01 à U14 désignent les étapes. M1 à M80 désignent les modifications de ce plan, distinctes des lots historiques comme M78-A. Cocher une étape après validation de son critère et des [contrôles communs](#u-controles). Consigner les résultats dans son rapport.

- [x] [U01 · Préparer sans rien casser](#u1) — M66, M69
- [x] [U02 · Réparer ce qui est cassé](#u2) — M1 à M9
- [ ] [U03 · Une seule liste de mots et de commandes](#u3) — M64, M11, M12, M80
- [ ] [U04 · Un seul style](#u4) — M71 à M73, M23, M49 à M51
- [x] [U05 · Un seul écran](#u5) — M18, M20, M21, M17, M22
- [x] [U06 · Les mêmes menus et une seule recherche](#u6) — M10, M13, M14, M59, M60, M63, M24
- [ ] [U07 · Les mêmes gestes](#u7) — M74, M79, M19, M26 à M28, M30, M31, M29, M48
- [x] [U08 · Un seul projet et un seul historique](#u8) — M76, M16, M75, M32, M54, M57, M58
- [x] [U09 · Une seule bibliothèque](#u9) — M77, M25
- [ ] [U10 · Brancher les ateliers, un par un](#u10) — M37, M36, M38, M39, M40, M35, M34, M33, M41, M78
- [ ] [U11 · Enregistrer, exporter et imprimer pareil partout](#u11) — M53, M55, M56, M52
- [ ] [U12 · Accueillir et aider](#u12) — M15, M61, M62, M68, M70
- [ ] [U13 · Ajouter les outils pour la classe](#u13) — M42 à M46, M47
- [ ] [U14 · Nettoyer et publier](#u14) — M65, M67

**Avancement au 30 décembre 2026** · 50 modifications terminées sur 80 : M1 à M14, M16 à M32, M36 à M38, M48 à M50, M54, M57 à M60, M63, M66, M69, M74 à M77, M79. Six sont commencées : M64, M65, M71, M72, M73, M80.

- U01 est terminée : [licence MIT](LICENSE) choisie par l’auteur, [ressources intégrées](LICENCES-TIERS.md) recensées. Deux ensembles de fiches restent à éclaircir.
- U03 attend la fin de M64 et de M80.
- U04 attend M51 et la fin de M71, M72 et M73.
- U07 : ses dix modifications sont faites. Rapports : [M74](reports/U07/selection.md), [M79](reports/U07/clavier.md), [M19](reports/U07/petite-barre.md), [M26 et M27](reports/U07/poser.md), [M28, M30 et M31](reports/U07/relier-copier-aligner.md), [M29 et M48](reports/U07/messages-et-clavier.md). Avant de la cocher : essayer un vrai Safari et un téléphone.
- U09 est terminée : bibliothèque unique et écran simplifié, [rapport](reports/U09/ecran-simplifie.md), puis [usages, aperçu et comptes](reports/U09/catalogue.md). L’ancien écran reste disponible.
- Contenu de prépa : 84 schémas types, transformations, version R et cartes de révision, [rapport](reports/U09/contenu-prepa.md).
- U08 est terminée : [M76](reports/U08/objets.md), [M75 et M32](reports/U08/historique.md), [M16, M54 et M58](reports/U08/pages.md), [M57](reports/U08/images.md). U10 à U14 ne sont pas commencées, sauf une partie de M65.

Preuves · [U02](reports/U02/), [U03](reports/U03/commandes.md), [U04](reports/U04/), [U06](reports/U06/outils-bulles-raccourcis.md), [U07](reports/U07/selection.md). Safari réel et un téléphone physique restent à essayer. Intégré dans main le 23 décembre 2026 par la [PR nº 154](https://github.com/ForEntasia/mimosa/pull/154) et publié en [v78.19.2](mimosa-v78.19.2.html).

**Découpage des versions** · Commencer M65 dès U03 et le terminer en U14. Réserver U08 à la migration autour de M76. En U10, livrer chaque atelier séparément, y compris ceux regroupés dans M39 et M40. Après M41, consacrer une version distincte à M78. Comparer les essais des cinq élèves après U02 et U10.

[Les 80 modifications](#u-modifications) · [Répartition des commandes](#u-menus) · [Contrôles et décisions](#u-controles)

### L’essentiel

Mimosa deviendra une seule application : le même écran, les mêmes menus, les mêmes mots et les mêmes gestes dans tous les ateliers. Il faut 14 étapes et 80 modifications.

- On repart du début dans le bon ordre, sans tout réécrire. La base prévue est la v78.19.1 réunissant Mimosa et Schémas de physique. Vérifier sa disponibilité et les droits de diffusion avant tout envoi de code.
- Rien n’est supprimé. On déplace, on renomme, on relie et on ajoute.
- On construit d’abord ce qui est commun, puis on y branche les ateliers un par un.
- Prévoir une version par étape, sauf pour U10 qui en demande plusieurs. On ne passe à la suivante que si tous les contrôles sont verts.

La partie 1 donne les étapes dans l’ordre. La partie 2 décrit chaque modification, geste par geste. Les numéros M1 à M80 relient les deux.

#### Point de départ

Mimosa réunit aujourd’hui 12 ateliers qui se sont ajoutés les uns aux autres : 3 en Chimie (Structure, Dessin, Montages) et 9 en Physique (Électricité, Optique, Mécanique, Thermodynamique, Fluides, Ondes et acoustique, Électromagnétisme, Capteurs et mesures, Schémas de cours).

| Ce qui devrait être commun | Ce qu’on trouve dans la v78.19.1 |
| --- | --- |
| Les menus | 9 en Structure, 7 en Dessin, 6 à 8 dans les Montages, avec des noms différents |
| Les commandes | Des listes séparées pour les menus, la barre et la recherche. « Bode » est dans la barre, pas dans la recherche. |
| Les noms | Une même fenêtre porte 4 noms : « Réaction », « Calculateur de réaction », « Bilan et réactif limitant », « Bilan stœchiométrique » |
| L’écran | La feuille prend 43 % de l’écran en Structure, 35 % en Électricité, 29 % en Optique |
| Le style | 133 couleurs, 36 tailles de texte et 19 formes de coins dans la feuille de style |
| Le contenu d’une page | Une pile posée en Électricité apparaît sous la molécule en Structure, mais l’Optique annonce « 0 élément » |
| L’historique | Les schémas de cours ont le leur, séparé de celui de Mimosa |
| Les fichiers | .orbital ou .orbproj selon le contenu |
| Les raccourcis | R pose un cycle en Structure, mais tourne un objet dans les Montages |
| Les préférences | La fenêtre change selon l’atelier |

Mesures de l’audit du 22 décembre 2026 faites sur un écran de 1366 × 768, dans Chromium.

#### Le modèle commun

Chaque atelier remplit le même cadre. Seuls le contenu de la bibliothèque, l’outil principal et les calculs changent.

En haut, le projet, les ateliers, les menus et une ligne d’outils. À gauche, la bibliothèque. Au centre, la feuille. À droite, les réglages de la sélection. En bas, les pages du projet.

#### Les règles qui valent partout

1.  Une chose a un seul nom. Le bouton, le menu et le titre de la fenêtre disent le même mot.
2.  Une commande a une seule place dans les menus. La barre et la recherche ne sont que des chemins plus courts.
3.  Un geste fait toujours la même chose. Cliquer choisit, glisser déplace, double-cliquer modifie, Échap annule.
4.  Un clic a toujours une réponse visible. Si l’action est impossible, Mimosa dit pourquoi.
5.  Une page dit ce qu’elle contient.
6.  Un ancien fichier s’ouvre toujours.

#### Les mots communs

| Mot | Ce qu’il veut dire | Mots remplacés |
| --- | --- | --- |
| Projet | Tout le fichier | document |
| Page | Une feuille du projet | document, dans le menu « Documents » |
| Atelier | L’endroit où l’on travaille | mode, bibliothèque de Physique |
| Bibliothèque | La liste des symboles, à gauche | panneau Symboles |
| Symbole | Une pièce à poser | élément, composant |
| Modèle | Un dessin tout prêt | exemple, étude, montage type |
| Lien | Un trait qui relie deux pièces | liaison, fil, raccord, sauf en chimie où « liaison » reste |
| Calculer | Obtenir un résultat | analyses, extensions, études |
| Ouvrir | Lire un fichier | importer |

Le bouton « Atelier » de Structure, qui ouvre une liste d’outils, devient « Tous les outils » pour ne pas porter le même nom.

### Partie 1 : les 14 étapes pour tout unifier

Les étapes 1 à 4 préparent le terrain. Les étapes 5 à 9 construisent le cadre commun. Les étapes 10 à 14 y font entrer les ateliers, puis publient le tout.

<a id="u1"></a>

#### Étape 1. Préparer sans rien casser

But : pouvoir revenir en arrière à tout moment.

1.  Garde une copie de mimosa-v78.19.1.html et de son fichier de secours .bundle.
2.  Crée une nouvelle version de travail. Ne touche jamais aux anciennes.
3.  Fais la liste de toutes les commandes actuelles : nom, atelier, menu, bouton, raccourci.
4.  Rassemble dix projets témoins : molécule, réaction, dessin, montage de chimie, circuit, optique, mécanique, schéma de cours, projet de plusieurs pages, ancien fichier.
5.  Prends une photo d’écran de chaque atelier, en clair et en sombre.
6.  Fais M66 et M69.

On passe à la suite si les tests sont verts, la liste est complète et les dix projets s’ouvrent.

<a id="u2"></a>

#### Étape 2. Réparer ce qui est cassé

But : ne pas transporter d’anciens défauts dans la nouvelle application.

1.  Fais M1 à M9, un par un.
2.  Après chaque réparation, ajoute un test qui échouait avant et qui réussit après.
3.  Rouvre les dix projets témoins.

On passe à la suite si les neuf défauts ont disparu.

<a id="u3"></a>

#### Étape 3. Une seule liste de mots et de commandes

But : que chaque commande existe à un seul endroit.

1.  Fais M64 : crée la liste unique, à partir de la liste de l’étape 1.
2.  Fais M11 et M12 : donne un seul nom à chaque chose.
3.  Fais M80 : écris tous les textes sur le même ton.
4.  Branche les menus actuels sur cette liste, sans encore les déplacer.
5.  Branche ensuite les barres, puis la recherche.
6.  Compte les commandes : on doit retrouver toutes celles de l’étape 1.

On passe à la suite si renommer une commande dans la liste la renomme partout.

<a id="u4"></a>

#### Étape 4. Un seul style

But : que tous les ateliers aient l’air d’appartenir à la même application.

1.  Fais M71 et M72 : peu de couleurs, peu de tailles, les mêmes coins.
2.  Fais M73 : une seule forme de fenêtre.
3.  Fais M23 : une image différente pour chaque action.
4.  Fais M49, M50 et M51 : textes lisibles, boutons assez grands, couleurs accompagnées d’un signe.
5.  Compare avec les photos d’écran de l’étape 1.

On passe à la suite si rien n’est illisible, en clair comme en sombre.

<a id="u5"></a>

#### Étape 5. Un seul écran

But : mettre la feuille au centre, avec tout le reste toujours à la même place.

1.  Construis le cadre vide du modèle commun : projet, ateliers, menus, outils, bibliothèque, feuille, panneau, pages.
2.  Fais M18 : une seule ligne d’outils.
3.  Fais M20 et M21 : le panneau de droite.
4.  Fais M17 : les onglets des matières.
5.  Fais M22 : le téléphone.
6.  Essaie le cadre avec un seul atelier, l’Optique. C’est celui où la feuille est la plus petite.

On passe à la suite si la feuille prend au moins 50 % de l’écran en Optique.

<a id="u6"></a>

#### Étape 6. Les mêmes menus et une seule recherche

But : trouver n’importe quelle commande sans connaître son atelier.

1.  Fais M10 avec le tableau « Où va chaque commande ».
2.  Fais M13 et M14 : la recherche.
3.  Fais M59 et M60 : les bulles et les raccourcis.
4.  Fais M63 : une seule fenêtre de préférences.
5.  Fais M24 : le choix Simple ou Complet.

On passe à la suite si les huit menus ne bougent plus d’un atelier à l’autre et si « bode » se trouve depuis la Chimie.

<a id="u7"></a>

#### Étape 7. Les mêmes gestes

But : apprendre une fois, utiliser partout.

1.  Fais M74 et M79 : la même sélection et un seul gardien du clavier.
2.  Fais M19 : la petite barre près de l’objet.
3.  Fais M26, M27 et M28 : poser et relier.
4.  Fais M30 et M31 : copier, coller, aligner.
5.  Fais M29 : les messages.
6.  Fais M48 : tout faire au clavier.

On passe à la suite si choisir, déplacer, copier, tourner et supprimer se font pareil dans les 12 ateliers.

<a id="u8"></a>

#### Étape 8. Un seul projet et un seul historique

But : que tout le travail soit dans le même fichier, avec un seul bouton Annuler.

C’est l’étape la plus délicate. Fais-la seule, sans autre changement dans la même version.

1.  Fais M76 : décris tous les objets avec les mêmes informations de base.
2.  Fais M16 : chaque page dit ce qu’elle contient.
3.  Fais M75 et M32 : un seul historique.
4.  Fais M54 : un seul type de fichier.
5.  Fais M57 : plus de place, avec une copie de l’ancien travail.
6.  Fais M58 : les vignettes des pages.
7.  Ouvre les dix projets témoins, enregistre-les, rouvre-les et compare chaque objet.

On passe à la suite si les dix projets sont identiques avant et après.

<a id="u9"></a>

#### Étape 9. Une seule bibliothèque

But : chercher un modèle au même endroit, quelle que soit la matière.

1.  Fais M77 : réunis molécules, réactions, montages, études et schémas de cours dans un seul catalogue.
2.  Fais M25 : choisis avec des images.
3.  Compte les modèles avant et après, par matière.

On passe à la suite si aucun modèle ne manque.

<a id="u10"></a>

#### Étape 10. Brancher les ateliers, un par un

But : faire entrer chaque atelier dans le cadre commun. Un atelier = une version.

| Ordre | Atelier | Modification | Pourquoi à ce moment |
| --- | --- | --- | --- |
| 1 | Optique | M37 | Déjà commencé à l’étape 5 |
| 2 | Électricité | M36 | Le plus riche ; il valide le cadre |
| 3 | Mécanique | M38 | Son panneau à onglets existe déjà |
| 4 | Thermodynamique et Fluides | M39 | Même fonctionnement entre eux |
| 5 | Ondes, Électromagnétisme, Capteurs | M40 | Même fonctionnement entre eux |
| 6 | Montages de chimie | M35 | Même moteur que la Physique |
| 7 | Dessin | M34 | Sert à tous les autres |
| 8 | Structure | M33 | Beaucoup de commandes à déplacer |
| 9 | Schémas de cours | M41, puis M78 | Un éditeur complet à relier en profondeur |

Pour chaque atelier, suivre les six mêmes étapes.

1.  Mets ses symboles dans la bibliothèque commune.
2.  Choisis son outil principal.
3.  Range ses commandes dans les huit menus.
4.  Mets ses réglages dans le panneau de droite.
5.  Range ses calculs dans Calculer.
6.  Coche chaque ancienne commande quand tu l’as retrouvée.

On passe à la suite si toutes les commandes de l’atelier sont cochées.

<a id="u11"></a>

#### Étape 11. Enregistrer, exporter et imprimer pareil partout

1.  Fais M53 : dire où est le travail.
2.  Fais M55 : exporter selon le besoin.
3.  Fais M56 : imprimer depuis partout.
4.  Fais M52 : décrire les schémas.
5.  Essaie chaque export depuis chaque atelier.

On passe à la suite si une page de chaque atelier sort en PNG, SVG et PDF sans rien perdre.

<a id="u12"></a>

#### Étape 12. Accueillir et aider

1.  Fais M15 : la page d’accueil.
2.  Fais M61 et M62 : la visite et la feuille vide.
3.  Fais M68 et M70 : le mode d’emploi et « Quoi de neuf ? ».

On passe à la suite si un élève qui ne connaît pas Mimosa pose et relie deux symboles sans aide.

<a id="u13"></a>

#### Étape 13. Ajouter les outils pour la classe

1.  Montre d’abord les idées M42 à M46 à deux ou trois enseignants.
2.  Garde celles qu’ils utiliseraient vraiment.
3.  Fais-les une par une, dans tous les ateliers à la fois.
4.  Fais M47 : la relecture des formules.

On passe à la suite si un enseignant prépare un sujet et son corrigé dans un seul fichier.

<a id="u14"></a>

#### Étape 14. Nettoyer et publier

1.  Termine M65 : coupe les très gros fichiers. Commence dès l’étape 3, un morceau à chaque version.
2.  Compare la liste des commandes avec celle de l’étape 1. Il ne doit rien manquer.
3.  Teste dans Chromium, Firefox et Safari, sur ordinateur et sur téléphone.
4.  Fais essayer l’application à cinq élèves.
5.  Demande l’accord des autres personnes du projet pour M67.
6.  Écris le rapport, puis publie la nouvelle version.

C’est fini si tous les contrôles de la fin du document sont cochés.

<a id="u-modifications"></a>

### Partie 2 : les 80 modifications

Chaque ligne se fait seule, dans l’ordre des gestes. Les numéros M1 à M70 sont ceux du guide « Améliorer Mimosa, pas à pas » ; M71 à M80 sont propres à l’unification.

#### Réparer (étape 2)

| Modification | Gestes, dans l’ordre | C’est réussi si |
| --- | --- | --- |
| **M1. Rendre « Paramétrer » lisible** | 1) Ouvre Optique en thème sombre. 2) Donne au bouton le vert clair de « Insérer le modèle ». 3) Vérifie tous les boutons importants, en clair et en sombre. | Le mot se lit dans les deux thèmes. |
| **M2. Donner les résultats en nombres** | 1) Garde la formule. 2) Dessous, remplace les lettres par leurs valeurs. 3) Écris le résultat en gras, avec son unité. 4) S’il manque une valeur, dis laquelle. 5) Ajoute « Écrire sur le schéma ». | 10 V, 1 kΩ et 1 kΩ donnent 5 V et 5 mA. |
| **M3. Vérifier les valeurs tapées** | 1) Lis la case quand l’élève la quitte. 2) Accepte « 1,5k », « 10 kohm », « 4k7 ». 3) Réécris proprement. 4) Si tu ne comprends pas, entoure la case et donne un exemple. 5) Laisse passer les lettres seules. | « abc » est signalé ; « 10 kohm » devient « 10 kΩ ». |
| **M4. Expliquer un circuit impossible** | 1) Cherche un court-circuit, un circuit ouvert, une borne en l’air. 2) Nomme l’erreur avec des mots simples. 3) Colorie l’endroit. 4) Propose « Me montrer ». 5) Mets le message savant dans « Détails ». | Un court-circuit est nommé et montré. |
| **M5. Récupérer une page supprimée** | 1) Mets la page dans une corbeille du projet. 2) Affiche « Page supprimée — Annuler ». 3) Ajoute « Remettre » dans la fenêtre Pages. 4) Garde les 10 dernières. | La page revient en un clic. |
| **M6. Expliquer un mauvais fichier** | 1) Regarde le type du fichier. 2) Photo : propose de la poser sur la page. 3) Word ou PDF : dis quels fichiers sont lus. 4) Projet abîmé : dis que le travail actuel n’a pas changé. | Plus aucun message en anglais. |
| **M7. Rouvrir au même endroit** | 1) Note l’atelier avec chaque page. 2) Rouvre-le au démarrage. 3) Remets le zoom. 4) Garde les 20 dernières annulations s’il y a de la place. | Après rechargement, on est au même endroit. |
| **M8. Faire répondre la simulation** | 1) Ouvre toujours la fenêtre. 2) Dis ce qui manque : condensateur ou bobine. 3) Propose « Ajouter un condensateur » et « Voir un exemple ». | Le clic donne toujours une réponse. |
| **M9. Guider quand Mimosa est ouvert deux fois** | 1) Garde la protection actuelle. 2) Écris « Mimosa est déjà ouvert ailleurs ». 3) Propose « Travailler sur une copie » ou « Continuer ici ». | On sait quelle fenêtre garde le travail. |

#### Une seule liste, les mêmes mots (étapes 3 et 6)

| Modification | Gestes, dans l’ordre | C’est réussi si |
| --- | --- | --- |
| **M64. Créer la liste unique des commandes** | 1) Crée un fichier « commandes ». 2) Donne à chacune : nom, mots cousins, image, raccourci, ateliers, condition, action. 3) Fais lire cette liste par les menus, les barres, la recherche, les bulles et l’aide. 4) Teste que chaque commande a un nom et une place. | Une commande s’ajoute à un seul endroit. |
| **M11. Donner un seul nom à chaque chose** | 1) « Bilan de réaction » remplace ses quatre noms. 2) « Étape de mécanisme » remplace « Mécanisme local ». 3) « Vue 3D » remplace « Aperçu spatial » et « Modèles VSEPR ». 4) « Ouvrir » remplace « Importer ». 5) Garde les anciens noms pour la recherche. | Bouton, menu et fenêtre disent le même mot. |
| **M12. Réunir les deux banques de réactions** | 1) Fais une fenêtre « Réactions ». 2) Mets un onglet par banque. 3) Mets une recherche commune au-dessus. 4) Vérifie que tout y est. | On ne devine plus laquelle ouvrir. |
| **M80. Écrire sur le même ton** | 1) Choisis le tutoiement, déjà le plus courant. 2) Remplace « Cliquer pour… » par « Clique pour… ». 3) Fais des phrases courtes. 4) Dis d’abord ce qui se passe, puis quoi faire. | Tous les ateliers parlent pareil. |
| **M10. Mettre les huit mêmes menus partout** | 1) Écris Fichier, Édition, Affichage, Insérer, Modifier, Calculer, Pages, Aide. 2) Suis le tableau « Où va chaque commande ». 3) Limite-toi à 12 lignes par menu et à un seul sous-menu. 4) Retire une étiquette seulement quand son menu est vide. | Les huit mots ne bougent jamais. |
| **M13. Une recherche qui trouve tout** | 1) Lis la liste unique. 2) Ajoute symboles, modèles et préférences. 3) Ignore accents et majuscules. 4) Écris le chemin à côté du nom. 5) Au clic, ouvre le bon atelier. 6) Ferme au premier Échap. | « bode » et « imprimer » se trouvent de partout. |
| **M14. Comprendre les mots familiers** | 1) Ajoute condo, self, ampoule, bécher. 2) Accepte une petite faute. 3) Dis « Trouvé en Optique » quand c’est ailleurs. | « condo » trouve Condensateur. |
| **M59. Une bulle sur chaque bouton** | 1) Écris le nom, l’utilité, le raccourci. 2) Montre-la à la souris et au clavier. | Les 76 boutons des Montages ont leur bulle ; il en manque 57. |
| **M60. Des raccourcis qui ne trompent pas** | 1) Garde les raccourcis actuels. 2) Donne les mêmes aux gestes communs. 3) Montre seulement ceux de l’atelier ouvert. 4) Permets de les changer. | Un geste commun a la même lettre partout. |
| **M63. Une seule fenêtre de préférences** | 1) Fais quatre onglets : Général, Chimie, Dessin, Physique. 2) Ouvre sur l’atelier en cours. 3) Ajoute « Remettre comme au début ». | Chaque réglage a une seule adresse. |
| **M24. Un choix Simple ou Complet** | 1) Ajoute-le dans Affichage. 2) Simple montre les outils courants. 3) La recherche trouve toujours tout. 4) Écris « Voir tous les outils » en bas des menus. | Un débutant voit moins d’outils, sans rien perdre. |

#### Un seul style (étape 4)

| Modification | Gestes, dans l’ordre | C’est réussi si |
| --- | --- | --- |
| **M71. Une seule palette** | 1) Liste les 133 couleurs. 2) Regroupe celles qui se ressemblent. 3) Donne un nom selon l’usage : fond, carte, bord, texte, action, attention, erreur. 4) Remplace chaque couleur par son nom. 5) Garde à part les couleurs des dessins. | L’interface utilise une vingtaine de couleurs nommées. |
| **M72. Les mêmes tailles et les mêmes coins** | 1) Garde six tailles de texte et trois arrondis. 2) Garde des espaces de 4, 8, 16 et 24 pixels. 3) Remplace les autres valeurs par la plus proche. | Un bouton a la même forme partout. |
| **M73. Une seule forme de fenêtre** | 1) Titre en haut, contenu au milieu, boutons en bas à droite. 2) « Fermer » si on regarde, « Annuler » si on modifie. 3) Échap ferme. 4) Préviens avant de perdre une saisie. 5) Garde les calculs ouverts à côté de la feuille. | Toutes les fenêtres s’utilisent pareil. |
| **M23. Une image par action** | 1) Roue dentée pour Préférences. 2) Flèches tournantes pour Transformer. 3) Loupe pour Rechercher. 4) Cherche les autres doublons. | Aucune image n’a deux sens. |
| **M49. Grossir les petits textes** | 1) Mets 12 pixels au minimum. 2) Ajoute normal, grand et très grand. 3) Vérifie qu’aucun mot n’est coupé. | Plus aucun texte sous 12 pixels. |
| **M50. Agrandir les petits boutons** | 1) Donne au moins 24 × 24 pixels. 2) Donne 44 × 44 sur écran tactile. 3) Écarte l’étoile de la carte. | On touche la bonne cible du premier coup. |
| **M51. Ne pas compter que sur la couleur** | 1) Ajoute un trait ou un signe à chaque couleur. 2) Mets un mot dans chaque erreur. 3) Vérifie en noir et blanc. | Un schéma imprimé en gris se comprend. |

#### Un seul écran (étape 5)

| Modification | Gestes, dans l’ordre | C’est réussi si |
| --- | --- | --- |
| **M17. Ranger les onglets de matière** | 1) Garde les neuf noms de Physique. 2) Sur un écran moyen, montre les quatre derniers et « Autres ». 3) Permets d’épingler avec une étoile. | Aucun nom n’est coupé. |
| **M18. Une seule ligne d’outils** | 1) Garde Sélection, Relier, Texte, outil principal, Supprimer. 2) Range le reste dans Insérer, Modifier, Calculer. 3) Mets Rectangle et Lasso sous Sélection. 4) Descends le zoom dans le coin de la feuille. | La feuille prend au moins 50 % de l’écran. |
| **M20. Un panneau de droite qui suit** | 1) Fais deux onglets : Modèles et Propriétés. 2) Déplace Nom, Valeur, Légende et Note dans Propriétés. 3) Ouvre Propriétés quand un objet est choisi. 4) Sur un double-clic, va dans Valeur. | Nommer une pièce demande un double-clic et du texte. |
| **M21. Ranger l’analyse de Structure** | 1) Garde la formule et la masse en haut. 2) Fais quatre tiroirs : Forme et 3D, Électrons, Réactions, Spectres. 3) Range les dix boutons. | Les dix boutons sont là, rangés. |
| **M22. Le téléphone** | 1) Ferme les panneaux au démarrage. 2) Donne toute la largeur à la feuille. 3) Pose quatre boutons en bas : Symboles, Outils, Modèles, Propriétés. 4) Range les menus derrière ☰. 5) Deux doigts pour zoomer. | La feuille prend au moins 60 % de l’écran. |

#### Les mêmes gestes (étape 7)

| Modification | Gestes, dans l’ordre | C’est réussi si |
| --- | --- | --- |
| **M74. Choisir et déplacer pareil** | 1) Clic : choisir. 2) Maj + clic : ajouter. 3) Glisser dans le vide : rectangle. 4) Glisser un objet : déplacer. 5) Double-clic : modifier. 6) Clic droit : le même ordre de commandes partout. | Le geste appris en Chimie marche en Physique. |
| **M79. Un seul gardien du clavier** | 1) Rassemble les écoutes du clavier, aujourd’hui à plusieurs endroits du code. 2) Demande d’abord si l’élève écrit. 3) Puis si une fenêtre est ouverte. 4) Puis quel atelier est actif. 5) Lance alors la commande de la liste unique. | Une touche ne lance jamais deux actions. |
| **M19. Une petite barre près de l’objet** | 1) Un objet : Tourner, Dupliquer, Couleur, Supprimer. 2) Plusieurs : Aligner, Grouper. 3) Un lien : Style, Inverser. 4) Ne cache jamais l’objet. | On agit sans traverser l’écran. |
| **M26. Poser facilement** | 1) Fais suivre le symbole à la souris. 2) Permets de le glisser. 3) Maj le garde en main. 4) R le tourne, Échap le range. 5) Lâché sur un fil, il s’y insère. | Trois résistances se posent en trois clics. |
| **M27. Récents et favoris en premier** | 1) Ouvre ces deux tiroirs. 2) Ferme les autres. 3) Au début, propose huit symboles courants. | Les symboles courants se voient sans défiler. |
| **M28. Relier sans se tromper** | 1) Agrandis la borne au survol. 2) Montre le lien en pointillé. 3) Colorie la borne d’arrivée. 4) Signale un court-circuit. 5) Avec Sélection, ne crée pas de lien sur un simple clic. | Aucun fil ne se crée par accident. |
| **M29. Des messages visibles** | 1) Affiche une bulle près de la feuille. 2) Dis ce qui se passe, puis quoi faire. 3) Garde une erreur jusqu’à sa fermeture. 4) Efface les messages au changement d’atelier. | Aucun clic ne semble sans effet. |
| **M30. Copier et coller partout** | 1) Mets Couper, Copier, Coller, Dupliquer dans tous les ateliers. 2) Colle près de la souris. 3) Entre deux ateliers incompatibles, propose une image. | Ctrl+X, Ctrl+C et Ctrl+V marchent partout. |
| **M31. Des guides pour aligner** | 1) Trace une fine ligne quand deux objets sont en face. 2) Colle doucement. 3) Alt désactive l’aide. | Deux objets s’alignent sans menu. |
| **M48. Tout faire au clavier** | 1) Ajoute « Aller à la feuille ». 2) Un seul Tab pour entrer dans la liste des symboles, un seul pour sortir. 3) Les flèches passent d’une carte à l’autre. 4) F6 change de zone. | La feuille s’atteint en 2 appuis au lieu de 1 027 en Électricité. |

#### Un seul projet et une seule bibliothèque (étapes 8 et 9)

| Modification | Gestes, dans l’ordre | C’est réussi si |
| --- | --- | --- |
| **M76. Décrire tous les objets pareil** | 1) Donne à chaque objet : numéro unique, type, place, angle, taille, couleur, calque, nom, note. 2) Garde à part ce qui est propre à la chimie, aux circuits ou à l’optique. 3) Écris un traducteur pour les anciens objets. 4) Ne jette jamais une information inconnue : garde-la telle quelle. | Un ancien projet revient identique après l’aller-retour. |
| **M16. Dire ce que contient une page** | 1) Donne une étiquette à chaque page. 2) Montre son icône sur l’onglet. 3) Au changement d’atelier, demande « Nouvelle page » ou « Sur cette page ». 4) Signale les pages mélangées. | Rien n’apparaît ni ne disparaît par surprise. |
| **M75. Un seul historique** | 1) Note chaque action dans une même liste, avec sa page. 2) Fais-y entrer les schémas de cours. 3) « Annuler » ramène d’abord à la page concernée. 4) Compte un geste comme une seule action. | Annuler marche pareil partout. |
| **M32. Voir ce qu’on annule** | 1) Au survol, écris « Annuler : poser Pile ». 2) Un clic long ouvre la liste. | On sait ce qu’on va retrouver. |
| **M54. Un seul type de fichier** | 1) Enregistre toujours en .orbproj. 2) Ouvre toujours les .orbital. 3) Garde .orbital dans Exporter. 4) Sépare le nom du projet et le nom de la page. | Un seul type à retenir. |
| **M57. Garder plus de place** | 1) Copie le travail dans la grande réserve du navigateur. 2) Vérifie la copie. 3) Garde l’ancienne pendant une version. 4) Affiche la place utilisée. | Dix photos ne bloquent plus la sauvegarde. |
| **M58. Des vignettes pour les pages** | 1) Montre chaque page en petit. 2) Glisse pour changer l’ordre. 3) Double-clic pour renommer. 4) Clic droit pour dupliquer ou supprimer. | Ranger dix pages prend quelques secondes. |
| **M77. Un seul catalogue** | 1) Rassemble molécules, réactions, montages, études, schémas de cours et « Mes modèles ». 2) Donne à chacun : nom, matière, niveau, type, image, mots cousins. 3) Relie les doublons sans en jeter. 4) Mets « Mes schémas » dans le projet. | On cherche tout au même endroit. |
| **M25. Choisir avec des images** | 1) Remplace la liste de 588 lignes par une grande fenêtre. 2) Mets recherche, familles, vignettes. 3) Ajoute les filtres Dessin, Calcul, TP. 4) Montre l’aperçu, puis « Insérer ». | Un diviseur se trouve en trois gestes. |

#### Chaque atelier dans le cadre commun (étape 10)

| Modification | Gestes, dans l’ordre | C’est réussi si |
| --- | --- | --- |
| **M33. Structure** | 1) Fais deux tiroirs : Cycles et Groupes. 2) Écris le nom entier au survol. 3) Montre les types de liaison seulement avec l’outil Liaison. 4) Range la stéréochimie sous « Stéréo ». 5) Entoure et explique une valence fausse. | L’acide éthanoïque se dessine sans chercher. |
| **M34. Dessin** | 1) Range les seize formes en Traits, Formes, Texte, Tableaux. 2) Mets CCM et gel dans Insérer. 3) Mets les mesures sur photo dans Calculer. 4) Ajoute une légende numérotée. | Une image se légende en moins d’une minute. |
| **M35. Montages de chimie** | 1) Propose cinq départs : titrage, distillation, reflux, filtration, CCM. 2) Montre où les pièces s’emboîtent. 3) Ajoute une liste de points à relire. 4) Ajoute « Légender tout ». | Un reflux légendé est fait en deux minutes. |
| **M36. Électricité** | 1) Mets toutes les études dans Calculer : Lois, Temps, Fréquence, Électronique. 2) Montre d’abord celles qui conviennent. 3) Dis pourquoi une étude est grise. 4) Dessine U et I sur le schéma. 5) Laisse choisir convention générateur ou récepteur. | On va du schéma au résultat chiffré sans changer de vue. |
| **M37. Optique** | 1) Réunis « Construire l’image » et « Paramétrer ». 2) Trace les rayons un par un. 3) Dis si l’image est réelle, droite, agrandie. 4) L’image bouge quand on glisse l’objet. 5) Rappelle le sens positif. | Une lentille se comprend en glissant l’objet. |
| **M38. Mécanique** | 1) Propose quatre étapes : Système, Forces, Repère, Équations. 2) Pose chaque force au bon point. 3) Écris la loi avec les noms du schéma. 4) Laisse dessiner librement. | Le plan incliné a son bilan des forces. |
| **M39. Thermodynamique et Fluides** | 1) Ajoute les flèches Q et W : reçu = positif. 2) Relie la machine à son diagramme. 3) Montre le sens de l’écoulement. 4) Vérifie l’entrée et la sortie des pompes. | Le schéma et la courbe racontent la même histoire. |
| **M40. Ondes, Électromagnétisme, Capteurs** | 1) Ajoute une onde réglable. 2) Rends bien visibles « vers nous » et « vers la feuille ». 3) Propose la chaîne de mesure toute faite. 4) Écris comment brancher chaque appareil. | Chaque atelier a un départ guidé. |
| **M41. Schémas de cours** | 1) Pose l’image dans Dessin en vectoriel. 2) Un double-clic ouvre l’original. 3) Propose « Mettre à jour » quand il change. 4) Mets le schéma dans tous les exports. | Modifier un schéma met à jour la page. |
| **M78. Fondre l’éditeur de schémas dans Mimosa** | 1) Fais-lui lire la liste unique, la palette, le clavier et l’historique communs. 2) Remplace sa bibliothèque et ses réglages par ceux du cadre. 3) Traduis ses objets avec M76. 4) Compare ses 229 modèles un par un. 5) Retire le cadre séparé seulement quand tout est identique. | On ne sent plus qu’il s’agissait d’une autre application. |

#### Enregistrer, exporter, accueillir (étapes 11 et 12)

| Modification | Gestes, dans l’ordre | C’est réussi si |
| --- | --- | --- |
| **M53. Dire où est le travail** | 1) Écris « Gardé dans ce navigateur à 14 h 32 ». 2) Écris la date du dernier fichier. 3) Rappelle une fois d’enregistrer un fichier. 4) Préviens avant fermeture si la sauvegarde a échoué. | L’élève sait où est son travail. |
| **M55. Exporter selon le besoin** | 1) Demande « Pour quoi faire ? ». 2) Propose Document, Papier, LibreOffice, Mimosa. 3) Montre l’aperçu. 4) Ajoute « Copier l’image ». 5) Mets le reste sous « Plus d’options ». | Mettre un schéma dans un devoir demande deux clics. |
| **M56. Imprimer depuis partout** | 1) Mets « Imprimer » dans chaque menu Fichier. 2) Fais répondre Ctrl+P pareil. 3) Montre les marges. 4) Préviens si un objet dépasse. | Rien n’est coupé sans avertissement. |
| **M52. Décrire les schémas** | 1) Écris une description automatique. 2) Laisse l’élève la corriger. 3) Mets-la dans les exports SVG et PDF. | Un lecteur d’écran dit ce que montre le schéma. |
| **M15. Une page d’accueil** | 1) Demande « Que veux-tu faire ? ». 2) Propose Molécule, Montage, Schéma de physique, Dessin libre. 3) Montre les trois derniers projets. 4) Range l’aspirine dans les exemples. | Un nouvel élève commence en un clic. |
| **M61. Une visite en cinq étapes** | 1) Choisir. 2) Poser. 3) Relier. 4) Donner une valeur. 5) Exporter. Éclaire chaque fois le vrai bouton et laisse « Passer ». | La visite se termine en trois minutes. |
| **M62. Une feuille vide qui parle** | 1) Écris au centre « Choisis un symbole ou pars d’un modèle ». 2) Fais disparaître le texte au premier objet. 3) Ne l’imprime jamais. | Personne ne reste bloqué. |
| **M68. Un vrai mode d’emploi** | 1) Écris une page d’accueil courte sur GitHub. 2) Déplace l’histoire dans le journal des versions. 3) Fais un guide élève et un guide enseignant. | On comprend le projet en deux minutes. |
| **M70. « Quoi de neuf ? »** | 1) Écris cinq phrases au plus. 2) Range en Nouveau, Amélioré, Réparé. 3) Montre-le une fois après la mise à jour. | L’élève voit ce qui a changé. |

#### La classe (étape 13)

Ce sont des idées à confirmer avec des enseignants, pas des défauts constatés, sauf M47.

| Modification | Gestes, dans l’ordre | C’est réussi si |
| --- | --- | --- |
| **M42. Un corrigé partout** | 1) Permets de marquer un objet « Corrigé ». 2) Un bouton montre ou cache tout. 3) À l’export, demande Sujet, Corrigé ou les deux. | Un fichier donne le sujet et le corrigé. |
| **M43. Un mode Exercice** | 1) L’enseignant verrouille ce qu’il veut. 2) Il écrit la consigne et deux indices. 3) « Vérifier » dit ce qui est juste sans donner la réponse. | L’exercice marche sans connexion. |
| **M44. Construire pas à pas** | 1) Donne un numéro d’étape aux objets. 2) Ajoute Précédent et Suivant. 3) Exporte une page par étape. | Un circuit se présente en cinq étapes. |
| **M45. Un mode Projection** | 1) Renomme « Vue propre ». 2) Agrandis traits et textes. 3) Ajoute un pointeur. 4) Rappelle qu’Échap fait sortir. | Le schéma se lit du fond de la salle. |
| **M46. Des fiches de TP** | 1) Garde un plan : But, Matériel, Montage, Mesures, Exploitation, Conclusion. 2) Remplis le matériel depuis le schéma. 3) Prépare le tableau de mesures. | Un TP tient sur une ou deux pages. |
| **M47. Faire relire les formules** | 1) Fais une liste par matière. 2) Donne-la à un enseignant. 3) Note : juste, à corriger, à préciser. 4) Affiche « Relu » ou « Pas encore relu ». | On sait quelles fiches sont fiables. |

#### Les coulisses (étapes 1 et 14)

| Modification | Gestes, dans l’ordre | C’est réussi si |
| --- | --- | --- |
| **M66. Tester tout seul** | 1) Lance les 502 tests à chaque envoi sur GitHub. 2) Ajoute les parcours dans Chromium, Firefox et WebKit. 3) Ajoute le test « aucune commande n’a disparu ». | Chaque envoi est vert ou rouge. |
| **M69. Choisir une licence** | 1) Décide ce que les autres peuvent faire. 2) Vérifie les droits des données et des dessins. 3) Demande l’accord des auteurs. 4) Ajoute le fichier. | La règle de partage est écrite. |
| **M65. Couper les très gros fichiers** | 1) Sors un morceau à la fois : menus, fichiers, fenêtres, pages. 2) Lance les tests après chaque morceau. 3) Ne change aucun comportement en même temps. | Chaque fichier a un seul rôle. |
| **M67. Alléger le dépôt** | 1) Demande d’abord l’accord du projet. 2) Publie les 63 versions dans « Releases ». 3) Vérifie que chaque copie est identique. 4) Garde ensuite les trois dernières à la racine. | Toutes les versions restent disponibles. |

<a id="u-menus"></a>

### Où va chaque commande

Chaque commande actuelle va dans un des huit menus. Celle qui manque à ce tableau reste à sa place jusqu’à ce qu’on lui en trouve une.

| Menu | Partout | En plus, selon l’atelier |
| --- | --- | --- |
| Fichier | Nouveau, Ouvrir, Enregistrer, Enregistrer une copie, Exporter, Versions, Format de page, Imprimer | Structure : équation Math ou LaTeX, fiche d’analyse. Montages : SVG. Mécanique : TikZ. Schémas de cours : TikZ, CircuiTikZ. |
| Édition | Annuler, Rétablir, Couper, Copier, Coller, Dupliquer, Supprimer, Gomme, Sélectionner, Rechercher | Structure : copie en format chimique, sélection par sous-structure, réactifs, produits. Montages : système relié. |
| Affichage | Cadrer, Zoom, Grille, Accrochage, Guide de page, Panneaux, Noir et blanc, Thème, Projection, Simple ou Complet, Préférences | Structure : représentation, doublets, R/S et E/Z. Électricité : réseaux. |
| Insérer | Symbole, Lien, Texte, Légende, Image, Modèle, Schéma de cours | Structure : tracés, cycles, groupements, doublets, charges, flèches, peptide, polymère, SMILES, tableau périodique. Dessin : formes, CCM, gel. Électricité : jonction. Optique : axe, rayon, faisceau. Mécanique : force, liaison. |
| Modifier | Tourner, Retourner, Aligner, Répartir, Grouper, Avant, Arrière, Calques, Style | Structure : fusion, nettoyage, hydrogènes, abréviations, numérotation, rôle, coordonnées XYZ. Dessin : nœuds, polyligne. Montages : détacher, câblage, numéroter les nœuds. |
| Calculer | Mesurer, Vérifier, Résultats et hypothèses, Exporter les données | Structure : propriétés, 3D, électrons, stéréochimie, réactions, spectres, laboratoire. Électricité : U et I, lois, temps, fréquence, puissances, électronique, instruments. Optique : image, études, diffraction. |
| Pages | Nouvelle, Dupliquer, Renommer, Précédente, Suivante, Aller à, Organiser, Corbeille | Le contenu du menu « Documents » |
| Aide | Visite, Raccourcis, Rechercher une commande, Quoi de neuf, Derniers messages, Références, À propos | L’aide de l’atelier ouvert |

Les anciens menus « Outils », « Modèles », « Options », « Documents », « Extensions », « Objets », « Montage », « Électricité », « Optique » et « Schémas de cours » disparaissent comme étiquettes. Leur contenu, lui, est entièrement déplacé.

<a id="u-controles"></a>

### Contrôles, décisions et limites

#### À cocher avant de publier chaque étape

- [ ] Tous les tests sont verts.
- [ ] Aucune commande de la liste de départ ne manque.
- [ ] Les dix projets témoins s’ouvrent et reviennent identiques.
- [ ] Tout est lisible en clair et en sombre.
- [ ] L’application marche sans connexion, dans un seul fichier.
- [ ] Elle marche dans Chromium, Firefox et Safari.
- [ ] Elle marche sur téléphone et au clavier.
- [ ] Le journal des versions dit ce qui a changé.

Si une case reste vide, ne publie pas. Si quelque chose casse, reprends la version précédente.

#### Les missions à donner à cinq élèves

Ne les aide pas. Note le temps, les erreurs et les endroits où ils cherchent.

1.  Dessine l’acide éthanoïque et donne sa masse molaire.
2.  Fais un diviseur avec 10 V, 1 kΩ et 1 kΩ, puis donne la tension de sortie.
3.  Construis l’image d’un objet par une lentille convergente.
4.  Fais un chauffage à reflux légendé.
5.  Mets un schéma dans un document.
6.  Ferme Mimosa, rouvre-le et retrouve ton travail.

Fais ces missions après l’étape 2, puis après l’étape 10, et compare.

#### Ce qu’il faut décider

| Question | Conseil | À décider avant |
| --- | --- | --- |
| Qui donne l’accès en écriture au dépôt ForEntasia/mimosa ? | Le propriétaire du dépôt | L’étape 1, pour les tests automatiques |
| Le code de Schémas de physique, aujourd’hui privé, peut-il devenir public ? | Le confirmer clairement : Mimosa est public | Le premier envoi |
| Quelle licence choisir ? | En parler avec les autres auteurs | La fin de l’étape 1 |
| Le mode Simple est-il activé au premier lancement ? | Oui, avec « Voir tous les outils » bien visible | L’étape 6 |
| Quels outils pour la classe faut-il garder ? | Demander à deux ou trois enseignants | L’étape 13 |

#### Limites

- L’audit a été fait dans Chromium, sans élève ni enseignant.
- Toutes les fenêtres de calcul n’ont pas été ouvertes et toutes les formules n’ont pas été vérifiées.
- Les constats viennent d’essais réels. Les solutions sont des propositions à confirmer par l’usage.
- M76 et M78 sont les plus risquées : elles touchent aux fichiers et à l’éditeur de schémas. Chacune demande sa propre version.

<a id="phase-78-20"></a>

## Reprise de l’électricité avancée après U14

### [mimosa v78.20 — Laboratoire virtuel et audit](specifications/v78.20.md)

- [ ] **M78.20-A** · Définir fiches de TP, acquisition, bruit, incertitudes et protocole d’audit des 500 montages.
- [ ] **M78.20-B** · Comparer mesures et théorie, effectuer régressions linéaires et non linéaires, générer des comptes rendus, exporter CSV, SVG, PDF, LaTeX et CircuitikZ, importer et exporter le sous-ensemble SPICE documenté.
- [ ] **M78.20-C** · Publier une matrice des 500 circuits avec unités, signes, résultats, écarts, aller-retour SPICE et limites. Signaler tout modèle non pris en charge.

<a id="phase-79"></a>

## Optique

### mimosa v79 — Banc optique

Préparation à partir de v54 · Périmètre `optics`, `opticsview`, `opticcatalog`

- [ ] **M79-A** · Uniformiser axe orienté, origine, échelle, conventions de signe et unités.
- [ ] **M79-B** · Aligner lentilles, écrans et miroirs, éditer focale ou vergence.
- [ ] **M79-C** · Déplacer une lentille et vérifier axe, foyers, réciprocité focale/vergence et cas afocal.

### mimosa v80 — Tracé des rayons

Préparation à partir de v79 · Périmètre `optics`, `opticsview`

- [ ] **M80-A** · Définir ordre des intersections et limites d’ouverture.
- [ ] **M80-B** · Tracer réflexion, réfraction, prolongements virtuels et arrêts aux obstacles.
- [ ] **M80-C** · Comparer incidence normale, miroir incliné et réflexion totale, éviter les boucles entre miroirs.

### mimosa v81 — Formation des images et instruments

Préparation à partir de v80 · Périmètre `optics`, `mountlibrary`

- [ ] **M81-A** · Définir conjugaison, grandissement et image à l’infini.
- [ ] **M81-B** · Construire rayons principaux, images intermédiaires, loupe, microscope et lunette.
- [ ] **M81-C** · Déplacer l’objet de part et d’autre du foyer, contrôler le changement réel/virtuel et le cas limite.

### mimosa v82 — Interférences

Préparation à partir de v81 · Périmètre `optics`, `opticsview`, `workbench`

- [ ] **M82-A** · Définir chemins optiques, cohérence, phase et conventions d’écran.
- [ ] **M82-B** · Proposer Young et Michelson avec figures et annotations distinctes du montage.
- [ ] **M82-C** · Vérifier la variation d’interfrange en doublant la distance écran et la cohérence des unités.

### mimosa v83 — Diffraction

Préparation à partir de v82 · Périmètre `optics`, `opticsview`

- [ ] **M83-A** · Isoler ouverture, longueur d’onde, distance, échantillonnage et domaine de Fraunhofer.
- [ ] **M83-B** · Relier fente, trou et réseau à leur profil, normaliser le maximum et traiter le centre.
- [ ] **M83-C** · Tester intensité finie à zéro, symétrie et déplacement du premier minimum lorsque la fente double.

### mimosa v84 — Polarisation

Préparation à partir de v83 · Périmètre `optics`, `opticsview`, `mountlibrary`

- [ ] **M84-A** · Définir orientation des axes, état incident et déphasage.
- [ ] **M84-B** · Éditer polariseurs, analyseurs, lames retardatrices et ellipse de polarisation.
- [ ] **M84-C** · Contrôler axes parallèles, croisés et à 45° pour une entrée linéaire et des polariseurs idéaux.

<a id="phase-85"></a>

## Mécanique

### mimosa v85 — Objets mécaniques et supports

Préparation à partir de v54 · Périmètre `mechanics`, `mountview`, `mountselection`

- [ ] **M85-A** · Définir origine locale, G distinct du centre, surface matérielle et contact.
- [ ] **M85-B** · Aligner bloc, roue et chariot sur un plan réglable, montrer tangente et normale.
- [ ] **M85-C** · Changer la pente avec le bloc attaché, conserver poids vertical et normale perpendiculaire.

### mimosa v86 — Ressorts, amortisseurs et poulies

Préparation à partir de v85 · Périmètre `mechanics`, `mounts`, `mountview`

- [ ] **M86-A** · Définir extrémités, spires, piston, rayons et côté d’enroulement.
- [ ] **M86-B** · Adapter la longueur graphique et relier les poulies par tangentes et arcs.
- [ ] **M86-C** · Déplacer chaque masse d’Atwood puis la poulie, vérifier les tangences et gérer les cas impossibles.

### mimosa v87 — Pendules et systèmes oscillants

Préparation à partir de v86 · Périmètre `mechanics`, `mountlibrary`

- [ ] **M87-A** · Paramétrer pivot, masse, longueur graphique et positions manuelles.
- [ ] **M87-B** · Assembler pendules simple, double et élastique, ressorts couplés et amortisseur.
- [ ] **M87-C** · Modifier θ à longueur verrouillée, vérifier l’arc et les attaches sans calcul temporel.

### mimosa v88 — Forces et bilans

Préparation à partir de v87 · Périmètre `mechanics`, `mounteditor`

- [ ] **M88-A** · Distinguer vecteurs libres et liés au document, au solide ou au support.
- [ ] **M88-B** · Isoler un corps, projeter, construire un polygone et associer deux actions réciproques.
- [ ] **M88-C** · Vérifier la décomposition dans un repère incliné, aucune force ajoutée implicitement.

### mimosa v89 — Repères et trajectoires

Préparation à partir de v88 · Périmètre `mechanics`, `geometry`, `mountview`

- [ ] **M89-A** · Paramétrer courbes et repères cartésien, polaire, cylindrique, sphérique et Frenet.
- [ ] **M89-B** · Contraindre un point mobile, tracer tangente et normale principale si définies.
- [ ] **M89-C** · Sur cercle vérifier orthogonalité et orientation vers le centre, traiter droite et point singulier.

### mimosa v90 — Mécanique du solide et mécanique céleste

Préparation à partir de v89 · Périmètre `mechanics`, `mountlibrary`, `mountview`

- [ ] **M90-A** · Distinguer géométrie des liaisons, axes, torseurs manuels et éléments différentiels.
- [ ] **M90-B** · Construire engrenages, roulement, ellipse à foyers, secteur balayé et schémas de choc.
- [ ] **M90-C** · Contrôler le contact des roues et les foyers après redimensionnement, aucun calcul dynamique.

<a id="phase-91"></a>

## Outils transversaux et stabilisation

### mimosa v91 — Graphiques scientifiques

Préparation à partir de v54 · Périmètre `workbench`, `workbenchview`, `reporting`

- [ ] **M91-A** · Définir séries, axes, dimensions, légendes et transformations.
- [ ] **M91-B** · Tracer courbes, points, barres d’erreur et échelles logarithmiques.
- [ ] **M91-C** · Superposer deux séries, conserver les unités en SVG et signaler les valeurs non positives en log.

### mimosa v92 — Données expérimentales

Préparation à partir de v91 · Périmètre `formats`, `workbench`

- [ ] **M92-A** · Prévisualiser séparateurs, virgules décimales, colonnes et valeurs manquantes.
- [ ] **M92-B** · Importer CSV et TSV, garder les données originales et tracer les transformations.
- [ ] **M92-C** · Réexporter un jeu français avec cellule vide et vérifier les valeurs après réimport.

### mimosa v93 — Bibliothèques personnelles

Préparation à partir de v92 · Périmètre `project`, `mountselection`, `mountlibrary`

- [ ] **M93-A** · Spécifier format versionné, catégories et collisions de noms.
- [ ] **M93-B** · Enregistrer et réinsérer objets et systèmes avec provenance et connexions internes.
- [ ] **M93-C** · Insérer deux fois un même montage dans un autre document et modifier indépendamment les clones.

### mimosa v94 — Cahier scientifique

Préparation à partir de v93 · Périmètre `project`, `reporting`, `app`

- [ ] **M94-A** · Organiser pages, sections, figures et références croisées.
- [ ] **M94-B** · Mélanger schémas, tableaux, texte et résultats avec numérotation.
- [ ] **M94-C** · Réordonner les pages, contrôler renvois et recharger un ancien projet.

### mimosa v95 — Mode exercices et corrections

Préparation à partir de v94 · Périmètre `project`, `reporting`

- [ ] **M95-A** · Distinguer énoncé, indices, réponse et correction.
- [ ] **M95-B** · Offrir affichage progressif et exports séparés professeur/élève.
- [ ] **M95-C** · Vérifier que le fichier élève ne contient pas la correction cachée dans ses métadonnées.

### mimosa v96 — Exportation professionnelle

Préparation à partir de v95 · Périmètre `formats`, `reporting`, `render`

- [ ] **M96-A** · Définir cadre page, groupe, calque ou sélection et fond.
- [ ] **M96-B** · Normaliser épaisseurs, marges, monochrome, SVG, PNG et impression PDF.
- [ ] **M96-C** · Comparer une sélection et la page, aucun guide ni texte rogné, SVG vectoriel.

### mimosa v97 — Intégration LibreOffice

Préparation à partir de v96 · Périmètre `opendocument`, `formats`

- [ ] **M97-A** · Associer primitives et styles au format ODF, décrire les replis.
- [ ] **M97-B** · Préserver objets modifiables dans Draw et insertion dans Writer, étudier séparément la faisabilité OLE.
- [ ] **M97-C** · Ouvrir ODG et ODT dans LibreOffice, déplacer une seule forme, sauvegarder et rouvrir les indices.

### mimosa v98 — Optimisation générale

Préparation à partir de v97 · Périmètre `app`, `render`, `mountview`

- [ ] **M98-A** · Fixer jeux de référence petits, denses et multipages, mesurer latence et mémoire.
- [ ] **M98-B** · Limiter recalculs et rafraîchissements inutiles, nettoyer écouteurs et caches.
- [ ] **M98-C** · Comparer médiane et p95 sur la même machine, répéter ouverture/fermeture et vérifier le rendu.

### mimosa v99 — Audit scientifique et graphique

Préparation à partir de v98 · Périmètre `test`, `docs`, `data`

- [ ] **M99-A** · Établir une matrice par atelier, hypothèse, référence, navigateur et licence.
- [ ] **M99-B** · Comparer aux cas témoins, classer les anomalies et ajouter une régression par correction.
- [ ] **M99-C** · Publier résultats et écarts résiduels, traiter toute perte de données ou erreur scientifique bloquante.

### mimosa v100 — Première grande version stabilisée

Préparation à partir de v99 · Périmètre `dist`, `scripts`, `test`, `docs`

- [ ] **M100-A** · Geler les ajouts et rejouer les parcours complets depuis un clone propre.
- [ ] **M100-B** · Vérifier compatibilité, documentation, archives, empreintes et procédure de retour arrière.
- [ ] **M100-C** · Deux relectures indépendantes, zéro bloquant ouvert, autonome reproductible et dossier de validation publié.

## Reprise v44 · Découpage de l’interface

| Responsable du lot | Livrable attendu | Risque à surveiller |
|---|---|---|
| M44-A | Matrice des commandes des trois ateliers de chimie et huit branches de physique. Captures clair/sombre et dimensions des deux SVG à 1366 × 768 et 1920 × 1080 | Commandes dynamiques absentes au démarrage |
| M44-B | En-tête compact, domaines puis sous-domaines, menus et actions génériques, rangée métier. Panneaux repliables avec recherche et miniatures lisibles | Conserver identifiants DOM, raccourcis, accès clavier et présélections |
| M44-C | Vérifier aussi 1024 × 768 et fenêtre étroite. Mesurer la feuille à panneau identique, tester toutes les commandes et comparer captures avant/après | Menus rognés, zoom décalé, boutons masqués, texte sélectionné au lieu des objets |

Ne pas anticiper le menu contextuel v45 ou le nouvel inspecteur v46 pendant le changement de disposition. En cas de conflit, conserver le comportement v43 et consigner le choix dans DECISIONS.md.
