# L’électricité : du schéma au résultat · M36

30 décembre 2026 · v78.19.16

- **Les études sont rangées comme en cours** dans Calculer : Lois, Temps, Fréquence, Électronique. Celles qui conviennent au circuit de la feuille viennent d’abord. Le tri suit le circuit pendant qu’il change.
- **Une étude grise dit pourquoi** : « Il manque un condensateur ou une bobine », « Un composant n’est pas linéaire », « Il n’y a pas d’ALI sur le schéma ».
- **U et I s’écrivent sur le schéma.** « Écrire U et I sur le schéma… » pose une flèche et une valeur près de chaque dipôle, en continu ou en sinusoïdal. Changer une valeur met tout à jour. Relancer la commande les retire.
- **La convention se choisit** : générateur pour les sources et récepteur ailleurs, récepteur partout, ou les flèches déjà posées.

## Fichiers et contrôles

`dist/etudes.js` porte le tri, les raisons et les valeurs. Les valeurs sont recalculées depuis le circuit et ne sont jamais enregistrées : le montage ne garde que `readings`, avec la fréquence. Tests : `test/studies.test.js` et `test/browser/studies.py` (diviseur 12 V, 1 kΩ, 2 kΩ : 4 V, 8 V et 4 mA).

## Limites

- Chaque composant doit avoir une valeur. Sinon Mimosa nomme celui à compléter.
- En sinusoïdal, seules les valeurs efficaces s’affichent, sans les phases. Elles restent dans « Puissances et énergie ».
- Les diodes ne sont calculées qu’en continu, avec leur modèle idéal.
- Sur un schéma serré, deux valeurs peuvent se toucher : écarter les pièces.
