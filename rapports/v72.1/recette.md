# Chimie · v72.1

Point de départ · v72 intégrée sur GitHub, 16c7137. La v73 reste réservée au dessin électrique.

## Affichage

En mode Structure, faire un clic droit sur le sommet ou l’extrémité correspondant à un carbone lié. Utiliser **Afficher ce carbone**, **Masquer ce carbone** ou **Affichage automatique du carbone**. Dans une sélection multiple, le choix vise seulement l’atome pointé. Le mode automatique reprend les règles de la représentation courante. Sur un sommet ordinaire en vue topologique, afficher le C ne développe pas ses hydrogènes.

Le champ optionnel `showCarbon` vaut vrai ou faux. Son absence conserve le comportement antérieur. Les atomes isolés restent repérables, les isotopes, alias et groupes repliés restent lisibles. Un changement d’élément efface le réglage. Le projet natif conserve ce choix et le rendu graphique le reflète. Les formats d’échange chimiques peuvent perdre ce choix visuel.

## Groupements

Choisir **MgBr** ou **MgBr⁻** dans la barre des groupements, le menu ou les abréviations. La recherche accepte MgBr-. La greffe utilise Mg. **Placer replié** montre l’abréviation et un double-clic déploie les atomes. En pose libre, aucun H n’est ajouté. La charge −1 est une convention de représentation formelle sur Mg. Elle n’implique aucune prédiction de stabilité ni de répartition de la densité électronique.

## Contrôles

- Suite complète avec Node 24, `node --test --test-isolation=none test/*.test.js` · 331 tests réussis. Les deux générations de l’autonome sont identiques.
- Test du menu sur DOM simulé, sélection multiple, annulation, rétablissement et réouverture. Tests du graphe, du repliage et des échanges MOL et SMILES. Vérification des exposants dans les bilans et les sorties LaTeX et Math.
- Rendu visuel sur navigateur et usage tactile à vérifier. Les diagnostics de [l’audit](audit-chimie.md) sont indépendants des tests de non-régression.
