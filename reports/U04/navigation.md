# Navigation et panneaux · U04 à U06

Base U03 f0a6186. Ce lot avance sur les commandes et les panneaux liés à la navigation. Les autres étapes de style et de mise en page restent ouvertes.

- M10 — Fichier, Édition, Affichage, Insérer, Modifier, Calculer, Pages et Aide occupent le même rang dans les douze ateliers. Les commandes de calcul électrique sont dans Calculer. Les liens de partage de Schémas de cours sont dans Fichier → Schémas de cours. Les modèles et Mes schémas sont dans Insérer.
- M24 — Affichage → Mode simple réduit les menus et conserve la recherche complète. Voir tous les outils rétablit le mode complet, actif par défaut. Ce choix est local.
- M17 — entre 700 et 1 199 pixels, quatre onglets de physique restent visibles. Autres donne accès aux neuf disciplines. Une étoile garde jusqu’à trois favoris pour laisser une place à la discipline active.
- M20 — Modèles et Propriétés partagent le panneau de droite. Un double clic sur un composant électrique cible sa valeur. Les commandes spécifiques du pendule et de l’optique gardent leur priorité. La mécanique conserve aussi Calques.
- M21 — la formule et la masse précèdent les quatre tiroirs de Structure. Les dix actions gardent leurs identifiants.
- M73 — le pied des fenêtres de consultation indique Fermer. La confirmation des changements non enregistrés et les calculs à côté de la feuille restent à traiter.

Le contrôle scripts/inventaire.mjs vérifie les huit titres et suit chaque entrée historique par identité de fonction et de ligne. Il reconnaît uniquement le changement de nom Sélection → Propriétés pour mountInspectTab. Les 2 085 accès historiques et nouveaux restent recensés. Les tests de parcours utilisent les nouveaux chemins. Les essais sur téléphone physique restent à effectuer.

## Interface commune

Les règles des boutons principaux, des alertes, du bandeau et du panneau numérique utilisent des couleurs nommées pour les deux thèmes. Les tailles en rem sont regroupées sur six niveaux et les arrondis simples sur 4, 8 et 12 px. Les dessins, les couleurs des éléments chimiques et les graphiques gardent leurs propres conventions. Les espacements ne sont pas encore tous harmonisés.

Les scénarios de l’autonome courant suivent les nouveaux chemins de menu. Les anciens autonomes et leurs scénarios historiques restent intacts. Le contrôle de réduction des onglets repose sur une règle CSS afin de répondre au redimensionnement même quand le cadre de schémas de cours est actif.
