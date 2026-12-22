# Suite U04 · Fenêtres et calculs

Point de départ — f7c1055, branche ia/u04/navigation-panneaux. Les changements restent sur ia/u04/fenetres-calculs.

## Étape 1 · M73 · Saisie non validée

Le formulaire commun mémorise les valeurs après préremplissage. Échap, la croix et Annuler demandent confirmation si les valeurs diffèrent. Refuser laisse la saisie intacte. Rétablir les valeurs initiales ou appliquer évite la question. Les fenêtres de consultation sont exclues. Les actions internes qui remplacent directement le contenu ne passent pas par cette confirmation.

Le scénario test/pages_u02.py exerce les deux réponses, la restauration manuelle et la validation sur la marge de page. Contrôle local sur l’autonome et les tests U01 à U04. Les parcours réels sont exécutés par GitHub Actions.
