# Une seule bibliothèque, complétée · M77 et M25

30 décembre 2026 · v78.19.13

- **Un aperçu en grand.** Au survol, ou au clavier avec les flèches, le modèle s’affiche à côté de la bibliothèque avec sa matière et ses usages. Un clic le pose.
- **Un filtre par usage.** Dans Modèles : Dessin, Calcul ou TP. « Calcul » n’est annoncé que pour un circuit que Mimosa résout vraiment, ou une étude qui a sa courbe. « TP » désigne les études qui comparent des mesures et les montages de chimie.
- **« Mes schémas » entrent dans le projet.** Les schémas gardés par l’éditeur de cours paraissent dans « Mes modèles ». Un clic en fait une page. S’il y est déjà, Mimosa ouvre cette page.

## Compte des modèles

Le catalogue est compté matière par matière et comparé à la v78.19.12. Aucun nombre ne baisse.

| Matière | Symboles | Modèles |
| --- | ---: | ---: |
| Chimie | 274 | 112 |
| Électricité | 662 | 627 |
| Optique | 133 | 110 |
| Mécanique | 57 | 56 |
| Thermodynamique | 54 | 35 |
| Fluides | 43 | 26 |
| Ondes | 41 | 26 |
| Magnétisme | 48 | 51 |
| Mesures | 36 | 20 |
| Quantique | 6 | 10 |
| Dessin | 20 | 71 |
| **Toutes, sans doublon** | **1 374** | **1 058** |

S’y ajoutent 50 133 molécules et groupements, 174 réactions types et 194 fiches plus anciennes. Un modèle peut appartenir à deux matières.

## Fichiers et contrôles

`dist/bibliotheque.js`, `dist/mounteditor.js`, `schemas/src/hote/hote.js`. Comptes de référence : `test/u01/comptes-bibliotheque.json`. Tests : `test/bibliotheque-u09.test.js`, `test/bibliotheque_u09.py`.

## Limites

- L’aperçu en grand demande une souris ou un clavier et un écran d’au moins 700 points de large. Au doigt, les vignettes restent.
- Les schémas de cours sont tous classés « Dessin ».
- Le niveau (PCSI, PC) n’est renseigné que pour les réactions types et les schémas types de prépa.
