# U09 · Écran simplifié et bibliothèque unique

22 décembre 2026 · branche `ia/u09/ecran-simplifie`, à partir de `ia/u07/selection-commune`

## Ce qui change

- **Une barre en haut** : choix parmi les 12 ateliers, titre, annuler, rétablir, rechercher, enregistrer, menu.
- **Les outils à gauche**, avec « Autres outils » pour les moins courants, « Calculer » et « Réglages ».
- **Une seule bibliothèque**, ouverte par « Insérer » : symboles, modèles, molécules, réactions, modèles personnels et tracés, avec une recherche commune.
- **Un modèle n’a qu’une fiche.** S’il existe en montage et en schéma de cours, la fiche propose les deux.
- **Les réglages passent par-dessus la feuille** et s’ouvrent quand un objet est choisi.

L’ancien écran reste disponible : Menu › Affichage › Revenir à l’ancien écran. Dans l’ancien écran : Affichage › Écran simplifié. Le choix est conservé. Sous 700 px de large, la présentation pour téléphone ne change pas.

## Fichiers

`dist/ecran.js` place les commandes, `dist/bibliotheque.js` réunit les fiches. Les boutons d’origine gardent leur identifiant et sont déplacés, puis remis en place au retour à l’ancien écran. Une commande déplacée hors d’un menu est décrite dans la table `elsewhere`.

## Contrôles

- `test/ecran-u09.test.js` : une fiche par nom, deux versions gardées, commandes rangées ailleurs.
- `test/ecran_u09.py` : dans les 12 ateliers, chaque commande des anciens menus est retrouvée, et aucune n’est à la fois dans le menu, les calculs, les tracés et les réglages. Insertion, réglages, annulation et retour à l’ancien écran.
- `test/gestes_u07.py` est rejoué dans les deux écrans.
- Les contrôles antérieurs portent sur l’écran complet.

Résultats sous Chromium : 536 tests Node, `ateliers-u01.py` et `schemas78191.py` sans échec, 2 206 entrées à l’inventaire.

## Limites

- Firefox, Safari et un vrai téléphone n’ont pas été essayés avec cet écran.
- Deux modèles proches dont les noms diffèrent gardent chacun leur fiche.
- Le Chromium de contrôle perd parfois le stockage local au rechargement, même sur une page vide sans Mimosa (4 fois sur 40). `schemas78191.py` peut donc échouer sur « schéma retrouvé après rechargement ».

## Suite

Corriger les échecs des contrôles GitHub de la [PR nº 153](https://github.com/ForEntasia/mimosa/pull/153), puis intégrer U07 et cette branche.
