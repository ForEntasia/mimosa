# 004 · Annuler en gardant des copies de la page

Date : décembre 2026, historique commun ajouté le 30 décembre

## Problème

Annuler doit marcher pour toutes les actions, y compris quand une opération échoue à moitié.

## Décision

`commit` copie la page avant chaque modification. En cas d’erreur, la copie est remise en place. Sinon elle rejoint l’historique. Un journal commun retient l’ordre des actions entre les pages et l’éditeur de schémas de cours, et nomme chaque action en comparant deux copies.

## Autre voie

Écrire l’opération inverse de chaque commande consomme moins de mémoire, mais chaque nouvelle commande devient une source d’erreur.

## Conséquences

- Une nouvelle commande est annulable sans travail supplémentaire, si elle passe par `commit`.
- La mémoire augmente avec la taille de la page ; l’historique garde 50 étapes par page, 10 au-delà de 12 000 atomes et liaisons.
