# Orbital Studio 19.2 — Chimie et Physique

## Chimie

**Structure** ouvre l’éditeur moléculaire et les outils de réaction et d’analyse d’Orbital Studio. **Dessin** ouvre les outils graphiques et annotations. **Montages de chimie** ouvre l’atelier de laboratoire avec 222 symboles et 14 modèles.

- Verrerie et contenants — béchers, fioles, Erlenmeyers, ballons, pipettes, burettes, cuves, vials et tubes.
- Séparation et synthèse — reflux, Vigreux, filtration Büchner, ampoule à décanter, Soxhlet, colonnes et raccords de verrerie.
- Préparation — chauffage, agitation, pompes, évaporateur rotatif, centrifugation, étuves et bains.
- Appareils de mesure — pH-mètre, conductimètre, électrodes, potentiostat, balances et titreurs.
- Analyse instrumentale — HPLC, GC, RMN, FTIR, Raman, UV-visible, spectrométrie de masse, DRX, MEB, DSC, ATG et électrophorèse.
- Équipement — sorbonne, boîte à gants, bouteilles de gaz, détendeurs, protections et équipement de collecte.

Les modèles sont des schémas modifiables. Ils incluent notamment le titrage pH-métrique, le reflux, les distillations simple et fractionnée, la filtration sous vide, la chaîne HPLC–UV, la chaîne GC–MS et la cellule à trois électrodes.

## Physique

L’onglet **Physique** ouvre 168 symboles et 20 modèles. La palette comprend électricité, électronique, mécanique, optique, fluides, thermique, ondes, acoustique, électromagnétisme et instrumentation. Les ajouts incluent le tube de Kundt, le pont de Wheatstone, la mesure du champ d’un solénoïde, l’induction par une spire et la mesure d’une position sur rail.

## Composer et exporter

Recherche un élément ou filtre sa famille. Clique sur la vignette puis sur la grille, ou fais un glisser-déposer. Les bornes de même type qui se font face s’aimantent. Deux clics sur des bornes compatibles ajoutent une liaison plus longue. Les montages distinguent par exemple le liquide, le gaz, la vapeur, le vide, l’eau de refroidissement et les raccords de verrerie. Les fils et conduites suivent les composants déplacés. Maintiens Alt pour poser sans aimant.

Chaque atelier contient un bloc générique dont les bornes sont configurables avant raccordement, pour représenter un appareil absent de la bibliothèque. Le bouton **SVG** exporte le schéma présent dans l’atelier. Le fichier Orbital conserve tous les composants et raccordements modifiables, même si les deux disciplines figurent sur une même page du projet.

Les symboles représentent les appareils de manière schématique. Leur connexion repose sur le type de borne, sans validation des tailles de raccord, des conditions d’emploi ou des paramètres physiques. Les schémas ne simulent pas les appareils.

## Vérification

Les 100 tests automatisés passent. Le contrôle comprend la validation des 34 modèles, l’aimantation de raccords de chimie, le refus des connexions incompatibles, la conservation de deux montages indépendants sur une même page et l’aller-retour OpenDocument. Le rendu SVG du reflux a été inspecté après rasterisation. Les parcours d’interface ont été testés dans un DOM simulé ; l’ouverture interactive dans un navigateur et dans LibreOffice reste à confirmer.
