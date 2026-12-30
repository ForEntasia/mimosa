# M61-C · Mécanismes réactionnels

15 décembre 2026 · [PR 91](https://github.com/ForEntasia/mimosa/pull/91) · [Sources testées](https://github.com/ForEntasia/mimosa/archive/bcf2f313a9032a91ecbaec774b2dcb3da168dd8a.zip) · bcf2f313a9032a91ecbaec774b2dcb3da168dd8a

Voir [calcul](M61-A-codex.md) et [affichage](M61-B-codex.md).

267 tests Node réussis, aucun ignoré. Deux constructions identiques, SHA-256 ee86d159a4ed7efe958e47b6ef5892aeb289c2b53f7820d61e1f940be1de61e9.

- Substitution modèle Cl⁻ + CH₃Br avec Na⁺ spectateur. Liaison C–Cl formée et C–Br rompue. Quatre atomes explicites conservés avec leurs repères et charge nette nulle. L’omission du spectateur à la deuxième étape produit un bilan incomplet. Les flèches détachées et les indices de paire invalides sont refusés.
- Firefox ESR hors ligne en 1366 × 768 et 390 × 700. Déplacement du donneur, contrôle de l’ancrage, annulation et rétablissement. Deux étapes successives, modification de la première, signalement de la seconde. Réouverture après validation du document avec les instantanés et les textes.

```sh
node --test --test-concurrency=2 test/*.test.js
python3 scripts/offline.py /tmp/check61.html
cmp mimosa-v61.html /tmp/check61.html
python3 -B test/firefox61.py mimosa-v61.html /tmp/ff61
```

Le scénario injecte des appels internes dans une copie temporaire. Pas de test Chromium ou tactile réel. Seules les flèches à deux électrons prises en charge sont calculées. La conservation du graphe ne prouve pas la faisabilité. Le moteur ne détecte pas une espèce absente dès le départ. Prévoir toutes les espèces sur la première page et garder une copie v61, car la v60 ignore les instantanés. Après intégration autorisée, reprendre M62-A.
