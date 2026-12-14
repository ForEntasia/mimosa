# M47-C · Recette des bibliothèques de montage

[Tâche 26](https://github.com/ForEntasia/mimosa/issues/26) · [PR 27](https://github.com/ForEntasia/mimosa/pull/27) · [sources testées](https://github.com/ForEntasia/mimosa/archive/d563ee9e3b02cc3ab2eb4fdd357c9c93736d8ab1.zip)

Base 52c99a1 de la PR 25, après [M47-A](M47-A-codex.md) et [M47-B](M47-B-codex.md). Candidate d563ee9 sur ia/v47/M47-C-recette. La v46 reste un préalable à la livraison.

## Résultats

- 200 succès sur 200 tests Node, aucun ignoré, dans 20 fichiers.
- Firefox ESR 153.9.0, sept parcours réussis en mode capture. Clair en 390 × 700, 600 × 520, 1024 × 768, 1366 × 768 et 1920 × 1080. Sombre en 600 × 520 et 1366 × 768.
- Les cinq béchers de chimie sont retrouvés par beaker, becher et bécher. Le bécher de physique reste dans son atelier. Les flèches changent la cible et Entrée insère le premier symbole au centre. La fiche du bécher indique Bioicons.
- Le clic, le dépôt et le clavier produisent la même clé chemBeaker. Dans le test Node avec la vue initiale 960 × 600, le port liquide 0 est en (480, 264) pour les trois insertions. L’annulation, le rétablissement et la réouverture conservent le résultat et les listes locales. Le filtre vide rétablit la catégorie après une recherche infructueuse.
- Reconstruction identique octet par octet. SHA-256 bd55f6385aeb7acb3d852edca1c79e77988cad578c2702ad541cc575088d7e16. Le fichier GitHub correspond à la copie testée.

## Reproduction

Depuis la racine avec Node récent, Python 3, Firefox ESR et Pillow.

```sh
python3 scripts/offline.py /tmp/mimosa-controle.html
cmp mimosa-v47.html /tmp/mimosa-controle.html
node --test --test-concurrency=2 test/*.test.js
python3 -B test/firefox47.py mimosa-v47.html /tmp/mimosa-captures
python3 scripts/check_specs.py
```

Le parcours Firefox utilise des événements synthétiques sur une copie temporaire. Le test de réouverture partage le stockage du navigateur simulé. Le matériel tactile, Chrome et la réouverture de la v47 dans un profil utilisateur réel restent à contrôler. Les mots-clés anglais couvrent les noms disponibles et une liste d’alias complémentaires. L’index concerne les symboles de montage, sans modification de la recherche moléculaire. Les préférences sont locales et peuvent varier entre deux fichiers HTML selon le navigateur.

## Relais

Après validation et autorisation, intégrer les PR 17, 19, 21 de v46, puis 23, 25, 27 de v47 en vérifiant chaque base. Mettre à jour le suivi de main après intégration. Pour revenir à la version précédente, conserver une sauvegarde et ouvrir [la v46](../../mimosa-v46.html).
