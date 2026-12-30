# M44-A · Matrice des onze ateliers avant refonte

Codex · 14 décembre 2026 UTC · [issue #3](https://github.com/ForEntasia/mimosa/issues/3) · branche ia/v44/M44-A-matrice · départ a6186bce52a9b05d7527407efd82ddd7688a0d9c · en cours

## Journal daté

### 2026-12-14 15:42 UTC

Reprise explicitement autorisée après DOC-SPEC (#2). La dépendance v43 est intégrée. Aucun autre lot réservé détecté. Seuls ce rapport et le dossier M44-A/ sont réservés. Sources et formats inchangés. Conserver les états intégrés jusqu’à consolidation selon AGENTS.md.

## Validation

| Contrôle | Environnement | Attendu | Observé | Verdict |
|---|---|---|---|---|
| python3 scripts/check_specs.py | clone propre | 57 versions, 171 lots | conforme | OK |
| node --test test/*.test.js | Node, TMPDIR inscriptible | 177 réussis | 177 réussis après redirection du répertoire temporaire absent | OK |
| python3 scripts/offline.py puis sha256sum | Python 3 | autonome identique | 0cf28b02589552506a42adb5436d77d421547b391d36df74039ba26e9691acaf | OK |

## Relais

Commencer par les mesures [v44](../../specifications/v44.md) avant M44-B. Ne pas modifier dist/. Revue en attente. Retour arrière par retrait de la branche sans fusion.

### 2026-12-14 16:00 UTC

[PR brouillon #4](https://github.com/ForEntasia/mimosa/pull/4) · [branche](https://github.com/ForEntasia/mimosa/tree/ia/v44/M44-A-matrice) · première publication 62f2a74. Les résultats suivants portent sur les sources v43 de a6186bc. Aucun fichier applicatif modifié.

## Inventaire et mesures

[Commandes par atelier](M44-A/commandes.csv) · [Chromium](M44-A/chromium.csv) · [Firefox](M44-A/firefox.csv) · [captures et scripts](M44-A/)

Les 1 399 lignes distinguent les chemins d’accès, notamment les sous-menus, la palette Ctrl+K, les panneaux et les symboles. Une fonction peut avoir plusieurs entrées. Les ateliers partageant la même entrée sont regroupés. Les 125 contrôles button, select, input et textarea avec id dans index.html sont représentés. 27 lignes « Source » documentent des conditions lues dans le code. L’état observé indique le premier témoin qui expose la commande ou la rend active. Les champs sans raccourci ne présument aucune touche. L’accès futur est une proposition pour B. Une commande recensée n’est pas nécessairement exécutée.

Chaque mesure part du document initial (aspirine), sans sélection, menus fermés, panneaux par défaut, zoom navigateur 100 %, en pixels CSS. Le parcours va de Structure à Capteurs dans l’ordre du tableau. Les feuilles de montage sont initialement vides. Les fichiers CSV donnent le moteur, le thème, les panneaux affichés, le débordement horizontal du document, les dimensions après découpage à la fenêtre et aux parents, les obstacles et le fichier WebP à ouvrir dans le même dossier. Les dimensions et surfaces sont arrondies après calcul. surface.js soustrait l’union des boîtes des commandes superposées, y compris les badges sans interception du pointeur. Les ombres et arrondis ne sont pas modélisés.

| Atelier | Témoin complémentaire de sélection | SVG visible à 1366 × 768 dans Chromium, clair | Surface utile en px² |
|---|---|---:|---:|
| Structure | Chaîne, liaison, E/Z et atome | 930 × 439,86 | 385 708 |
| Dessin | Courbe puis saisie de texte | 994 × 439,86 | 417 341 |
| Montages de chimie | Chauffage à reflux, ballon et raccord | 901,58 × 326,56 | 294 422 |
| Électricité | Diviseur de tension, fil puis résistance | 901,58 × 326,56 | 294 422 |
| Optique | Banc avec lentille puis diffraction par une fente | 901,58 × 323,66 | 291 801 |
| Mécanique | Ressort entre deux masses, calques | 868,81 × 364,55 | 316 723 |
| Thermodynamique | Chaîne thermique avec légende | 901,58 × 326,56 | 294 422 |
| Fluides | Boucle hydraulique et raccord | 901,58 × 326,56 | 294 422 |
| Ondes | Tube de Kundt | 901,58 × 326,56 | 294 422 |
| Électromagnétisme | Champ magnétique d’un solénoïde | 901,58 × 326,56 | 294 422 |
| Capteurs | Chaîne de traitement et légende fléchée | 901,58 × 326,56 | 294 422 |

Pour le témoin mécanique, inventaire.py adapte en mémoire le modèle « Ressort et amortisseur en parallèle » en réutilisant le symbole block et les ports existants, retire l’amortisseur et réimporte le document. Ce témoin de dessin ne simule aucun mouvement.

## Recette reproductible

Depuis la racine avec Python 3, Playwright Python, Chromium, Firefox et Pillow disponibles. CHROMIUM peut désigner un exécutable local. Utiliser un TMPDIR inscriptible. Les trois premières commandes régénèrent les preuves ou contrôlent les parcours. Travailler dans une copie séparée pour comparer les moteurs sans écraser les références.

```sh
D=reports/v44/M44-A
python3 -B "$D/mesures.py"
python3 -B "$D/inventaire.py"
python3 -B "$D/parcours.py"
python3 -B "$D/controle.py"
python3 -B "$D/parcours.py" mimosa-v43.html
```

| Contrôle | Contexte | Attendu | Résultat | Verdict |
|---|---|---|---|---|
| node --test test/offline.test.js test/integration.test.js test/mounts.test.js | Node 24.24 | Aucun échec | 55/55 | OK |
| Mesures et captures | Chromium 158, Firefox 153, clair et sombre | 11 ateliers × 4 tailles × 2 thèmes × 2 moteurs | 176 relevés, 88 captures à 1366 × 768 et 1920 × 1080 | OK |
| Navigation à 1366 et 1920 | Autonome hors ligne | SVG visible sans débordement horizontal de la page | 11/11 sur les deux moteurs | OK |
| Fenêtre de 600 × 768 | Les deux moteurs, deux thèmes | Hauteur strictement positive | Électricité et optique à 0, cinq autres branches de physique à environ 24–26 px | Échec préexistant |
| Témoins du tableau, puis Ctrl+A | Chromium autonome | Déclencher les contrôles contextuels et la sélection | 11 parcours, contrôles et menus recensés | Observé |
| Projet v41 à deux pages, circuit, copier-coller, annuler, rétablir, exporter SVG, mécanique → chimie, recharger et réimporter | Chromium et Firefox, modules et autonome | Doublement des objets et des fils, SVG lisible sans attribut data-mount-node, projet inchangé après réouverture | 11 pièces et 4 fils deviennent 22 et 8, retour à 11 pièces, rétablissement et égalité JSON après réimportation | 4/4 OK |

Les modules sont servis par interception locale depuis dist/ avec rejet des autres requêtes. Firefox refusait l’origine HTTP fictive en mode réseau désactivé avant l’interception. Les autonomes v41 et v43 sont ouverts directement avec le réseau désactivé. La dernière commande est le test de régression attendu en échec sur v43. Le relancer sur le nouvel autonome après B.

### Écarts et limites

- À 600 px les barres de montage occupent presque toute la hauteur. Examiner la disposition de .mount-toolbar, .mount-bottom et .mount-work dans dist/style.css. Le défilement horizontal du document seul ne détecte pas ce problème.
- La feuille de montage reste blanche en thème sombre. Comparer [Structure](M44-A/firefox-1920-structureMode-dark.webp) et [Optique](M44-A/firefox-1920-mountOptics-dark.webp). Préserver le contraste des symboles et distinguer le papier du thème des commandes.
- Relecture visuelle sur planches d’ensemble, sans revue indépendante de chaque capture. Chromium utilisé à la place de Chrome de marque. Pavé tactile physique, toutes les boîtes de dialogue imbriquées, exécution de chaque action et chaque format d’export, audit scientifique exhaustif et comparaison avec la future v44 restent ouverts.
- Les contrôles de sélection vérifient des indices DOM. Ils ne prouvent pas à eux seuls l’intégrité de tous les liens. Les tests de montage et le parcours de copie complètent ces indices.

## Point de reprise vérifiable

### 2026-12-14 16:02 UTC

- M44-A à relire, sans fusion. [Commit des scripts et des preuves](https://github.com/ForEntasia/mimosa/commit/7219a08cb9d21792095c5082f3c7b1764e729157). Seul ce rapport est modifié après le test. Fichiers dans M44-A/ : mesures.py et surface.js, inventaire.py et commandes.js, parcours.py et controle.py, trois CSV et 88 WebP.
- Depuis la tête de la PR #4 lancer en premier `python3 reports/v44/M44-A/controle.py`. Attendre 125 contrôles et les deux hauteurs nulles par navigateur. Reproduire la dernière commande de recette avant de corriger la disposition dans M44-B. Aucun fichier local supplémentaire requis.
- [Fiche v44](../../specifications/v44.md) · #3 reste liée à la revue. M44-B doit partir de main à jour, avec sa propre réservation des fichiers communs. M44-C reste dépendant de B. L’intégrateur consolidera STATUS.json, TASKS.json et HANDOFF.md à l’intégration. Aucun transfert des autres lots.
