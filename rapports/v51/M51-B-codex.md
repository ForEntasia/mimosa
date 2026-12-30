# M51-B · Groupes et calques de montage

Codex · 14 décembre 2026 UTC · ia/v51/M51-B-organisation · [tâche 48](https://github.com/ForEntasia/mimosa/issues/48) · à relire après la [PR 47](https://github.com/ForEntasia/mimosa/pull/47), révision bffd2cb.

Le témoin [A](M51-A-codex.md) savait lire la hiérarchie. Les nouvelles commandes et fonctions de copie étaient absentes. Dans dist/mountselection.js, le niveau courant définit les unités sélectionnées et réparties. Les positions des membres restent absolues. La copie renouvelle les identifiants des groupes, des objets et des références internes. Le premier et l’arrière-plan modifient l’ordre dans chaque famille graphique, sans changer l’appartenance.

Dans dist/mounteditor.js, dist/index.html et dist/style.css, Groupes propose sélection, entrée, sortie, dégroupage, verrouillage, visibilité et répartition. Calques est disponible dans les montages physiques. Copier crée un calque visible avec un décalage de 24 unités. Un fil dont les deux bornes sont copiées est conservé. Un fil extérieur non sélectionné reste sur l’original. Si le calque copié contient des liaisons, leurs supports sont aussi copiés afin de ne pas toucher les originaux. Les calques masqués sont conservés dans le fichier natif.

## Validation et relais

- node --test test/groups51.test.js test/mechanics.test.js · 22 succès.
- node --test --test-concurrency=2 test/*.test.js · 222 succès, aucun ignoré.
- python3 scripts/offline.py b51.html · SHA-256 c3bb7af428fce90cf781abd570241b4ad78775220963c01773d77c3c075ffd72, titre intermédiaire v50.
- Essai préparatoire sous Chromium hors ligne, 1366 et 390 px. Deux groupes imbriqués, sortie d’un membre, retour arrière, masquage des forces, export et copie indépendante réussis. Le scénario reproductible sera inclus au lot C.
- python3 scripts/check_specs.py et git diff --check réussis.

Les groupes historiques de dessin libre conservent leur comportement. Le niveau d’entrée n’est pas enregistré. M51-C doit reprendre les vérifications sur l’autonome versionné. Firefox non testé. Conserver une copie du document avant retour en v50.
