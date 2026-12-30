# M55-C · Géométrie moléculaire hors ligne

Codex · 15 décembre 2026 · ia/v55/M55-C-recette · tâche #74 · à relire

[PR 75](https://github.com/ForEntasia/mimosa/pull/75) · [Sources ZIP](https://github.com/ForEntasia/mimosa/archive/746f2a8e56dc61461d249e2521fe40fbe3c01fb0.zip) · Révision testée 746f2a8.

Départ 6fc33d0 après [les angles](M55-A-codex.md) et [l’édition](M55-B-codex.md). Le lot ajoute test/geometry55.py, aligne le titre et package.json et construit mimosa-v55.html.

## Résultats

Chromium hors connexion à 1366 × 768 et 390 × 700. Les deux tailles donnent les mêmes résultats.

| Parcours | Résultat observé |
| --- | --- |
| Ouvrir en v55 un .orbital créé en v54 à partir de N[C@@H](C)C(=O)O | Descripteur (S) affiché |
| Déplacer l’azote puis nettoyer cette sélection | L’azote se déplace, les autres atomes et les liaisons restent identiques. (S) est conservé. Annuler puis rétablir restitue les deux états |
| Cliquer quatre carbones successifs | Trois longueurs de 42 unités et deux angles de 120°. Distance entre les extrémités égale à 42 × √7, confirmant l’alternance |
| Remplacer le deuxième carbone par O puis annuler | Les liaisons restent identiques. Le carbone est rétabli |
| Ajouter une triple liaison puis tenter une liaison de plus sur le carbone saturé | Alignement sur 84 unités. Le conflit de valence est indiqué sans modification du document |
| Fusionner deux hexagones | 10 sommets et 11 liaisons. Une annulation et un rétablissement restituent les graphes. Le nettoyage local laisse le cycle fixe |
| Recharger puis réimporter le projet multipage en page vide | Le graphe fusionné est restitué après prise en compte des valeurs par défaut de validation. Sur la première page, modèle inchangé et centre (S) conservé |

Le test utilise la souris et les raccourcis du clavier. Des commandes sont déclenchées dans le DOM. Les contrôles intermédiaires lisent le Blob de sauvegarde. Les fichiers .orbital et .orbproj sont téléchargés pour les réimportations.

## Reproduction

    node --test --test-concurrency=2 test/*.test.js
    python3 scripts/offline.py controle.html
    cmp controle.html mimosa-v55.html
    BROWSERS=chromium python3 -B test/geometry55.py mimosa-v55.html
    python3 scripts/check_specs.py

244 tests Node réussis. Deux constructions identiques, SHA-256 05aa4bc7d09e0bca193c9408a71a73799f61b6ae09b4b6f0f5b3ae63749d60d7. Placer l’autonome v54 à côté de la v55. CHROMIUM et FIREFOX peuvent désigner les exécutables. Refaire le parcours avec BROWSERS=firefox sur un poste équipé. Pas d’essai tactile réel. Aucun changement de format. La v54 peut signaler à tort une valence dépassée sur une jonction aromatique.
