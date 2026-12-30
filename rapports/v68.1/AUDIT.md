# Banque de réactions · Audit de la candidate v68.1

15 décembre 2026 · [PR 109](https://github.com/ForEntasia/mimosa/pull/109) · base 008eb6f · reprise de 0adefda. La v68 reste la version intégrée.

## Couverture

Le test compare dans les deux sens les couples identifiant et liste ordonnée de pages du relevé initial, retiré en v78.19.14, et de la [banque](../../dist/reactionbank.js). Les 41 clés restantes ont été ajoutées. Les 182 fiches du relevé ont chacune un identifiant unique, pour 232 renvois à 65 pages imprimées. Les 81 fiches organiques incluent des étapes et des variantes. Les 12 exemples OpenStax gardent leur provenance sans page du Formulaire.

Le relevé couvre des bilans, modèles et réactions. Il ne prouve pas l’exhaustivité du livre. Les 47 fiches marquées comme déduites comprennent notamment les équilibres reconstruits, des mécanismes types et les virages. Une page désigne un point de repère. Les formulations et exemples de structures sont pédagogiques.

## Rapprochements et limites

- Le texte extrait du Formulaire PCSI-PC-PSI, 9ᵉ édition, comporte 416 pages. Le décalage constaté est de 12 pages. Contrôle ciblé des pages 262–263, 273 et 386–388. Les figures sans couche texte, en particulier le cycle au rhodium p. 262, et le reste du livre demandent une relecture sur le PDF original.
- Annexe F, 17 couples acide-base, 25 demi-équations rédox et sept zones de virage. Les caractères extraits pour HCN et Hg(I) sont ambigus. Vérifier le fac-similé avant d’attribuer une erreur au livre. La banque affiche Hg₂²⁺ + 2 e⁻ ⇌ 2 Hg.
- Les deux crotonisations partagent un bilan et diffèrent par la catalyse. Plusieurs indicateurs présentent les mêmes couleurs. Le nom et l’intervalle de pH les distinguent. Les renvois multiples, par exemple MnO₄⁻/Mn²⁺ p. 273 et 387, restent sur une fiche.
- Les tests comptent éléments et charges sur les 49 couples acide-base ou rédox et 13 autres bilans. Les schémas avec substituants génériques, intermédiaires, polymères et réactifs omis restent à contrôler manuellement.
- Les 62 illustrations du relevé et les 12 exemples historiques produisent des graphes. La connectivité illustrée est partielle. L’inversion SN2, la géométrie E de l’exemple E2 et la sélectivité Z de Lindlar demandent une lecture de la notice. La génération des graphes ne certifie pas leur stéréochimie.

## Vérifications reproductibles

Avec Node 24.22.3 et Python 3, depuis la racine du dépôt.

1. Reconstruire avec `python3 scripts/offline.py mimosa-v68.1.html`. Deux constructions identiques de 7 856 999 octets, SHA-256 `c0f95504afc837cddf30153d2be71901e10b8a427cde5f8fe1a8b5dc73341445`. La reconstruction témoin avec les sources v68 donne l’autonome historique à l’octet près.
2. Exécuter `node --test --test-concurrency=2 test/*.test.js` puis `node --test --test-isolation=none test/*.test.js`. Les 44 fichiers et les 310 tests passent. Le DOM simulé couvre la recherche sans résultat, Lindlar, le choix texte ou structure, la sauvegarde, la réouverture et l’annulation.
3. Relancer `python3 test/reactions681.py` avec Playwright et Chromium installés. Le navigateur a échoué au démarrage dans l’environnement de validation (opération système interdite). Import v68, Ctrl+K, affichage à 1366 × 768 et 390 × 700 et réouverture en navigateur réel restent à valider avant fusion.
