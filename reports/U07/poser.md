# Poser facilement · M26 et M27

30 décembre 2026 · v78.19.5

## Le symbole en main

| Geste | Effet |
| --- | --- |
| Clic sur une carte | Le symbole suit la souris |
| Clic sur la feuille | Pose la pièce et la choisit |
| Maj + clic | Pose et garde le symbole en main : trois résistances en trois clics |
| R | Tourne de 30° avant de poser. L’orientation reste avec Maj |
| Échap | Range le symbole |
| Glisser une carte sur la feuille | Pose au point de dépôt |
| Clic ou dépôt sur un fil | Le dipôle s’aligne, coupe le fil et se branche en série |
| Alt | Pose librement, sans grille ni raccord |

L’insertion sur un fil ne demande plus de confirmation. L’aperçu montre la place exacte et Annuler revient en arrière. Un segment trop court affiche toujours le motif du refus.

Défaut corrigé : la feuille se redessinait à chaque mouvement pendant un glisser, et le navigateur pouvait annuler le dépôt sur un fil. Seul le symbole en main se redessine maintenant.

Autre défaut corrigé, trouvé par les contrôles Firefox et WebKit : au centre exact d’une lentille, le double-clic tombait sur la borne O et rien ne s’ouvrait. Un clic sur une borne choisit maintenant la pièce, un double-clic la modifie, et aucune liaison ne commence sans glisser.

## La liste des symboles

Favoris, Récents, puis Symboles courants s’ouvrent en haut de la liste. Les autres familles sont fermées. Tant qu’il y a moins de huit symboles récents, des symboles courants de la discipline complètent la liste. Un tiroir ouvert ou fermé garde son état pendant la séance. Une recherche ou le choix d’une catégorie ouvre tout.

## Contrôles

`test/placement.test.js` et `test/browser/placement.py`. Le dépôt sur un fil par glisser est vérifié sous Chromium seulement. Le clic l’est dans les trois navigateurs.

## Limites

- Au toucher, il n’y a pas de touche Maj : le symbole se reprend dans la liste pour chaque pose.
- Les symboles courants ont été choisis d’après les programmes de prépa, sans relecture par un enseignant.
