# Fonctionnement de la v44

## Point d’entrée et construction

Les sources éditables sont dans **dist/**. index.html fournit les contrôles et les deux surfaces SVG. app.js orchestre l’état, les événements, les menus et le rendu. refreshWorkspace bascule les ateliers. style.css gère les thèmes et dimensions, icons.js les pictogrammes. Pour travailler sur les modules, lancer `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist` et ouvrir http://127.0.0.1:8000/.

scripts/offline.py lit les modules dans un ordre explicite, transforme leurs imports et exports nommés, rassemble scripts et styles et écrit le HTML. Ajouter tout nouveau module avant ses consommateurs et respecter la syntaxe reconnue par le script. Tester les deux modes. Modifier le HTML produit directement perdrait les changements au prochain assemblage.

## Panneaux et navigation

Dans app.js, refreshWorkspace sépare les outils actifs et syncPanels applique les préférences symbols et models. La grille de mountsWorkspace transforme chaque colonne fermée en largeur nulle. Les attributs hidden retirent les panneaux du parcours clavier. focusMountSearch dans app.js et focusLabel dans mounteditor.js rétablissent le panneau cible avant le focus. Les menus sont bornés par la fenêtre. Les commandes internes restent accessibles par défilement.

## Cycle d’une modification

1. project.js construit un projet orbital-project version 1 avec pages identifiées, format, orientation, marge et document par page. validateProject contrôle notamment la limite de 40 pages. model.js fournit blank, uid, atom, bond, item, validateDoc et graph. Une liaison référence des identifiants, jamais des positions dans un tableau.
2. L’outil interprète le pointeur dans les coordonnées de la feuille. canvascontrols.js mutualise bindCanvasZoom et snapRotation. Le survol et l’aperçu restent temporaires. La sélection est un ensemble d’identifiants. select étend les abréviations et invalide le cache d’analyse.
3. Dans app.js, commit(operation) clone le document, exécute la mutation, réconcilie les abréviations et synchronise les ancres. Sur exception il restaure la page et propage l’erreur. Sinon il enregistre l’état précédent et appelle changed. undo échange les piles et vide la sélection. Un glissement doit faire une seule opération annulable.
4. render.js et les vues spécialisées produisent les éléments SVG. Distinguer objets persistants, contrôles et surimpressions. Ne pas exporter une capture du DOM avec ses poignées. Vérifier la sauvegarde native, le rechargement et le rendu vectoriel séparément.

## Où intervenir

| Flux | Modules de dist/ | Tests sous test/ |
|---|---|---|
| Structure → graphe → représentation | model, editing, geometry, chemistry, render, anchors, fragments | chemistry, integration |
| Hiérarchie CIP, isomères et conformères | stereo, stereoisomers, stereoview, conformations, spatial | stereo, analysis |
| Réactions et analyses | mechanism, reactions, resonance, prediction, oxidation, polarity, huckel, infrared, spectral, jcamp, chromatography | analysis, workbench |
| Événements de montage → données → SVG | mounteditor, mounts, mountselection, mountview, mountart, mountlibrary | mounts, offline |
| Circuits | electric, circuits, circuitalgebra, circuitsolve | electric |
| Banc optique | optics, opticsview, opticassets, opticcatalog | optics |
| Construction géométrique | mechanics, mounts, mountview | mechanics, mounts |
| Schémas de cours, sources dans schemas/ | schemas, schemaspage et schemascatalog (produits par scripts/schemas.mjs) | schemas78191 |
| Formats et publication | formats, project, opendocument, reporting, tikz | opendocument, integration, offline |

Les noms de tests sont à compléter par .test.js. Exemple ciblé : `node --test test/mounts.test.js test/offline.test.js`.

## Contrats de montage

mountselection.js expose connectedSelection pour la propagation, selectionInArea pour la sélection polygonale, geometryBounds pour cadrer et transformMountSelection pour transformer. copyMountSelection puis pasteMountSelection reconstruisent la sélection avec de nouveaux identifiants. Tester le collage deux fois et déplacer un seul clone. Les extrémités doivent suivre ses propres pièces. Pour modifier un raccord, préserver la connexion d’origine jusqu’à validation de la cible. Distinguer proximité géométrique et connexion logique, notamment aux croisements de fils.

## Données

data/ contient les sources redistribuables retenues et les notices, notamment [molécules](data/SOURCES.md) et [illustrations](data/scientific/SOURCES.md). Les catalogues générés sont intégrés dans dist/. Leur utilisation et la construction du HTML ne nécessitent pas les dépôts externes. La régénération du catalogue scientifique depuis les originaux exige les entrées amont décrites dans scripts/scientific_assets.py. Contrôler aussi scripts/scientific-anchors.mjs et scientificcatalog.test.js. Ne pas déposer de copies intégrales de dépôts tiers sans examen des droits.
