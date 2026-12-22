# Suite U04 · Fenêtres et calculs

Point de départ — f7c1055, branche ia/u04/navigation-panneaux. Les changements restent sur ia/u04/fenetres-calculs.

## Étape 1 · M73 · Saisie non validée

Le formulaire commun mémorise les valeurs après préremplissage. Échap, la croix et Annuler demandent confirmation si les valeurs diffèrent. Refuser laisse la saisie intacte. Rétablir les valeurs initiales ou appliquer évite la question. Les fenêtres de consultation sont exclues. Les actions internes qui remplacent directement le contenu ne passent pas par cette confirmation.

Le scénario test/pages_u02.py exerce les deux réponses, la restauration manuelle et la validation sur la marge de page. Contrôle local sur l’autonome et les tests U01 à U04. Les parcours réels sont exécutés par GitHub Actions.

## Étape 2 · M73 · Calculs de laboratoire

Après [la protection des saisies](https://github.com/ForEntasia/mimosa/commit/8fd20eed4ce7352af9e76e361da98251b1d9fa1c), les outils de Calculs de laboratoire partagent un panneau indépendant. Dès 1 200 px une colonne leur est réservée. En dessous, le panneau occupe au plus 52 % de la hauteur et peut recouvrir une partie de la feuille. Fermer ou Échap dans le panneau conserve les saisies de chaque outil en mémoire jusqu’au rechargement. Une modification masque le résultat périmé. Les autres calculatrices spécialisées gardent leurs fenêtres.

Le scénario test/ateliers-u01.py calcule une dilution, zoome sur la feuille, change de calcul, vérifie les valeurs retrouvées et traite une concentration impossible.
