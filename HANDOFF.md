# Passation · 15 décembre 2026

**v55 candidate sur ia/v55/M55-C-recette** · [Autonome](mimosa-v55.html) · [Angles](reports/v55/M55-A-codex.md) · [Édition](reports/v55/M55-B-codex.md) · [Recette](reports/v55/M55-C-codex.md)

Après les PR des v53 et v54, relire #71, #73 puis #75. Révision testée 746f2a8, 244 tests Node et parcours Chromium hors ligne à deux largeurs réussis. Refaire avec BROWSERS=firefox python3 -B test/geometry55.py mimosa-v55.html sur un poste équipé. Vérifier la v54 avant intégration.

**v54 candidate sur ia/v54/M54-C-recette** · [Autonome](mimosa-v54.html) · [Texte](reports/v54/M54-A-codex.md) · [Pointes](reports/v54/M54-B-codex.md) · [Recette](reports/v54/M54-C-codex.md)

Après les PR #59, #61 et #63 de la v53, relire #65, #67 puis #69. Révision testée df07403, 236 tests Node et parcours Chromium hors ligne à deux largeurs réussis. Refaire avec BROWSERS=firefox python3 -B test/scientific54.py mimosa-v54.html sur un poste équipé. Vérifier la v53 avant intégration.

**v53 candidate sur ia/v53/M53-C-recette** · [Autonome](mimosa-v53.html) · [Contrat](reports/v53/M53-A-codex.md) · [Interface](reports/v53/M53-B-codex.md) · [Recette](reports/v53/M53-C-codex.md)

Relire les PR #59, #61 et #63 dans cet ordre. Base intégrée 2632d81 via #57. Révision testée 95a8ec7, 231 tests Node réussis et réseau à trois branches vérifié sous Chromium hors connexion à deux largeurs. Prochaine vérification sur un poste équipé, BROWSERS=firefox python3 -B test/connections53.py mimosa-v53.html.

**Intégration des v48 à v52** · Les 14 PR sont réunies dans le même historique. Repartir de main pour M53-A. Les consignes de fusion plus bas sont historiques. Vérification Firefox encore à faire.

## Historique des candidates

**v52 candidate sur ia/v52/M52-C-recette** · [Autonome](mimosa-v52.html) · [Calcul](reports/v52/M52-A-codex.md) · [Interface](reports/v52/M52-B-codex.md) · [Recette](reports/v52/M52-C-codex.md)

Après #50, relire #52, #54 puis #56. Révision testée 9d5e050, 227 tests Node réussis et deux passages sous Chromium hors ligne à deux largeurs et deux zooms. Refaire avec `BROWSERS=firefox python3 -B test/snap52.py mimosa-v52.html` sur un poste équipé. Vérifier l’intégration des candidates v48 à v51 avant livraison. La v47 demeure sur main.

**v51 candidate sur ia/v51/M51-C-recette** · [Autonome](mimosa-v51.html) · [Appartenance](reports/v51/M51-A-codex.md) · [Organisation](reports/v51/M51-B-codex.md) · [Recette](reports/v51/M51-C-codex.md)

La PR #47 prolonge la PR #45. La PR #50 réunit B et C après #47. Sur fc86fde, les 222 tests Node et les parcours Chromium hors connexion ont réussi à deux largeurs. Prochaine vérification sur un poste équipé de Firefox Playwright, `BROWSERS=firefox python3 -B test/groups51.py mimosa-v51.html captures`. Relire les PR de la v48 à la v51 dans l’ordre avant livraison. La v47 demeure sur main.

**v50 candidate sur ia/v50/M50-C-recette** · [Autonome](mimosa-v50.html) · [Zones](reports/v50/M50-A-codex.md) · [Pivot](reports/v50/M50-B-codex.md) · [Recette](reports/v50/M50-C-codex.md)

Les PR #41, #43 et #45 prolongent la PR #39. Révision testée 3411a0f, 214 tests Node réussis et parcours Chromium hors ligne sur deux largeurs. Relancer `BROWSERS=firefox python3 -B test/selection50.py mimosa-v50.html captures` avec Firefox Playwright. Vérifier les captures et l’intégration des v48 et v49 avant livraison. La v47 demeure sur main.

**v49 candidate sur ia/v49/M49-C-recette** · [Autonome](mimosa-v49.html) · [Témoin](reports/v49/M49-A-codex.md) · [Récupération](reports/v49/M49-B-codex.md) · [Recette](reports/v49/M49-C-codex.md)

Les PR #35, #37 et #39 prolongent la PR #33. La v47 reste intégrée sur main. Vérifier la v48 avant toute livraison de la v49. Sur la révision 26ffc53, 207 tests Node réussis et parcours Chromium hors ligne à deux largeurs. Prochaine vérification sur un poste avec Firefox Playwright, `BROWSERS=firefox python3 -B test/documents49.py mimosa-v49.html`. Relire les branches dans l’ordre des dépendances. Aucune fusion automatique.

**v48 candidate sur ia/v48/M48-C-recette** · [Autonome](mimosa-v48.html) · [Témoin A](reports/v48/M48-A-codex.md) · [Vues B](reports/v48/M48-B-codex.md) · [Recette C](reports/v48/M48-C-codex.md)

PR #30, #31 et #33 en brouillon. Code testé f4724ef, 203 tests Node réussis et recette Chromium hors ligne sur deux tailles. Sur un poste avec Playwright et Firefox installé, lancer `BROWSERS=firefox python3 -B test/navigation48.py mimosa-v48.html captures`. Vérifier les captures et la dérive ≤ 1 px, puis relire la pile dans cet ordre. Fusion et release en attente.

**v47 intégrée dans main** · [Autonome](mimosa-v47.html) · [Rapport v47](reports/v47/M47-C-codex.md)

Les PR #17, #19 et #21 ont apporté l’inspecteur de la [v46](mimosa-v46.html). Les PR #23, #25 et #27 ont ajouté les bibliothèques et la recherche de la v47. Les 20 fichiers de tests Node ont réussi en local sur la version candidate. Les limites des contrôles dans le navigateur figurent dans les rapports [v46](reports/v46/M46-C-recette.md) et [v47](reports/v47/M47-C-codex.md).

## Historique

**v45 intégrée** · [Autonome](mimosa-v45.html) · [Sources ZIP](https://github.com/ForEntasia/mimosa/archive/0f3e00dc47f1f1a1d21a15f3bf6fa2fe0142da26.zip) · [Recette](reports/v45/M45-C-recette.md)

Les contributions [#11](https://github.com/ForEntasia/mimosa/pull/11), [#13](https://github.com/ForEntasia/mimosa/pull/13) et [#15](https://github.com/ForEntasia/mimosa/pull/15) ont rejoint main dans cet ordre. La dernière a été redirigée vers main après fusion de sa base. Révision intégrée 0f3e00d. Les six contrôles de [M45-B](reports/v45/M45-B-codex.md) complètent la recette C. Les 18 fichiers de tests Node passent sur les sources réunies. Le HTML reconstruit correspond au SHA-256 du rapport C. Les tests navigateur sont ceux de la candidate, la relance locale de Chrome a échoué avant ouverture du fichier. Pour revenir à la version précédente, importer sa sauvegarde dans [la v44](mimosa-v44.html).
