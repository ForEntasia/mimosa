# M63-A · Calculs séparés

Codex · 15 décembre 2026 · ia/v63/M63-proprietes · #96 · à relire
Base v62.1 5c36191 de la PR #95.

Les trois tests de properties63 échouaient sur cette base. Les totaux existaient mais les comptes d’électrons et les vecteurs par liaison manquaient. oxidation.js expose l’attribution par extrémité. polarity.js calcule les charges indépendamment de la géométrie puis les vecteurs en D si le modèle le permet. Aucun champ persistant ajouté.

Node 24 · node --test test/{properties63,analysis,workbench,simplified}.test.js · 25/25. Éthanol, CO₂, eau, ion ammonium, coordonnées confondues et but-2-ène vérifiés. Les charges de liaison excluent les charges formelles. Prochain contrôle M63-B dans les deux dialogues.
