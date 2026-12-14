# M46-C · Recette de la candidate v46

[Tâche 20](https://github.com/ForEntasia/mimosa/issues/20) · [PR 21](https://github.com/ForEntasia/mimosa/pull/21) · branche ia/v46/M46-C-recette

Base 6656381 de la PR 19, après la PR 17. La v45 est intégrée. Autonome corrigé, [sources et tests de 186c0af](https://github.com/ForEntasia/mimosa/archive/186c0aff81caeeaa7faaf706fede86c7e6087989.zip). Aucune fusion v46 dans main.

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

L’autonome reconstruit est identique octet par octet. SHA-256 3f54f743face11aed02a30862ce03b1193d791e6b4c2492ed94ab1279d25bf24. Identifiant Git du fichier vérifié sur GitHub 0cd948f112ec9d82046ef8a7cd4f6a6c53c32f53.

## Recette Firefox ESR 153.9.0

À 600 × 520, la deuxième rangée de champs était coupée. Le test de hauteur échouait sur eb01c67. Le correctif conserve les champs sur une rangée défilante pour les fenêtres étroites ou basses.

Les sept parcours du [test Firefox](../../test/firefox46.py) réussissent sur 186c0af. Le thème clair a été vérifié en 390 × 700, 600 × 520, 1024 × 768, 1366 × 768 et 1920 × 1080. Le thème sombre a aussi été vérifié en 600 × 520 et 1366 × 768.

Le script utilise Firefox ESR en mode capture, un profil temporaire par scénario et Pillow. Une copie temporaire de l’autonome reçoit des événements DOM synthétiques. Le script contrôle les deux valeurs distinctes, le refus d’une échelle nulle, l’aperçu, Échap, Entrée, Ctrl+Z et Ctrl+Y, les limites verticales des champs et la visibilité de Valeur après focus. Les captures restent dans le dossier de sortie choisi. Le document autonome publié ne contient aucun code de test.

## Contrôles restant à effectuer

Les lancements Playwright locaux échouent avant affichage. Chrome ne peut pas créer son socket et Firefox ESR standard ne démarre pas sous Playwright. Restent à vérifier le parcours de téléchargement et réimport en navigateur, les menus v45 dans les deux moteurs, le sélecteur natif, le pavé tactile et les outils de mécanique.

```sh
python3 scripts/offline.py /tmp/mimosa-controle.html
cmp mimosa-v46.html /tmp/mimosa-controle.html
node --test test/*.test.js
python3 -B test/firefox46.py mimosa-v46.html /tmp/mimosa-captures
python3 -B test/recette46.py mimosa-v46.html
python3 -B test/recette45.py mimosa-v46.html
python3 -B test/interface44.py mimosa-v46.html
```

Utiliser Python avec Playwright et ses moteurs Chromium et Firefox. La PR 21 cible la branche B et la PR 19 cible A. Après validation et autorisation, intégrer dans cet ordre A, B, C en vérifiant les bases. Actualiser le suivi sur main après intégration. Pour revenir à la version stable, ouvrir [la v45](../../mimosa-v45.html) et importer sa sauvegarde.
