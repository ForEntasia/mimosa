# M66-C · Recette des orbitales

15 décembre 2026 · #102 · PR #103 · départ 94cb890 · révision 34738b422e2e8739c24693dce283a1b9ea4b8542.

Deux constructions identiques avec python3 scripts/offline.py mimosa-v66.html. SHA-256 ab1876dc283aca6e2fa28ceef7cc3507ef9e48f259eacee410b1424f6fcfadbd.

| Contrôle | Observation | Verdict |
|---|---|---|
| Node 24, node --test --test-concurrency=2 test/*.test.js | 292 réussites, zéro échec | OK |
| Éthène, α = 0 et β = −1 | Liante à −1 avec 2 électrons, antiliante à +1 vide, un plan nodal supplémentaire | OK |
| α = −10 et β = −2 | −12 et −8, poids 1/2 par site, inversion globale sans variation des énergies ni des poids | OK |
| Benzène | Groupes de 1, 2, 2 et 1 orbitales, dégénérescence annoncée | OK |
| Cumulène et β positif | Diagnostic hors modèle, recalcul avec β = −2 | OK |
| 1s, 2p_z et 3d_xy | 1, 2 et 4 lobes | OK |
| Changement de niveau, annulation et rétablissement | Retour à la liante puis à l’antiliante, deux SVG XML lisibles avec description | OK |
| Document v65 | Éthène importé, modification et historique du dessin, export natif identique après annulation puis rechargement. Réglages visuels réinitialisés | OK |

Chromium 141 sous Playwright, autonome hors connexion à 1366 × 768 et 390 × 700 et modules à 1366 × 768. Exécuter python3 -B test/orbitals66.py avec CHROMIUM pointant vers le navigateur. Pour les modules, servir dist avec python3 -m http.server 8756 --bind 127.0.0.1 --directory dist et définir MODULE_URL=http://127.0.0.1:8756/. Les imports sont pilotés en partie par le DOM. Pas d’essai tactile physique ni de contrôle Firefox. Le fichier mimosa-v65.html reste disponible pour revenir à la version précédente.
