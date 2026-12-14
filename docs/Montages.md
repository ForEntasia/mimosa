# Orbital Studio 19.1 — Atelier Montages

L’onglet **Montages** comporte 114 symboles et 11 montages modifiables. Les familles couvrent l’électricité, l’électronique, la mécanique, l’optique, les fluides, la thermique et le laboratoire. Des axes, vecteurs, trajectoires, points de mesure et étiquettes complètent la bibliothèque.

| Action | Utilisation |
| --- | --- |
| Poser un symbole | Cherche son nom ou filtre par famille. Clique sur sa vignette, puis clique sur la grille. Tu peux aussi déposer la vignette directement sur la grille. Échap quitte la pose. |
| Emboîter | Approche deux bornes opposées du même type. La position s’ajuste et la liaison est créée. Alt maintenu désactive l’aimant pour cette opération. |
| Relier | Clique sur les deux bornes. Les bornes incompatibles sont atténuées pendant le choix. Les fils et conduites utilisent des segments orthogonaux et privilégient les trajets qui évitent les symboles. Les rayons optiques restent rectilignes. Un croisement graphique ne crée pas de connexion électrique. |
| Déplacer, pivoter ou supprimer | Glisse le symbole, utilise les boutons de l’atelier ou les touches fléchées, R et Suppr. Le trajet est recalculé quand le symbole bouge. L’annulation générale reste disponible. |
| Personnaliser | Modifie l’étiquette ou la valeur sous la grille. Le bloc générique permet de dessiner un système absent du catalogue et de choisir le type de ses bornes avant de le relier. |
| Partir d’un exemple | Le panneau **Modèles** propose notamment RLC série, filtre RC, inverseur à ALI, masse–ressort–amortisseur, banc optique, diffraction, hydraulique, distillation et chaîne thermique. Un modèle ajouté à un montage existant est placé à côté. |
| Cadrer et exporter | Les boutons de zoom et de cadrage règlent la vue. Le bouton **SVG** de l’atelier exporte le schéma vectoriel sans grille de travail. L’export général du document permet aussi l’impression PDF et le passage dans LibreOffice. |

Les montages sont enregistrés avec les pages du projet. Dans **Dessin**, double-clique sur un montage pour rouvrir l’édition de ses composants. La V19.1 inclut aussi le travail préparé en V19 sur la sélection par sous-structure, la fusion contrôlée, le pointage sur photo et les calculs de laboratoire.

L’atelier sert à dessiner et annoter. Il n’effectue ni simulation de circuits ni calcul mécanique, optique ou thermique. Il ne valide pas non plus la conformité d’un montage réel. Le routage améliore la lisibilité mais ne garantit pas l’évitement dans tous les cas de forte densité. Les symboles fournis couvrent les familles usuelles et le bloc générique permet de compléter les cas particuliers.

Les 97 tests automatisés passent. Les nouveaux tests couvrent les bornes, le raccordement, le déplacement, la persistance, la validation des 11 modèles et les commandes de démarrage de l’atelier. L’export SVG et les fichiers OpenDocument ont été contrôlés, et le rendu d’un RLC série a été inspecté à partir du SVG rasterisé. L’interaction complète dans un navigateur et l’ouverture interactive dans LibreOffice restent à confirmer.
