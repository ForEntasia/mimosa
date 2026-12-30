# M22 et M50 · Utilisation sur téléphone

Base e557d04. Branche ia/u05/mobile. Les versions autonomes publiées restent inchangées.

## Étape 1 · Menus

Sous 700 px, le bouton ☰ Menu affiche les huit rubriques sous forme de liste déroulante. Les sous-menus restent dans la liste. Échap rend le focus au bouton. Un clic extérieur, une commande ou un redimensionnement referment la liste. La barre d’actions défile horizontalement.

Le scénario test/browser/workspaces.py vérifie à 390 × 800 les huit rubriques, l’ouverture du premier menu, Échap et le clic extérieur. Il utilise un navigateur redimensionné et ne remplace pas un essai sur appareil physique.

## Étape 2 · Panneaux de montage

Après [les menus](https://github.com/ForEntasia/mimosa/commit/3e0e88b1cc84b1fee72e1cf1bbafe035718fa0a2), les montages de physique et de chimie affichent Symboles, Outils, Modèles et Propriétés en bas. Les panneaux mobiles démarrent fermés et se superposent à la feuille. Une deuxième pression referme le panneau actif. Leur état temporaire laisse les préférences de bureau intactes. Schémas de cours garde sa propre interface.

À 390 × 800, le scénario vérifie une grille électrique de 380 × 480 au minimum, les quatre commandes de 44 px de haut, la fermeture et le retour au bureau. Les 22 tests locaux du lot passent. Le zoom à deux doigts reste ouvert.

Le premier passage GitHub a aussi révélé neuf échecs clavier dans le simulateur hors ligne, qui ne garde qu’un gestionnaire par événement. Le gestionnaire Échap du menu mobile est désormais installé uniquement lorsque les requêtes de média du navigateur sont disponibles.

## Étape 3 · Accès aux quatre boutons

[Le premier essai des panneaux](https://github.com/ForEntasia/mimosa/actions/runs/51175417170) a mesuré environ 390 × 561 px de feuille dans Chromium. La liste des symboles recouvrait Outils. La limite inférieure des panneaux est maintenant la fin de la première ligne de la grille, et la barre reste au premier plan. Le scénario conserve les clics successifs sans fermeture intermédiaire.

## Étape 4 · Pinçage et appuis tactiles

Après [la correction de superposition](https://github.com/ForEntasia/mimosa/commit/0d903d9881834210fb5c285900f8da5499be9b4e), les deux canevas de dessin et de montage utilisent le même suivi de deux contacts. Le premier appui attend un mouvement ou un relâchement avant d’engager l’édition. Le deuxième annule le déplacement et active le zoom autour du milieu des doigts. Les événements restants sont ignorés jusqu’au dernier relâchement.

Deux tests Node simulent le pincement, le rapprochement, les contacts confondus, l’annulation et la reprise. Un contexte Playwright tactile à 390 × 800 vérifie la séparation de l’étoile de 44 px et la pose d’une seule résistance. Le geste à deux doigts n’est pas encore vérifié sur matériel physique. Le canevas intégré de Schémas de cours n’est pas modifié.
