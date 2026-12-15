# M64-B · Zones, candidats et intégration

Codex · 15 décembre 2026 · ia/v64/M64-spectres · #98 · PR #99 · départ c2704e6 · à relire.

workbenchview.js sépare le sens d’affichage des abscisses et propose des bornes ajustables autour des pics. Les candidats viennent des bandes IR ou des déplacements des groupes carbonés du dessin (model.js, spectral.js). app.js distingue les CSV estimés des données importées. style.css adapte les commandes aux fenêtres étroites. Les zones ne changent pas le document.

Le test de l’intégration échouait avant ajout de zoneArea. Node 24, 284 tests réussis, dont bornes interpolées, pas irréguliers et listes de pics. Chromium hors connexion, première vérification aux deux largeurs réussie.

La ligne de base est supposée nulle. L’aire est signée et le rapport est relatif à la première zone. Pas de multiplet ni d’intégrale sur une liste de pics. Contrôler les CSV et la reprise v63 dans M64-C.
