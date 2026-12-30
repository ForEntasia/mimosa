# La mécanique : du solide aux équations · M38

30 décembre 2026 · v78.19.17

- **« Bilan des forces… », en quatre étapes** : Système, Forces, Repère, Équations. La commande est dans Calculer et près de tout solide choisi.
- **Mimosa propose les forces d’après le schéma** : poids, réaction du support, tension d’un fil, force d’un ressort ou d’un amortisseur. Le frottement se coche. Une force déjà dessinée est reprise avec son nom.
- **Chaque force part du bon point** : le poids du centre, la réaction et le frottement du contact, la tension de l’attache.
- **La loi s’écrit avec les noms du schéma**, puis ses projections : « Sur x · 0 = m g sin α − f », « Donc N = m g cos α ». Les axes suivent la pente ou restent horizontal et vertical.
- **Le dessin libre reste entier.** Les flèches, le repère et les équations ajoutés sont des objets ordinaires, et un seul Annuler les retire.
- Dans toutes les fenêtres, une case à cocher se lit maintenant sur la même ligne que son texte.

## Fichiers et contrôles

`dist/bilan.js` porte les règles. Tests : `test/force-balance.test.js` (plan incliné dans deux repères, machine d’Atwood, pendule, traction) et `test/browser/force_balance.py`.

## Limites

- Un seul système à la fois, traité comme un point : pas de moments ni de rotation.
- Le support doit être accroché au solide. Un solide simplement posé à côté reçoit une réaction horizontale à cocher.
- La force d’un ressort est dessinée pour un ressort étiré. S’il est comprimé, inverser la flèche.
- La longueur des flèches est indicative.
- Les projections du pendule sont horizontale et verticale, pas polaires.
