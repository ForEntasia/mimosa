# M45-A · Actions par cible et protection de la sélection

Codex · [issue #9](https://github.com/ForEntasia/mimosa/issues/9) · branche ia/v45/M45-A-cibles · départ 04034125d551196c6ffcc64c6fe7f391adff116a · en cours

## Journal daté

### 2026-12-14 16:20 UTC

La v44 est intégrée. Seuls ce rapport et le répertoire M45-A/ sont réservés. Aucun changement de programme, de format, d’historique ou de ressource dans ce lot. Lire la [fiche v45](../../specifications/v45.md).

Dans dist/app.js, stage.oncontextmenu annule le menu natif, sans proposer d’action. Le pointerdown ignore le bouton secondaire. Dans dist/mounteditor.js, le canevas ignore aussi ce bouton, mais les vignettes optiques l’utilisent pour les favoris. Préserver ce geste et laisser les champs de saisie au navigateur. Les deux moteurs de sélection ont des règles différentes.

## Relais

Établir le témoin sur mimosa-v44.html puis préciser la matrice des actions. M45-B reste distinct. Aucune fusion v45 autorisée.
