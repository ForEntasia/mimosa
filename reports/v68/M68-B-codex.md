# M68-B · Calculs et catalogue

15 décembre 2026 · #106 · PR #107 · révision b9fe8d1a20392ee405dfc545c0e3a2dad0cccca5.

Les tests du commit ee4377a échouaient en l’absence des nouvelles fonctions. La régression porte sur les mesures comprises entre les bornes, incluses. Les ordres 0, 1 et 2 sont ajustés respectivement sur c, ln(c) et 1/c. k et c₀ proviennent de la pente et de l’ordonnée à l’origine. En mode automatique la comparaison utilise la racine de l’erreur quadratique moyenne sur les concentrations. Aucun mécanisme ne peut être déduit du seul classement.

La loi choisie est évaluée en 201 points entre les temps retenus. Les résidus aux temps mesurés et la loi intégrée ont deux CSV distincts. Les unités décrivent les nombres fournis et ne déclenchent aucune conversion. Le diagramme d’état indépendant est limité au gaz parfait. Ses tracés reposent sur les quantités et températures saisies. Les deux fenêtres conservent 30 calculs temporaires. Les régressions thermiques ont des bornes en kelvins et un graphique des résidus logarithmiques.

## Catalogue hors ligne

Les 5 847 fiches initiales sont conservées. Les 44 153 ajouts ont chacun un CID et un SMILES canonique distincts dans la nouvelle collection. Le générateur élimine les connectivités historiques reconnues par RDKit et vérifie que Mimosa retrouve la formule source sans alerte. La limite globale est de 50 000 fiches. Les fiches historiques peuvent se recouper. Les identifiants sont fournis par ChEDL. Ils ne constituent pas une certification individuelle des noms ou de la stéréochimie.

Les scripts, empreintes et conditions de redistribution figurent dans [les sources du catalogue](../../data/SOURCES.md). Le fichier dist/pubchem.js est livré pour permettre la reconstruction de l’autonome sans installer les outils de sélection. Aucun accès réseau requis à l’utilisation.
