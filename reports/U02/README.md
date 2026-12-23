# Mimosa · U02 · Point d’arrêt après M3

Le 22 décembre 2026, les trois premières corrections ont été validées sur la branche de travail. La v78.19.1 d’origine reste intacte. Aucune version officielle publiée.

| Correction | Résultat | Tests Node | GitHub Actions et captures |
| --- | --- | ---: | --- |
| M1 · Optique | Le contraste de « Paramétrer » en thème sombre passe de 1,036 à 10,302 pour 1. | 502/502 | [Contrôles M1](https://github.com/ForEntasia/mimosa/actions/runs/51149460942) |
| M2 · Calculer U et I | Le diviseur de 10 V avec deux résistances de 1 kΩ affiche 5 V et 5 mA. La légende est enregistrable et annulable. | 505/505 | [Contrôles M2](https://github.com/ForEntasia/mimosa/actions/runs/51150571105) |
| M3 · Valeurs électriques | Les entrées « 1,5k », « 4k7 » et « 10 kohm » sont normalisées. Une saisie invalide signale l’erreur et conserve la dernière valeur valide. | 507/507 | [Contrôles M3](https://github.com/ForEntasia/mimosa/actions/runs/51151536969) |

Chaque exécution conserve les 2 083 accès inventoriés et contrôle les dix fichiers témoins. Chromium, Firefox et WebKit ont réussi les parcours, dont la relecture des 229 schémas de cours. Les captures sont jointes aux exécutions GitHub Actions. Les journaux locaux de chaque correction figurent dans ce dossier.

## Limites et reprise

Le calcul numérique repose sur les modèles idéaux pris en charge. Pour les circuits réactifs, choisir le régime continu établi ou l’analyse en fréquence. Le libellé ajouté au dessin est une légende modifiable à l’instant du calcul.

Safari natif et les téléphones physiques restent à vérifier. La licence générale et l’accord des auteurs restent en attente. U02 est en cours. M4, le diagnostic des circuits, est la première correction non implémentée.
