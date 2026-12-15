# M55-A · Angles et encombrement

Codex · 15 décembre 2026 · ia/v55/M55-A-angles · tâche #70 · départ 38eb91c · à relire

En v54, le clic C sur C existe. Le choix de la direction privilégie la droite de la feuille, même quand la chaîne a tourné. Le calcul ignore l’ordre de la liaison à ajouter et ne regarde que la distance entre atomes à l’arrivée. Pour une fusion, seul le côté du clic décide. Les quatre premiers essais de test/geometry55.test.js échouaient avant ajout des calculs. Le cinquième a reproduit une fausse saturation à la jonction de deux cycles aromatiques.

Dans dist/geometry.js, extensionPlan privilégie les angles de 120° et l’alternance des virages. Une triple liaison voisine ou demandée et deux doubles successives imposent 180°. La longueur de référence reste de 42 unités. Les contacts trop proches sont exclus, les croisements et la proximité pénalisés. fusedRingPlan compare les deux faces en conservant la longueur commune et en utilisant le côté visé en cas d’égalité. cycleAtoms repère aussi les sommets communs aux cycles. Dans dist/model.js, un carbone partagé par trois liaisons aromatiques compte une seule contribution π.

Les cinq essais passent avec node --test test/geometry55.test.js. Ces règles concernent le dessin 2D et ne prédisent pas la conformation spatiale. En B, brancher les gestes, figer les cycles lors du nettoyage local et comparer les descripteurs stéréo.
