# 001 · Une application dans un seul fichier HTML

Date : décembre 2026, dès les premières versions

## Problème

Mimosa doit s’utiliser sur un ordinateur de lycée, sans droits d’installation et parfois sans réseau.

## Décision

Livrer un seul fichier HTML, qui contient le code, les styles et les catalogues. `scripts/offline.py` l’assemble à partir des modules de `dist/`. Aucune ressource n’est chargée depuis un autre site.

## Conséquences

- Il suffit de copier un fichier pour installer, transmettre ou archiver une version.
- Le fichier pèse environ 10 Mo, surtout à cause du catalogue de molécules.
- L’assembleur ne reconnaît que des imports nommés sur une ligne, et l’ordre des modules est écrit à la main.
- Le navigateur traite un fichier local différemment d’un site : certaines réserves de données y sont isolées ou limitées.
