# M54-C · Arc inversé et cotations

Codex · 15 décembre 2026 · ia/v54/M54-C-recette · tâche #68 · à relire

[PR 69](https://github.com/ForEntasia/mimosa/pull/69) · [Sources ZIP](https://github.com/ForEntasia/mimosa/archive/df074036b49134a51af8cbd0dcf45222914b204b.zip) · Révision testée df07403.

Départ 9d70431 après [le texte scientifique](M54-A-codex.md) et [les cotations](M54-B-codex.md). Le lot ajoute test/scientific54.py, aligne le titre et package.json et construit mimosa-v54.html.

## Résultats

Chromium hors connexion à 1366 × 768 et 390 × 700. Les deux tailles donnent les mêmes résultats.

| Parcours | Résultat observé |
| --- | --- |
| Créer une cote droite en v53 puis importer le fichier natif en v54 | Modèle identique |
| Saisir F_{A/B} = 10^{-3} N et choisir une pointe ouverte, une pleine et une fin sans pointe | Le SVG contient A/B et 10⁻³, sans marqueur de saisie brut |
| Décaler de 24 unités, déplacer une extrémité et courber la cote par sa poignée | Les rappels et le texte manuel restent présents. La courbure change. Annuler puis rétablir restituent les deux états |
| Inverser deux fois | Le premier décalage devient −24, puis le modèle et le SVG retrouvent leur état initial exact |
| Passer en flèche courbe, ajouter la dernière pointe, inverser | Courbure −0,35. Après rechargement puis import du .orbital dans une page vide, modèle et SVG identiques à ceux enregistrés |

Les glissements utilisent la souris. Certaines commandes sont déclenchées dans le DOM. Les contrôles intermédiaires lisent le Blob natif. L’import ancien, les exports SVG et la sauvegarde finale utilisent des fichiers téléchargés. Les tests Node couvrent aussi la courbe nulle, la saisie incomplète et les fragments dans les XML ODG et ODT.

## Reproduction

    node --test --test-concurrency=2 test/*.test.js
    python3 scripts/offline.py controle.html
    cmp controle.html mimosa-v54.html
    BROWSERS=chromium python3 -B test/scientific54.py mimosa-v54.html
    python3 scripts/check_specs.py

236 tests Node réussis. Deux constructions identiques, SHA-256 28c55e6f9065c5b8f597f1418537a7120e335f35c6497dffb27d22b84b24ff93. Placer l’autonome v53 à côté de la v54. CHROMIUM et FIREFOX peuvent désigner les exécutables. Refaire le parcours avec BROWSERS=firefox sur un poste équipé. Pas d’essai tactile réel ni de contrôle visuel dans LibreOffice. Pour revenir à la v53, garder une copie du document avant ajout des nouvelles options.
