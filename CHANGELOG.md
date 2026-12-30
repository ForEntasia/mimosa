# Historique de Mimosa

Les versions sont numérotées à partir des instantanés conservés. Les inventaires comparent les sources historiques, avant renommage des fichiers et génération du journal.

## Mimosa v79.2.0 · L’arbre des menus

Fichier autonome : [mimosa-v79.2.0.html](mimosa-v79.2.0.html).

- **Les menus suivent l’arbre fourni**, dans les douze ateliers. Dans Structure, Calculer se range en Structures, Réactions, Conformations, Analyses, Courbes, Propriétés et Générer.
- **Ctrl+K trouve aussi les réglages** : formats d’export, calques, coordonnées, outils, préférences, récupération du projet. Si rien n’est choisi sur la feuille, un message dit quoi choisir.
- **Ctrl+K ouvre directement** les 26 calculs de laboratoire, les transformations de molécules et chacun des douze ateliers.
- **Une commande commune à plusieurs ateliers sort une seule fois.** La recherche peut continuer dans la bibliothèque.
- **La bibliothèque signale les résultats cachés par un filtre**, et connaît les objets de Schémas de cours avant l’ouverture de l’éditeur.
- Corrigé : après la fermeture des calculs de laboratoire, Ctrl+K pouvait rester sans effet.
- Corrigé : le modèle « Réaction » s’appelait « Bilan de réaction » dans Insérer.

L’oscilloscope reste dans Calculer › Instruments, comme le demande le cahier des charges.

## Mimosa v79.1.0 · Les symboles classiques de l’optique

Fichier autonome : [mimosa-v79.1.0.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v79.1.0.html).

- **Dix-neuf symboles classiques**, dans le premier tiroir de l’optique : lentilles en double flèche, miroirs plan, concave et convexe, miroirs des conditions de Gauss, écran, diaphragme, fente, fentes de Young, réseau, séparatrice, prisme, lame, polariseur, analyseur, lame à retard et laser.
- **La recherche connaît « double flèche »** et « lentille mince ».
- **Modifier › Aspect et liaisons › Symboles classiques ou illustrés** change la sélection, ou tout le montage si rien n’est choisi. Le choix existe aussi au clic droit et dans les caractéristiques optiques.
- **La construction d’une image par une lentille** pose maintenant une double flèche.

Les dessins illustrés restent disponibles. Les bornes, les calculs et les anciens fichiers n’ont pas changé.

## Mimosa v79.0.0 · Une nouvelle fenêtre de travail

Fichier autonome : [mimosa-v79.0.0.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v79.0.0.html). [Décision](docs/decisions/007-fenetre-commune.md)

- **Une seule fenêtre pour les douze ateliers** : titre, huit menus, choix de l’atelier, bibliothèque, outils à gauche, réglages à droite, consigne en bas.
- **Les outils portent leur nom.** Les consignes et le zoom ne couvrent plus la feuille.
- **« Chimie › Structure » ouvre les douze ateliers.** Une étoile garde jusqu’à trois ateliers à portée.
- **Le bouton Bibliothèque** ouvre la même bibliothèque partout. Une recherche sans résultat peut s’étendre à tous les ateliers.
- **Les menus sont rangés par intention** : mésomérie, bilans, conformations, instruments, études. Quand il manque quelque chose, le menu dit quoi.
- **Icônes libres** : 60 dessins Lucide dont la source et la licence sont enregistrées. Sans dessin fidèle, le bouton affiche son nom.
- **Les panneaux se redimensionnent** et la largeur est gardée. Sur un petit écran, celui de droite se replie.
- **Changer d’atelier est dix fois plus rapide** : 36 ms au lieu de 348 ms sur la machine de contrôle.
- Un export vide et une 41ᵉ page sont refusés avec une explication. Aide › Crédits et licences marche sans connexion.

Les 889 chemins de menu de la v78.19.19 ont tous gardé un accès. Les calculs, les fichiers et les conventions de dessin n’ont pas changé.

## Mimosa v78.19.19 · Structure retrouve son écran

Fichier autonome : [mimosa-v78.19.19.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.19.html).

- **L’atelier Structure s’ouvre avec son écran complet** : groupes à droite, doublets, charge, chaîne et liaison stéréo dans la barre, couleurs, stéréochimie et analyse visibles.
- **Les autres ateliers gardent l’écran simplifié.** Affichage › Écran simplifié le remet aussi dans Structure, et le choix est conservé.
- **Double-clic sur un atome ou une liaison : toute la molécule est choisie.** Maj + double-clic modifie l’atome ou la liaison.

## Mimosa v78.19.18 · Nettoyage du code

Fichier autonome : [mimosa-v78.19.18.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.18.html). Aucun changement visible.

- 13 éléments inutilisés retirés, 17 fonctions internes ne sont plus exportées.
- La plupart des commentaires du code sont retirés. Restent les sources des données scientifiques, les licences et la version actuelle.
- Les tests portent le nom de leur sujet. Les essais dans le navigateur sont dans `test/browser/`.
- L’inventaire des menus refonctionne : il s’appuyait sur un code déplacé.

## Mimosa v78.19.17 · Du solide aux équations

Fichier autonome : [mimosa-v78.19.17.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.17.html). [Rapport](reports/U10/mecanique.md)

- **« Bilan des forces… » en quatre étapes** : Système, Forces, Repère, Équations.
- **Mimosa propose les forces d’après le schéma** et les pose au bon point : poids au centre, réaction au contact, tension à l’attache.
- **La loi et ses projections s’écrivent avec les noms du schéma.**
- **Le dessin libre reste entier** : tout ce qui est ajouté se modifie et s’annule.

## Dépôt · 30 décembre 2026

Aucun changement dans l’application.

- Les versions précédentes, les anciens rapports et les notes de travail sont dans la branche [archives](https://github.com/ForEntasia/mimosa/tree/archives).
- 21 tests portent maintenant sur la version courante, avec des projets enregistrés par neuf versions antérieures.
- Comparaison visuelle et mesures de vitesse ajoutées. GitHub vérifie que le fichier publié correspond aux sources.
- Nouveau README, guide de contribution, décisions techniques et [audit](docs/audit.md).

## Mimosa v78.19.16 · Du schéma au résultat

Fichier autonome : [mimosa-v78.19.16.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.16.html). [Rapport](reports/U10/electricite.md)

- **Les études d’électricité sont rangées par thème**, et celles qui conviennent au circuit viennent d’abord.
- **Une étude grise dit ce qui manque.**
- **U et I s’écrivent sur le schéma** et suivent le circuit quand une valeur change.
- **La convention se choisit** : générateur ou récepteur.

## Mimosa v78.19.15 · L’image suit l’objet

Fichier autonome : [mimosa-v78.19.15.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.15.html). [Rapport](reports/U10/optique.md)

- **Construire une image avec une lentille se fait dans une seule fenêtre** : focale, position, hauteur et nombre de rayons.
- **Les rayons se tracent un par un**, avec une phrase pour chacun.
- **L’image bouge pendant que l’objet glisse** le long de l’axe.
- **Mimosa dit si l’image est réelle, droite, agrandie**, et montre F, F′ et le sens positif.

## Mimosa v78.19.14 · Des fiches de réactions originales

Fichier autonome : [mimosa-v78.19.14.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.14.html). [Rapport](reports/fiches-reactions.md)

- **201 fiches de réactions réécrites pour Mimosa** : textes, exemples et classement. Plus aucune ne suit un livre.
- **Des molécules réelles et des bilans vérifiés** : 142 équations sont contrôlées par calcul, atomes et charges.
- **Le pKa ou le potentiel standard** sur chaque couple, et une mise en garde quand la réaction est dangereuse.

## Mimosa v78.19.13 · Une bibliothèque complète

Fichier autonome : [mimosa-v78.19.13.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.13.html). [Rapport](reports/U09/catalogue.md)

- **Un aperçu en grand** à côté de la bibliothèque, à la souris ou au clavier. Un clic pose le modèle.
- **Un filtre par usage** dans Modèles : Dessin, Calcul ou TP. « Calcul » n’est annoncé que si Mimosa sait vraiment calculer.
- **« Mes schémas » entrent dans le projet** : chaque schéma gardé par l’éditeur de cours peut devenir une page.
- **Aucun modèle ne manque** : le compte est vérifié matière par matière. L’étape U09 est terminée.

## Mimosa v78.19.12 · Plus de place pour les images

Fichier autonome : [mimosa-v78.19.12.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.12.html). [Rapport](reports/U08/images.md)

- **Dix photos ne bloquent plus la sauvegarde.** Les images lourdes vont dans une réserve plus grande du navigateur, après une relecture exacte.
- **L’ancien travail est copié d’abord** et se télécharge depuis « Versions du projet », où s’affiche aussi la place utilisée.
- **Un fichier enregistré contient toujours toutes ses images.**
- L’étape U08 est terminée : un seul projet, un seul historique, un seul type de fichier. Les dix projets témoins sont identiques après enregistrement.

## Mimosa v78.19.11 · Des pages claires

Fichier autonome : [mimosa-v78.19.11.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.11.html). [Rapport](reports/U08/pages.md)

- **Chaque page dit ce qu’elle contient.** Un dessin sur l’onglet, une infobulle, et un signe quand la page mélange plusieurs sujets.
- **Nouvelle page ou même page ?** Changer de type d’atelier sur une page remplie pose la question une fois, sans rien bloquer.
- **Des vignettes dans la fenêtre Pages.** Glisser pour ranger, double-clic pour renommer, clic droit pour dupliquer ou supprimer, aussi sur les onglets.
- **Un seul type de fichier.** Enregistrer donne toujours un projet `.orbproj`. Les anciens `.orbital` s’ouvrent toujours.
- **Le projet a son propre nom,** qui devient celui du fichier.

## Mimosa v78.19.10 · Un seul historique

Fichier autonome : [mimosa-v78.19.10.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.10.html). [Rapport](reports/U08/historique.md)

Annuler suit maintenant l’ordre réel des actions, entre les pages, les ateliers et Schémas de cours. Mimosa ouvre d’abord la page concernée. Au survol, le bouton dit ce qu’il va annuler, et un appui long montre la liste des dernières actions.

## Mimosa v78.19.9 · Tous les objets décrits pareil

Fichier autonome : [mimosa-v78.19.9.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.9.html). [Rapport](reports/U08/objets.md)

Mimosa décrit maintenant tous ses objets avec les mêmes informations de base, première étape vers un seul projet et un seul historique. Un fichier venu d’une version plus récente s’ouvre et s’enregistre sans perdre ce que Mimosa ne connaît pas encore. Rien ne change à l’écran.

## Mimosa v78.19.8 · Licence MIT et rotation en Structure

Fichier autonome : [mimosa-v78.19.8.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.8.html). [Rapport](LICENCES-TIERS.md)

Mimosa est sous licence MIT : chacun peut l’utiliser, le modifier et le partager en gardant la notice. Les ressources intégrées gardent leur licence. En Structure, R tourne la sélection quand plusieurs atomes sont choisis, et reste l’outil Cycle sinon.

## Mimosa v78.19.7 · Messages visibles et tout au clavier

Fichier autonome : [mimosa-v78.19.7.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.7.html). [Rapport](reports/U07/messages-et-clavier.md)

Un clic sans effet s’explique près de la feuille, et une erreur reste affichée jusqu’à sa fermeture. La feuille s’atteint en deux appuis, une liste de symboles ne compte que pour un seul Tab, les flèches passent d’une carte à l’autre et F6 change de zone. En Dessin, R tourne l’objet choisi.

## Mimosa v78.19.6 · Relier, copier et aligner

Fichier autonome : [mimosa-v78.19.6.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.6.html). [Rapport](reports/U07/relier-copier-aligner.md)

Couper, copier, coller et dupliquer marchent pareil dans les douze ateliers, et la copie se pose sous la souris. Entre deux ateliers incompatibles, Mimosa propose une image. Un clic sur une borne ne crée plus de fil, et un court-circuit est signalé avant de relâcher. Des guides alignent les objets en Structure et en Dessin.

## Mimosa v78.19.5 · Poser facilement

Fichier autonome : [mimosa-v78.19.5.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.5.html). [Rapport](reports/U07/poser.md)

Maj garde le symbole en main : trois résistances se posent en trois clics. R le tourne avant de poser, Échap le range. Posé sur un fil, un dipôle se branche en série sans fenêtre. Favoris, récents et huit symboles courants s’affichent en premier. Le dépôt sur un fil par glisser ne s’annule plus.

## Mimosa v78.19.4 · Une petite barre près de l’objet

Fichier autonome : [mimosa-v78.19.4.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.4.html). [Rapport](reports/U07/petite-barre.md)

Une petite barre suit l’objet choisi : Tourner, Dupliquer, Couleur, Supprimer. Plusieurs objets s’alignent et se groupent d’un clic, un vecteur ou une flèche change de style ou de sens. Elle ne couvre jamais l’objet. Tous les symboles de montage peuvent changer de couleur.

## Mimosa v78.19.3 · Contenu de prépa et clavier sûr

Fichier autonome : [mimosa-v78.19.3.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.3.html). [Rapport](reports/U09/contenu-prepa.md)

84 schémas types de prépa, réactions enchaînées, version R et cartes de révision rejoignent la bibliothèque. Une touche ne lance plus jamais deux actions, et rien n’atteint la feuille derrière un menu ouvert. Sur téléphone, la feuille prend toute la largeur. Aucune commande retirée.

## Unification · Un seul gardien du clavier, M79

[Rapport U07](reports/U07/clavier.md)

Une touche ne lance plus jamais deux actions. Quand un menu ou la bibliothèque du téléphone est ouvert, Suppr et les lettres n’atteignent plus la feuille cachée derrière. Échap ferme une seule chose à la fois. Dans les montages, Suppr et Échap agissent même si un bouton a gardé le focus. AltGr ne déclenche plus de raccourci.

## Prépa · 84 schémas types, réactions enchaînées et téléphone

[Rapport](reports/U09/contenu-prepa.md)

La bibliothèque contient 84 schémas types de prépa (mécanismes, profils, conformations, orbitales, cristaux, binaires, potentiel-pH, Ellingham, i-E, cycles, chute, focométrie, catalyse). « Transformer ma molécule… » enchaîne les étapes d’une synthèse, « Version R » généralise une réaction et « Cartes de révision… » interroge. La recherche corrige les fautes et propose aussi les outils. Sur téléphone, la feuille prend toute la largeur. Rien n’est retiré.

## Mimosa v78.19.2 · Écran simplifié et réactions types

Fichier autonome : [mimosa-v78.19.2.html](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.19.2.html). Réunit les étapes U02 à U06, le début de U07 et de U09, décrites ci-dessous.

Chaque onglet garde une copie du travail en se rechargeant. Si le navigateur perd les données locales, Mimosa remet ce qui manque, sans remplacer une donnée présente.

## Unification · Écran simplifié et bibliothèque unique

[Rapport U09](reports/U09/ecran-simplifie.md)

Une barre, les outils à gauche, une seule bibliothèque où chaque modèle n’a qu’une fiche, des réglages qui s’ouvrent avec l’objet choisi. Aucune commande retirée. L’ancien écran reste dans Affichage.

La bibliothèque contient 174 réactions types de PCSI, PC et PC*, dessinées en entier et posées en un clic. Les 194 fiches précédentes restent accessibles par la recherche et par leur collection.

Ouvrir une seconde fenêtre sans rien changer ne réécrit plus la sauvegarde. Sous Safari, cela pouvait écraser la première fenêtre.

Le dessin est centré avant le premier affichage : il ne saute plus à l’ouverture.

Les clics plus rapides que l’affichage visent les tracés à jour, et la barre des montages garde sa hauteur sous Safari.

## Unification · U07 commencée, M74

[Rapport U07](reports/U07/selection.md)

Choisir, ajouter, encadrer, déplacer, modifier et clic droit se font pareil dans les douze ateliers. La molécule entière se choisit avec Maj + double-clic.

## Unification · Étapes U02 à U06

[Rapport U06](reports/U06/outils-bulles-raccourcis.md) · [Avancement](ROADMAP.md#unification)

Mêmes huit menus dans les douze ateliers, recherche commune, une seule ligne d’outils pour les montages, une bulle sur chaque bouton et des raccourcis modifiables. Aucune commande retirée.

## Mimosa v78.19.1 · Schémas de cours dans Physique

[Rapport et utilisation](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.19.1/schemas-de-cours.md)

« Schémas de physique » rejoint l’onglet Physique : éditeur complet, 229 schémas types répartis dans les huit bibliothèques, charte et menus de Mimosa, enregistrement dans le projet. Aucune commande retirée. Construire avec `node scripts/schemas.mjs` puis `python3 scripts/offline.py mimosa-v78.19.1.html`.

## Mimosa v78.19 · Électricité et prépa

[Rapport et utilisation](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.19/M78.19-C.md) · [Inventaire](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.19/inventaire.csv)

500 études électriques avec courbes et TP, cinq menus compacts, 92 fiches de chimie, espacement OH et suppression du plafond de 200 modèles. Construire le fichier autonome avec `python3 scripts/offline.py mimosa-v78.19.html`.

## mimosa v78.18 · Électronique numérique

**[Mimosa v78.18 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.18.html)** · [Mesures et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.18/M78.18-C.md) · [PR nº 150](https://github.com/ForEntasia/mimosa/pull/150)

Dans **Physique → Électricité → Électronique numérique**, tester une fonction booléenne, lire les portes du dessin ou afficher le chronogramme du compteur. Pour observer une remise à zéro au sixième front, saisir `00000100` dans le champ correspondant.

Les tables acceptent six entrées et les cartes de Karnaugh jusqu’à quatre. Les exemples incluent les multiplexeurs et le décodeur. Les bascules D, T et JK, le registre à décalage, le comptage et la conversion idéale CAN/CNA se règlent dans le panneau. Le retard et les états X sont visibles sur les chronogrammes. Format du document inchangé.

## mimosa v78.17 · Électronique non linéaire

**[Mimosa v78.17 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.17.html)** · [Mesures et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.17/M78.17-C.md) · [PR nº 148](https://github.com/ForEntasia/mimosa/pull/148)

Dans **Physique → Électricité**, insérer « Pont de Graetz à quatre diodes », puis ouvrir **Électronique non linéaire**. À +6 V comme à −6 V, la charge de 1 kΩ reçoit environ 4,58 V. Comparer les alternances et mesurer le gain autour du point de repos.

Le calcul utilise les connexions du schéma pour les diodes, Zener, NPN, MOS et le redresseur de précision. Le panneau affiche la caractéristique, la charge locale, le gain et deux périodes du signal. Les essais sont temporaires. Format du document inchangé.

## mimosa v78.16 · ALI intégrés au solveur

**[Mimosa v78.16 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.16.html)** · [Mesures et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.16/M78.16-C.md) · [PR nº 146](https://github.com/ForEntasia/mimosa/pull/146)

Dans **Physique → Électricité**, insérer « ALI · inverseur avec rails ±15 V », ouvrir **ALI du schéma** et passer l’entrée à 5 V pour observer la saturation. Le calcul utilise les connexions et les rails du dessin. Les essais ne modifient pas le projet.

Le solveur numérique compare les régimes de un à quatre ALI, signale les équilibres multiples ou incompatibles et calcule les seuils de Schmitt. Le modèle à un pôle utilise un gain fini et le tracé temporel limite la vitesse de balayage. Format du document inchangé.

## mimosa v78.15 · Représentations complexes et stabilité

**[Mimosa v78.15 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.15.html)** · [Mesures et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.15/M78.15-C.md) · [PR nº 144](https://github.com/ForEntasia/mimosa/pull/144)

Dans **Physique → Électricité → Plans complexes et stabilité**, comparer les trois gains 4, 8 et 12 sur le modèle à trois pôles. Pour étudier un dessin, tracer un transfert tension/tension dans Bode puis choisir **Stabilité de ce transfert**.

Les vues de Fresnel et Nyquist accompagnent la carte des pôles et zéros et le lieu des racines. Le diagnostic utilise les pôles fermés indépendamment des marges. La condition de Barkhausen est recherchée aux pulsations positives. Le format du document reste inchangé.

## mimosa v78.14 · Fourier et échantillonnage

**[Mimosa v78.14 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.14.html)** · [Mesures et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.14/M78.14-C.md) · [PR nº 142](https://github.com/ForEntasia/mimosa/pull/142)

Dans **Physique → Électricité → Fourier et échantillonnage**, faire varier le rang de la série du carré ou choisir **Repliement** pour observer un sinus de 7 kHz échantillonné à 8 kéch/s. Depuis le GBF, **Analyser V2 avec Fourier** reprend la capture calculée.

La FFT partagée avec le GBF fournit amplitude, phase et puissance. Quatre fenêtres, le contrôle de Parseval, le filtrage des raies, la reconstruction interpolée et le CSV complètent la série théorique. Le format du document reste inchangé.

## mimosa v78.13 · Bode avancé

**[Mimosa v78.13 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.13.html)** · [Mesures et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.13/M78.13-C.md) · [PR nº 140](https://github.com/ForEntasia/mimosa/pull/140)

Dans **Physique → Électricité → Bode**, choisir **Mémoriser ce tracé**, modifier un composant puis cliquer sur **Tracer** pour comparer gain et phase. Les courbes s’exportent en SVG et les données en CSV.

La factorisation numérique donne les pôles, les zéros et la forme canonique. Les asymptotes par facteur, les coupures à demi-puissance, la résonance, le facteur de qualité et la phase déroulée complètent le tracé selon le filtre. Aucun changement de format.

## mimosa v78.12 · GBF et instruments

**[Mimosa v78.12 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.12.html)** · [Mesures et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.12/M78.12-C.md) · [PR nº 138](https://github.com/ForEntasia/mimosa/pull/138)

Dans **Physique → Électricité → GBF et instruments**, comparer la tension à vide et sur 50 Ω, puis observer le spectre. Neuf signaux sont disponibles sur le banc. Pour mesurer un dipôle R, L ou C du dessin, choisir **Schéma · sinus** avec une seule source de tension et un décalage nul.

Le multimètre indique les valeurs moyennes et efficaces. Le wattmètre calcule la puissance active, le fréquencemètre relève les passages au niveau médian et l’analyseur affiche la FFT sur 2 048 points. Aucun changement de format.

## mimosa v78.11 · Oscilloscope virtuel

**[Mimosa v78.11 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.11.html)** · [Mesures et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.11/M78.11-C.md) · [PR nº 136](https://github.com/ForEntasia/mimosa/pull/136)

Dans **Physique → Électricité → Oscilloscope virtuel**, observer les trois signaux de démonstration puis choisir **XY** pour voir le [cercle de quadrature](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.11/quadrature.svg). Pour mesurer le dessin, choisir le régime établi ou le transitoire et régler les références des voies.

## mimosa v78.10 · Simulation temporelle

**[Mimosa v78.10 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.10.html)** · [Calculs et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.10/M78.10-C.md) · [PR nº 134](https://github.com/ForEntasia/mimosa/pull/134)

Dans **Physique → Électricité**, insérer **Trois cellules RC en cascade** et ouvrir **Simulation temporelle…**. Sélectionner C₃ et lancer la lecture. Fermer K pour observer la [décharge vers 1,25 V](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.10/commutation.svg).

## mimosa v78.9 · Puissances et énergie

**[Mimosa v78.9 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.9.html)** · [Calculs et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.9/M78.9-C.md) · [PR nº 131](https://github.com/ForEntasia/mimosa/pull/131)

Dans **Physique → Électricité**, insérer **Circuit RLC série** et ouvrir **Puissances et énergie…**. Comparer les puissances active et réactive, puis choisir un échelon pour suivre les énergies fournies, dissipées et stockées.

## mimosa v78.8 · Équations différentielles

**[Mimosa v78.8 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.8.html)** · [Calculs et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.8/M78.8-C.md) · [PR nº 131](https://github.com/ForEntasia/mimosa/pull/131)

Dans **Physique → Électricité**, insérer **Échelon appliqué au RLC série** et ouvrir **Équations différentielles…**. Choisir la sortie et les conditions initiales, puis [comparer les trois régimes](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.8/rlc.svg).

## mimosa v78.7 · Résolution pédagogique

**[Mimosa v78.7 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.7.html)** · [Correction et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.7/M78.7-C.md) · [PR nº 129](https://github.com/ForEntasia/mimosa/pull/129)

Dans **Physique → Électricité**, insérer **Charge du voltmètre** et ouvrir **Résolution pédagogique…**. Choisir la résistance basse, une méthode et le niveau de détail. Vérifier les unités, puis exporter la [correction LaTeX](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.7/correction-diviseur.tex).

## mimosa v78.6 · Théorèmes de circuits

**[Mimosa v78.6 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.6.html)** · [Théorèmes et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.6/M78.6-C.md) · [PR nº 127](https://github.com/ForEntasia/mimosa/pull/127)

Dans **Physique → Électricité**, insérer **Charge du voltmètre** et ouvrir **Théorèmes de circuits…**. Comparer les équivalents de Thévenin et Norton à la résolution directe. Avec la charge ajoutée de 5 kΩ, on obtient 5 V à vide et 0,5 mA en charge.

## mimosa v78.5 · Modèles idéaux et réels

**[Mimosa v78.5 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.5.html)** · [Mesures et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.5/M78.5-C.md)

Dans **Physique → Électricité**, insérer **Charge du voltmètre**, puis ouvrir **Modèles idéaux et réels…**. Comparer les 5 V idéaux aux 3,33 V lus avec une entrée de 10 kΩ. Le filtre **Calcul numérique** présente les 27 fiches utilisables.

## mimosa v78.4 · Catalogue des composants électriques

**[Mimosa v78.4 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.4.html)** · [Guide et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.4/M78.4-C.md) · [Inventaire](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.4/inventaire.md) · [PR nº 125](https://github.com/ForEntasia/mimosa/pull/125)

Dans **Physique → Électricité**, consulter les 315 fiches de 14 familles. Le filtre distingue les 26 composants du catalogue pris en charge par le solveur symbolique des 289 composants illustratifs. Rechercher un nom français ou anglais, ouvrir la fiche et choisir **Insérer au centre**.

- 64 symboles existants documentés et 251 nouvelles entrées, dont des variantes de câblage. Les 1 131 bornes sont nommées.
- Aperçu numéroté, équations indicatives, paramètres et limites. Consultation depuis la sélection ou la palette.
- Les anciens identifiants sont conservés. Le filtre consulte les modèles du solveur. Les fiches illustratives ne modifient pas les lois de calcul.
- Six nouveaux contrôles, dont la réouverture d’un RLC série de la v78.3.

## mimosa v78.3 · Annotations scientifiques

**[Mimosa v78.3 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.3.html)** · [Guide et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.3/M78.3-C.md) · [PR nº 123](https://github.com/ForEntasia/mimosa/pull/123)

Dans **Physique → Électricité → Annotations…**, colorer les réseaux, afficher les potentiels, numéroter les mailles et annoter plusieurs fils. Sélectionner un dipôle puis **Flèches U et I…** pour choisir la convention. **Calculer U et I → Continu établi** fournit aussi la puissance reçue des dipôles pris en charge.

## mimosa v78.2 · Câblage intelligent

**[Mimosa v78.2 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.2.html)** · [Guide et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.2/M78.2-C.md) · [PR nº 121](https://github.com/ForEntasia/mimosa/pull/121)

Dans **Physique → Électricité → Câblage…**, déplacer une branche, remplacer un dipôle ou prévisualiser une conversion série ou parallèle. Déposer une résistance sur un fil puis confirmer pour l’insérer. **Réseaux** signale les dipôles dont les deux bornes sont reliées au même réseau.

## mimosa v78.1 · Styles électriques

**[Mimosa v78.1 · autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.1.html)** · [Guide et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78.1/M78.1-C.md) · [Plan des 20 versions électriques](ROADMAP.md#electricite-avancee)

Dans **Physique → Électricité**, sélectionner une résistance puis **Style électrique…** pour passer du rectangle au zigzag. L’aperçu permet aussi de régler l’épaisseur, l’échelle, la longueur entre les bornes axiales et la position de la légende. Les modifications restent propres au composant.

## mimosa v78 · Analyse fréquentielle et temporelle

Bode et échelon utilise les polynômes du solveur. Les valeurs sont locales au dialogue, initialisation nulle et autres sources annulées. Tracés sur 401 points. Phase principale, approximation asymptotique par termes dominants. Échelon limité aux fonctions propres jusqu’au second ordre sans pôle nul. Des singularités très étroites d’ordre supérieur peuvent échapper à la grille.

[Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v78.html) · [Contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v78/M78-C.md)

## mimosa v77 · Résolution symbolique

Calculer U et I présente le système signé, le critère d’unicité et les expressions par composant. Une seconde élimination sur la matrice augmentée distingue contradiction générique et indétermination. Les paramètres de même famille et de même nom ont la même valeur. Au-delà des limites algébriques le résultat reste formel.

[Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v77.html) · [Contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v77/M77-C.md)

## mimosa v76 · Bibliothèque électrique de prépa

Les 87 modèles se recherchent par difficulté indicative, fonction et bornes. Le montage inverseur historique reçoit ses bornes d’entrée et de sortie. Une copie reçoit une portée locale pour les masses, rails et étiquettes. Relier explicitement deux réseaux pour les réunir. Le contrôle automatique des ports libres ne garantit pas la justesse physique de chaque modèle.

[Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v76.html) · [Contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v76/M76-C.md)

## mimosa v75 · ALI et électronique analogique

Étudier un ALI compare six configurations canoniques avec rails réglables. Les valeurs sont saisies séparément du schéma. Les symboles existants conservent leurs rôles par numéro de port. Le solveur général reste limité au régime linéaire. Vérifier le gain −2 et les seuils ±5 V avec les paramètres initiaux.

[Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v75.html) · [Contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v75/M75-C.md)

## mimosa v74 · Nœuds, tensions et courants

Sélectionner un dipôle puis Flèches U et I. Les deux sens sont indépendants et utilisés dans les résultats. Numéroter les nœuds affiche un nom par dérivation à trois dipôles distincts. Clic droit sur une jonction pour décaler son nom. Test de régression dans test/electric-names.test.js.

[Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v74.html) · [Contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v74/M74-C.md)

## mimosa v73 · Refonte du dessin électrique

Les fils restent séparés au croisement. Choisir Jonction (J) puis cliquer au croisement pour relier les deux fils. Pour insérer une résistance, bobine, diode, capacité ou interrupteur, choisir le composant puis cliquer sur un segment assez long. Les bornes et les coudes extérieurs sont conservés. Les deux scénarios de test/electric-wiring.test.js passent.

[Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v73.html) · [Contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v73/M73-C.md)

## mimosa v72.2 · Chimie

Affichage collectif des carbones, conservation des fiches SDF, rôles et bilans des réactions, projections de cétohexoses, RMN, étalonnage et verrerie. Les captures Chrome et Firefox restent à contrôler.

[Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v72.2.html) · [Guide, limites et tests des 50 points](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v72.2/recette.md)

## mimosa v72.1 · Affichage du carbone et groupes magnésiens

[Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v72.1.html) · [Utilisation et tests](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v72.1/recette.md) · [Audit de la chimie](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v72.1/audit-chimie.md)

Clic droit sur un carbone lié pour afficher ou masquer son symbole. MgBr et MgBr⁻ sont disponibles dans les groupements et les 124 abréviations. Les équations acceptent les charges en exposant. Le champ facultatif showCarbon ne change pas la formule. La pose libre de ces deux groupes ne crée aucun hydrogène. Les exports de formules normalisent les charges Unicode.

## mimosa v72 · Bibliothèque de TP

**v72** · [Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v72.html) · [Guide](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v72/M72-B-codex.md) · [Recette](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v72/M72-C-codex.md)

Dans les modèles de montages de chimie, chercher le nom d’une technique ou d’une pièce. Les 38 fiches affichent un aperçu, les pièces numérotées et leur rôle, les raccords par port, la circulation et une variante. Insérer le modèle ajoute les objets à droite du dessin existant.

Sur le Dean–Stark, le retour par trop-plein fait partie du récepteur gradué. Le ballon, le récepteur et le réfrigérant sont emboîtés. Les tuyaux d’eau restent souples. Les transferts à l’air libre sont représentés par la disposition des pièces. Une référence absente bloque l’aperçu et l’insertion avant création des objets. Les fiches restent dans la bibliothèque, seuls les objets et liens sont enregistrés.

## mimosa v71 · Contenu des récipients

**v71** · [Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v71.html) · [Guide](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v71/M71-B-codex.md) · [Recette](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v71/M71-C-codex.md)

Dans Montages de chimie, choisir Sélection puis cliquer à l’intérieur d’un erlenmeyer, ou sélectionner le contour puis Contenu…. Régler la hauteur à 50 %, le précipité à 10 % et la phase supérieure à 35 %. Les 55 % restants de la hauteur remplie forment la phase inférieure. Les trois couleurs sont indépendantes. La gravité graphique maintient des interfaces horizontales quand le verre tourne. Sans cette option les couches suivent le verre.

Cliquer sur le contour pour déplacer le verre. Utiliser Légende fléchée sur le verre et sur le liquide, puis cliquer sur chaque légende pour modifier séparément son côté et son décalage vertical. Une quantité saisie reste une annotation libre attachée à un point du récipient.

Avant, un nœud sans contents utilise son illustration historique. Après édition, le profil schématique et les polygones découpés sont utilisés, même à vide. Exemple de champ ajouté au nœud

```json
{"contents":{"level":50,"deposit":10,"upper":35,"gravity":true,"colors":["#78523c","#459dd8","#efbe49"]}}
```

Le décalage offset de chaque légende vaut zéro par défaut. Aucun calcul de volume, de mélange ou de débordement. Seules les pièces dotées d’une coupe proposent ce réglage.

## mimosa v70

**v70** · [Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v70.html) · [Guide](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v70/M70-B-codex.md) · [Recette](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v70/M70-C-codex.md) · [PR nº 113](https://github.com/ForEntasia/mimosa/pull/113)

Dans les montages de chimie, activer **Relier**, puis cliquer sur le corps de deux pièces. Choisir les ports, observer le résultat en gris et confirmer. Pour libérer un seul col, sélectionner le ballon puis **Détacher** et choisir le raccord à retirer.

- Le classement des raccords tient compte de la distance, de l’orientation et de la disponibilité des ports.
- Le glissement montre le groupe rigide mobile. Un tuyau ne déplace aucune pièce.
- Le détachement collectif reste accessible. Les connexions souples sont conservées.
- Aucun changement du format de sauvegarde.

## mimosa v69

**v69 intégrée** · [Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v69.html) · [Inventaire](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v69/inventaire.md) · [Recette](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v69/M69-C-codex.md) · [PR nº 111](https://github.com/ForEntasia/mimosa/pull/111)

Dans les montages de chimie, choisir « Ballon bicol et deux embouts », sélectionner le ballon, le tourner de 30° puis utiliser Organiser → Inverser gauche ↔ droite. Les deux raccords restent solidaires. Style du symbole permet de régler les traits et, sur les tracés concernés, de masquer les reflets.

- 107 fiches pour la verrerie et ses accessoires, dont 43 sections intérieures schématiques.
- Rendu des colonnes Vigreux courte et chromatographique jusqu’aux extrémités de connexion.
- Correction du rejet des symétries à la réouverture et conservation des identifiants de ports.
- [Détails techniques et limites](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v69/M69-B-codex.md).

## mimosa v68.1

**v68.1 intégrée** · [Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v68.1.html) · [Audit](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v68.1/AUDIT.md) · [PR nº 109](https://github.com/ForEntasia/mimosa/pull/109)

Dans Outils → Réactions → Banque de réactions ou avec Ctrl+K, chercher « Lindlar 303 » ou « saponification 317 ». Filtrer par domaine, famille, mécanisme ou substrat. Insérer une équation modifiable ou, si disponible, une illustration partielle.

La banque regroupe 182 fiches référencées et les 12 exemples OpenStax. Les zones de virage distinguent les indicateurs. La recherche conserve les signes des ions. La commande historique reste disponible.

## mimosa v68

**v68 intégrée** · [Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v68.html) · [Sources ZIP](https://github.com/ForEntasia/mimosa/archive/b9fe8d1a20392ee405dfc545c0e3a2dad0cccca5.zip) · [Contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v68/M68-C-codex.md) · [PR nº 107](https://github.com/ForEntasia/mimosa/pull/107)

- 44 153 nouvelles fiches nommées issues de PubChem via ChEDL, pour 50 000 entrées au total. Filtre dédié, recherches CAS et CID, quelques alias français. Index textuel créé à la première recherche. Sources et licence intégrées à l’autonome.
- Lois cinétiques des ordres 0, 1 et 2, choix manuel ou comparaison, unités et bornes réglables. Courbes continues, points exclus identifiables, résidus et exports numériques du modèle sélectionné.
- Isothermes du gaz parfait dans un diagramme p(V) distinct, jusqu’à six températures. Annulation et rétablissement dans ces deux fenêtres.
- Régression d’Arrhenius et de Van ’t Hoff sur une plage de température réglable, avec tracé des résidus logarithmiques et unité explicite de la constante cinétique.

## mimosa v67

**v67 intégrée** · [Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v67.html) · [Sources ZIP](https://github.com/ForEntasia/mimosa/archive/666fc849a92648cdafb41a431cd359245ec48024.zip) · [Contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v67/M67-C-codex.md) · [PR nº 105](https://github.com/ForEntasia/mimosa/pull/105)

- Titrage de HCl par NaOH avec autoprotolyse de l’eau, dilution et bilans. Conservation du modèle des acides faibles et polyacides. Volumes et pH des équivalences dans le tableau.
- Distribution sur un domaine de pH réglable. Les pourcentages sont désormais identiques à l’écran et dans les CSV.
- Courbe de potentiel pour une réduction, repère en Q ou log₁₀ Q. Saisie de température en °C et conversion en kelvins. Rejet de Q nul ou négatif.
- Repères modifiables, annulation et rétablissement des calculs. Mesures en cercles orange, exports distincts. Tracé compact en fenêtre étroite.

## mimosa v66

**v66 intégrée** · [Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v66.html) · [Sources ZIP](https://github.com/ForEntasia/mimosa/archive/34738b422e2e8739c24693dce283a1b9ea4b8542.zip) · [Contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v66/M66-C-codex.md) · [PR nº 103](https://github.com/ForEntasia/mimosa/pull/103)

- Schémas 1s, 2p_z et 3d_xy avec phase, symétrie et plans nodaux. Taille réglable, affichage des nœuds, annulation et rétablissement dans la fenêtre.
- Exploration des orbitales π du dessin ou des résultats de Hückel, choix du niveau et modification de α et β. La phase globale change les signes sans toucher aux poids.
- Regroupement des niveaux dégénérés par valeur propre. Occupations moyennes et avertissement sur les bases équivalentes. Les énergies sont classées par λ décroissant pour β négatif.
- Deux exports SVG avec description des réglages. La vue reste temporaire et le format du document est inchangé.

## mimosa v65

**v65 intégrée** · [Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v65.html) · [Sources ZIP](https://github.com/ForEntasia/mimosa/archive/5a36cce4205aa2f003442d5ce3aad149f9be857f.zip) · [Contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v65/M65-C-codex.md) · [PR nº 101](https://github.com/ForEntasia/mimosa/pull/101)

- Fiches JSON indépendantes du dessin pour les annotations de CCM, de chromatographie et de motifs isotopiques mesurés. Recalcul à la lecture, annulation et rétablissement dans la fenêtre.
- Rf calculé à partir de trois positions. Un front confondu avec le dépôt bloque le calcul. Une tache hors trajet est signalée.
- Aire signée par interpolation aux bornes, fond réversible, avertissements sur la résolution et les extrapolations. Étalonnage affine facultatif.
- Le lecteur JCAMP-DX sépare les segments aux valeurs manquantes pour éviter les faux extrema. Les avertissements de la série superposée sont visibles.

## mimosa v64

**v64 intégrée** · [Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v64.html) · [Sources ZIP](https://github.com/ForEntasia/mimosa/archive/36bdd5ddb99db1b24d1430d308ac620adcab0baa.zip) · [Contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v64/M64-C-codex.md) · [PR nº 99](https://github.com/ForEntasia/mimosa/pull/99)

- L’import JCAMP-DX distingue une trace d’une liste de pics. Les CSV demandent un type explicite. Les unités absentes sont signalées et les axes incompatibles refusés.
- L’inversion de l’axe conserve les positions exportées. Les CSV des mesures importées et des estimations IR ou RMN identifient la provenance.
- Les zones annotées rapprochent les pics des bandes IR ou des déplacements approximatifs des groupes carbonés du dessin. Aucun multiplet n’est prédit.
- Sur une trace RMN continue, l’intégration utilise les trapèzes et interpole aux bornes. Le rapport se réfère à la première zone, avec une ligne de base supposée nulle.
- Le document natif ne change pas. Les annotations sont temporaires et exportables en CSV.

## mimosa v63

**v63 intégrée** · [Autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v63.html) · [Sources ZIP](https://github.com/ForEntasia/mimosa/archive/8801cd4e3512dd52a747c85890a1df46ae37613a.zip) · [Contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v63/M63-C-codex.md) · [PR nº 97](https://github.com/ForEntasia/mimosa/pull/97)

- Reprise de la v62.1, y compris les deux galeries de mésomérie.
- Le détail du nombre d’oxydation indique combien d’électrons de chaque liaison reviennent à chaque atome. Les effectifs et moyennes incluent les H implicites.
- Les charges calculées avec les électronégativités de Pauling sont consultables sans géométrie. Le tableau distingue les deux pôles, les distances en Å et les vecteurs en D.
- Le dipôle total indique la géométrie utilisée et l’angle des molécules triatomiques lorsque les coordonnées sont disponibles. Le dessin 2D seul ne fournit pas de direction physique.
- Les données enregistrées restent compatibles avec la v62.1. Les tableaux sont recalculés à la demande.

## mimosa v62.1

- Mésomérie simplifiée, bascule vers toutes les formes et insertion de la sélection. [Rapport](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v62/M62-1-codex.md).

## mimosa v62

- Mésomérie par lignes de quatre dès la forme 0, parcours électronique et flèches d’équivalence entre les lignes.
- Douze exemples organiques filtrables et modifiables. [Contrôles et limites](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v62/M62-C-codex.md).

## mimosa v61

- Suite de 32 étapes par page au maximum, instantanés reliés par identifiants atomiques. Milieu et annotation séparés.
- Bilan incluant les spectateurs, détection des ruptures de continuité et indication des étapes à réexaminer. Espacement des espèces et courbes courtes.
- Champ natif optionnel mechanism. Les anciennes versions ignorent cet historique. [Contrôles et limites](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v61/M61-C-codex.md).

## mimosa v60

- Comparaison des formes mésomères par trajet orienté. Variation des charges et des ordres de liaison avec repères atomiques.
- Contrôle du squelette et de la charge nette, dédoublonnage indépendant de l’ordre des tableaux, motifs d’arrêt explicites. Départ des flèches sur un doublet orienté vers la courbe.
- [Contrôles et limites](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v60/M60-C-codex.md). Format natif inchangé.

## mimosa v59

- Axe et sens de visée modifiables, angle signé, préréglages anti, gauche et éclipsé. Fragment 3D synchronisé avec Newman.
- Méthylcyclohexane et diméthylcyclohexanes. Inversion de chaise avec conservation des faces. Correction du rendu des conformères et du cadrage spatial.
- [Contrôles et limites](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v59/M59-C-codex.md). Format natif inchangé.

## mimosa v58

- Chemins comparés sphère par sphère dans la justification CIP. Les égalités et branches bloquées restent sans attribution.
- Rotation de la projection avec priorité 4 en arrière. Exports SVG alignés sur la vue. Identification des deux groupes prioritaires E/Z.
- Comptage des combinaisons essayées et des doublons retirés par symétrie. [Contrôles et limites](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v58/M58-C-codex.md). Format natif inchangé.

## mimosa v57

- Bilan de Lewis local avec état indéterminé pour les éléments hors modèle et les bilans ambigus. Les annotations manuelles restent disponibles.
- Placement des traits en tenant compte des H de la vue développée et des angles déjà fixés. Réinitialisation des angles et du nombre de doublets.
- [Contrôles et limites](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v57/M57-C-codex.md). Format natif inchangé.

## mimosa v56

- Mode développé dans les préférences, les commandes et le menu. Les traits vers les H calculés ne créent aucune cible sélectionnable. La vue déplie les groupes sans modifier le document.
- Cadrage élargi pour la vue développée, export SVG et avertissements sur les formats qui peuvent perdre les informations visuelles.
- [Contrôles Firefox et limites](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v56/M56-C-codex.md). Aucun changement de format natif.

## mimosa v55

- Le prolongement C sur C privilégie le zigzag à 120° et tient compte des croisements. Les triples liaisons entrantes ou sortantes et les doubles cumulées privilégient l’alignement. Un carbone saturé déclenche un message.
- La fusion compare les deux faces d’une liaison et conserve le côté commun. Le calcul de valence tient compte du partage aromatique entre cycles.
- Le nettoyage local limite les déplacements à la sélection en gardant les sommets cycliques fixes. Le contrôle stéréochimique porte sur la composante entière. Aucun changement de format.
- [Angles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v55/M55-A-codex.md) · [Édition](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v55/M55-B-codex.md) · [Recette](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v55/M55-C-codex.md)

## mimosa v54

- Les textes de feuille et de montage partagent les indices, les exposants et les lettres grecques Unicode. Une accolade non fermée reste littérale. Les fragments sont repris dans les exports SVG et OpenDocument.
- Sur les tracés ouverts et les liaisons mécaniques, les pointes de début, milieu et fin se règlent séparément. Un tracé nul ne crée pas de pointe.
- Les cotes mécaniques acceptent une courbure, un décalage signé, des rappels facultatifs et une mesure symbolique. L’inversion préserve la forme de la courbe. Conserver une copie pour les anciennes versions qui ignorent les nouvelles options.
- [Texte](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v54/M54-A-codex.md) · [Pointes](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v54/M54-B-codex.md) · [Recette](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v54/M54-C-codex.md)

## mimosa v53

- Les deux poignées réaffectent une extrémité à la fois. Une cible absente ou incompatible et une modification du montage pendant le geste annulent la réaffectation. Les coudes manuels restent en place.
- Les tuyaux acceptent une couleur et un diamètre de trait de 0,5 à 12 unités, conservés dans le fichier natif et visibles dans le SVG couleur.
- Alt au relâchement dans le vide crée un point libre pour les fils et les tuyaux. Le réancrage retire le point devenu inutile. Les outils spécialisés de mécanique et d’optique restent disponibles.
- [Contrat](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v53/M53-A-codex.md) · [Interface](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v53/M53-B-codex.md) · [Recette](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v53/M53-C-codex.md)

## mimosa v52

- Le placement individuel compare les ports compatibles avant arrondi à la grille. Les centres, pivots, coins, surfaces et intersections des axes de centres complètent les cibles. Les éléments masqués sont exclus.
- La distance est mesurée en pixels CSS. À égalité, les identifiants stabilisent le choix. La cible précédente bénéficie de 3 pixels de préférence dans la limite choisie.
- Le bouton Accrochage règle le rayon initial de 8 pixels. Alt suspend le placement assisté, y compris au relâchement. Les repères restent temporaires. Aucun changement de format natif.
- [Calcul](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v52/M52-A-codex.md) · [Interface](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v52/M52-B-codex.md) · [Recette](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v52/M52-C-codex.md)

## mimosa v51

- Les montages prennent en charge les groupes imbriqués. Un parent masqué ou verrouillé protège ses membres. Les cycles sont refusés à l’import. Les coordonnées restent absolues pendant le dégroupage.
- Le premier plan et l’arrière-plan suivent la famille graphique. L’alignement et la répartition respectent les groupes au niveau ouvert. Le dessin libre conserve ses groupes historiques.
- Les ateliers physiques proposent une commande Calques. Une copie reçoit de nouveaux identifiants. Les raccords suivent la visibilité des éléments référencés. Le SVG omet les éléments masqués et le natif les conserve.
- [Recette et limites](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v51/M51-C-codex.md) sur la [candidate autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v51.html).

## mimosa v50

- Rectangle et lasso partagent les modes « Objets touchés » et « Entièrement inclus ». Un segment qui traverse la zone peut être sélectionné même si ses extrémités sont dehors. Maj ajoute ou retire les objets visés.
- En montage, le cadre commun affiche le pivot, une poignée de rotation par pas de 30° et quatre coins pour le redimensionnement proportionnel. Le raccourci R agit sur le groupe. Les références aux bornes restent attachées.
- Les commandes de rotation et de miroir du dessin utilisent la moyenne des centres des objets et des positions atomiques. Le choix du pivot sur un atome reste disponible.
- [Recette et limites](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v50/M50-C-codex.md) sur la [candidate autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v50.html). Format des projets inchangé.

## mimosa v49

- Pages propose de récupérer la copie précédente lorsqu’elle est disponible. L’ouverture vérifie le projet complet et permet de revenir au projet précédent pendant la session.
- Une entrée locale illisible suspend les écritures, y compris à la fermeture. Le bandeau permet de télécharger le projet ou les données illisibles avant de confirmer leur remplacement. Les préférences sont lues séparément.
- Un dépassement de quota ou une modification détectée dans une autre fenêtre déclenche une alerte avec téléchargement manuel. La copie de secours utilise l’espace restant après la sauvegarde principale.
- Le format de projet reste inchangé. La [recette v49](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v49/M49-C-codex.md) couvre les historiques par page, la duplication de circuit et le refus d’un fichier invalide sur l’[autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v49.html).

## mimosa v48

- Structure, dessin et montage utilisent les mêmes unités de molette. Le zoom reste centré sur le pointeur dans les limites de chaque surface. Un pincement et sa molette simultanée comptent pour un seul geste.
- Le bouton central déplace la vue en conservant la sélection. Les champs et dialogues gardent le défilement. En montage, F indique comment cadrer quand la sélection est vide.
- Les vues sont mémorisées par page pendant la session et, en montage, par atelier et par montage. Le dessin masqué attend de redevenir visible pour se cadrer. Aucun changement de format de projet.
- [Recette M48-C](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v48/M48-C-codex.md) sur la [candidate autonome](https://github.com/ForEntasia/mimosa/blob/archives/versions/mimosa-v48.html). Firefox reste à vérifier sur cette candidate.

## mimosa v47

- Recherche par nom, clé, catégorie, source et alias français ou anglais dans les symboles de chimie et des huit ateliers physiques. Le filtre ignore les accents et la casse. Les mots-clés anglais sont complétés pour la verrerie, les circuits et la physique.
- Vignettes avec provenance, favoris et huit derniers symboles utilisés par atelier. Les anciens favoris optiques et mécaniques restent lisibles. Les préférences sont séparées des fichiers de projet.
- Navigation par flèches, placement au centre par Entrée et effacement par Échap. Le clic et le dépôt utilisent la même création de pièce. Les imports et études optiques gardent leur dialogue.
- [Recette et limites](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v47/M47-C-codex.md). Les documents restent compatibles avec la v46.

## mimosa v46

- En fenêtre étroite ou basse, les propriétés du montage défilent horizontalement pour garder les champs visibles au clavier.
- Inspecteur commun en structure, dessin et montage. Les propriétés dépendent des objets choisis et de leur calque. Les valeurs hétérogènes restent propres à chaque objet tant que le champ correspondant ne change pas.
- Aperçu SVG temporaire, validation à Entrée ou à la sortie du champ et abandon par Échap. Une seule entrée d’historique pour le groupe. Une cible devenue invalide empêche la validation.
- Contrôles de couleur, charge, taille de texte, échelle et libellés selon les capacités de la sélection. Les guides et les fils de montage conservent leurs outils spécialisés.
- Même format de sauvegarde. Test de reprise d’un fichier v45 puis export et réimport d’un projet à deux pages. [Résultats et limites](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v46/M46-C-recette.md).

## mimosa v45

- Menus contextuels communs aux deux canevas. Clic secondaire, Maj+F10 et touche Menu. Le fond cible le document. Une cible hors du groupe propose ses propres commandes et la validation applique la sélection provisoire.
- Atomes, liaisons et dessins proposent leurs commandes spécifiques. Les montages permettent notamment rotation, légende, cadrage et sélection du système relié. La suppression contrôle aussi les objets indirectement touchés sur les calques protégés.
- Navigation par initiale, flèches, Début et Fin sur les actions disponibles. Les raccourcis affichés fonctionnent dans le menu. Échap rend le focus à la feuille.
- Aucun changement de format. [Contrôles et limites](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v45/M45-C-recette.md).

## mimosa v44

- Les domaines Chimie et Physique précèdent les ateliers sur une rangée commune. Le domaine, l’atelier et l’outil actifs sont signalés séparément. Les quatre actions sur les fichiers forment un groupe, suivi de l’historique.
- Les menus s’ouvrent dans les limites de la fenêtre. Les sous-menus se développent dans le menu défilant. La sortie du focus et Échap referment le menu. Les boutons de sélection partagent les mêmes repères graphiques.
- En montage, deux commandes indépendantes replient les symboles et les modèles. La feuille récupère la colonne libérée. Les recherches réaffichent le champ voulu, y compris depuis l’onglet Calques. En mécanique, E ou un double clic sur une pièce ordinaire réaffiche sa légende.
- Correction du dessin invisible à 600 × 768 en électricité et en optique. Les barres ont désormais un défilement interne quand la hauteur manque. Le panneau des modèles démarre replié jusqu’à 850 px et la bibliothèque jusqu’à 480 px en l’absence de préférences. Une commande hors champ peut nécessiter un défilement ou Tab.
- Deux préférences de poste ajoutées, sans migration des documents ni changement des dessins scientifiques ou des crédits. Le thème sombre préserve les miniatures et feuilles de montage sur fond clair. [Mesures et contrôles](https://github.com/ForEntasia/mimosa/blob/archives/rapports/v44/M44-C-codex.md).

## mimosa v43

- Dans chaque atelier de montage, **Système relié** ou **Maj + double-clic** étend la sélection aux pièces reliées par les raccords du dessin. Les pièces masquées et verrouillées restent exclues. **F** cadre le groupe.
- **Édition** donne accès à la copie, au collage, à la duplication et aux outils d’alignement et de répartition. Le presse-papiers interne conserve les liaisons et fonctionne entre les pages du même atelier. Les composants électriques copiés reçoivent des références distinctes pour les noms de type R1, C1 ou L1. Les noms de réseaux sont conservés.
- Les poignées carrées des liaisons souples permettent de changer de borne en conservant les réglages. Un lâcher dans le vide annule le raccordement. Les raccords rigides conservent la commande Détacher.
- Des traits temporaires indiquent l’alignement sur un centre voisin. Alt suspend l’accrochage. Appuyer sur Maj pendant le déplacement contraint le mouvement à un axe.
- En chimie moléculaire, un cercle marque la cible d’une liaison ou d’une flèche. Échap annule le geste en cours. Les menus de dessin et de structure permettent de cadrer uniquement la sélection.

## mimosa v42

- Montages de physique et de chimie : création de liaisons par glissement depuis une borne, avec cible mise en évidence pendant le geste. Une dépose incompatible annule le geste. Le glisser-déposer depuis la bibliothèque affiche aussi le fantôme et le point d’accrochage.
- Électrocinétique : le glissement vers un fil existant peut créer une jonction.
- Verrerie : aperçu de la position et de l’orientation de la pièce mobile avant emboîtement. L’accrochage obtenu en déplaçant une pièce est signalé.
- Mécanismes moléculaires : deux poignées réaffectent les ancres d’une flèche courbe ou détachent ses extrémités. La poignée centrale conserve son rôle.
- Fichier autonome : restauration de l’export de la recherche asynchrone de structures.

## mimosa v41

- Zoom à la molette ou au pavé tactile, centré sur le pointeur, dans les espaces de dessin.
- Sélection de tous les objets de la page avec Ctrl+A ou Cmd+A. Sélection par rectangle et lasso dans les montages de toutes les disciplines et sur la planche chimique.
- Rotation par pas de 30° avec la poignée, le raccourci et la saisie d’angle.

## mimosa v40

- Bibliothèque vectorielle scientifique commune aux ateliers, avec recherche français–anglais, crédits par illustration et fonctionnement hors ligne. Les nouveaux dessins calibrés utilisent les ancres existantes. Les autres illustrations renouvelées servent de miniatures.
- Les symboles calibrés disposent d’un réglage du trait, de l’opacité et de la symétrie. Les SVG exportés incorporent leurs attributions.
- Les nouvelles sauvegardes automatiques prennent le nom de Mimosa. Pour transférer les sauvegardes automatiques précédentes, exporte-les depuis la version d’origine puis importe les fichiers.

- Nouveau logo en forme de brin de mimosa dans l’application et dans l’onglet du navigateur. Le fichier autonome embarque l’icône.
- Le nom Mimosa est utilisé dans l’interface, la documentation et les en-têtes des nouveaux exports. Les fichiers exportés par les anciennes versions restent lisibles.
- Dans **Physique → Mécanique**, les étoiles enregistrent les symboles favoris. **Récents** affiche les huit derniers types de symboles posés, par clic ou glisser-déposer. Ces listes sont mémorisées dans le navigateur.
- La courbure choisie dans le dialogue d’une trajectoire est enregistrée. L’inversion du tracé conserve sa forme et la position du repère de Frenet associé.

[Comparer les sources v39 et v40](https://github.com/ForEntasia/mimosa/compare/v39...v40)

## mimosa v39

Instantané historique **19.17**. Évolution depuis **mimosa v38**.

Sélection multiple, déplacement groupé, calques, organisation des objets et vue propre en mécanique.

<details><summary>Détails documentés à l’époque</summary>

Dans **Physique → Mécanique**, utilise **Rectangle**, **Lasso** ou **Maj + clic** pour sélectionner plusieurs éléments. Glisse ensuite un élément sélectionné pour déplacer l’ensemble. **Alt + clic** parcourt les éléments superposés. Le panneau **Sélection** contient le copier-coller, la duplication et les opérations d’alignement, de répartition et de symétrie.
L’onglet **Calques** permet de masquer, verrouiller, renommer et créer des calques. Le calque d’une sélection se règle dans **Sélection**. Les exports affichent les calques visibles. **Vue propre** masque la grille et les poignées à l’écran.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/mountselection.js`

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/index.html`
- `dist/mounteditor.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `dist/style.css`
- `package.json`
- `scripts/offline.py`
- `test/mechanics.test.js`
- `test/offline.test.js`
- `test/opendocument.test.js`

[Comparer les sources v38 et v39](https://github.com/ForEntasia/mimosa/compare/v38...v39)

</details>

## mimosa v38

Instantané historique **19.16**. Évolution depuis **mimosa v37**.

Refonte de l’atelier mécanique, tracé direct, inspecteur et nouveaux schémas de base.

<details><summary>Détails documentés à l’époque</summary>

Dans **Physique → Mécanique**, **Construction…** crée des repères cylindrique ou sphérique liés à O et à la projection horizontale H. Déplace H pour modifier la position dans le plan horizontal, ou glisse M verticalement pour changer son altitude. Le bouton **TikZ** exporte les primitives vectorielles du montage courant dans un fichier à inclure dans un document LaTeX qui charge TikZ. Voir `docs/Refonte-Mecanique-19.16.md`.
**Physique → Mécanique** propose un panneau de sélection à droite et un menu de tracé à côté de **Relier**. Pour tracer sans ouvrir de dialogue, choisis un type et glisse d’une ancre vers une autre ancre ou vers la feuille. Une fois la liaison sélectionnée, déplace les extrémités libres directement à la souris. Voir `docs/Refonte-Mecanique-19.16.md`.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `docs/Refonte-Mecanique-19.16.md`

**Modifiés**

- `README.md`
- `dist/index.html`
- `dist/mechanics.js`
- `dist/mountart.js`
- `dist/mounteditor.js`
- `dist/mountlibrary.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `dist/style.css`
- `package.json`
- `test/offline.test.js`
- `test/opendocument.test.js`

[Comparer les sources v37 et v38](https://github.com/ForEntasia/mimosa/compare/v37...v38)

</details>

## mimosa v37

Instantané historique **19.15**. Évolution depuis **mimosa v36**.

Repères cylindrique et sphérique à point mobile et export TikZ du montage courant.

<details><summary>Détails documentés à l’époque</summary>

Dans **Physique → Mécanique**, **Construction…** crée des repères cylindrique ou sphérique liés à O et à la projection horizontale H. Déplace H pour modifier la position dans le plan horizontal, ou glisse M verticalement pour changer son altitude. Le bouton **TikZ** exporte les primitives vectorielles du montage courant dans un fichier à inclure dans un document LaTeX qui charge TikZ. Voir `docs/Bilan-Mecanique-19.15.md`.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/tikz.js`

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/index.html`
- `dist/mechanics.js`
- `dist/mounteditor.js`
- `dist/mountlibrary.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `dist/opendocument.js`
- `package.json`
- `scripts/offline.py`
- `test/mechanics.test.js`
- `test/offline.test.js`
- `test/opendocument.test.js`

[Comparer les sources v36 et v37](https://github.com/ForEntasia/mimosa/compare/v36...v37)

</details>

## mimosa v36

Instantané historique **19.14**. Évolution depuis **mimosa v35**.

Constructions mécaniques, repères polaire et de Frenet, projections, sommes de vecteurs et cotations.

<details><summary>Détails documentés à l’époque</summary>

Le bouton **Construction…** crée des repères cartésiens, polaires et de Frenet, des projections, la somme ou la différence de deux vecteurs et des cotations d’angle. Les références restent éditables et les constructions suivent leurs déplacements. La palette de modèles permet d’essayer chaque famille. Voir `docs/Bilan-Mecanique-19.14.md` pour la couverture du cahier des charges et les essais.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `docs/Bilan-Mecanique-19.14.md`

**Modifiés**

- `README.md`
- `dist/index.html`
- `dist/mechanics.js`
- `dist/mounteditor.js`
- `dist/mountlibrary.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `package.json`
- `test/mechanics.test.js`
- `test/offline.test.js`
- `test/opendocument.test.js`

[Comparer les sources v35 et v36](https://github.com/ForEntasia/mimosa/compare/v35...v36)

</details>

## mimosa v35

Instantané historique **19.13**. Évolution depuis **mimosa v34**.

Liaisons mécaniques, ressorts, amortisseurs, poulies, pendules et modèles de départ.

<details><summary>Détails documentés à l’époque</summary>

Dans l’atelier de montages, choisis **Physique → Mécanique**. Avec **Relier**, clique sur deux ancres, ou clique dans le vide pour placer une extrémité libre. Choisis ensuite le tracé et sa légende. Un double-clic sur une liaison permet de modifier son style et ses paramètres. Une flèche courbe sélectionnée a une poignée centrale.
Le menu des modèles comprend notamment un bloc sur pente, une machine d’Atwood à fil tangent, un oscillateur à ressort et amortisseur et un pendule à angle réglable. Les quatre utilisent des objets et des liaisons éditables. **Grille mécanique…** règle l’accrochage et le type de grille. Maintiens **Alt** pour placer librement et **Maj** pendant une rotation pour l’accrocher au pas angulaire.
Le suivi détaillé des 66 sections figure dans `docs/Bilan-Mecanique-19.13.md`.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `data/mechanics/Atwood.svg`
- `dist/mechanics.js`
- `docs/Bilan-Mecanique-19.13.md`
- `test/mechanics.test.js`

**Modifiés**

- `README.md`
- `data/SOURCES.md`
- `dist/index.html`
- `dist/mounteditor.js`
- `dist/mountlibrary.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `package.json`
- `scripts/offline.py`
- `test/offline.test.js`
- `test/opendocument.test.js`

[Comparer les sources v34 et v35](https://github.com/ForEntasia/mimosa/compare/v34...v35)

</details>

## mimosa v34

Instantané historique **19.12**. Évolution depuis **mimosa v33**.

Faisceaux parallèles éditables, propagation de rayons et surfaces optiques sphériques.

<details><summary>Détails documentés à l’époque</summary>

Le fichier `docs/Bilan-Optique-19.12.md` détaille les fonctions vérifiées et la couverture du cahier d’exigences.
Dans **Physique → Optique**, utilise **Faisceau parallèle**, puis clique sur le départ et sur la direction. Choisis 2 à 15 rayons et la largeur du faisceau. L’option de propagation utilise les éléments optiques déjà en place. Chaque rayon reste sélectionnable et modifiable séparément. Clique sur l’un d’eux puis sur **Tracé…** pour lire les distances, les indices et les interactions rencontrées.
Pour un miroir concave ou convexe, renseigne le rayon de courbure et, si nécessaire, le diamètre. Sur un dioptre sphérique, un rayon positif place le centre de courbure vers l’aval de l’axe local et un rayon négatif vers l’amont. Renseigne aussi les indices n₁ et n₂. La simulation trace alors la surface calculée. Les modèles du miroir concave, du miroir convexe et du dioptre air–verre illustrent ces réglages.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `docs/Bilan-Optique-19.12.md`

**Modifiés**

- `README.md`
- `data/SOURCES.md`
- `dist/app.js`
- `dist/electric.js`
- `dist/index.html`
- `dist/mounteditor.js`
- `dist/mountlibrary.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `dist/optics.js`
- `docs/Guide.md`
- `docs/Inventaire.md`
- `package.json`
- `scripts/manual_inventory.mjs`
- `test/offline.test.js`
- `test/optics.test.js`

**Retirés**

- `docs/Bilan-Optique-19.11.md`

[Comparer les sources v33 et v34](https://github.com/ForEntasia/mimosa/compare/v33...v34)

</details>

## mimosa v33

Instantané historique **19.11**. Évolution depuis **mimosa v32**.

Catalogue photonique, montage Dean–Stark, doublets non liants et corrections de rendu et de circuits.

<details><summary>Détails documentés à l’époque</summary>

Le fichier `docs/Bilan-Optique-19.11.md` détaille les fonctions vérifiées et la couverture du cahier d’exigences.
- Dans les ateliers de montages, survole la grille après avoir choisi un composant. La silhouette grise indique la position de pose. Clique sur l’objet, tire un coin du cadre pour le redimensionner ou sa poignée ronde pour le tourner. Tire l’objet lui-même pour le déplacer. La taille modifie le dessin. Elle conserve les valeurs physiques saisies.
- **Physique → Optique → Diffraction…** affiche une figure calculée et son profil. Le modèle **Diffraction par une fente** inclut directement les deux. Si le laser et l’ouverture sont liés à l’étude, les paramètres se synchronisent. La distance d’observation est réglée dans l’étude.
- Le bouton **Numéroter les nœuds** donne un nom aux conducteurs qui relient au moins trois composants électriques distincts. La résolution du circuit tient aussi compte des liaisons en série.
- En **Structure**, le bouton **Doublets** ou **L** parcourt les nombres de doublets d’un atome. Le menu **Options → Représentation → Doublets automatiques** active le calcul à partir des liaisons, hydrogènes et charges. Les doublets sont représentés par des traits.
- La commande **Formes mésomères** propose chaque forme une seule fois dans la série. Les flèches indiquent la transition sélectionnée et leur cible est indiquée dans la légende. Les doublets et les lacunes des centres trivalents concernés sont visibles.
- **Chimie → Montages → Modèles** donne accès aux nouveaux TP PC et PC*, dont le Dean–Stark, l’hydrodistillation, l’iodométrie, le titrage conductimétrique et le suivi cinétique par absorption.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `docs/Bilan-Optique-19.11.md`
- `exports-electricite/electricite-01.svg`
- `exports-electricite/electricite-02.svg`
- `exports-electricite/electricite-03.svg`
- `exports-electricite/electricite-04.svg`
- `exports-electricite/electricite-05.svg`
- `exports-electricite/electricite-06.svg`
- `exports-electricite/electricite-07.svg`
- `exports-electricite/electricite-08.svg`
- `exports-electricite/electricite-09.svg`
- `exports-electricite/electricite-10.svg`
- `exports-electricite/electricite-11.svg`
- `exports-electricite/electricite-12.svg`
- `exports-electricite/electricite-13.svg`
- `exports-electricite/electricite-14.svg`
- `exports-electricite/electricite-15.svg`
- `exports-electricite/electricite-16.svg`
- `exports-electricite/electricite-17.svg`
- `exports-electricite/electricite-18.svg`
- `exports-electricite/electricite-19.svg`
- `exports-electricite/electricite-20.svg`
- `exports-electricite/electricite-21.svg`
- `exports-electricite/electricite-22.svg`
- `exports-electricite/electricite-23.svg`
- `exports-electricite/electricite-24.svg`
- `exports-electricite/electricite-25.svg`
- `exports-electricite/electricite-26.svg`
- `exports-electricite/electricite-27.svg`
- `exports-electricite/electricite-28.svg`
- `exports-electricite/electricite-29.svg`
- `exports-electricite/electricite-30.svg`
- `exports-electricite/electricite-31.svg`
- `exports-electricite/electricite-32.svg`
- `exports-electricite/electricite-33.svg`
- `exports-electricite/electricite-34.svg`
- `exports-electricite/electricite-35.svg`
- `exports-electricite/electricite-36.svg`
- `exports-electricite/electricite-37.svg`
- `exports-electricite/electricite-38.svg`
- `exports-electricite/electricite-39.svg`
- `exports-electricite/electricite-40.svg`
- `exports-electricite/electricite-41.svg`
- `exports-electricite/electricite-42.svg`
- `exports-electricite/electricite-43.svg`
- `exports-electricite/electricite-44.svg`
- `exports-electricite/electricite-45.svg`
- `exports-electricite/electricite-46.svg`
- `exports-electricite/electricite-47.svg`
- `exports-electricite/electricite-48.svg`
- `exports-electricite/electricite-49.svg`
- `exports-electricite/electricite-50.svg`
- `exports-electricite/electricite-51.svg`
- `exports-electricite/electricite-52.svg`
- `exports-electricite/electricite-53.svg`
- `exports-electricite/electricite-54.svg`
- `exports-electricite/electricite-55.svg`
- `exports-electricite/electricite-56.svg`
- `exports-electricite/electricite-57.svg`
- `exports-electricite/electricite-58.svg`
- `exports-electricite/electricite-59.svg`
- `exports-electricite/electricite-60.svg`
- `exports-electricite/electricite-61.svg`
- `exports-electricite/electricite-62.svg`
- `exports-electricite/electricite-63.svg`
- `exports-electricite/electricite-64.svg`
- `exports-electricite/electricite-65.svg`
- `exports-electricite/electricite-66.svg`
- `exports-electricite/electricite-67.svg`
- `exports-electricite/electricite-68.svg`
- `exports-electricite/electricite-69.svg`
- `exports-electricite/electricite-70.svg`
- `exports-electricite/electricite-71.svg`
- `exports-electricite/electricite-72.svg`
- `exports-electricite/electricite-73.svg`
- `exports-electricite/electricite-74.svg`
- `exports-electricite/electricite-75.svg`
- `exports-electricite/electricite-76.svg`
- `exports-electricite/electricite-77.svg`
- `exports-electricite/electricite-78.svg`
- `exports-electricite/electricite-79.svg`
- `exports-electricite/electricite-80.svg`
- `exports-electricite/electricite-81.svg`
- `exports-electricite/electricite-82.svg`
- `exports-electricite/electricite-83.svg`
- `exports-electricite/electricite-84.svg`
- `exports-electricite/electricite-85.svg`
- `exports-electricite/electricite-86.svg`
- `exports-electricite/electricite-87.svg`
- `exports-electricite/index.json`

**Modifiés**

- `README.md`
- `data/SOURCES.md`
- `data/optics/photonics/index.json`
- `dist/app.js`
- `dist/electric.js`
- `dist/index.html`
- `dist/mountart.js`
- `dist/mounteditor.js`
- `dist/mountlibrary.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `dist/opticassets.js`
- `dist/opticcatalog.js`
- `dist/optics.js`
- `dist/opticsview.js`
- `dist/render.js`
- `dist/resonance.js`
- `dist/style.css`
- `docs/Guide.md`
- `docs/Inventaire.md`
- `package.json`
- `scripts/manual_inventory.mjs`
- `scripts/offline.py`
- `scripts/optical_catalog.py`
- `test/mounts.test.js`
- `test/offline.test.js`
- `test/opendocument.test.js`
- `test/optics.test.js`

**Retirés**

- `docs/Bilan-Optique-19.10.md`

[Comparer les sources v32 et v33](https://github.com/ForEntasia/mimosa/compare/v32...v33)

</details>

## mimosa v32

Instantané historique **19.10.1**. Évolution depuis **mimosa v31**.

Instantané intermédiaire de l’atelier optique avec intégration du catalogue de symboles photoniques et son générateur.
Instantané de travail conservé dans les sources locales.


<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `data/optics/photonics/LICENSE`
- `data/optics/photonics/f-collimator.svg`
- `data/optics/photonics/f-smf28-side.svg`
- `data/optics/photonics/fs-adjustable-slit.svg`
- `data/optics/photonics/fs-aspheric-lens.svg`
- `data/optics/photonics/fs-autocollimator.svg`
- `data/optics/photonics/fs-bcv-lens.svg`
- `data/optics/photonics/fs-bcx-lens.svg`
- `data/optics/photonics/fs-beam-dump.svg`
- `data/optics/photonics/fs-beam-profiler.svg`
- `data/optics/photonics/fs-blazed-grating.svg`
- `data/optics/photonics/fs-breadboard-small.svg`
- `data/optics/photonics/fs-bs-cube.svg`
- `data/optics/photonics/fs-ccd-camera.svg`
- `data/optics/photonics/fs-compact-spectrometer.svg`
- `data/optics/photonics/fs-concave-mirror.svg`
- `data/optics/photonics/fs-convex-mirror.svg`
- `data/optics/photonics/fs-cylindrical-pcx.svg`
- `data/optics/photonics/fs-equilateral-prism.svg`
- `data/optics/photonics/fs-fizeau-interferometer.svg`
- `data/optics/photonics/fs-flat-mirror.svg`
- `data/optics/photonics/fs-goniometer.svg`
- `data/optics/photonics/fs-hene-laser.svg`
- `data/optics/photonics/fs-ir-card.svg`
- `data/optics/photonics/fs-iris.svg`
- `data/optics/photonics/fs-keplerian-expander.svg`
- `data/optics/photonics/fs-laser-line-filter.svg`
- `data/optics/photonics/fs-mach-zehnder.svg`
- `data/optics/photonics/fs-meniscus-lens.svg`
- `data/optics/photonics/fs-mercury-lamp.svg`
- `data/optics/photonics/fs-michelson-interferometer.svg`
- `data/optics/photonics/fs-microscope-objective.svg`
- `data/optics/photonics/fs-mirror-mount.svg`
- `data/optics/photonics/fs-nd-filter.svg`
- `data/optics/photonics/fs-oap-mirror.svg`
- `data/optics/photonics/fs-optical-window.svg`
- `data/optics/photonics/fs-pcv-lens.svg`
- `data/optics/photonics/fs-pcx-lens.svg`
- `data/optics/photonics/fs-photodiode.svg`
- `data/optics/photonics/fs-power-meter.svg`
- `data/optics/photonics/fs-qwp.svg`
- `data/optics/photonics/fs-sheet-polarizer.svg`
- `data/optics/photonics/fs-transmission-grating.svg`
- `data/optics/photonics/fs-wire-grid-polarizer.svg`
- `data/optics/photonics/fs-wollaston-prism.svg`
- `data/optics/photonics/index.json`
- `dist/opticcatalog.js`
- `scripts/optical_catalog.py`

**Modifiés**

- `dist/app.js`
- `dist/index.html`
- `dist/mounteditor.js`
- `dist/mountlibrary.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `dist/opticassets.js`
- `dist/optics.js`
- `dist/opticsview.js`
- `dist/style.css`
- `scripts/offline.py`
- `test/offline.test.js`
- `test/opendocument.test.js`
- `test/optics.test.js`

**Retirés**

- `exports-electricite/electricite-01.svg`
- `exports-electricite/electricite-02.svg`
- `exports-electricite/electricite-03.svg`
- `exports-electricite/electricite-04.svg`
- `exports-electricite/electricite-05.svg`
- `exports-electricite/electricite-06.svg`
- `exports-electricite/electricite-07.svg`
- `exports-electricite/electricite-08.svg`
- `exports-electricite/electricite-09.svg`
- `exports-electricite/electricite-10.svg`
- `exports-electricite/electricite-11.svg`
- `exports-electricite/electricite-12.svg`
- `exports-electricite/electricite-13.svg`
- `exports-electricite/electricite-14.svg`
- `exports-electricite/electricite-15.svg`
- `exports-electricite/electricite-16.svg`
- `exports-electricite/electricite-17.svg`
- `exports-electricite/electricite-18.svg`
- `exports-electricite/electricite-19.svg`
- `exports-electricite/electricite-20.svg`
- `exports-electricite/electricite-21.svg`
- `exports-electricite/electricite-22.svg`
- `exports-electricite/electricite-23.svg`
- `exports-electricite/electricite-24.svg`
- `exports-electricite/electricite-25.svg`
- `exports-electricite/electricite-26.svg`
- `exports-electricite/electricite-27.svg`
- `exports-electricite/electricite-28.svg`
- `exports-electricite/electricite-29.svg`
- `exports-electricite/electricite-30.svg`
- `exports-electricite/electricite-31.svg`
- `exports-electricite/electricite-32.svg`
- `exports-electricite/electricite-33.svg`
- `exports-electricite/electricite-34.svg`
- `exports-electricite/electricite-35.svg`
- `exports-electricite/electricite-36.svg`
- `exports-electricite/electricite-37.svg`
- `exports-electricite/electricite-38.svg`
- `exports-electricite/electricite-39.svg`
- `exports-electricite/electricite-40.svg`
- `exports-electricite/electricite-41.svg`
- `exports-electricite/electricite-42.svg`
- `exports-electricite/electricite-43.svg`
- `exports-electricite/electricite-44.svg`
- `exports-electricite/electricite-45.svg`
- `exports-electricite/electricite-46.svg`
- `exports-electricite/electricite-47.svg`
- `exports-electricite/electricite-48.svg`
- `exports-electricite/electricite-49.svg`
- `exports-electricite/electricite-50.svg`
- `exports-electricite/electricite-51.svg`
- `exports-electricite/electricite-52.svg`
- `exports-electricite/electricite-53.svg`
- `exports-electricite/electricite-54.svg`
- `exports-electricite/electricite-55.svg`
- `exports-electricite/electricite-56.svg`
- `exports-electricite/electricite-57.svg`
- `exports-electricite/electricite-58.svg`
- `exports-electricite/electricite-59.svg`
- `exports-electricite/electricite-60.svg`
- `exports-electricite/electricite-61.svg`
- `exports-electricite/electricite-62.svg`
- `exports-electricite/electricite-63.svg`
- `exports-electricite/electricite-64.svg`
- `exports-electricite/electricite-65.svg`
- `exports-electricite/electricite-66.svg`
- `exports-electricite/electricite-67.svg`
- `exports-electricite/electricite-68.svg`
- `exports-electricite/electricite-69.svg`
- `exports-electricite/electricite-70.svg`
- `exports-electricite/electricite-71.svg`
- `exports-electricite/electricite-72.svg`
- `exports-electricite/electricite-73.svg`
- `exports-electricite/electricite-74.svg`
- `exports-electricite/electricite-75.svg`
- `exports-electricite/electricite-76.svg`
- `exports-electricite/electricite-77.svg`
- `exports-electricite/electricite-78.svg`
- `exports-electricite/electricite-79.svg`
- `exports-electricite/electricite-80.svg`
- `exports-electricite/electricite-81.svg`
- `exports-electricite/electricite-82.svg`
- `exports-electricite/electricite-83.svg`
- `exports-electricite/electricite-84.svg`
- `exports-electricite/electricite-85.svg`
- `exports-electricite/electricite-86.svg`
- `exports-electricite/electricite-87.svg`
- `exports-electricite/index.json`

[Comparer les sources v31 et v32](https://github.com/ForEntasia/mimosa/compare/v31...v32)

</details>

## mimosa v31

Instantané historique **19.10**. Évolution depuis **mimosa v30**.

Atelier optique, figures et constructions liées, import de symboles et réglage des surfaces.

<details><summary>Détails documentés à l’époque</summary>

Ouvre **Physique → Optique**. Choisis un modèle ou dispose tes composants. Un double-clic donne accès aux propriétés optiques, à la présentation du symbole et aux tracés éditables des SVG du catalogue ou importés.
- Pour une construction liée, place une lentille et un objet AB sur le même axe. Renseigne la focale puis utilise **Construire l’image**. Les prolongements virtuels sont pointillés.
- Pour tracer à la main, utilise **Axe optique** ou **Rayon lumineux**. Dans **Tracé…**, choisis le style et les attaches. L’option de propagation utilise les surfaces simples compatibles.
- Dans **Études et calculs**, choisis une expérience, règle ses valeurs puis insère-la sur la grille. Sélectionne la carte pour consulter les résultats, la modifier ou exporter ses données.
- Un clic droit sur une miniature d’optique ajoute ou retire un favori. **Bibliothèque personnelle → Symbole SVG importé** accepte un fichier local ou du code SVG compatible avec une licence renseignée.
- **Vue propre**, en haut, masque la grille et les repères d’édition pour la capture. Les vrais nœuds électriques, textes, rayons et éléments chimiques restent affichés.
- Les flèches chimiques gardent un espace autour des symboles atomiques. Le dessin et les exports utilisent la même géométrie d’affichage.
Le fichier `docs/Bilan-Optique-19.10.md` détaille les fonctions vérifiées et la couverture du cahier d’exigences.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `data/optics/BeamSplitter.svg`
- `data/optics/IdealLens.svg`
- `data/optics/LICENSE-APACHE.txt`
- `dist/opticassets.js`
- `dist/optics.js`
- `dist/opticsview.js`
- `docs/Bilan-Optique-19.10.md`
- `test/optics.test.js`

**Modifiés**

- `README.md`
- `data/SOURCES.md`
- `dist/app.js`
- `dist/index.html`
- `dist/mounteditor.js`
- `dist/mountlibrary.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `dist/opendocument.js`
- `dist/render.js`
- `dist/style.css`
- `docs/Guide.md`
- `docs/Inventaire.md`
- `package.json`
- `scripts/manual_inventory.mjs`
- `scripts/offline.py`
- `test/offline.test.js`
- `test/opendocument.test.js`

[Comparer les sources v30 et v31](https://github.com/ForEntasia/mimosa/compare/v30...v31)

</details>

## mimosa v30

Instantané historique **19.9.2**. Évolution depuis **mimosa v29**.

Deux entrées Chimie et Physique, avec catégories de symboles et modèles par discipline.

<details><summary>Détails documentés à l’époque</summary>

Les deux onglets principaux sont **Chimie** et **Physique**. Sous **Chimie**, choisis **Structure**, **Dessin** ou **Montages**. Chaque module a ses menus et ses panneaux. Les spectres et l’analyse moléculaire sont accessibles dans **Structure**.
Sous **Physique**, choisis l’une des huit bibliothèques. Chaque discipline affiche ses modèles et ses catégories de symboles, par exemple **Dipôles passifs et protections** en électricité ou **Lentilles et miroirs** en optique. Les annotations sont disponibles dans chaque discipline. Le champ de recherche et le filtre s’appliquent à la bibliothèque active.
Un ancien montage mixte est rangé selon la discipline la plus représentée parmi ses éléments spécialisés, hors câblage électrique et instrumentation générale. En cas d’égalité, le premier élément spécialisé départage les disciplines. Les montages composés uniquement d’éléments électriques ou d’instruments généraux sont rangés d’après ces composants. Quand plusieurs montages de la page relèvent de la même discipline, le sélecteur **Montage de la page** permet de passer de l’un à l’autre.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/index.html`
- `dist/mounteditor.js`
- `dist/mountlibrary.js`
- `dist/style.css`
- `docs/Guide.md`
- `docs/Inventaire.md`
- `package.json`
- `scripts/manual_inventory.mjs`
- `test/offline.test.js`

[Comparer les sources v29 et v30](https://github.com/ForEntasia/mimosa/compare/v29...v30)

</details>

## mimosa v29

Instantané historique **19.9.1**. Évolution depuis **mimosa v28**.

Menus contextualisés, espaces de travail disciplinaires et rotation.

<details><summary>Détails documentés à l’époque</summary>

Structure, Dessin, Montages de chimie et Physique ont des menus et des panneaux adaptés à leur usage. Le moteur d’analyse et les spectres moléculaires sont accessibles dans **Structure**. La palette de commandes recherche dans l’espace actif.
Sous **Physique**, choisis Électricité, Optique, Mécanique, Thermodynamique, Fluides, Ondes et acoustique, Électromagnétisme ou Capteurs et mesures. Chaque discipline conserve son propre montage sur la page du projet et affiche sa bibliothèque de modèles. **Toute la physique** permet de dessiner un montage mixte et affiche l’ensemble des modèles. Les anciens dessins sans discipline sont classés d’après leurs composants. Les anciens montages de plusieurs disciplines apparaissent dans Toute la physique.
Sélectionne un objet, puis tire la poignée ronde. **Maj** donne des pas de 15°. Pour saisir un nombre de degrés, utilise **Objets → Rotation…** dans Dessin, ou **Angle…** dans un atelier de montage. Le sens positif est horaire. Les assemblages rigides pivotent ensemble.
Dans les exports Draw et Writer, les formes et textes dont le cadre a pivoté sont incorporés sous forme de SVG. Ils restent modifiables comme objets Mimosa après réimport.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/editorplus.js`
- `dist/geometry.js`
- `dist/index.html`
- `dist/model.js`
- `dist/mounteditor.js`
- `dist/mountlibrary.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `dist/opendocument.js`
- `dist/render.js`
- `dist/style.css`
- `docs/Guide.md`
- `docs/Inventaire.md`
- `package.json`
- `scripts/manual_inventory.mjs`
- `test/mounts.test.js`
- `test/offline.test.js`
- `test/opendocument.test.js`

[Comparer les sources v28 et v29](https://github.com/ForEntasia/mimosa/compare/v28...v29)

</details>

## mimosa v28

Instantané historique **19.9**. Évolution depuis **mimosa v27**.

Propriétés optiques, guides et tracés plus précis.

<details><summary>Détails documentés à l’époque</summary>

**Physique → Optique** permet de tracer un axe en pointillés et des rayons orientés. Clique sur les deux extrémités, avec **Maj** pour aligner le tracé. Pour un rayon, clique sur une borne optique si tu veux l’attacher au composant.
Sélectionne un objet puis **Caractéristiques optiques**. La focale et la vergence sont liées par C = 1000/f′ lorsque f′ est en millimètres. Les caractéristiques disponibles dépendent de l’objet et apparaissent sur le schéma. Les rayons sont des tracés éditables.
Les numéros électriques sont placés près des jonctions dessinées ou des bornes. Dans **Chimie → Dessin**, le clic sur un tracé ouvre le choix des pointes, même si l’outil Arc ou Ligne est encore actif. Le bouton **Pointes de flèche** ouvre aussi ce choix pour le tracé sélectionné.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/index.html`
- `dist/mounteditor.js`
- `dist/mountlibrary.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `docs/Guide.md`
- `docs/Inventaire.md`
- `package.json`
- `scripts/manual_inventory.mjs`
- `test/offline.test.js`
- `test/opendocument.test.js`

[Comparer les sources v27 et v28](https://github.com/ForEntasia/mimosa/compare/v27...v28)

</details>

## mimosa v27

Instantané historique **19.8**. Évolution depuis **mimosa v26**.

Amélioration des montages et des outils de tracé.

<details><summary>Détails documentés à l’époque</summary>

Voir [Numérotation, calcul symbolique et légendes](https://github.com/ForEntasia/mimosa/blob/archives/documents/docs/Montages-Et-Traces-19.8.md).

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/circuitalgebra.js`
- `dist/circuitsolve.js`
- `docs/Montages-Et-Traces-19.8.md`

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/electric.js`
- `dist/index.html`
- `dist/model.js`
- `dist/mounteditor.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `dist/render.js`
- `dist/style.css`
- `docs/Guide.md`
- `docs/Inventaire.md`
- `package.json`
- `scripts/manual_inventory.mjs`
- `scripts/offline.py`
- `test/electric.test.js`
- `test/offline.test.js`
- `test/opendocument.test.js`

[Comparer les sources v26 et v27](https://github.com/ForEntasia/mimosa/compare/v26...v27)

</details>

## mimosa v26

Instantané historique **19.7**. Évolution depuis **mimosa v25**.

Outils de texte, symboles et annotations en mode Structure.

<details><summary>Détails documentés à l’époque</summary>

Les outils **T** et **A** sont en bas de la barre d’atomes. **T** place une annotation multiligne avec choix de police, taille, gras, italique et soulignement. Clique sur un texte existant avec **T** pour l’éditer. **A** remplace l’étiquette graphique d’un atome. Efface le champ pour rétablir l’affichage habituel. Le fichier Mimosa conserve ces annotations. Les formats chimiques continuent à utiliser les éléments réels.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/index.html`
- `dist/model.js`
- `dist/opendocument.js`
- `dist/render.js`
- `dist/style.css`
- `docs/Guide.md`
- `docs/Inventaire.md`
- `package.json`
- `scripts/manual_inventory.mjs`
- `test/offline.test.js`
- `test/opendocument.test.js`

[Comparer les sources v25 et v26](https://github.com/ForEntasia/mimosa/compare/v25...v26)

</details>

## mimosa v25

Instantané historique **19.6**. Évolution depuis **mimosa v24**.

Atelier électrique, calcul de circuits et modèles électriques supplémentaires.

<details><summary>Détails documentés à l’époque</summary>

La vue **Physique → Électricité** rassemble 87 montages modifiables. Les symboles européens sont disponibles à la pose et dans les modèles. Pour les fils, les jonctions, les noms de réseaux et l’édition des fiches de composants, voir [Guide de l’atelier électrique](https://github.com/ForEntasia/mimosa/blob/archives/documents/docs/Atelier-Electrique-19.6.md).

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/circuits.js`
- `dist/electric.js`
- `docs/Atelier-Electrique-19.6.md`
- `exports-electricite/electricite-01.svg`
- `exports-electricite/electricite-02.svg`
- `exports-electricite/electricite-03.svg`
- `exports-electricite/electricite-04.svg`
- `exports-electricite/electricite-05.svg`
- `exports-electricite/electricite-06.svg`
- `exports-electricite/electricite-07.svg`
- `exports-electricite/electricite-08.svg`
- `exports-electricite/electricite-09.svg`
- `exports-electricite/electricite-10.svg`
- `exports-electricite/electricite-11.svg`
- `exports-electricite/electricite-12.svg`
- `exports-electricite/electricite-13.svg`
- `exports-electricite/electricite-14.svg`
- `exports-electricite/electricite-15.svg`
- `exports-electricite/electricite-16.svg`
- `exports-electricite/electricite-17.svg`
- `exports-electricite/electricite-18.svg`
- `exports-electricite/electricite-19.svg`
- `exports-electricite/electricite-20.svg`
- `exports-electricite/electricite-21.svg`
- `exports-electricite/electricite-22.svg`
- `exports-electricite/electricite-23.svg`
- `exports-electricite/electricite-24.svg`
- `exports-electricite/electricite-25.svg`
- `exports-electricite/electricite-26.svg`
- `exports-electricite/electricite-27.svg`
- `exports-electricite/electricite-28.svg`
- `exports-electricite/electricite-29.svg`
- `exports-electricite/electricite-30.svg`
- `exports-electricite/electricite-31.svg`
- `exports-electricite/electricite-32.svg`
- `exports-electricite/electricite-33.svg`
- `exports-electricite/electricite-34.svg`
- `exports-electricite/electricite-35.svg`
- `exports-electricite/electricite-36.svg`
- `exports-electricite/electricite-37.svg`
- `exports-electricite/electricite-38.svg`
- `exports-electricite/electricite-39.svg`
- `exports-electricite/electricite-40.svg`
- `exports-electricite/electricite-41.svg`
- `exports-electricite/electricite-42.svg`
- `exports-electricite/electricite-43.svg`
- `exports-electricite/electricite-44.svg`
- `exports-electricite/electricite-45.svg`
- `exports-electricite/electricite-46.svg`
- `exports-electricite/electricite-47.svg`
- `exports-electricite/electricite-48.svg`
- `exports-electricite/electricite-49.svg`
- `exports-electricite/electricite-50.svg`
- `exports-electricite/electricite-51.svg`
- `exports-electricite/electricite-52.svg`
- `exports-electricite/electricite-53.svg`
- `exports-electricite/electricite-54.svg`
- `exports-electricite/electricite-55.svg`
- `exports-electricite/electricite-56.svg`
- `exports-electricite/electricite-57.svg`
- `exports-electricite/electricite-58.svg`
- `exports-electricite/electricite-59.svg`
- `exports-electricite/electricite-60.svg`
- `exports-electricite/electricite-61.svg`
- `exports-electricite/electricite-62.svg`
- `exports-electricite/electricite-63.svg`
- `exports-electricite/electricite-64.svg`
- `exports-electricite/electricite-65.svg`
- `exports-electricite/electricite-66.svg`
- `exports-electricite/electricite-67.svg`
- `exports-electricite/electricite-68.svg`
- `exports-electricite/electricite-69.svg`
- `exports-electricite/electricite-70.svg`
- `exports-electricite/electricite-71.svg`
- `exports-electricite/electricite-72.svg`
- `exports-electricite/electricite-73.svg`
- `exports-electricite/electricite-74.svg`
- `exports-electricite/electricite-75.svg`
- `exports-electricite/electricite-76.svg`
- `exports-electricite/electricite-77.svg`
- `exports-electricite/electricite-78.svg`
- `exports-electricite/electricite-79.svg`
- `exports-electricite/electricite-80.svg`
- `exports-electricite/electricite-81.svg`
- `exports-electricite/electricite-82.svg`
- `exports-electricite/electricite-83.svg`
- `exports-electricite/electricite-84.svg`
- `exports-electricite/electricite-85.svg`
- `exports-electricite/electricite-86.svg`
- `exports-electricite/electricite-87.svg`
- `exports-electricite/index.json`
- `test/electric.test.js`

**Modifiés**

- `README.md`
- `dist/index.html`
- `dist/mountart.js`
- `dist/mounteditor.js`
- `dist/mountlibrary.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `dist/style.css`
- `docs/Guide.md`
- `docs/Inventaire.md`
- `package.json`
- `scripts/manual_inventory.mjs`
- `scripts/offline.py`
- `test/mounts.test.js`
- `test/offline.test.js`
- `test/opendocument.test.js`

[Comparer les sources v24 et v25](https://github.com/ForEntasia/mimosa/compare/v24...v25)

</details>

## mimosa v24

Instantané historique **19.5**. Évolution depuis **mimosa v23**.

Enrichissement et correction des montages de chimie.

<details><summary>Détails documentés à l’époque</summary>

La bibliothèque réunit 26 schémas de chimie modifiables. La refonte couvre les supports, les rodages, les circuits d’eau et de vide ainsi que les étapes de préparation et de mesure. Voir [Montages-Chimie-19.5.md](https://github.com/ForEntasia/mimosa/blob/archives/documents/docs/Montages-Chimie-19.5.md).

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `docs/Montages-Chimie-19.5.md`

**Modifiés**

- `README.md`
- `dist/index.html`
- `dist/mountart.js`
- `dist/mountlibrary.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `docs/Guide.md`
- `docs/Inventaire.md`
- `package.json`
- `scripts/manual_inventory.mjs`
- `test/mounts.test.js`
- `test/offline.test.js`
- `test/opendocument.test.js`

[Comparer les sources v23 et v24](https://github.com/ForEntasia/mimosa/compare/v23...v24)

</details>

## mimosa v23

Instantané historique **19.4**. Évolution depuis **mimosa v22**.

Refonte du rendu des montages et styles de diagrammes.

<details><summary>Détails documentés à l’époque</summary>

Le rendu par défaut illustre la verrerie, la plupart des appareils de laboratoire et les composants usuels de physique en SVG natif. Dans la barre du montage, **Couleurs** et **Impression noir et blanc** s’appliquent à l’aperçu et à l’export SVG de l’atelier.
[Notes de la refonte graphique](https://github.com/ForEntasia/mimosa/blob/archives/documents/docs/Rendu-Montages-19.4.md)

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/mountart.js`
- `docs/Rendu-Montages-19.4.md`

**Modifiés**

- `README.md`
- `dist/index.html`
- `dist/mounteditor.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `dist/style.css`
- `docs/Guide.md`
- `docs/Inventaire.md`
- `package.json`
- `scripts/manual_inventory.mjs`
- `scripts/offline.py`
- `test/mounts.test.js`
- `test/opendocument.test.js`

[Comparer les sources v22 et v23](https://github.com/ForEntasia/mimosa/compare/v22...v23)

</details>

## mimosa v22

Instantané historique **19.3**. Évolution depuis **mimosa v21**.

Assemblages flexibles, nouveaux modèles et explications intégrées.

<details><summary>Détails documentés à l’époque</summary>

Les rodages et attaches mécaniques forment des assemblages solidaires. Le raccord de deux pièces les oriente face à face et les met en contact sans tracer de fil. Une pièce se détache depuis la barre d’outils et les fils, tuyaux et rayons restent des tracés entre leurs bornes. La liste des modèles est filtrable et chaque modèle a un aperçu et une fiche.
[Catalogue des montages expliqués](https://github.com/ForEntasia/mimosa/blob/archives/documents/docs/Catalogue-Montages-19.3.md)

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/mountlibrary.js`
- `docs/Catalogue-Montages-19.3.md`
- `scripts/mount_manual.mjs`

**Modifiés**

- `README.md`
- `dist/index.html`
- `dist/mounteditor.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `dist/style.css`
- `docs/Guide.md`
- `docs/Inventaire.md`
- `package.json`
- `scripts/manual_inventory.mjs`
- `scripts/offline.py`
- `test/mounts.test.js`
- `test/offline.test.js`
- `test/opendocument.test.js`

[Comparer les sources v21 et v22](https://github.com/ForEntasia/mimosa/compare/v21...v22)

</details>

## mimosa v21

Instantané historique **19.2**. Évolution depuis **mimosa v20**.

Organisation des montages entre Chimie et Physique.

<details><summary>Détails documentés à l’époque</summary>

**Chimie** regroupe les sous-modes **Structure**, **Dessin** et **Montages de chimie**. Les deux ateliers de montages ont leur bibliothèque, leurs modèles et leur plan de travail. Ils restent enregistrés dans le fichier Mimosa. Les montages V19.1 sont reconnus dans l’onglet Physique.
[Guide Chimie et Physique](https://github.com/ForEntasia/mimosa/blob/archives/documents/docs/Chimie-Physique.md)

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `docs/Chimie-Physique.md`

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/index.html`
- `dist/mounteditor.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `dist/style.css`
- `docs/Guide.md`
- `docs/Inventaire.md`
- `package.json`
- `scripts/manual_inventory.mjs`
- `test/mounts.test.js`
- `test/offline.test.js`
- `test/opendocument.test.js`

[Comparer les sources v20 et v21](https://github.com/ForEntasia/mimosa/compare/v20...v21)

</details>

## mimosa v20

Instantané historique **19.1**. Évolution depuis **mimosa v19**.

Premier atelier de montages avec symboles, connexions et modèles.

<details><summary>Détails documentés à l’époque</summary>

**Montages** ouvre la bibliothèque de physique. Sélectionne un symbole puis clique sur la grille, ou fais un glisser-déposer. Les bornes compatibles opposées s’aimantent à proximité et créent une liaison. Deux clics sur des bornes compatibles permettent de tracer une connexion plus longue. Le schéma reste éditable dans le document Mimosa.
[Guide de l’atelier Montages](https://github.com/ForEntasia/mimosa/blob/archives/documents/docs/Montages.md)

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/mounteditor.js`
- `dist/mounts.js`
- `dist/mountview.js`
- `docs/Checklist-V19.md`
- `docs/Montages.md`
- `test/mounts.test.js`

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/index.html`
- `dist/model.js`
- `dist/render.js`
- `dist/style.css`
- `docs/Guide.md`
- `docs/Inventaire.md`
- `package.json`
- `scripts/manual_inventory.mjs`
- `scripts/offline.py`
- `test/offline.test.js`
- `test/opendocument.test.js`

[Comparer les sources v19 et v20](https://github.com/ForEntasia/mimosa/compare/v19...v20)

</details>

## mimosa v19

Instantané historique **19**. Évolution depuis **mimosa v18**.

Outils d’édition supplémentaires et amélioration du catalogue, des réactions et de la chromatographie.
Instantané de travail conservé dans les sources locales.


<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/editing.js`
- `test/editing.test.js`

**Modifiés**

- `dist/app.js`
- `dist/catalog.js`
- `dist/chromatography.js`
- `dist/lab.js`
- `dist/reactions.js`
- `scripts/offline.py`
- `test/offline.test.js`

[Comparer les sources v18 et v19](https://github.com/ForEntasia/mimosa/compare/v18...v19)

</details>

## mimosa v18

Instantané historique **18**. Évolution depuis **mimosa v17**.

Plaques CCM et gels paramétrables, annotations et outils de traitement des résultats.

<details><summary>Détails documentés à l’époque</summary>

- **Modèles** propose des plaques CCM et des gels d’électrophorèse paramétrables. Les lignes de départ, fronts et marques se déplacent directement sur le dessin. Le double-clic rouvre les paramètres de l’objet.
- **Outils → Analyses expérimentales** analyse les chromatogrammes CSV et ajuste les données d’équilibre selon Van ’t Hoff.
- L’inspecteur du gel inclut un étalonnage à partir d’une piste de marqueurs connus. La fiche de version décrit les limites des calculs et les tests.
[Bilan de la V18](https://github.com/ForEntasia/mimosa/blob/archives/documents/docs/Bilan-V18.md)

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/chromatography.js`
- `docs/Bilan-V18.md`
- `test/chromatography-peaks.test.js`

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/index.html`
- `dist/model.js`
- `dist/opendocument.js`
- `dist/render.js`
- `dist/workbench.js`
- `dist/workbenchview.js`
- `docs/Guide.md`
- `docs/Inventaire.md`
- `package.json`
- `scripts/manual_inventory.mjs`
- `scripts/offline.py`
- `test/offline.test.js`
- `test/opendocument.test.js`

[Comparer les sources v17 et v18](https://github.com/ForEntasia/mimosa/compare/v17...v18)

</details>

## mimosa v17

Instantané historique **17**. Évolution depuis **mimosa v16**.

Lasso et filtres de sélection chimique, duplication et nouvelles opérations d’édition.

<details><summary>Détails documentés à l’époque</summary>

- Le menu **Édition** ajoute le lasso, les filtres par critère chimique et la duplication avec décalage. Les flèches du clavier déplacent une sélection lorsque le dessin a le focus.
- **Outils → Structures** ajoute les transformations numériques, l’orientation sur une liaison et les interactions ancrées à deux atomes. L’inspecteur affiche les mesures du trait et propose ses réglages d’apparence.
- **Outils → Conformations** donne accès au calcul de Hückel. **Outils → Calculer** ajoute les descripteurs topologiques et présente les calculateurs de solutions.
- **Outils → Analyses expérimentales** inclut les ajustements d’étalonnage et d’Arrhenius.
- Les nouveaux ODT et ODG incorporent une copie du fichier Mimosa réimportable depuis **Fichier → Ouvrir / Importer**.
Le périmètre, les modes d’emploi et le résultat des vérifications figurent dans [le bilan de la V17](https://github.com/ForEntasia/mimosa/blob/archives/documents/docs/Bilan-V17.md).

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/editorplus.js`
- `dist/huckel.js`
- `docs/Bilan-V17.md`
- `test/chemistry-tools.test.js`

**Modifiés**

- `README.md`
- `dist/anchors.js`
- `dist/app.js`
- `dist/index.html`
- `dist/lab.js`
- `dist/model.js`
- `dist/opendocument.js`
- `dist/render.js`
- `dist/workbench.js`
- `dist/workbenchview.js`
- `docs/Guide.md`
- `docs/Inventaire.md`
- `package.json`
- `scripts/manual_inventory.mjs`
- `scripts/offline.py`
- `test/offline.test.js`
- `test/opendocument.test.js`

**Retirés**

- Guide HTML de la v16

[Comparer les sources v16 et v17](https://github.com/ForEntasia/mimosa/compare/v16...v17)

</details>

## mimosa v16

Instantané historique **16**. Évolution depuis **mimosa v15**.

Projections Fischer et Haworth, nomenclature assistée, import de spectres et cartes RMN 2D.

<details><summary>Détails documentés à l’époque</summary>

La version 16 ajoute **Fischer et Haworth** pour les huit aldohexoses D et L en forme pyranose, avec les anomères α et β et la lecture d’une chaîne ouverte stéréochimique. La **Nomenclature assistée** couvre un sous-ensemble des chaînes acycliques usuelles. **Importer un spectre CSV ou JCAMP-DX** accepte les spectres monoblocs XY, et **Cartes RMN 2D** permet de représenter et d’annoter des pics COSY, HSQC et HMBC fournis. Le calcul d’un spectre RMN 2D, les blocs JCAMP NTUPLES, la nomenclature générale, la rétrosynthèse, les règles CIP avancées et l’optimisation 3D par champ de force restent hors du domaine actuel.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/carbohydrates.js`
- `dist/jcamp.js`
- `dist/nomenclature.js`
- Guide HTML de la v16
- `docs/Guide.md`
- `docs/Inventaire.md`
- `docs/style.html`
- `scripts/manual_inventory.mjs`
- `test/integration.test.js`

**Modifiés**

- `README.md`
- `data/SOURCES.md`
- `dist/app.js`
- `dist/index.html`
- `dist/spectral.js`
- `dist/workbenchview.js`
- `package.json`
- `scripts/offline.py`

[Comparer les sources v15 et v16](https://github.com/ForEntasia/mimosa/compare/v15...v16)

</details>

## mimosa v15

Instantané historique **15**. Évolution depuis **mimosa v14**.

Atelier de chimie, vérification des structures, nettoyage 2D et abréviations repliables.

<details><summary>Détails documentés à l’époque</summary>

| Accès | Outils et domaine |
| Analyse → Atelier | Entrée rapide vers les nouvelles analyses et les exercices d’oxydation. |
| Outils → Structures | Vérification du dessin avec sélection des sites signalés. Nettoyage 2D par composant, conservant les configurations attribuées. **Replier en abréviation** est utilisable sur un fragment connecté à une seule attache. L’option de sauvegarde rend le groupe greffable dans le catalogue local. Un double-clic déplie une abréviation. |
| Outils → Conformations | Comparer les structures par connectivité et configurations. Projection de Newman ajustable, chaises cis/trans de diméthylcyclohexane, mesure 3D et conformères par rotation. Les géométries idéalisées et les scores purement géométriques sont signalés. Diagramme HO/BV de Diels–Alder en demande normale ou inverse. |
| Outils → Réactions | Bilan des modifications de liaisons et nombres d’oxydation à partir des correspondances atomiques saisies. Rendement cumulé à partir des pourcentages de chaque étape. Le prédicteur reconnaît une cycloaddition de type Diels–Alder entre un diène et une double liaison d’un autre composé, avec flèches attachées et adduit éditable. Le classement stéréosélectif endo/exo reste hors du modèle. |
| Outils → Analyses expérimentales | Import CSV/TSV, superposition de deux séries, extrema et attributions IR indicatives. RMN ¹³C et DEPT selon le nombre d’hydrogènes liés. Enveloppe isotopique par nombre de masse avec adduits usuels. Cinétique d’ordres 0, 1 et 2 avec résidus. Distribution selon les pKa, titrage d’acides mono- ou polyprotiques par base forte et potentiel de Nernst. |
| Modèles | Recherche structurale dans le catalogue hors ligne par sous-structure, graphe exact ou similarité d’empreintes. Import SDF dans la bibliothèque personnelle avec champs associés. Modèles fusionnés, spiro et pontés, éditeur de peptides standards linéaires et motifs polymères prédéfinis. |
| Fichier | Export d’une fiche d’analyse HTML avec SVG et tableaux. Export d’une équation en code LibreOffice Math ou LaTeX mhchem. Points de restauration nommés du projet. Les exportations Writer et Draw restent accessibles. |
Les autres extensions de la feuille de route, dont la nomenclature IUPAC générale, les projections de Fischer et de Haworth, les règles CIP complètes, le moteur de rétrosynthèse, la RMN 2D, le format JCAMP-DX et l’optimisation 3D par champ de force, demandent des modules complémentaires.
- **SMILES** couvre un sous-ensemble de graphes simples. L’écriture est non canonique. Les marqueurs @ et @@ des carbones tétraédriques neutres, les directions des doubles liaisons C=C prises en charge et les correspondances atomiques peuvent être échangés. Certaines géométries cycliques ou dispositions directionnelles ambiguës sont refusées.
Les règles locales de valence, de Lewis, de stéréochimie, de tautomérie et de mécanismes ont un domaine explicite. Une flèche électroniquement cohérente ne démontre ni mécanisme ni faisabilité expérimentale. Le rendu 3D affiche des coordonnées fournies ou des modèles idéaux. L’exploration conformationnelle tourne un fragment acyclique autour d’une liaison dans une géométrie 3D fournie. Le classement repose sur un score de contacts et ne constitue pas un calcul énergétique. Les repères RMN existants restent indicatifs. La nomenclature générale, les formats binaires propriétaires CDX et SK2 et une interprétation spectroscopique avancée sont hors du périmètre livré.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/conformations.js`
- `dist/discovery.js`
- `dist/inspection.js`
- `dist/reporting.js`
- `dist/spectral.js`
- `dist/workbench.js`
- `dist/workbenchview.js`
- `test/workbench.test.js`

**Modifiés**

- `README.md`
- `data/SOURCES.md`
- `dist/anchors.js`
- `dist/app.js`
- `dist/catalog.js`
- `dist/formats.js`
- `dist/fragments.js`
- `dist/index.html`
- `dist/mechanism.js`
- `dist/model.js`
- `dist/prediction.js`
- `dist/reactions.js`
- `dist/render.js`
- `dist/stereo.js`
- `dist/style.css`
- `dist/templates.js`
- `package.json`
- `scripts/offline.py`
- `test/chemistry.test.js`
- `test/offline.test.js`

[Comparer les sources v14 et v15](https://github.com/ForEntasia/mimosa/compare/v14...v15)

</details>

## mimosa v14

Instantané historique **14**. Évolution depuis **mimosa v13**.

Exports LibreOffice Writer et Draw et équilibrage rédox en milieu acide ou basique.

<details><summary>Détails documentés à l’époque</summary>

**Fichier → Exporter vers LibreOffice** crée un document Writer `.odt` avec un dessin Draw incorporé. Le paquet ODF contient les éléments vectoriels et les textes dans un sous-document Draw éditable, ainsi qu’un aperçu SVG. Depuis Writer, double-clique sur l’objet pour activer son édition. Pour insérer le dessin dans un document Writer existant, exporte en `.odg`, puis utilise **Insertion → Objet OLE → Créer à partir d’un fichier**. Laisse la liaison au fichier décochée pour une incorporation. Choisis **Sélection uniquement** pour ne transférer qu’une partie du schéma.
Les objets Draw restent des éléments graphiques. Pour modifier la structure chimique et relancer ses analyses, garde le fichier `.orbital` d’origine. Les positions et dimensions des textes sont estimées selon les métriques du rendu. [Aide LibreOffice](https://help.libreoffice.org/latest/fr/text/shared/01/04150100.html)
**Outils → Réactions → Équilibrage rédox justifié** détaille l’équilibrage des demi-équations fournies, y compris les ajouts de H₂O, H⁺, OH⁻ et e⁻. Avec les deux demi-équations, il calcule les multiplicateurs pour éliminer les électrons et affiche le bilan global.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/opendocument.js`
- `test/opendocument.test.js`

**Modifiés**

- `README.md`
- `data/SOURCES.md`
- `dist/app.js`
- `dist/index.html`
- `dist/reactions.js`
- `dist/style.css`
- `package.json`
- `scripts/offline.py`
- `test/offline.test.js`
- `test/chemistry-core.test.js`

[Comparer les sources v13 et v14](https://github.com/ForEntasia/mimosa/compare/v13...v14)

</details>

## mimosa v13

Instantané historique **13**. Évolution depuis **mimosa v12**.

Décomposition des nombres d’oxydation liaison par liaison et moyennes par élément.

<details><summary>Détails documentés à l’époque</summary>

| Nombres d’oxydation | Sélectionner la molécule puis cliquer sur **Analyse → Nombres d’oxydation** ou **Outils → Calculer → Nombres d’oxydation**. Le rapport annote les atomes dessinés. Cliquer sur un repère ou le bouton d’un atome pour afficher le calcul. Chaque liaison affiche les électronégativités comparées, le signe et la contribution de son ordre. Le tableau des moyennes donne les effectifs et le calcul par élément, hydrogènes explicites et implicites compris. Une valeur individuelle indéterminée rend la moyenne de son élément indéterminée. |

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Modifiés**

- `README.md`
- `data/SOURCES.md`
- `dist/app.js`
- `dist/index.html`
- `dist/oxidation.js`
- `dist/style.css`
- `package.json`
- `test/analysis.test.js`
- `test/offline.test.js`

[Comparer les sources v12 et v13](https://github.com/ForEntasia/mimosa/compare/v12...v13)

</details>

## mimosa v12

Instantané historique **12**. Évolution depuis **mimosa v11**.

Catalogue moléculaire hors ligne et bibliothèque d’abréviations, avec provenance des données.

<details><summary>Détails documentés à l’époque</summary>

Dans **Modèles → Catalogue de molécules**, recherche par nom, formule brute, alias, identifiant NCI ou fragment de SMILES. Le catalogue hors ligne contient 5 847 entrées, dont 115 essentiels indexés en français, 866 structures nommées d’ESOL et 4 866 structures NCI indexées par identifiant. **Placer au clic** arme le placement sur le plan. **Insérer au centre** insère la structure immédiatement. Les entrées représentent la connectivité présente dans les SMILES, avec la stéréochimie non précisée.
Dans **Modèles → Abréviations de groupes**, recherche par symbole, synonyme ou famille. Les 122 groupes couvrent notamment les alkyles, aryles, fonctions, groupes partants et protections. Choisis une abréviation, puis **Greffer ou placer**. Un clic sur un atome greffe le groupe par son point d’attache. Un clic sur le plan pose le groupe sous forme développée avec un hydrogène au point de connexion. Toutes les liaisons et tous les atomes restent éditables.
Les fichiers sources, les notices et la procédure de reconstruction du catalogue figurent dans [data/SOURCES.md](data/SOURCES.md).

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `data/LICENSE-DEEPCHEM.txt`
- `data/LICENSE-RDKIT.txt`
- `data/SOURCES.md`
- `data/delaney-processed.csv`
- `data/essentiels.tsv`
- `data/nci-first-5k.smi`
- `dist/fragments.js`
- `dist/reference.js`
- `dist/referenceview.js`
- `scripts/build_catalog.mjs`
- `scripts/catalog_input.py`

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/index.html`
- `dist/style.css`
- `package.json`
- `scripts/offline.py`
- `test/analysis.test.js`
- `test/offline.test.js`

[Comparer les sources v11 et v12](https://github.com/ForEntasia/mimosa/compare/v11...v12)

</details>

## mimosa v11

Instantané historique **11**. Évolution depuis **mimosa v10**.

Estimation de la polarité et des charges partielles, et prédiction de transformations par règles.

<details><summary>Détails documentés à l’époque</summary>

**Analyse → Polarité** affiche les signes δ⁺ et δ⁻ sur le dessin, les charges partielles estimées en unités de charge élémentaire et les dipôles de liaison. Le moment total en debyes est une somme vectorielle calculée avec des coordonnées 3D importées, un modèle VSEPR ou un conformère acyclique idéalisé. La méthode emploie la fraction de caractère ionique de Pauling comme charge effective de liaison. Elle ne modélise pas la densité électronique ni tous les conformères. Un ion ou une structure dont la géométrie est insuffisante reçoit la mention **indéterminée**. [Structure et polarité moléculaires](https://openstax.org/books/chemistry-2e/pages/7-6-molecular-structure-and-polarity)
**Analyse → Prédire une réaction** utilise les molécules sélectionnées ou les réactifs saisis en SMILES, séparés par des points. Choisir le milieu et indiquer un chauffage éventuel. Le moteur explore les transferts de proton, les substitutions SN1/SN2, les éliminations E1/E2, certaines additions nucléophiles sur carbonyle, l’hydratation acide des carbonyles et la saponification. Les voies plausibles s’affichent selon les conditions et les fonctions détectées. Chaque étape comporte les flèches électroniques, le produit ou l’intermédiaire et les sous-produits du modèle. **Insérer le mécanisme complet** ajoute les étapes au dessin avec des flèches éditables. Les règles ne calculent ni rendement, ni cinétique, ni distribution expérimentale des produits. La géométrie antipériplanaire d’une E2 et les réarrangements de carbocations restent à vérifier. [Compétition substitution–élimination](https://openstax.org/books/organic-chemistry/pages/11-12-a-summary-of-reactivity-sn1-sn2-e1-e1cb-and-e2)

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/polarity.js`
- `dist/prediction.js`

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/index.html`
- `dist/style.css`
- `package.json`
- `scripts/offline.py`
- `test/analysis.test.js`
- `test/offline.test.js`

[Comparer les sources v10 et v11](https://github.com/ForEntasia/mimosa/compare/v10...v11)

</details>

## mimosa v10

Instantané historique **10**. Évolution depuis **mimosa v9**.

Rapport de nombres d’oxydation avec annotation par atome et hydrogènes implicites.

<details><summary>Détails documentés à l’époque</summary>

| Nombres d’oxydation | Sélectionner la molécule puis cliquer sur **Analyse → Nombres d’oxydation** ou **Outils → Calculer → Nombres d’oxydation**. Le rapport annote les atomes dessinés. Cliquer sur un repère ou le bouton d’un atome pour afficher le calcul. Les hydrogènes implicites figurent avec leur nombre et leur valeur individuelle. |
Le nombre d’oxydation est calculé d’après le graphe de Lewis dessiné. La charge formelle reçoit une correction par liaison, de valeur absolue égale à l’ordre de liaison, selon l’électronégativité d’Allen. Les liaisons entre deux atomes du même élément contribuent pour zéro. Les liaisons aromatiques délocalisées entre éléments différents et les électronégativités manquantes ou indiscernables dans la table peuvent laisser des valeurs indéterminées. Les exceptions propres à certains ligands de coordination demandent une attribution manuelle. [Définition IUPAC](https://goldbook.iupac.org/terms/view/O04365)

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/oxidation.js`

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/index.html`
- `dist/style.css`
- `package.json`
- `scripts/offline.py`
- `test/analysis.test.js`
- `test/offline.test.js`

[Comparer les sources v9 et v10](https://github.com/ForEntasia/mimosa/compare/v9...v10)

</details>

## mimosa v9

Instantané historique **9**. Évolution depuis **mimosa v8**.

Ajout du spectre IR indicatif, des formes mésomères et de l’énumération des stéréoisomères.

<details><summary>Détails documentés à l’époque</summary>

Le bouton **IR** trace des bandes indicatives pour les fonctions reconnues. **Stéréoisomères** énumère les configurations R/S et E/Z indépendantes prises en charge. **Mésomérie** propose les déplacements de doublets et de liaisons π pris en charge, avec une option d’insertion groupée. La recherche est limitée à 64 configurations ou formes. Les cas pris en charge dépendent de la topologie, de la représentation et des règles du moteur.
Les flèches courbes générées par **Mésomérie** ont des arcs plus larges. Leur côté est choisi en comparant la proximité des atomes, des liaisons et des autres flèches. Les extrémités suivent leurs attaches électroniques et les flèches restent éditables.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/stereoisomers.js`
- `test/analysis.test.js`

**Modifiés**

- `README.md`
- `dist/anchors.js`
- `dist/app.js`
- `dist/geometry.js`
- `dist/index.html`
- `dist/infrared.js`
- `dist/model.js`
- `dist/render.js`
- `dist/resonance.js`
- `dist/style.css`
- `package.json`
- `scripts/offline.py`
- `test/offline.test.js`

[Comparer les sources v8 et v9](https://github.com/ForEntasia/mimosa/compare/v8...v9)

</details>

## mimosa v8

Instantané historique **8**. Évolution depuis **mimosa v7**.

Instantané du dessin de structures et d’annotations. Le titre et le manifeste historiques affichaient encore 7.

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/infrared.js`
- `dist/resonance.js`

**Modifiés**

- `scripts/offline.py`

[Comparer les sources v7 et v8](https://github.com/ForEntasia/mimosa/compare/v7...v8)

</details>

## mimosa v7

Instantané historique **7**. Évolution depuis **mimosa v6**.

Arbres de priorité détaillés et nouveaux outils en mode Dessin.

<details><summary>Détails documentés à l’époque</summary>

2. Choisis un centre ou une liaison dans la fiche. Chaque comparaison indique la règle utilisée et la première sphère qui départage les deux branches. Le dessin place les sphères 1 et 2 en colonnes, avec les voisins encadrés et les priorités cerclées, à côté de la projection axiale. Les arbres se déplient par atome, y compris au-delà de la deuxième sphère. Un astérisque indique un duplicata de liaison multiple ou de fermeture de cycle.
5. Le schéma de projection est téléchargeable en SVG. **Modèles → Stéréochimie** propose les deux énantiomères du butan-2-ol et les deux configurations du but-2-ène, ainsi que le (2R,3R)-3-méthylpent-4-én-2-ol du modèle de cours.
Passe à **Dessin** pour afficher la palette vectorielle à gauche. Les formes fermées, les lignes, les arcs et les crochets se tracent en glissant. La polyligne et le polygone se construisent sommet par sommet et se terminent avec Entrée ou un double-clic. La courbe libre adoucit le trait. Le crayon suit le déplacement du pointeur.
**Nœuds** donne accès aux points de contrôle des tracés. Les poignées de sélection redimensionnent les formes. **Texte** et **Style** donnent accès au contenu, à la police, à l’épaisseur, aux tirets et au remplissage. Pour un tableau, les colonnes peuvent être saisies ou collées avec des tabulations ou des points-virgules. Les images raster PNG, JPEG, GIF et WebP sont incorporées au document natif et aux exports graphiques.
**Objets** regroupe les commandes de groupement, d’empilement entre objets graphiques, d’alignement, de répartition, d’ajustement, de rotation et de symétrie. Deux tracés ouverts peuvent être reliés par leurs extrémités les plus proches. Une ellipse, un arc et certaines formes peuvent être convertis en polylignes. Le mode utilise l’interface et les icônes propres à Mimosa. Les styles propriétaires, les objets intégrés par OLE et les fonctions d’édition spectrale de ChemSketch restent hors périmètre.
[Manuel de référence ACD/ChemSketch 12.0, mode Draw](https://manualzz.com/doc/o/oltz4/acd-labs-acd-chemsketch-12.0-software-reference-manual-objectives)

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/geometry.js`
- `dist/index.html`
- `dist/model.js`
- `dist/render.js`
- `dist/stereoview.js`
- `dist/style.css`
- `dist/templates.js`
- `package.json`
- `test/offline.test.js`

[Comparer les sources v6 et v7](https://github.com/ForEntasia/mimosa/compare/v6...v7)

</details>

## mimosa v6

Instantané historique **6**. Évolution depuis **mimosa v5**.

Justification interactive des descripteurs R/S et E/Z.

<details><summary>Détails documentés à l’époque</summary>

| Stéréochimie | Dessiner les coins avec `W`. Le bouton **R/S · E/Z** affiche les descripteurs déductibles et les recalcule après une modification. **Stéréodescripteurs justifiés** ouvre la fiche interactive. |
1. Sélectionne un atome ou une liaison de la molécule puis clique sur **Stéréodescripteurs justifiés**, ou utilise **Outils → Générer**. Sans sélection, la commande examine la page.
2. Choisis un centre ou une liaison dans la fiche. Chaque comparaison indique la règle utilisée et la première sphère qui départage les deux branches. Les arbres se déplient par atome et signalent les duplicatas de liaisons multiples et de fermetures de cycles.
3. Pour **R/S**, la fiche tourne la projection schématique dans l’axe du groupe 4 et trace le parcours 1 → 2 → 3. Le groupe 4, masqué au départ, peut être montré sur l’axe derrière le centre. Un sens horaire donne R et un sens antihoraire donne S.
4. Pour **E/Z**, la fiche classe séparément les deux substituants de chaque carbone de la double liaison. Les deux groupes de rang 1 du même côté donnent Z. De côtés opposés, ils donnent E.
5. Le schéma de projection est téléchargeable en SVG. **Modèles → Stéréochimie** propose les deux énantiomères du butan-2-ol et les deux configurations du but-2-ène pour essayer les quatre cas.
Le moteur examine les carbones tétraédriques et les doubles liaisons C=C. Il compare les numéros atomiques, les duplicatas et les isotopes selon les règles constitutionnelles 1a, 1b et 2 de CIP. Il laisse les cas indéterminés lorsque le dessin manque d’information stéréochimique, que le classement réclame des règles auxiliaires, ou qu’une branche aromatique délocalisée bloque la comparaison. Les angles du schéma R/S proviennent d’une projection reconstruite à partir du dessin, avec des profondeurs déduites des coins.
Un SMILES importé sans stéréochimie produit une géométrie 2D illustrative. Sélectionne une double liaison dans l’inspecteur et utilise **Lire E/Z d’après le dessin** si tu veux employer son orientation comme information stéréochimique. Le statut indéterminé est conservé dans les documents natifs et les échanges MOL pris en charge.
[Règles CIP et configurations, IUPAC Blue Book P-92 et P-93](https://iupac.qmul.ac.uk/BlueBook/P9.html)

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/stereoview.js`
- `test/stereo.test.js`

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/formats.js`
- `dist/index.html`
- `dist/model.js`
- `dist/stereo.js`
- `dist/style.css`
- `dist/templates.js`
- `package.json`
- `scripts/offline.py`
- `test/offline.test.js`

[Comparer les sources v5 et v6](https://github.com/ForEntasia/mimosa/compare/v5...v6)

</details>

## mimosa v5

Instantané historique **5**. Évolution depuis **mimosa v4**.

Séparation des modes Structure et Dessin, nouveaux menus et réglages du dessin.

<details><summary>Détails documentés à l’époque</summary>

L’espace de travail utilise une barre de menus, deux modes, des règles en millimètres, des atomes à gauche et des formes prémontées à droite. Les icônes et les couleurs portent l’identité d’Mimosa. Le mode **Structure** rassemble le dessin moléculaire, le mode **Dessin** affiche les outils d’annotation et ajoute le menu **Objets**.
| Menu | Fonctions |
| Fichier | Créer, importer, enregistrer, exporter, régler le format et imprimer. |
| Édition | Historique, presse-papiers, sélection et suppression. **Copier dans un format chimique** affiche une version textuelle. |
| Pages | Ajouter, dupliquer, parcourir, réordonner et régler les pages du projet. |
| Outils | Modes de tracé, transformations, hydrogènes explicites, numérotation, réactifs, mesures, propriétés et génération de SMILES ou de descripteurs stéréo. |
| Objets | Étiquettes, flèches, formes, nœuds, rotations et symétries en mode Dessin. |
| Modèles | Cycles, groupements préformés, montages et modèles utilisateur. |
| Options | Grille, accrochage, guide de page, représentations, règle de zoom, thèmes et tableau périodique. |
| Documents | Accès direct aux pages du projet actif. |
| Extensions et Modules | Bilan de réaction, calcul de laboratoire, mécanisme local, VSEPR, analyse et bibliothèque de modèles. |
| Aide | Raccourcis, recherche de commandes, références et compatibilité. |
Les commandes historiques vérifiées incluent le dessin normal, continu et de chaînes, l’édition de structure, les signes et flèches de réaction, les masses de part et d’autre d’une coupure, la génération de SMILES, les descripteurs stéréo et les groupements de la barre Références. La coloration s’applique aux objets sélectionnés. Les fichiers natifs et les exports graphiques conservent leurs couleurs personnalisées.
Les intégrations historiques PubChem, ChemSpider, eMolecules et SciFinder dépendent de services externes. Le dictionnaire ACD, la nomenclature générale, le calcul de logP, InChI et SK2 demandent des moteurs, modules ou formats dédiés. L’aperçu 3D local utilise des coordonnées fournies ou des modèles idéaux.
[Guide de démarrage ACD/Labs](https://www.acdlabs.com/wp-content/uploads/download/quickstart/draw/qsg_chemsketch_trial.pdf) · [Manuel de référence ACD/ChemSketch 12.0](https://studylib.net/doc/18912348/acd-chemsketch-reference-manual--ver-12.0-)
| Atomes, liaisons et cycles | `A` ou élément rapide `C/N/O/S/I`, `1/2/3` pour l’ordre de liaison, `G` pour les chaînes, `R` pour les cycles. Cliquer avec **C** actif sur un carbone ajoute une liaison C–C si la valence et l’espace le permettent. Avec un autre élément actif, le clic remplace l’atome en conservant ses liaisons. En dessin normal, continu ou avec l’outil Liaison, le clic sur une liaison existante fait défiler simple → double → triple → simple. La barre **Liaisons** fixe l’ordre des nouvelles liaisons. En dessin continu, chaque clic prolonge le tracé et Échap interrompt la chaîne. Maintenir Alt pendant le glisser pour une liaison à angle et longueur libres. |
| Tableau périodique | Choisir **Tableau périodique** pour accéder aux 118 éléments. Le survol et le focus affichent la fiche. Le champ accepte un symbole, un nom en français ou en anglais, ou un numéro atomique. Un clic active l’élément pour dessiner. Les onglets **Général**, **RMN**, **Masse** et **Coloration** affichent les propriétés, les isotopes ou les réglages de couleurs. Cliquer sur D, T ou un isotope dans les tableaux active cet isotope pour dessiner. |
Les fiches distinguent les masses atomiques standard, les nombres de masse d’isotopes de référence et les propriétés estimées. La couverture des masses isotopiques et constantes RMN dépend des données disponibles. Les éléments du tableau sont utilisables dans le dessin et l’échange de structures. Les règles automatiques de valence, d’hydrogènes et de doublets couvrent les éléments déjà pris en charge par le moteur.
[Propriétés physiques des éléments](https://en.wikipedia.org/wiki/List_of_chemical_elements) · [Noms français](https://fr.wikipedia.org/wiki/Liste_des_%C3%A9l%C3%A9ments_chimiques) · [Configurations électroniques](https://en.wikipedia.org/wiki/Electron_configurations_of_the_elements_(data_page)) · [Masses atomiques de référence CIAAW](https://ciaaw.org/abridged-atomic-weights.htm) · [Fractions isotopiques CIAAW](https://www.ciaaw.org/isotopic-abundances.htm) · [Masses isotopiques NIST](https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?all=all&ascii=html&isotype=all) · [RMN, spin ½](https://www.wiredchemist.com/properties-nuclei-equal) · [RMN, spins quadrupolaires](https://www.wiredchemist.com/properties-nuclei-gt)

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/isotopes.js`

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/chemistry.js`
- `dist/icons.js`
- `dist/index.html`
- `dist/model.js`
- `dist/render.js`
- `dist/style.css`
- `package.json`
- `scripts/offline.py`
- `test/offline.test.js`

[Comparer les sources v4 et v5](https://github.com/ForEntasia/mimosa/compare/v4...v5)

</details>

## mimosa v4

Instantané historique **4**. Évolution depuis **mimosa v3**.

Ajout du tableau périodique et amélioration du placement au clic et du remplacement d’atomes.

<details><summary>Détails documentés à l’époque</summary>

| Atomes, liaisons et cycles | `A` ou élément rapide `C/N/O/S/I`, `1/2/3` pour l’ordre de liaison, `G` pour les chaînes, `R` pour les cycles. Cliquer avec **C** actif sur un carbone ajoute une liaison C–C si la valence et l’espace le permettent. Avec un autre élément actif, le clic remplace l’atome en conservant ses liaisons. Maintenir Alt pendant le glisser pour une liaison à angle et longueur libres. |
| Tableau périodique | Choisir **Tableau périodique** pour accéder aux 118 éléments. Le survol et le focus affichent la fiche. Le champ accepte un symbole, un nom en français ou en anglais, ou un numéro atomique. Un clic active l’élément pour dessiner. |
| Doublets et charges | `L` pour modifier les doublets ou radicaux. Choisir **Orienter** puis faire glisser le doublet depuis ses points. `Q` pour ajouter une charge ou utiliser `+` et `−` sur un atome sélectionné. Dans l’outil **Charge**, activer **O liés** pour ajouter un oxygène par liaison simple avec **Augmenter** ou retirer un oxygène terminal neutre avec **Diminuer**. Ce mode édite conjointement le graphe et la charge formelle de l’atome cliqué. |
| Flèches électroniques | `F`, choisir **Courbe** ou **Demi-flèche**, puis glisser d’un atome, doublet, radical ou liaison vers une autre cible. L’attache suit l’objet. Alt libère l’extrémité. Sélectionner la flèche avec `V` puis glisser la poignée ronde au milieu de l’arc. **Courbure et attaches** reste accessible dans l’inspecteur. |
Les fiches distinguent les masses atomiques standard, les nombres de masse d’isotopes de référence et les propriétés estimées. Les éléments ajoutés au tableau sont utilisables dans le dessin et l’échange de structures. Les règles automatiques de valence, d’hydrogènes et de doublets couvrent les éléments déjà pris en charge par le moteur.
[Propriétés physiques des éléments](https://en.wikipedia.org/wiki/List_of_chemical_elements) · [Noms français](https://fr.wikipedia.org/wiki/Liste_des_%C3%A9l%C3%A9ments_chimiques) · [Configurations électroniques](https://en.wikipedia.org/wiki/Electron_configurations_of_the_elements_(data_page)) · [Masses atomiques de référence CIAAW](https://ciaaw.org/abridged-atomic-weights.htm)

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/periodic.js`

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/formats.js`
- `dist/geometry.js`
- `dist/index.html`
- `dist/model.js`
- `dist/render.js`
- `dist/style.css`
- `dist/templates.js`
- `package.json`
- `scripts/offline.py`
- `test/offline.test.js`

[Comparer les sources v3 et v4](https://github.com/ForEntasia/mimosa/compare/v3...v4)

</details>

## mimosa v3

Instantané historique **3**. Évolution depuis **mimosa v2**.

Ajout des projets multipages, de l’historique par page et d’outils d’analyse et d’annotation.

<details><summary>Détails documentés à l’époque</summary>

Éditeur chimique local de structures, de mécanismes et de schémas scientifiques. La version autonome contient le code et les modèles. Elle se lance dans un navigateur sans installation. La lecture des données et les calculs se font dans le navigateur, sans appel réseau.
Chaque page a son propre historique de dessin. **Enregistrer** télécharge un fichier `.orbital` pour une page ou `.orbproj` pour un projet multipage. Le projet reste également en sauvegarde locale quand le navigateur l’autorise. **Pages** permet de dupliquer, réordonner ou supprimer une page, de choisir A4, A3 ou Letter et de régler orientation et marges. La palette **Commandes** s’ouvre avec `Ctrl+K`.
| Outil | Utilisation |
| Atomes, liaisons et cycles | `A` ou élément rapide `C/N/O/S/I`, `1/2/3` pour l’ordre de liaison, `G` pour les chaînes, `R` pour les cycles. Maintenir Alt pendant le glisser pour une liaison à angle et longueur libres. |
| Groupements | `U` pour poser un fragment ou le greffer à un atome. Méthyle, éthyle, hydroxyle, méthoxy, amino, cyano, nitro et carboxyle. |
| Représentation | Choisir Lewis, topologique ou semi-développée dans les préférences ou dans la palette. Remplacer les points par des traits, régler l’écart et le recul des doublets, afficher les charges cerclées ou en exposant. |
| Doublets et charges | `L` pour modifier les doublets ou radicaux. Choisir **Orienter** puis faire glisser le doublet depuis ses points. `Q` pour ajouter une charge ou utiliser `+` et `−` sur un atome sélectionné. |
| Flèches électroniques | `F`, choisir **Courbe** ou **Demi-flèche**, puis glisser d’un atome, doublet, radical ou liaison vers une autre cible. L’attache suit l’objet. Alt libère l’extrémité. Dans l’inspecteur, **Courbure et attaches** règle ou détache la flèche. |
| Mécanisme local | Dans la palette, **Calculer une étape de mécanisme** traduit des flèches à deux électrons prises ensemble en modifications du graphe. Les règles couvrent le doublet vers un atome, une liaison vers son extrémité et le transfert entre liaisons adjacentes. Le résultat doit conserver les atomes et la charge et passer la vérification des valences usuelles. La prévisualisation peut être insérée à côté du dessin. |
| Mésomérie et tautomérie | Générer les formes simples de carboxylates et groupes nitro, ou transformer des aldéhydes/cétones et des énols compatibles. Le programme conserve les hydrogènes et expose les formes avant insertion. |
| Stéréochimie | Dessiner les coins avec `W`. Afficher les descripteurs R/S et E/Z déductibles pour les environnements simples. Le calcul se limite aux priorités résolues par l’atome directement lié ou la première sphère de voisins. |
| Analyse moléculaire | Formule, masse molaire, somme des masses isotopiques, pourcentages massiques, charge, cycles, indice d’insaturation lorsque le calcul s’applique et repérage de fonctions courantes. Les masses isotopiques correspondent aux atomes. Elles n’incluent ni correction de masse électronique ni adduit. |
| Coupure et mesure | Sélectionner une liaison puis **Masses après coupure** pour obtenir les deux formules d’une coupure acyclique. `M` calcule distances dans le plan du dessin et angles à deux ou trois atomes. |
| Réaction | `J` associe deux atomes correspondants. **Réaction** équilibre une étape dessinée ou saisie et calcule les quantités théoriques à partir des quantités initiales. Exemple de saisie : `Fe2O3 + CO → Fe + CO2`. Pour les ions : `Fe^3+`. Les espèces sont séparées par une espace, un signe plus et une espace. |
| Calculs de laboratoire | Dilution, préparation à partir d’un solide, titrage à l’équivalence, Beer–Lambert, rapport frontal et rendement. Les unités sont indiquées à côté des champs. |
| Aperçu spatial | Rotation de coordonnées CML ou XYZ. Sept modèles VSEPR idéalisés sont insérables et exportables. Un dessin dépourvu de coordonnées spatiales reste une projection plane. |
| Modèles et dessins scientifiques | Modèles chimiques et réactionnels, plaque de CCM et montage de reflux éditables. Enregistrer ses propres modèles et les retrouver par nom, étiquette, formule, graphe exact ou sous-structure. Le filtre de graphe compare connectivité, ordre des liaisons, éléments, charges et isotopes. |
| Presse-papiers | Ctrl+C/X/V pour les objets Mimosa. **Copier sous un format chimique** propose une représentation textuelle. Coller un texte SMILES sur le plan permet de l’insérer. |
- **Mimosa** `.orbital` conserve le dessin et la chimie. **Projet** `.orbproj` conserve toutes les pages. **Bibliothèque** `.orbcat` conserve les modèles et les étiquettes.
- **SMILES** couvre un sous-ensemble de graphes simples. L’écriture est non canonique. Les marqueurs chiraux ou directionnels restent en dehors du sous-ensemble pris en charge.
- **MOL** V2000 et V3000, **SDF** pour des collections, **RXN** V2000 pour une étape. Les champs SDF additionnels, les requêtes avancées et les agents RXN séparés requièrent un convertisseur plus complet.
- **CDXML** et **CML** assurent des échanges pour un sous-ensemble de structures simples. CML peut conserver les coordonnées spatiales. La mise en page Mimosa, les flèches et les styles électroniques ne sont pas inclus dans ces représentations chimiques.
- **XYZ** lit ou exporte les coordonnées cartésiennes d’une seule géométrie. Le format n’encode pas les liaisons. Une importation XYZ seule crée des atomes et ne déduit aucun ordre de liaison.
- **SVG**, **PNG**, impression vectorielle **PDF**, et **CSV** des propriétés ou du bilan stœchiométrique. L’impression multipage utilise les paramètres du navigateur, dont la gestion des formats par page peut varier.
Les règles locales de valence, de Lewis, de stéréochimie, de tautomérie et de mécanismes ont un domaine explicite. Une flèche électroniquement cohérente ne démontre ni mécanisme ni faisabilité expérimentale. Le rendu 3D affiche des coordonnées fournies ou des modèles idéaux. Le moteur ne calcule pas de conformères optimisés. Les repères RMN existants restent indicatifs. La nomenclature générale, les formats binaires propriétaires CDX et SK2 et une interprétation spectroscopique avancée sont hors du périmètre livré.
Références : [SMILES Daylight](https://daylight.com/dayhtml_tutorials/languages/smiles/) · [CDXML](https://iupac.github.io/IUPAC-FAIRSpec/cdx_sdk/) · [CML](https://openbabel.org/docs/FileFormats/Chemical_Markup_Language.html) · [XYZ](https://openbabel.org/docs/FileFormats/XYZ_cartesian_coordinates_format.html) · [Masses et abondances isotopiques CIAAW](https://www.ciaaw.org/atomic-masses.htm).
- `model.js`, `geometry.js`, `anchors.js` et `stereo.js` définissent le document et son édition.
- `chemistry.js`, `reactions.js`, `mechanism.js` et `lab.js` contiennent les calculs.
- `formats.js`, `extras.js`, `project.js` et `catalog.js` prennent en charge les formats et les collections.
- `render.js`, `spatial.js`, `templates.js` et `app.js` fournissent les interactions et le rendu.
Tests : `npm test` avec Node.js 20 ou ultérieur et Python 3. Les suites couvrent la chimie, les conversions vérifiables sans navigateur et un démarrage accompagné de gestes de dessin sur DOM simulé.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/anchors.js`
- `dist/catalog.js`
- `dist/chemistry.js`
- `dist/extras.js`
- `dist/lab.js`
- `dist/mechanism.js`
- `dist/project.js`
- `dist/reactions.js`
- `dist/spatial.js`
- `dist/stereo.js`
- `test/chemistry-core.test.js`

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/formats.js`
- `dist/icons.js`
- `dist/index.html`
- `dist/model.js`
- `dist/render.js`
- `dist/style.css`
- `dist/templates.js`
- `package.json`
- `scripts/offline.py`
- `test/offline.test.js`

[Comparer les sources v2 et v3](https://github.com/ForEntasia/mimosa/compare/v2...v3)

</details>

## mimosa v2

Instantané historique **2**. Évolution depuis **mimosa v1**.

Ajout d’outils de dessin, de mécanismes et d’échanges de structures.

<details><summary>Détails documentés à l’époque</summary>

Éditeur chimique en français, exécuté dans le navigateur sans dépendances ni service de calcul. Le format Mimosa est un document JSON versionné compatible avec les fichiers de la première version. Le document courant et les préférences sont enregistrés dans le navigateur lorsque le stockage local est disponible.
Ouvrir `mimosa-v2.html` dans Chrome ou Firefox. Le fichier contient l’application complète sous forme de script intégré. Pour modifier et servir les modules séparément, lancer `python3 -m http.server 8000 --directory dist` depuis la racine du projet, puis ouvrir [localhost:8000](http://localhost:8000). Pour reconstruire le fichier autonome, lancer `python3 scripts/offline.py mimosa-v2.html`.
Pour reprendre un dessin créé dans la première version, télécharger un document **Mimosa** avec le bouton **Enregistrer** de l’ancienne version, puis l’ouvrir avec **Importer**. Selon le navigateur, le stockage associé à deux fichiers HTML locaux peut être distinct.
- **Atome et liaison rapide** (`A`). Choisir un élément et cliquer pour poser un atome ou remplacer celui sous le pointeur. Glisser depuis un atome pour le prolonger avec l’élément choisi. Les éléments courants sont aussi accessibles avec `C`, `N`, `O`, `S` et `I`.
- **Liaison** (`B`, `1`, `2`, `3`). Glisser entre deux atomes pour les relier. En terminant dans le vide, le tracé utilise une longueur standard et un angle par pas de 30°. Maintenir Alt pour un tracé libre. Cliquer sur un atome ouvre une liaison dans une direction dégagée. L’outil `G` trace directement une chaîne carbonée en zigzag.
- **Cycle** (`R`). Poser un cycle sur le plan, sur un atome ou le fusionner à une liaison. Le côté du clic choisit le côté de placement.
- **Doublets et radicaux** (`L`). Choisir l’ajout, le retrait, le masquage, le retour au calcul automatique ou l’outil radical, puis cliquer sur un atome. Le bouton **Doublets** commande la visibilité des estimations. Les valeurs manuelles restent visibles. Le panneau Analyse permet de saisir un nombre de doublets précis.
- **Charge formelle** (`Q`). Choisir l’action puis cliquer sur un atome. Sur un atome sélectionné, `+` et `−` ajustent aussi directement la charge. Elle est affichée dans un cercle.
- **Réactions et annotations**. Choisir une flèche directe, d’équilibre, de rétrosynthèse ou de mécanisme. Double-cliquer sur la flèche pour ajouter ses conditions. Le nœud sert aux voies biologiques. L’outil Objet trace des rectangles, ellipses, lignes et crochets.
- **Structure**. Harmoniser les longueurs de liaison, tourner, retourner, matérialiser ou replier les hydrogènes et numéroter les atomes. L’inspecteur accepte aussi un numéro de correspondance par atome.
| Mimosa | Conserve le dessin, les annotations électroniques manuelles, les conditions, les objets graphiques et les identifiants. |
| SMILES | Sous-ensemble avec liaisons, cycles, branches, aromaticité, charges et isotopes. Sortie non canonique. Les notations chirales et directionnelles SMILES sont rejetées. |
| MOL / SDF | MOL V2000 et V3000 pour les graphes simples. Les fichiers SDF V2000 ou V3000 s’importent en collection. L’export SDF écrit un enregistrement V2000 par composant sans métadonnées additionnelles. |
| RXN | V2000, une étape avec réactifs et produits. À l’export, la flèche sépare spatialement les molécules. Les agents séparés et la cartographie structurée des étapes demandent une extension. |
| CDXML | Import et export d’un sous-ensemble chimique 2D comprenant les atomes simples, leurs charges et isotopes, les ordres de liaison et les coins stéréochimiques. Certains types de nœuds et de liaisons sont rejetés. Les flèches, les boîtes et les annotations avancées ChemDraw ne sont pas sérialisées. |
| SVG / PNG / PDF | Images cadrées au contenu avec fond blanc ou transparent pour SVG et PNG. PDF vectoriel via l’impression du navigateur. Les doublets visibles et les charges cerclées sont repris dans les images. |
| Valence et doublets | Règles locales sur des éléments courants. Les calculs donnent une notation Lewis indicative, en particulier pour les espèces délocalisées ou les valences inhabituelles. |
| RMN | Repères ¹H et ¹³C par familles d’environnements. Solvant, couplages et effets fins ne sont pas calculés. |
Les formats binaires **CDX** et **SK2**, la nomenclature IUPAC automatique, la construction et l’optimisation 3D, la stéréochimie CIP complète, les analyses spectroscopiques avancées et les recherches de structures restent à intégrer. Cette version ne revendique pas la parité avec ChemDraw ou ChemSketch.
- `dist/model.js` définit le document, le graphe et les règles de valence, de doublets et d’estimation.
- `dist/geometry.js` traite le tracé rapide, les transformations et les hydrogènes.
- `dist/formats.js` contient les lecteurs et rédacteurs.
Tests avec Node.js 20 ou ultérieur et Python 3 : `npm test`. Le test de démarrage du HTML utilise un DOM simulé. Il couvre la pose d’un atome, la charge, les doublets, le tracé et l’annulation.
Références de formats : [SMILES Daylight](https://daylight.com/dayhtml_tutorials/languages/smiles/) · [Spécification CDXML](https://iupac.github.io/IUPAC-FAIRSpec/cdx_sdk/).

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `dist/geometry.js`
- `test/offline.test.js`

**Modifiés**

- `README.md`
- `dist/app.js`
- `dist/formats.js`
- `dist/icons.js`
- `dist/index.html`
- `dist/model.js`
- `dist/render.js`
- `dist/style.css`
- `dist/templates.js`
- `package.json`
- `scripts/offline.py`
- `test/chemistry.test.js`

[Comparer les sources v1 et v2](https://github.com/ForEntasia/mimosa/compare/v1...v2)

</details>

## mimosa v1

Instantané historique **1**. Première version conservée.

Éditeur chimique local avec dessin d’atomes, de liaisons et de cycles, sélection, modèles et export.

<details><summary>Détails documentés à l’époque</summary>

Éditeur chimique en français, exécuté dans le navigateur sans dépendances ni service de calcul. Le document complet est stocké dans un format JSON versionné. L’application sauvegarde le document courant et les préférences dans le navigateur lorsque le stockage local est disponible.
Ouvrir le fichier autonome `mimosa.html` dans Chrome ou Firefox. Pour modifier et servir les modules séparément, depuis la racine du projet, lancer `python3 -m http.server 8000 --directory dist`, puis ouvrir [localhost:8000](http://localhost:8000). Pour reconstruire le fichier autonome, lancer `python3 scripts/offline.py mimosa.html`.
- Choisir une liaison, puis glisser pour tracer. En partant d’un atome existant et en terminant sur un autre, les deux extrémités sont reliées. Un clic sur une liaison existante change son ordre.
- Poser un cycle sur le plan, sur un atome ou sur une liaison. Pour fusionner sur une liaison, le côté du clic choisit le côté de placement.
- Choisir une flèche droite, d’équilibre, de rétrosynthèse ou de mécanisme. L’outil Nœud ajoute des étapes nommées pour les voies biologiques.
- Sélectionner par clic ou encadrement, déplacer par glisser et double-cliquer sur un atome pour sélectionner le composant moléculaire. Le panneau Analyse permet de définir charge, isotope et hydrogènes explicites sur l’atome choisi.
- Utiliser Exporter pour obtenir du SVG vectoriel, du PNG jusqu’à 6×, ou un format chimique. Le format Mimosa conserve les annotations, les flèches et les identifiants.
| Fonction | Périmètre |
| SMILES | Sous-ensemble avec liaisons, cycles, branches, aromaticité explicite, charges et isotopes. Les notations chirales et directionnelles SMILES sont rejetées. La sortie est non canonique. |
| MOL / SDF | CTfile V2000, coordonnées 2D et styles de liaison en coin. Les propriétés additionnelles SDF ne sont pas conservées. Respecte les limites V2000 pour les nombres d’atomes et de liaisons. |
| RXN | V2000, une étape avec réactifs et produits. À l’export, la flèche sépare spatialement les molécules. Les agents séparés et la cartographie atomique ne sont pas gérés. |
| SVG / PNG | Images cadrées au contenu avec fond blanc ou transparent. |
| Valence et propriétés | Règles locales sur un ensemble d’éléments courants et masse molaire moyenne. Les masses isotopiques sont approximées par le nombre de masse. |
| RMN | Repères ¹H et ¹³C par familles d’environnements. Les pics regroupent les positions choisies par les règles. Solvant, couplages et effets fins ne sont pas calculés. |
Les formats ChemDraw natifs CDX/CDXML, l’affectation CIP et une vérification chimique exhaustive nécessitent une extension. Les performances sont liées au nombre d’objets SVG visibles et à la mémoire du navigateur. Les documents très volumineux gagneraient à utiliser un rendu virtualisé.
- `dist/model.js` définit le document, les graphes, les composants et les estimations.
- `dist/formats.js` porte les lecteurs et rédacteurs indépendants de l’interface.
- `dist/render.js` dessine le document en SVG et produit les images.
- `dist/app.js` gère les outils, l’historique, les interactions et la persistance.
- `dist/templates.js` définit la bibliothèque de modèles.
Référence syntaxique SMILES : [Daylight](https://daylight.com/dayhtml_tutorials/languages/smiles/).
Tests du moteur : `npm test` avec Node.js 20 ou ultérieur.

</details>

<details><summary>Inventaire complet des fichiers sources modifiés</summary>

**Ajoutés**

- `README.md`
- `dist/app.js`
- `dist/formats.js`
- `dist/icons.js`
- `dist/index.html`
- `dist/model.js`
- `dist/render.js`
- `dist/style.css`
- `dist/templates.js`
- `package.json`
- `scripts/offline.py`
- `test/chemistry.test.js`

</details>
