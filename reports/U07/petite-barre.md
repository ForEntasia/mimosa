# Une petite barre près de l’objet · M19

30 décembre 2026 · v78.19.4

Choisir un objet avec l’outil Sélection affiche ses actions les plus courantes juste à côté.

| Choix | Actions |
| --- | --- |
| Un objet | Tourner, Dupliquer, Couleur, Supprimer |
| Plusieurs objets | Tourner, Aligner, Grouper, Dupliquer, Couleur, Supprimer |
| Une liaison, une flèche, un vecteur, un rayon | Style, Inverser, puis Couleur et Dupliquer si elles ont un sens, Supprimer |

- La barre se pose au-dessus, dessous, à droite ou à gauche. Elle ne couvre ni l’objet ni ses poignées, évite les panneaux et gêne le moins possible les voisins. Sans place libre, elle ne paraît pas.
- Échap ferme d’abord la liste ouverte (Couleur, Aligner), puis annule la sélection.
- Un atome seul ne propose pas « Tourner », qui serait sans effet. Un fil ne propose pas « Inverser ».
- Dans Schémas de cours, la barre existante quitte le coin de la feuille et suit l’objet.
- **Couleur** vaut maintenant pour tous les symboles de montage, y compris électriques, aussi dans l’inspecteur commun. « Couleur automatique » rend l’apparence d’origine.

## Fichiers

`dist/barrette.js` place et dessine la barre. `drawingActions` (`dist/app.js`) et `quickActions` (`dist/mounteditor.js`) donnent les actions. `pres` (`schemas/src/code/21-rendu.js`) place celle des schémas de cours.

## Contrôles

`test/object-bar.test.js` pour le placement et la conservation des couleurs, `test/browser/object_bar.py` dans les deux écrans. `test/browser/gestures.py` part désormais d’un point libre pour un encadrement dans Schémas de cours, la barre étant au-dessus de l’objet choisi.

## Limites

- Sous 700 px de large, la barre ne paraît pas : le bouton Propriétés garde les mêmes commandes.
- Au-delà de 600 objets sur la feuille, elle ne paraît pas non plus, pour garder une feuille fluide.
- Une version de Mimosa antérieure à la v78.19.4 refuse un montage dont un symbole électrique ou mécanique est coloré.
