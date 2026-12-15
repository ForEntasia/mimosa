# M58-C · Contrôles de stéréochimie

15 décembre 2026 · [PR 85](https://github.com/ForEntasia/mimosa/pull/85) · [Sources testées](https://github.com/ForEntasia/mimosa/archive/fedb0f5619448aca9409c74690fee0e2222ceeba.zip) · fedb0f5619448aca9409c74690fee0e2222ceeba

Voir [calcul](M58-A-codex.md) et [affichage](M58-B-codex.md).

256 tests Node réussis, aucun ignoré. Deux constructions identiques, SHA-256 d975d005a8f6cec00253161e55cad47b88749c55b9ca15ca34b2b1177b3a72b0.

- Première différence Cl/F à la sphère 4. La projection revient à son état initial après douze rotations sans modifier les coordonnées. Une rotation du dessin conserve R, une inversion du coin donne S.
- Les deux but-2-ènes donnent E et Z. Le but-2-ène sans indication et les substituants égaux ne reçoivent pas de descripteur. Le butane-2,3-diol donne trois formes dont une méso.
- Firefox ESR hors ligne en 1366 × 768 et 390 × 700. Comparaison dépliée, rotation, groupe 4, priorités E/Z et inversion avec annulation et rétablissement vérifiés. Au redémarrage, la structure normalisée et le descripteur S sont conservés. La rotation de la projection est temporaire. Le premier contrôle de capture masquait son témoin derrière la boîte de dialogue. Le test corrigé le place dans la boîte.

```sh
node --test --test-concurrency=2 test/*.test.js
python3 scripts/offline.py /tmp/check58.html
cmp mimosa-v58.html /tmp/check58.html
python3 -B test/firefox58.py mimosa-v58.html /tmp/ff58
```

Le scénario injecte des appels internes dans une copie temporaire. Pas de test Chromium ou tactile réel. Modèle limité aux règles CIP 1a, 1b et 2 implémentées. Certaines branches aromatiques et priorités dépendant de descripteurs auxiliaires restent indéterminées. Énumération limitée par défaut à 64 combinaisons et 180 atomes. Après intégration autorisée, reprendre M59-A.
