# Schémas de physique

> Dans Mimosa, ce dossier fournit la bibliothèque **Physique → Schémas de cours**. Après une modification, lancer `node scripts/schemas.mjs` à la racine de Mimosa.

Éditeur de schémas de physique pour la CPGE : optique, circuits, électronique, mécanique, thermodynamique, courbes et champs.

L'application tient dans un seul fichier : `schema-physique-fusionne.html`. Pas d'installation, pas de compte : ouvrez-le dans un navigateur. Elle réunit l'éditeur d'origine et la partie physique de Mimosa.

## Fonctions

- 576 objets (309 dans la vue « Essentiel »), 229 modèles et une banque de 243 montages
- 111 schémas types tirés des programmes officiels de 2021, dans tous les domaines de physique de CPGE
- Objets et modèles rangés dans les mêmes dix domaines, objets récents, filtre par niveau de détail et par classe
- Outils courants sur la feuille ; actions dans le menu Édition ou au clic droit
- Plusieurs schémas gardés dans le navigateur, avec aperçu ; exemple guidé et aide (touche `?`)
- Exercices : questions numérotées, réponses visibles dans le corrigé seulement
- Filtre par classe (MPSI, PCSI, MP, PC, PSI, TSI), à titre indicatif
- 17 outils de mesure et de calcul, dont les valeurs et les courbes se posent sur le schéma : Bode, oscilloscope, régime transitoire, théorèmes, résolution rédigée…
- Physique quantique : états liés, marche, barrière et effet tunnel, superposition d'états, calculés
- Électronique et puissance : montages à ALI, schémas-blocs, chronogrammes, hacheur, onduleur et spectre, Fresnel, machines, circuit magnétique
- Optique ondulatoire : fentes et diffraction, Michelson, réseau, polarisation, faisceau gaussien, niveaux d'énergie
- Ondes : stationnaires, progressives, paquets, onde électromagnétique, interface, câble coaxial, effet Doppler
- Thermodynamique : diagrammes (P,v), (P,T), (T,s), (P,h) et (h,s) cohérents, cycles à changement d'état, parois et circuits thermiques
- Fluides : statique, poussée d'Archimède, Venturi, bilans, profils de vitesse, écoulement autour d'un cylindre, vidange
- Électromagnétisme : lignes de champ et équipotentielles calculées, plans de symétrie, rails de Laplace, cadre tournant, particules chargées, effet Hall
- Mécanique : trajectoires avec vitesse, accélération et bases locales, orbites, énergie potentielle, moments, fils et poulies, référentiel tournant
- Graphes complets : plusieurs courbes, échelles logarithmiques, courbes paramétrées, bâtons, mesures, tangentes, intersections, aires
- Paramètres partagés avec curseurs : écrire `=alpha` dans un champ lie l'objet au paramètre
- Volumes en perspective, zones hachurées, loupe de détail, légende automatique, étiquettes déplaçables
- Recherche d'images libres sur Wikimedia Commons, avec licence et crédit ajoutés à l'export
- Alertes physiques : court-circuit, borne libre, appareil mal branché, bilan énergétique impossible
- Bilan des forces, pose d'un solide sur un plan, composant inséré sur un fil
- Construction automatique des rayons et de l'image par des lentilles minces ou un miroir sphérique
- Réfraction et réflexion d'un rayon (dioptre, prisme, lame, miroir plan)
- Fils qui suivent les composants, forces qui suivent le solide
- Étiquettes en notation LaTeX simple (`\vec{F}`, `u_C`, `\frac{a}{b}`)
- Éléments « corrigé » masquables en un clic
- Export PNG, SVG, PDF vectoriel, TikZ, CircuiTikZ et code HTML ; énoncé et corrigé en un clic ; enregistrement en JSON
- Lien de partage : le schéma tient dans l'adresse, sans serveur (il faut que l'application soit en ligne)
- Clavier et lecteur d'écran : `Tab` d'un objet à l'autre, description du schéma en mots

## Intégrer l'éditeur dans une page

```html
<iframe id="schemas" src="schema-physique-fusionne.html" allow="clipboard-write"
  style="width:100%;height:700px;border:0"></iframe>
<script>
const f = document.getElementById('schemas');
const envoyer = m => f.contentWindow.postMessage(m, '*');
addEventListener('message', e => {
  if (e.source !== f.contentWindow) return;
  if (e.data.type === 'schema:ready') envoyer({type: 'schema:connect'});
  if (e.data.type === 'schema:insert') console.log(e.data.svg, e.data.json);
});
</script>
```

| Message envoyé à l'éditeur | Effet |
|---|---|
| `{type: 'schema:connect'}` | Affiche le bouton « Insérer dans l'application » |
| `{type: 'schema:load', data}` | Ouvre un schéma enregistré (JSON) |
| `{type: 'schema:export', format}` | Renvoie `schema:exported` ; formats `svg`, `png`, `pdf`, `json`, `tikz`, `circuitikz` |

Pour n'autoriser que vos sites, remplacez `*` par leurs adresses dans la ligne `sites-autorises`, en haut du fichier HTML (ou de `src/page.html`).

## Vie privée

Les schémas restent dans le navigateur. Seuls les mots cherchés dans l’onglet Images partent vers Wikimedia Commons.

## Modifier l'application

Ne modifiez pas `schema-physique-fusionne.html` : il est produit à partir de `src/`.

| Dossier | Contenu |
|---|---|
| `src/code/` | Le code, un fichier par domaine. Les numéros donnent l'ordre de lecture ; tous partagent la même portée. |
| `src/page.html`, `src/style.css` | La page et son apparence |
| `src/mimosa/` | La partie reprise de Mimosa (v78.19) et les licences de ses symboles |
| `outils/` | Assemblage du fichier, mise à jour de Mimosa, contours des lettres pour les exports |
| `tests/` | Tests de l'éditeur et de la fusion, exemples d'anciens fichiers |

    node outils/construire.mjs      # produit le fichier HTML, sans rien installer
    npm install && npm run ranger   # remet le code en forme
    npm run mimosa -- <dossier>     # reprend une autre version de Mimosa
    npm run tests                   # demande Python et Playwright ; pdflatex vérifie les exports LaTeX

GitHub relance l'assemblage et les tests à chaque envoi, dans Chromium, Firefox et WebKit (le moteur de Safari) (`.github/workflows/tests.yml`).

**Changer un format.** Si un changement rend d'anciens schémas incorrects, augmentez `FORMAT` dans `src/code/37b-fichiers.js`, ajoutez la conversion et un exemple dans `tests/exemples/`.

**Version légère.** L'éditeur d'origine, sans Mimosa, est archivé dans la branche `version-legere`. Il n'évolue plus.

## Licences des symboles

Certains dessins viennent de bibliothèques libres (Schemdraw, Bioicons, Servier, Photonics Component Library…). Les textes sont dans `src/mimosa/LICENCES.txt` et à la fin du fichier HTML. Quand il faut citer un auteur, son nom s'ajoute sous l'image exportée.
