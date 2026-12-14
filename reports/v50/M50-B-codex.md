# M50-B · Pivot et poignées communes

Codex · 14 décembre 2026 UTC · ia/v50/M50-B-transformations · [tâche 42](https://github.com/ForEntasia/mimosa/issues/42) · à relire après la [PR 41](https://github.com/ForEntasia/mimosa/pull/41), révision 8df9333.

Le lot A ne présentait les poignées de rotation et de taille que pour un seul composant. Dans dist/mountselection.js, le groupe utilise maintenant la moyenne des centres en coordonnées du document. La limite d’échelle est commune aux pièces. Les points de passage internes sont transformés, les références de ports conservées, les pièces emboîtées incluses et les calques protégés contrôlés. Les fils orthogonaux peuvent changer de tracé pour rejoindre les ports.

Dans dist/mounteditor.js et dist/mountview.js, le cadre commun affiche le pivot. Le bouton, la poignée et R utilisent le pas de 30°. Une prévisualisation est recalculée depuis l’état initial et validée au relâchement. Dans dist/geometry.js et dist/app.js, rotation et miroir du dessin utilisent les centres des objets et positions atomiques. Le pivot explicite sur un atome reste disponible.

## Contrôles et relais

Les nouveaux tests de test/selection50.test.js exigeaient une fonction de transformation de groupe absente du témoin. Après implémentation, douze rotations ramènent chaque borne et coude à sa position à moins de 10⁻⁸ unité. Le facteur reste uniforme au plafond et un calque verrouillé bloque la transformation.

Le premier passage complet a compté le cadre du groupe comme un troisième composant dans un réseau à deux pièces. Le cadre commun possède maintenant son propre attribut. Le test ciblé de reconnexion réussit sans modification des attentes.

Après correction, node --test --test-concurrency=2 test/*.test.js donne 214 succès, aucun ignoré. Vérification des spécifications et git diff --check réussis.

Autonome de travail, titre v49, SHA-256 f82533997af91e87de70ba561e19bd43af454735548080b2d839750bbcf15547. Prochaine vérification sur la candidate M50-C, comparer les zones et essayer les poignées sur deux largeurs hors ligne. Firefox et gestes physiques non vérifiés. Retour au témoin avec une copie dans mimosa-v49.html.
