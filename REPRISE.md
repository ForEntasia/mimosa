# Reprendre Mimosa depuis GitHub

Dépôt public [ForEntasia/mimosa](https://github.com/ForEntasia/mimosa). Objectif de reprise : déterminer le dernier état **du lot confié** et le premier travail non vérifié. La dernière date de commit du dépôt ne suffit pas.

## 1. Établir les faits sans écraser un travail local

Dans un nouveau dossier, cloner le dépôt ou utiliser la copie existante. Sur une copie existante, contrôler d’abord les changements et l’origine. Ne jamais réinitialiser une copie qui contient du travail non publié.

```sh
git status --short --branch
git remote -v
git fetch origin --prune
git rev-parse origin/main
git branch -r -v
git log -8 --oneline origin/main
git show origin/main:STATUS.json
git show origin/main:HANDOFF.md
```

Lire [AGENTS.md](AGENTS.md), [CONTEXT.md](CONTEXT.md), [ARCHITECTURE.md](ARCHITECTURE.md), [DECISIONS.md](DECISIONS.md) et le rapport référencé par STATUS.json. Comparer [les tâches](TASKS.json), [la feuille de route](ROADMAP.md) et [les spécifications](specifications/README.md). Vérifier [les issues](https://github.com/ForEntasia/mimosa/issues), [les PR ouvertes et brouillons](https://github.com/ForEntasia/mimosa/pulls), les commentaires, les dernières PR fusionnées et [les branches](https://github.com/ForEntasia/mimosa/branches). Examiner également les PR provenant de forks. Ne pas supposer qu’une recherche impossible signifie zéro travail en cours.

## 2. Déterminer le bon point de départ

| Situation | Action |
|---|---|
| Pause en vigueur sans nouvelle instruction de reprise | Rendre un état des lieux et la prochaine action. Aucun changement de produit. |
| Le propriétaire lève la pause | Conserver la portée autorisée. Noter la reprise dans le rapport et faire synchroniser les états à l’intégration. |
| Une tâche précise est confiée | Vérifier les dépendances. Chercher son identifiant dans les issues, PR, rapports et branches, y compris les PR closes sans fusion. |
| Branche ouverte avec transfert explicite | Lire le rapport sur cette branche et les commentaires de revue, vérifier la révision de tête, repartir du dernier travail vérifié. |
| Travail réservé à un autre agent | Ne pas s’approprier sa branche. Proposer une relecture ou traiter un lot indépendant explicitement ouvert. |
| PR déjà fusionnée | Vérifier la présence des changements sur main, y compris après squash. Repartir de main pour le prochain lot autorisé. |
| Plusieurs relais incompatibles ou PR fermée sans fusion | Exposer les révisions contradictoires. Ne jamais choisir arbitrairement ni réintroduire du code abandonné. |
| Aucun lot actif et reprise autorisée | Choisir le premier lot de la version autorisée dont les dépendances sont satisfaites et réserver son issue. |

Pour lire une PR sans modifier la copie de travail, remplacer 123 par son numéro. Examiner le diff et ses scripts avant de les exécuter. Ne pas transmettre de secrets à une branche non vérifiée.

```sh
git fetch origin refs/pull/123/head
git rev-parse FETCH_HEAD
git log --oneline origin/main..FETCH_HEAD
git diff --stat origin/main...FETCH_HEAD
git ls-tree -r --name-only FETCH_HEAD reports/
```

Lire ensuite le rapport avec `git show FETCH_HEAD:reports/vNN/nom.md` en utilisant le chemin réellement trouvé. Comparer le SHA testé au dernier SHA de code. Si des changements ont suivi, reproduire le contrôle. Une branche issue d’un fork peut exiger une nouvelle branche de relais depuis la révision vérifiée. Ne jamais pousser sur le travail d’un tiers sans transfert explicite.

## 3. Exécuter et transmettre

Dans une copie propre de la révision retenue, lancer `python3 scripts/check_specs.py`, les tests indiqués dans la fiche et ceux de [la procédure commune](AGENTS.md). Séparer les défauts préexistants. Publier sur la branche autorisée, ouvrir ou reprendre la PR, et lier l’issue au [rapport](reports/MODELE.md). Sans droit d’écriture, fournir un correctif et un rapport sans prétendre les avoir publiés.

Avant interruption, faire un commit du code, relever son SHA puis produire le rapport dans un commit suivant. Le rapport indique ainsi une révision vérifiable sans avoir à prédire son propre SHA. Vérifier la branche distante et indiquer son URL. Ne pas conserver une information essentielle uniquement dans le chat. Le travail jamais poussé ou l’état privé d’un navigateur ne peuvent pas être récupérés depuis GitHub.

## État après la reprise du 14 décembre 2026

La reprise autorisée a produit les PR [#4](https://github.com/ForEntasia/mimosa/pull/4), [#6](https://github.com/ForEntasia/mimosa/pull/6) et [#8](https://github.com/ForEntasia/mimosa/pull/8). Lire le [rapport v44](reports/v44/M44-C-codex.md) avant de reprendre une tâche. Les trois PR ont été intégrées le 14 décembre 2026. La v45 a ensuite été intégrée. Consulter [la passation](HANDOFF.md) et [M46-A](https://github.com/ForEntasia/mimosa/issues/16).

## Première reprise après le transfert (historique)

La v43 est la base de livraison initiale. La v44 a été suspendue avant la refonte. Si cet état est toujours actuel et si la reprise est explicitement autorisée, commencer par **M44-A**, la matrice des onze ateliers de [v44](specifications/v44.md). Le premier livrable est un rapport de mesures. Aucun changement graphique n’est requis pour ce lot.

[Prompt prêt à copier](PROMPT-REPRISE.md)
