# Plus de place pour les images · M57

30 décembre 2026 · v78.19.12

- **Dix photos ne bloquent plus la sauvegarde.** La sauvegarde du navigateur est limitée à environ 5 Mo. Les images vont maintenant dans une réserve bien plus grande du même navigateur.
- **Vérifié avant d’être allégé.** Une image est écrite, relue et comparée. La sauvegarde n’en garde une simple référence qu’ensuite. Si quelque chose échoue, l’image reste entière dans la sauvegarde, comme avant.
- **L’ancien travail est gardé.** Avant de ranger la première image d’un projet existant, Mimosa en fait une copie complète. Elle se télécharge dans Fichier, « Versions du projet ».
- **La place utilisée** s’affiche au même endroit.
- **Un fichier enregistré contient toujours toutes ses images** et s’ouvre sur un autre ordinateur.
- Les versions du projet, les modèles personnels et l’historique d’annulation profitent aussi de cette place.

## Fichiers et contrôles

`dist/images.js` range, relit et retire les images. Mimosa attend ses images avant de démarrer, seulement si la sauvegarde en contient. Une image n’est retirée qu’après trente jours sans aucun emploi. Tests : `test/image-storage.test.js` (écriture refusée, copie abîmée, réserve absente, nettoyage) et `test/browser/image_storage.py` (dix photos de 2,3 Mo).

## Limites

- Si le navigateur vide sa réserve, l’image est remplacée par un cadre « Image introuvable ». Sa référence reste dans le projet. Seul un fichier enregistré la remet à coup sûr : enregistrer reste la bonne habitude.
- Une version de Mimosa plus ancienne, ouverte dans le même navigateur, ne sait pas lire ces références. Elle affiche « Sauvegarde illisible conservée » et n’efface rien.
- Un dessin très lourd sans image reste limité à environ 5 Mo.
