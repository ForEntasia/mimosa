# M48-B · Vues par page et filtrage

Codex · 14 décembre 2026 à 21 h 27 UTC · ia/v48/M48-B-vues · [tâche 29](https://github.com/ForEntasia/mimosa/issues/29) · [PR 31](https://github.com/ForEntasia/mimosa/pull/31) en brouillon sur [M48-A](M48-A-codex.md) a6377cc · [fiche](../../specifications/v48.md).

## Journal

Code testé [c24671c](https://github.com/ForEntasia/mimosa/commit/c24671c0e08ea3c2065406d5188195e0ed8eeedd). Dans dist/app.js, la session de page mémorise le montage actif et les vues. Le cadrage attend que la surface de dessin soit visible. Dans dist/mounteditor.js, la vue dépend de l’atelier et du montage. Les vues restent visuelles, sans écriture dans le projet ou l’historique. Dans dist/canvascontrols.js, filtrage des champs, dialogues et événements déjà traités.

La première passe Node a donné 201/203. Le second clic d’une liaison mécanique était bloqué et l’annulation sans événement échouait dans le double DOM. La correction distingue les pointeurs concurrents du second clic et tolère l’absence d’événement. Les deux tests ciblés puis la suite entière passent.

## Reproduction depuis la racine

```sh
node --test --test-concurrency=2 test/*.test.js
python3 scripts/offline.py /tmp/nav48b.html
python3 -B test/navigation48.py /tmp/nav48b.html
python3 scripts/check_specs.py
```

Node 24.24.0, 203 succès, aucun ignoré. Python avec Playwright, navigateur hors ligne. SHA-256 du HTML de travail 0b80bc2affb60df193989d75a5d6bbf3f36c94635779ecc8120feab936a16eb2. Ce fichier temporaire porte encore le titre v47. Aucun ancien autonome remplacé.

Dérives maximales en pixels CSS pendant dix allers-retours par type de geste simulé, à 73 % de la largeur et 31 % de la hauteur. Cible ≤ 1 px.

| Navigateur et fenêtre | Dessin | Montage | Retour page et atelier |
|---|---:|---:|---|
| Chromium 1366 × 768 | 0,205378 | 0,187961 | réussi |
| Chromium 390 × 700 | 0,163804 | 0,206638 | réussi |
| Firefox 1366 × 768 | 0,205648 | 0,186193 | réussi |
| Firefox 390 × 700 | 0,164137 | 0,204902 | réussi |

## Relais

État intermédiaire à relire. Seuls les rapports et le suivi suivent le code testé. Aucun changement de code non publié. Conserver les PR 30 et 31 ensemble, sans fusion automatique. Pour revenir au témoin, ouvrir mimosa-v47.html avec une copie de la sauvegarde.

Prochain lot M48-C non réservé. Partir de la tête de la PR 31. Étendre test/navigation48.py au défilement réel du dialogue, au panoramique sans changement de sélection, à la sélection vide et au changement de page dessin masqué. Refaire les mesures après annulation, rétablissement et rechargement. Comparer les données après import historique, sauvegarde, réouverture et export SVG, contrôler les autres ateliers et examiner les captures. Safari et pavé tactile physique non vérifiés. Préparer ensuite le paquet v48, les notes et l’archive après validation. La v47 demeure la dernière version intégrée.
