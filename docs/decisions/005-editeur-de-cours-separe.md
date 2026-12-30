# 005 · Un cadre séparé pour les schémas de cours

Date : 22 décembre 2026

## Problème

L’éditeur « Schémas de cours » existait comme application à part, avec ses propres noms, raccourcis et styles, qui seraient entrés en conflit avec ceux de Mimosa.

## Décision

Le garder dans un cadre séparé, à l’intérieur du même fichier HTML. `schemas/src/hote/hote.js` est le seul point de contact. Le schéma est rangé dans le champ facultatif `page.schema`.

## Autre voie écartée

Réécrire ses objets dans le format des montages aurait retiré des réglages.

## Conséquences

- Les deux éditeurs évoluent sans se gêner, et les anciens projets n’ont pas été convertis.
- Certains mécanismes existent en double : sélection, réglages, bibliothèque. Les réunir est prévu dans la feuille de route.
