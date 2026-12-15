# M57-C · Contrôles de Lewis

15 décembre 2026 · [PR 83](https://github.com/ForEntasia/mimosa/pull/83) · [Sources testées](https://github.com/ForEntasia/mimosa/archive/a346cd679194455683026643e304b065322d7f01.zip) · a346cd679194455683026643e304b065322d7f01

Voir [bilan électronique](M57-A-codex.md) et [placement](M57-B-codex.md).

252 tests Node réussis, aucun ignoré. Deux constructions identiques, SHA-256 9ad4fe897c847f987e2808bda22d392264d84d885b40066113df75c47690819a.

Firefox ESR hors ligne en 1366 × 768 et 390 × 700. En vue Lewis puis développée, deux doublets pour H₂O, zéro pour NH₄⁺, quatre pour Cl⁻ et cinq pour les deux O du carboxylate. Les bascules conservent les atomes et liaisons. Le test radical distingue un point des deux traits. Sept clics simulés par appels au cycle rétablissent le calcul. Annulation et rétablissement vérifiés. Au second démarrage, trois paires manuelles sur O sont conservées et la réinitialisation en restitue deux. Les positions automatiques sont recalculées.

```sh
node --test --test-concurrency=2 test/*.test.js
python3 scripts/offline.py /tmp/check57.html
cmp mimosa-v57.html /tmp/check57.html
python3 -B test/firefox57.py mimosa-v57.html /tmp/ff57
```

Le scénario injecte des appels internes dans une copie temporaire. Pas de test Chromium ou tactile réel. Les collisions entre annotations éloignées du centre ou bloquées manuellement restent possibles. Pour revenir en arrière, ouvrir une sauvegarde dans la v56. Après intégration autorisée, reprendre la stéréochimie en M58-A.
