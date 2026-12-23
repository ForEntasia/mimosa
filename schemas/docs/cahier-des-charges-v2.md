# Cahier des charges, version 2

Avancement au 22 décembre 2026. **Fait** : dans l'application et testé. **P1** : prochaine version. **P2**, **P3** : ensuite.

## Principe

Un schéma mélange des **objets physiques**, qui suivent les lois de la physique, et des **images d'illustration**, qui n'ont pas de comportement. Une image ne remplace jamais un objet physique. L'application signale les incohérences mais n'empêche jamais de dessiner.

## Images

Source principale : Wikimedia Commons. Sources de symboles possibles : electronic-symbols (MIT), Inkscape electric Symbols (CC0), FreeSVG (licence à vérifier par fichier), Openverse (P2).
Exclues : ClipArt ETC (nombre d'images limité, usage non commercial), base IEC 60617 (copie soumise à accord), ComponentLibrary (licence à confirmer), Google Images.

| N° | Règle | État |
|---|---|---|
| I1 | Recherche 400 ms après la frappe, dès 3 lettres | Fait |
| I2 | Lexique français vers anglais | Fait, environ 85 mots |
| I3 | Domaine public, CC0, CC BY et CC BY-SA seulement | Fait |
| I4 | Image copiée dans le schéma, utilisable hors ligne | Fait |
| I5 | SVG sans danger | Fait : affiché comme image, ses scripts et liens externes ne s'exécutent pas |
| I6 | Limite de taille et réduction automatique | Fait |
| I7 | Crédits sous l'image et copiables | Fait |
| I8 | Panne de la source sans effet sur le reste | Fait |
| I9 | Import personnel : bouton, glisser-déposer, coller | Fait |
| I10 | Points d'ancrage ajoutés à la main | P2 |

## Éditeur

| N° | Règle | État |
|---|---|---|
| E1 à E5 | Attaches, nœuds, aimantation, annulation, sauvegarde | Fait |
| E6 | Refermer le circuit après suppression | Fait |
| E7 | Composant inséré sur un fil | Fait |
| E8 | Guides d'alignement | Fait |
| E9 | Verrouillage | Fait |
| E10 | Plusieurs schémas avec vignettes | P2 |
| E11 | Barre rapide : pivoter, dupliquer, supprimer | Fait |
| E12 | Niveaux d'aide | Libre et guidé faits ; strict en P2 |
| E13 | Visite de premier lancement | P1 |

## Optique

| N° | Règle | État |
|---|---|---|
| O1 à O4 | Lentilles minces, rayons particuliers, systèmes, Snell-Descartes | Fait |
| O5 | Miroirs sphériques, 1/SA' + 1/SA = 2/SC | Fait ; association lentille et miroir en P2 |
| O6 | Image à l'infini | Fait |
| O7 | Position et grandissement affichés | Fait |
| O8 | Objet à l'infini | Fait ; objet virtuel en P1 |
| O9 | Alerte hors conditions de Gauss | P2 |
| O10 | Dispersion, fibre optique | P2 |

## Circuits

| N° | Règle | État |
|---|---|---|
| C1 | Conventions récepteur et générateur | Fait |
| C2 | Numérotation automatique | Fait |
| C3 | Alerte : borne ou fil non relié | Fait |
| C4 | Alerte : source de tension en court-circuit | Fait |
| C5 | Alerte : ampèremètre en dérivation, voltmètre en série | Fait pour les cas courants |
| C6 | Alerte : ALI sans rétroaction directe sur l'entrée − | Fait |
| C7 à C9 | Lois de Kirchhoff, fonctions de transfert, schémas équivalents | P2 |

## Mécanique

| N° | Règle | État |
|---|---|---|
| M1, M2 | Forces attachées, projections | Fait |
| M3 | Solide posé sur un plan ou un sol | Fait |
| M4 | Poids toujours vertical | Fait |
| M5 | Bilan des forces automatique | Fait pour un solide à l'équilibre sur support ; à vérifier avec des fils |
| M6 | Somme des forces et équilibre | Fait |
| M7 | Fil tangent à la poulie, longueur conservée quand une masse bouge | Fait pour une poulie |
| M8 | Trajectoires : vitesse tangente, accélération, bases de Frenet et polaire, cercle osculateur | Fait |
| M9 | Longueur à vide d'un ressort | P2 |
| M10 | Orbites : coniques, foyers, loi des aires, force centrale | Fait |
| M11 | Énergie potentielle : zones permises, équilibres stables et instables | Fait |
| M12 | Coordonnées cylindriques et sphériques avec base locale | Fait |
| M13 | Référentiel tournant : forces d'entraînement et de Coriolis | Fait |
| M14 | Moments en un point, bras de levier, équilibre en rotation | Fait |
| M15 | Lois de Coulomb : comparaison de T/N à f | Fait |
| M16 | Plusieurs poulies sur un même fil, pendule de torsion, treuil | P1 |

## Thermodynamique

| N° | Règle | État |
|---|---|---|
| T1, T2 | Pentes et cycles usuels | Fait |
| T3 | Cycle libre par étapes | Fait |
| T4, T6 | Sens, travail et aire | Fait |
| T5 | Premier principe et inégalité de Clausius | Fait |
| T7 | Diagrammes (P,v), (T,s), (P,h), (h,s) d'un corps pur | Fait, calculés pour un fluide de van der Waals |
| T8 | Diagramme (P,T), points triple et critique | Fait, allure qualitative |
| T9 | Cycle frigorifique et machine à vapeur, mêmes points dans deux diagrammes | Fait |
| T10 | Pompe, chaudière, tuyère, mélangeur, séparateur, calorimètre | Fait |
| T11 | Paroi multicouche, profil de température, circuit équivalent | Fait en régime permanent |
| T12 | Effet de serre à une couche | Fait |
| T13 | Données de fluides réels, ailette, tuyau isolé | P2 |

## Fluides

| N° | Règle | État |
|---|---|---|
| F1 | Récipient : surface libre horizontale, volume conservé quand il penche, forces de pression | Fait |
| F2 | Paroi sous pression, résultante à H/3 | Fait |
| F3 | Poussée d'Archimède, flottaison | Fait |
| F4 | Tube en U à deux liquides | Fait |
| F5 | Conduite : débit conservé, Venturi, tubes manométriques, système à t et t + dt | Fait |
| F6 | Profils : Poiseuille, Couette, couche limite, fluide parfait | Fait |
| F7 | Écoulement parfait autour d'un cylindre, avec circulation | Fait |
| F8 | Vidange de Torricelli et portée du jet | Fait |
| F9 | Coude, tube de Pitot, aile, presse hydraulique | P1 |

## Commun

| N° | Règle | État |
|---|---|---|
| G1 | Plusieurs courbes, graduations, quadrillage, échelles logarithmiques | Fait |
| G2 | Courbes paramétrées, créneaux, bâtons, lignes brisées, mesures avec incertitudes | Fait |
| G3 | Tangente, point nommé glissant, intersection, aire, ajustement affine | Fait |
| G4 | Paramètres partagés et curseurs, liens `=alpha` | Fait |
| G5 | Repère, plan, cylindre, sphère et cône en perspective | Fait |
| G6 | Courbe à points, polygone, zone colorée ou hachurée, accolade, flèche tournante | Fait |
| G7 | Loupe de détail, légende automatique | Fait |
| G8 | Étiquettes déplaçables et bouton « Écarter les étiquettes » | Fait ; pas d'écartement permanent |
| G9 | Alertes : axe sans nom, ligne de graphe fausse, noms en double, étiquettes superposées | Fait |
| G10 | Rotation des volumes dans l'espace, choix de la filière dans le menu | P2 |

## Électromagnétisme

| N° | Règle | État |
|---|---|---|
| EM1 | Lignes de E : charges ponctuelles, plaques infinies en profondeur | Fait, calculées |
| EM2 | Lignes de B : fil infini, spire, solénoïde, aimant (spires coaxiales) | Fait, calculées |
| EM3 | Équipotentielles à écart de potentiel constant | Fait |
| EM4 | Champ en un point, affichage en vecteurs | Fait |
| EM5 | Plans de symétrie et d'antisymétrie, avec contrôle | Fait pour les charges et les fils |
| EM6 | Surface orientée et contour liés par la main droite | Fait |
| EM7 | Rails de Laplace, générateur et moteur, conformes à la loi de Lenz | Fait |
| EM8 | Cadre tournant, flux et couple | Fait |
| EM9 | Particule dans E et B, uniformes ou limités à une zone | Fait |
| EM10 | Effet Hall, électrons ou trous | Fait |
| EM11 | Transformateur avec bornes homologues | Symbole fait ; relations P2 |
| EM12 | Tore, cyclotron, spectromètre, courants de Foucault | P1 |

## Optique ondulatoire

| N° | Règle | État |
|---|---|---|
| OO1 | Fentes d'Young, N fentes, diffraction : intensité, interfrange, ordre en M | Fait |
| OO2 | Montage de Fraunhofer avec lentille, différence de marche tracée | Fait |
| OO3 | Michelson en lame d'air et en coin d'air, figure observée | Fait |
| OO4 | Lame et coin équivalents, δ = 2e cos i | Fait |
| OO5 | Réseau : ordres calculés, plusieurs longueurs d'onde | Fait |
| OO6 | Polariseurs, loi de Malus, lames quart d'onde et demi-onde | Fait |
| OO7 | Faisceau gaussien | Fait |
| OO8 | Laser : niveaux et transitions | Fait ; cavité P1 |
| OO9 | Cohérence, brouillage des franges, spectre cannelé | P1 ; contraste réglable à la main |

## Ondes

| N° | Règle | État |
|---|---|---|
| ON1 | Ondes stationnaires, corde de Melde, tuyaux | Fait |
| ON2 | Onde progressive, amortie, évanescente, paquet d'ondes | Fait |
| ON3 | Onde plane électromagnétique, trièdre (k, E, B), polarisation circulaire | Fait |
| ON4 | Interface : coefficients en puissance | Fait en incidence normale |
| ON5 | Câble coaxial et écho | Fait ; cellule équivalente P1 |
| ON6 | Effet Doppler, cône de Mach | Fait |
| ON7 | Fronts d'onde sphériques et plans | Fait |
| ON8 | Guide d'onde, plasma, rayonnement dipolaire | P1 |

## Physique quantique

| N° | Règle | État |
|---|---|---|
| Q1 | Puits infini, fini, double, harmonique : énergies et fonctions d'onde | Fait, équation de Schrödinger résolue |
| Q2 | Marche et barrière : R, T, onde évanescente, effet tunnel | Fait |
| Q3 | Superposition de deux états dans le puits infini | Fait |
| Q4 | Niveaux d'énergie, transitions, populations | Fait |
| Q5 | Potentiel dessiné librement par paliers | P1 |

## Électronique et puissance

| N° | Règle | État |
|---|---|---|
| P1 | Inverseur, non inverseur, suiveur, intégrateur, comparateur à hystérésis | Fait |
| P2 | Schémas-blocs : sommateur, multiplieur, liaisons fléchées | Fait |
| P3 | Chronogrammes à plusieurs voies | Fait |
| P4 | Hacheur série : tension moyenne, ondulation, alerte de conduction discontinue | Fait |
| P5 | Onduleur : pleine onde, commande décalée, MLI, spectre | Fait |
| P6 | Diagramme de Fresnel du RLC série | Fait |
| P7 | Machine synchrone, machine à courant continu, circuit magnétique | Fait |
| P8 | Oscillateur à relaxation, oscillateur quasi-sinusoïdal, repliement de spectre, redresseur | P1 |

## Exports

PNG, SVG, HTML, JSON, énoncé et corrigé, TikZ : fait. PDF : fait, par la fenêtre d'impression. CircuiTikZ : P2 (le TikZ actuel dessine les composants trait par trait). Lien de partage : P2.

## Technique

Séparer le code en modules : P1. Essais sur Firefox, Safari et tablette : P1.
