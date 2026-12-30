# Des messages visibles et tout au clavier · M29 et M48

30 décembre 2026 · v78.19.7

## Messages

Un message paraît près de la feuille dans trois cas. Les autres messages restent dans la ligne d’état.

| Cas | Durée |
| --- | --- |
| Un clic sans effet, avec ce qu’il faut faire : « Sélectionne d’abord… », « Ces bornes sont déjà reliées. Choisis une autre borne. » | 6 secondes |
| Un résultat hors de vue : copie, téléchargement, favori | 3 secondes |
| Une erreur | Jusqu’à « Fermer » |

Changer d’atelier efface les messages. Une erreur interne du programme n’affiche plus de texte technique en anglais, mais une phrase et la marche à suivre. Le détail reste dans la console du navigateur.

## Clavier

- **Aller à la feuille** est le premier arrêt de tabulation : Tab puis Entrée, contre 1 027 appuis à l’origine en Électricité.
- **Un seul Tab** pour entrer dans une liste de symboles ou de fiches, un seul pour en sortir. Les flèches passent d’une carte à l’autre, Début et Fin vont aux bouts.
- Sur un symbole : Entrée le pose au centre, `*` l’ajoute aux favoris, `?` ouvre sa fiche.
- **F6** passe à la zone suivante, Maj+F6 à la précédente, y compris depuis Schémas de cours et pendant une saisie. Chaque zone retrouve l’élément quitté.
- En Dessin, R tourne l’objet choisi de 30°, comme dans les montages.

## Fichiers et contrôles

`dist/messages.js`, `dist/parcours.js`, `keyboard.always` dans `dist/clavier.js`. Tests : `test/messages.test.js`, `test/browser/messages.py`.

## Limites

- Le choix des messages à montrer se fait d’après leur début de phrase. Un nouveau message doit suivre le même ton pour paraître.
- Dans les montages, on ne passe pas encore d’un objet à l’autre avec Tab. Schémas de cours le permet déjà.
- Après la v78.19.7 : en Structure, R tourne de 30° quand plusieurs atomes sont choisis. Pour un atome seul, une liaison seule ou sans sélection, R reste l’outil Cycle.
- Aucun lecteur d’écran, vrai Safari ni vrai téléphone n’a été essayé.
