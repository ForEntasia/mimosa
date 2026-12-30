# M50-C · Recette des transformations

Codex · 14 décembre 2026 UTC · ia/v50/M50-C-recette · à relire
[Tâche 44](https://github.com/ForEntasia/mimosa/issues/44) · [PR 45](https://github.com/ForEntasia/mimosa/pull/45) · [Spécifications](../../specifications/v50.md) · [Sources ZIP](https://github.com/ForEntasia/mimosa/archive/3411a0f1720441110d83cc0d36988dedec4d77da.zip)

Départ 3764acc de la PR 43 après [M50-A](M50-A-codex.md) et [M50-B](M50-B-codex.md). Code testé 3411a0f. Les changements suivants concernent les notes et le suivi. Le lot C ajoute test/selection50.py, ajuste la largeur du sélecteur dans dist/style.css, aligne dist/index.html et package.json et construit mimosa-v50.html.

## Résultats sur le filtre RC passe-bas

Chromium 158 hors ligne, 1366 × 768 et 390 × 700. Les deux tailles donnent les mêmes verdicts.

| Parcours | Résultat |
|---|---|
| Ctrl+A dans la recherche | Texte sélectionné intégralement. |
| Douze rotations par R | Retour des centres, orientations et références de connexion. Les tests Node comparent aussi les coordonnées des bornes et des coudes. |
| Rectangle et lasso, deux zooms, deux règles | Contour visible pendant le geste. Les cinq identifiants de composants et le total de onze éléments concordent pour le circuit entier tourné, étiquettes comprises. |
| Maj et lasso plat | Maj retire les objets déjà sélectionnés. Le lasso plat ne sélectionne rien. |
| Poignée ronde puis coin du cadre | Rotation de 30°, échelle commune et références des connexions inchangées. Échap abandonne le premier essai de taille. |
| Historique | Une annulation restaure le montage tourné. La suivante retrouve la géométrie initiale. Deux rétablissements restaurent le montage redimensionné. |
| Rechargement puis miroir horizontal | Montage enregistré identique. Symétrie autour du pivot puis retour exact après annulation. |
| Captures | Cadre, poignées et pivot visibles aux deux largeurs sur les aperçus examinés. |

Le premier essai lisait le titre de l’inspecteur mécanique dans l’atelier électrique. Le test utilise désormais le compteur de sélection du montage. Les boîtes de texte sont estimées, les cercles de guide sont approchés et la sélection ne suit pas chaque pixel des symboles. Les fils orthogonaux peuvent être recalculés. La sélection et les poignées sont propres à la session.

## Reproduction et relais

```sh
node --test --test-concurrency=2 test/*.test.js
python3 scripts/offline.py controle.html
cmp controle.html mimosa-v50.html
BROWSERS=chromium python3 -B test/selection50.py mimosa-v50.html captures
python3 scripts/check_specs.py
git diff --check
```

214 tests Node réussis, aucun ignoré. Reconstruction identique, SHA-256 c152fa953a3fdc39ee59eb258b3f8cbfc6ad911fedd35f76bde5bfe3d974286a. Les variables CHROMIUM et FIREFOX peuvent indiquer les exécutables.

Prochain contrôle avec BROWSERS=firefox sur la commande de recette. Firefox indisponible ici. Les gestes sont simulés et certaines commandes sont activées directement dans le DOM. Les autres ateliers n’ont pas tous été parcourus dans un navigateur. Vérifier les versions précédentes avant intégration. Pour revenir au témoin, ouvrir une copie du projet exporté dans la [v49](../../mimosa-v49.html).
