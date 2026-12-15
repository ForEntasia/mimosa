# M67-C · Recette des solutions

15 décembre 2026 · #104 · PR #105 · départ 019fd38 · révision 666fc849a92648cdafb41a431cd359245ec48024.

Deux constructions identiques avec python3 scripts/offline.py mimosa-v67.html. SHA-256 9d1af96b62c38a4403e18d8eb35a3c774058c9b052ec52ce35c0af191f609ad0.

| Contrôle | Observation | Verdict |
|---|---|---|
| Node 24, node --test --test-concurrency=2 test/*.test.js | 298 réussites, zéro échec | OK |
| HCl et NaOH à 0,1 mol/L, 10 mL initiaux, pKe 14 | Équivalence à 10 mL, pH 7. Excès de soude et solution très diluée conformes aux témoins | OK |
| Acide faible de pKa 4,76 | pH supérieur à 8 à l’équivalence. À pH = pKa, les deux fractions exportées valent 50 % | OK |
| Nernst à 25 °C | Pour Q = 1, E = 0,77 V avec E° = 0,77 V. Pente de −0,05916 V par décade pour un électron | OK |
| Limites | Q nul, volume négatif, paramètres absents, nombre d’électrons fractionnaire et température absolue nulle rejetés | OK |
| Mesure à 10 mL | 6,97 dans le CSV de mesure et 7 dans le CSV de calcul, sans mélange | OK |
| Reprise | Import v66, modification, annulation et rétablissement du dessin et des calculs. Dessin identique après rechargement. Mesures réinitialisées, même témoin recalculé | OK |

Chromium 141 sous Playwright, autonome hors connexion à 1366 × 768 et 390 × 700 et modules à 1366 × 768. Exécuter python3 -B test/solutions67.py avec CHROMIUM pointant vers le navigateur. Pour les modules, servir dist avec python3 -m http.server 8757 --bind 127.0.0.1 --directory dist et définir MODULE_URL=http://127.0.0.1:8757/. Le contrôle visuel du titrage a conduit à une vue compacte et à un test de largeur du tracé.

Les imports sont pilotés en partie par le DOM. Données synthétiques, sans appareil de laboratoire, écran tactile physique ni contrôle Firefox. Le fichier mimosa-v66.html reste disponible pour revenir à la version précédente.
