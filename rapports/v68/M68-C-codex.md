# M68-C · Recette hors connexion

15 décembre 2026 · #106 · PR #107 · départ 294e075 · révision b9fe8d1a20392ee405dfc545c0e3a2dad0cccca5.

Deux constructions identiques avec python3 scripts/offline.py mimosa-v68.html. Fichier de 7 825 718 octets. SHA-256 4d8a727c508c7b688a70656e3ad1451cf3245caa98ebfa4c507111c1aef6cdca.

| Contrôle | Observation | Verdict |
|---|---|---|
| Node 24, node --test --test-concurrency=2 test/*.test.js | 302 réussites, zéro échec | OK |
| Ordre 1 sur 1, 0,5 et 0,25 mol/L à 0, 1 et 2 s | k = 0,6931472 s⁻¹ à l’écran, résidus absolus inférieurs à 10⁻⁹ mol/L. CSV de 201 points calculés | OK |
| Ordres 0 et 2 | Paramètres synthétiques retrouvés, unités de k adaptées | OK |
| Bornes | Zéro refusé dans la plage logarithmique et identifié hors plage après modification. Deux points insuffisants | OK |
| Isothermes | Trois courbes, 249,43387854 kPa à 300 K pour 1 mol dans 10 L, export relu | OK |
| Arrhenius et Van ’t Hoff | Trois températures retenues sur quatre et deux tracés par ajustement | OK |
| Catalogue | 50 000 fiches. Même vanilline par nom, CAS et CID. Insertion de sérotonine puis annulation | OK |
| Reprise | Import v67, modification, historique du dessin et des ajustements. Export natif identique après annulation et rechargement. Réglages temporaires réinitialisés | OK |

Sous Node, un essai local donne 408 ms pour créer l’index et 2 à 5 ms pour les requêtes vanilline, CID 1183 et 121-33-5 après indexation. Ces durées dépendent du poste et ne concernent pas la recherche par sous-structure.

Chromium 141 sous Playwright, autonome hors connexion à 1366 × 768 et 390 × 700 et modules à 1366 × 768. Exécuter python3 -B test/kinetics68.py avec CHROMIUM pointant vers le navigateur. Pour les modules, servir dist avec python3 -m http.server 8758 --bind 127.0.0.1 --directory dist et définir MODULE_URL=http://127.0.0.1:8758/. Certaines commandes sont activées par le DOM. Les aperçus des molécules n’ont pas tous été inspectés visuellement. Pas de test tactile physique ni de contrôle Firefox. Retour possible avec mimosa-v67.html.
