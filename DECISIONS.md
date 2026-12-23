# Décisions de conception

| ID | Décision | Conséquence |
|---|---|---|
| D01 | Mimosa, une version entière par livraison | Conserver les anciens formats de documents et leur import |
| D02 | Application intégrée et autonome | Aucun CDN requis pour dessiner. Les bibliothèques sont communes |
| D03 | SVG éditable avec points d’attache | Transformer ensemble dessin et points locaux. Garder les modèles décomposables |
| D04 | Mécanique limitée au dessin | Autoriser projections et tangences, exclure simulation et calcul automatique de forces |
| D05 | Sources de référence dans dist/ | Produire chaque autonome avec scripts/offline.py |
| D06 | Une branche, une issue et un rapport par tâche | Réserver les fichiers partagés, consolider les statuts à l’intégration |
| D07 | Suspension avant la refonte v44, levée par D08 | Garder la v43 comme référence et attendre le feu vert |
| D08 | 14 décembre 2026 · Reprise autorisée, [mesures #4](https://github.com/ForEntasia/mimosa/pull/4) puis [interface #6](https://github.com/ForEntasia/mimosa/pull/6) | La v43 perd toute la hauteur du dessin dans deux ateliers. Borner les barres et replier les panneaux préserve les commandes. Une réduction uniforme des caractères dégraderait la lecture. |
| D09 | 14 décembre 2026 · [Recette #8](https://github.com/ForEntasia/mimosa/pull/8) et état des panneaux dans les préférences locales | Ne pas imposer la disposition de l’auteur aux lecteurs. Les anciennes préférences reçoivent des valeurs par défaut selon la largeur. Documents et exports inchangés, aucune migration. |

Pour toute évolution ajouter une entrée datée avec motif, alternatives, compatibilité, migration et lien vers la PR. Conserver les décisions remplacées avec un renvoi.

## D10 · 16 décembre 2026 · [Études numériques, PR nº 150](https://github.com/ForEntasia/mimosa/pull/150)

Les expressions saisies et les réseaux de portes partagent un évaluateur booléen. La simulation séquentielle conserve des stimuli temporaires dans le panneau. Enregistrer ces scénarios dans les projets demanderait de définir une migration et les règles d’annulation. Le format v78.17 reste inchangé et les anciens dessins se rouvrent directement.

## D11 · 22 décembre 2026 · Schémas de cours dans Physique

L’éditeur « Schémas de physique » s’exécute dans un cadre séparé, à l’intérieur de l’autonome. Ses noms, ses raccourcis et ses styles entreraient sinon en conflit avec ceux des montages. Réécrire ses objets dans le format des montages aurait retiré des réglages. La liaison passe par `schemas/src/hote/hote.js`. Le champ facultatif `page.schema` n’impose aucune migration.
