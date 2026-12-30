# Participer à Mimosa

[Procédure de reprise](REPRISE.md) · [Prompt pour une IA](PROMPT-REPRISE.md) · [Spécifications par version](specifications/README.md) · [Contrats communs](specifications/COMMUN.md)

Lire [la passation](HANDOFF.md), [le contexte](CONTEXT.md), [l’architecture](ARCHITECTURE.md), [la feuille de route](ROADMAP.md) puis les [rapports](reports/). La reprise de la v44 a été autorisée le 14 décembre 2026. Vérifier les PR avant toute nouvelle réservation. Ce dépôt public ne donne aucun droit d’écriture supplémentaire.

## Prendre une tâche

1. Vérifier la dernière révision de main, les issues, les PR ouvertes et STATUS.json. Rechercher l’identifiant exact, par exemple M44-B. En cas de doublon, se coordonner sur la première issue. Une tâche planifiée n’est pas une autorisation de la démarrer.
2. Sur un lot ouvert, créer une issue de tâche ou commenter celle qui existe, préciser les fichiers réservés, les dépendances, le point de départ et les contrôles. Un seul responsable par lot. Sans accès en écriture, passer par un fork et proposer une PR.
3. Partir de main à jour. Exemple de branche après reprise : ia/v44/M44-B-navigation. Ouvrir une PR brouillon tôt pour rendre le travail visible. Ne pas écraser les branches des autres. Une seule personne intègre les fichiers communs app.js, index.html, style.css et le paquet autonome pour une version donnée.
4. Isoler les changements, ajouter un test de non-régression qui échoue avant correction, vérifier le module et ses voisins. Préserver les données historiques, les licences et le fonctionnement hors connexion.
5. Compléter un rapport distinct dans reports/vNN/ et le lier à la PR. À chaque interruption publier le dernier état sur la branche de travail autorisée avec une prochaine action précise. Aucun secret, identifiant privé ou historique de conversation.
6. L’intégrateur rapproche les rapports, arbitre les conflits, vérifie les tests et actualise STATUS.json, TASKS.json et HANDOFF.md. La fusion et la publication d’une release suivent les instructions du propriétaire. Ne jamais forcer main.

## Contrôle local

Depuis la racine avec Node récent et Python 3, sans dépendance npm pour les tests de base :

```sh
node --test test/*.test.js
python3 scripts/offline.py /tmp/mimosa-controle.html
git diff --check
```

Ouvrir le fichier généré hors connexion, importer un document antérieur, modifier, annuler, exporter puis rouvrir. Tester Chrome et Firefox à 1366 × 768 et en fenêtre étroite. Indiquer ce qui reste non testé. Les doubles DOM des tests ne vérifient ni pixels ni pavé tactile réel.

## Versionner

Numéros entiers successifs. Une version finalisée comporte sources, autonome mimosa-vNN.html, archive ZIP des sources, notes différentielles détaillées dans CHANGELOG.md, entrée VERSIONS.md, tests et rapport avec limites. Aligner package.json, titre, README et tests. Ne jamais modifier les anciens autonomes en place.
