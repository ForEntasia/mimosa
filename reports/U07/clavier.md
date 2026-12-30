# Un seul gardien du clavier · M79

29 décembre 2026 · branche `ia/u07/gardien-clavier`, à partir de `ia/u09/contenu-prepa`

`dist/clavier.js` reçoit toutes les touches de la page et demande, dans l’ordre :

1. La personne écrit-elle ? La touche reste au champ. Seul Échap peut fermer la fenêtre autour.
2. Un menu ou une fenêtre est-il ouvert ? Échap le ferme, et rien d’autre. Les raccourcis de la feuille attendent. Derrière un menu, Ctrl+S, O, K, Z et Y restent permis.
3. Quel atelier est actif ? Sa feuille reçoit la touche.

## Défauts corrigés

| Avant | Maintenant |
| --- | --- |
| Suppr effaçait le dessin derrière un menu ouvert, ancien écran et écran simplifié | Rien n’est effacé |
| Suppr effaçait le dessin derrière la bibliothèque du téléphone | Rien n’est effacé |
| R tournait la pièce derrière un menu des montages | La pièce ne bouge pas |
| Dans les montages, Suppr et Échap restaient sans effet après un clic sur un bouton | Ils agissent, comme dans Structure |
| Ctrl+Alt (AltGr sous Windows) lançait les raccourcis Ctrl | Ignoré |

## Ajouter une fenêtre

`keyboard.window({open, close, sheet, project})`. Ne pas ajouter d’écoute `keydown` sur `document` : un test le refuse. Les listes et les menus gardent leurs flèches et leur touche Entrée. L’éditeur de schémas de cours garde son clavier, dans son cadre.

## Contrôles

- `test/keyboard.test.js` : ordre des trois questions, une seule fenêtre fermée, touche déjà traitée.
- `test/browser/keyboard.py` : signale les défauts ci-dessus sur la version précédente, aucun sur celle-ci.
- `scripts/acces.mjs` : repère de lecture adapté au nouveau code, inventaire des commandes inchangé.

Résultats locaux sous Chromium : 559 tests Node, `workspaces.py`, `course_editor.py`, témoins et inventaire. Firefox et WebKit sont contrôlés sur GitHub.

## Limites

Un vrai Safari, un vrai téléphone et une vraie touche AltGr n’ont pas été essayés.
