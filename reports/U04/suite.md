# Suite U04 · Fenêtres et calculs

Point de départ — f7c1055, branche ia/u04/navigation-panneaux. Les changements restent sur ia/u04/fenetres-calculs.

## Étape 1 · M73 · Saisie non validée

Le formulaire commun mémorise les valeurs après préremplissage. Échap, la croix et Annuler demandent confirmation si les valeurs diffèrent. Refuser laisse la saisie intacte. Rétablir les valeurs initiales ou appliquer évite la question. Les fenêtres de consultation sont exclues. Les actions internes qui remplacent directement le contenu ne passent pas par cette confirmation.

Le scénario test/browser/page_recovery.py exerce les deux réponses, la restauration manuelle et la validation sur la marge de page. Contrôle local sur l’autonome et les tests U01 à U04. Les parcours réels sont exécutés par GitHub Actions.

## Étape 2 · M73 · Calculs de laboratoire

Après [la protection des saisies](https://github.com/ForEntasia/mimosa/commit/8fd20eed4ce7352af9e76e361da98251b1d9fa1c), les outils de Calculs de laboratoire partagent un panneau indépendant. Dès 1 200 px une colonne leur est réservée. En dessous, le panneau occupe au plus 52 % de la hauteur et peut recouvrir une partie de la feuille. Fermer ou Échap dans le panneau conserve les saisies de chaque outil en mémoire jusqu’au rechargement. Une modification masque le résultat périmé. Les autres calculatrices spécialisées gardent leurs fenêtres.

Le scénario test/browser/workspaces.py calcule une dilution, zoome sur la feuille, change de calcul, vérifie les valeurs retrouvées et traite une concentration impossible.

## Étape 3 · M73 · Abandon d’une réinitialisation

Le [premier passage](https://github.com/ForEntasia/mimosa/actions/runs/51172135873) valide le nouveau scénario des marges. Dans le parcours Préférences, Playwright refusait automatiquement la demande d’abandon après réinitialisation, bloquant le passage à Dessin. Le test exige maintenant une seule confirmation, l’accepte et contrôle la fermeture ainsi que le maintien des grands caractères. Aucun changement de comportement dans l’application à cette étape.

[Panneau de laboratoire de l’étape 2](https://github.com/ForEntasia/mimosa/commit/6e734f00d41c6e86703bf4fdecc3c23ba8633e47).

## Étape 4 · M23 · Icônes des commandes

Après [le scénario des préférences](https://github.com/ForEntasia/mimosa/commit/c43d0af999db55edb0151e1d0a48deed20bd549c), la barre HTML reprend dès le départ les icônes déjà appliquées au lancement pour Préférences, Transformer et Rechercher. Huit nouveaux dessins distinguent Physique, Symboles, Tableau périodique, Ajouter une page, Pages, Insérer un modèle, Relier et TikZ. Les actions équivalentes entre ateliers, comme le zoom, gardent la même image.

Le test de non-régression M23 trouvait sept images sur seize commandes dans le HTML initial avant correction. Il en vérifie maintenant seize, avant et après initialisation. Les 22 tests locaux du lot passent sur cette révision. Ce contrôle porte sur les commandes énumérées dans test/navigation.test.js.
