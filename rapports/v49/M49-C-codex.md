# M49-C · Recette des documents

Codex · 14 décembre 2026 UTC · ia/v49/M49-C-recette · à relire
[Tâche 38](https://github.com/ForEntasia/mimosa/issues/38) · [PR 39](https://github.com/ForEntasia/mimosa/pull/39) · [Spécifications](../../specifications/v49.md) · [Sources ZIP](https://github.com/ForEntasia/mimosa/archive/26ffc53215e87551d8eb21d8d80db9cb66ae8fc3.zip)

Départ ca4217d de la PR 37 après [M49-A](M49-A-codex.md) et [M49-B](M49-B-codex.md). Code testé 26ffc53, suivi uniquement de documentation et de métadonnées. Le lot C étend test/documents49.py, aligne le titre et package.json et construit mimosa-v49.html. Retour possible sur la [v48](../../mimosa-v48.html) à partir d’une copie du projet exporté.

## Résultats

Chromium 158.0.8127.0 hors connexion, fenêtres 1366 × 768 et 390 × 768. Les parcours suivants ont réussi aux deux largeurs.

| Parcours | Observation |
|---|---|
| Import du projet v48 | Molécule en A et filtre RC passe-bas en B, contenu identique après import. |
| Déplacement sur B | Déplacement horizontal de la résistance de 12 unités, raccords inchangés. Annuler rétablit le projet entier à l’identique. |
| Duplication puis déplacement sur C | Trois identifiants de page distincts. A et B inchangées. Annulation sur C, retour en B puis rétablissement sur C réussis. Une nouvelle édition invalide le rétablissement de sa page. |
| Entrées invalides | JSON tronqué et identifiants de page répétés refusés. Projet téléchargeable inchangé. Annulation encore possible après le second refus. |
| Rechargement puis réimport | Les trois pages et la page active sont conservées. Les piles redémarrent vides. Nouvelle modification sur B puis annulation sans effet sur A et C. |
| Quota simulé | Dernière écriture intacte et téléchargement manuel des modifications en mémoire. |
| Récupération | Lecture de la copie précédente, retour au projet courant et réactivation après confirmation réussis. Une fermeture simulée ne remplace plus les données illisibles. |

Le premier clic automatique visait le vide entre la résistance et sa légende. Le test clique désormais sur un trait du symbole puis utilise la flèche droite. Plusieurs commandes sont activées directement dans le DOM. Ce test ne garantit pas la visibilité de tous les contrôles à chaque largeur.

## Reproduire et poursuivre

```sh
node --test --test-concurrency=2 test/*.test.js
python3 scripts/offline.py controle.html
cmp controle.html mimosa-v49.html
BROWSERS=chromium python3 -B test/documents49.py mimosa-v49.html
WIDTH=390 BROWSERS=chromium python3 -B test/documents49.py mimosa-v49.html
python3 scripts/check_specs.py
git diff --check
```

Node 24.24.0, 207 succès, aucun ignoré. Reconstruction identique, SHA-256 4b3b67131454f67705e589a4b30a3879c76f785a46db3178368808ebd38bfe69. Les variables CHROMIUM et FIREFOX peuvent préciser le chemin des exécutables.

Prochain contrôle avec BROWSERS=firefox aux deux largeurs. Firefox indisponible ici. Les tests simulent la saturation et l’interruption. Ils ne reproduisent pas une panne physique ni une écriture simultanée. Une copie de secours peut manquer faute de place. Relire les PR de la v48 avant celles de la v49. Aucune release publiée.
