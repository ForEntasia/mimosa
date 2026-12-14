# Orbital Studio 19.13 — Bilan du cahier des charges Mécanique

Les 66 sections ont été examinées. La 19.13 livre une première version du dessin mécanique assisté dans **Physique → Mécanique**, avec quatre montages qui mettent en œuvre les nouvelles liaisons. Une ligne marquée « partiel » couvre les possibilités indiquées dans la colonne centrale. Les critères restant à satisfaire figurent dans la dernière colonne.

## Prise en main

1. Choisir **Physique → Mécanique**. Sélectionner un modèle dans la bibliothèque ou placer des objets séparément.
2. Choisir **Relier**, puis cliquer sur deux ancres. Un clic sur la feuille place une extrémité libre. Les connexions mécaniques partagent le document et son historique.
3. Choisir un type de tracé. Pour un ressort, régler les spires et l’amplitude. Pour un fil, choisir une poulie intermédiaire et le sens d’enroulement. En cas d’intersection impossible avec la poulie, un fil rectiligne est dessiné jusqu’au rétablissement d’une géométrie valide.
4. Pour une force qui suit un solide, placer le départ sur le solide et l’arrivée dans le vide. L’option **Fixe dans la page** conserve la direction pendant une rotation du solide. **Suit l’orientation du solide** tourne avec lui. La direction de départ est celle dessinée par l’utilisateur.
5. Double-cliquer sur la liaison pour modifier ses propriétés. Choisir **Libérer une extrémité** pour convertir une attache en point indépendant. Sélectionner une flèche courbe et déplacer sa poignée centrale pour modifier sa courbure.
6. Sélectionner un pendule puis **Angle du pendule…** pour déplacer sa masse autour du pivot. Utiliser **Grille mécanique…** pour choisir le repère et ses pas. **Alt** suspend l’accrochage pendant le geste.
7. Utiliser le format Orbital pour conserver les liaisons. Les formats ODG et ODT gardent les primitives graphiques et permettent à Orbital de rouvrir les données de son document. Enregistrer en SVG pour réutiliser le tracé vectoriel.

## Couverture des 66 sections

| § | Couverture en 19.13 | Reste à traiter ou à vérifier |
|---|---|---|
| 01 Objectif | Dessin mécanique qualitatif dans l’application. Les automatismes livrés relèvent de la géométrie. | Étendre les familles de schémas et les constructions. |
| 02 Intégration | Moteur SVG, sélection, poignées, historique, pages et formats de l’application. | Valider un scénario multidisciplinaire complet avec connexions transversales. |
| 03 Bibliothèques tierces | Recherche des références prioritaires et import des pièces de la poulie Atwood. | Vérifier les sources et droits de chaque famille additionnelle. |
| 04 Logiciels de référence | Les huit pistes nommées sont recensées ci-dessous. | Auditer individuellement les bibliothèques et fichiers retenus pour une intégration élargie. |
| 05 Ressources | Poulie normalisée en primitives locales. Les sources et transformations sont documentées. | Import SVG mécanique, gestionnaire d’ancres, décomposition utilisateur et recoloration par pièce. |
| 06 Interface | Palette catégorisée avec recherche et miniatures, sélection, barres de montage et réglages par dialogue. | Inspecteur spécialisé complet, glisser-déposer depuis la palette, favoris, récents et catégories privées. |
| 07 Grilles | Pointillée, cartésienne, polaire, isométrique et libre, avec pas et pas angulaire. | Inclinaison, rotation spécialisée, trajectoire, origine, orientation, couleur et graduations personnalisées. |
| 08 Accrochage | Grille configurable, désactivation avec Alt, rotation par pas avec Maj et fixation sur ancres nommées. | Accrochages sélectifs à tangentes, intersections, projections et points de contact calculés. |
| 09 Objets | Identifiants, position, orientation, échelle, étiquettes, connexions persistantes et valeurs libres. | Propriétés propres à chaque type, groupes éditables, visibilité, verrouillage et styles par objet. |
| 10 Points matériels | Un point matériel, son étiquette et son ancre. Les traits et forces peuvent partir du point. | Variantes graphiques, coordonnées affichées et placement contraint sur une trajectoire ou un support. |
| 11 Solides | Bloc existant avec centre G, milieux et sommets. | Centre de masse personnalisé et collection de solides 2D et 3D. |
| 12 Supports | Appui, banc, rail et rampe du catalogue de départ. Le plan possède des ancres sur sa pente. | Catalogue complet et générateurs de contact, normale, tangente et repère local. |
| 13 Plan incliné | Fixation orientée en des points de pente. Le bloc suit une rotation du support. | Édition indépendante de l’angle interne, des dimensions et des styles de la rampe, et glissement sur la pente. |
| 14 Ressorts | Liaison extensible en zigzag, spires et amplitude réglables. | Ressorts hélicoïdal, torsion, spirale, représentation à vide et paramètres symboliques structurés. |
| 15 Amortisseurs | Amortisseur linéaire extensible, largeur graphique ajustable via l’amplitude. | Course réglable, variantes rotative et hydraulique et modèles série/suspension. |
| 16 Cordes | Segment libre ou fil tangent autour d’une seule poulie; deux sens disponibles. | Plusieurs poulies, détours éditables, câble détendu, chaîne et courroie. |
| 17 Poulies | Poulie vectorielle dérivée d’Atwood.svg quand un fil passe dessus. Le rayon graphique suit l’échelle de l’objet. | Poulies mobiles, palans, gorges multiples, champs et ancres de tangence. |
| 18 Tiges et leviers | Tige extensible entre deux ancres, leviers et pièces simples hérités. | Bibliothèque complète, points intermédiaires éditables, réactions annotées, longueur imposée. |
| 19 Pendules | Pendule simple à pivot et masse attachables. L’angle change la position à longueur constante. | Longueur indépendante, positions superposées, pendules multiples, conique, élastique, pesant et torsion. |
| 20 Roues et roulement | Disque, roue dentée et poulie disponibles dans le catalogue partagé selon la catégorie. | Roulement, contact, rayons, versions roue/rail et modèles dédiés. |
| 21 Chariots | Banc et pièces existantes peuvent être assemblés. | Chariots à roues éditables, glissières contraintes et maintien du contact avec un rail. |
| 22 Liaisons | Quelques symboles de pivot et glissière hérités; fixation orientée disponible. | Catalogue de liaisons vérifiées d’après les conventions normalisées, en plan et en espace. |
| 23 Engrenages | Engrenage schématique hérité. | Géométrie paramétrée, contacts, chaînes, courroies, train et crémaillère. |
| 24 Relier | Neuf types de tracés éditables, plusieurs connexions par objet, et extrémités libres. | Ancres nommées ajoutées à la souris, plusieurs liens entre les mêmes ancres et repositionnement de l’ancre sans recréer la liaison. |
| 25 Forces | Flèche à point d’application choisi, direction, longueur et étiquette modifiables. | Catalogue des forces usuelles, pointe et trait éditables, norme physique séparée et saisie par composantes. |
| 26 Orientations | Libre, fixe dans la page ou relative au solide avec une extrémité libre. | Choix direct d’une normale, tangente, direction radiale ou direction opposée. |
| 27 Vecteurs | Tracé vectoriel distinct des forces, extrémités éditables, inversion et texte. | Échelles de norme par grandeur, paires de composantes, projections et opérations vectorielles. |
| 28 Projections | Les vecteurs et segments permettent la construction manuelle. | Outil de projection sur des axes choisis et constructions qui suivent le repère. |
| 29 Addition | Construction manuelle par vecteurs et segments. | Somme graphique, différence, résultante, polygone et parallélogramme assistés. |
| 30 Moments | Flèches courbes orientables, réglables par poignée ou champ. | Objets moment et couple, axe, sens et symboles axial, point et croix, bras de levier. |
| 31 Corps isolés | Le modèle de bloc sur pente montre deux forces indépendantes. | Duplication d’un système et de ses forces, contour, présentation côte à côte et réduction à un point. |
| 32 Action-réaction | Deux forces peuvent être dessinées et annotées manuellement. | Association persistante de deux forces, égalisation des longueurs et présentation sur les corps concernés. |
| 33 Contact et frottement | Points, segments et forces permettent un dessin manuel. | Styles de contact, normale/tangente au point choisi et cône de frottement. |
| 34 Repère cartésien | Objet axes partagé et grille cartésienne. | Repères 1D/2D/3D réglables, graduations et verrouillage par rapport au solide. |
| 35 Coordonnées curvilignes | Grille polaire de placement. | Repères polaire lié à M, cylindrique et sphérique avec bases mobiles et vues. |
| 36 Frenet | Outil spécialisé à réaliser. | Accroche à la trajectoire, tangente, normale, centre et cercle osculateur. |
| 37 Trajectoires | Outils de dessin partagé et courbes paramétrées entre deux ancres. | Catalogue de trajectoires, courbes par fonction, points attachés et sens du parcours. |
| 38 Positions successives | Duplication d’objets et dessin manuel disponibles. | Série de positions, transparence, instants et modèles de mouvement. |
| 39 Référentiels mobiles | Assemblage manuel possible dans le moteur partagé. | Objets référentiels, vecteurs associés et scénarios en translation ou rotation. |
| 40 Mécanique céleste | Grille polaire et dessins manuels possibles. | Corps célestes, paramètres géométriques d’orbite, foyers, secteurs balayés et modèles. |
| 41 Collisions | Objets et flèches permettent un dessin manuel. | Gabarits avant, pendant et après, choc oblique et rebond. |
| 42 Oscillations | Modèles masse–ressort–amortisseur et pendule avec positions modifiables à la main. | Positions de référence, oscillateurs couplés et courbes qualitatives. |
| 43 Rotation de solides | Rotation libre et numérique dans l’éditeur partagé. | Axes et coupes dédiés, positions multiples et modèles de solide tournant. |
| 44 Éléments infinitésimaux | TikZPhysics identifié comme source pour ce lot. | Bibliothèque d’éléments dl, dS, dV et dm, hachures et domaines intégrables au dessin. |
| 45 Charges réparties | Des forces indépendantes peuvent être ajoutées une par une. | Distribution par nombre de flèches, enveloppe et loi géométrique. |
| 46 Énergie | Des figures qualitatives peuvent être assemblées manuellement. | Gabarits de puits et barrières, courbes, niveaux et positions d’équilibre. |
| 47 Matériel de TP | Banc, rail et instruments de l’application accessibles. | Catalogue mécanique de TP sourcé, variantes complètes, points de fixation et montages associés. |
| 48 Mesures | Distance directe de cotation exprimée en unités du dessin. | Mesures horizontale/verticale, angles, longueur de câble, bras de levier et étalonnage. |
| 49 Cotations | Double flèche, traits terminaux et légende automatique ou littérale. | Cotations déportées, rayons, diamètres, angles et styles d’arc. |
| 50 Dessin général | Outils communs conservés. Une liaison droite peut devenir une flèche courbe avec poignée médiane. | Pointes indépendantes pour tous les tracés, pointe intermédiaire, nœuds et tangentes éditables. |
| 51 Texte | Indices et exposants, avec ou sans accolades, sur les liaisons et étiquettes mécaniques. Les légendes suivent les objets. | Édition mathématique avancée et déplacement indépendant des annotations de liaison. |
| 52 Torseurs et cinématique | La construction manuelle reste disponible. | Bloc éditable à six composantes, graphe des liaisons et schémas cinématiques dédiés. |
| 53 Modèles du point | Pendule simple réglable et quelques exemples hérités. | Les repères spécialisés, trajectoires, projectiles et référentiels du catalogue minimal. |
| 54 Forces et statique | Modèle bloc sur pente, poids et normale. Le levier hérité reste disponible. | Les bilans, poutres, contacts, charges et compositions requis. |
| 55 Ressorts et poulies | Atwood tangent, parallèle ressort–amortisseur et montages hérités. | Série, ressorts couplés, masse suspendue sur pente, palans et montages à plusieurs poulies. |
| 56 Mécanique du solide | Quelques pièces et exemples hérités. | Catalogue explicitement demandé, des mécanismes articulés aux transmissions et éléments infinitésimaux. |
| 57 Modèles célestes | Dessin de base permis par les primitives. | Les seize modèles orbitaux légendés. |
| 58 Modes | Accrochage activable par grille et placement libre. Fixations et connexions sont explicites. | Regrouper les autres aides géométriques en mode assisté et offrir leur réglage individuel. |
| 59 Manipulation | Sélection simple, déplacement, rotation, redimensionnement, duplication et suppression dans le montage. | Sélection multiple, lasso, presse-papiers de sous-montage, groupement, symétrie, verrouillage, alignement et ordre. |
| 60 Calques | Organisation en documents et pages partagés. | Calques mécaniques et toutes leurs opérations. |
| 61 Styles | Rendu habituel et préréglage d’impression de l’atelier. | Préréglages concours, pédagogique, expérimental, publication et styles par objet. |
| 62 Export | SVG, PNG, impression PDF, ODG et ODT au niveau du document. Le format Orbital conserve les connexions. | TikZ mécanique structuré, export par région/calque/groupe, et vérification de l’impression dans un navigateur. |
| 63 Bibliothèque personnelle | Des montages peuvent être sauvegardés dans un projet Orbital. | Création de bibliothèques, catégories et réinsertion de montages avec remappage des ancres. |
| 64 Validation | Campagne détaillée ci-dessous. | Matrice complète des gestes utilisateur et validation visuelle dans le navigateur. |
| 65 Exclusions | Le module mécanique ajouté se limite au dessin et aux constructions géométriques. | Maintenir ce périmètre sur les prochains lots. |
| 66 Principes | Intégration, dessin éditable, connexions, géométrie et données locales. | Atteindre la couverture des objets, des montages, des repères et des exports indiquée section par section. |

## Vérifications du §64

| Test | Résultat et portée |
|---|---|
| 1. Plan incliné | Vérifié dans le moteur. Le bloc et le plan conservent leur point de contact et leur orientation relative, le poids reste vertical et la normale suit la pente. |
| 2. Ressort | Vérifié dans le moteur et lors de la création via l’interface de test. L’ancre suit le bloc après déplacement, rotation et changement d’échelle. |
| 3. Poulie | Vérifié dans le moteur avant et après déplacement et agrandissement. Le produit scalaire entre le rayon et chaque portion droite est nul à la précision du test. |
| 4. Pendule | Vérifié dans le moteur. L’angle déplace la masse à distance constante du pivot et le poids reste attaché à la masse. Le montage de test n’inclut pas la tension. |
| 5. Vecteurs | Vérification partielle grâce aux forces à orientations fixe et locale. Les autres modes restent à couvrir. |
| 6. Repère polaire | Grille disponible. Le repère mobile à deux vecteurs unitaires reste à réaliser. |
| 7. Repère de Frenet | Repère et test à réaliser. |
| 8. Connexions multiples | Déplacement, rotation et changement d’échelle vérifiés avec un ressort et un amortisseur sur un bloc. Le scénario combiné ressort, fil, force et cotation reste à rejouer. |
| 9. Flèches courbes | L’interface de test convertit un ressort en flèche courbe, inverse les extrémités et modifie la courbure via la poignée. Les variantes de pointe restent à développer. |
| 10. Export | SVG, ODG et ODT vérifiés sur un montage avec une poulie, un ressort et des indices/exposants. Les archives contiennent des primitives vectorielles et le modèle Orbital. Conversion du SVG en PDF vectoriel vérifiée séparément. L’impression depuis le navigateur et la modification en session LibreOffice restent à vérifier. |

## Ressources et réutilisation

| Ressource | Vérification et usage |
|---|---|
| [TikZPhysics](https://ctan.org/pkg/tikzphysics) | Manuel de Vaibhav Blayer, LPPL 1.3c. Référence principale pour la forme du ressort et de l’amortisseur, les ancres de pente, le pendule et le passage tangent des fils. Le code livré calcule les tracés dans le moteur existant. |
| [Physketch](https://ctan.org/pkg/physketch) | Catalogue d’Azamat Gimaev, LPPL 1.3c, consulté pour les symboles graphiques et la cotation. |
| [Freebody Diagram Studio](https://github.com/Mindersteve/freebody-diagram-studio) | Licence MIT annoncée au dépôt. Référence pour les corps isolés et les outils d’annotation. |
| [PhysicsDraw](https://github.com/trevorregister/physics-draw) | Le dépôt annonce GPL-3.0 et son README ajoute une mention distincte sur l’usage commercial. La portée de cette mention et la licence des ressources individuelles restent à clarifier avant réutilisation. |
| [Ordinate 2D](https://ordinate2d.com/docs/) | Documentation des corps, liaisons, annotations et modèles consultée. Licence de redistribution des ressources à établir séparément. |
| [KDE Step](https://apps.kde.org/fr/step/) | Licence du logiciel GPL-2.0+ affichée par KDE. Un examen individuel des ressources graphiques reste nécessaire avant réutilisation. |
| [Schéma cinématique](https://schema-cinematique.com/) | Vues et liaisons selon NF EN ISO 3952 indiquées par le site. Les droits de réutilisation des tracés restent à établir. |
| [Wikimedia Commons — Atwood.svg](https://commons.wikimedia.org/wiki/File:Atwood.svg) | Carultch, domaine public. Roue, étrier et axe extraits et recentrés; couleurs normalisées. Les objets éditables d’Orbital portent les crédits dans le SVG. Source conservée dans `data/mechanics/`. |

L’achèvement du cahier des charges se vérifie après la fermeture des écarts de la matrice et la réussite des dix scénarios du §64. La 19.13 permet déjà de vérifier les gestes fondamentaux sur des exemples intégrés.
