# U09 · Écran simplifié et bibliothèque unique

22 décembre 2026 · branche `ia/u09/ecran-simplifie`, à partir de `ia/u07/selection-commune`

## Ce qui change

- **Une barre en haut** : choix parmi les 12 ateliers, titre, annuler, rétablir, rechercher, enregistrer, menu.
- **Les outils à gauche**, avec « Autres outils » pour les moins courants, « Calculer » et « Réglages ».
- **Une seule bibliothèque**, ouverte par « Insérer » : symboles, modèles, molécules, réactions, modèles personnels et tracés, avec une recherche commune.
- **Un modèle n’a qu’une fiche.** S’il existe en montage et en schéma de cours, la fiche propose les deux.
- **Les réglages passent par-dessus la feuille** et s’ouvrent quand un objet est choisi.

L’ancien écran reste disponible : Menu › Affichage › Revenir à l’ancien écran. Dans l’ancien écran : Affichage › Écran simplifié. Le choix est conservé. Sous 700 px de large, la présentation pour téléphone ne change pas.

## Réactions types

Insérer › Réactions montre 174 réactions classées en 16 chapitres et par niveau (PCSI, PC · PC*, Complément). Un clic pose la réaction entière : molécules, conditions, flèche. « Poser sans le produit » laisse un point d’interrogation, pour un exercice.

- La liste suit les programmes de 2021 de [PCSI](https://www.upsti.fr/static/public/espace-etudiants/programmes/2021/PCSI/PCSI_Chimie.pdf) et de [PC](https://www.upsti.fr/static/public/espace-etudiants/programmes/2021/PC/PC_Chimie.pdf). « Complément » réunit des réactions classiques hors capacités exigibles : Wittig, métathèse, Suzuki, ozonolyse, etc.
- `→` et `⇌` désignent une équation ajustée, contrôlée en éléments et en charge. `⇒`, dans `dist/reactiontypes.js`, désigne un schéma de synthèse dont les sous-produits ne sont pas dessinés.
- Les 194 fiches précédentes sont inchangées : elles paraissent dans la recherche, ou en choisissant leur collection dans la liste des chapitres.
- `test/reactions-u09.test.js` contrôle les équations, les configurations R/S et Z/E, et l’absence d’atomes superposés.
- Le relief endo de l’adduit de Diels-Alder ponté n’est pas dessiné. Les conditions et remarques n’ont pas été relues par un enseignant.

## Fichiers

`dist/ecran.js` place les commandes, `dist/bibliotheque.js` réunit les fiches. Les boutons d’origine gardent leur identifiant et sont déplacés, puis remis en place au retour à l’ancien écran. Une commande déplacée hors d’un menu est décrite dans la table `elsewhere`.

## Contrôles

- `test/ecran-u09.test.js` : une fiche par nom, deux versions gardées, commandes rangées ailleurs.
- `test/ecran_u09.py` : dans les 12 ateliers, chaque commande des anciens menus est retrouvée, et aucune n’est à la fois dans le menu, les calculs, les tracés et les réglages. Insertion, réglages, annulation et retour à l’ancien écran.
- `test/gestes_u07.py` est rejoué dans les deux écrans.
- Les contrôles antérieurs portent sur l’écran complet.

- `test/fenetres-u09.test.js` : une seconde fenêtre ouverte sans changement n’écrit rien.

Résultats sous Chromium : 543 tests Node, `ateliers-u01.py` et `schemas78191.py`. Firefox et WebKit sont contrôlés sur GitHub.

## Limites

- Un vrai Safari et un vrai téléphone n’ont pas été essayés avec cet écran.
- Deux modèles proches dont les noms diffèrent gardent chacun leur fiche.
- Le Chromium de contrôle perd parfois le stockage local au rechargement, même sur une page vide sans Mimosa (4 fois sur 40). `schemas78191.py` peut donc échouer sur « schéma retrouvé après rechargement ».

## Suite

Corriger les échecs des contrôles GitHub de la [PR nº 153](https://github.com/ForEntasia/mimosa/pull/153), puis intégrer U07 et cette branche.
