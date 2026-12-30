# Choisir et déplacer pareil · M74

Base : `ia/u06/outils-bulles-raccourcis`. Avec l’outil Sélection, les mêmes gestes valent dans les douze ateliers.

| Geste | Effet |
| --- | --- |
| Clic | Choisir |
| Maj + clic | Ajouter ou retirer |
| Glisser dans le vide | Choisir avec un rectangle, Maj ajoute ou retire |
| Glisser un objet | Déplacer |
| Double-clic | Modifier |
| Maj + double-clic | Molécule entière ou système relié |
| Clic droit | Modifier, réglages, presse-papiers, rangement, vue, Supprimer |

## Ce qui était différent

- Structure : le double-clic sur un atome ou une liaison choisissait la molécule. Il ouvre maintenant leur réglage. La sélection de la molécule passe à Maj + double-clic, comme dans les montages, et au clic droit.
- Dessin : Maj + clic sur un tracé perdait les objets déjà choisis. Le menu des pointes recouvrait le pointeur et bloquait le double-clic.
- Montages : un simple clic sur un liquide ouvrait la fenêtre Contenu. Il choisit le récipient, et le double-clic ouvre Contenu. Hors Électricité, le double-clic se perdait quand la feuille était redessinée.
- Schémas de cours : le rectangle suit le réglage « Objets touchés » ou « Entièrement inclus », prend les groupes entiers, et Maj retire aussi. Un clic droit dans le vide ouvre le menu de la feuille.

`Modifier…` et le double-clic appellent la même fonction. Aucune commande n’est retirée.

## Contrôles

`test/browser/gestures.py` parcourt les douze ateliers et échoue sur la version précédente. `test/context-menu-order.test.js` vérifie l’ordre et la conservation des commandes. Contrôles locaux dans Chromium seulement.
