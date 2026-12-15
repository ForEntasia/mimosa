# Mimosa v72.2 · Chimie

Version du 15 décembre 2026, issue de bad3901 (v72.1). Ouvrir [mimosa-v72.2.html](../../mimosa-v72.2.html) hors ligne. Conserver le projet natif avant de passer par un format chimique tiers.

## Parcours rapide

1. Sur une chaîne C–C–O, faire un clic droit sur le premier carbone. Afficher son symbole puis sélectionner les trois sites. Dans l’inspecteur, alterner entre automatique, visible et masqué. Une annulation restaure les deux carbones. O reste visible.
2. Greffer MgBr ou MgBr⁻ depuis les groupements. Replier, changer de côté et vérifier la charge après réouverture. Le signe moins représente une charge formelle de −1 sur Mg dans ce modèle. Il ne prédit ni stabilité ni répartition électronique.
3. Dans Réactions, définir le rôle du composé sélectionné. Aligner les étapes puis choisir la flèche à équilibrer. Dans la saisie textuelle, essayer « 2 H2 + O2 → 2 H2O ». Comparer Fe3+ et Fe³⁺.
4. Dans l’atelier de chimie, choisir les projections de sucres, fructose puis les anomères α et β. La lecture de retour indique la position des hydroxyles.
5. Pour une plaque photographiée de biais, activer la correction et pointer les coins dans le sens horaire depuis le haut gauche. Pointer ensuite le départ, le front et les taches.
6. Sur un erlenmeyer, ouvrir Contenu. Un exemple fictif d’étalonnage est « 0,0;50,20;100,100 ». À la réouverture, 50 % de hauteur indique alors 20 mL. Effacer la série pour revenir à une hauteur qualitative.

## Suivi des 50 points de l’[audit initial](../v72.1/audit-chimie.md)

Les lignes décrivent la portée livrée et les restrictions connues. Une fonction disponible ne vaut pas validation expérimentale.

| Nº | Fonction et périmètre |
|---|---|
| 01–02 | Aperçu des espèces, composition, charge et coefficients. Fe3+ demande une notation explicite. O2− et NH4+ restent monovalents. Écrire [13C]H4, 2 H2O et CuSO4·5H2O. La détection des ambiguïtés est ciblée. |
| 03–04 | Champs SDF multilignes et titres par fiche. Deux sels importés restent deux fiches. Les fragments sans provenance sont regroupés. Les métadonnées suivent le premier atome de la fiche. Une sélection sans cet en-tête peut bloquer l’export. |
| 05 | Masses isotopiques partagées. Inspecteur, CSV et rapport indiquent la base du calcul en g/mol et le recours éventuel au nombre de masse. Les décimales affichées ne constituent pas une incertitude expérimentale. |
| 06 | Nombre de sites sans XYZ et indication de la projection plane. Le document conserve les positions connues. |
| 07–09 | Contrôle d’enveloppes approximatives des étiquettes, charges, doublets et segments. Sélection des objets et déplacement proposé. Les flèches courbes sont approchées par leur corde. Les charges opposées évitent certains faux positifs de contre-ions, sans preuve de leur association. Alerte de valence non évaluée. |
| 10–12 | Choix collectif sur les C liés admissibles. Alias, isotopes et groupes protégés. Suppression distincte de l’alias. Orientation selon l’attache pour OMe, OEt, MgBr, MgBr⁻, OH et NH₂. |
| 13–14 | Aperçu et raisons des composantes préservées au nettoyage. Détection des conflits à la pose des gabarits, dont naphtalène, norbornane et spiro[4.5]décane. Aucun réarrangement automatique des conflits. |
| 15 | Alignement des lignes à dominante horizontale. Les signes + et coefficients textuels existants sont associés par proximité. Conditions de flèche conservées. Vérifier les schémas ramifiés et les lignes rapprochées. |
| 16 | Contrôle visuel en attente. Quatre essais de capture ont échoué avant affichage. Procédure ci-dessous. |
| 17–18 | Un anhydride est compté une fois par oxygène pontant, avec deux bandes IR indicatives. Ester et organomagnésien C–Mg–X distincts. Raccourcis de recherche dans la banque. MgBr⁻ libre ne suffit pas à reconnaître C–Mg–X. |
| 19 | Cycloalcanes simples non substitués, polyols et aminoalcools linéaires saturés. Chaîne numérotée. Les familles complexes restent hors périmètre. |
| 20–21 | Comparaison CIP des aryles carbonés simples avec duplicata de carbone. Indication des comparaisons bloquées. Vérification sur deux aryles en écriture aromatique et Kekulé. Décompte théorique avant symétrie, essais et doublons. Les règles CIP avancées restent partielles. |
| 22–23 | Association XYZ à la page entière avec vérification des éléments dans l’ordre et annulation. Permutations entre éléments identiques indétectables. Newman local et dièdre signé testés dans les deux sens de l’axe. |
| 24 | Fructose, psicose, sorbose et tagatose, séries D/L, anomères α/β. Projections et conversion inverse des orientations du modèle furanose. Pas de reconnaissance générale d’une projection libre dessinée. |
| 25 | Origine géométrique ou raison d’indétermination dans la fenêtre et le rapport de polarité. Estimation dépendante du modèle. |
| 26–28 | Sélection qualitative des formes, indices écartés, intermédiaires et reprises de parcours. Test à neuf formes avec branche. Au-delà de 240 atomes, sélectionner un fragment de 2 à 240 sites. Les coupures modifient les valences implicites. Les radicaux restent exclus de la mésomérie. |
| 29–30 | Deux demi-flèches complémentaires pour homolyse simple ou recombinaison. Contrôle du bilan, changements d’ordres, de charges et de radicaux. Cadrage des ancres. Les cascades radicalaires arbitraires restent hors domaine. |
| 31–32 | Rôles explicites par composante. Catalyseur et solvant exclus du bilan. Matrice éléments–charge et diagnostic des espèces absentes d’un côté. Limite de 25 espèces. |
| 33–34 | Comparaison des voies avec motifs et hypothèses. Sur 194 fiches locales, 58 équations ont passé le contrôle des éléments et de la charge avec les coefficients écrits. Les autres sont partielles ou non interprétées. Ce contrôle ne démontre ni mécanisme ni faisabilité. |
| 35–36 | Vue par carbone et par équivalence topologique jusqu’à 60 atomes. La symétrie du graphe ignore stéréochimie et dynamique. Fenêtres pédagogiques de ±0,4 ppm en ¹H et ±8 ppm en ¹³C. Exports distincts des estimations et des mesures. |
| 37–38 | Seuil, plafond et décompte des pics écartés. Choix par numéro de bloc JCAMP-DX autonome avec en-têtes propres, sans prise en charge universelle des fichiers imbriqués. Maximum de 100 000 points par bloc. Réduction par extrema pour le tracé seul. |
| 39 | Liens de corrélations 2D à deux identifiants stables, export CSV et alerte de site supprimé. La clé utilise le type d’expérience et les deux coordonnées exactes. |
| 40 | Hückel avec option oxygène carbonylé. Paramètres pédagogiques h = 1 et k = 1, soit αO = α + β et βCO = β. Pas de paramétrage universel des hétéroatomes. |
| 41–43 | Ordre zéro compatible avec concentration finale nulle. Ordres 1 et 2 imposés sur les valeurs positives, trois points minimum. En automatique, les modèles sont comparés sur les mêmes mesures utilisables. Incertitudes types par moindres carrés ordinaires avec variance constante et lecture inconnue unique. Export des lignes originales de cinétique et de leur inclusion. |
| 44–45 | Hypothèses et unités dans les outils de laboratoire. Nernst en activités. Domaines indiqués pour titrage, fractions et potentiel. Tests de conservation, dilution et continuité. |
| 46 | Homographie de quatre coins vers un carré de hauteur 1 000. Le calcul du rapport utilise l’axe rectifié. La photographie affichée garde ses pixels d’origine. Employer un axe parallèle à la migration de la plaque. |
| 47 | Étalonnage fourni par l’utilisateur, interpolation linéaire par morceaux sans extrapolation. Volume disponible sur un récipient vertical dans les limites renseignées. |
| 48–49 | Ancrages mobiles aux phases, interface, précipité et retour Dean–Stark. Cible absente signalée. Comparaison facultative des rodages par taille commune à la pièce. Les réducteurs à plusieurs tailles requièrent un contrôle manuel. |
| 50 | Tableau de conservation avant export, avec recommandation du projet natif. Test combiné des cartes atomiques, isotopes, charges, groupes, visibilité, flèches et texte au format natif, et des pertes sur SDF. Les limites RXN et CDXML demeurent. |

## Vérifications

**350 tests réussis, dont 19 nouveaux, sans échec ni test ignoré.**

Depuis la racine du dépôt avec Python 3 et Node 24, exécuter `python3 scripts/offline.py mimosa-v72.2.html` puis `node --test --test-isolation=none test/*.test.js`. Les contrôles spécifiques sont dans [chemistry722.test.js](../../test/chemistry722.test.js).

Pour reprendre les captures, exécuter `python3 test/visual722.py` sur une machine disposant de Chrome et Firefox. Le script crée une copie temporaire de l’autonome avec un carbone explicite et MgBr⁻, puis un aperçu SVG monochrome. Contrôler à 1366 × 768 et à 420 × 850 la charge, le raccourcissement des liaisons et le cadrage. Vérifier manuellement dans l’application le clic droit sur les sommets voisins, l’annulation et l’impression. Ici Chrome a quitté avec SIGTRAP et Firefox avec SIGSEGV. Aucun rendu réel de ces navigateurs n’a été validé.

## Repères scientifiques

- [Université du Nebraska · tables de spectroscopie](https://bionmr.unl.edu/courses/chem824/information/NMR%20Tables.pdf#page=333) pour les bandes d’anhydride.
- [Texas A&M · paramètres de Hückel](https://www.chem.tamu.edu/rgroup/hughbanks/courses/673/handouts/Huckel_Heteroatom_parameters.pdf) pour la convention des hétéroatomes. Le couplage unitaire est un choix de démonstration.
- [Victor Valley College · glucides](https://www.vvc.edu/sites/default/files/files/10.%20Carbohydrates%20for%20colored%20-%20revised%202012.pdf#page=13) pour la représentation du fructose.
