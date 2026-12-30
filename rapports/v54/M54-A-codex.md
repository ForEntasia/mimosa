# M54-A · Texte scientifique partagé

Codex · 15 décembre 2026 · ia/v54/M54-A-texte · tâche #64 · départ 45bb558 · à relire

La v53 interprétait les indices en mécanique mais rendait le texte de la feuille littéralement. Le test de départ échouait faute du module partagé. dist/scientifictext.js reprend les conventions de mountNotation. Les chiffres utilisent les caractères Unicode correspondants. Les autres indices et exposants sont des éléments SVG text distincts et positionnés, repris par le parcours de groupes existant dans OpenDocument. Une accolade ouverte sans fermeture conserve le reste de la ligne.

Les textes de feuille, les légendes de flèches et les symboles de montage passent par ce rendu. Les cotes automatiques utilisent les distances du dessin avant mise à l’échelle. Une légende manuelle conserve la priorité. Le fichier natif conserve le texte saisi. Le format reste une notation simple sans composition mathématique imbriquée.

Contrôle avec node --test test/scientific54.test.js puis python3 scripts/offline.py controle.html. Les cas x^2, x_{12}, θ_0, F_{A/B}, 10^{-3} et la saisie incomplète sont couverts. Étape suivante, éditer les trois pointes et les cotes.
