# M48-C · Navigation de la candidate v48

Codex · 14 décembre 2026 UTC · ia/v48/M48-C-recette · à relire
[Tâche 32](https://github.com/ForEntasia/mimosa/issues/32) · [PR 33](https://github.com/ForEntasia/mimosa/pull/33) · [Spécification](../../specifications/v48.md) · [Sources testées](https://github.com/ForEntasia/mimosa/archive/f4724ef97423f336b518593f62fb8c3501b90719.zip)

Départ 13f68d5 de la PR 31, après la PR 30. La [v47 perdait la vue du montage](M48-A-codex.md) au retour sur la première page. La reconstruction du [lot B](M48-B-codex.md) donne le même SHA-256 que son rapport. La candidate f4724ef étend test/navigation48.py, aligne dist/index.html et package.json et ajoute mimosa-v48.html. Les anciens autonomes restent intacts.

## Contrôles hors ligne

Node 24.24.0, Python 3.12 et Playwright avec Chromium 158.0.8127.0. Dix allers-retours par geste simulé, au point situé à 73 % de la largeur et 31 % de la hauteur. Dérive maximale en pixels CSS, cible ≤ 1.

| Fenêtre | Structure avant / après réouverture | Montage initial | Après annulation / rétablissement | Après réouverture |
|---|---|---|---|---|
| 1366 × 768 | 0,205377 / 0,205396 | 0,187961 | 0,187979 / 0,187979 | 0,187945 |
| 390 × 700 | 0,163804 / 0,163824 | 0,206638 | 0,206649 / 0,206649 | 0,206651 |

| Parcours sur les deux fenêtres | Verdict |
|---|---|
| Défilement à la molette dans l’aide | Réussi, le dialogue défile et la transformation du dessin reste identique. |
| Retour entre deux pages, dessin masqué et passage par les huit ateliers physiques | Réussi, retour aux vues enregistrées pendant la session. |
| F sans sélection puis panoramique au bouton central avec bécher sélectionné | Réussi, message explicite puis déplacement sans désélection ni modification du projet. |
| Import multipage v47, ajout du bécher, annulation et rétablissement | Réussi, les données correspondent aux deux états enregistrés. |
| Rechargement puis réimport du projet | Réussi, égalité des données JSON et export SVG du montage identique octet par octet. |
| Captures structure et montage | Contrôle visuel des quatre aperçus, surfaces et objets visibles. |

Le premier essai sur le document initial brut a montré des champs facultatifs complétés à la lecture, dont isotope et radical. Le témoin est donc enregistré après une réouverture en v47. Le test compare ensuite les données entières sans retirer de champs. La caméra reste propre à la session.

## Reproduction et relais

```sh
node --test --test-concurrency=2 test/*.test.js
python3 scripts/offline.py controle.html
cmp controle.html mimosa-v48.html
BROWSERS=chromium python3 -B test/navigation48.py mimosa-v48.html captures
python3 scripts/check_specs.py
git diff --check
```

203 tests réussis, aucun ignoré. Reconstruction identique, SHA-256 e4e51957ef117af9c95b7bcec8666f00e48ffd6f9953d239f56dff3b13a5bb4c. CHROMIUM et FIREFOX peuvent indiquer les exécutables. Sans BROWSERS, les deux moteurs sont demandés.

Le binaire Firefox était absent. Prochaine vérification avec BROWSERS=firefox sur la commande de recette, puis examen des captures. Safari, pavé tactile physique et essais détaillés de chaque atelier physique restent non vérifiés. Les derniers changements après f4724ef concernent la documentation et le suivi. Attendre la revue des trois PR avant intégration. Pour revenir à la version intégrée, ouvrir [la v47](../../mimosa-v47.html) avec une copie de la sauvegarde.
