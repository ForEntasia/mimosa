# M59-A · Axe orienté et correspondance

Base f2fc79c, issue #86. La v58 imposait le sens de la liaison et mesurait un décalage depuis la position initiale. Un H implicite suffisait à ignorer les coordonnées 3D du squelette. Les chaises étaient recréées indépendamment.

La v59 repère le premier voisin lourd de chaque côté, à défaut un H. La différence des azimuts autour de l’axe orienté donne le dièdre signé. Inverser les quatre références conserve ce signe. Les quatre coordonnées de référence suffisent pour la mesure. La vue locale utilise des distances illustratives sans modifier le document. Les axes confondus ou rayons colinéaires sont refusés.

Le test initial échouait faute de flipChair et newmanFrame. Les tests vérifient le dièdre sur le fragment 3D, les deux sens et deux bascules avec conservation des identifiants. Suite et révision dans M59-C.
