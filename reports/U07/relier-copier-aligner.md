# Relier, copier, aligner · M28, M30 et M31

30 décembre 2026 · v78.19.6

## Relier sans se tromper

- Une borne survolée grossit. Pendant le geste, le lien paraît en pointillé et la borne d’arrivée se colore.
- Avec Sélection, un clic sur une borne choisit la pièce. Il faut glisser pour créer une liaison. Avec Relier, deux clics suffisent toujours.
- Si le fil met un composant en court-circuit, l’aperçu passe en orange et nomme le composant. Le fil reste possible, et le message rappelle comment l’annuler.

## Copier et coller partout

- Couper, Copier, Coller et Dupliquer ont les mêmes raccourcis dans les douze ateliers : Ctrl+X, C, V, D.
- La copie se pose sous la souris. Si la souris est encore sur l’original, la copie se décale à côté. Au clic droit, elle se pose au point cliqué.
- Entre deux ateliers incompatibles, Mimosa propose de poser une image sur la feuille Dessin. L’original reste modifiable.
- Un montage de physique collé dans Schémas de cours devient des objets modifiables.
- Un texte copié ailleurs entre-temps (SMILES, MOL) garde la priorité dans Structure.

## Aligner

- En Structure et en Dessin, un bord ou un centre qui passe en face d’un autre objet s’y colle, avec un trait fin. Alt désactive l’aide.
- Dans les montages, l’aide existait pour une pièce. Elle vaut maintenant aussi pour plusieurs pièces déplacées ensemble.

## Fichiers et contrôles

`dist/alignement.js` calcule les guides. `shareCopy` et `pasteForeign` (`dist/app.js`) relient les presse-papiers. `test/alignment.test.js`, `test/browser/clipboard.py`. `scripts/inventaire.mjs` accepte qu’une commande de copie ait gagné son raccourci.

## Limites

- Safari n’envoie pas toujours l’évènement de collage hors d’un champ. Mimosa colle alors sa dernière copie interne.
- L’image d’une copie n’est plus modifiable. Une sélection trop lourde est refusée avec un message.
- Si le navigateur refuse l’accès au presse-papiers, Mimosa se fie à sa dernière copie interne.
- Le court-circuit est cherché sur les dipôles à deux bornes, comme dans « Réseaux ».
