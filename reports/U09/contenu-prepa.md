# U09 · Contenu de prépa, réactions enchaînées et téléphone

## Utilisation

- **Bibliothèque** : si rien n’est trouvé, la recherche s’élargit aux autres matières, puis corrige la faute de frappe. Un mot entier passe avant un morceau de mot. Le type « Outils » montre les commandes des menus.
- **Modèles › chapitre de prépa** : 84 schémas types, posés en objets modifiables. Les mécanismes et les conformations s’ouvrent en Structure ou en Dessin selon leur nature.
- **Réactions › Transformer ma molécule…** : choisir une molécule, puis une réaction. La flèche et le produit se posent à droite ; le produit devient le réactif suivant. Si la place manque, la suite passe à la ligne.
- **Version R** : bouton de la fiche, quand les chaînes peuvent être généralisées sans déséquilibrer la réaction.
- **Réactions › Cartes de révision…** : chercher le produit, le réactif, ou la réaction d’un réactif. Une carte ratée revient ; les réponses restent dans le navigateur.
- **Téléphone** : bouton Bibliothèque en plein écran, palettes sur une ligne, règles masquées, couleurs affichées quand un objet est choisi.

## Fichiers

`dist/plume.js` (tracé), `dist/mecanismes.js` (12 mécanismes), `dist/prepaschemas.js` (schémas types), `dist/transformations.js` (règles motif → produit), `dist/reactiontypes.js` (version R, relief endo).

## Contrôles

- `test/mechanism-library.test.js` : chaque étape est recalculée à partir de ses flèches courbes.
- `test/course-diagrams.test.js` : frontières potentiel-pH, liquides, eutectique, Ellingham, cycles fermés, produits de 15 transformations, réactions à ne pas proposer, équilibre des R.
- `test/browser/prepa.py` : parcours dans le navigateur, téléphone à 390 px, double-clic des schémas de cours, commandes d’au moins 32 px dans l’écran de départ.

Résultats sous Chromium : 555 tests Node, `workspaces.py` et `course_editor.py`. Firefox et WebKit ne sont pas encore contrôlés.

## Limites

- Données thermodynamiques arrondies aux valeurs usuelles de cours. Aucun contenu n’a été relu par un enseignant.
- Les transformations appliquent une réaction à la fois. Elles ne vérifient pas la compatibilité des autres groupes de la molécule ; une stéréochimie proche du site est effacée.
- Un vrai Safari et un vrai téléphone n’ont pas été essayés.
