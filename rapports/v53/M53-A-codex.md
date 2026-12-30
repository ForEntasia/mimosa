# M53-A · Contrat des raccordements

Codex · 15 décembre 2026 · ia/v53/M53-A-contrat · tâche #58 · départ 2632d81 (main après #57) · à relire

Avant modification, les quatre essais de test/connections53.test.js échouent. La validation v52 perd les réglages de tuyau. Le geste de réaffectation écrit directement dans une copie du montage de départ.

## Modes

Les deux ports doivent être de même nature. Chaque extrémité liée ne conserve que l’identifiant et l’indice du port. mountPort recalcule la position après rotation, échelle et symétrie. Un point libre garde ses coordonnées dans un objet distinct.

| Mode | Contrat |
| --- | --- |
| Rigide | Emboîtements et supports rigides, ports opposés et libres. Le parcours des pièces liées utilise les identifiants déjà visités. Détachement par la commande existante. |
| Souple | Tuyaux et autres liaisons non rigides. Deux ports de fluides différents restent incompatibles. Les six types de tuyaux acceptent une couleur hexadécimale et un diamètre graphique de 0,5 à 12 unités. |
| Électrique | Conservation des coudes manuels en coordonnées du dessin. Une jonction reste un objet distinct. |
| Géométrique | Rayons, axes et tracés mécaniques gardent leurs outils spécialisés de détachement, styles et références. |

La réaffectation conserve l’autre bout et les paramètres du lien. Un doublon, une référence absente, une boucle sur le même objet ou une destination protégée laisse le montage intact. Le détachement explicite peut créer un point indépendant pour un fil ou un tuyau. Le réancrage retire le point devenu inutile.

Rejouer node --test test/connections53.test.js. Les quatre essais passent. Les anciens fichiers restent lisibles. Un point libre de type looseEnd ou chemLooseEnd nécessite la v53 pour la réouverture. En B, raccorder les gestes au modèle et contrôler la prévisualisation.
