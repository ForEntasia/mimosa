# M57-B · Placement et édition

Suite de ba6b374, PR #83. Le test de l’eau développée échouait car les H dessinés en v56 ne participaient pas au calcul des angles. Le rendu réserve leurs directions, les positions manuelles, la charge et la position des H condensés. Il conserve les positions manuelles explicites, même en cas de conflit. Les positions automatiques maximisent l’écart angulaire sur douze directions. Cette heuristique ne garantit pas la séparation de toutes les annotations dans un dessin dense.

L’inspecteur explique l’absence de prédiction et indique les désaccords manuels. La remise à zéro efface les angles figés. Le cycle retrouve le réglage initial même lorsque le calcul est masqué. Les quatre tests de test/lewis57.test.js passent, dont 24 rotations de la liaison et le contrôle de positions imposées. Voir le rapport M57-C pour la révision commune.
