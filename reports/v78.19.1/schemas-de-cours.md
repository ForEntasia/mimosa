# Mimosa v78.19.1 · Schémas de cours dans Physique

L’application « Schémas de physique » (version 1.3.0) rejoint l’onglet Physique. Rien n’est retiré : les huit bibliothèques, leurs outils et les commandes de la v78.19 restent en place.

## Utilisation

- **Physique → Schémas de cours** ouvre l’éditeur complet : objets, 229 modèles, banque de montages, images, corrigé, mesures et calculs, exports PNG, PDF, SVG, TikZ et CircuiTikZ.
- Dans chaque bibliothèque, le panneau de droite propose les schémas de la discipline. **Ouvrir le schéma** le pose sur la feuille. **Reprendre ce montage** copie le montage de la page en objets modifiables, sans toucher à l’original.
- **Placer dans Dessin** pose une image du schéma sur la page Dessin. L’original reste modifiable.
- Annuler, rétablir, cadrer, grille, exporter, thème et vue propre agissent sur le schéma ouvert. Les autres commandes sont dans les menus Fichier, Édition, Schéma, Affichage et Aide.
- Chaque page du projet garde son schéma. **Enregistrer** produit alors un fichier `.orbproj`, même avec une seule page. « Mes schémas » reste propre au navigateur.

## Organisation

Les sources sont dans `schemas/`, avec leurs outils et leurs tests. `schemas/src/hote/` contient la liaison et la charte. `node scripts/schemas.mjs` les assemble dans `dist/schemaspage.js`, que `dist/schemas.js` affiche dans un cadre séparé. Ajouter `--catalogue` après un changement de modèles. Construire ensuite l’autonome avec `python3 scripts/offline.py mimosa-v78.19.1.html`.

Le schéma est enregistré dans `page.schema`. La v78.19 conserve ce champ sans l’afficher. Les projets antérieurs s’ouvrent sans migration.

## Contrôles

- Suite Node complète et tests propres aux schémas (`schemas/tests/editeur.py`, `schemas/tests/fusion.py`).
- `python3 test/schemas78191.py` sous Chromium, hors connexion : ouverture et relecture des 229 schémas, pages, rechargement, réouverture de fichier, duplication, menus, thèmes, lien et fenêtre étroite.
- `test/schemas78191.test.js` vérifie qu’aucun identifiant de commande de la v78.19 n’a disparu.

## Limites

- Firefox et Safari restent à contrôler pour cette version. Le même script accepte `firefox` et `webkit`.
- L’image posée dans Dessin est un PNG. Pour un tracé vectoriel, exporter le schéma en SVG ou en PDF.
- L’export LibreOffice et l’export « page active » ne contiennent pas le schéma, sauf s’il a été placé dans Dessin.
- L’historique d’annulation d’un schéma repart de zéro au changement de page.
- La recherche d’images en ligne demande une connexion. Tout le reste fonctionne hors connexion.
- Les formules des schémas n’ont pas été relues par un enseignant.
