# M44-C · Recette de Mimosa v44

Codex · 14 décembre 2026 UTC · [issue #7](https://github.com/ForEntasia/mimosa/issues/7) · [PR #8](https://github.com/ForEntasia/mimosa/pull/8) · [branche ia/v44/M44-C-recette](https://github.com/ForEntasia/mimosa/tree/ia/v44/M44-C-recette) · à relire

## Journal daté

### 2026-12-14 16:09 UTC

Départ sur fad09764ebc8678d312d9faafca5c88036ef02b6 de [M44-B](M44-B-codex.md), code applicatif 7d9f020. La branche de recette reprend les sources de B sans fusion dans main. La référence [M44-A](https://github.com/ForEntasia/mimosa/blob/56d7bed497079fe7571ecc5967b9576948c8625b/reports/v44/M44-A-codex.md) reste sur une branche distincte. [8584eab](https://github.com/ForEntasia/mimosa/commit/8584eabef74088535cef97d18d05c31ec30f9b65) construit [mimosa-v44.html](../../mimosa-v44.html) depuis dist/ sans modifier les autonomes v40 à v43.

### 2026-12-14 16:13 UTC

[aab93ff](https://github.com/ForEntasia/mimosa/commit/aab93ffee82328211d7384830ddca54d8c47fc64) ajoute package.json version 44.0.0, test/version44.test.js, test/retours44.py et M44-C/ avec les preuves. Les changements suivants documentent la livraison dans README, CHANGELOG, VERSIONS, ARCHITECTURE, DECISIONS, AGENTS, REPRISE, ROADMAP, HANDOFF, STATUS et TASKS. Les états de la branche sont en revue, sans annoncer d’intégration.

## Validation

[Mesures avant/après](M44-C/surfaces.csv) · [Planche Chromium](M44-C/chromium.webp) · [Planche Firefox](M44-C/firefox.webp) · [88 captures, commandes et relevés](M44-C/captures.zip)

Les lignes des planches suivent l’ordre du tableau. Colonnes de gauche à droite, 1366 clair, 1366 sombre, 1920 clair, 1920 sombre. Les mesures comparent le rectangle visible du SVG, déduction faite des recouvrements, en pixels CSS à zoom navigateur 100 %. Aucune diminution de surface à panneaux identiques à 1366 × 768 et 1920 × 1080. Gain de 5,4 à 15,6 % selon le cas. À 600 × 768 les modèles démarrent repliés et la comparaison inclut ce changement. Les barres ont un défilement interne. Les couleurs de la feuille de montage restent adaptées au dessin sur papier clair.

| Atelier | Témoin de l’inventaire Chromium | Surface v43 → v44 en px² à 1366, Chromium clair | Retour après import, texte et pages sur les deux moteurs |
|---|---|---:|---|
| Structure | Chaîne, liaison et atome | 385 708 → 422 908 | OK |
| Dessin | Courbe et texte | 417 341 → 457 101 | OK |
| Montages de chimie | Ballon et raccord de reflux | 294 422 → 339 782 | OK |
| Électricité | Fil et dipôle du diviseur | 294 422 → 339 782 | OK |
| Optique | Lentille et diffraction | 291 801 → 337 162 | OK |
| Mécanique | Deux masses et un ressort | 316 723 → 356 960 | OK |
| Thermodynamique | Chaîne thermique et légende | 294 422 → 339 782 | OK |
| Fluides | Boucle hydraulique | 294 422 → 339 782 | OK |
| Ondes | Tube de Kundt | 294 422 → 339 782 | OK |
| Électromagnétisme | Solénoïde | 294 422 → 339 782 | OK |
| Capteurs | Chaîne de traitement annotée | 294 422 → 339 782 | OK |

| Contrôle | Contexte | Attendu | Observé | Verdict |
|---|---|---|---|---|
| Suite Node | Node 24.24, TMPDIR inscriptible | Ancienne suite et entrées v44 | 178 réussis, aucun ignoré | OK |
| Comparaison hors connexion | Chromium 158 et Firefox 153, 600, 1024, 1366, 1920, deux thèmes | 176 surfaces positives, sans défilement horizontal du document | 176/176, dont 298,48 px de hauteur à 600 pour électricité et optique contre 0 auparavant | OK |
| Inventaires | Identifiant ou gestionnaire, atelier, raccourci | Aucun accès de référence manquant | 2 771 sur 2 771, 2 789 après refonte | OK |
| interface44.py | Les deux moteurs, largeur 390 à 1920 | Panneaux refermés sans empreinte, recherches accessibles, clavier, menus bornés, rechargement | 10/10 | OK |
| retours44.py | Document v43, saisie de H_{2}O, Ctrl+A, historique, changement de page et thème | Pas de mutation pendant la navigation, état restauré | 2/2 | OK |
| parcours.py adapté à v44 | Projet v41, modules locaux interceptés et autonome hors ligne | Copie des fils, annulation, rétablissement, SVG sans poignées de nœud, réouverture JSON | 4/4, 11 pièces et 4 fils doublés, JSON identique après retour | OK |
| Assemblage indépendant | scripts/offline.py puis cmp | Identité binaire avec le HTML livré | SHA-256 d83505835564849f3cdb124b67bd4e15dd4fc746ed3ce5749548a9dae86d9818 | OK |

## Reproduire

Depuis la racine de #8, avec Python 3, Node récent, Playwright Python, Pillow et les deux navigateurs disponibles. CHROMIUM peut désigner un exécutable local. Un répertoire temporaire accessible en écriture est nécessaire. Le code distribué ne dépend pas des outils de recette.

```sh
python3 scripts/check_specs.py
node --test test/*.test.js
python3 scripts/offline.py ../verification-v44.html
cmp mimosa-v44.html ../verification-v44.html
python3 -B test/interface44.py mimosa-v44.html
python3 -B test/retours44.py
git diff --check
```

Pour la comparaison, extraire M44-A depuis la révision de référence puis utiliser un répertoire distinct. Les scripts et CSV v43 sont également dans le dossier reference-v43 de l’archive des sources. Dans une copie Git ayant récupéré la PR #4, exécuter les commandes suivantes.

```sh
mkdir -p ../reference-v43 ../controle-v44
git archive 56d7bed497079fe7571ecc5967b9576948c8625b:reports/v44/M44-A | tar -x -C ../reference-v43
for f in ../reference-v43/*.py ../reference-v43/*.js; do
  sed 's/mimosa-v43.html/mimosa-v44.html/g' "$f" > "../controle-v44/$(basename "$f")"
done
python3 -B ../controle-v44/mesures.py
python3 -B ../controle-v44/inventaire.py
python3 -B ../controle-v44/parcours.py
python3 reports/v44/M44-C/comparer.py ../reference-v43 ../controle-v44
```

## Relais et point de reprise vérifiable

[M44-C](../../specifications/v44.md) est en revue sur #8, après #6 et #4. Dernière révision de code et tests aab93ff. Seules la documentation et l’archive suivent. Les sources et les preuves sont publiées sur les branches indiquées. Commencer par le contrôle des spécifications (57 versions, 171 lots) et l’assemblage comparé ci-dessus. Refaire la recette si le code diverge.

Les captures ont été examinées sur planches, avec inspection complémentaire de petits écrans et de l’optique. Une relecture visuelle indépendante, le pavé tactile physique et Chrome de marque restent non vérifiés. La présence d’une commande ne prouve pas tous ses effets. Les formats autres que SVG et Mimosa ne sont pas tous rejoués dans un navigateur. Aucun audit scientifique exhaustif. La première tentative Firefox en mode modulaire bloquait l’origine HTTP fictive. Les modules sont fournis par interception avec rejet de toute autre requête. L’autonome utilise directement le réseau désactivé.

Prochain geste pour l’intégrateur après revue et autorisation, vérifier les écarts des trois PR selon HANDOFF.md, puis synchroniser les états lors de l’intégration. Pour revenir en arrière, conserver une sauvegarde et ouvrir mimosa-v43.html. Ne pas écraser les autonomes historiques.

### 2026-12-14 16:18 UTC · Intégration autorisée et réalisée

Les PR #4, #6 et #8 sont intégrées à main (dd0e4f4, e8e5e9a, ae65755). L’état « à relire » ci-dessus est historique. Sur ae65755c97c17411c4db443f2d97e96409076d60, 178/178 tests Node, contrôle de 57 versions et 171 lots, reconstruction binaire identique. SHA-256 de mimosa-v44-sources.zip 9596352b87c15ad4709872a860795a93f90d55e957f152a229c25336d7ac6712. Suivi synchronisé dans HANDOFF, STATUS, TASKS, REPRISE et ROADMAP. Aucun changement de programme après recette. Prochain lot M45-A, issue #9.
