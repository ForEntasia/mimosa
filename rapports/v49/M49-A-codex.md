# M49-A · État initial des documents

Codex, 14 décembre 2026 UTC · ia/v49/M49-A-temoin · [tâche 34](https://github.com/ForEntasia/mimosa/issues/34) · à relire sur la PR 33, révision 5e937f2. La v48 attend son intégration.

Dans dist/app.js, commit copie le document avant modification. pushHistory limite la pile à 50 états, ou 10 au-delà de 12 000 atomes et liaisons, et vide future. changePage range les deux piles et les vues par identifiant de page. La duplication par Pages crée déjà une copie profonde avec un nouvel identifiant de page et la même mise en page. Les piles ne sont pas sérialisées. Les imports de projet passent par validateProject puis validateDoc avant remplacement.

changed programme la sauvegarde après 260 ms. Enregistrer et pagehide la déclenchent immédiatement. Au démarrage, la lecture des préférences et celle du projet partagent le même bloc de gestion des erreurs. Une erreur laisse le document initial ouvert. Les points nommés de Versions sont indépendants.

## Témoin reproductible

`BROWSERS=chromium python3 -B test/documents49.py mimosa-v48.html --temoin` avec Chromium 158 hors ligne.

- Fichier JSON tronqué refusé, document téléchargé identique.
- Quota simulé sur mimosa-project-v3, dernière écriture intacte. La modification reste téléchargeable, mais le message ne propose aucune action.
- Donnée locale tronquée, puis pagehide simulé. La valeur initiale est écrasée. Le même test sans --temoin exige sa conservation et une commande de secours.

Prochaine étape M49-B dans dist/app.js et dist/project.js. Isoler les lectures, préserver les données illisibles, proposer la reprise et tester les piles sur une copie de circuit. Firefox et interruption physique non testés. Aucun changement de production dans ce lot.
