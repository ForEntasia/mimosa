# M54-B · Trois pointes et cotes courbes

Codex · 15 décembre 2026 · ia/v54/M54-B-cotations · tâche #66 · départ 81d41f1 après #65 · à relire

Avant modification, les trois cas de test/tips54.test.js échouaient. Les rappels étaient fixes, la cotation était rectiligne et les réglages indépendants ne survivaient pas à la validation.

Dans Dessin, utiliser Trois pointes… dans le menu du tracé. En mécanique, ouvrir Liaison mécanique. Les pointes de début, milieu et fin peuvent être absentes, ouvertes ou pleines. Le milieu suit la demi-longueur du tracé échantillonné. Les pointes des extrémités des arcs utilisent le contrôle quadratique. Une longueur nulle ne produit pas de pointe. Les anciens préréglages continuent de fonctionner.

Pour une cotation, le décalage se mesure selon la normale à la corde. Les rappels facultatifs rejoignent les références initiales. L’inversion change le signe de la courbure et du décalage. La légende suit le milieu de la cote. Les options sont conservées dans le document natif. Les anciennes versions peuvent ignorer ces options.

236 tests Node réussis. Vérifications supplémentaires dans test/offline.test.js et test/opendocument.test.js pour les deux pointes pleines d’un arc et les fragments dans les XML ODG et ODT. L’essai préparatoire sous Chromium à deux largeurs restitue le même SVG après deux inversions. Suite en C, rejouer sur le fichier autonome final puis réimporter en page vide. LibreOffice et Firefox non vérifiés.
