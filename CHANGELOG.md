# Historique de Mimosa

Les versions sont numérotées à partir des instantanés conservés. Les inventaires comparent les sources historiques, avant renommage des fichiers et génération du journal.

## mimosa v2

Ancienne version **Orbital Studio 2**. Évolution depuis **mimosa v1**.

Ajout d’outils de dessin, de mécanismes et d’échanges de structures.

<details><summary>Détails documentés à l’époque</summary>

Éditeur chimique en français, exécuté dans le navigateur sans dépendances ni service de calcul. Le format Orbital est un document JSON versionné compatible avec les fichiers de la première version. Le document courant et les préférences sont enregistrés dans le navigateur lorsque le stockage local est disponible.
Ouvrir `Orbital-Studio-2.html` dans Chrome ou Firefox. Le fichier contient l’application complète sous forme de script intégré. Pour modifier et servir les modules séparément, lancer `python3 -m http.server 8000 --directory dist` depuis la racine du projet, puis ouvrir [localhost:8000](http://localhost:8000). Pour reconstruire le fichier autonome, lancer `python3 scripts/offline.py Orbital-Studio-2.html`.
Pour reprendre un dessin créé dans la première version, télécharger un document **Orbital** avec le bouton **Enregistrer** de l’ancienne version, puis l’ouvrir avec **Importer**. Selon le navigateur, le stockage associé à deux fichiers HTML locaux peut être distinct.
- **Atome et liaison rapide** (`A`). Choisir un élément et cliquer pour poser un atome ou remplacer celui sous le pointeur. Glisser depuis un atome pour le prolonger avec l’élément choisi. Les éléments courants sont aussi accessibles avec `C`, `N`, `O`, `S` et `I`.
- **Liaison** (`B`, `1`, `2`, `3`). Glisser entre deux atomes pour les relier. En terminant dans le vide, le tracé utilise une longueur standard et un angle par pas de 30°. Maintenir Alt pour un tracé libre. Cliquer sur un atome ouvre une liaison dans une direction dégagée. L’outil `G` trace directement une chaîne carbonée en zigzag.
- **Cycle** (`R`). Poser un cycle sur le plan, sur un atome ou le fusionner à une liaison. Le côté du clic choisit le côté de placement.
- **Doublets et radicaux** (`L`). Choisir l’ajout, le retrait, le masquage, le retour au calcul automatique ou l’outil radical, puis cliquer sur un atome. Le bouton **Doublets** commande la visibilité des estimations. Les valeurs manuelles restent visibles. Le panneau Analyse permet de saisir un nombre de doublets précis.
- **Charge formelle** (`Q`). Choisir l’action puis cliquer sur un atome. Sur un atome sélectionné, `+` et `−` ajustent aussi directement la charge. Elle est affichée dans un cercle.
- **Réactions et annotations**. Choisir une flèche directe, d’équilibre, de rétrosynthèse ou de mécanisme. Double-cliquer sur la flèche pour ajouter ses conditions. Le nœud sert aux voies biologiques. L’outil Objet trace des rectangles, ellipses, lignes et crochets.
- **Structure**. Harmoniser les longueurs de liaison, tourner, retourner, matérialiser ou replier les hydrogènes et numéroter les atomes. L’inspecteur accepte aussi un numéro de correspondance par atome.
| Orbital | Conserve le dessin, les annotations électroniques manuelles, les conditions, les objets graphiques et les identifiants. |
| SMILES | Sous-ensemble avec liaisons, cycles, branches, aromaticité, charges et isotopes. Sortie non canonique. Les notations chirales et directionnelles SMILES sont rejetées. |
| MOL / SDF | MOL V2000 et V3000 pour les graphes simples. Les fichiers SDF V2000 ou V3000 s’importent en collection. L’export SDF écrit un enregistrement V2000 par composant sans métadonnées additionnelles. |
| RXN | V2000, une étape avec réactifs et produits. À l’export, la flèche sépare spatialement les molécules. Les agents séparés et la cartographie structurée des étapes demandent une extension. |
| CDXML | Import et export d’un sous-ensemble chimique 2D comprenant les atomes simples, leurs charges et isotopes, les ordres de liaison et les coins stéréochimiques. Certains types de nœuds et de liaisons sont rejetés. Les flèches, les boîtes et les annotations avancées ChemDraw ne sont pas sérialisées. |
| SVG / PNG / PDF | Images cadrées au contenu avec fond blanc ou transparent pour SVG et PNG. PDF vectoriel via l’impression du navigateur. Les doublets visibles et les charges cerclées sont repris dans les images. |
| Valence et doublets | Règles locales sur des éléments courants. Les calculs donnent une notation Lewis indicative, en particulier pour les espèces délocalisées ou les valences inhabituelles. |
| RMN | Repères ¹H et ¹³C par familles d’environnements. Solvant, couplages et effets fins ne sont pas calculés. |
Les formats binaires **CDX** et **SK2**, la nomenclature IUPAC automatique, la construction et l’optimisation 3D, la stéréochimie CIP complète, les analyses spectroscopiques avancées et les recherches de structures restent à intégrer. Cette version ne revendique pas la parité avec ChemDraw ou ChemSketch.
- `dist/model.js` définit le document, le graphe et les règles de valence, de doublets et d’estimation.
- `dist/geometry.js` traite le tracé rapide, les transformations et les hydrogènes.
- `dist/formats.js` contient les lecteurs et rédacteurs.
Tests avec Node.js 20 ou ultérieur et Python 3 : `npm test`. Le test de démarrage du HTML utilise un DOM simulé. Il couvre la pose d’un atome, la charge, les doublets, le tracé et l’annulation.
Références de formats : [SMILES Daylight](https://daylight.com/dayhtml_tutorials/languages/smiles/) · [Spécification CDXML](https://iupac.github.io/IUPAC-FAIRSpec/cdx_sdk/).

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/geometry.js`
- `test/offline.test.js`

**Modifiés**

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

[Comparer les sources v1 et v2](https://github.com/ForEntasia/mimosa/compare/v1...v2)

</details>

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
