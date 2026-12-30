# Contribuer à Mimosa

## Avant de commencer

Ouvrir une issue pour décrire le besoin ou le défaut, avec un exemple. Pour un défaut, joindre si possible le fichier `.orbproj` qui le montre.

## Organisation

| Dossier | Rôle |
| --- | --- |
| `dist/` | Sources de l’application, modules JavaScript et feuille de style |
| `schemas/` | Sources de l’éditeur « Schémas de cours » |
| `scripts/` | Assemblage, inventaire des commandes, régénération des catalogues |
| `test/` | Tests Node, essais dans le navigateur, documents d’essai |
| `data/` | Ressources d’autres auteurs, avec leurs licences |
| `docs/` | Architecture, décisions, audit, guide |
| `reports/` | Description des évolutions récentes et de leurs limites |

`mimosa-v….html` est produit par `scripts/offline.py`. Ne pas le modifier à la main.

## Règles de code

- Noms en anglais, en `camelCase`. Constantes de module en `camelCase` aussi, comme le reste du code. Textes affichés et commentaires en français.
- Indentation de deux espaces.
- Peu de commentaires : le nom des fonctions doit suffire. Garder les sources des données scientifiques, les licences et l’avertissement des fichiers générés.
- Un calcul scientifique va dans un module sans accès à la page, pour être testé seul.
- Pas de nouvelle dépendance sans discussion.

## Vérifier un changement

```sh
npm test
python3 scripts/offline.py mimosa-controle.html
node scripts/controle-temoins.mjs mimosa-controle.html
node scripts/inventaire.mjs mimosa-controle.html
python3 test/browser/workspaces.py chromium mimosa-controle.html
```

Le dernier demande [Playwright](https://playwright.dev/python/). GitHub le lance aussi dans Firefox et WebKit.

Pour un changement qui ne doit rien modifier à l’écran, comparer avec la version en place. La comparaison demande aussi Pillow.

```sh
python3 test/browser/visual.py mimosa-v79.2.0.html mimosa-controle.html
python3 test/browser/performance.py mimosa-v79.2.0.html mimosa-controle.html
```

Après une modification dans `schemas/src/`, lancer `node scripts/schemas.mjs`. Après une modification dans `data/interface/`, lancer `node scripts/icones.mjs`.

## Commits

Un commit correspond à une modification identifiable. Son message suit la forme `type(domaine): résumé`.

```text
fix(chemistry): correct hydroxyl label spacing
feat(optics): add converging lens template
refactor(core): simplify selection handling
test(electricity): verify circuit connections
docs: document export architecture
```

Partir de `main`, travailler sur une branche, ouvrir une pull request. Ne jamais forcer `main`.

## Versions

| Changement | Exemple |
| --- | --- |
| Rupture ou évolution majeure | 79.0.0 |
| Nouvelle fonction compatible | 79.1.0 |
| Correction | 79.1.1 |
| Essai public | 79.2.0-beta.1 |

Une correction mineure n’appelle pas une version à elle seule. Seule la version courante reste dans `main` ; la précédente rejoint la branche [archives](https://github.com/ForEntasia/mimosa/tree/archives).

## Ressources d’autres auteurs

Vérifier la licence fichier par fichier, garder l’auteur, l’adresse et les transformations dans `data/`, puis compléter [LICENCES-TIERS.md](LICENCES-TIERS.md).
