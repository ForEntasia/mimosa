# M45-C · Contrôles de la candidate du 14 décembre 2026

[Issue 14](https://github.com/ForEntasia/mimosa/issues/14) · [PR 15](https://github.com/ForEntasia/mimosa/pull/15) · branche ia/v45/M45-C-recette · en revue, sans fusion.

La base main 0403412 était en v44. Le contrat de la PR 11 a été consulté sur 1128593. Le travail de la PR 13 a été repris sur 7c45be5. Son rapport M45-B annoncé était absent de cette révision. La présente branche conserve ses commits et ne modifie pas les branches voisines.

## Travaux

- 8d00b3c ajoute le parcours de test dans test/recette45.py. Les deux moteurs ont passé les contrôles initiaux.
- Avant correction, appuyer sur S dans le menu du groupe en structure ne déplaçait pas le focus vers Supprimer. Les raccourcis affichés étaient interceptés sans action et les flèches pouvaient cibler des actions désactivées.
- [25c8fef](https://github.com/ForEntasia/mimosa/commit/25c8fef9654b2aa513dedd4e395a79018c1af7bf) corrige la navigation dans dist/contextmenu.js, étend les tests, aligne le titre et package.json et fournit l’autonome. Les changements suivants de cette contribution sont documentaires.

## Résultats

| Contrôle | Observé |
|---|---|
| node --test test/*.test.js | 178 réussis, aucun ignoré |
| python3 -B test/context45.py mimosa-v45.html | Clic secondaire sur liaison et Échap réussis |
| python3 -B test/recette45.py mimosa-v45.html | Structure et montage électrique, 4 coins × 3 cibles × 2 surfaces × 2 moteurs réussis. Comparaison des sauvegardes JSON après suppression par les deux voies, annulation, rétablissement et rechargement. Contrôle du titre et du groupe protégé en mécanique |
| Menus dans les onze ateliers à 600 × 520 | Ouverture par Maj+F10 et fermeture par Échap sur les deux moteurs |
| python3 -B test/interface44.py mimosa-v45.html | Contrôles d’interface existants réussis à 390, 600, 1024, 1366 et 1920 px sur les deux moteurs |
| python3 scripts/offline.py puis comparaison binaire | HTML identique. SHA-256 b38a309cfb700bdde042a82cda4f2ba011a0f4225cdd5c81d81256412f440c0b |

Tests Playwright Python avec Chromium 158 et Firefox 153 hors connexion. Définir CHROMIUM si le binaire est externe à Playwright. Les coins sont simulés par événement DOM sur des cibles réelles à 1366 × 768. Le test de liaison utilise aussi un clic secondaire piloté. Pas de souris physique, de validation Safari ou de revue visuelle humaine. Les commandes de chaque objet du catalogue n’ont pas toutes été rejouées.

## Relais

Comparer les têtes des PR 11, 13 et 15 aux SHA ci-dessus. Rejouer python3 scripts/check_specs.py puis les commandes du tableau si le code a changé. Vérifier les liens et la disponibilité des rapports A et B. Après autorisation, intégrer dans l’ordre des dépendances, en vérifiant la cible de la PR 15 initialement ouverte sur la branche B. Aligner le suivi sur main seulement après fusion. Pour revenir à la version précédente, ouvrir mimosa-v44.html et importer la sauvegarde. Aucun ancien autonome ne change.
