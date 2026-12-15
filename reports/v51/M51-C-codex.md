# M51-C · Recette des groupes et calques

Codex · 15 décembre 2026 · ia/v51/M51-C-recette · à relire
[Tâche 49](https://github.com/ForEntasia/mimosa/issues/49) · [PR 50](https://github.com/ForEntasia/mimosa/pull/50) · [Spécifications](../../specifications/v51.md) · [Sources ZIP](https://github.com/ForEntasia/mimosa/archive/fc86fdea4a36c68960ed60b973657b1190ebda39.zip)

Départ 27f25c3 de la branche [M51-B](M51-B-codex.md) après [M51-A](M51-A-codex.md). La PR 50 regroupe B et C. Révision testée fc86fde, suivie de documentation et de métadonnées. Le lot C ajoute test/groups51.py, aligne le titre et package.json et construit mimosa-v51.html.

## Résultats

Chromium 158 hors ligne, 1366 × 768 et 390 × 700. Les deux tailles donnent les mêmes verdicts.

| Parcours | Résultat |
|---|---|
| Filtre RC, deux groupes imbriqués | Un parent verrouillé exclut les trois composants de Ctrl+A. Les deux autres restent sélectionnables. |
| Entrée et sortie | Après entrée dans les deux groupes, un enfant remonte d’un niveau. Les coordonnées restent identiques. Une annulation et un rétablissement restituent les états enregistrés. |
| Changement de calque et lasso | La sélection du groupe déplace trois composants sur le calque Schéma. Une fois ce calque masqué, seuls les deux autres composants sont repris au lasso. |
| Bloc sur pente et SVG | Les libellés P et N sont présents à l’origine et absents après masquage des forces. Les liaisons du fichier natif sont inchangées. |
| Persistance | Après rechargement puis ouverture du fichier .orbital dans une page vide, les données des deux montages correspondent à celles enregistrées, hiérarchie et visibilité comprises. |
| Copie du calque Forces masqué | Deux forces et leurs supports sont copiés. Le déplacement de la copie laisse les positions initiales intactes. Annuler et rétablir restituent les deux états. Le SVG montre deux P et deux N après réaffichage. |

Les aperçus des dialogues ont été examinés aux deux largeurs sur la version de travail B. Le premier essai visait un rectangle transparent recouvert par le dessin. Le scénario clique désormais au centre du symbole. Certaines commandes sont déclenchées directement dans le DOM. Les contrôles ne couvrent pas toutes les combinaisons d’ateliers, de calques et de périphériques.

## Reproduction et relais

```sh
node --test --test-concurrency=2 test/*.test.js
python3 scripts/offline.py controle.html
cmp controle.html mimosa-v51.html
BROWSERS=chromium python3 -B test/groups51.py mimosa-v51.html captures
python3 scripts/check_specs.py
git diff --check
```

222 tests Node réussis, aucun ignoré. Reconstruction identique, SHA-256 ae26e512e6f4cb9ddf5868b0e4e968f91add7128a5b37e0e8863c4bf96da6d20. CHROMIUM et FIREFOX peuvent désigner les exécutables.

Prochaine vérification avec BROWSERS=firefox sur la commande de recette. Firefox non vérifié. Le niveau d’entrée reste propre à la session. Vérifier les versions précédentes avant intégration. Pour revenir à la [v50](../../mimosa-v50.html), utiliser une copie du fichier natif, les groupes imbriqués peuvent être perdus.
