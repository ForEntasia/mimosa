# Orbital Studio 19.6 — Atelier électrique

Dans **Physique → Électricité**, filtre les modèles par nom ou par matière. Tu peux rechercher « Schmitt », « régime transitoire », « Graetz », « Hall » ou « Sallen ». Sélectionne un montage, lis sa fiche, puis clique sur **Insérer le modèle**. **Toute la physique** redonne accès aux autres bibliothèques.

## Dessiner un schéma

1. **Poser et nommer.** Choisis un élément dans la bibliothèque. Les résistances, condensateurs, inductances et ALI reçoivent une référence libre lors de la pose. Glisse le symbole pour le déplacer et appuie sur **R** pour le tourner.
2. **Annoter.** Sélectionne le boîtier ou double-clique sur lui. **E** donne le focus au champ Nom. La valeur peut inclure son unité, par exemple `4,7 kΩ` ou `100 nF`. La position de la légende se règle sous le dessin. La note détaillée est disponible dans les propriétés et au survol du symbole SVG. Une jonction a les mêmes champs, ce qui permet d’écrire **A**, **uₛ** ou **2,5 V** à côté d’un nœud.
3. **Câbler.** Appuie sur **W**, clique sur la borne de départ, puis sur l’arrivée. Un clic sur la grille pendant le tracé fixe un coude. Pour déplacer un coude existant, sélectionne le fil et glisse sa poignée. Les coudes suivent la grille.
4. **Créer une dérivation.** Dans l’outil de câblage, clique sur un fil pour y raccorder la dérivation. **J** insère une jonction sur un fil ou pose un nœud sur la grille. Deux fils qui se croisent restent indépendants en l’absence d’un raccord. Un espace dans le trait vertical signale un croisement sans connexion.
5. **Nommer un réseau.** Pose une **Étiquette de réseau** en cliquant directement sur chaque fil concerné, ou relie son point d’ancrage à une borne. Des étiquettes identiques appartiennent au même réseau dans ce dessin. Un nom affiché à côté d’une jonction est une annotation. Le panneau **Réseaux** liste les groupes de bornes câblées, les noms multiples et les bornes libres.
6. **Exporter.** Le bouton **SVG** exporte le schéma à sa taille. Le menu de dessin propose également les exports OpenDocument pour Draw et Writer. Le style **Impression noir et blanc** garde les jonctions et les légendes. Enregistre le document Orbital pour reprendre ultérieurement les connexions et les propriétés.

| Famille | Exemples |
| --- | --- |
| ALI | Inverseur, non-inverseur, suiveur, sommateur, intégrateur, dérivateur, comparateurs, Schmitt, Sallen–Key, Wien, instrumentation, inverseur avec rails ±15 V |
| Réseaux et filtres | RC, RL, RLC, cellules en cascade, résonance parallèle, double T, diviseur chargé, équivalents de Thévenin et Norton |
| Mesures | Oscilloscope à deux voies, Hall, thermistance, shunt, transformateur, pont de Wheatstone et jauge de contrainte |
| Diodes et signaux | Graetz, redressement et lissage, écrêteurs, modulation AM, détection synchrone, échantillonneur-bloqueur, chaîne anti-repliement |

Le catalogue comprend 87 modèles électriques, dont 34 nouveaux. Chaque fiche donne le principe, une relation et ses hypothèses. Le panneau Réseaux contrôle la topologie du dessin. Les modèles et valeurs servent au schéma et au calcul sur papier.

## Références

- [KiCad, jonctions, croisements, propriétés et noms de réseaux](https://docs.kicad.org/10.0/en/eeschema/eeschema.html)
- [CircuiTikZ, résistances européennes et amplificateurs de style DIN/EN](https://www.ctan.net/graphics/pgf/contrib/circuitikz/doc/circuitikzmanual.pdf)
- [Unisciel, séances d’électrocinétique de PCSI](https://ressources.unisciel.fr/sillages/physique/tp_electrocinetique_1a_pcsi/co/menu.html)
