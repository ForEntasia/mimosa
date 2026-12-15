# M60-C · Mésomérie

15 décembre 2026 · [PR 89](https://github.com/ForEntasia/mimosa/pull/89) · [Sources testées](https://github.com/ForEntasia/mimosa/archive/c32af688973493c15cf9ec69ec70a8b2ccdf2ef6.zip) · c32af688973493c15cf9ec69ec70a8b2ccdf2ef6

Voir [calcul](M60-A-codex.md) et [affichage](M60-B-codex.md).

263 tests Node réussis, aucun ignoré. Deux constructions identiques, SHA-256 11cbadd73f3e639486c6842748ac4f3d8b81e20a2c4a147d30e57f7ff5dd5852.

- Acétate, O·7 et O·8. Deux formes et deux directions. Charge totale −1 dans les deux cas. Chaque trajet rejoué par electronProduct restitue la clé de la forme visée. Les déplacements de noyaux, changements de repère et transferts de H échouent au contrôle du squelette.
- Limite volontaire à une forme, interruption signalée. Plusieurs chemins sortants vérifiés sur le formamide.
- Firefox ESR hors ligne en 1366 × 768 et 390 × 700. Comparaisons dans les deux sens, quatre atomes par forme. Insertion de deux copies avec une flèche de mésomérie et deux flèches courbes ancrées. Annulation, rétablissement et réouverture comparés après validation. Le choix du menu est temporaire.

```sh
node --test --test-concurrency=2 test/*.test.js
python3 scripts/offline.py /tmp/check60.html
cmp mimosa-v60.html /tmp/check60.html
python3 -B test/firefox60.py mimosa-v60.html /tmp/ff60
```

Le scénario injecte des appels internes dans une copie temporaire. Pas de test Chromium ou tactile réel. Énumération limitée aux règles prises en charge. La liste ne donne pas les poids relatifs des contributions. Après intégration autorisée, reprendre M61-A.
