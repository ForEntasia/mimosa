# 006 · Ranger les images à part

Date : 30 décembre 2026

## Problème

La sauvegarde du navigateur (`localStorage`) est limitée à environ 5 Mo. Deux photos suffisaient à la bloquer.

## Décision

Écrire les images de plus de 4 Ko dans IndexedDB. La sauvegarde ne garde une référence qu’après avoir relu l’image et vérifié qu’elle est identique. Sinon l’image reste dans la sauvegarde.

## Conséquences

- Dix photos de 2 Mo passent sans bloquer.
- Si le navigateur vide cette réserve, l’image est perdue dans la sauvegarde automatique. Un fichier enregistré contient toujours ses images.
- Une version antérieure à la v78.19.12, ouverte dans le même navigateur, ne sait pas relire ces références.
