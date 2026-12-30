<img src="dist/mimosa.svg" alt="Brin de mimosa stylisé" width="72">

# Mimosa

Éditeur de schémas scientifiques pour la prépa PCSI et PC : molécules, mécanismes, montages de chimie, circuits, optique, mécanique, thermodynamique. Tout tient dans un fichier HTML qui fonctionne sans connexion et sans compte.

Version actuelle : **79.2.0**.

**[Télécharger la v79.2.0](mimosa-v79.2.0.html)** : ouvrir le lien, choisir « Download raw file », puis ouvrir le fichier dans un navigateur.

![Une molécule dans l’atelier Structure](docs/images/structure.png)

![Un banc d’optique et la bibliothèque](docs/images/optique.png)

## Pourquoi Mimosa

Mimosa part de deux besoins. D’abord remplacer ChemSketch, le logiciel gratuit de dessin de molécules, qui [n’est plus proposé aux nouveaux utilisateurs](https://www.acdlabs.com/resources/free-chemistry-software-apps/). Ensuite pouvoir faire aussi les schémas de physique efficacement sur ordinateur.

En prépa, un compte rendu ou une fiche mélange des objets que les logiciels séparent : une molécule avec ses doublets, un montage à reflux, un filtre RC, une lentille avec ses rayons. Mimosa les réunit sur la même page, avec les conventions du programme et une interface en français.

Il s’adresse aux élèves qui préparent un compte rendu, une fiche ou un TIPE, et aux enseignants qui préparent un sujet ou un cours.

## Ce qu’on peut faire

| Atelier | Exemples |
| --- | --- |
| Chimie, structure | Dessiner une substitution nucléophile, des formes mésomères, une réaction de Grignard, avec doublets, charges et flèches |
| Montages de chimie | Assembler un chauffage à reflux, une distillation fractionnée, une filtration sur Büchner |
| Électricité | Poser un circuit RLC ou un amplificateur inverseur, calculer U et I, tracer un diagramme de Bode |
| Optique | Construire l’image donnée par une lentille et la voir bouger quand l’objet glisse, dessiner un interféromètre de Michelson |
| Mécanique | Dessiner un pendule ou un plan incliné, faire le bilan des forces, écrire la loi et ses projections |
| Thermodynamique, fluides, ondes, électromagnétisme, mesures | Machines, conduites, tube de Kundt, bobines de Helmholtz, chaînes d’acquisition |
| Schémas de cours | Partir d’un schéma type du programme et le compléter |

La bibliothèque commune contient environ 1 370 symboles, 1 050 modèles et 50 000 molécules, utilisables sans réseau.

## Formats

- **Mimosa** : `.orbproj` pour un projet entier, `.orbital` pour une page. Les fichiers des anciennes versions s’ouvrent toujours.
- **Images et documents** : SVG, PNG, PDF, LibreOffice Draw et Writer.
- **Chimie** : SMILES, MOL, SDF, RXN, CDXML, CML, XYZ.
- **Mécanique** : TikZ.

Le travail est aussi gardé dans le navigateur. Enregistrer un fichier reste la seule sauvegarde sûre.

## Limites

- Les calculs suivent des modèles de cours : composants idéaux, lentilles minces, gaz parfait. Chaque étude rappelle ses hypothèses.
- Les fiches et les formules n’ont pas été relues par un enseignant.
- Les contrôles automatiques passent dans Chromium, Firefox et WebKit. Un vrai Safari et un vrai téléphone restent à essayer.
- Sur petit écran, l’interface est utilisable mais moins complète.

## Développer

Il faut Node 22 ou plus récent et Python 3. Aucune dépendance n’est à installer pour lancer les tests ou assembler le fichier.

```sh
npm test                                           # tests
python3 scripts/offline.py mimosa-controle.html    # assembler le fichier autonome
python3 -m http.server 8000 --directory dist       # travailler sur les modules
```

Le code est en JavaScript natif, sans framework. Les raisons de ce choix et des autres sont dans les [décisions](docs/decisions/), l’organisation dans l’[architecture](docs/architecture.md).

[Contribuer](CONTRIBUTING.md) · [Feuille de route](ROADMAP.md) · [Journal des versions](CHANGELOG.md) · [Anciennes versions](https://github.com/ForEntasia/mimosa/tree/archives) · [Signaler une faille](SECURITY.md)

## Licence

[MIT](LICENSE) pour le code et les contenus propres à Mimosa. Les molécules, symboles et illustrations d’autres auteurs gardent leur [licence](LICENCES-TIERS.md).
