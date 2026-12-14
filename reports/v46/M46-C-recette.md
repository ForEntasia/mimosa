# M46-C · Recette de la candidate v46

[Tâche 20](https://github.com/ForEntasia/mimosa/issues/20) · [PR 21](https://github.com/ForEntasia/mimosa/pull/21) · branche ia/v46/M46-C-recette

Base 6656381 de la PR 19, après la PR 17. La v45 est intégrée. Autonome eb01c67, [sources et tests de faca478](https://github.com/ForEntasia/mimosa/archive/faca4788b83be5c0a403bd2d630d8dd5a9a05515.zip). Aucune fusion v46 dans main.

## Contrôles réalisés

Les 19 fichiers test/*.test.js exécutés individuellement sous Node 24 donnent 195 succès et zéro échec. La vérification scripts/check_specs.py couvre 57 versions et 171 lots. git diff --check sans erreur.

| Parcours sur le HTML en DOM simulé | Verdict |
|---|---|
| Charger un document .orbital enregistré en v45 et ajouter une page | Réussi. La v45 a d’abord rouvert le document témoin pour expliciter les valeurs par défaut des atomes. |
| Modifier la couleur de deux résistances et examiner le SVG pendant la saisie | Réussi. Sauvegarde inchangée pendant l’aperçu. |
| Refuser une échelle nulle et changer de page pendant un brouillon | Réussi. Aucun transfert au retour sur la page. |
| Annuler et rétablir | Réussi. Comparaison des deux pages avec les états attendus. |
| Enregistrer en .orbproj puis rouvrir dans une nouvelle instance | Réussi. Les 2 pages et la page active sont conservées. Les valeurs 1 kΩ et 4,7 kΩ restent distinctes, les deux couleurs valent #168b62. |
| Structure, sortie du champ, Échap et saisie invalide | Réussi. Les trois parcours v46 sont dans test/offline.test.js. |

L’autonome reconstruit est identique octet par octet. SHA-256 b68402f87cd39d3a4291f0ea7fd42482e96ab5751126661b43880d9e21aff248. Identifiant Git du fichier vérifié sur GitHub f274ffcf2024a6e248d01731b6eacfb469ae530a.

## Contrôles restant à effectuer

Les deux lancements Playwright ont échoué avant ouverture de la page. Chrome a reçu SIGTRAP après un refus de setsockopt et Firefox SIGSEGV. Le script navigateur est fourni sans résultat natif. Vérifier également le sélecteur de couleur du système, le pavé tactile, les thèmes et l’encombrement à 600 et 1366 px, notamment en mécanique.

```sh
python3 scripts/offline.py /tmp/mimosa-controle.html
cmp mimosa-v46.html /tmp/mimosa-controle.html
node --test test/*.test.js
python3 -B test/recette46.py mimosa-v46.html
python3 -B test/recette45.py mimosa-v46.html
python3 -B test/interface44.py mimosa-v46.html
```

Utiliser Python avec Playwright et ses moteurs Chromium et Firefox. La PR 21 cible la branche B et la PR 19 cible A. Après validation et autorisation, intégrer dans cet ordre A, B, C en vérifiant les bases. Actualiser le suivi sur main après intégration. Pour revenir à la version stable, ouvrir [la v45](../../mimosa-v45.html) et importer sa sauvegarde.
