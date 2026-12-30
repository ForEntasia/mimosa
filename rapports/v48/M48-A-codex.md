# M48-A · Navigation commune

Codex · 14 décembre 2026 à 21 h 26 UTC · ia/v48/M48-A-navigation · base v47 071c17f · [fiche](../../specifications/v48.md) · [tâche 28](https://github.com/ForEntasia/mimosa/issues/28) · [PR 30](https://github.com/ForEntasia/mimosa/pull/30) en brouillon.

## Journal et validation

[a6377cc](https://github.com/ForEntasia/mimosa/commit/a6377ccbb71d1bc368c4380e10ff1d4fa16a7b42) modifie dist/canvascontrols.js, dist/app.js et dist/mounteditor.js. Les deux éditeurs utilisent le même sens de facteur avec leurs bornes historiques. Un pincement actif prime sur sa molette. Le bouton central réserve le panoramique. Le raccourci de cadrage explique une sélection vide en montage. Aucun changement de format ni de ressource.

| Parcours | Attendu | Résultat |
|---|---|---|
| test/navigation48.py sur mimosa-v47.html, Chromium 1366 × 768 | Dérive ≤ 1 px et retour à la vue | 0,2054 px en dessin et 0,1880 en montage. Échec au retour, largeur 960 au lieu de 800 |
| node --test test/navigation48.test.js sur v47 | Unités, pincement unique, champs ignorés | 1/3, double traitement et filtrage en échec |
| Même commande sur a6377cc | Unités et pincement corrigés | 2/3, filtrage confié à B |

## Relais

Ne pas intégrer seul. La première suite de B a révélé deux régressions de capture du pointeur, corrigées dans [la PR 31](https://github.com/ForEntasia/mimosa/pull/31). Vérifier sur B avec node --test --test-concurrency=2 test/*.test.js. Les parcours physiques et la recette finale restent ouverts. Revenir à mimosa-v47.html pour le témoin. Seul ce rapport suit le code de A.
