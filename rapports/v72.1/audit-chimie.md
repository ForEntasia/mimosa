# Mimosa v72.1 · Audit de la chimie

**Décision recommandée** — Commencer par les charges et les fichiers SDF. Une erreur de saisie peut changer la composition retenue pour un bilan. Une réexportation peut perdre le numéro de lot ou dissocier un sel. Ces écarts sont reproductibles sans interface graphique.

La revue porte sur la copie locale issue de la v72, avec le correctif v72.1. Elle couvre le dessin, les calculs, les mécanismes, le laboratoire, les représentations et les échanges de fichiers. Les 50 points ci-dessous associent un constat ou une proposition à un essai d’acceptation. Ils ne constituent pas une certification exhaustive. Le contrôle visuel sur écrans réels reste à faire.

- **R** indique une observation reproduite avec [le script de diagnostic](../../scripts/audit-chemistry.mjs). Lancer `node scripts/audit-chemistry.mjs` à la racine.
- **L** indique une limite ou un comportement identifié à la lecture du code. Certaines limites sont des choix de domaine légitimes.
- **P** indique une proposition à évaluer avec des utilisateurs, sans anomalie démontrée.

Les six premiers points visent les erreurs silencieuses. Les suivants visent le travail quotidien en PCSI, PC et PC*. Les priorités à l’intérieur de chaque section suivent l’ordre des lignes. Les chemins de modules sont relatifs à `dist/`.

## 1 · Fiabilité des données et des bilans

| Nº | Origine et constat | Modification et preuve attendue |
|---|---|---|
| 01 | R · `reactions.js` lit Fe3+ comme trois Fe de charge totale +1. Fe³⁺ et Fe^3+ donnent bien un Fe de charge +3. | Afficher un aperçu de la composition et proposer une correction en cas d’ambiguïté. Ne jamais convertir automatiquement O2− ou NH4+ en ions de charge −2 ou +4. |
| 02 | R · `formulaSpecies` lit 13CH4 comme 13 C et 52 H. Un nombre initial sert de multiplicateur. | Séparer coefficient, isotope et indice. Tester un méthane marqué, deux molécules d’eau et un hydrate dans le même éditeur. |
| 03 | R · `discovery.js` conserve le champ LOT lors de l’import en bibliothèque. Le trajet ordinaire `fromSdf → toSdf` de `formats.js` perd LOT=E-01. | Conserver les champs par enregistrement, y compris les valeurs multilignes. Sinon afficher avant l’import la liste de ce qui sera perdu. |
| 04 | R · `toSdf` transforme [Na+].[Cl-] en deux enregistrements. | Distinguer une fiche contenant plusieurs fragments et une collection. Vérifier qu’un sel reste une fiche et que deux fiches du même sel restent deux fiches. |
| 05 | R · Pour [13CH4], `model.analyze` donne 17,032 et `chemistry.detailedAnalysis` 17,0353548. Le premier utilise le nombre de masse entier. | Partager la même source de masses isotopiques. Indiquer grandeur, précision et valeur de repli dans l’inspecteur, le CSV et le rapport. Comparer les trois sorties. |
| 06 | R · `spatialCoordinates` projette tous les z à zéro si un seul atome n’a pas de coordonnées 3D. Le graphe original garde ses données. | Montrer le nombre de coordonnées absentes et identifier la vue plane. Vérifier que la rotation d’une vue partielle ne ressemble pas à une mesure 3D validée. |

## 2 · Dessin de structures et conventions graphiques

| Nº | Origine et constat | Modification et preuve attendue |
|---|---|---|
| 07 | R · `inspection.js` ne signale rien pour deux étiquettes de douze caractères sur les extrémités d’une liaison courte. | Détecter les intersections de textes, charges, doublets, traits et flèches. Surligner les deux étiquettes et proposer leur déplacement. |
| 08 | R · Le vérificateur classe les deux ions de NaCl comme atomes isolés. | Distinguer un contre-ion intentionnel d’un sommet oublié. Un carbone perdu doit rester signalé dans un dessin contenant du sel. |
| 09 | L · `model.js` attribue une valence implicite nulle aux éléments sans modèle détaillé. | Afficher « valence non évaluée » quand les règles manquent. Distinguer cette situation d’une valence vérifiée ou dépassée. |
| 10 | P · Visibilité individuelle introduite en v72.1. | Ajouter à l’inspecteur un choix collectif automatique, visible ou masqué. Sur une sélection C/O/N, ne modifier que les C, en une annulation. |
| 11 | P · Groupes condensés. | Orienter les abréviations selon le côté d’attache. Essayer MeO– et –OMe, puis BrMg– et –MgBr. La liaison doit arriver sur l’atome de greffe. |
| 12 | P · Atomes isolés, isotopiques et alias. | Montrer dans le menu pourquoi un symbole est protégé. Proposer séparément de rétablir l’élément sous un alias sans perdre l’isotope. |
| 13 | L · `cleanDrawing` ignore les composantes de plus de 250 atomes et préserve certains cycles. | Prévisualiser les zones laissées intactes et le motif. Vérifier qu’un nettoyage local ne change ni les stéréodescripteurs ni les ancres extérieures. |
| 14 | P · Cycles fusionnés et pontés. | Ajouter des gabarits de cycles spiro, pontés et fusionnés avec aperçu des conflits. Tester naphtalène, norbornane et une jonction spiro. |
| 15 | P · Mise en page de réaction. | Aligner les réactifs, signes plus, conditions et produits sur l’axe de la flèche. Tester une réaction à deux lignes avec coefficients et solvant. |
| 16 | P · Recette visuelle. | Capturer les mêmes pages sur Chrome et Firefox à 1366 × 768 et en fenêtre étroite. Vérifier la cible du clic, les charges, les liaisons raccourcies et le SVG imprimé en noir et blanc. |

## 3 · Analyse moléculaire et stéréochimie

| Nº | Origine et constat | Modification et preuve attendue |
|---|---|---|
| 17 | R · `functionalGroups` regroupe ester et anhydride. `infrared.js` reprend cette catégorie. | Distinguer les deux motifs et compter une fonction anhydride pour deux carbonyles reliés par O. Actualiser aussi l’IR et les filtres de réactions. |
| 18 | R · C[Mg]Br ne donne aucun groupe fonctionnel dans `chemistry.js`. | Indexer le motif C–Mg–X, puis relier les fiches de la banque correspondantes. Garder MgBr⁻ isolé hors de cette catégorie. |
| 19 | R · `systematicName` refuse le cyclohexane. L · Les chaînes doivent avoir une seule famille principale. | Étendre d’abord aux monocycliques simples puis aux composés multifonctionnels. Afficher la numérotation proposée et expliquer les refus. |
| 20 | L · `stereo.js` arrête certaines comparaisons CIP sur les liaisons aromatiques. | Identifier le premier ligand non résolu. Valider les configurations sur des centres portant plusieurs aryles, sous deux écritures du cycle. |
| 21 | L · `stereoisomers.js` borne l’énumération à 64 essais par défaut et refuse au-delà de 180 atomes. | Séparer nombre théorique, essais, formes distinctes et recherches incomplètes. Tester un composé méso et un cas dépassant la limite. |
| 22 | L · `extras.js` charge une seule géométrie XYZ sans connectivité. | Permettre l’association à un graphe existant après contrôle des éléments et de l’ordre. Détecter une permutation d’atomes et conserver les coordonnées originales. |
| 23 | L · `conformations.js` travaille sur une liaison simple hors cycle pour la rotation de torsion. | Relier la rotation dessinée à la projection de Newman et au dièdre signé. Vérifier que l’inversion de l’axe conserve la même géométrie. |
| 24 | L · `carbohydrates.js` cible les aldohexoses et les pyranoses. | Prendre en charge les cétoses et les furanoses avec aller-retour Fischer–Haworth. Tester les deux anomères et identifier le carbone anomérique. |
| 25 | L · `polarity.js` utilise selon les cas des coordonnées fournies ou une géométrie idéalisée. | Afficher la provenance à côté du résultat, y compris dans le rapport. Comparer deux conformères et garder « indéterminé » pour les cas hors domaine. |

## 4 · Mésomérie, mécanismes et réactions

| Nº | Origine et constat | Modification et preuve attendue |
|---|---|---|
| 26 | L · `simplifiedResonance` retient au plus huit formes en conservant les chemins depuis la forme 0. | Afficher le motif de sélection, les formes écartées et les intermédiaires nécessaires. Ne pas présenter le classement comme une population expérimentale. |
| 27 | L · `resonanceRoute` peut repasser par une forme ou reprendre à une bifurcation. | Marquer le numéro de reprise et garder les flèches d’équivalence entre lignes de quatre. Tester une séquence de neuf formes comportant une branche. |
| 28 | R · Une chaîne de 241 atomes renvoie la limite atoms. L · Les radicaux sont exclus du générateur. | Distinguer clairement « aucune autre forme », « calcul tronqué » et « hors domaine ». Proposer de limiter la recherche au fragment conjugué. |
| 29 | L · `mechanismStep` refuse les demi-flèches radicalaires. | Ajouter un bilan électron par électron. Vérifier une coupure homolytique, une recombinaison et une flèche orpheline invalide. |
| 30 | P · Correction d’une étape de mécanisme. | Montrer les liaisons créées ou rompues et les charges avant/après sur les mêmes atomes. Un clic sur l’erreur doit cadrer le site concerné. |
| 31 | L · `splitReactionDrawing` déduit les rôles de la position par rapport à la flèche. | Affecter explicitement réactif, produit, catalyseur ou solvant. Déplacer une condition de l’autre côté de la flèche sans changer le bilan. |
| 32 | L · `balance` accepte 25 espèces au maximum. | Prévisualiser la matrice éléments–charge et distinguer système impossible, ambigu ou hors limite. Donner le premier élément non conservé. |
| 33 | P · Comparaison des voies de `prediction.js`. | Pour chaque proposition, afficher hypothèses, motifs reconnus et informations manquantes. Montrer pourquoi deux voies restent concurrentes quand le milieu est inconnu. |
| 34 | P · Banque de réactions. | Distinguer bilan complet et schéma de transformation abrégé. Ajouter une vérification automatique des entrées annoncées comme équilibrées et afficher leurs références. |

## 5 · Spectres, orbitales et données expérimentales

| Nº | Origine et constat | Modification et preuve attendue |
|---|---|---|
| 35 | R · `physicalNmr` renvoie six lignes de carbone pour le benzène. Il s’agit d’un inventaire par atome. | Ajouter une vue par environnement équivalent. Relier la ligne commune aux six carbones et conserver la vue détaillée. Distinguer une coïncidence de déplacement d’une équivalence. |
| 36 | L · `nmrShift` emploie des règles locales pour estimer les déplacements. | Associer les prévisions à des intervalles et à leurs motifs. Séparer prédiction, mesure et attribution manuelle dans les exports. |
| 37 | L · `tracePeaks` garde les 30 pics les plus proéminents. | Indiquer le nombre de candidats écartés. Proposer un seuil et un plafond réglables. Essayer une trace de 40 pics avec bruit de fond. |
| 38 | L · `jcamp.js` cible les profils monoblocs et plafonne les points à 100 000. | Ajouter un sélecteur de bloc et distinguer signal brut et échantillonnage d’affichage. Vérifier les unités et l’aire avant et après réduction de l’affichage. |
| 39 | P · RMN 2D et `correlationPeaks`. | Relier chaque corrélation à deux sites du dessin. Conserver les attributions lors d’une renumérotation et avertir si un site est supprimé. |
| 40 | R · L’éthanal est refusé par `huckel`. L · Le modèle vise 2 à 24 carbones π neutres connectés. | Expliquer le refus sur l’atome hors modèle. Prévoir ensuite des paramètres documentés pour hétéroatomes. Conserver les niveaux de référence de l’éthène et du benzène. |
| 41 | R · `kineticStudy` rejette une concentration finale nulle même avec l’ordre zéro imposé. | Filtrer les points selon le domaine de chaque modèle. Tester (0,2), (1,1), (2,0) pour l’ordre zéro et expliquer l’exclusion du dernier point pour le logarithme. |
| 42 | L · `linearCalibration` fournit pente, résidus, R² et alerte d’extrapolation. | Ajouter les incertitudes sur la pente et la concentration interpolée. Comparer les résultats à un jeu de référence avec répétitions et points atypiques. |
| 43 | L · `workbench.js` borne les entrées de mesure et trie les abscisses. | Conserver l’ordre brut et les numéros de ligne en parallèle des données triées. Vérifier la réversibilité d’une exclusion et les virgules décimales françaises. |

## 6 · Solutions, laboratoire et diffusion

| Nº | Origine et constat | Modification et preuve attendue |
|---|---|---|
| 44 | L · `lab.js` utilise des approximations de solution idéale pour plusieurs outils. | Joindre le modèle, les unités, la température et les hypothèses au résultat copié. Distinguer concentration et activité dans le calcul de Nernst. |
| 45 | L · `solutionCurve` et les fractions de protonation utilisent des domaines bornés. | Montrer avant calcul les équilibres inclus et les bornes. Tester conservation des fractions, dilution et continuité autour d’une équivalence. |
| 46 | L · `migrationFromPhoto` projette sur un seul axe de migration. | Corriger facultativement la perspective par quatre coins. Comparer les rapports frontaux d’une même plaque photographiée de face et de biais. |
| 47 | L · `contents.js` découpe les liquides par hauteur graphique. | Garder le réglage qualitatif par défaut. Ajouter un volume uniquement pour un profil explicitement étalonné. À mi-hauteur, un erlenmeyer ne doit jamais être annoncé à mi-volume sans modèle. |
| 48 | L · `mountCallouts` ancre les légendes au récipient. | Permettre l’ancrage à la phase supérieure, à l’interface ou au précipité. Incliner l’ampoule et changer le niveau. Signaler une phase disparue. |
| 49 | L · Le retour du Dean–Stark est intégré au récepteur. Les raccords de `mounts.js` sont typés. | Rendre le trajet de retour identifiable et annotable. Ajouter une vérification facultative des tailles de rodage et distinguer taille inconnue et incompatibilité. |
| 50 | L · `formats.js` limite le CDXML aux objets pris en charge et refuse certains attributs. Les agents séparés RXN sont refusés. | Présenter un tableau de conservation par format avant export. Tester un même document avec numéros de correspondance, isotopes, charge, groupes repliés, visibilité de C, flèches et texte. Proposer l’enregistrement natif en complément. |

## Ordre de réalisation proposé

1. **Saisie et échange** — traiter 01 à 06 et 50. Constituer un corpus minimal avec sels, molécules marquées, propriétés SDF et coordonnées partielles. Exiger une conservation démontrée ou un avertissement précis.
2. **Confort du dessin** — traiter 07 à 16, 26 et 27. Mesurer les chevauchements, les actions nécessaires et la fidélité des exports.
3. **Interprétation chimique** — traiter 17 à 25 et 28 à 34. Exiger un contre-exemple et un cas hors domaine par nouvelle règle.
4. **Travaux pratiques et mesures** — traiter 35 à 49. Comparer les sorties numériques à des valeurs de référence, puis valider des planches imprimées.

Ces lots sont des propositions. La v73 prévue pour l’électricité reste inchangée. Référence pour la revue des conventions de dessin · [IUPAC, Graphical representation standards for chemical structure diagrams, 2008](https://publications.iupac.org/pac/pdf/2008/pdf/8002x0277.pdf).
