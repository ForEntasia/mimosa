# Guide des commandes

> Ce guide a été écrit pour la version 19.12. Les fonctions décrites existent toujours, mais la fenêtre a changé avec la v79.0.0 : le choix d’atelier est à gauche de la barre, la bibliothèque a son bouton et les consignes sont en bas. Dans Mimosa, **Rechercher** (Ctrl+K) retrouve une commande par son nom.

## 1. Démarrer et s’orienter

Mimosa est un éditeur local de structures chimiques, de mécanismes et de schémas scientifiques. Ouvre le fichier HTML autonome dans un navigateur. Les outils de dessin, les bibliothèques et les calculs décrits ici fonctionnent sans connexion. Les liens de référence de l’aide ouvrent des pages externes.

**Pour commencer rapidement**, crée une page vide, choisis **Structure**, puis trace un squelette avec la souris. Utilise **Analyse** pour examiner la molécule et **Exporter** pour choisir le format adapté. Le document d’exemple à l’ouverture contient de l’aspirine. **Nouveau** propose un plan vierge, l’aspirine, une réaction ou une voie métabolique. Une nouvelle page est créée si le dessin existant contient déjà des objets.

| Zone | Fonctionnement |
|---|---|
| Bandeau du document | Le titre est modifiable. Il sert à identifier la page et à construire le nom des téléchargements. Le témoin voisin indique l’état de la sauvegarde locale. |
| Modes **Structure** et **Dessin** | Structure donne accès au graphe chimique. Dessin affiche les outils vectoriels et le menu **Objets**. Les molécules et les annotations cohabitent sur la même page. |
| Barre générale | Accès à Nouveau, Importer, Enregistrer, Exporter, Annuler, Rétablir, Cadrer, transformations, doublets automatiques, grille, inspecteur, préférences et palette de commandes. |
| Barre d’outils et options | Le choix de l’outil change les options disponibles. En Structure, la barre **Liaisons** sélectionne l’ordre du trait et la barre stéréo ouvre le calcul et sa justification. |
| Rail gauche | En Structure, fournit les atomes usuels et l’accès au tableau périodique. En Dessin, il propose les formes et tracés vectoriels. |
| Rail des références | Accès à des cycles, groupements rapides, modèles, catalogue et abréviations. Les boutons arment un placement au prochain clic. |
| Zone de dessin | Le plan est muni de règles, d’une grille masquable et d’un guide de page optionnel. L’indication d’outil et la barre d’état renseignent sur la prochaine action ou un problème rencontré. |
| Inspecteur droit | **Analyse** présente les propriétés, les calculs et les commandes liées à la sélection. **Modèles** affiche les bibliothèques. Le bouton Inspecteur libère de la place en masquant le panneau. |
| Pages | Les onglets et le menu **Documents** donnent accès aux pages. Le menu **Pages** gère leur création, duplication, ordre et mise en page. |
| Atelier | Accessible dans **Analyse** et dans **Outils**. Il regroupe des raccourcis vers l’édition, la stéréochimie, les spectres et les calculs de solution. |
| Palette | **Ctrl+K** ouvre une recherche directe parmi les commandes. Elle est pratique pour les outils présents dans plusieurs menus. |

### Portée des commandes

- **Analyse moléculaire** sélectionne généralement le composant entier dès qu’un de ses atomes ou une de ses liaisons est sélectionné. Une molécule connectée est ainsi analysée avec ses hydrogènes implicites et ses autres branches. Sans sélection moléculaire, certaines analyses utilisent l’ensemble de la page, tandis que d’autres demandent de choisir un site précis.
- **Édition, copie et export de la sélection** suivent les objets effectivement retenus. Les extrémités d’une liaison sélectionnée sont incluses quand elles sont nécessaires. Pour emporter une molécule entière, sélectionne-la par double-clic en mode Sélection.
- Un calcul qui exige une **liaison**, un **axe**, une **flèche**, une **géométrie** ou des données expérimentales indique la sélection ou la saisie nécessaire. Le simple fait de dessiner deux espèces côte à côte ne définit pas toujours une réaction ou une expérience.

## 2. Sélection, déplacements et raccourcis

| Geste ou touche | Action |
|---|---|
| Clic en mode Sélection | Sélectionne l’objet touché. Clique sur le fond pour libérer la sélection ou commence un rectangle de sélection en glissant. |
| Maj + clic | Ajoute ou retire l’objet de la sélection courante. |
| Double-clic | Sélectionne une molécule connectée, déplie une abréviation, ou ouvre l’édition d’un objet textuel ou d’une flèche selon ce qui est cliqué. |
| Glisser une sélection | Déplace ses objets. Une flèche attachée à un atome ou à une liaison suit son ancre. |
| Molette, boutons de zoom | Ajustent la vue. Le cadrage adapte la vue à l’étendue du dessin. **100 %** rétablit l’échelle de vue. **Largeur de page** adapte la vue à la feuille. |
| Espace momentanément ou **H** | Déplacement du plan sans déplacer les objets. **V** revient à l’outil Sélection. |
| **Ctrl+A**, **Suppr** | Sélection globale, suppression de la sélection. Les liaisons incidentes d’un atome supprimé sont retirées avec lui. |
| **Ctrl+C / X / V** | Copier, couper, coller des objets Mimosa. Le collage accepte aussi les représentations chimiques reconnues, dont le SMILES. |
| **Ctrl+Z / Ctrl+Maj+Z / Ctrl+Y** | Annuler, rétablir. L’historique de dessin est propre à chaque page. |
| **Ctrl+O / Ctrl+S / Ctrl+K** | Importer, enregistrer, chercher une commande. |
| **Échap** | Termine ou annule un tracé en cours, ou quitte la sélection selon l’outil. |
| **Alt** pendant un tracé | Autorise une longueur ou un angle plus libre pour une liaison. Sur certaines flèches, libère une extrémité de son point d’attache. |
| **1 / 2 / 3** | Change l’ordre des liaisons à tracer. Le type aromatique est accessible dans la barre **Liaisons**. |
| **C / N / O / S / I** | Sélection rapide de l’élément correspondant. |

**Annuler** concerne les modifications du dessin. Pour revenir à un état complet du projet après fermeture ou changement majeur, utilise les versions nommées ou un fichier de projet.

## 3. Dessiner une structure

| Outil | Fonctionnement et options |
|---|---|
| **Dessin normal** · A | Sur le fond, place l’élément actif. Sur un carbone, avec C actif, prolonge le squelette si une liaison est possible. Sur un atome d’un autre type, peut remplacer l’élément en conservant les liaisons. En glissant, tu fixes la destination de la liaison. |
| **Dessin continu** | Le clic suivant continue la chaîne depuis l’extrémité courante. Échap interrompt la série. |
| **Liaison** · B | Glisse entre les extrémités. Le clic sur une liaison existante fait défiler simple → double → triple → simple. La barre d’ordre concerne aussi les nouveaux traits. |
| **Chaîne carbonée** · G | Glisse pour ajuster le nombre de segments et la direction d’un zigzag. Relâche pour valider la chaîne. |
| **Stéréochimie** · W | Choisis un coin plein, hachuré ou ondulé. Trace dans le sens du sommet étroit vers la partie large. Le centre auquel la stéréochimie s’applique doit se trouver à l’extrémité étroite. |
| **Cycle** · R | Choisis 3, 4, 5, 6, 7 ou 8 sommets, ou le cycle aromatique. Le clic dans le fond pose un anneau, le clic sur un atome le rattache et le clic sur une liaison peut le fusionner. Les modèles fournissent aussi des cycles fusionnés, spiro et pontés. |
| **Groupement** · U | Choisis un fragment courant ou ouvre la bibliothèque d’abréviations. Clique sur un atome pour greffer le fragment ou sur le fond pour le poser seul. |
| **Doublets et radicaux** · L | Ajoute ou retire un doublet, revient au calcul automatique, masque les doublets ou ajoute un radical. En mode **Orienter**, déplace le doublet depuis ses points. |
| **Charge formelle** · Q | Augmenter, diminuer ou remettre à zéro. L’option **O liés** ajoute un oxygène terminal par liaison simple quand la charge augmente et peut retirer un oxygène terminal neutre accessible quand elle diminue. Cela modifie la structure et se vérifie chimiquement après l’action. |
| **Gomme** · E | Supprime l’objet cliqué. L’historique permet de revenir immédiatement au dessin précédent. |
| **Mesure 2D** · M | Choisis Distance ou Angle. Clique sur deux atomes pour une longueur dans le dessin, sur trois avec le sommet en deuxième pour un angle. La longueur 2D est exprimée en unités du dessin. |
| **Correspondance** · J | Clique sur un atome puis sur son correspondant dans une autre molécule. Les deux doivent avoir le même élément et le même isotope. Le numéro commun servira à comparer une étape réactionnelle. |
| **Séparateur +** | Place le signe graphique qui sépare des réactifs ou des produits. La position des espèces par rapport à la flèche reste nécessaire au bilan. |

### Transformation et nettoyage

- **Harmoniser les longueurs** rapproche les longueurs des liaisons d’une référence de dessin. **Nettoyage 2D avec contrôle stéréo** essaie en plus de séparer les atomes qui se superposent et écarte un résultat si un descripteur déjà déduit change.
- **Vérifier le dessin** liste les valences hors des règles, les atomes isolés ou trop proches et les configurations non renseignées dans le domaine du moteur. Clique sur un signalement pour sélectionner les objets concernés.
- **Tourner de 90°**, **Retournement horizontal** et **Retournement vertical** s’appliquent à la sélection pertinente ou au dessin selon la commande. Après une transformation de présentation, la fiche stéréo permet de relire ce que code le nouveau tracé.
- **Afficher les hydrogènes explicites** transforme les H déduits en sommets visibles. **Replier les hydrogènes** convertit les H ordinaires compatibles en hydrogènes implicites. Un isotope, une liaison particulière ou une attribution explicite peuvent empêcher le repliage.
- **Numéroter les atomes** crée des repères graphiques. **Effacer la numérotation** les retire. Pour décrire une réaction, utilise la **correspondance atomique** afin que les deux dessins partagent un même numéro.

### Replier et réutiliser un groupe

Pour un groupe du catalogue, choisis **Placer replié** si tu veux afficher son abréviation dès l’insertion. Le graphe interne reste présent et les analyses peuvent toujours compter ses atomes. Pour une sélection déjà dessinée, ouvre **Outils → Structures → Replier en abréviation**. Saisis un label et, si nécessaire, enregistre le groupe dans la bibliothèque personnelle des fragments greffables. Le groupe doit être connecté, avoir au plus une liaison extérieure et ne pas masquer l’ancre interne d’une flèche. Double-clique sur son label ou utilise **Déplier les abréviations** pour faire réapparaître les atomes.

## 4. Tableau périodique, isotopes et affichage

Le tableau contient les **118 éléments**. Le survol ou le focus affiche la fiche. En cliquant, tu armes l’élément pour le dessin. La recherche reconnaît symbole, nom français ou anglais et numéro atomique. Lorsque la recherche identifie un seul résultat, Entrée permet de le choisir.

| Partie | Données et choix |
|---|---|
| Palette usuelle | C, H, N, O, F, Na, Si, P, S, Cl, K, Br, I et B. L’élément sélectionné dans le tableau apparaît temporairement dans la palette s’il n’y figurait pas. |
| **Général** | Numéro atomique, famille, période, groupe, bloc, configuration électronique, masse atomique ou isotope de référence, électronégativité de Pauling, état physique à 25 °C, masse volumique, températures de fusion et d’ébullition, chaleur massique, abondance crustale et origine. |
| **Masse** | Isotopes renseignés, fractions naturelles et masses en daltons. Clique sur une ligne ou son bouton pour armer cet isotope. |
| **RMN** | Fraction naturelle, spin nucléaire, rapport gyromagnétique γ, moment quadrupolaire Q et réceptivité relative au ¹³C lorsque la table les fournit. La fiche décrit le noyau, indépendamment du spectre moléculaire. |
| **Coloration** | Famille, état physique, métaux et non-métaux, isotope de référence ou absence de coloration. Ce réglage concerne la grille du tableau. |
| **D et T** | Choix rapides du deutérium et du tritium. |
| Conventions de lecture | Les crochets désignent un nombre de masse de référence. Les parenthèses signalent une valeur estimée. Un tiret indique une valeur indisponible. |

### Préférences du plan

| Option | Effet |
|---|---|
| Thème clair ou sombre | Change le rendu de l’interface. |
| Couleur claire ou sombre du plan | Change le fond et l’encre de travail. Les exports graphiques disposent de leurs propres réglages de fond. |
| Grille et accrochage | La grille est visuelle. L’accrochage quantifie les points tracés sur une grille de 12 unités. |
| Guide de mise en page | Affiche les limites et marges du papier dans le plan de travail. |
| Topologique | Affiche un squelette, en omettant les carbones usuels et les H implicites là où la convention le permet. |
| Lewis | Permet l’affichage des doublets. Les doublets automatiques suivent les règles locales de valence, et les ajustements manuels restent propres aux atomes. |
| Semi-développée | Rend visibles davantage de labels atomiques et de groupes hydrogénés. |
| Charges cerclées ou en exposant | Modifie la notation sur le dessin, sans modifier la charge portée par l’atome. |
| Doublets en points ou en traits | Choix de la notation. Taille des points de 1 à 3, demi-écart de 1,5 à 5 et recul supplémentaire de 0 à 14 unités du dessin. |
| Descripteurs stéréo | Affiche les R/S et E/Z déductibles sur le plan. La fiche justifiée reste accessible indépendamment. |
| Monochrome | Uniformise la présentation lors du rendu. |
| Barre compacte et inspecteur | Réglages d’espace de travail. Le compactage réduit l’encombrement et l’inspecteur peut être masqué. |
| Couleurs de sélection | Appliquent une couleur explicite aux objets sélectionnés. La couleur automatique revient à la palette de l’éditeur. |

L’électronégativité du **tableau périodique** est affichée sur l’échelle de Pauling. Le module de **nombres d’oxydation** emploie les valeurs d’Allen. Le module de polarité emploie l’échelle de Pauling.

## 5. Dessin vectoriel, textes et mise en page

En mode **Dessin**, choisis une forme dans le rail ou **Objets → Insérer une forme**. Les éléments de cette palette font partie de la page et peuvent être regroupés avec d’autres objets graphiques.

| Outil de dessin | Construction |
|---|---|
| Ligne / ligne fléchée | Glisse entre les deux extrémités. La ligne fléchée est une annotation graphique. |
| Arc | Glisse pour les extrémités. L’éditeur ajoute un point intermédiaire modifiable en mode Nœuds. |
| Courbe / crayon | Glisse pour accumuler des points. La courbe adoucit le tracé, tandis que le crayon suit davantage le geste. |
| Polyligne / polygone | Clique pour ajouter les sommets. Entrée ou double-clic valide. Le polygone se ferme et demande au moins trois sommets. |
| Rectangle / rectangle arrondi / ellipse | Glisse pour définir le cadre. Les poignées modifient ses dimensions. |
| Texte encadré / bulle | Définis la zone, puis édite son texte. La bulle ajoute une pointe graphique. |
| Tableau | Définis le cadre et ouvre son contenu. Les tabulations ou points-virgules séparent les cellules. La limite est de 20 lignes, 12 colonnes et 120 caractères par cellule. |
| Crochets | Trace des crochets pour encadrer un groupe, une annotation ou un motif répété. |
| Image | Sélectionne un PNG, JPEG, GIF ou WebP, puis place et dimensionne l’image. Elle est incorporée au document natif. |
| Étiquette et nœud | Une étiquette ajoute du texte libre. Le nœud dessine un bloc nommé utilisable pour un métabolite ou une étape. |

**Nœuds** donne accès aux points de contrôle des tracés. **Texte** modifie le contenu et **Style** règle couleur, remplissage, taille du texte, police, gras, alignement, épaisseur de contour et tirets selon le type d’objet. **Grouper / Dégrouper** facilite un déplacement commun. **Premier plan / Arrière-plan** change l’empilement entre objets graphiques.

Les commandes d’alignement couvrent gauche, centre horizontal, droite, haut, centre vertical et bas. Les commandes de répartition uniformisent les intervalles en horizontal ou vertical. L’ajustement réplique une largeur ou une hauteur de référence. **Convertir en polyligne** transforme un tracé compatible en sommets éditables. **Relier deux tracés** rapproche leurs extrémités et les fusionne en un objet ouvert.

Le guide de page affiche les formats **A4, A3 ou Letter**, l’orientation **portrait ou paysage** et les marges choisies. Dans **Pages → Disposition, ordre et suppression**, règle le papier, déplace la page plus tôt ou plus tard, duplique-la ou retire-la. L’impression utilise le moteur du navigateur.

## 6. Stéréochimie et géométrie

### Attribuer et expliquer les descripteurs

| Commande | Entrée, fonctionnement et résultat |
|---|---|
| **R/S · E/Z** | Affiche les configurations déductibles pour les carbones tétraédriques et les doubles liaisons C=C couvertes. Un centre tétraédrique a besoin d’un coin utilisable. Une double liaison importée sans information directionnelle reste indéterminée tant que tu ne demandes pas explicitement de lire le dessin. |
| **Lire E/Z d’après le dessin** | Sélectionne une double liaison dans l’inspecteur. Autorise l’usage de l’orientation 2D affichée comme donnée stéréochimique. À utiliser si le dessin représente la configuration voulue. |
| **Stéréodescripteurs justifiés** | Choisis le centre ou la liaison dans le rapport. Le moteur classe les branches selon les règles constitutionnelles et isotopiques CIP prises en charge. La fiche montre les branches, les rangs, le premier point qui départage deux branches, les duplicatas de liaisons multiples et de fermetures de cycles, puis la projection simplifiée. |
| **Justification R/S** | La projection place le groupe 4 derrière le centre. Le parcours 1 → 2 → 3 indique le sens horaire R ou antihoraire S. Le groupe 4 peut être réaffiché. Les arbres se déplient par branche et une figure peut être exportée en SVG. |
| **Justification E/Z** | Le substituant prioritaire est choisi séparément sur chaque carbone. Les deux prioritaires du même côté donnent Z, de côtés opposés donnent E. La fiche indique où les règles départagent les groupes. |
| **Stéréoisomères** | Examine les combinaisons des centres indépendants compatibles, déduplique certains cas de symétrie et montre chaque structure. La limite est de 64 combinaisons examinées. Tu peux insérer une forme ou les formes proposées. |
| **Comparer deux structures** | Fournis deux SMILES ou utilise le dessin comme première structure. Le moteur compare la connectivité et les configurations détectées, puis propose même structure, énantiomérie, diastéréoisomérie ou configuration indéterminée. La classification dépend de la couverture CIP. |

Le classement avancé de certaines branches aromatiques, centres pseudo-asymétriques, axes et autres éléments stéréogènes n’est pas garanti. Le sens visuel d’un coin ne suffit jamais à lui seul pour donner une lettre R ou S. [Règles CIP IUPAC](https://iupac.qmul.ac.uk/BlueBook/P9.html)

### Projections et modèles 3D

| Outil | Comment l’utiliser |
|---|---|
| **Fischer et Haworth** | Choisis un modèle d’aldohexose et sa série D/L, ou une chaîne ouverte dessinée avec des coins lisibles et des H implicites. Choisis l’anomère α ou β. La fiche compare les deux projections. Elle peut insérer les schémas vectoriels ou la structure chimique ouverte ou cyclique. Les huit aldohexoses de chaque série sont proposés. Le cycle fourni est un pyranose. |
| **Lire la projection de Fischer** | La chaîne est verticale, l’aldéhyde en haut. Les traits horizontaux s’orientent vers l’observateur. Le tableau indique le côté des OH de C2 à C5. La série D/L et l’anomère α/β décrivent des choses différentes. |
| **Lire la projection de Haworth** | Dans la convention affichée, un OH de C2 à C4 à droite en Fischer passe sous le plan du cycle. La série fixe l’orientation du CH₂OH de référence. L’anomère α est opposé à ce CH₂OH et β se trouve du même côté. Les projections de furanoses, de cétoses et d’oses substitués restent en dehors de ce module. [Convention de Haworth, IUPAC](https://goldbook.iupac.org/terms/view/H02749) |
| **Projection de Newman** | Sélectionne une liaison simple entre deux carbones tétraédriques. Le curseur tourne l’arrière autour de l’axe observé. Si la géométrie complète avec H explicites est disponible, le départ la reprend. Sinon la projection initiale est idéalisée. |
| **Chaises du cyclohexane** | Choisis le diméthylcyclohexane 1,2, 1,3 ou 1,4, puis cis ou trans. Le résultat donne les deux chaises. Le basculement échange positions axiales et équatoriales tout en conservant cis/trans. Insertion possible des modèles. |
| **Conformères par rotation 3D** | Sélectionne une liaison simple hors d’un cycle dans une structure ayant des coordonnées XYZ complètes. Six rotations sont générées et classées par score de contacts à travers la liaison. Ce score décrit la proximité géométrique. Une optimisation par champ de force reste hors de ce module. |
| **Distance, angle et dièdre 3D** | Sélectionne dans l’ordre deux, trois ou quatre atomes disposant de coordonnées XYZ. La distance est en ångströms, les angles en degrés. Un dièdre indéterminé est signalé si l’alignement empêche sa lecture. |
| **Aperçu spatial / VSEPR** | Permet de faire pivoter le dessin ou un modèle, puis d’insérer ou exporter les coordonnées disponibles. Si aucune coordonnée 3D n’est fournie, l’aperçu du dessin est une projection plane. |
| **Sept modèles VSEPR** | Méthane tétraédrique, ammoniac pyramidal, eau coudée, CO₂ linéaire, BF₃ trigonal plan, PCl₅ bipyramidal trigonal et SF₆ octaédrique. Ils représentent des géométries idéales utiles pour raisonner. |

La convention de Fischer associe les traits horizontaux à des liaisons dirigées vers l’observateur et les traits verticaux à des liaisons s’éloignant de l’observateur. [Fischer, OpenStax](https://openstax.org/books/organic-chemistry/pages/25-2-representing-carbohydrate-stereochemistry-fischer-projections)

## 7. Propriétés et analyse structurale

| Propriété | Signification et lecture |
|---|---|
| **Formule brute** | Compte les atomes dessinés et les hydrogènes implicites déduits des valences. Sur une page contenant plusieurs composants, le périmètre influe sur la formule affichée. |
| **Masse molaire** | Somme des masses atomiques moyennes et des masses des isotopes explicitement choisis dans le dessin. Elle est affichée en g·mol⁻¹. |
| **Masse monoisotopique** | Calcul à partir des masses isotopiques de référence et des isotopes imposés. Une donnée absente rend le résultat indisponible. Le calcul de masse atomique et celui d’un adduit de spectrométrie de masse sont distincts. |
| **Indice d’insaturation** | Calcul validé pour les compositions neutres compatibles et certaines familles d’éléments usuelles. Un tiret indique que le modèle ne donne pas une valeur applicable. |
| **Charge formelle totale** | Somme des charges saisies sur les atomes. Elle ne s’interprète ni comme une moyenne d’oxydation ni comme un δ de liaison. |
| **Cycles indépendants et composants** | Mesures du graphe. Les cycles indépendants décrivent la connectivité et les composants correspondent aux groupes d’atomes non reliés entre eux. |
| **Composition et fonctions** | Pour chaque élément, affiche effectif et fraction massique. Affiche aussi les fonctions reconnues, notamment acides, carboxylates, acyles, cétones, aldéhydes, nitriles, hydroxyles, amines et nitro selon le motif dessiné. |
| **Contrôle de valence** | L’inspecteur signale les valences hors des règles internes. La compatibilité avec ces règles est un contrôle de cohérence du dessin. |
| **Masses après coupure** | Sélectionne une seule liaison acyclique. Le rapport donne les deux fragments obtenus par coupure du graphe et leurs masses de référence. Il ne propose pas de spectre de fragmentation ni d’intermédiaires réarrangés. |
| **Nomenclature assistée** | Sélectionne une molécule simple à chaîne acyclique. Le rapport montre la chaîne mère, la fonction principale, les positions de numérotation et les substituants retenus. Le domaine comprend les alcanes, une liaison multiple isolée ou une fonction alcool, carbonyle, acide carboxylique ou amine simple, avec petits substituants compatibles. Le moteur signale une entrée hors de ce domaine. |
| **Fiche HTML** | Exporte la structure en SVG et des tableaux avec les propriétés, les moyennes d’oxydation et les descripteurs disponibles. La fiche se lit hors ligne. |

### Charges partielles et polarité

Le module **Polarité** affiche des charges partielles estimées, des signes δ⁺ et δ⁻ et les flèches des dipôles de liaison. Sélectionne la molécule ciblée avant d’ouvrir l’outil pour éviter de mélanger plusieurs composants.

Le calcul additionne des contributions estimées à partir des électronégativités de Pauling. La géométrie peut provenir des coordonnées du document, d’un modèle VSEPR ou d’un conformère acyclique idéalisé. La norme du moment est exprimée en **debyes** et accompagnée de la source de géométrie. Le vecteur physique μ est orienté vers δ⁺, tandis que la flèche de polarisation de liaison pointe vers δ⁻. Le seuil d’affichage de la polarité du modèle est de 0,05 D. Une espèce chargée ou une géométrie insuffisante peut laisser le moment indéterminé.

### Nombres d’oxydation et moyennes

Le rapport affiche chaque atome repéré sur le dessin. Clique sur un atome ou sur son bouton pour lire la charge formelle de départ, les électronégativités d’Allen et les contributions de toutes ses liaisons.

- Une liaison entre deux atomes du même élément apporte zéro.
- Pour une liaison entre éléments différents, le plus électronégatif reçoit formellement les électrons de liaison. Il reçoit une contribution négative et l’autre positive, égale à l’ordre de liaison.
- Les H implicites comptent dans le détail et dans le tableau des moyennes. Selon le partenaire, leur contribution peut changer. Le programme conserve les valeurs indéterminées lorsque les données ou les ordres de liaison ne permettent pas une attribution.
- La moyenne additionne les valeurs des atomes de l’élément puis divise par leur effectif. Elle peut être fractionnaire même si les valeurs individuelles sont entières. Une valeur individuelle manquante rend la moyenne de cet élément indéterminée.
- La somme sur tous les atomes doit égaler la charge totale. Pour l’acide acétique, C moyenne 0 à partir de −3 et +3, H moyenne +1 et O moyenne −2.

Le rapport repose sur une attribution formelle des électrons. Les complexes de coordination et certaines liaisons délocalisées exigent une interprétation adaptée. [IUPAC, état d’oxydation](https://goldbook.iupac.org/terms/view/O04365)

L’**exercice d’oxydation** dans l’Atelier masque la valeur et te laisse proposer un nombre pour un atome repéré. Il indique si la réponse est égale à celle du moteur et permet d’ouvrir la justification.

## 8. Réactions, mécanismes et mésomérie

### Tracer les flèches et exploiter un schéma

L’outil **Flèche** (F) propose directe, équilibre, inverse, rétrosynthèse, courbe, demi-flèche et mésomérie. Une flèche courbe représente un déplacement de deux électrons dans les mécanismes compatibles. La demi-flèche est disponible en dessin pour un électron. Les flèches peuvent porter du texte au-dessus et au-dessous, accessible par édition ou double-clic.

Pour une flèche électronique, commence sur l’atome, le doublet, le radical ou la liaison voulu. Termine sur la cible reconnue. Les ancres suivent l’objet. Pour changer la courbure, passe en Sélection, sélectionne la flèche et glisse sa poignée centrale. **Courbure et attaches** règle le signe et la valeur de la courbure, de −2 à +2, et permet de détacher chaque extrémité.

| Commande | Étapes et résultats |
|---|---|
| **Calculer une étape de mécanisme** | Sélectionne les flèches courbes attachées qui appartiennent à une même étape concertée. Le moteur applique les déplacements de doublets et les variations d’ordre de liaison prises en charge. Il vérifie atomes, charge et valences, puis propose un produit insérable. Une flèche graphique ou un déplacement hors du moteur est signalé. |
| **Prédire une réaction et son mécanisme** | Utilise les composés dessinés ou saisis en SMILES séparés par des points. Choisis le milieu et indique un chauffage éventuel. Le moteur propose des voies plausibles classées selon ses règles et affiche les étapes, intermédiaires, produits et flèches. |
| **Milieux du prédicteur** | Non précisé, aqueux neutre, aqueux acide, aqueux basique, polaire protique, polaire aprotique, peu polaire. La température est un choix qualitatif. Certaines voies aqueuses ajoutent explicitement l’eau ou l’hydroxyde nécessaires à la représentation du bilan. |
| **Couverture du prédicteur** | Transferts de proton, substitutions SN1 et SN2, éliminations E1 et E2, certaines additions nucléophiles sur carbonyle, hydratation acide, saponification et Diels–Alder dans les cas couverts. Le moteur ne donne ni rendement expérimental, ni preuve du mécanisme, ni distribution endo/exo. |
| **Insérer le mécanisme complet** | Insère les étapes à côté du dessin avec leurs produits et des flèches éditables. Repositionne ensuite les objets ou modifie les attaches selon tes besoins. |
| **Comparer réactifs et produits** | Choisis la flèche d’étape et affecte des correspondances atomiques avec J. Le tableau rapporte la variation de N.O. et les liaisons formées, rompues ou modifiées parmi les atomes correspondants. |
| **Orbitales frontières de Diels–Alder** | Choisis demande normale ou inverse. Le panneau affiche les phases du diène à quatre centres et de l’alcène à deux centres, dans un modèle de Hückel illustratif. |
| **Rendement cumulé** | Saisis les pourcentages des étapes séparés par des points-virgules. Le produit des fractions donne le rendement cumulé en pourcentage. |

### Bilan stœchiométrique et rédox

**Bilan et réactif limitant** accepte une étape dessinée avec une seule flèche clairement identifiée, ou une équation saisie. Dans une équation textuelle, écris « Fe2O3 + CO → Fe + CO2 ». L’opérateur qui sépare deux espèces est entouré d’espaces. Les charges se saisissent par exemple « Fe^3+ », « MnO4^- » ou « Cl- ». Le solveur conserve atomes et charge et signale les cas où aucun bilan unique compatible ne peut être retenu avec les espèces fournies. Après renseignement des quantités initiales, il calcule l’avancement maximal, le ou les limitants et les quantités finales. Les résultats peuvent être exportés.

**Équilibrage rédox justifié** accepte une demi-équation de chaque couple, par exemple « MnO4^- → Mn^2+ » et « Fe^2+ → Fe^3+ ». Choisis acide ou basique. Le rapport équilibre d’abord les éléments autres que O et H, ajoute l’eau, équilibre H avec H⁺ puis la charge avec les électrons. En milieu basique, il neutralise les H⁺ par OH⁻ et simplifie l’eau. Avec deux demi-équations orientées en sens opposés pour les électrons, il trouve les multiplicateurs et donne l’équation globale.

### Résonance et tautomérie

- **Mésomérie** énumère les redistributions de doublets et de liaisons π reconnues, avec conservation du graphe de connectivité et de la charge totale. Le moteur traite notamment des motifs carboxylates, nitro et certains cycles. Les flèches ont des arcs espacés des atomes, sont attachées et restent modifiables. La limite annoncée est de 64 formes.
- La galerie montre une forme ou le passage entre deux formes. Insère la vue choisie ou toutes les transitions trouvées. Le moteur signale les systèmes hors de ses règles.
- **Tautomères carbonyle / énol** génère les alternatives prises en charge pour les carbonyles compatibles. Les hydrogènes peuvent changer de site. Le résultat est une proposition structurale et ne quantifie pas l’équilibre.

## 9. Spectroscopies et mesures expérimentales

| Module | Données d’entrée | Résultats et interprétation |
|---|---|---|
| **RMN ¹H / ¹³C de l’inspecteur** | Structure dessinée et choix du noyau. | Déplacements indicatifs par environnement, signaux regroupés et effectifs schématiques. La hauteur affichée n’est pas un simulateur de couplage ni un spectre expérimental. |
| **RMN ¹³C et DEPT** | Atomes de carbone et nombres de H liés. | Tableau repérant C sans H, CH, CH₂ et CH₃. En DEPT-90, le modèle affiche les CH. En DEPT-135, il marque CH et CH₃ positifs, CH₂ négatifs et masque les carbones sans H. Les équivalences expérimentales ne sont pas déduites. |
| **Cartes RMN 2D** | Choix COSY, HSQC ou HMBC. Colle F2, F1, intensité facultative et attribution facultative, séparées par des points-virgules. Exemple « 3,9;1,4;10;Hₐ / Hᵦ ». | Positionne les pics en ppm. Les axes affichent ¹H–¹H pour COSY et ¹H–¹³C pour HSQC/HMBC. La couleur distingue le signe de l’intensité saisie, la taille code sa valeur absolue. Clique sur un point pour lire et éditer son attribution, puis exporte les points annotés en CSV. Le module visualise les corrélations fournies. |
| **IR indicatif** | Molécule sélectionnée. | Détecte certaines liaisons et fonctions. Le graphique montre une transmittance schématique et le tableau donne les plages en cm⁻¹. La zone d’empreinte reste partielle et les intensités sont illustratives. |
| **Spectre expérimental** | Deux colonnes CSV/TSV, ou fichier JCAMP-DX monobloc. Possibilité de coller la seconde série. | Trace les points, repère certains maxima ou minima, superpose deux séries dont les unités doivent être compatibles et exporte les extrema. Le choix du type règle l’orientation des axes et la recherche des maxima ou minima. |
| **Attributions IR sur spectre** | Un spectre IR en nombre d’onde et un dessin moléculaire sur la page. | Compare l’abscisse des extrema aux fenêtres de bandes calculées. Plusieurs fonctions peuvent partager une plage. Les correspondances restent indicatives. |
| **Enveloppe isotopique** | Molécule ou ion dessiné. Adduits proposés pour une molécule neutre : [M+H]⁺, [M−H]⁻ et [M+Na]⁺. | Pics regroupés par différence de nombre de masse, masse ou m/z au barycentre du groupe et intensité relative au pic de base. Exporte les pics CSV. Les isotopes explicitement imposés sont conservés. Une distribution fine de haute résolution ou une simulation de fragmentation sont hors module. |

### Importer des données en pratique

Pour un CSV ou TSV, utilise deux colonnes numériques, idéalement séparées par un point-virgule si les décimales sont écrites avec des virgules. Une première ligne de noms de colonnes est acceptée. Une seconde série peut être collée dans le champ de comparaison.

Pour un JCAMP-DX, les extensions .dx, .jdx et .jcamp sont acceptées. Les tables XYDATA à pas constant, XYPOINTS et PEAK TABLE monobloc sont couvertes. Le lecteur applique les facteurs XFACTOR et YFACTOR, lit les formes numériques et compressées reconnues, et vérifie les contrôles d’ordonnées DIF entre lignes. Les unités, le type et le titre du spectre servent à interpréter ou légender la vue. Les fichiers LINK multiblocs, NTUPLES et les données multidimensionnelles brutes demandent un autre lecteur. Pour la RMN 2D, ouvre la **carte des corrélations** à partir d’une liste de pics déjà extraite. [IUPAC, famille de formats JCAMP-DX](https://iupac.org/what-we-do/digital-standards/jcamp-dx/)

## 10. Calculs de laboratoire et de solution

### Calculatrice rapide

| Calcul | Saisies | Résultat et relation |
|---|---|---|
| Dilution | Concentration de la mère, concentration finale, volume final en mL. | Volume de mère à prélever, obtenu par conservation de la quantité de soluté. Une concentration finale supérieure à celle de la mère est refusée. |
| Préparation à partir du solide | Masse molaire en g/mol, concentration en mol/L, volume final en mL. | Masse en g, selon m = M × C × V avec V converti en litres. |
| Titrage à l’équivalence | Concentration du titrant, volume équivalent en mL, volume d’essai, coefficients stœchiométriques de l’espèce titrée et du titrant. | Concentration de l’espèce titrée calculée par la proportion stœchiométrique à l’équivalence. |
| Beer–Lambert | Absorbance, ε en L·mol⁻¹·cm⁻¹ et chemin optique en cm. | Concentration à partir de A = εℓC. |
| Rapport frontal en CCM | Distance de la tache et distance du front, toutes deux en mm. | Rf, sans unité. La distance de la tache doit être au plus égale à celle du front. |
| Rendement | Quantité obtenue et quantité théorique dans la même unité. | Rapport en pourcentage. Le résultat peut dépasser 100 % parce qu’il décrit les nombres saisis. |

### Analyses expérimentales et calculs avancés

| Outil | Entrée | Calcul et sortie |
|---|---|---|
| **Ajustement cinétique** | Au moins trois couples temps en s et concentration en mol/L. Temps positifs ou nuls et concentrations strictement positives. | Ajuste C, ln C et 1/C pour comparer ordres 0, 1 et 2. Affiche k, concentration initiale, courbes calculées et erreur quadratique sur les concentrations d’origine. Les résidus du modèle le mieux classé sont exportables. |
| **Distribution acide–base** | Un à cinq pKa successifs et un pH. | Trace les fractions des états de déprotonation et affiche le tableau au pH demandé. Les pKa doivent être entrés dans l’ordre croissant. Le modèle suppose une solution idéale. |
| **Courbe de titrage** | pKa, concentration et volume de l’acide, concentration de la base forte et pKe. | Calcule pH(V) par bilans de matière et électroneutralité. Trace la courbe simulée, indique les volumes stœchiométriques et exporte les points. |
| **Potentiel de Nernst** | Potentiel standard E°, nombre entier d’électrons n, log₁₀ Q et température T en kelvins. | Potentiel en volts pour une demi-équation de réduction, avec E = E° − RT ln Q/(nF). Le quotient d’activités est fourni par l’utilisateur. |
| **Rendement cumulé** | Rendements des étapes séparés par des points-virgules. | Produit des fractions successives, converti en pourcentage. Chaque rendement doit être compris entre 0 et 100 %. |

**Pour travailler sur des mesures de TIPE**, l’outil cinétique attend la concentration de l’espèce suivie, donc prépare d’abord cette colonne à partir de tes volumes expérimentaux et de ton bilan de titrage. Le graphe des résidus permet de vérifier où une loi simple s’écarte des données. Deux modèles peuvent donner des erreurs voisines avec une courte série.

## 11. Bibliothèques, données et modèles

| Fonction | Mode d’emploi |
|---|---|
| **Catalogue de molécules** | Recherche par nom, alias, formule brute, texte du SMILES ou identifiant. Le filtre choisit Essentiels, ESOL ou NCI. Les résultats sont paginés. Sélectionne une entrée pour voir son aperçu, puis **Placer au clic** ou **Insérer au centre**. |
| **Collections locales** | 5 847 entrées, dont 115 essentiels indexés en français, 866 structures ESOL nommées et 4 866 structures NCI indexées par identifiant. Certains doublons entre collections conservent leurs identifiants. Le SMILES des entrées peut laisser la configuration indéterminée. |
| **Recherche structurale du catalogue** | Saisis un SMILES motif ou utilise la structure sélectionnée (60 atomes au maximum). **Sous-structure** retrouve un motif inclus. **Graphe exact** compare connectivité, charges, isotopes et hydrogènes pris en charge. **Similarité** trie selon une empreinte et un seuil. Un résultat similaire reste une correspondance d’empreinte. |
| **Bibliothèque de modèles** | Les cartes insèrent des molécules, cycles, motifs stéréochimiques, schémas de réaction, plaque de CCM, montage à reflux et voie simple. Le champ filtre noms, descriptions et formules utiles. |
| **Enregistrer la sélection** | Crée un modèle personnel, avec nom et étiquettes. La préférence de portée permet de choisir entre le dessin sélectionné et la page. |
| **Rechercher / gérer** | Filtre les modèles personnels par un motif SMILES, inspecte leurs fiches, modifie noms et étiquettes, efface le filtre ou exporte le fichier de bibliothèque. Le gestionnaire peut retirer un modèle enregistré. |
| **Importer une collection SDF** | Lit jusqu’à 200 entrées d’un SDF dans la bibliothèque personnelle, à concurrence des places disponibles. Les champs SDF lus sont consultables depuis le gestionnaire. Les entrées rejetées font l’objet d’un relevé. |
| **Abréviations** | Filtre les 122 groupes intégrés ou les fragments personnels par nom, symbole, alias et famille. L’aperçu marque l’atome de greffe. Choisis l’insertion développée ou repliée. Un clic sur le fond complète le site par un H lorsque la valence le permet. |
| **Éditeur de peptide** | Saisis une séquence de 1 à 24 acides aminés standard en codes d’une lettre. Le module construit la chaîne linéaire et affiche sa masse molaire. Il ne simule ni structure secondaire ni comportement en solution. |
| **Motif polymère** | Choisit un motif prédéfini PE, PP, PVC, PS ou PEG. Insère le motif avec crochets et indice n. Les crochets annotent la répétition et le graphe reste éditable. |

Sources des données du catalogue dans l’archive des sources, dossier **data**, avec licences, comptages et procédure de construction. [Source du jeu ESOL](https://github.com/deepchem/deepchem/blob/master/datasets/delaney-processed.csv).

## 12. Enregistrer, échanger et publier

### Projet, sauvegarde et versions

- **.orbital** conserve le graphe, les annotations, les abréviations repliées et les attributs natifs d’une page. **.orbproj** conserve les pages et leur mise en page. **.orbcat** est la bibliothèque personnelle, distincte du document actif.
- L’enregistrement courant télécharge une page ou le projet selon le nombre de pages. Dans l’export, tu peux choisir explicitement page ou projet. L’autosauvegarde est locale au navigateur et peut dépendre de l’autorisation donnée aux fichiers HTML locaux.
- **Fichier → Versions du projet** enregistre un point de restauration nommé. Le panneau conserve jusqu’à six versions locales. L’ouverture d’une version place le projet courant dans **Pages → Revenir au projet précédent**. Une limite de stockage du navigateur peut empêcher la création d’un nouveau point.
- Une bibliothèque entière ou un projet multipage s’importent depuis le formulaire **Importer**. Selon le choix **Ajouter au document courant**, le contenu est placé sur le plan, ajouté en pages ou chargé séparément. La limite du fichier d’import général est de 8 Mo, avec 40 pages au maximum par projet et 200 modèles personnels.
- En changeant de fichier HTML ou de navigateur, exporte le projet et la bibliothèque puis réimporte-les si la sauvegarde locale n’est plus visible.

### Formats et propriétés transférées

| Format | Utilisation | Ce qui est transféré |
|---|---|---|
| **SMILES** | Import d’une notation, collage ou export textuel. | Connectivité, éléments, charges, isotopes, correspondances et configurations tétraédriques C et C=C dans le domaine couvert. Le SMILES produit est non canonique. Le format ne porte ni mise en page, ni flèches, ni dessin éditorial. |
| **MOL V2000 / V3000** | Échange d’une structure individuelle. V3000 convient aux structures au-delà des limites du V2000. | Coordonnées 2D, graphe, positions de coins et attributs pris en charge. Les fonctionnalités complexes du format CTfile peuvent être hors domaine. |
| **SDF** | Collection de structures. | Lots de graphes MOL. L’import dédié du catalogue récupère les champs additionnels compatibles. |
| **RXN V2000** | Schéma à une étape clairement défini. | Réactifs et produits de part et d’autre de la flèche. Les agents séparés et la mise en page complexe demandent un format de projet. |
| **CDXML** | Échange de schémas chimiques 2D simples. | Sous-ensemble de graphes et coins. Les annotations propres à l’éditeur ne sont pas toutes représentables. |
| **CML** | Échange de structures 2D/3D. | Graphe, coordonnées et certains attributs chimiques. C’est une option pour transférer des liaisons avec la 3D. |
| **XYZ** | Échange d’une géométrie cartésienne. | Symbole et coordonnées. En important un XYZ seul, les liaisons ne sont pas déduites. Une géométrie sans graphe ne suffit pas à toutes les analyses. |
| **SVG** | Figure vectorielle modifiable dans un outil graphique adapté. | Traits, textes et annotations, cadrés sur le contenu. Option de fond transparent. |
| **PNG** | Figure raster haute résolution. | Image cadrée. Choix de 2×, 3×, 4× ou 6×, et de fond transparent. Une dimension excessive est refusée. |
| **PDF** | Imprimer ou enregistrer depuis le navigateur. | Présentation vectorielle via l’impression. Choix de la page ou de toutes les pages quand le projet le permet. Vérifie le format et l’orientation dans le dialogue d’impression. |
| **CSV** | Exploiter les résultats dans un tableur. | Propriétés par molécule, bilan stœchiométrique et certaines tables des modules de solution, cinétique et spectroscopie. |
| **ODG** | Modifier les traits, textes et formes dans LibreOffice Draw. | Dessin vectoriel avec éléments natifs. Peut être incorporé dans un Writer existant comme objet OLE. |
| **ODT** | Ouvrir le schéma déjà incorporé dans LibreOffice Writer. | Objet Draw éditable et aperçu. L’objet représente le dessin et l’édition chimique reste dans le projet Mimosa. |
| **Fiche d’analyse HTML** | Partager un rapport autonome. | Structure SVG et tableaux de propriétés, N.O. moyens et descripteurs couverts. |
| **LibreOffice Math / LaTeX mhchem** | Générer du code à coller dans l’éditeur d’équations. | Formules, indices et charges de l’équation textuelle saisie. Le code LaTeX utilise le paquet mhchem. |

### Insérer dans un rapport LibreOffice

1. Sélectionne le schéma à publier dans Mimosa.
2. Choisis **Fichier → Exporter vers LibreOffice**, puis **Sélection uniquement** si nécessaire. Pour un rapport Writer existant, choisis **ODG**. Pour un nouveau document avec le schéma déjà incorporé, choisis **ODT**.
3. Dans le document Writer existant, utilise **Insertion → Objet OLE → Créer à partir d’un fichier** et sélectionne l’ODG. Laisse la liaison au fichier décochée pour une incorporation.
4. Le double-clic dans Writer ouvre l’édition du dessin selon la version de LibreOffice. Les traits et labels sont éditables graphiquement. Réimporte l’ODT ou l’ODG original pour retrouver le graphe et les annotations au moment de l’export. Les retouches dans LibreOffice ne modifient pas ce graphe incorporé. [Aide LibreOffice, objet incorporé](https://help.libreoffice.org/latest/fr/text/shared/01/04150100.html)

## 13. Exercices guidés et vérifications utiles

| Objectif | Parcours |
|---|---|
| **Vérifier R et S** | Insère (R)-butan-2-ol depuis Modèles → Stéréochimie. Ouvre **Stéréodescripteurs justifiés** et affiche successivement classement, groupe 4 et sens de rotation. Compare avec le modèle S. |
| **Passer d’une Fischer à une Haworth** | Choisis D-glucose, puis α et β. Compare C1 et observe que les substitutions des autres carbones conservent leurs orientations relatives. Insère le graphe cyclique si tu veux poursuivre une manipulation de structure. |
| **Suivre une variation de N.O.** | Compare une molécule et son produit sur deux côtés d’une flèche. Fais correspondre les atomes avec J. Dans **Comparer réactifs et produits**, relève les changements et ouvre les nombres d’oxydation de chaque molécule pour les expliquer. |
| **Lire une expérience de RMN 2D** | Colle quelques corrélations dans le tableau HSQC ou HMBC, clique sur les points pour annoter les couples, puis exporte les attributions afin de les conserver avec les ppm. |
| **Analyser une cinétique** | Convertis tes volumes de titrage en concentrations. Colle les couples temps–concentration. Examine l’erreur et le graphe des résidus des modèles, puis exporte la série utile. |
| **Préparer un schéma de Diels–Alder** | Dans le prédicteur, saisis un diène et un alcène simples ou dessine-les. Compare l’adduit à l’étape concertée, puis ouvre **Orbitales frontières de Diels–Alder** pour examiner les phases terminales. |
| **Réutiliser un groupe personnalisé** | Sélectionne un fragment connecté et replie-le avec un nom. Coche l’enregistrement du groupe greffable. Depuis la bibliothèque, recherche ce nom et choisis le placement développé ou replié. |

## 14. Limites et diagnostic

| Situation | Vérification |
|---|---|
| Un R/S manque | Vérifie la position étroite du coin, la présence de quatre ligands et le message du rapport CIP. |
| Un E/Z manque | Regarde si le dessin contient une orientation exploitable, si la double liaison est déclarée indéterminée ou si les substituants se départagent dans le domaine des règles. |
| Un nombre d’oxydation est indéterminé | Ouvre les contributions par liaison. Une valeur d’Allen manquante ou une délocalisation traitée de manière ambiguë peuvent empêcher l’attribution. |
| Une réaction n’est pas reconnue | Vérifie les espèces, le milieu, les groupes chargés et le placement de la flèche. Une réaction plausible hors des règles du programme peut rester sans proposition. |
| La RMN ¹H paraît simplifiée | Les déplacements de l’inspecteur sont indicatifs. Pour des pics mesurés, ouvre l’import expérimental ou la carte 2D à partir d’une liste de corrélations. |
| Des fragments ne se greffent pas | Vérifie la valence de l’atome hôte et son hydrogène disponible. Un groupe déjà replié s’édite après dépliage. |
| Des objets manquent après conversion | Rouvre le fichier natif et exporte la page entière ou précise la sélection. Les formats moléculaires n’embarquent pas la mise en page et les flèches. |
| Un JCAMP est refusé | Vérifie la présence d’une seule table XY, du marqueur END, du pas ou des bornes d’abscisse et des contrôles DIF. Un bloc NTUPLES, LINK ou multidimensionnel doit être converti au préalable. |
| La 3D semble plate | Vérifie que le document contient de vraies coordonnées XYZ, par exemple depuis CML. La projection d’un dessin sans coordonnées reste plane. |

Les extensions de plus grande portée encore à intégrer comprennent la nomenclature générale, la rétrosynthèse automatique, les règles CIP complètes, l’optimisation 3D énergétique, la simulation approfondie de RMN et les formats binaires propriétaires SK2 ou CDX. Les cartes expérimentales et les résultats modélisés s’interprètent dans le périmètre expliqué par chaque module.

## Nouveaux outils expérimentaux de la V18

Consulte le [bilan de la V18](https://github.com/ForEntasia/mimosa/blob/archives/documents/docs/Bilan-V18.md) pour les chemins des menus, les formats de saisie des plaques et chromatogrammes, les méthodes de calcul et leurs limites.
