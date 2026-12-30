# Audit

Réalisé le 30 décembre 2026 sur la v78.19.16, avant toute modification du code. Outils : ESLint, jscpd, une analyse des imports et des fonctions, la suite de tests et trois navigateurs.

## État mesuré

| Mesure | Valeur |
| --- | ---: |
| Modules dans `dist/`, sans la page générée | 121 |
| Lignes, hors catalogue de molécules | environ 34 000 |
| Dépendances circulaires | 0 |
| Lignes dupliquées (70 jetons ou plus) | 11 |
| Erreurs ESLint (variable inconnue, clé double, code inaccessible) | 0 |
| Imports ou variables inutilisés | 11 |
| Fonctions de 100 lignes ou plus | 35 environ |
| Bibliothèques externes | 0 |

Le code n’a ni framework ni bibliothèque. Les calculs scientifiques sont déjà séparés de l’interface dans la plupart des modules. Les difficultés viennent de quelques fichiers trop gros et de l’état du dépôt.

## Constats

Gravité : haute si un défaut peut passer inaperçu ou toucher l’utilisateur, moyenne si elle freine l’évolution, faible pour la lisibilité.

| Réf. | Où | Constat | Gravité | Solution | Validation | État |
| --- | --- | --- | --- | --- | --- | --- |
| AUD-001 | `test/offline.test.js` | 21 tests ouvraient d’anciens fichiers figés : ils ne pouvaient pas détecter une régression de la version courante | Haute | Les faire porter sur la version courante, avec de vrais projets de neuf versions | Suite Node | Corrigé |
| AUD-002 | `scripts/harness.mjs` | Le navigateur simulé était extrait en découpant le texte d’un fichier de tests | Moyenne | Un module partagé, `test/harness.js` | Suite Node | Corrigé |
| AUD-003 | racine | 80 fichiers autonomes, 521 Mo une fois le dépôt copié | Haute | Branche `archives`, copies vérifiées à l’octet près | Empreintes comparées | Corrigé |
| AUD-004 | racine | Deux paquets Python (`.whl`) ajoutés par erreur, pas de `.gitignore` | Moyenne | Retrait et `.gitignore` | Liste des fichiers suivis | Corrigé |
| AUD-005 | racine, `specifications/` | Consignes de reprise, états et tâches mêlés à la documentation | Moyenne | Archives, puis `CONTRIBUTING.md` et feuille de route courte | Relecture | Corrigé |
| AUD-006 | `test/*.py` | 43 essais liés à une ancienne version, jamais lancés | Moyenne | Archives | Aucun appel depuis les contrôles | Corrigé |
| AUD-007 | contrôles | Aucune comparaison d’apparence ni mesure de vitesse | Haute | `test/browser/visual.py`, `test/browser/performance.py` | 0 différence sur deux copies, différences vues sur deux versions | Corrigé |
| AUD-008 | contrôles GitHub | Le fichier publié pouvait différer des sources | Haute | Comparaison à chaque contrôle | GitHub Actions | Corrigé |
| AUD-009 | `dist/mounteditor.js` | `initMountEditor` compte 3 000 lignes et tient tout l’éditeur de montages | Moyenne | Extraire par thème : optique, électricité, mécanique, calques, gestes | Suite complète et comparaison visuelle | À faire |
| AUD-010 | `dist/app.js` | 6 300 lignes, 73 imports : état, menus, fenêtres et outils ensemble | Moyenne | Sortir menus, fenêtres, exports et pages | Suite complète et comparaison visuelle | À faire |
| AUD-011 | `dist/workbenchview.js` | `workbenchViews` compte 820 lignes | Moyenne | Un module par famille d’analyses | Suite Node | À faire |
| AUD-012 | 10 modules | 11 imports ou variables inutilisés | Faible | Suppression après recherche des appels | ESLint et suite Node | Corrigé |
| AUD-013 | 25 exports environ | Exportés sans être utilisés ailleurs, ni dans un test | Faible | Les rendre privés ou les supprimer | Suite Node et assemblage | Corrigé |
| AUD-014 | commentaires | Quelques-uns citent une version ou un numéro d’étape | Faible | Retirer la plupart des commentaires, garder les sources et les licences | Relecture | Corrigé |
| AUD-015 | noms de modules et de tests | Français et anglais mêlés ; tests nommés d’après une version (`electric787`) | Faible | Anglais pour le code, un fichier de test par domaine | Suite Node | Tests corrigés ; modules à renommer pendant le découpage |
| AUD-016 | `dist/style.css` | 1 400 lignes, règles anciennes possibles | Moyenne | Relever les sélecteurs jamais appliqués, les retirer par petits lots | Comparaison visuelle | À faire |
| AUD-017 | `dist/`, `schemas/` | Deux éditeurs ont chacun leur sélection, leurs réglages et leur bibliothèque | Moyenne | Réunir après le découpage de l’éditeur de montages | Comparaison des 229 modèles | À étudier |
| AUD-018 | fiches et formules | Bilans vérifiés par calcul, mais textes jamais relus par un enseignant | Haute | Relecture par matière | Liste signée | À faire |
| AUD-019 | navigateurs | Ni vrai Safari ni vrai téléphone | Moyenne | Essai manuel | Compte rendu | À faire |
| AUD-020 | démarrage | Un quart de seconde de plus depuis la v78.19.2 | Moyenne | Chercher la cause, alléger ce qui se prépare avant l’affichage | `test/browser/performance.py` | À faire |

Aucune clé, aucun mot de passe et aucune adresse personnelle n’ont été trouvés dans les fichiers suivis.

## Vitesse de départ

Médianes de cinq essais dans Chromium, sur la même machine. À comparer avec `python3 test/browser/performance.py`.

| Mesure | v78.19.2 | v78.19.16 |
| --- | ---: | ---: |
| Démarrage (ms) | 733 | 974 |
| Ouvrir 300 atomes (ms) | 109 | 116 |
| Ouvrir 1 200 atomes (ms) | 142 | 143 |
| Déplacer 1 200 atomes, par pas (ms) | 0,6 | 0,7 |
| Enregistrer (ms) | 25 | 30 |
| Mémoire (Mo) | 27,2 | 27,5 |
| Taille du fichier (Mo) | 10,19 | 10,44 |

Le démarrage a ralenti d’environ un quart de seconde entre ces deux versions (AUD-020).

## Conventions retenues

Le cahier des charges laissait ces points ouverts. Le code existant a tranché.

| Point | Choix | Raison |
| --- | --- | --- |
| Indentation | 2 espaces | Déjà appliquée partout |
| Constantes | `camelCase` | Déjà appliquée partout |
| Dossiers | `dist/` garde les sources | Les déplacer changerait tous les imports et l’assemblage sans gain immédiat ; à revoir après le découpage |
| Historique Git | Conservé tel quel | Il doit rester exact |

## Suite

1. Découpage des trois gros fichiers, un morceau par commit (AUD-009 à AUD-011).
2. Styles et démarrage (AUD-016, AUD-020).
3. Documentation par domaine et exemples du programme.
