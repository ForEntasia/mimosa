# Décrire tous les objets pareil · M76

30 décembre 2026 · v78.19.9

`dist/objets.js` donne la même fiche à un atome, une liaison, un tracé, une pièce, un fil ou une construction : numéro, type, place, angle, taille, couleur, calque, groupe, nom, note. Ce qui n’a de sens que pour la chimie, les circuits ou l’optique reste à part, dans `propre`.

La fiche est une lecture commune. Le format des fichiers ne change pas : un projet enregistré avec cette version s’ouvre dans les précédentes, et inversement. Les prochaines étapes (historique, pages) s’appuient dessus.

## Ne rien perdre

Un champ ajouté par une autre version de Mimosa est gardé tel quel à l’ouverture et à l’enregistrement, pour le projet, la page, le montage et chaque objet. Avant, il disparaissait. Dans Schémas de cours, un objet d’un type inconnu reste dans le projet, et un message prévient qu’il ne s’affiche pas.

Un champ connu mais invalide reste refusé. Un champ inconnu est limité à 20 000 caractères, avec 32 champs au plus par objet. Il n’est jamais interprété.

## Contrôles

`test/objects.test.js` relit deux fois les dix projets témoins et compare chaque objet. `test/browser/course_objects.py` fait de même pour un schéma de cours.

## Limites

- Dans Schémas de cours, un champ inconnu ajouté à un objet connu n’est pas gardé. L’objet entier ou le champ de la feuille, si.
- Une version de Mimosa antérieure à la v78.19.9 supprime toujours les champs qu’elle ne connaît pas.
