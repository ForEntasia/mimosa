# Orbital Studio 19.4 — Rendu des montages

## Chimie

- Les ballons, fioles, cols, bouchons et réfrigérants usuels sont dessinés avec des courbes et des contours continus. Les aplats, ombres et reflets légers distinguent le verre des autres matériaux.
- Les appareils d’analyse et de paillasse utilisent des façades et des affichages vectoriels lisibles. Les tuyaux de refroidissement et les lignes de gaz se distinguent par leur teinte ou leur tracé.
- Les exemples du ballon bicol et du reflux montrent séparément les pièces emboîtées, le matériel de chauffage et les lignes entre appareils.

## Physique

- Les principaux symboles électriques et électroniques ont un traitement homogène. Les points d’embranchement sont placés là où les fils se séparent, et le symbole sinusoïdal du générateur reste horizontal quand le boîtier tourne.
- Les lentilles, séparatrices, prismes, diaphragmes et écrans ont un contour distinct. Les traits optiques rejoignent le dessin de l’élément en plus de rejoindre la coordonnée de sa borne.
- Les solides, ressorts, amortisseurs, pendules, poulies, appuis et équipements fluidiques courants ont un traitement vectoriel cohérent.

## Export et compatibilité

Le menu **Couleurs / Impression noir et blanc** pilote le rendu de l’atelier et son export SVG direct. Les dessins restés au style de base reprennent les traits communs. Les 112 modèles existants restent éditables ; la palette et les anciens fichiers Orbital utilisent le nouveau rendu. Les points d’ancrage, les raccordements enregistrés et les schémas chimiques restent des objets modifiables.

La V19.4 utilise des tracés SVG originaux intégrés au HTML. Les ressources ci-dessous ont servi à comparer les possibilités et les conventions de dessin. Aucun paquet TeX ou asset tiers n’est embarqué.

- [TikZ-chemlab — catalogue CTAN](https://ctan.org/pkg/tikz-chemlab)
- [CircuiTikZ — archive CTAN](https://www.ctan.org/tex-archive/graphics/pgf/contrib/circuitikz)
- [Chemix — présentation de l’éditeur](https://help.chemix.org/article/5-about)

Les 105 tests automatisés passent. Les contrôles incluent le rendu SVG en couleurs et en noir et blanc, les courbes de verrerie, les points de jonction, la réouverture des montages et les conversions OpenDocument. Les six schémas de l’aperçu proviennent du moteur d’export et ont été inspectés sous forme d’images. L’essai interactif complet dans un navigateur et dans LibreOffice reste à faire.
