# M64-A · Métadonnées spectrales

Codex · 15 décembre 2026 · ia/v64/M64-spectres · #98 · à relire · départ 8b6247d après #97.

Sur v63 les CSV sans en-tête devenaient des transmittances IR et les données en Hz pouvaient passer pour des déplacements. Les deux tests de spectra64 échouaient. spectral.js distingue désormais provenance, famille, ordonnée et orientation. jcamp.js conserve la distinction entre liste de pics et trace. Les données originales restent triées indépendamment de l’affichage.

Node 24 · node --test test/{spectra64,integration,analysis,workbench}.test.js · 24 réussis. Minima à 3300 et 1720 cm⁻¹, axes répétés, unités manquantes et contradictoires contrôlés. Pas de conversion Hz vers ppm. À brancher à la vue et aux exports en M64-B.
