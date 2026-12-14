# Bibliothèque graphique scientifique

Le manifeste indique par ressource le fichier local, le crédit, le fournisseur, le lien vers la licence, le lien vers la source épinglée, l’empreinte du fichier source, les modifications et les ancres des objets.

- Bioicons. Les licences s’appliquent aux fichiers individuels, selon leur répertoire et auteur. Les illustrations CC0 et CC BY sont converties en primitives SVG statiques. Les planches multipièces et les SVG contenant uniquement une image bitmap ont été écartés. Les notices CC BY figurent dans les illustrations, le manifeste et les exports.
- Schemdraw. Les classes de symboles sont rendues isolément à partir de la révision indiquée. La licence MIT est jointe.
- Scientific TikZ images. Le ressort est isolé du SVG publié par Alexander Voigt sous CC0.
- tikz-chemlab. La pipette graduée est obtenue par conversion du contour, de l’ellipse et des graduations de la macro de dessin. La bibliothèque TeX d’origine reste disponible depuis le lien épinglé, sous LPPL 1.3c.
- janosh/diagrams. La miniature MOSFET est tirée de la coupe éditoriale. La licence MIT est jointe. Le symbole électrique du MOSFET est employé sur la feuille.
- Wikimedia Commons. Le symbole de poulie existant est dérivé de la roue du schéma Atwood de Carultch, déclarée dans le domaine public par son auteur.
- SVG Repo. L’Erlenmeyer de la palette de physique est la ressource CC0 nº 521650.
- Photonics Component Library. Les ressources et leur licence CC BY 4.0 sont stockées dans `data/optics/photonics/`.

La source FreeSVG vérifiée renvoyait un téléchargement vide. Aucun fichier de cette plateforme n’a été incorporé.
Les entrées sans dessin de remplacement validé conservent leur représentation antérieure.

## Reproduire le catalogue

Avec Python, fontTools et Node.js, place les dépôts sources aux révisions indiquées dans le manifeste dans un répertoire voisin, puis lance depuis la racine :

```sh
python3 scripts/scientific_assets.py ../mimosa-upstream
node scripts/scientific-anchors.mjs
python3 scripts/offline.py mimosa-v40.html
```

La compilation utilise les ressources déjà téléchargées. L’application générée n’effectue aucune requête pour afficher les symboles.
