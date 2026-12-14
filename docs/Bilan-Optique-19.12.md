# Orbital Studio 19.12 · Physique — Optique

## Démarrage

1. Ouvrir le fichier HTML dans un navigateur. Importer un ancien projet `.orbproj` ou une page `.orbital` pour retrouver ses dessins.
2. Choisir **Physique → Optique**. Les symboles sont à gauche et les modèles et études à droite. Un clic droit sur une miniature permet de la mettre en favori.
3. Pour ajouter un calcul, choisir une étude dans **Études et calculs → Paramétrer**. Le calcul devient un objet déplaçable du montage. Le double-clic permet sa réédition. **Résultats** affiche les formules, valeurs et hypothèses. **CSV** exporte les courbes ou résultats numériques.
4. Pour une construction d’image liée, placer une lentille et un objet fléché AB sur le même axe. Entrer la focale de la lentille en mm, puis utiliser **Construire l’image** et sélectionner les deux pièces. Un déplacement suivant l’axe recalcule les rayons et la carte.
5. Pour une capture, activer **Vue propre** en haut de la fenêtre. La grille, les bornes, les cadres de sélection et les poignées disparaissent. Les points qui figurent dans le schéma, dont les jonctions électriques et les électrons de Lewis, restent visibles.

## Couverture du cahier

| Sections | Disponible en 19.12 | À compléter |
|---|---|---|
| 01–03 · Interface et grilles | Bibliothèque d’optique catégorisée, recherche, favoris, projets multipages, vues cartésienne, optique, polaire, isométrique, temporelle, spatiale et scientifique. Pas réglable et Alt pour le placement libre. | Axes logarithmiques et spectraux dédiés, alignement isométrique complet, réglages de la grille stockés dans le fichier de projet, accrochage aux intersections et tangentes. |
| 04–05 · Objets et connexions | Déplacement, cadre de sélection à quatre poignées de taille, rotation libre ou chiffrée, duplication, bornes internes stables, centres et foyers, style, paramètres et formes vectorielles éditables pour les symboles importés. Tracés droits, virtuels, fléchés, courbes et cotés. Détachement à chaque extrémité. | Édition universelle des chemins, création d’ancres arbitraires, calques de l’atelier, verrouillage et groupement internes, degrés de connexion supplémentaires. |
| 06–08 · Composants et repères | Lentilles, miroirs, dioptres, prisme, lame, séparatrice, sources, ouvertures, éléments polarisants et détecteurs. Focale numérique ou symbolique, vergence et repères de foyer. Import SVG local ou collé avec attribution. | Variantes industrielles et formes de tous les instruments, plans principaux, gestion de collections SVG par dossier, ZIP ou URL, mise à jour et dédoublonnage des ressources. 51 entrées réutilisent 44 SVG de la Photonics Component Library avec leur provenance. Les figurations théoriques, comme un objet AB, et quelques composants sans correspondance exacte restent schématiques. |
| 09–12 · Optique géométrique | Rayons accrochés, constructions par lentille mince, doublet, système afocal, Snell–Descartes, réflexion totale, lame et prisme. Tracé optique facultatif en 2D pour lentilles minces, miroirs et dioptres plans ou sphériques, et écrans. Faisceaux parallèles éditables avec détail de la propagation. | Traçage général pour les autres surfaces et milieux, prismes et séparatrices. Faisceaux non parallèles et ouverture numérique des instruments. |
| 13–17 · Ondes et cohérence | Trains retardés de plusieurs profils, enveloppes, recouvrement, somme, cohérence temporelle gaussienne, lorentzienne, rectangulaire et de doublet, cohérence spatiale d’une source linéique uniforme, fronts plans ou circulaires. | Animation temporelle intégrée, trains successifs arbitraires et cohérence spatiale personnalisée. |
| 18–27 · Chemins et interférences | Deux trajets segmentés avec indices, simplification de termes communs, phase et retard, Young exact et développement paraxial, source décentrée et fentes de largeur finie, lame, Lloyd, Fresnel à N ondes, loi de Fresnel à deux ondes, Michelson, modèle Mach–Zehnder et Fabry–Pérot. | Algèbre générale reliée automatiquement aux objets, association visuelle libre terme–segment, spectrométrie de Fourier du Michelson. Le Fizeau à coin d’air a un modèle éditable et une courbe d’éclairement. |
| 28–35 · Diffraction, polarisation et ondes | Fraunhofer par fente, rectangle et ouverture circulaire, Fresnel numérique par fente, réseau avec maxima exacts, figure sur écran et profils de diffraction liés aux paramètres, Malus, lame retardatrice et ellipse de Jones, onde stationnaire, battements, spectre de raies, Fermat sur un dioptre plan. | Diffraction 2D générale au-delà des ouvertures rectangulaires et circulaires, représentation vectorielle 3D de E et B, système Jones à nombre arbitraire d’éléments et dispersion d’une impulsion par calcul spectral complet. |
| 36–38 · Modèles | 61 modèles optiques éditables, dont constructions liées, conditions d’interférence, trains d’ondes, lumière polarisée et diffraction. Les modèles antérieurs sont disponibles. | Couverture de tous les modèles nommés du cahier. Certains exemples sont des études graphiques ou des modèles topologiques, et leurs paramètres se règlent sur la carte de calcul. |
| 39–44 · Graphisme, notation et données | Tracés optiques stylés, cotations à l’échelle de l’atelier, annotations avec `^{…}` et `_{…}`, graphiques modifiables, points expérimentaux saisis et régression linéaire non pondérée, CSV de résultats. | Mesures géométriques générales, calques, moteur symbolique général, import CSV par fichier, axes log et barres d’incertitude. |
| 45–49 · Modes et hypothèses | Dessin libre avec accrochage désactivable, dessin assisté par ancres et calcul physique à la demande. Les études indiquent les conventions, hypothèses et ordres de grandeur utilisés. | Vérification globale continue de la cohérence physique d’un montage complet. |
| 50–54 · Sauvegarde, exports et validation | HTML autonome, projet natif multipage, SVG vectoriel, PNG, impression PDF, ODG et ODT avec données natives embarquées, CSV, formules texte et une sélection de formules LaTeX et LibreOffice Math. Style d’impression monochrome et Vue propre. | Export à l’échelle d’un calque. Les cartes tournées sont incorporées sous forme de SVG dans ODG et ODT et restent éditables dans Orbital. La vérification des paquets ODF est automatisée. L’ouverture visuelle dans LibreOffice et le contrôle de l’interface dans Chrome restent à vérifier sur un poste graphique. |

## Valeurs de vérification

| Cas | Résultat |
|---|---|
| Convergente, f′ = 100 mm, OA = −200 mm | OA′ = +200 mm et γ = −1 |
| Divergente avec objet réel | Image virtuelle et prolongements pointillés |
| Angle incident 30°, n₁ = 1 et n₂ = 1,5 | Angle transmis ≈ 19,47° |
| Angle incident 50°, n₁ = 1,5 et n₂ = 1 | Réflexion totale |
| Deux trains de 40 fs décalés de 16 fs | Recouvrement à mi-hauteur de 24 fs |
| Young, λ = 600 nm, a = 0,5 mm et D = 1 m | Interfrange de 1,2 mm |
| Young, convention δ = S₂M − S₁M | δ ≃ −ax/D pour S₁ à −a/2 |
| Lame de 1 mm, n = 1,5, une traversée en air | ΔL = 0,5 mm |
| Michelson, déplacement normal de 1 mm | ΔL = 2 mm |
| Fente de 100 µm, λ = 500 nm, D = 1 m | Largeur centrale de 10 mm |
| Loi de Malus à 60° | I/I₀ = 0,25 |
| Deux phaseurs en opposition de phase | Amplitude résultante nulle |

Les tests d’interface reconstruisent le HTML autonome, éditent les objets et vérifient la réouverture d’une page mêlant circuit et optique. Les tests d’export ouvrent la structure XML des paquets ODG et ODT, vérifient les tracés, les indices et exposants, les attributions et l’absence de grille, puis réimportent les paramètres. Le déclencheur **Vue propre** est vérifié sur un circuit complet et les flèches chimiques sont testées avec des ancres enregistrées au centre des atomes.
