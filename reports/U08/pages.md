# Des pages claires · M16, M54 et M58

30 décembre 2026 · v78.19.11

- **Chaque page dit ce qu’elle contient.** Un petit dessin sur l’onglet et une infobulle : « Page 2 · Électricité ». Une page qui mélange plusieurs sujets est signalée.
- **Une question au bon moment.** Passer à un autre type d’atelier sur une page déjà remplie propose « Nouvelle page » ou « Sur cette page ». Rien n’est bloqué : continuer à travailler vaut réponse, et la question ne revient pas pour cette page et cet atelier. L’exemple d’accueil intact ne pose pas de question.
- **Des vignettes.** La fenêtre Pages montre une image de chaque page. Un clic y va.
- **Les mêmes gestes partout.** Sur un onglet ou une vignette : glisser pour ranger, double-clic ou F2 pour renommer, clic droit pour renommer, dupliquer, déplacer ou supprimer.
- **Un seul type de fichier.** Enregistrer donne toujours un projet `.orbproj`, même avec une seule page. Les fichiers `.orbital` s’ouvrent toujours, et ce format reste dans Exporter.
- **Le projet a son nom.** Il se règle dans la fenêtre Pages et donne le nom du fichier. Sans nom, c’est celui de la première page.

## Fichiers et contrôles

`dist/pages.js` décrit le contenu d’une page et porte les gestes communs. Le nom du projet est un champ facultatif, `name` : les anciens projets se lisent sans changement. Les dix projets témoins sont comparés page par page après enregistrement. Tests : `test/page-tools.test.js`, `test/browser/page_tools.py`.

## Limites

- Une page de 2 000 objets ou plus montre une icône à la place de sa vignette. Une page de schéma de cours aussi, tant que cet atelier n’a pas été ouvert.
- Glisser demande une souris. Au doigt, ranger les pages passe par les boutons « Déplacer » de la fenêtre Pages.
- Ranger les pages n’entre pas dans l’historique d’Annuler.
