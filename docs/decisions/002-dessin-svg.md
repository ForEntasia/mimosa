# 002 · Dessiner en SVG

Date : décembre 2026

## Problème

Les schémas doivent rester nets à l’impression, se modifier objet par objet et s’exporter vers d’autres logiciels.

## Décision

Représenter la feuille en SVG. Chaque symbole possède son tracé et ses points d’attache dans un repère local ; une transformation s’applique aux deux ensemble.

## Conséquences

- L’export SVG et PDF reprend le même dessin que l’écran, sans les poignées ni les guides.
- La sélection s’appuie sur les éléments de la page, ce qui évite un calcul de collision à part.
- Sur une page de plusieurs milliers d’objets, le nombre d’éléments devient la limite.
