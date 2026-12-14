# M46-A · Champs de l’inspecteur universel

14 décembre 2026 · [Tâche 16](https://github.com/ForEntasia/mimosa/issues/16) · [PR 17](https://github.com/ForEntasia/mimosa/pull/17) · ia/v46/M46-A-inspecteur

Base main 14a1dd6 après fusion v45. Le [témoin initial](https://github.com/ForEntasia/mimosa/commit/6dab73852b86c427ddddba92bc2a88516f2c6187) échoue faute de module. En v45, renderSelection masque le panneau de structure au-delà d’un objet. Le montage lit les champs d’une pièce individuelle. La validation de paint accepte resistor et refuse earth. La [révision testée](https://github.com/ForEntasia/mimosa/commit/08b2100ac1c80a8a4790730e725ac80b503d3bf3) fournit un contrat sans modifier l’interface.

## Champs du premier lot

| Sélection | Champ et unité | Conditions |
|---|---|---|
| Atomes, liaisons chimiques et dessins | Couleur hexadécimale | Absence de surcharge représentée par null |
| Atomes | Charge en charges élémentaires | Entier de −15 à 15, hors abréviations |
| Textes | Corps en unités SVG | 8 à 60, défaut 15 |
| Pièces | Nom et échelle relative | 100 caractères, facteur 0,25 à 4 hors connexions |
| Pièces compatibles | Couleur | Optique ou illustration de type objet. Conserver opacité, épaisseur et échelle du symbole |
| Physique | Note et valeur libre | Valeur si même type. Ω, F, H et V sont des indications sans conversion automatique |

inspectSelection calcule l’intersection. mixed distingue une valeur hétérogène du défaut. Afficher le placeholder sans l’écrire. Une cible absente, masquée, verrouillée ou non prise en charge bloque le groupe entier. Les fils et guides ne sont pas édités par ce module. Les outils de géométrie existants restent responsables du déplacement des bornes.

## Vérification et relais

- node test/inspector46.test.js donne huit succès. Deux résistances de 1 kΩ et 4,7 kΩ conservent leurs données après coloration et passage par JSON puis validateMount. Contrôles de sélection périmée, calques, limites, décimales françaises, objets mixtes, raccords et aperçus successifs.
- Les 19 fichiers test/*.test.js exécutés individuellement sous Node 24.24.0 donnent 192 succès et zéro échec. python3 scripts/check_specs.py vérifie 57 versions et 171 lots. L’autonome v45 reste identique après reconstruction.
- Pour M46-B, ajouter inspector à scripts/offline.py après mounts et avant ses consommateurs. Raccorder le panneau dans app.js et mounteditor.js. Conserver la référence initiale du document et invalider le brouillon à tout changement de page, de sélection ou d’atelier, y compris un aller-retour. Passer les identifiants courants à previewField. Afficher le résultat transitoire sans l’enregistrer. Entrée ou perte de focus valide une seule fois après contrôle du modèle, Échap abandonne. Si la référence renvoyée est inchangée, ne rien empiler.
- Les tests actuels ne couvrent pas encore l’interface, l’annulation réelle ni le cycle complet d’import d’un projet. Rejouer ces scénarios en M46-C sur les deux moteurs. La v45 intégrée reste utilisable sans cette branche.
