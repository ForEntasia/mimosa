# M59-C · Conformations

15 décembre 2026 · [PR 87](https://github.com/ForEntasia/mimosa/pull/87) · [Sources testées](https://github.com/ForEntasia/mimosa/archive/3bc0cff23ba7a87ec6e42684c996a62d96e04399.zip) · 3bc0cff23ba7a87ec6e42684c996a62d96e04399

Voir [calcul](M59-A-codex.md) et [affichage](M59-B-codex.md).

259 tests Node réussis, aucun ignoré. Deux constructions identiques, SHA-256 05ad463380a1fde82355e4764aa0ddc0fa2024db896437b7f60bbd24a0f40921.

- Butane à 180°, +60°, −60° et 0° dans les deux sens. Mesure sur le fragment 3D conforme. Dièdre XYZ de −90° reconnu malgré les H implicites. Axe absent ou dégénéré et substituant colinéaire refusés.
- Deux bascules de chaise restituent les atomes, les liaisons et les coordonnées. Contrôle du méthylcyclohexane et des positions 1,2 à 1,4 en cis et trans.
- Firefox ESR hors ligne en 1366 × 768 et 390 × 700. Newman et la vue spatiale changent ensemble sans modifier le document. Contrôle des marges sur quatre préréglages. Insertion de chaise, annulation et rétablissement vérifiés. Au redémarrage, la structure normalisée est conservée. Les réglages de la fenêtre sont temporaires.

```sh
node --test --test-concurrency=2 test/*.test.js
python3 scripts/offline.py /tmp/check59.html
cmp mimosa-v59.html /tmp/check59.html
python3 -B test/firefox59.py mimosa-v59.html /tmp/ff59
```

Le scénario injecte des appels internes dans une copie temporaire. Pas de test Chromium ou tactile réel. Modèles locaux illustratifs sans minimisation d’énergie. En absence de XYZ, la disposition initiale ne prédit pas la configuration spatiale. Après intégration autorisée, reprendre M60-A.
