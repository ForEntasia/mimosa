# Orbital Studio 19.3 — Catalogue des montages

L’atelier propose 112 modèles modifiables. Chacun a un aperçu et une fiche dans le panneau **Modèles**.

## Emboîter, déplacer et détacher

1. Va dans **Chimie → Montages de chimie** et filtre les modèles avec « ballon bicol ». Insère **Ballon bicol et deux embouts**.
2. Déplace un embout ou le ballon. Les raccords emboîtés restent solidaires. Pour simuler le démontage, sélectionne l’embout puis clique sur **Détacher**.
3. Pour ajouter une nouvelle pièce, approche son raccord d’un col libre. Tu peux aussi cliquer d’abord sur le raccord fixe, puis sur celui de la pièce à déplacer. Le logiciel oriente et place la seconde pièce.

Un trajet est toujours dessiné pour les connexions électriques, les tuyaux et les rayons qui doivent relier des bornes éloignées. Les montages sont des schémas pédagogiques. L’outil vérifie les types de bornes et la cohérence de l’assemblage graphique. Il ne valide pas les dimensions réelles des rodages, les alimentations ou le bon fonctionnement d’un montage expérimental.

Les schémas d’ALI montrent le trajet des signaux. Les alimentations et les protections usuelles ne figurent pas toujours sur le dessin. Les relations données utilisent les hypothèses indiquées dans chaque fiche, généralement le modèle idéal en régime linéaire.

## Chimie


### Verrerie et contenants


#### Titrage à la burette

La burette délivre un volume de solution titrante au récipient contenant le prélèvement.

À l’équivalence d’un titrage 1:1, c₁V₁=c₂V₂.

Adapte le calcul aux coefficients de la réaction.

#### Titrage pH-métrique

Suis le pH en fonction du volume ajouté.

L’équivalence est estimée à partir du saut de pH ou de la dérivée de la courbe.

La sonde doit mesurer une solution homogène.

#### Suivi conductimétrique

La cellule mesure une conductance liée à la composition ionique.

La conductivité se déduit de la conductance et de la constante de cellule.

La température et l’agitation peuvent influer sur le suivi.

### Préparation et chauffage


#### Chauffage à reflux

Les vapeurs montent vers le réfrigérant, se condensent et retombent dans le ballon.

L’eau traverse la gaine de refroidissement du raccord bas vers le raccord haut.

Le dessin distingue le rodage emboîté du circuit d’eau.

#### Distillation simple

Les vapeurs atteignent la tête, puis sont condensées avant d’être recueillies.

Récolte la fraction distillée dans le récipient prévu.

Le rendement de séparation dépend de l’équilibre liquide–vapeur.

#### Distillation fractionnée

La colonne favorise les échanges liquide–vapeur avant la collecte du distillat.

Une colonne fournit plusieurs étages de séparation dans le modèle.

Le schéma représente les rodages entre la colonne, le ballon et la tête.

#### Extraction liquide-liquide

Les solutés se répartissent entre deux phases non miscibles.

Le coefficient de partage relie les concentrations dans les phases à l’équilibre.

L’ordre des couches dépend de leurs densités.

#### Extraction Soxhlet

Le solvant se recycle au travers de l’échantillon solide.

La chambre d’extraction se vide périodiquement vers le ballon.

Le montage est représenté de manière schématique.

#### Chaîne HPLC–UV

Une pompe alimente le système de séparation et un détecteur mesure le signal UV à la sortie.

Le chromatogramme représente la réponse du détecteur en fonction du temps.

La présence d’un pic ne suffit pas à identifier un composé sans référence.

### Séparation et synthèse


#### Filtration sur Büchner

La dépression aide le liquide à traverser le filtre.

Le précipité est retenu sur le filtre et le filtrat gagne la fiole à vide.

Le raccord Büchner–fiole est emboîté ; la pompe est reliée par une ligne de vide.

#### Chromatographie sur colonne

Les espèces migrent différemment selon leurs interactions avec les phases.

Les fractions sont recueillies successivement à la sortie.

Les conditions d’élution influencent la séparation.

### Équipement et sécurité


#### Chaîne GC–MS

La chromatographie gazeuse sépare les espèces et la spectrométrie de masse analyse la réponse de chaque fraction.

Interprète ensemble les temps de rétention et les spectres de masse.

Les lignes distinguent le gaz, l’échantillon et le vide.

### Mesure et électrochimie


#### Cellule à trois électrodes

Le potentiostat contrôle le potentiel de travail par rapport à la référence.

Le courant passe via la contre-électrode dans le modèle usuel.

La référence sert à mesurer le potentiel et ne devrait pas débiter un courant important.

#### Cuve d’électrophorèse

Un champ électrique entraîne la migration des espèces chargées.

Les distances sur le gel se comparent avec des marqueurs.

Les polarités et conditions dépendent de l’échantillon et du gel.

### Assemblages de verrerie


#### Ballon bicol et deux embouts

Les deux cols sont deux raccords indépendants. Emboîte un bouchon sur le col vertical et un adaptateur sur le col latéral.

Après pose, les raccords se déplacent et pivotent avec le ballon.

Utilise Détacher après avoir sélectionné un embout pour le remplacer sans déplacer le deuxième. Les tailles réelles de rodage ne sont pas modélisées.

#### Ballon tricol, réfrigérant et deux prises

Les trois cols reçoivent chacun une pièce. Le réfrigérant, l’adaptateur et le septum restent emboîtés au ballon.

Les raccords de refroidissement du réfrigérant sont des ports de tuyaux, distincts des trois rodages.

Les appareils gardent leur orientation et leur géométrie propres. Aucun circuit d’eau n’est ajouté automatiquement.

#### Reflux avec ampoule d’addition

Le col principal reçoit le réfrigérant et le second col accueille l’ampoule d’addition via un coude.

Le coude transforme un raccord latéral en raccord vertical. L’ampoule conserve son orientation.

L’orientation dessinée de l’ampoule compte. Pour une représentation de paillasse, garde l’ampoule verticale.

#### Rodage, allonge et bouchon démontables

Une allonge prolonge le col du ballon et reçoit un bouchon indépendant.

L’assemblage est une chaîne de deux raccords. Glisser l’une des pièces déplace l’ensemble.

Ce modèle sert à comprendre le placement et le détachement des pièces.

### Techniques de laboratoire


#### Filtration gravitaire

Le papier retient les particules, tandis que le liquide traverse l’entonnoir sous gravité.

Le récipient recueille le filtrat. Le solide retenu reste sur le papier.

Les pièces peuvent être superposées visuellement sans créer de liaison électrique ni de tuyau.

#### Préparation d’une dilution en fiole jaugée

Prélève un volume de solution mère et ajuste le volume final dans une fiole jaugée.

Pour le même soluté, C_mère V_prélevé = C_fille V_final.

Le trait de jauge sert à lire le volume final ; le modèle ne représente pas un montage continu de tuyaux.

#### Séparation centrifuge et prélèvement

La centrifugation sépare un culot du surnageant. La micropipette sert à transférer une fraction de ce dernier.

Le choix de la force centrifuge dépend du rayon du rotor et de la vitesse angulaire.

Les réglages et l’équilibrage dépendent de l’appareil et des tubes utilisés.

#### Extraction avec montage sous vide et garde

Le flacon intermédiaire sépare le circuit d’aspiration du liquide collecté.

La différence de pression accélère la filtration par rapport au montage gravitaire.

Le Büchner est emboîté sur la fiole et les lignes de vide sont des tuyaux indépendants.

### Mesures de laboratoire


#### Calorimétrie avec sonde

Un capteur suit la température pendant l’échange de chaleur.

Pour un système de capacité C dans un modèle sans pertes, Q = CΔT.

En pratique, la capacité du récipient et les pertes thermiques peuvent intervenir dans le bilan.

### Analyse instrumentale


#### Spectrophotométrie UV-visible par comparaison

Le blanc établit la référence. La mesure de l’échantillon donne l’absorbance à la longueur d’onde choisie.

A = log₁₀(I₀/I) ; dans le domaine de Beer–Lambert, A = εℓc.

Les récipients et instruments montrent les étapes de mesure, sans ligne de transfert imposée.

## Physique


### Électricité


#### Diviseur de tension

Mesure la fraction de tension aux bornes de R₂.

uₛ/E=R₂/(R₁+R₂) à vide.

Une charge en parallèle change la résistance équivalente de la branche basse.

#### Circuit RLC série

Étudie l’intensité et le déphasage dans une boucle RLC.

ω₀=1/√(LC).

Les pertes déterminent la hauteur du pic de courant en régime sinusoïdal.

#### Filtre RC passe-bas

Le condensateur est placé en dérivation sur la sortie.

H(p)=1/(1+pRC).

Le voltmètre indique uₛ. L’impédance de la charge doit être grande devant celle du filtre dans le modèle usuel.

#### Montage inverseur à ALI

Une résistance d’entrée et une résistance de retour fixent le gain.

uₛ/uₑ=−R₂/R₁.

L’entrée + est à la masse et le régime linéaire exige une sortie non saturée.

#### Champ magnétique d’un solénoïde

Mesure le champ avec une sonde Hall.

Au centre d’un solénoïde long idéal, B≈μ₀nI.

La formule néglige les effets de bord.

#### Pont de Wheatstone

Compare quatre résistances avec un voltmètre sur les points milieux.

À l’équilibre, les deux rapports des bras sont égaux.

L’indication du voltmètre est alors nulle.

#### Moteur et transmission

Relie un moteur à un capteur de mouvement.

Dans un modèle simple, la force contre-électromotrice est proportionnelle à la vitesse.

Le codeur fournit une indication liée à l’angle, dont on peut déduire une vitesse.

### Mécanique


#### Masse–ressort–amortisseur

Modélise une masse reliée au support par un ressort et un amortisseur.

mẍ+αẋ+kx=0 en régime libre.

Identifie la position d’équilibre avant d’écrire l’équation.

#### Mesure de position sur un rail

Le capteur mesure la position du mobile et l’acquisition l’enregistre.

La vitesse s’obtient par dérivation temporelle de x(t).

Une différentiation numérique amplifie le bruit.

#### Oscillateur mécanique vertical

La masse se déplace verticalement. Le poids change la position d’équilibre sans changer la raideur du ressort.

Autour de l’équilibre, ω₀=√(k/m) si le ressort est linéaire et sans frottements.

Pour l’équation en déplacement relatif, mesure l’élongation depuis l’équilibre chargé.

#### Oscillateur mécanique forcé et amorti

Une force variable excite une masse reliée au bâti par un ressort et un amortisseur.

mẍ + αẋ + kx = F(t).

La résonance du déplacement dépend de l’amortissement, contrairement à la pulsation propre non amortie √(k/m).

#### Machine d’Atwood

Deux masses sont reliées par un fil passant sur une poulie. La longueur du fil impose des accélérations de même norme.

Si la poulie et le fil sont idéaux, |a|=g|m₂−m₁|/(m₁+m₂).

Fais un bilan des forces sur chacune des masses. Une poulie inertielle peut avoir deux tensions différentes.

#### Plan incliné avec traction

Le solide repose sur un plan incliné. Décompose le poids dans la direction du plan et sa normale.

Composante tangentielle de norme mg sin α ; composante normale de norme mg cos α.

Les vecteurs sont des annotations à orienter selon le problème. La réaction comprend une composante tangentielle s’il y a frottement.

#### Pendule simple et repère de mesure

La tension du fil est radiale ; la composante tangentielle du poids ramène la masse vers l’équilibre.

Pour petites oscillations, T≈2π√(ℓ/g).

La période dépend de l’amplitude lorsque l’approximation sin θ≈θ cesse d’être valable.

#### Pour un levier en équilibre

Pour un solide en équilibre, la résultante des forces et la somme de leurs moments s’annulent.

Pour deux forces perpendiculaires au levier et des sens de moments opposés, F₁d₁=F₂d₂.

Le bras de levier est la distance à la droite d’action de la force, pas toujours la distance au point d’application.

### Optique


#### Banc avec lentille

Observe une image sur l’écran après traversée de la lentille.

La mise au point se produit dans le plan de l’image réelle.

Déplace l’écran pour chercher la netteté. Les lignes montrent l’axe, pas les rayons principaux.

#### Diffraction par une fente

Projette la figure de diffraction sur l’écran.

Premier minimum θ avec a sin θ=λ.

Pour petits angles, la largeur de la tache centrale sur un écran distant de D vaut environ 2Dλ/a.

#### Banc avec séparatrice et détection

La séparatrice envoie la lumière dans deux branches.

Les intensités transmises et réfléchies dépendent de la séparatrice.

Le détecteur change un signal optique en signal exploitable électriquement.

#### Doublet de lentilles sur banc

La première image joue le rôle d’objet pour la seconde lentille.

Applique la relation de conjugaison à chaque lentille avec des distances algébriques.

La ligne représente l’axe du banc. Pour un tracé de rayons, ajoute les foyers et construis les rayons principaux.

#### Lunette afocale

Le foyer image de l’objectif coïncide avec le foyer objet de l’oculaire. Un faisceau incident parallèle ressort parallèle.

Pour une lunette de Kepler idéale, G = −f_objectif/f_oculaire.

Le signe négatif correspond à l’image renversée. Les distances du schéma sont réglables et ne représentent pas une valeur mesurée.

#### Montage de Young à deux fentes

Les deux fentes éclairées par la même source contribuent aux interférences sur l’écran.

Pour petits angles et écran lointain, interfrange i≈λD/a.

a est l’écartement des fentes et D la distance fentes–écran. La diffraction d’une fente détermine l’enveloppe.

#### Interféromètre de Michelson

La séparatrice crée deux bras, qui reviennent après réflexion sur les miroirs et interfèrent à la sortie.

Un déplacement axial d’un miroir de δℓ modifie le chemin aller-retour du bras de 2δℓ.

Le dessin est topologique. Un seul trait représente les chemins aller et retour superposés dans chaque bras.

#### Polariseurs et loi de Malus

Le premier polariseur prépare la polarisation. L’analyseur transmet la composante projetée sur son axe.

I = I₀ cos² θ pour une lumière incidente polarisée et un analyseur idéal.

I₀ désigne ici l’intensité avant l’analyseur, donc après le premier polariseur.

#### Réseau et mesure de longueur d’onde

Un réseau sépare les directions des ordres diffractés.

À incidence normale dans l’air, d sin θ_m = mλ.

Le pas d est l’inverse du nombre de traits par unité de longueur. La direction de chaque ordre doit être mesurée.

### Fluides


#### Boucle hydraulique

Repère le réservoir, la pompe, la vanne et le manomètre.

En régime permanent et en série, le débit est commun aux éléments.

Le manomètre idéal indique la pression à la prise de mesure. Le dessin est schématique.

#### Venturi avec deux prises de pression

Une différence de pression accompagne la variation de vitesse entre sections.

Dans le modèle stationnaire incompressible idéal, Av est constant et p + ρv²/2 + ρgz se conserve le long d’une ligne de courant.

Pour un débitmètre, place réellement les prises dans deux sections d’aires distinctes. Les pertes de charge modifient la relation.

#### Pitot statique et pression totale

À l’orifice d’arrêt, la vitesse locale devient nulle et la pression correspond à la pression totale dans le modèle idéal.

p_totale − p_statique ≈ ρv²/2 à même altitude, pour un écoulement incompressible sans pertes.

Le montage montre la mesure de pression totale ; une prise statique indépendante est nécessaire pour la différence.

### Annotations


#### Chaîne de traitement

Suis la mesure du capteur jusqu’à l’acquisition.

Pour des blocs linéaires en cascade, les fonctions de transfert se multiplient.

Le filtre sélectionne une bande de fréquences avant l’enregistrement.

### Thermique et laboratoire


#### Distillation de laboratoire

Sépare des composés par vaporisation suivie de condensation.

La tête de distillation amène les vapeurs au réfrigérant.

La distillation ne garantit pas une séparation idéale lorsque les compositions et équilibres de phase la limitent.

#### Chaîne thermique

Représente un échange traversant une résistance thermique.

Dans le modèle stationnaire, Φ=ΔT/Rth.

Repère quel milieu impose la température et où celle-ci est mesurée.

#### Conduction et mesure thermique

Suit le flux entre une source et un dissipateur avec un point de mesure.

En régime stationnaire unidimensionnel, Φ=ΔT/Rth.

La résistance de contact peut être importante.

### Capteurs et mesures


#### Mesure de vitesse du son

Mesure le retard entre émission et réception.

c≈d/Δt une fois les délais instrumentaux pris en compte.

La distance entre transducteurs doit correspondre au trajet acoustique utile.

### Ondes et acoustique


#### Tube de Kundt

Explore une onde stationnaire dans un conduit.

Deux nœuds consécutifs de la même grandeur sont espacés de λ/2.

Vérifie si le capteur répond à la pression ou au déplacement de l’air.

#### Temps de vol ultrasonore en aller-retour

On repère le retard de l’écho après un court signal émis.

Pour un aller-retour rectiligne, d ≈ cΔt/2.

La vitesse c dépend du milieu et de sa température. Si l’émetteur et le récepteur sont séparés, corrige la géométrie des trajets.

#### Deux modes d’une corde vibrante

Une corde tendue présente des modes propres. Leur forme dépend des conditions aux extrémités.

Pour une longueur L fixée aux deux extrémités, f_n=n v/(2L), avec v=√(T/μ).

Le dessin comporte une excitation d’une extrémité. Les conditions aux limites exactes déterminent les fréquences observées.

### Électromagnétisme


#### Induction et spire

Déplace l’aimant pour faire varier le flux magnétique traversant la spire.

e=−dΦ/dt pour le flux total lié à la spire.

Un aimant fixe devant une spire fixe ne produit pas de f.é.m. d’induction durable.

#### Mesure de champ avec bobines de Helmholtz

Deux bobines coaxiales identiques créent un champ presque uniforme autour du centre si leur séparation égale leur rayon.

Au centre, B = (4/5)^(3/2) μ₀NI/R pour deux bobines idéales à N spires chacune.

Les courants doivent engendrer des champs de même sens. Mesure la composante axiale avec la sonde.

#### Condensateur plan et champ uniforme

Les deux armatures créent approximativement un champ uniforme loin des bords.

Dans l’air et à l’approximation de plaques larges, E≈U/d et C≈ε₀S/d.

La direction du champ va de la plaque au potentiel le plus élevé vers celle au potentiel le plus bas.

### Amplificateurs opérationnels


#### ALI · inverseur

Amplifie le signal avec inversion de signe. R₂ ramène une fraction de la sortie vers l’entrée inverseuse.

uₛ/uₑ = −R₂/R₁.

En régime linéaire idéal, V₋ ≈ V₊ = 0 et les courants d’entrée sont nuls. Le modèle cesse de s’appliquer quand la sortie sature.

#### ALI · non-inverseur

Conserve le signe du signal. Le diviseur R₂–R₁ applique une fraction de la sortie à l’entrée −.

uₛ/uₑ = 1 + R₂/R₁.

La source attaque directement l’entrée +. La tension de sortie disponible dépend de l’alimentation.

#### ALI · suiveur de tension

Isole la source de la charge. L’entrée du suiveur prélève très peu de courant.

uₛ ≈ uₑ.

La sortie et l’entrée − sont sur un même nœud. Un composant réel limite le courant de sortie et la plage de tensions admissibles.

#### ALI · sommateur inverseur

Combine deux voies en pondérant chaque entrée par sa résistance.

uₛ = −Rf × (u₁/R₁ + u₂/R₂).

Applique la loi des nœuds à l’entrée −, qui est au potentiel de masse virtuelle.

#### ALI · soustracteur / amplificateur différentiel

Amplifie la différence entre les entrées. Le diviseur R₃–R₄ fixe la tension de l’entrée +.

Si R₂/R₁ = R₄/R₃ = k, alors uₛ = k(u₂ − u₁).

L’appariement des rapports de résistances détermine en grande partie le rejet du mode commun.

#### ALI · intégrateur inverseur

Le courant imposé par uₑ et R charge le condensateur de contre-réaction.

duₛ/dt = −uₑ/(RC), avec une condition initiale sur uₛ.

Une composante continue fait dériver un intégrateur idéal jusqu’à la saturation.

#### ALI · intégrateur pratique

Rf en parallèle sur C limite le gain continu et réduit la dérive.

H(p) = −(Rf/R)/(1 + pRfC). Le comportement intégrateur apparaît pour |pRfC| ≫ 1.

À basse fréquence, le montage se comporte comme un inverseur de gain −Rf/R.

#### ALI · dérivateur inverseur

Le courant du condensateur d’entrée est proportionnel à la dérivée de uₑ.

uₛ = −RC duₑ/dt.

Le gain idéal augmente avec la fréquence. Le montage accentue le bruit et sert surtout de modèle de cours.

#### ALI · dérivateur compensé

R₁ et Cf limitent le gain aux fréquences élevées, où un dérivateur idéal amplifie fortement le bruit.

H(p) = −Rf C₁ p / [(1+pR₁C₁)(1+pRfCf)].

Le comportement dérivateur est obtenu en dessous des deux pulsations de coupure du modèle.

#### ALI · transimpédance pour photodiode

Convertit un courant injecté dans l’entrée inverseuse en tension. Le photocourant traverse Rf.

uₛ = −Rf Iph pour Iph compté entrant dans le nœud −.

La capacité de la photodiode affecte la bande passante. Le signe exact dépend de la convention de courant et de la polarité.

#### ALI · transimpédance compensée

Cf limite le gain de transimpédance aux hautes fréquences.

Zt(p) = uₛ/Iph ≈ −Rf/(1 + pRfCf) dans le modèle idéal.

Le choix réel de Cf dépend des capacités d’entrée, de la photodiode et du produit gain-bande de l’ALI.

#### ALI · comparateur non-inverseur

Compare uₑ à une référence en boucle ouverte.

uₛ ≈ +Vsat si uₑ > Vref, et −Vsat si uₑ < Vref, pour saturations symétriques.

Le modèle de masse virtuelle ne s’applique pas au comparateur en boucle ouverte.

#### ALI · comparateur inverseur

Compare uₑ à une référence tout en inversant le sens de commutation.

uₛ ≈ +Vsat si uₑ < Vref, et −Vsat si uₑ > Vref.

Une petite variation autour du seuil peut faire basculer la sortie plusieurs fois si le signal est bruité.

#### ALI · Schmitt inverseur

La contre-réaction positive sur l’entrée + crée deux seuils selon l’état de la sortie.

Pour des saturations ±Vsat, seuils ±Vsat Rg/(Rg+Rf).

Au seuil haut la sortie descend ; au seuil bas elle monte. La largeur de la boucle est la différence entre les deux seuils.

#### ALI · Schmitt non-inverseur

Le signal et la sortie se combinent sur l’entrée + ; l’entrée − est référencée à zéro.

Pour des saturations ±Vsat, les seuils en entrée sont ±(R₁/R₂)Vsat.

Pour tracer l’hystérésis, calcule d’abord V₊ dans chacun des deux états de sortie.

#### ALI · filtre actif passe-bas du 1er ordre

L’impédance R₂ en parallèle avec C baisse quand la fréquence augmente.

H(p) = −(R₂/R₁)/(1 + pR₂C) ; f_c = 1/(2πR₂C).

Le gain continu est négatif. Au-delà de la coupure, la pente asymptotique vaut −20 dB/décade.

#### ALI · filtre actif passe-haut du 1er ordre

Le condensateur en série avec R₁ bloque la composante continue.

H(p) = −(R₂/R₁) × pR₁C/(1+pR₁C).

Le gain du plateau haute fréquence est −R₂/R₁ dans le domaine où l’ALI reste linéaire.

#### ALI · filtre actif passe-bande

Le condensateur C₁ atténue les basses fréquences et C₂ atténue les hautes.

H(p) = −pR₂C₁ / [(1+pR₁C₁)(1+pR₂C₂)].

Un plateau intermédiaire apparaît surtout lorsque les deux pulsations caractéristiques sont suffisamment séparées.

#### ALI · Sallen–Key passe-bas, gain unité

R₁ et R₂ sont en série. C₁ relie leur jonction à la sortie et C₂ relie l’entrée + à la masse.

Pour R₁ = R₂ = R et C₁ = C₂ = C, f₀ = 1/(2πRC) et Q = 1/2.

Cette valeur de Q n’est pas celle d’une réponse Butterworth du second ordre.

#### ALI · Sallen–Key passe-haut, gain unité

Les deux condensateurs sont en série. Les résistances ramènent la sortie et la masse aux points du réseau.

Pour R₁ = R₂ = R et C₁ = C₂ = C, f₀ = 1/(2πRC) et Q = 1/2.

À basse fréquence, la pente asymptotique est de +40 dB/décade en gain.

#### ALI · redresseur de précision monoalternance

La diode est incluse dans la boucle et le signal est repris après la diode.

Pour une charge reliée à la masse et un modèle idéal, uₛ ≈ max(0,uₑ).

Quand D est bloquée, l’ALI peut saturer. Le temps de récupération peut déformer le signal près de zéro.

#### ALI · source de courant à charge flottante

L’ALI impose uₑ aux bornes de Rs. Le même courant traverse Rs et la charge connectée dans la boucle.

I_charge = uₑ/Rs, compté de la sortie vers l’entrée −.

La charge est flottante. La sortie doit pouvoir fournir le courant et la tension nécessaires.

#### ALI · oscillateur à pont de Wien

Le réseau RC de Wien fournit une rétroaction sélective sans déphasage à sa fréquence centrale.

Pour des R et C appariés, f₀ = 1/(2πRC). Le pont atténue alors d’un facteur 3.

Le gain en boucle fermée doit dépasser légèrement 3 au démarrage puis être stabilisé près de 3 pour limiter la distorsion.

#### ALI · oscillateur à relaxation RC

Le condensateur se charge vers la saturation courante de la sortie. Le Schmitt interne impose le basculement aux deux seuils.

Pour des saturations ±Vsat, T = 2RC ln((1+β)/(1−β)), avec β = Rg/(Rg+Rf).

La sortie est carrée et la tension du condensateur est faite de portions exponentielles.

#### ALI · amplificateur d’instrumentation à trois étages

Les deux premiers ALI reçoivent directement les signaux. Le troisième soustrait leurs sorties.

uₛ = (R₂/R₁)(1+2R/Rg)(u₂−u₁) avec deux résistances de retour identiques et des rapports appariés au soustracteur.

Le mode commun doit rester dans la plage admissible des entrées. L’appariement du dernier étage est essentiel.

#### ALI · déphaseur passe-tout du 1er ordre

Le signal direct est retranché à deux fois sa version filtrée par RC.

H(p)=(1−pRC)/(1+pRC). Sur l’axe fréquentiel, le module vaut 1 et la phase vaut −2 arctan(ωRC).

Les deux résistances de l’entrée inverseuse sont égales. À ω=1/(RC), le déphasage vaut −90°.

#### ALI · correcteur proportionnel–intégral inverseur

La branche de retour série Rp–Ci combine un terme proportionnel et un terme intégral.

H(p)=−Rp/Rin − 1/(pRinCi).

Une saturation prolongée rend le modèle linéaire inapplicable. Ce schéma ne comporte pas de dispositif anti-emballement intégral.

#### ALI · correcteur proportionnel–dérivé inverseur

Le courant d’entrée est la somme des courants résistif et capacitif.

H(p)=−Rf/Rin − pRfCd.

Le terme dérivé idéal amplifie le bruit. En pratique son gain est limité aux hautes fréquences.

### Circuits et filtres passifs


#### Filtre RC passe-haut

Le premier dipôle est en série avec l’entrée ; la sortie est prélevée aux bornes du second, relié à la masse.

H(p)=pRC/(1+pRC).

Le condensateur bloque le continu. La sortie se prend sur R.

#### Filtre RL passe-bas, sortie sur R

Le premier dipôle est en série avec l’entrée ; la sortie est prélevée aux bornes du second, relié à la masse.

H(p)=R/(R+pL) ; f_c=R/(2πL).

La résistance de la bobine réelle modifie le plateau et la constante de temps.

#### Filtre RL passe-haut, sortie sur L

Le premier dipôle est en série avec l’entrée ; la sortie est prélevée aux bornes du second, relié à la masse.

H(p)=pL/(R+pL).

À basse fréquence la tension sur L tend vers zéro.

#### Diviseur capacitif idéal

Le premier dipôle est en série avec l’entrée ; la sortie est prélevée aux bornes du second, relié à la masse.

H=C₁/(C₁+C₂), où C₁ est en série côté entrée.

Valable pour une sortie non chargée et en régime variable. Identifie séparément les deux condensateurs.

#### Charge et décharge d’un condensateur

Fermer K relie la source au réseau RC. La tension du condensateur reste continue à la commutation.

uC(t)=E+[uC(0)−E] exp(−t/RC) pendant la charge à source constante.

Pour étudier la décharge, la source est remplacée par un court-circuit dans le modèle de calcul. Ouvrir K dans ce dessin isole le condensateur.

#### Courant dans un RL série

La bobine s’oppose aux variations rapides de courant.

Pour i(0)=0 après fermeture, i(t)=(E/R)[1−exp(−tR/L)].

L’ouverture d’une boucle inductive réelle peut entraîner une surtension. Le schéma représente l’étude après fermeture.

#### RLC série passe-bande, sortie sur R

Prélève la tension sur R ; la sortie est proportionnelle au courant dans la branche série.

H(p)=pRC/(1+pRC+p²LC), avec ω₀=1/√(LC).

Près de la résonance, les réactances se compensent. Inclure la résistance de source si elle intervient.

#### RLC série passe-bas, sortie sur C

La sortie se prend aux bornes du condensateur. Le réseau est du second ordre.

H(p)=1/(1+pRC+p²LC).

Un pic en tension n’est pas garanti. Son existence dépend de l’amortissement, donc du facteur de qualité.

#### RLC série passe-haut, sortie sur L

La sortie se prend aux bornes de la bobine.

H(p)=p²LC/(1+pRC+p²LC).

À basse fréquence, le gain tend vers zéro en ω² dans le modèle idéal.

#### Réjecteur série LC en dérivation

La branche LC série dérive le signal vers la masse près de sa résonance.

H(p)=(1+p²LC)/(1+pRC+p²LC) dans le modèle idéal.

Les pertes de la bobine rendent la réjection finie en pratique.

### Diodes et alimentation


#### Redressement simple alternance

La diode sélectionne les alternances compatibles avec sa polarité.

Dans le modèle de diode idéale, uₛ = max(0,uₑ).

Avec une diode réelle, la tension directe réduit la sortie en conduction.

#### Pont de Graetz à quatre diodes

Deux diodes conduisent pendant chaque alternance, en gardant le courant de charge dans le même sens.

Pour des diodes idéales, u_charge = |u_AB|.

Les deux entrées AC constituent les bornes d’une source flottante sur ce schéma. Les chutes directes s’additionnent sur les deux diodes actives.

#### Redresseur avec condensateur de lissage

Le condensateur se recharge lorsque la diode conduit, puis alimente la charge entre les crêtes.

Pour une faible ondulation, ΔU ≈ I_charge Δt/C.

Δt est l’intervalle entre deux recharges. Il dépend du type de redressement.

#### Écrêteur Zener en polarisation inverse

Rs limite le courant. La Zener dérive le courant excédentaire lorsque la tension du nœud atteint sa tension inverse.

uₛ ≈ VZ lorsque la Zener conduit dans son domaine utile.

Vérifie la polarité. En dessous du seuil de conduction, la sortie dépend du diviseur formé par Rs et la charge.

### Transistors


#### Émetteur suiveur NPN

L’entrée attaque la base, la sortie est prise sur l’émetteur. Le collecteur est relié à l’alimentation.

En conduction et dans le modèle simplifié, uE ≈ uB − VBE.

VBE dépend du courant et de la température. L’approximation ne s’applique plus en coupure ou lorsque la marge de fonctionnement disparaît.

#### Émetteur commun NPN

Une hausse du courant de base augmente le courant de collecteur et abaisse sa tension.

En petit signal autour du point de repos, le gain de tension est inverseur.

Le schéma représente la topologie. La polarisation et le niveau continu de la source doivent fixer un point de repos adapté.

#### MOSFET en interrupteur côté masse

La grille commande une branche de charge connectée entre l’alimentation et le drain.

Quand Q est suffisamment passant, uD devient faible ; en coupure uD remonte vers l’alimentation.

Le seuil VGS(th) ne garantit pas une faible résistance à l’état passant. Le type de charge détermine les protections additionnelles.

### Mesures électriques


#### Mesure quatre fils (Kelvin)

Deux fils imposent le courant. Deux fils de mesure prennent la tension au plus près de la résistance.

Rx = V/I si le voltmètre prélève un courant négligeable.

La mesure de tension évite d’inclure la chute dans les fils de puissance.

#### Mesure I–V d’une diode

L’ampèremètre est en série et le voltmètre est branché aux deux bornes de la diode.

Les couples mesurés (U, I) permettent de tracer la caractéristique.

Rp protège l’élément en limitant le courant. L’ampèremètre et le voltmètre ont des impédances non idéales.

#### Charge et mesure au potentiomètre

Le curseur fournit une fraction réglable de la tension appliquée aux extrémités de la piste.

À vide, u_curseur = E R_bas/(R_bas + R_haut).

Une charge de résistance finie réduit la tension à certains réglages et modifie la loi de variation.

### Thermique


#### Refroidissement de Newton

Un objet isotherme échange de la chaleur avec un environnement maintenu à température constante.

T(t)−Text = [T(0)−Text] exp(−t/(Rth Cth)) si Rth et Cth sont constants.

Ce modèle à capacité concentrée suppose des gradients internes négligeables.

#### Paroi plane et deux résistances thermiques

En régime stationnaire unidimensionnel, le même flux traverse successivement les couches.

Φ = (T₁−T₂)/ΣRth ; pour une couche plane de section S, Rth=e/(λS).

Les températures intermédiaires se déduisent de chaque chute ΦRth.

## Références de cours et d’application

- [Texas Instruments — AN-20, An Applications Guide for Op Amps](https://www.ti.com/lit/an/snoa621c/snoa621c.pdf)
- [Texas Instruments — Handbook of Operational Amplifier Applications](https://www.ti.com/lit/an/sboa092b/sboa092b.pdf)
- [OpenStax — The Michelson Interferometer](https://openstax.org/books/university-physics-volume-3/pages/3-5-the-michelson-interferometer)

## Vérifications

Les 103 tests automatisés passent. Ils valident les 112 montages, les ports utilisés par les modèles ALI, la conservation de deux embouts indépendants, les déplacements et rotations de l’assemblage et le détachement d’une pièce. Les exports SVG du ballon bicol et de l’ALI inverseur ont été inspectés après rasterisation. Les parcours d’interface ont été testés dans un DOM simulé et les fichiers OpenDocument ont été contrôlés par lecture de leur contenu. Un essai complet dans un navigateur et dans l’interface de LibreOffice reste à effectuer.
