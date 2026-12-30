# M52-A · Cibles des montages

Codex · 15 décembre 2026 · ia/v52/M52-A-cibles · tâche #51 · départ 7e0c264 (v51 candidate)

Dans la v51, snapMount cherche les ports après arrondi à la grille dans un rayon de 18 unités du dessin. À 50 % et 200 % ce rayon est différent à l’écran. Pour les axes, deux distances identiques favorisent le dernier objet parcouru. Le nouveau test échoue initialement faute de smartMountSnap.

Le calcul dans dist/mounts.js utilise les coordonnées brutes et une distance en pixels CSS. Un port compatible et disponible a priorité sur un point géométrique, puis viennent les alignements. À égalité, l’identifiant départage les candidats. Une marge de 3 px favorise le précédent dans le rayon autorisé. Les surfaces finies de la pente, du rail et du sol suivent rotation, échelle et symétrie. Le bloc utilise son pied. Les autres symboles utilisent leur centre et les coins de leur enveloppe locale.

Les cinq essais de test/snap52.test.js passent, y compris les permutations, une dépose sur support tourné, les objets masqués et la limite diagonale. Rejouer avec node --test test/snap52.test.js. Les intersections correspondent aux axes de centres, sans recherche de croisements de courbes. Prochaine étape en B, connecter ce calcul au geste et afficher les repères sans les enregistrer.
