# 007 · Une fenêtre commune aux douze ateliers

Date : 30 décembre 2026

## Problème

Deux écrans différents se partageaient l’application. Une commande pouvait être dans une barre, un menu ou un panneau selon l’atelier. Les icônes étaient dessinées à la main, sans source.

## Décision

- Une même fenêtre pour tous : titre, menus, barre, outils à gauche, réglages à droite, ligne d’état. L’écran complet et l’écran simplifié ne changent que ce qui est affiché.
- Structure s’ouvre en écran complet, les autres ateliers en écran simplifié. Le choix de chacun est gardé séparément (`mimosa-ecran-structure`, `mimosa-ecran`).
- Une commande a une clé stable dans `dist/registre.js`. Sa place dans les menus en dépend, plus seulement des premiers mots de son nom.
- Les icônes viennent de Lucide 1.97.0. `data/interface/icones.json` garde la source, la licence et l’empreinte de chaque fichier, et `scripts/icones.mjs` produit `dist/icons.js`. Sans dessin fidèle, le bouton porte un nom.

## Conséquences

- Les réglages restent par-dessus la feuille en écran simplifié : changer la largeur de la feuille déplacerait l’objet qu’on vient de choisir.
- Les commandes absentes du registre suivent encore l’ancien classement de `navigation.js`. Elles y entrent au fil des modifications.
- L’atome de Lucide désigne Physique, car l’icône des calques servait déjà aux calques.
- `test/samples/menus-v78.19.19.json` garde la liste des anciens chemins. Un essai vérifie qu’aucun n’a disparu.
- Depuis la v79.2.0, `test/samples/arbre-des-menus.json` donne la place voulue de chaque commande, et `dist/acces.js` la liste des réglages ouverts par Ctrl+K.
