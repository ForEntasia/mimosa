# Mimosa · Feuille de route v44 à v100

[Procédure de reprise](REPRISE.md) · [Prompt pour une IA](PROMPT-REPRISE.md) · [Spécifications par version](specifications/README.md) · [Contrats communs](specifications/COMMUN.md)

**Versions intégrées jusqu’à la v78.18. [Électronique numérique](reports/v78.18/M78.18-C.md). [Électronique non linéaire](reports/v78.17/M78.17-C.md). [ALI intégrés au solveur](reports/v78.16/M78.16-C.md). [Plans complexes et stabilité](reports/v78.15/M78.15-C.md). [Fourier et échantillonnage](reports/v78.14/M78.14-C.md). [Bode avancé](reports/v78.13/M78.13-C.md). [GBF et instruments](reports/v78.12/M78.12-C.md). [Oscilloscope](reports/v78.11/M78.11-C.md). [Annotations scientifiques](reports/v78.3/M78.3-C.md). [Câblage intelligent](reports/v78.2/M78.2-C.md). [Styles électriques](reports/v78.1/M78.1-C.md). [Contrôles électricité et chimie](reports/v78/M78-C.md). [Recette v68](reports/v68/M68-C-codex.md). [Recette v67](reports/v67/M67-C-codex.md). [Recette v66](reports/v66/M66-C-codex.md). [Recette v65](reports/v65/M65-C-codex.md). [Recette v62](reports/v62/M62-C-codex.md). [Recette v61](reports/v61/M61-C-codex.md). [Recette v60](reports/v60/M60-C-codex.md). [Recette v59](reports/v59/M59-C-codex.md). [Recette v58](reports/v58/M58-C-codex.md). [Recette v57](reports/v57/M57-C-codex.md). [Recette v56](reports/v56/M56-C-codex.md). Voir les rapports [v53](reports/v53/M53-C-codex.md), [v54](reports/v54/M54-C-codex.md) et [v55](reports/v55/M55-C-codex.md).** Voir [la recette v46](reports/v46/M46-C-recette.md) et [la recette v47](reports/v47/M47-C-codex.md). Les titres et l’ordre reprennent le plan produit. Les lots, dépendances techniques et scénarios ci-dessous sont une proposition de mise en œuvre. Certains outils existent déjà en partie. Commencer par constater le comportement et documenter les écarts.

[État](STATUS.json) · [Tâches](TASKS.json) · [Règles](AGENTS.md) · [Rapports](reports/)

## Organisation

Chaque version est intégrée dans l’ordre numérique. Les dépendances ci-dessous désignent les prérequis fonctionnels pour préparer des travaux indépendants. Après ouverture d’une version, A définit les contrats et les cas témoins, B implémente après A, C peut préparer les tests en parallèle et clôture après B. Relier chaque identifiant à une issue et un rapport. Les chemins indiqués sont des pistes à vérifier, les modules JavaScript courts se trouvent sous dist/.

Chaque lot C comprend aussi annulation, sauvegarde et réouverture, contrôle hors connexion et régression de la version précédente. Une case se coche après intégration des preuves. Ne publier aucun résultat scientifique hors du domaine documenté.

## Sommaire

- [v44 · Interface et documents](#phase-44)
- [v50 · Moteur graphique](#phase-50)
- [v55 · Chimie moléculaire](#phase-55)
- [v63 · Analyses et chimie physique](#phase-63)
- [v69 · Laboratoire](#phase-69)
- [v73 · Électricité](#phase-73)
- [v78.1 à v78.20 · Électricité avancée](#electricite-avancee)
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

## Électricité avancée · v78.1 à v78.20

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
