# 003 · Un document en JSON, relu avec contrôle

Date : décembre 2026, complétée le 30 décembre

## Problème

Un fichier peut venir d’une autre version, avoir été abîmé ou contenir des valeurs inattendues.

## Décision

Un projet est un texte JSON : des pages, et sur chaque page des atomes, des liaisons et des objets reliés par identifiant, jamais par position dans une liste. Tout document ouvert passe par `validateProject` et `validateDoc`, qui refusent une valeur invalide. Un champ inconnu est gardé tel quel, sans être interprété.

## Autre voie écartée

Ignorer les champs inconnus. Un fichier ouvert puis enregistré par une version plus ancienne aurait perdu des données.

## Conséquences

- Les tests rouvrent des projets de neuf versions antérieures et vérifient que rien ne change.
- Des champs facultatifs permettent d’ajouter une fonction sans changer le numéro de format.
- Toute nouvelle propriété doit être déclarée dans `dist/objets.js` et contrôlée.
