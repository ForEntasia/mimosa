# M69-C · Recette du 15 décembre 2026

[PR 111](https://github.com/ForEntasia/mimosa/pull/111) · départ 3eed1d0 · [Témoin](M69-A-codex.md) · [Implémentation](M69-B-codex.md)

Node 24.22.3, `node --test --test-isolation=none test/*.test.js`. 314 réussites et zéro échec. La comparaison des couches utilise les attributs des éléments SVG et exclut les méthodes propres au double DOM.

| Parcours | Résultat observé |
|---|---|
| Bicol et deux adaptateurs de sonde | Après rotation de 30° et miroir sur chaque axe, écart des raccords inférieur à 0,000001 unité après multiplication par 1 000. Directions opposées et liens inchangés. |
| Colonnes | La colonne de chromatographie et les deux Vigreux conservent leurs couches de contour après masquage des reflets. |
| Réfrigérants | Contrôle du SVG de Liebig droit et incliné. Identité, position et direction des ports d’eau vérifiées séparément. |
| Ampoules | SVG de l’ampoule d’addition et de l’ampoule à deux phases après rotation et miroir. La seconde reste un dessin sans port de raccordement. |
| Bibliothèque | Les 107 entrées acceptent style et miroir, puis une relecture JSON. Les ports sont contrôlés à 30° et à l’échelle 1,75 sur les deux axes. |
| Autonome | Le montage « Ballon bicol et deux embouts » est tourné, retourné, annulé, rétabli et rouvert dans le DOM simulé. |

Deux constructions par `python3 scripts/offline.py mimosa-v69.html` donnent 7 862 941 octets et le même SHA-256 `8a9fa0a7222b125bce026190425d59587bb35e6f48b96fddaf2c9d354db57eff`.

Le test numérique de centrage ne mesure pas les pixels. Contrôler visuellement en navigateur les embouts à fort zoom, l’ouverture du panneau de style et la fenêtre étroite. Inspecter les sections intérieures avant toute utilisation pour le remplissage. Les limites de la [v68.1](../v68.1/AUDIT.md) restent documentées.
