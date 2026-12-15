# M65-C · Recette hors connexion

15 décembre 2026 · #100 · PR #101 · révision 5a36cce4205aa2f003442d5ce3aad149f9be857f · départ 0f15424.

Deux générations identiques avec python3 scripts/offline.py mimosa-v65.html. SHA-256 c18c84e79893b8a8e930157ae695c327504a6dbb96e1dcbecf3b032144ba4b63.

| Contrôle | Résultat observé |
|---|---|
| Node 24.24.0, node --test --test-concurrency=2 test/*.test.js | 289 réussites, aucun échec |
| CCM | 24/60 et axe inversé redimensionné (150, 30, 102) donnent 0,40. Front au dépôt et saisie vide refusés |
| Chromatogramme | Deux maxima non séparés signalés. Aire 11 après correction, 15 brute. Annulation et rétablissement vérifiés |
| Étalons | Gammes dégénérées refusées. 2,2 mg/L hors gamme signalé |
| Rechargement puis import du JSON | Même échantillon enregistré, date, trace, annotation et aire brute. Historique temporaire |
| Motif mesuré | Intensités 75 et 25, second pic à 33,333 % du maximum |
| JCAMP-DX lacunaire | Deux tronçons, un seul extremum, intégration indisponible |
| Reprise de la recette v64 | Ancien document v63, annulation, rétablissement, extrema IR et CSV RMN conformes |

Chromium 141 hors connexion à 1366 × 768 et 390 × 700. Lancer python3 -B test/instruments65.py avec CHROMIUM pointant vers le navigateur. Pour le parcours précédent, exécuter test/spectra64.py sur mimosa-v65.html avec BROWSERS=chromium après adaptation locale du titre attendu en v65. Firefox exclu de la recette v65. Données synthétiques, sans appareil de laboratoire ni écran tactile physique.
