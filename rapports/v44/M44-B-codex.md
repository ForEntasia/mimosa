# M44-B · Refonte v44

Codex · 14 décembre 2026 UTC · [issue #5](https://github.com/ForEntasia/mimosa/issues/5) · [PR #6](https://github.com/ForEntasia/mimosa/pull/6) · [branche](https://github.com/ForEntasia/mimosa/tree/ia/v44/M44-B-interface) · à relire

## Journal daté

### 2026-12-14 16:03 UTC

Depuis main a6186bc, après [la matrice M44-A](https://github.com/ForEntasia/mimosa/pull/4) (7219a08). Le commit 3e800d8 ajoute test/interface44.py. La v43 donne 0 px à 600 × 768 en électricité, les lignes automatiques des deux barres de montage absorbant la hauteur du SVG.

### 2026-12-14 16:07 UTC

[7d9f020](https://github.com/ForEntasia/mimosa/commit/7d9f020403f0c11d25e3b067fc76fe5cd31309d4) modifie dist/index.html, dist/app.js, dist/style.css, dist/mounteditor.js et test/interface44.py. Navigation domaine puis atelier, quatre actions fichier, menus bornés par la fenêtre et sous-menus intégrés. Les panneaux Symboles et Modèles ont des états indépendants. Les commandes de recherche révèlent le bon panneau. E réaffiche les propriétés de la sélection mécanique. Les hauteurs des barres défilantes sont bornées pour préserver la feuille. La feuille de montage garde un fond clair pour le contraste des dessins existants. Préférences locales uniquement, sans changement du projet, des calculs, des licences ou des ressources.

## Validation

| Parcours | Environnement | Attendu | Observé | Verdict |
|---|---|---|---|---|
| node --test test/*.test.js | Node 24.24 | 177 réussis | 177/177 | OK |
| python3 scripts/offline.py mimosa-v44.html puis python3 test/interface44.py mimosa-v44.html | Chromium 158, Firefox 153 hors ligne | Hauteur ≥ 120 px en physique, clavier, persistance des panneaux, recherche, menus dans la fenêtre | 390, 600, 1024, 1366 et 1920 px sur les deux moteurs | OK |
| Projet v41 et duplication d’un diviseur de tension | Deux moteurs en modules et autonome | Annuler, rétablir, exporter et rouvrir sans perte JSON | 4/4 | OK |

## Relais et point de reprise vérifiable

Dernier code testé 7d9f020, seule la présente note suit ce test. Lancer d’abord la construction et le test ci-dessus. La recette comparative, les captures, la documentation de version et l’archive relèvent de [M44-C #7](https://github.com/ForEntasia/mimosa/issues/7), sur une branche dérivée de cette PR. Relecture indépendante et pavé tactile physique non vérifiés. À petite largeur, faire défiler les barres et utiliser Tab pour atteindre les commandes hors champ. Retour arrière par réouverture de mimosa-v43.html. Pas de fusion ni d’autre travail local nécessaire pour ce lot.
