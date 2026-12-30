# M51-A · Appartenance et protections

Codex · 14 décembre 2026 UTC · ia/v51/M51-A-appartenance · [tâche 46](https://github.com/ForEntasia/mimosa/issues/46) · départ 949600c de la PR 45, à relire.

La v50 ignore les groupes imbriqués dans les montages. Elle peut encore afficher le fil d’un composant masqué. Les quatre nouveaux tests de test/groups51.test.js échouent sur ce témoin.

Dans dist/mounts.js, validateMount accepte une liste facultative groups. Chaque groupe porte un id, un nom name, éventuellement un parent, hidden ou locked. Un composant, une liaison ou un guide référence au plus un groupe par group. Exemple avant, un objet sans group reste autonome. Après affectation au groupe g, il porte "group":"g" et le montage contient "groups":[{"id":"g","name":"Support"}]. Les anciens fichiers restent lisibles. Un ancien éditeur peut ignorer les groupes, conserver une sauvegarde v51.

Les cycles, parents absents, doublons et références ambiguës sont refusés avant remplacement du projet. Les positions restent en coordonnées du document. La pile suit l’ordre des tableaux de chaque famille graphique, indépendamment du groupe et du calque. La visibilité et le verrouillage combinent les états du calque et de tous les groupes parents. Un raccord hérite également des protections de ses extrémités et de sa poulie. Un guide hérite de celles de ses références. dist/mountview.js applique ces états aux zones interactives et au SVG. Masquer ne retire aucune donnée du projet.

## Validation et relais

- node --test --test-concurrency=2 test/*.test.js · 218 succès, aucun ignoré.
- node --test test/groups51.test.js test/mechanics.test.js test/selection50.test.js · 25 succès.
- python3 scripts/offline.py a51.html · SHA-256 161f348a38622a0bf850850a178bdda23868ddbef1da8b783467f697981d79c7, titre de travail v50.
- python3 scripts/check_specs.py et git diff --check réussis.

Suite M51-B dans dist/mountselection.js et dist/mounteditor.js pour les commandes, les copies et le renouvellement des références. Contrôles navigateur prévus dans M51-C. Pour retrouver le témoin, ouvrir une copie dans mimosa-v50.html.
