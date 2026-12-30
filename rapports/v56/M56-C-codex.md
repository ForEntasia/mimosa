# M56-C · Représentations chimiques

15 décembre 2026 · #79 · [PR 81](https://github.com/ForEntasia/mimosa/pull/81) · [Sources testées](https://github.com/ForEntasia/mimosa/archive/725ba879605f80898c96618d58739199df98b586.zip) · 725ba879605f80898c96618d58739199df98b586

Base v55 ddcda92. Voir [le contrat](M56-A-codex.md) et [le rendu](M56-B-codex.md). Les trois branches dépendent les unes des autres.

## Vérification

- 248 tests Node réussis sur les sources réunies, aucun échec. La première exécution sans les autonomes historiques a échoué sur trois tests. Le contrôle final inclut les fichiers v45, v46, v47 et la reconstruction fidèle de la v55.
- Deux constructions identiques. SHA-256 de mimosa-v56.html, 9e1e670cfa47c060781c7f8c5c9235de586c9750ebf1477a5e7d1196fa8d88cb.
- Firefox ESR hors ligne en 1366 × 768 et 390 × 700, deux démarrages par profil. Éthanol C₂H₆O, six H dessinés. [2H]OCC, cinq H dessinés et un isotope explicite. Développée, semi-développée, topologique puis développée, mêmes atomes et liaisons. Même décompte des H de vue dans le SVG. Modification d’alias, annulation et rétablissement vérifiés.
- Redémarrage sur le document deutéré. La vue développée est restaurée par préférence locale. Le graphe rechargé correspond au graphe enregistré après application des valeurs par défaut de validateDoc. La comparaison brute avant normalisation différait sur ces champs.

## Reproduire

```sh
node --test --test-concurrency=2 test/*.test.js
python3 scripts/offline.py /tmp/controle56.html
cmp mimosa-v56.html /tmp/controle56.html
python3 -B test/firefox56.py mimosa-v56.html /tmp/firefox56
```

Le contrôle Firefox injecte des appels internes dans une copie temporaire. Il ne valide pas les clics des menus. Chromium, tactile réel, rendu LibreOffice et dessins très denses restent à vérifier. Les H explicitement ajoutés au graphe ne sont pas masqués en semi-développée. Les préférences du navigateur ne voyagent pas avec les données moléculaires. Après autorisation, intégrer #77, #80, #81 puis reprendre M57-A.
