# Orbital Studio 18

La V18 poursuit la V17 et ajoute des outils dans les chapitres 26 (cinétique et thermodynamique), 27 (chromatographie) et 28 (électrophorèse). Le cahier des charges contient 50 chapitres. Le bilan de la V17 joint aux sources décrit les ajouts déjà livrés. Les chapitres cités ici restent partiellement couverts.

## Plaque de CCM

**Modèles → Plaque de CCM paramétrable** crée un objet enregistré avec le document. Renseigne la largeur et la hauteur en millimètres, la ligne de dépôt et le front mesurés depuis le bord supérieur, ainsi qu’un nom par piste. Une tache se décrit avec six colonnes séparées par un point-virgule. Par exemple, `1;0,58;5;4;0,8;#8045a1` place sur la première piste une tache de Rf 0,58, large de 5 mm et haute de 4 mm, avec 80 % d’opacité.

- Glisse une tache pour changer sa position ou la déplacer vers une autre piste. Glisse la ligne pointillée pour ajuster le dépôt ou le front. Les positions des taches restent exprimées comme des fractions de cette distance.
- Survole une tache pour lire son Rf et la distance parcourue depuis le dépôt. Le double-clic sur la plaque rouvre les paramètres. L’inspecteur permet d’exporter le tableau de positions en CSV.
- Les tracés restent vectoriels en SVG et dans le dessin exporté pour LibreOffice. Les données restent éditables dans le fichier Orbital. L’import de photographies et leur calibration restent à ajouter.

## Gel d’électrophorèse

**Modèles → Gel d’électrophorèse** crée un gel paramétrable avec puits, pistes et bandes. La dernière colonne facultative donne la taille connue du marqueur, en paires de bases ou en kDa selon le réglage de l’objet. Les bandes et le front se déplacent sur le dessin.

**Étalonner le gel**, dans l’inspecteur de l’objet, ajuste log₁₀(taille) en fonction de la position de migration relative. Sélectionne une piste qui contient au moins trois positions distinctes de marqueurs. Le résultat indique le R² et les tailles estimées pour les bandes sans taille connue situées entre les marqueurs extrêmes. Une bande hors intervalle est signalée. L’identification automatique sur photographie et la calibration d’une image restent à ajouter.

## Chromatogrammes HPLC et GC

**Outils → Analyses expérimentales → Analyser un chromatogramme CSV** lit deux colonnes, avec le temps en minutes et le signal dans une unité constante. Il accepte un fichier CSV ou du texte collé. Le point-virgule permet de saisir des décimales françaises. Sélectionne la technique et, si nécessaire, colle une trace de comparaison dans les mêmes unités.

| Mesure | Traitement |
| --- | --- |
| Détection et temps de rétention | Le signal corrigé est parcouru à la recherche de maxima au-dessus du seuil choisi. Chaque pic est séparé du suivant par le minimum de signal entre les deux. |
| Ligne de base | Droite reliant le premier et le dernier point, ou zéro pour un signal déjà corrigé. |
| Hauteur et aire | La hauteur est mesurée par rapport à la ligne de base. L’aire intègre par trapèzes la contribution positive sur l’intervalle du pic. |
| Largeur et nombre de plateaux | La largeur à mi-hauteur est interpolée si les deux croisements se trouvent dans le segment du pic. Le nombre théorique repose sur cette largeur. |
| Facteur de rétention, résolution et sélectivité | Le facteur k utilise le temps mort saisi. La résolution et la sélectivité sont données par rapport au pic précédent quand les valeurs nécessaires existent. |

Le rapport affiche la courbe, la ligne de base, la trace de comparaison et un tableau exportable. Les pics recouvrants, la dérive de ligne de base et un signal bruité peuvent fausser les résultats. Le modèle ne déconvolue pas les pics. Il accepte de 5 à 2 000 points par trace.

## Thermodynamique

**Outils → Analyses expérimentales → Ajustement de Van ’t Hoff** ajuste ln(K) en fonction de 1/T sur au moins trois couples expérimentaux. Saisis les températures en kelvins et les constantes d’équilibre sans dimension. Le rapport donne l’enthalpie et l’entropie standard estimées, le R² et les résidus. Une température facultative donne K et ΔᵣG°, avec un avertissement si elle sort de l’intervalle mesuré. Le modèle suppose ΔᵣH° et ΔᵣS° constants sur cet intervalle.

## Vérification

Les 79 tests automatisés passent, dont 72 repris de la V17. Les nouveaux cas comparent les aires, largeurs et résolutions à des valeurs analytiques, vérifient la détection des sommets plats et les erreurs de saisie, contrôlent le calcul du Rf, testent l’étalonnage du gel et retrouvent les paramètres imposés dans un jeu de données de Van ’t Hoff.

Le fichier HTML autonome est exécuté dans un DOM simulé. Le test ouvre les menus, insère une plaque, vérifie la persistance de la tache après glissement et lance une analyse chromatographique depuis des données collées. Les tests OpenDocument contrôlent les fichiers Writer et Draw générés et la réimportation des données de la plaque. L’essai visuel dans un navigateur et l’ouverture interactive dans LibreOffice restent à confirmer.

Les V17 et versions antérieures restent disponibles. Les nouveaux objets sont pris en charge à partir de la V18. Pour reprendre un document, ouvre-le dans la V18 ou exporte-le au format Orbital depuis la version où il a été créé.
