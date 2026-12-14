# mimosa v2

[Journal des versions](CHANGELOG.md) · [Correspondance des versions](VERSIONS.md)

Ouvre `mimosa-v2.html` dans ton navigateur pour lancer cette version hors ligne.

Éditeur chimique en français, exécuté dans le navigateur sans dépendances ni service de calcul. Le format Orbital est un document JSON versionné compatible avec les fichiers de la première version. Le document courant et les préférences sont enregistrés dans le navigateur lorsque le stockage local est disponible.

## Lancer

Ouvrir `mimosa-v2.html` dans Chrome ou Firefox. Le fichier contient l’application complète sous forme de script intégré. Pour modifier et servir les modules séparément, lancer `python3 -m http.server 8000 --directory dist` depuis la racine du projet, puis ouvrir [localhost:8000](http://localhost:8000). Pour reconstruire le fichier autonome, lancer `python3 scripts/offline.py mimosa-v2.html`.

Pour reprendre un dessin créé dans la première version, télécharger un document **Orbital** avec le bouton **Enregistrer** de l’ancienne version, puis l’ouvrir avec **Importer**. Selon le navigateur, le stockage associé à deux fichiers HTML locaux peut être distinct.

## Dessiner

- **Atome et liaison rapide** (`A`). Choisir un élément et cliquer pour poser un atome ou remplacer celui sous le pointeur. Glisser depuis un atome pour le prolonger avec l’élément choisi. Les éléments courants sont aussi accessibles avec `C`, `N`, `O`, `S` et `I`.
- **Liaison** (`B`, `1`, `2`, `3`). Glisser entre deux atomes pour les relier. En terminant dans le vide, le tracé utilise une longueur standard et un angle par pas de 30°. Maintenir Alt pour un tracé libre. Cliquer sur un atome ouvre une liaison dans une direction dégagée. L’outil `G` trace directement une chaîne carbonée en zigzag.
- **Cycle** (`R`). Poser un cycle sur le plan, sur un atome ou le fusionner à une liaison. Le côté du clic choisit le côté de placement.
- **Doublets et radicaux** (`L`). Choisir l’ajout, le retrait, le masquage, le retour au calcul automatique ou l’outil radical, puis cliquer sur un atome. Le bouton **Doublets** commande la visibilité des estimations. Les valeurs manuelles restent visibles. Le panneau Analyse permet de saisir un nombre de doublets précis.
- **Charge formelle** (`Q`). Choisir l’action puis cliquer sur un atome. Sur un atome sélectionné, `+` et `−` ajustent aussi directement la charge. Elle est affichée dans un cercle.
- **Réactions et annotations**. Choisir une flèche directe, d’équilibre, de rétrosynthèse ou de mécanisme. Double-cliquer sur la flèche pour ajouter ses conditions. Le nœud sert aux voies biologiques. L’outil Objet trace des rectangles, ellipses, lignes et crochets.
- **Structure**. Harmoniser les longueurs de liaison, tourner, retourner, matérialiser ou replier les hydrogènes et numéroter les atomes. L’inspecteur accepte aussi un numéro de correspondance par atome.

## Interopérabilité et limites

| Fonction | Périmètre |
| --- | --- |
| Orbital | Conserve le dessin, les annotations électroniques manuelles, les conditions, les objets graphiques et les identifiants. |
| SMILES | Sous-ensemble avec liaisons, cycles, branches, aromaticité, charges et isotopes. Sortie non canonique. Les notations chirales et directionnelles SMILES sont rejetées. |
| MOL / SDF | MOL V2000 et V3000 pour les graphes simples. Les fichiers SDF V2000 ou V3000 s’importent en collection. L’export SDF écrit un enregistrement V2000 par composant sans métadonnées additionnelles. |
| RXN | V2000, une étape avec réactifs et produits. À l’export, la flèche sépare spatialement les molécules. Les agents séparés et la cartographie structurée des étapes demandent une extension. |
| CDXML | Import et export d’un sous-ensemble chimique 2D comprenant les atomes simples, leurs charges et isotopes, les ordres de liaison et les coins stéréochimiques. Certains types de nœuds et de liaisons sont rejetés. Les flèches, les boîtes et les annotations avancées ChemDraw ne sont pas sérialisées. |
| SVG / PNG / PDF | Images cadrées au contenu avec fond blanc ou transparent pour SVG et PNG. PDF vectoriel via l’impression du navigateur. Les doublets visibles et les charges cerclées sont repris dans les images. |
| Valence et doublets | Règles locales sur des éléments courants. Les calculs donnent une notation Lewis indicative, en particulier pour les espèces délocalisées ou les valences inhabituelles. |
| RMN | Repères ¹H et ¹³C par familles d’environnements. Solvant, couplages et effets fins ne sont pas calculés. |

Les formats binaires **CDX** et **SK2**, la nomenclature IUPAC automatique, la construction et l’optimisation 3D, la stéréochimie CIP complète, les analyses spectroscopiques avancées et les recherches de structures restent à intégrer. Cette version ne revendique pas la parité avec ChemDraw ou ChemSketch.

## Organisation

- `dist/model.js` définit le document, le graphe et les règles de valence, de doublets et d’estimation.
- `dist/geometry.js` traite le tracé rapide, les transformations et les hydrogènes.
- `dist/formats.js` contient les lecteurs et rédacteurs.
- `dist/render.js` dessine le document en SVG et produit les images.
- `dist/app.js` gère les outils, l’historique, les interactions et la persistance.
- `dist/templates.js` définit la bibliothèque de modèles.

Tests avec Node.js 20 ou ultérieur et Python 3 : `npm test`. Le test de démarrage du HTML utilise un DOM simulé. Il couvre la pose d’un atome, la charge, les doublets, le tracé et l’annulation.

Références de formats : [SMILES Daylight](https://daylight.com/dayhtml_tutorials/languages/smiles/) · [Spécification CDXML](https://iupac.github.io/IUPAC-FAIRSpec/cdx_sdk/).
