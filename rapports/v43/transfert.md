# Transfert de la v43 · 14 décembre 2026

Point de départ GitHub v40, commit 028cce4. Livrables v41 et v42 conservés comme autonomes historiques. Les sources de travail sont celles de la v43. Le développement v44 est suspendu.

## Contrôles effectués

- Node, commande `node --test test/*.test.js` sur la v43. 177 tests réussis, aucun échec ni test ignoré.
- Python 3, commande `python3 scripts/offline.py /tmp/check43.html`. Empreinte SHA-256 identique à celle du fichier v43 existant.
- 57 versions proposées et 171 identifiants de lot distincts présents dans la feuille de route. JSON des tâches et de l’état lisible.
- Limites : aucune nouvelle campagne graphique manuelle, aucun contrôle sur pavé tactile physique, pas de revalidation scientifique exhaustive. Les v41 et v42 ne disposent pas de commits modulaires séparés.

## Empreintes SHA-256

- mimosa-v41.html `ff42ceba2c632484049509ab15ff35a83fc5fa8fbbd2adaa813bb8ad3ae9dba1`
- mimosa-v42.html `f331c196999f756dd62ee8461ac35a9cae574f7a3472ef4de32fe95e15b2054e`
- mimosa-v43.html `0cf28b02589552506a42adb5436d77d421547b391d36df74039ba26e9691acaf`
