# M70-C · Recette des assemblages

15 décembre 2026 · [PR 113](https://github.com/ForEntasia/mimosa/pull/113) · base 7eda90e · [État initial](M70-A-codex.md) · [Guide](M70-B-codex.md)

| Cas | Observation |
|---|---|
| Ballon bicol et réfrigérant | Quatre propositions de rodage. Les axes sont opposés et les centres coïncident à moins de 10⁻⁸ unité. Une entrée déjà utilisée est refusée. |
| Reflux avec ampoule d’addition | Libérer P1 laisse quatre liens sur cinq. Le coude et l’ampoule restent solidaires du ballon et les deux tuyaux sont conservés. |
| Dean–Stark | Déplacement puis rotation de 30° du ballon, du récepteur et du réfrigérant. Après détachement du réfrigérant, il reste fixe au déplacement suivant. Ses deux liens d’eau demeurent intacts. |
| Pince et eau | Les supports entraînent la pièce cible. Les connexions souples conservent les positions. Aucun raccord proposé entre une pince et un col de verre. |
| Autonome | Le changement de proposition puis la fermeture du dialogue ne modifient pas le document. Validation, annulation, rétablissement et réouverture conservent le raccord choisi. Contrôle du détachement individuel et collectif sur le bicol. |

Deux exécutions de `python3 scripts/offline.py mimosa-v70.html` ont donné le même fichier de 7 868 024 octets. SHA-256 `255db5fb429ed5e52e4018c6dbf122dbd81eba6fef0f01d81634e1c4b016ccf7`.

Les tests d’interface utilisent un DOM simulé. Le rendu en pixels, le clavier natif du sélecteur, le tactile et les fenêtres étroites restent à contrôler dans un navigateur. Les aperçus sont transitoires. Les anciens autonomes ne changent pas.

Node 24.22.3 · `node --test --test-isolation=none test/*.test.js` · 319 tests réussis, zéro échec. La première exécution locale omettait reports/v68.1/inventaire.txt. Le fichier rétabli est identique à celui de main.
