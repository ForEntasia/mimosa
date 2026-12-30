# L’optique : une image qui suit l’objet · M37

30 décembre 2026 · v78.19.15

- **Une seule fenêtre.** « Construire l’image » et « Paramétrer » ouvrent la même : focale, position OA, hauteur et nombre de rayons. La nature de l’image s’y affiche pendant la saisie. Sur une feuille vide, elle pose la lentille et l’objet.
- **Les rayons un par un.** « Rayon suivant », près de l’objet, trace le rayon parallèle à l’axe, puis celui qui passe par O, puis celui qui passe par F, avec une phrase pour chacun.
- **L’image suit la souris.** L’objet glisse le long de l’axe, au millimètre. Alt le libère.
- **Une phrase claire.** « Image réelle · renversée · agrandie (γ = −2) », ou « Image à l’infini » quand l’objet est au foyer.
- **Les repères** : F, F′, l’axe optique et le sens positif.

## Fichiers et contrôles

`dist/optics.js` calcule la construction et la phrase, `dist/mounteditor.js` porte la fenêtre et les gestes. Les constructions déjà enregistrées gardent leurs deux rayons et leur aspect. Tests : `test/optique-u10.test.js` (les trois rayons se croisent bien sur l’image pour quatre cas) et `test/optique_u10.py`.

## Limites

- Une seule lentille mince à la fois. L’image donnée par une première lentille ne sert pas d’objet à la suivante.
- Les miroirs sphériques n’ont pas encore cette fenêtre.
