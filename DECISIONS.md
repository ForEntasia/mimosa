# Décisions de conception

| ID | Décision | Conséquence |
|---|---|---|
| D01 | Mimosa, une version entière par livraison | Conserver les anciens formats de documents et leur import |
| D02 | Application intégrée et autonome | Aucun CDN requis pour dessiner. Les bibliothèques sont communes |
| D03 | SVG éditable avec points d’attache | Transformer ensemble dessin et points locaux. Garder les modèles décomposables |
| D04 | Mécanique limitée au dessin | Autoriser projections et tangences, exclure simulation et calcul automatique de forces |
| D05 | Sources de référence dans dist/ | Produire chaque autonome avec scripts/offline.py |
| D06 | Une branche, une issue et un rapport par tâche | Réserver les fichiers partagés, consolider les statuts à l’intégration |
| D07 | Suspension avant la refonte v44 | Garder la v43 comme référence et attendre le feu vert |

Pour toute évolution ajouter une entrée datée avec motif, alternatives, compatibilité, migration et lien vers la PR. Conserver les décisions remplacées avec un renvoi.
