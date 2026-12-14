# Sources du catalogue Orbital Studio

| Collection | Fichier original | Entrées intégrées |
| --- | --- | ---: |
| NCI dans RDKit | [Data/NCI/first_5K.smi](https://raw.githubusercontent.com/rdkit/rdkit/master/Data/NCI/first_5K.smi) | 4 866 |
| ESOL, Delaney 2004, distribution DeepChem | [datasets/delaney-processed.csv](https://raw.githubusercontent.com/deepchem/deepchem/master/datasets/delaney-processed.csv) | 866 |
| Essentiels | `essentiels.tsv` préparé pour Orbital Studio | 115 |

ESOL provient du travail de John S. Delaney sur la solubilité aqueuse. [DOI 10.1021/ci034243x](https://doi.org/10.1021/ci034243x). Le catalogue reprend les noms et SMILES d’ESOL et les identifiants et SMILES de NCI. Les formules sont déduites par Orbital Studio. Des doublons entre collections peuvent subsister, notamment pour conserver les identifiants d’origine. Les écritures que le moteur ne représente pas correctement, dont les marqueurs stéréochimiques SMILES non pris en charge et certaines valences aromatiques fusionnées, ont été écartées.

Les abréviations sont basées en partie sur les définitions de [RDKit AbbreviationsUtils](https://github.com/rdkit/rdkit/blob/master/Code/GraphMol/Abbreviations/AbbreviationsUtils.cpp), elles-mêmes adaptées d’[Open Babel Superatoms](https://github.com/openbabel/superatoms/blob/master/superatom.txt), et complétées avec des groupes à une seule attache. Les libellés, alias et familles sont adaptés à l’interface française.

Les notices de distribution sont fournies dans `LICENSE-RDKIT.txt` et `LICENSE-DEEPCHEM.txt`.

Empreintes SHA‑256 des fichiers téléchargés

- NCI `91e71c015f14939837f2943dcc904f7c87e5a3a0124d82b05c28ad2f23004def`
- ESOL `8c06a76f0c6487d29ab0f903e6a7a7139f189ab3c1178f159c8be8964602f189`

Reconstruction depuis la racine du dossier

```sh
python3 scripts/catalog_input.py | node scripts/build_catalog.mjs
python3 scripts/offline.py Orbital-Studio-12.html
```
