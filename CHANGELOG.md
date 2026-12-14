# Historique de Mimosa

Les versions sont numérotées à partir des instantanés conservés. Les inventaires comparent les sources historiques, avant renommage des fichiers et génération du journal.

## mimosa v1

Ancienne version **Orbital Studio 1**. Première version conservée.

Éditeur chimique local avec dessin d’atomes, de liaisons et de cycles, sélection, modèles et export.

<details><summary>Détails documentés à l’époque</summary>

Éditeur chimique en français, exécuté dans le navigateur sans dépendances ni service de calcul. Le document complet est stocké dans un format JSON versionné. L’application sauvegarde le document courant et les préférences dans le navigateur lorsque le stockage local est disponible.
Ouvrir le fichier autonome `Orbital-Studio.html` dans Chrome ou Firefox. Pour modifier et servir les modules séparément, depuis la racine du projet, lancer `python3 -m http.server 8000 --directory dist`, puis ouvrir [localhost:8000](http://localhost:8000). Pour reconstruire le fichier autonome, lancer `python3 scripts/offline.py Orbital-Studio.html`.
- Choisir une liaison, puis glisser pour tracer. En partant d’un atome existant et en terminant sur un autre, les deux extrémités sont reliées. Un clic sur une liaison existante change son ordre.
- Poser un cycle sur le plan, sur un atome ou sur une liaison. Pour fusionner sur une liaison, le côté du clic choisit le côté de placement.
- Choisir une flèche droite, d’équilibre, de rétrosynthèse ou de mécanisme. L’outil Nœud ajoute des étapes nommées pour les voies biologiques.
- Sélectionner par clic ou encadrement, déplacer par glisser et double-cliquer sur un atome pour sélectionner le composant moléculaire. Le panneau Analyse permet de définir charge, isotope et hydrogènes explicites sur l’atome choisi.
- Utiliser Exporter pour obtenir du SVG vectoriel, du PNG jusqu’à 6×, ou un format chimique. Le format Orbital conserve les annotations, les flèches et les identifiants.
| Fonction | Périmètre |
| SMILES | Sous-ensemble avec liaisons, cycles, branches, aromaticité explicite, charges et isotopes. Les notations chirales et directionnelles SMILES sont rejetées. La sortie est non canonique. |
| MOL / SDF | CTfile V2000, coordonnées 2D et styles de liaison en coin. Les propriétés additionnelles SDF ne sont pas conservées. Respecte les limites V2000 pour les nombres d’atomes et de liaisons. |
| RXN | V2000, une étape avec réactifs et produits. À l’export, la flèche sépare spatialement les molécules. Les agents séparés et la cartographie atomique ne sont pas gérés. |
| SVG / PNG | Images cadrées au contenu avec fond blanc ou transparent. |
| Valence et propriétés | Règles locales sur un ensemble d’éléments courants et masse molaire moyenne. Les masses isotopiques sont approximées par le nombre de masse. |
| RMN | Repères ¹H et ¹³C par familles d’environnements. Les pics regroupent les positions choisies par les règles. Solvant, couplages et effets fins ne sont pas calculés. |
Les formats ChemDraw natifs CDX/CDXML, l’affectation CIP et une vérification chimique exhaustive nécessitent une extension. Les performances sont liées au nombre d’objets SVG visibles et à la mémoire du navigateur. Les documents très volumineux gagneraient à utiliser un rendu virtualisé.
- `dist/model.js` définit le document, les graphes, les composants et les estimations.
- `dist/formats.js` porte les lecteurs et rédacteurs indépendants de l’interface.
- `dist/render.js` dessine le document en SVG et produit les images.
- `dist/app.js` gère les outils, l’historique, les interactions et la persistance.
- `dist/templates.js` définit la bibliothèque de modèles.
Référence syntaxique SMILES : [Daylight](https://daylight.com/dayhtml_tutorials/languages/smiles/).
Tests du moteur : `npm test` avec Node.js 20 ou ultérieur.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `README.md`
- `dist/app.js`
- `dist/formats.js`
- `dist/icons.js`
- `dist/index.html`
- `dist/model.js`
- `dist/render.js`
- `dist/style.css`
- `dist/templates.js`
- `package.json`
- `scripts/offline.py`
- `test/chemistry.test.js`

</details>
