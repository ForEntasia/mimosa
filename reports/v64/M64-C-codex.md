# M64-C · Validation de l’autonome

Codex · 15 décembre 2026 · ia/v64/M64-spectres · #98 · PR #99 · départ 20c7938 · à relire.
Titre et package 64.0.0, autonome produit deux fois avec scripts/offline.py, fichiers identiques. SHA-256 95f9deccd6de442946deb359ae17f3327c367dfd7be9df9d1301bc12b8fc34ab.

| Parcours | Observation | Verdict |
|---|---|---|
| Node 24, node --test --test-concurrency=2 test/*.test.js | 284 réussis | OK |
| JCAMP-DX de test, deux minima IR | 3300 et 1720 cm⁻¹, déplacement graphique après inversion et CSV identique, O–H candidat | OK |
| CSV RMN simulé, deux zones | Avertissement sur les unités, aires 3 et 2, rapport 2/3 et annotation avec guillemets relue | OK |
| Estimations du dessin | Les CSV IR et RMN indiquent leur provenance distincte de l’import | OK |
| Document v63 | Éthanol, eau, annulation et rétablissement, comparaison des exports natifs et reprise après rechargement | OK |
| Firefox | Non disponible dans cet environnement | Non testé |

Chromium hors ligne à 1366 × 768 et 390 × 700 avec BROWSERS=chromium python3 -B test/spectra64.py mimosa-v64.html. La fenêtre étroite exige l’ouverture de l’inspecteur. Commandes en partie activées par le DOM, aucun geste tactile physique contrôlé.

Les spectres et annotations restent temporaires. Après rechargement, le document est identique et la trace est réimportée pour refaire la mesure. Ces données synthétiques contrôlent les calculs, sans valider les estimations sur un appareil réel. Rejouer avec BROWSERS=firefox sur un poste équipé, puis relire #99.
