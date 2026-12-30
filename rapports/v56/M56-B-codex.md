# M56-B · Vue développée

Suite de #77 (f228ba7), tâche #78. Menu Affichage, préférences et recherche de commandes. La vue développée ouvre les groupes temporairement et montre les H calculés en dehors des cibles de sélection. Les H explicites restent des atomes dans toutes les vues. Les alias restent visuels. L’export avertit des pertes de présentation et élargit le cadre SVG.

Le test de rendu de test/representation56.test.js échouait avec zéro H dessiné au lieu de six. Les quatre tests du fichier passent après modification. Le contrôle complet en M56-C doit inclure les anciens autonomes v45 à v47 requis par les tests historiques. Dans les dessins encombrés, vérifier les chevauchements et les doublets à l’œil.
