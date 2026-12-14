# Orbital Studio 17 — Bilan de vérification

## Périmètre

Le cahier des charges transmis contient 1 771 cases réparties en 50 chapitres. La V17 couvre une partie de 11 chapitres, dont les tests, les menus et l’aller-retour avec les exports LibreOffice. Les 39 autres chapitres n’ont pas reçu d’implémentation dans cette version. Ils peuvent déjà comporter des outils hérités de la V16. Le tableau indique le delta de cette livraison.

Le fichier HTML fonctionne en ouvrant directement le fichier dans un navigateur. Les calculs V17 et les données embarquées s’exécutent localement. Les documents natifs de la V16 restent importables dans la V17. Pour récupérer un ancien travail enregistré dans le navigateur, ouvre la V16 et télécharge le document au format natif, puis importe-le dans la V17.

## Retrouver les ajouts

| Action | Emplacement et fonctionnement |
| --- | --- |
| Lasso et filtres | **Édition → Sélection au lasso**. Entoure les atomes ou le centre des annotations. Une liaison est sélectionnée si ses deux extrémités sont entourées. Maintiens Maj pour ajouter à la sélection. **Sélection chimique** propose des filtres par élément, type de liaison, charge, aromaticité représentée, fonction reconnue ou site stéréogène détecté. |
| Déplacer, pivoter et dupliquer | Avec la zone de dessin active, les flèches déplacent la sélection d’une unité du dessin et Maj + flèche de dix. **Outils → Structures → Transformation numérique** règle le déplacement, la rotation dans le sens horaire et l’échelle uniforme. La sélection seule est transformée, avec un pivot au centre moyen ou au premier atome sélectionné. Les commandes d’orientation tournent toute la molécule de la liaison de référence. **Édition → Dupliquer avec décalage** crée une copie sélectionnée et répétable. |
| Tracé et interactions | Sélectionne une liaison pour afficher sa longueur, son angle et le bouton **Apparence de liaison**. Sélectionne exactement deux atomes pour **Outils → Structures → Interaction entre deux atomes**. Pour une coordination représentée, sélectionne le donneur en premier. Ces interactions sont des annotations. |
| Hückel | **Outils → Conformations → Orbitales π · Hückel**. Sélectionne la molécule. Fournis α et β, avec β < 0, dans la même unité d’énergie. Le module numérote les sites du dessin et indique l’ordre des coefficients. |
| Descripteurs | **Outils → Calculer → Descripteurs topologiques**. Le calcul part du graphe sélectionné. Le degré utilisé pour Zagreb exclut les hydrogènes. La fraction sp³ repose sur le dessin et les charges et radicaux déclarés. |
| Laboratoire | **Outils → Calculer → Calculs de laboratoire**. Les unités figurent à côté des champs. Le tampon suppose une solution idéale. Le mélange suppose des volumes additifs et un soluté commun. Le seuil de précipitation suppose des activités approchées par les concentrations réduites et une concentration libre connue pour l’ion déjà présent. |
| LibreOffice | **Fichier → Exporter vers LibreOffice** crée un ODT avec le dessin Draw incorporé ou un ODG. Le fichier contient aussi une copie du graphe au moment de l’export, que **Fichier → Ouvrir / Importer** récupère dans Orbital Studio. |
| Ajustements | **Outils → Analyses expérimentales → Droite d’étalonnage** ou **Ajustement d’Arrhenius**. Colle au moins trois lignes avec deux valeurs séparées par un point-virgule. Les décimales françaises sont acceptées. L’étalonnage signale une extrapolation lors de la conversion d’un signal inconnu. Arrhenius ajuste ln(k) en fonction de 1/T, avec T en kelvins. |

## Limites et contrôle qualité

- Hückel retient 2 à 24 carbones π, à un électron par carbone. Il utilise un seul α et un seul β et répartit les occupations à égalité dans un niveau dégénéré. Le modèle refuse les systèmes testés hors domaine, dont les cumulènes et les systèmes π disjoints. Les niveaux dégénérés peuvent changer de base sans changer les résultats observables du modèle.
- Les interactions graphiques n’entraînent aucun calcul de valence, d’énergie, de distance optimale ou de stabilité. Les styles de liaison sont conservés dans le fichier Orbital et la sortie SVG. Les formats d’échange chimique centrés sur le graphe perdent ces annotations graphiques.
- Le document Writer ODT contient un dessin Draw modifiable et l’ODG permet d’éditer les formes. Le retour dans Orbital relit la copie incorporée, limitée à 8 Mo, avec une limite de 32 Mo pour le fichier bureautique à l’import. Les retouches graphiques effectuées dans LibreOffice ne changent pas le graphe. La présence de la copie après réenregistrement dans LibreOffice reste à vérifier.
- Les 72 tests automatisés passent, dont 59 repris de la V16 et 13 ajoutés. Les tests exécutent le script du HTML autonome dans un environnement DOM simulé. Ils vérifient notamment que le lasso sélectionne la bonne structure, que le déplacement et la duplication préservent les liaisons et que les menus de calcul ouvrent les bons rapports. Les tests de format vérifient la structure des ODT et ODG, la réimportation du graphe, la lecture ZIP Deflate et le refus d’archives corrompues.
- Les cas numériques utilisent l’éthène, le butadiène et le benzène pour Hückel. L’étalonnage et Arrhenius sont comparés à des données synthétiques de résultat connu. Des tests couvrent les erreurs de saisie, les fichiers natifs antérieurs et la persistance des styles et des attaches.
- L’ouverture du fichier local dans un vrai navigateur a été bloquée dans l’environnement de validation. Le contrôle visuel interactif dans Chrome et Firefox et un essai d’ouverture dans LibreOffice restent à effectuer. La tentative de conversion en PDF sous LibreOffice en mode sans interface n’a produit aucun fichier.

## Suivi des 50 chapitres

| Chapitre | Avancement V17 |
| --- | --- |
| 01. Extension du modèle de données chimiques | Quatre annotations d’interaction entre atomes, dont coordination donneur → accepteur. Elles suivent les atomes, restent séparées du graphe covalent et se conservent dans le fichier natif. |
| 02. Amélioration du dessin moléculaire | Lasso libre, filtres chimiques, duplication répétable, déplacement au clavier, déplacement et rotation numériques, pivot atomique, redimensionnement uniforme et alignement sur une liaison. |
| 03. Propriétés graphiques des atomes et liaisons | Longueur et angle du trait dans l’inspecteur. Épaisseur, espacement des traits, côté du second trait, largeur du coin, nombre de hachures, type de trait, opacité et réinitialisation. |
| 04. Cycles et systèmes polycycliques | Sans ajout V17. |
| 05. Structures de lewis et chimie minérale | Sans ajout V17. |
| 06. Stéréochimie complète | Sans ajout V17. |
| 07. Projections et conformations | Sans ajout V17. |
| 08. Véritable moteur moléculaire 3d | Sans ajout V17. |
| 09. Descripteurs moléculaires et physicochimiques | Atomes lourds, hétéroatomes, fraction de carbones sp³ et premier indice de Zagreb. |
| 10. Amélioration des charges partielles et de la polarité | Sans ajout V17. |
| 11. Nombres d'oxydation avancés | Sans ajout V17. |
| 12. Nomenclature chimique générale | Sans ajout V17. |
| 13. Gestion avancée des abréviations | Sans ajout V17. |
| 14. Structures markush et requêtes chimiques | Sans ajout V17. |
| 15. Moteur de réactions et mécanismes avancés | Sans ajout V17. |
| 16. Mise en page et gestion des réactions | Sans ajout V17. |
| 17. Rétrosynthèse | Sans ajout V17. |
| 18. Mésomérie et tautomérie | Sans ajout V17. |
| 19. Orbitales atomiques et moléculaires | Hückel sur un système π carboné neutre et connexe. Niveaux, occupations, diagramme, coefficients, populations, indices π et écart frontalier. |
| 20. Chimie quantique optionnelle | Sans ajout V17. |
| 21. Rmn avancée | Sans ajout V17. |
| 22. Spectrométrie de masse | Sans ajout V17. |
| 23. Ir, raman et uv-visible | Sans ajout V17. |
| 24. Calculs de laboratoire avancés | Conversion molaire–massique dans les deux sens, mélange de deux solutions du même soluté, dilution en deux étapes, pH d’un tampon et seuil de précipitation à concentration d’ion commun fixée. |
| 25. Diagrammes scientifiques | Graphiques des mesures et des droites ajustées pour étalonnage et Arrhenius. |
| 26. Cinétique et thermodynamique | Ajustement d’Arrhenius à partir de trois mesures ou plus, énergie d’activation apparente, facteur préexponentiel et résidus. |
| 27. Chromatographie | Sans ajout V17. |
| 28. Électrophorèse | Sans ajout V17. |
| 29. Verrerie et dessin de montages | Sans ajout V17. |
| 30. Polymères | Sans ajout V17. |
| 31. Peptides et protéines | Sans ajout V17. |
| 32. Adn, arn et helm | Sans ajout V17. |
| 33. Biodraw et schémas biologiques | Sans ajout V17. |
| 34. Bases de données moléculaires | Sans ajout V17. |
| 35. Dessin vectoriel avancé | Sans ajout V17. |
| 36. Texte et typographie | Sans ajout V17. |
| 37. Tableaux professionnels | Sans ajout V17. |
| 38. Calques et hiérarchie des objets | Sans ajout V17. |
| 39. Mise en page et publication | Sans ajout V17. |
| 40. Feuilles de style chimiques | Sans ajout V17. |
| 41. Exportation et importation chimiques | Sans ajout V17. |
| 42. Exportation graphique et bureautique | Export SVG des nouvelles propriétés de trait. Le graphe d’origine est incorporé dans les nouveaux exports Writer et Draw et peut être réimporté dans Orbital. La synchronisation après modifications dans LibreOffice reste à faire. |
| 43. Presse-papiers avancé | Sans ajout V17. |
| 44. Reconnaissance de structures chimiques | Sans ajout V17. |
| 45. Gestion des documents et stockage | Sans ajout V17. |
| 46. Interface et productivité | Palette enrichie, lasso dans les deux modes et déplacement au clavier de la sélection. |
| 47. Automatisation, scripts et extensions | Sans ajout V17. |
| 48. Intelligence artificielle locale | Sans ajout V17. |
| 49. Intégration des moteurs scientifiques | Sans ajout V17. |
| 50. Performance, validation et tests | Tests de non-régression, intégration dans le HTML autonome, cas de référence numériques, conservation des données et limites documentées. |
