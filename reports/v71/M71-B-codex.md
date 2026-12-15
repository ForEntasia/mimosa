# M71-B · Contenu des récipients

15 décembre 2026 · base v70 3069204 · branche ia/v71-v72/contenus-tp

Dans Montages de chimie, choisir Sélection puis cliquer à l’intérieur d’un erlenmeyer, ou sélectionner le contour puis Contenu…. Régler la hauteur à 50 %, le précipité à 10 % et la phase supérieure à 35 %. Les 55 % restants de la hauteur remplie forment la phase inférieure. Les trois couleurs sont indépendantes. La gravité graphique maintient des interfaces horizontales quand le verre tourne. Sans cette option les couches suivent le verre.

Cliquer sur le contour pour déplacer le verre. Utiliser Légende fléchée sur le verre et sur le liquide, puis cliquer sur chaque légende pour modifier séparément son côté et son décalage vertical. Une quantité saisie reste une annotation libre attachée à un point du récipient.

Avant, un nœud sans contents utilise son illustration historique. Après édition, le profil schématique et les polygones découpés sont utilisés, même à vide. Exemple de champ ajouté au nœud

```json
{"contents":{"level":50,"deposit":10,"upper":35,"gravity":true,"colors":["#78523c","#459dd8","#efbe49"]}}
```

Le décalage offset de chaque légende vaut zéro par défaut. Aucun calcul de volume, de mélange ou de débordement. Seules les pièces dotées d’une coupe proposent ce réglage.
