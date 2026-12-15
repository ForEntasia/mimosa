# M56-A · Graphe et représentation

Base ddcda92, issue #76. La reconstruction v55 donne le SHA-256 du rapport M55-C. La v55 affiche déjà les étiquettes A sans changer l’élément et conserve les groupes repliés. En revanche, la commande d’ajout de H crée des atomes et des liaisons. Une vue développée doit préserver la structure.

Le test de départ échoue en l’absence du module. Après ajout, 32 tests réussissent avec `node --test test/{chemistry,analysis,stereo,representation56}.test.js`. Éthanol, [2H]OCC, ammonium, groupe Et et alias Xx vérifiés. Les H explicites restent des sommets. Les autres sont dessinés par instructions sans identifiant. Le placement dense peut encore produire des recouvrements.

Suite M56-B, relier la projection au rendu, aux menus et aux avertissements d’export.
