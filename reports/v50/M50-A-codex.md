# M50-A · Sélection par zone

Codex · 14 décembre 2026 UTC · ia/v50/M50-A-selection · [tâche 40](https://github.com/ForEntasia/mimosa/issues/40) · à relire sur la [PR 39](https://github.com/ForEntasia/mimosa/pull/39), révision c27af83.

Le témoin v49 traitait le centre des symboles et les sommets des fils. Les quatre tests de test/selection50.test.js échouaient pour le fil traversé, le symbole tourné partiellement inclus, son étiquette et le contour concave.

Dans dist/canvascontrols.js, une zone commune teste les points, segments et polygones. Les bords comptent. Le mode « Objets touchés » accepte un contact. « Entièrement inclus » vérifie aussi les intervalles entre intersections d’un lasso concave. Un contour plat est ignoré. Dans dist/app.js et dist/mounteditor.js, Maj inverse l’appartenance des objets visés. Le choix de dist/index.html est visuel, sans changement du document.

Dans dist/mountselection.js, le rectangle orienté du symbole et la boîte estimée du texte appartiennent au même objet. Les fils suivent leurs chemins, les cercles de guide sont approchés par 32 segments. Ce ne sont pas des tests au pixel près. Les décorations et les légendes mécaniques spéciales peuvent déborder de ces enveloppes. Les groupes du dessin restent solidaires.

## Validation et relais

- node --test --test-concurrency=2 test/*.test.js, 211 succès, aucun ignoré.
- node --test test/selection50.test.js test/mechanics.test.js, 18 succès après correction.
- python3 scripts/offline.py a50.html, SHA-256 cfe4accfdc798164f5c5316363d7157db6e9bbe2b4ca747dfe900eadab31b7bb, titre intermédiaire v49.
- python3 scripts/check_specs.py et git diff --check réussis.

M50-B doit unifier le pivot et les poignées de montage. M50-C vérifiera les gestes, les champs et les deux zooms dans le navigateur. Pour revenir au témoin, ouvrir une copie dans mimosa-v49.html.
