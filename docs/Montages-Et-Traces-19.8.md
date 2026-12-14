# Montages et tracés dans Orbital Studio 19.8

## Nœuds et analyse électrique

Dans **Physique → Électricité**, **Numéroter les nœuds** affiche un repère par conducteur connecté. Tous les symboles de masse désignent le nœud 0. Les fils et les étiquettes de réseau participent à la numérotation. Une simple légende graphique ne change pas les connexions.

**Calculer U et I** ouvre les potentiels des nœuds, les tensions et les courants des dipôles, les paramètres symboliques et les équations de Kirchhoff. La polarité et le sens des courants suivent l’ordre des bornes indiqué. La référence se choisit si le montage ne contient pas de symbole de masse. Les noms des composants servent de paramètres, même quand une valeur indicative figure sur le dessin.

- **Laplace / sinusoïdal** utilise les conditions initiales nulles. Pour le régime sinusoïdal établi, remplace p par jω dans les expressions.
- **Continu établi** ouvre les condensateurs et court-circuite les inductances idéales.
- Les ALI sont idéaux en régime linéaire avec une contre-réaction vers l’entrée inverseuse. Les courants d’alimentation, la saturation et la stabilité sont hors modèle.
- Les composants sans modèle linéaire disponible, comme les diodes et transistors, sont signalés. Les calculs donnent les courants de branche des composants. Les cas qui dépassent la limite de développement des polynômes restent exprimés par déterminants, sous réserve d’une matrice inversible.

[Principe du calcul par analyse nodale modifiée — TU Delft](https://analog-electronics.tudelft.nl/topics/NetworkTheory/ModifiedNodalAnalysis.pdf)

## Raccorder et annoter

Dans les ateliers de chimie et de physique, active **Relier**, puis clique sur deux objets. Les bornes compatibles déterminent le raccordement. Pour forcer le choix, vise la borne voulue. L’eau, le liquide, le vide et le gaz ont chacun leur tracé. La verrerie compatible s’emboîte. Les fils électriques se tracent avec leurs coudes et jonctions.

**Légende fléchée** ajoute une annotation à l’endroit cliqué. Clique sur la paroi d’un Erlenmeyer, puis recommence dans le liquide pour poser une deuxième légende. Choisis **À gauche** ou **À droite** pour chacune. Clique sur une légende pour la modifier. Efface son texte pour la supprimer. `1^2` et `1^{2}` donnent `1²`. `1_2` et `1_{2}` donnent `1₂`. Les accolades regroupent aussi plusieurs caractères, comme `SO_{4}^{2-}`.

## Pointes de flèche dans Chimie → Dessin

Avec **Sélection**, clique une fois sur une ligne, un arc ou un autre tracé ouvert. Un bref survol ouvre aussi le menu. Le motif choisi suit la géométrie du tracé et reste modifiable. Les choix comprennent les pointes ouvertes, pleines, inversées ou doubles, les demi-flèches, l’équilibre, la rétrosynthèse, la mésomérie, la butée, le losange et le rond terminal. **Trait seul** enlève les pointes.
