# Passation · 14 décembre 2026

**Version fonctionnelle intégrée · v44** — [autonome](mimosa-v44.html) · [sources](mimosa-v44-sources.zip) · [recette](reports/v44/M44-C-codex.md)

La reprise v44 puis son intégration ont été autorisées. Les PR [#4](https://github.com/ForEntasia/mimosa/pull/4), [#6](https://github.com/ForEntasia/mimosa/pull/6) et [#8](https://github.com/ForEntasia/mimosa/pull/8) ont été fusionnées dans main, respectivement dd0e4f4, e8e5e9a et ae65755. Contrôles sur ae65755 réussis, 178 tests Node et autonome identique après reconstruction. Une relecture visuelle indépendante et le pavé tactile physique restent hors de cette validation. Les notes de préintégration de l’archive reflètent sa date de création.

## Reprise v45 · Branche de validation

La candidate v45 se trouve sur la [PR 15](https://github.com/ForEntasia/mimosa/pull/15), au-dessus de la PR 13. Lire le [rapport M45-C](reports/v45/M45-C-recette.md). Les PR 11 et 13 sont des dépendances. Comparer les têtes réelles avant intégration, reprendre leurs éventuels changements puis rejouer les contrôles. Aucun de ces lots n’est déclaré fusionné ici.

### Historique de la reprise initiale

1. Lire [AGENTS.md](AGENTS.md), [REPRISE.md](REPRISE.md), [les contrats](specifications/COMMUN.md) et [la fiche v45](specifications/v45.md).
2. M45-A est réservé à Codex sur [#9](https://github.com/ForEntasia/mimosa/issues/9), branche ia/v45/M45-A-cibles. Vérifier le rapport reports/v45/M45-A-codex.md sur cette branche et sa PR avant de reprendre. Les statuts intégrés peuvent précéder les avancées de la branche.
3. Définir les actions disponibles par cible, sélection et verrouillage. Conserver les menus natifs des champs et le clic secondaire des favoris d’optique. M45-B et C restent dépendants des lots précédents. Aucune fusion v45 autorisée.

En cas de régression, conserver une sauvegarde et rouvrir [la v43](mimosa-v43.html). Ne modifier aucun autonome historique.
