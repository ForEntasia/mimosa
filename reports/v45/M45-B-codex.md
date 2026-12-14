# M45-B · Menus des canevas de Mimosa

14 décembre 2026 · [Tâche 12](https://github.com/ForEntasia/mimosa/issues/12) · [PR 13](https://github.com/ForEntasia/mimosa/pull/13) · ia/v45/M45-B-menus · en revue

## État repris

Base v44 0403412. [Contrat M45-A](https://github.com/ForEntasia/mimosa/blob/1128593b4972605f7140c5dbd5bcd225b3ed6906/reports/v45/M45-A-codex.md). Le témoin v44 ne présentait aucune commande de canevas au clic droit. Le code de 7c45be5 relie les deux canevas aux commandes existantes par dist/contextmenu.js. La cible reste provisoire jusqu’au choix d’une commande. Les champs et les favoris d’optique conservent leurs gestionnaires. Le contrôle des suppressions en montage précède la désélection.

## Contrôles complémentaires

[43c18c8](https://github.com/ForEntasia/mimosa/commit/43c18c8f4a5bd49cdad6a81effca4c7eef1c5299) ajoute [six tests Node](../../test/context45.test.js). Lancer `node test/context45.test.js`. Six réussites sur le module B de 7c45be5 puis six sur le module C de 428d455. Les tests isolent le ciblage du groupe, Échap et une action désactivée, le refus après invalidation, la double exécution, le transfert du focus et le redimensionnement. Le DOM simulé ne mesure pas le rendu réel.

Sur les sources applicatives de 428d455 avec ces tests ajoutés, 184 tests Node réussis en lançant séparément les 18 fichiers test/*.test.js avec Node 24.24.0. Reconstruction par `python3 scripts/offline.py mimosa-v45.html` conforme au SHA-256 du rapport C, b38a309cfb700bdde042a82cda4f2ba011a0f4225cdd5c81d81256412f440c0b. Aucun changement de format ni de code livré dans ce complément.

## Suite

Conserver les corrections de navigation et des raccourcis de la [PR 15](https://github.com/ForEntasia/mimosa/pull/15), absentes de B seule. Sa base initiale 7c45be5 précède les tests et ce rapport. Rejouer test/context45.py et test/recette45.py sur l’autonome après rapprochement des branches. Les essais navigateur du [rapport C](https://github.com/ForEntasia/mimosa/blob/428d45543f8c7ed75f4d88b8107338a8cd15536b/reports/v45/M45-C-recette.md) n’ont pas été répétés ici. Pour revenir à la version intégrée, ouvrir mimosa-v44.html. Aucune fusion effectuée.
