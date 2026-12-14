# Orbital Studio 19.16 — Refonte de l’atelier mécanique

## Parcours principaux

| Geste | Commande |
|---|---|
| Monter un système | Cliquer sur un composant dans la palette, puis cliquer sur la feuille. La palette accepte aussi le glisser-déposer. |
| Tracer une force, un vecteur ou une liaison courante | Choisir le type dans le menu à côté de **Relier**, puis glisser d’une ancre à une autre. Relâcher sur la feuille crée une extrémité libre. |
| Choisir des paramètres spécifiques | Utiliser **Liaison à la carte** pour régler, entre autres, la poulie d’un fil, le nombre de spires et la direction d’une force. |
| Modifier une liaison | Cliquer dessus. La légende se saisit dans le panneau **Sélection** et les extrémités libres portent des poignées. |
| Modifier un solide | Le faire glisser ou utiliser ses champs X, Y, angle et échelle dans le panneau **Sélection**. |
| Insérer un exemple | Cliquer sur **Modèles**. Le bloc sur pente est proposé à l’ouverture. |
| Construire un repère spatial | Ouvrir **Construction…**. Placer O et H, puis faire glisser M verticalement. Le repère sphérique propose la colatitude et l’élévation. |
| Exporter | **SVG** et **TikZ** exportent le montage courant. Le format Orbital conserve les objets, les ancres et les constructions. |

## Rendu et modèles

Les pièces ont des contours francs, un aplat discret et des hachures de support. Les charges et les vecteurs passent devant les solides pour rester lisibles. Les forces sont en rouge et les autres vecteurs en vert dans le thème couleur. Le thème d’impression passe en monochrome.

Six modèles hérités ont été remontés avec des liaisons et des points d’application explicites. Ils couvrent l’oscillateur vertical, l’oscillateur forcé et amorti, la machine d’Atwood, la traction sur un plan incliné, le pendule et le levier. Les identifiants des objets et des anciennes ancres restent valides dans les documents ouverts avec la nouvelle version.

## Références de conception

- **PhysicsDraw** a servi de référence pour la distinction entre la bibliothèque de matériel et le tracé direct des forces. https://github.com/trevorregister/physics-draw
- **Freebody Diagram Studio** a servi de référence pour le glisser-tracer et les réglages géométriques près de la sélection. https://github.com/Mindersteve/freebody-diagram-studio
- **Ordinate 2D** a servi de référence pour les liaisons entre pièces et le démarrage par modèle. https://ordinate2d.com/docs/
- Les manuels **TikZPhysics** et **Physketch** servent de références pour les aplats, traits, fixations hachurées et pointes de vecteurs. Le code de l’interface et les dessins ont été réalisés dans Orbital Studio. La poulie Atwood conserve l’attribution de la source indiquée dans le dossier des ressources. https://ctan.org/pkg/tikzphysics · https://ctan.org/pkg/physketch

## Périmètre

La refonte couvre l’interface et les gestes fondamentaux. Le moteur vectoriel partagé conserve la lecture des montages précédents. Les calques, l’enrichissement complet du catalogue et l’édition de certains tracés complexes restent à traiter. Les parcours techniques sont testés avec le modèle sauvegardé et les sorties SVG et TikZ. Le rendu de l’atelier et du bloc sur pente a été contrôlé dans Firefox. Un export TikZ contenant la poulie et le repère sphérique a été compilé avec Tectonic. Les autres interactions sont vérifiées par les scénarios automatisés.
