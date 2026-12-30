# M53-C · Réseau à trois branches

Codex · 15 décembre 2026 · ia/v53/M53-C-recette · tâche #62 · à relire

[PR 63](https://github.com/ForEntasia/mimosa/pull/63) · [Sources ZIP](https://github.com/ForEntasia/mimosa/archive/95a8ec737c5b273909407d3619b90cf82998b202.zip) · Révision testée 95a8ec7.

Départ 34c1f3a, après [le contrat](M53-A-codex.md) et [l’interface](M53-B-codex.md). Le lot ajoute test/connections53.py, actualise le titre et package.json et construit mimosa-v53.html.

## Résultats

Chromium hors connexion à 1366 × 768 et 390 × 700. Les deux tailles donnent les mêmes résultats.

| Parcours | Résultat observé |
| --- | --- |
| Créer dans la v52 un raccord en T relié à trois pompes, avec une quatrième pompe disponible | Le fichier .orbital importé dans la v53 restitue exactement le montage |
| Régler la couleur et le diamètre puis déplacer la seconde extrémité | L’aperçu conserve #7531ab et 5 unités. Le premier port, le style et l’identifiant restent inchangés après dépose |
| Échap, annulation pendant le geste | L’aperçu disparaît. Un geste devenu périmé n’écrase pas la modification intervenue entre-temps |
| Annuler, rétablir, déplacer le réseau | Les quatre objets connectés avancent de 12 unités, la pompe déconnectée reste en place |
| Copier et coller | Les trois nouvelles branches ne pointent que vers les quatre nouveaux objets. Le style suit la copie |
| Supprimer, annuler, rétablir, annuler | Restitution exacte des états avec et sans copie |
| Export SVG, sauvegarde native, rechargement puis import en page vide | Couleur et diamètre présents dans le SVG. Le modèle réimporté correspond à celui sauvegardé |

Les contrôles intermédiaires lisent le Blob natif. L’import v52, l’export SVG et la sauvegarde v53 emploient de vrais fichiers téléchargés. Les commandes de barre d’outils sont déclenchées par le DOM, les glissements avec la souris. Les tests Node couvrent les destinations absentes ou incompatibles et le détachement explicite. Le parcours de zoom v52 rejoué sur la candidate avec le titre adapté réussit à 50 et 200 %.

## Reproduction

    node --test --test-concurrency=2 test/*.test.js
    python3 scripts/offline.py controle.html
    cmp controle.html mimosa-v53.html
    BROWSERS=chromium python3 -B test/connections53.py mimosa-v53.html
    python3 scripts/check_specs.py

231 tests Node réussis. Deux constructions identiques, SHA-256 1778d8a5003b84d0fe96c6b838f8e022c030a0e1f386764f6cfc2e682c0e2844. Placer l’autonome v52 à côté de la v53. CHROMIUM et FIREFOX peuvent désigner les exécutables. Refaire le parcours avec BROWSERS=firefox sur un poste équipé. Pas d’essai tactile réel. Conserver une copie du document v52 avant modification, les nouveaux bouts libres nécessitent la v53.
