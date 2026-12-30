# Outils, bulles et raccourcis · M18, M59 et M60

Base : `ia/u05/mobile`, 5379457. Aucune commande retirée, tous les identifiants historiques sont conservés.

## M18 · Une seule ligne d’outils

Restent visibles : Sélection, Relier, Légende fléchée, l’outil principal, Supprimer. Selon le cas s’ajoutent Réseaux, qui signale les courts-circuits, Tuyau et Remonter. Le reste est rangé dans Sélection, Insérer, Modifier, Calculer et Exporter (`dist/barre.js`).

Outil principal : Relier · fil en Électricité, Rayon lumineux en Optique, Force en Mécanique, Relier · tuyau dans Fluides.

Le zoom et l’indication sont posés sur la feuille. Les menus partagent leur ligne avec les commandes générales à partir de 1 330 px. Les pages partagent la leur avec l’état à partir de 1 200 px. Couleurs et noir et blanc sont dans Affichage et dans Exporter.

| Part de l’écran à 1366 × 768 | Avant | Après |
| --- | ---: | ---: |
| Électricité | 39 % | 50 % |
| Optique | 33 % | 50 % |
| Mécanique | 34 % | 50 % |
| Structure | 42 % | 48 % |

Le but de 50 % est contrôlé dans les neuf ateliers de montage. Structure n’est pas concernée par M18.

## M59 · Une bulle sur chaque bouton

Nom, usage et touche (`dist/bulles.js`). La souris utilise l’infobulle du navigateur. Au clavier, la même phrase apparaît sous le bouton. Le contrôle parcourt les douze ateliers et ne trouve aucun bouton sans bulle. Les menus, les cartes de symboles et l’intérieur des fenêtres, qui affichent déjà leur texte, n’entrent pas dans ce compte.

## M60 · Des raccourcis qui ne trompent pas

Les lettres d’origine sont gardées. Les montages gagnent V (sélectionner), H (déplacer la feuille) et T (légende fléchée). L’aide affiche les raccourcis de l’atelier ouvert. « Changer les lettres… » prévient quand une touche est déjà prise. Le choix reste dans le navigateur (`dist/raccourcis.js`).

Une lettre agit aussi quand le dernier bouton cliqué garde le focus.

Dans Structure et Dessin, F trace toujours une flèche. Donner cette lettre au cadrage aurait supprimé un raccourci existant. Schémas de cours garde ses propres touches jusqu’à M78.

## Contrôles

- `node --test test/*.test.js`
- `scripts/inventaire.mjs` et `scripts/controle-temoins.mjs`
- `test/browser/workspaces.py` avec `test/browser/toolbar.py`, et `test/browser/course_editor.py`, dans Chromium

Firefox et WebKit sont laissés au flux GitHub. Safari réel et un téléphone physique restent à essayer.
