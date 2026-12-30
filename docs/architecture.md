# Architecture

Ce document décrit l’organisation actuelle. Les raisons des choix sont dans les [décisions](decisions/), les défauts connus dans l’[audit](audit.md).

## Point d’entrée et construction

Les sources éditables sont dans **dist/**. index.html fournit les contrôles et les deux surfaces SVG. app.js orchestre l’état, les événements, les menus et le rendu. refreshWorkspace bascule les ateliers. style.css gère les thèmes et dimensions, icons.js les pictogrammes. Pour travailler sur les modules, lancer `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist` et ouvrir http://127.0.0.1:8000/.

scripts/offline.py lit les modules dans un ordre explicite, transforme leurs imports et exports nommés, rassemble scripts et styles et écrit le HTML. Ajouter tout nouveau module avant ses consommateurs et respecter la syntaxe reconnue par le script. Tester les deux modes. Modifier le HTML produit directement perdrait les changements au prochain assemblage.

## Fenêtre et navigation

`index.html` contient la fenêtre : titre, menus, barre générale, choix d’atelier, options de l’outil, feuille, ligne d’état. `ecran.js` ajoute la bibliothèque et la colonne d’outils simplifiée, et choisit l’écran de chaque atelier. `ateliers.js` gère le choix d’atelier et les favoris, `panneaux.js` les largeurs.

Un menu se construit en trois temps : `menusFor` (`app.js`) liste les commandes d’un atelier, `navigation.js` les range d’après `registre.js`, `commandes.js` les affiche et les rend trouvables par Ctrl+K. Pour ajouter une commande, lui donner une clé dans `registre.js`.

`refreshWorkspace` applique l’atelier actif, `syncPanels` l’ouverture des panneaux. Les icônes sont produites par `scripts/icones.mjs` depuis `data/interface/`.

## Cycle d’une modification

1. project.js construit un projet orbital-project version 1 avec pages identifiées, format, orientation, marge et document par page. validateProject contrôle notamment la limite de 40 pages. model.js fournit blank, uid, atom, bond, item, validateDoc et graph. Une liaison référence des identifiants, jamais des positions dans un tableau.
2. L’outil interprète le pointeur dans les coordonnées de la feuille. canvascontrols.js mutualise bindCanvasZoom et snapRotation. Le survol et l’aperçu restent temporaires. La sélection est un ensemble d’identifiants. select étend les abréviations et invalide le cache d’analyse.
3. Dans app.js, commit(operation) clone le document, exécute la mutation, réconcilie les abréviations et synchronise les ancres. Sur exception il restaure la page et propage l’erreur. Sinon il enregistre l’état précédent et appelle changed. undo échange les piles et vide la sélection. Un glissement doit faire une seule opération annulable.
4. render.js et les vues spécialisées produisent les éléments SVG. Distinguer objets persistants, contrôles et surimpressions. Ne pas exporter une capture du DOM avec ses poignées. Vérifier la sauvegarde native, le rechargement et le rendu vectoriel séparément.

## Où intervenir

126 modules composent `dist/`, sans dépendance circulaire. Un module de calcul n’accède pas à la page et se teste seul.

| Domaine | Modules de `dist/` |
|---|---|
| Démarrage et stockage | demarrage, filet, images, project |
| Document commun | model, objets, historique, annulation |
| Chimie, structure | editing, geometry, chemistry, render, anchors, fragments, representation |
| Stéréochimie et 3D | stereo, stereoisomers, stereoview, conformations, spatial, carbohydrates |
| Réactions | mechanism, reactions, resonance, prediction, reactionbank, reactiontypes, organic, mecanismes, transformations |
| Analyses de chimie | oxidation, polarity, huckel, infrared, spectral, jcamp, chromatography, isotopes, workbench |
| Montages | mounts (données et règles), mounteditor (gestes), mountview (dessin), mountart, mountlibrary, mountselection |
| Électricité | electric, components, circuits, circuitalgebra, circuitsolve, measured, nonideal, etudes, bode, stability, fourier, transient, energy, simulation, oscilloscope, generator, theorems, lesson, analog, ampnetwork, nonlinear, digital |
| Optique | optics (calcul), opticsview (dessin), opticassets, opticcatalog |
| Mécanique | mechanics |
| Schémas de cours | schemas, puis schemaspage et schemascatalog, produits par `scripts/schemas.mjs` |
| Fenêtre | ecran, ateliers, panneaux, registre, icons, credits, bibliotheque, barre, barrette, bulles, messages, pages, navigation, commandes, clavier, parcours, preferences |
| Formats | formats, opendocument, reporting, tikz |

`app.js` relie ces modules : état du document, menus, fenêtres, outils de structure et de dessin.

## Contrats de montage

mountselection.js expose connectedSelection pour la propagation, selectionInArea pour la sélection polygonale, geometryBounds pour cadrer et transformMountSelection pour transformer. copyMountSelection puis pasteMountSelection reconstruisent la sélection avec de nouveaux identifiants. Tester le collage deux fois et déplacer un seul clone. Les extrémités doivent suivre ses propres pièces. Pour modifier un raccord, préserver la connexion d’origine jusqu’à validation de la cible. Distinguer proximité géométrique et connexion logique, notamment aux croisements de fils.

## Données

data/ contient les sources redistribuables retenues et les notices, notamment [molécules](../data/SOURCES.md) et [illustrations](../data/scientific/SOURCES.md). Les catalogues générés sont intégrés dans dist/. Leur utilisation et la construction du HTML ne nécessitent pas les dépôts externes. La régénération du catalogue scientifique depuis les originaux exige les entrées amont décrites dans scripts/scientific_assets.py. Contrôler aussi scripts/scientific-anchors.mjs et scientific-catalog.test.js. Ne pas déposer de copies intégrales de dépôts tiers sans examen des droits.
