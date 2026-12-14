# M46-B · Inspecteur commun aux deux canevas

14 décembre 2026 · [Tâche 18](https://github.com/ForEntasia/mimosa/issues/18) · [PR 19](https://github.com/ForEntasia/mimosa/pull/19) · ia/v46/M46-B-interface

Base 7836d43 sur [M46-A](M46-A-codex.md), PR 17. La PR 19 cible cette branche afin de séparer les deux lots. La v45 intégrée demeure inchangée.

## Résultat

Le premier test sur deux résistances échouait en l’absence du panneau. 4a4b603 a branché le module sur structure, dessin et montages. La [révision contrôlée](https://github.com/ForEntasia/mimosa/commit/d7601ed6b06a60cba5da65636debf50fb7f78dda) complète le contrôle de l’aperçu SVG, de la palette et du passage entre champs.

En structure et en dessin, ouvrir l’inspecteur. En montage, sélectionner deux résistances avec Maj et clic. Le panneau commun apparaît sous le canevas. Une différence de valeurs donne un champ vide avec l’indication « valeurs multiples ». Saisir une couleur hexadécimale ou choisir une teinte. Entrée ou la sortie du champ valide la saisie, Échap l’abandonne. Les contrôles spécialisés restent disponibles en sélection simple. Les restrictions du lot A restent applicables aux fils, guides, symboles sans couleur modifiable et objets connectés.

Les aperçus ne modifient que le SVG. Le composant contrôle le document, la sélection et l’atelier avant d’appeler la transaction existante. Il écarte les saisies identiques ou invalides. Aucun nouveau format de sauvegarde.

## Vérification

- node --test-name-pattern=v46 test/offline.test.js passe les deux parcours sur le HTML reconstruit en DOM simulé. Le premier vérifie le tracé des deux résistances, les valeurs 1 kΩ et 4,7 kΩ, la sauvegarde pendant l’aperçu, Échap, Entrée suivie de blur, annulation et rétablissement, palette, focus et rechargement du document. Le second contrôle le refus d’une couleur invalide, un ancien champ après changement de sélection et la validation à la perte de focus en structure.
- 194 tests réussis, zéro échec en lançant les 19 fichiers test/*.test.js individuellement avec Node 24.24.0. python3 scripts/check_specs.py vérifie 57 versions et 171 lots. git diff --check sans erreur.
- python3 scripts/offline.py /tmp/mimosa46b.html donne le SHA-256 12431d12314b20c5bc68f3af397a4d8958f85a90869130f17459700a1d96eada. Il s’agit d’une construction de contrôle. Le titre reste v45 en attendant la candidate M46-C.

## Suite

Préparer M46-C sur cette révision. Vérifier dans Chrome et Firefox le focus au clavier, la palette native, la saisie tactile, l’encombrement sur petit écran et les changements de page ou d’atelier. L’essai local de Firefox sans interface n’a produit aucune capture. Les tests simulés ne prouvent pas ces comportements natifs. Rejouer l’import et l’export du projet complet, tester les menus v45 et l’affichage en mécanique. Aligner le titre, le paquet, les notes et l’autonome v46 avant intégration. Pour revenir à la version stable, utiliser mimosa-v45.html.
