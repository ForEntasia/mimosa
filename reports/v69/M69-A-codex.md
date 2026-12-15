# M69-A · Inventaire de la verrerie

15 décembre 2026 · départ 3eed1d0 · #110. La v68.1 est intégrée par #109. La relecture du PDF et la recette Chromium mentionnées dans [l’audit précédent](../v68.1/AUDIT.md) restent à faire.

Les familles 0 et 1 de chimie contiennent 107 symboles, accessoires compris. Parmi eux 25 sont reliés à une illustration du catalogue scientifique. Le reste utilise les tracés internes. Les miniatures de ballon bicol et de Liebig ne définissent pas les points de raccordement de la feuille. Les dimensions sont en unités du dessin et ne précisent aucune capacité ni taille de rodage commerciale.

| Pièce témoin | Ouvertures locales | Particularité |
|---|---|---|
| Ballon bicol | (0, −36) et (36, −21) | Port 2 thermique, indépendant des deux joints |
| Adaptateur de sonde | (0, 15) et (0, −36) | Rodage puis sonde |
| Vigreux courte et longue | y = ±36 ou ±60 | Pointes internes, sans graduation |
| Liebig vertical | y = ±36 | Raccords d’eau à (36, ±12) |
| Ampoule d’addition | y = ±36 | Robinet et tube d’équilibrage |

Témoin sur 3eed1d0 avec Node 24, commande `node test/glass69.test.js`. Deux adaptateurs emboîtés restent centrés après rotation de 30°. Après miroir, validateMount rejette le document avec « Montage invalide » car il réserve les symétries aux objets importés et à la physique. Vérifier la réouverture et l’identité des ports sur les deux axes après correction. Aucun changement de format ni ajout de ressource externe nécessaire.
