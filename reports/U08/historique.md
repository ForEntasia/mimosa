# Un seul historique · M75 et M32

30 décembre 2026 · v78.19.10

- **Un seul ordre.** Annuler reprend les actions dans l’ordre où elles ont été faites, sur toutes les pages, dans les douze ateliers et dans Schémas de cours. Avant, chaque page avait son historique et Schémas de cours le sien.
- **Le bon endroit d’abord.** Si l’action a eu lieu ailleurs, Mimosa ouvre la page et l’atelier concernés, puis annule.
- **Des actions nommées.** Au survol : « Annuler : poser Pile E1 ». Après coup, la ligne d’état dit ce qui a été annulé ou rétabli.
- **La liste.** Un appui long, un clic droit ou la flèche du bas sur Annuler ou Rétablir montre les 15 dernières actions. Choisir une ligne annule tout jusqu’à elle.
- Une nouvelle action efface tout ce qui restait à rétablir, sur toutes les pages.

## Fichiers et contrôles

`dist/historique.js` tient le journal et nomme les actions à partir des fiches de [M76](objets.md). `dist/annulation.js` affiche la liste. Les états restent rangés page par page : le format des fichiers ne change pas. Tests : `test/historique-u08.test.js`, `test/historique_u08.py`.

## Limites

- Ajouter, déplacer ou supprimer une page n’entre pas dans l’historique. Une page supprimée se retrouve dans la corbeille.
- Après un rechargement, les actions sur les dessins et les montages restent annulables, page active d’abord. Celles de Schémas de cours ne le sont plus, comme avant.
- Ouvrir une autre feuille dans « Mes schémas » efface l’historique de la feuille quittée.
