# M52-B · Contrôles de placement

Codex · 15 décembre 2026 · ia/v52/M52-B-guides · tâche #53 · départ df45564, après la PR #52

L’essai « mount editing reconnects » de test/offline.test.js échouait sur l’absence de cible nommée. Il vérifie désormais le retrait du repère sous Alt, la position libre si Alt intervient au relâchement, l’absence de liaison ajoutée et l’annulation.

Dans dist/index.html et dist/mounteditor.js, Accrochage règle le rayon de 2 à 24 pixels CSS (8 initialement). La préférence est propre au navigateur. Les guides et libellés restent dans la scène de travail. Hors cible, un objet déplacé reste libre. À l’insertion la grille existante reste le repli. Les grilles polaire et isométrique conservent leurs règles. Les ateliers mécanique et optique conservent leurs raccordements manuels. Les sélections multiples restent guidées par le pas de grille.

Rejouer avec node --test --test-name-pattern='mount editing reconnects' test/offline.test.js puis python3 scripts/offline.py controle.html. Dialogue ouvert dans Chromium hors connexion. Prochaine vérification en C, comparer la dépose aux deux zooms, annuler, rétablir et rouvrir.
