# Sources du catalogue Mimosa

| Collection | Fichier original | Entrées intégrées |
| --- | --- | ---: |
| NCI dans RDKit | [Data/NCI/first_5K.smi](https://raw.githubusercontent.com/rdkit/rdkit/master/Data/NCI/first_5K.smi) | 4 866 |
| ESOL, Delaney 2004, distribution DeepChem | [datasets/delaney-processed.csv](https://raw.githubusercontent.com/deepchem/deepchem/master/datasets/delaney-processed.csv) | 866 |
| PubChem via ChEDL | [chemicals 1.5.2](https://pypi.org/project/chemicals/1.5.2/) | 44 153 |
| Essentiels | `essentiels.tsv` préparé pour Mimosa | 115 |

ESOL provient du travail de John S. Delaney sur la solubilité aqueuse. [DOI 10.1021/ci034243x](https://doi.org/10.1021/ci034243x). Le catalogue reprend les noms et SMILES d’ESOL et les identifiants et SMILES de NCI. Les formules sont déduites par Mimosa. Des doublons entre collections peuvent subsister, notamment pour conserver les identifiants d’origine. Les écritures que le moteur ne représente pas correctement, dont les marqueurs stéréochimiques SMILES non pris en charge et certaines valences aromatiques fusionnées, ont été écartées.

Les abréviations sont basées en partie sur les définitions de [RDKit AbbreviationsUtils](https://github.com/rdkit/rdkit/blob/master/Code/GraphMol/Abbreviations/AbbreviationsUtils.cpp), elles-mêmes adaptées d’[Open Babel Superatoms](https://github.com/openbabel/superatoms/blob/master/superatom.txt), et complétées avec des groupes à une seule attache. Les libellés, alias et familles sont adaptés à l’interface française.

Les notices de distribution sont fournies dans `LICENSE-RDKIT.txt` et `LICENSE-DEEPCHEM.txt`.

Empreintes SHA‑256 des fichiers téléchargés

- NCI `91e71c015f14939837f2943dcc904f7c87e5a3a0124d82b05c28ad2f23004def`
- ESOL `8c06a76f0c6487d29ab0f903e6a7a7139f189ab3c1178f159c8be8964602f189`

Reconstruction depuis la racine du dossier

```sh
python3 scripts/catalog_input.py | node scripts/build_catalog.mjs
python3 scripts/offline.py mimosa.html
```

## Extension PubChem de la v68

Les deux tables chemical identifiers pubchem small et large de [chemicals](https://chemicals.readthedocs.io/chemicals.identifiers.html) fournissent les noms, CID, CAS, formules et SMILES. Licence MIT reproduite dans LICENSE-CHEMICALS.txt et dans l’autonome. Les identifiants sont ceux de la distribution, sans vérification individuelle auprès des registres. Les noms sont principalement anglais. Quelques alias français sont fournis dans referenceview.js.

Installer chemicals==1.5.2 et rdkit==2026.9.3 avec Python 3.12. Après la reconstruction historique ci-dessus, exécuter :

```sh
python3 scripts/extend_catalog.py | node scripts/extend_catalog.mjs
python3 scripts/offline.py mimosa-v68.html
```

Le script vérifie les empreintes des deux tables, privilégie les noms usuels et exclut les connectivités déjà reconnues par RDKit dans les trois collections initiales. Les nouveaux SMILES canoniques ne distinguent pas les stéréoisomères. Le générateur écarte les mélanges, charges nettes, radicaux, isotopes et structures dépassant 100 atomes explicites. Il exige une formule concordante et une analyse sans alerte dans Mimosa. Limite de 50 000 fiches au total, collections historiques préservées, sans garantie d’unicité entre leurs anciennes fiches.

## Physique — Optique (19.10)

- **Ray Optics Simulation**, Yi-Ting Tu et les contributeurs, version Git `79cd50c1d89ae093a65d4b0fc13c5ea4843068e8`. Les fichiers d’origine `optics/IdealLens.svg` et `optics/BeamSplitter.svg` ont été récupérés le 11 décembre 2026 et vérifiés par les empreintes des blobs Git. Licence Apache-2.0, texte intégral dans `optics/LICENSE-APACHE.txt`. Les variantes locales isolent le composant, le redressent puis ajustent son orientation, son échelle et son tracé. Attributions consultables depuis l’objet et incorporées comme descriptions dans les exports vectoriels.
  - https://phydemo.app/ray-optics/about
  - https://github.com/ricktu288/ray-optics/tree/79cd50c1d89ae093a65d4b0fc13c5ea4843068e8/src/img
- **OpenStax, University Physics Volume 3**. Référence des conventions géométriques de lentilles et des modèles d’interférences et de diffraction. Les dessins des autres composants sont des tracés schématiques de l’application. Les illustrations du manuel ne sont pas redistribuées.
  - https://openstax.org/books/university-physics-volume-3/pages/2-4-thin-lenses
  - https://openstax.org/books/university-physics-volume-3/pages/3-2-mathematics-of-interference
  - https://openstax.org/books/university-physics-volume-3/pages/4-2-intensity-in-single-slit-diffraction
- **ComponentLibrary**, Alexander Franzen, collection consultée. Les dessins sous licence non commerciale n’ont pas été incorporés. https://www.gwoptics.de/ComponentLibrary/
- **BeamSplitter.svg**, HHahn, Wikimedia Commons, référence comparée et non incorporée. https://commons.wikimedia.org/wiki/File:BeamSplitter.svg

## Catalogue Photonics Component Library — 19.11

- Photonics Component Library Contributors (2025), CC BY 4.0. Les 44 SVG sources viennent de la vue 2D et ont été épinglés à la révision Git 7e44e14341489b067d7c8e1390af87b9c423103e. Les fichiers sources et la licence figurent dans \`optics/photonics/\`. Les 51 entrées de palette réutilisent ces tracés. Les adaptations recentrent et mettent à l’échelle les composants, puis retirent les légendes anglaises et rayons indicatifs. Les crédits sont intégrés aux objets et aux exports vectoriels.
  - https://github.com/itgall/photonics-component-library
  - https://creativecommons.org/licenses/by/4.0/
- Le montage Dean–Stark reprend le principe et la disposition de la verrerie décrits par les Chemistry Teaching Labs de l’University of York. Le dessin du récepteur est un schéma éditable d’Mimosa.
  - https://chemtl.york.ac.uk/techniques/specialist/deanstark/trap
- Les exemples de TP mobilisent les familles de techniques de la formation expérimentale PC. Les dénominations des exemples sont celles du catalogue Mimosa.
  - https://prepas.org/index.php?document=90

## Tracé des rayons — 19.12

- OpenStax, *University Physics Volume 3*, 2.2 *Spherical Mirrors*. Référence pour la construction autour de la normale locale à la surface et la limite paraxiale. https://openstax.org/books/university-physics-volume-3/pages/2-2-spherical-mirrors

## Dessin mécanique — 19.13

- **Atwood.svg**, Carultch, Wikimedia Commons, domaine public (PD-self). Les courbes de la roue, de l’axe et de l’étrier ont été extraites du fichier conservé sous `mechanics/Atwood.svg`. Les coordonnées sont recentrées sur l’axe, le rayon est normalisé à 22 unités et les couleurs suivent le thème Mimosa. La corde, les forces et les textes d’origine sont remplacés par des éléments éditables. La référence figure dans la description des SVG exportés. L’auteur autorise tout usage, sous réserve de la loi applicable. https://commons.wikimedia.org/wiki/File:Atwood.svg
- **TikZPhysics**, Vaibhav Blayer, LPPL 1.3c. Son manuel, notamment les chapitres « Blocks, springs, and pulleys », « Mechanics primitives » et les entrées « pendulum » et « damper », a servi de référence graphique et géométrique. Les tracés paramétriques JavaScript reprennent les conventions illustrées. L’application n’embarque aucun code TeX. https://ctan.org/pkg/tikzphysics
- **Physketch**, Azamat Gimaev, LPPL 1.3c. Référence secondaire pour les symboles de ressort, d’amortisseur et les cotations. Les tracés sont calculés dans le moteur SVG partagé. https://ctan.org/pkg/physketch
