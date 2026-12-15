# M52-C · Accrochage en pixels

Codex · 15 décembre 2026 · ia/v52/M52-C-recette · tâche #55 · à relire

[PR 56](https://github.com/ForEntasia/mimosa/pull/56) · [Sources ZIP](https://github.com/ForEntasia/mimosa/archive/9d5e050f2083415374b3992c0b9c2893836a6917.zip) · Révision testée 9d5e050.

Départ b500b12, après [M52-A](M52-A-codex.md) et [M52-B](M52-B-codex.md). Le lot ajoute test/snap52.py, actualise dist/index.html et package.json et construit mimosa-v52.html. La v51 reste intacte.

## Recette hors connexion

| Cas | Résultat dans Chromium à 1366 × 768 et 390 × 700 |
| --- | --- |
| Dépose du bloc à 3 px sur chaque axe du pivot, zoom 50 puis 200 % | Centre exactement sur le pivot, repère retiré au relâchement, aucune liaison |
| Annuler, rétablir, annuler | Les deux états natifs sont restitués |
| Même trajet avec Alt | Position libre, sans cible ni liaison |
| Écart de 40 px sur chaque axe | Position libre aux deux zooms, écart de mesure inférieur à 2 px |
| Tolérance fixée à 5 px | Dépose, sauvegarde native, rechargement et comparaison du modèle réussis. La préférence reste locale au navigateur |

Les contrôles intermédiaires lisent le Blob de sauvegarde pour éviter les téléchargements répétés. La sauvegarde finale est téléchargée puis comparée au modèle. La réouverture utilise la sauvegarde automatique. Les clics sur les commandes attendent leur activation après rendu. Le geste utilise la souris et les coordonnées du canevas après sélection. Les égalités et le support tourné sont couverts par les tests Node.

## Reproduction

    node --test --test-concurrency=2 test/*.test.js
    python3 scripts/offline.py controle.html
    cmp controle.html mimosa-v52.html
    BROWSERS=chromium python3 -B test/snap52.py mimosa-v52.html
    python3 scripts/check_specs.py

227 tests Node réussis. Deux constructions identiques, SHA-256 d4df60946fd28384776272ce15218377bd121878a13c98b6c12c578241d852dd. CHROMIUM et FIREFOX peuvent désigner les exécutables. Prochaine vérification avec BROWSERS=firefox sur un poste équipé. Pas de périphérique tactile réel testé. Pour revenir à la version précédente, ouvrir une copie du document dans [la v51](../../mimosa-v51.html). Aucun champ ajouté au document.
