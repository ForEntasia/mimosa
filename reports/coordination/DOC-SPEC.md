# DOC-SPEC · Transmission documentaire du 14 décembre 2026

[Issue 1](https://github.com/ForEntasia/mimosa/issues/1) · Branche docs/specifications-reprise · Révision applicative testée 8dcc4c624328ab1e23c18cedc2bff771113033d3.

Ajout de 57 fiches, du contrat commun, d’un guide de récupération des branches, du prompt et du contrôle des tâches. Mise à jour des accès depuis le dépôt et du modèle de rapport. La v43 reste la base. Aucun changement de programme, de format, de statut des lots ou d’interface.

| Vérification | Résultat |
|---|---|
| python3 scripts/check_specs.py | 57 versions et 171 lots, chemins locaux contrôlés |
| Fiche v45 retirée dans une copie jetable | Échec attendu, fiche absente et renvoi de v46 détectés |
| M44-A renommé M44-Z dans une copie jetable | Échec attendu, lot et dépendance signalés |
| node --test test/*.test.js | 177 réussis, zéro échec |
| python3 scripts/offline.py puis comparaison binaire à mimosa-v43.html | Identique |
| git diff --cached --check | Aucun défaut signalé |

Le contrôle documentaire ne juge ni la justesse scientifique de toutes les propositions ni l’affichage dans un navigateur. Aucun test visuel de la v44 n’a été réalisé. Les fiches décrivent les cibles de travail.

Prochain geste après autorisation de reprise et vérification des réservations : suivre [M44-A](../../specifications/v44.md). Constituer la matrice des commandes et dimensions de départ avant toute modification. La [procédure](../../REPRISE.md) indique comment retrouver une éventuelle branche plus récente. Pour annuler ce lot documentaire, révoquer son commit de fusion dans une nouvelle PR.
