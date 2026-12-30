# M53-B · Réaffecter un raccord

Codex · 15 décembre 2026 · ia/v53/M53-B-raccords · tâche #60 · départ badc8e0 après #59 · à relire

Le test de câblage de test/offline.test.js échouait avant le branchement du modèle. Après Alt dans le vide, le dernier objet restait une résistance. Un premier essai ajoutait un second fil après réancrage. Le traitement se termine désormais après la réaffectation.

Les deux poignées de dist/mounteditor.js travaillent sur une seule extrémité. Un lâcher simple dans le vide annule le geste. Alt au relâchement dans le vide libère un bout de fil ou de tuyau. Un changement du montage pendant le geste invalide le déplacement. Le dialogue Tuyau de dist/index.html règle la couleur et le diamètre graphique. dist/mountview.js les utilise au dessin et dans le SVG couleur. Les points libres sont exclus de la palette dans dist/mountlibrary.js et dist/mounteditor.js.

## Vérification

Rejouer node --test --test-name-pattern='mount editing reconnects' test/offline.test.js. Le test vérifie l’abandon, Échap, le détachement explicite et le réancrage sans doublon. Le parcours de préparation de C sur Chromium hors connexion à 1366 × 768 et 390 × 700 a révélé une perte de focus au redessin de la poignée. Après correction, Échap retire l’aperçu. Annuler pendant le glissement ne restaure pas le montage antérieur au geste. Le déplacement de la seconde extrémité conserve la première, la couleur #7531ab et le diamètre 5.

Étape suivante, reprendre ce parcours sur la v53 autonome et compléter le déplacement, la copie et la suppression du réseau à trois branches. Les diamètres sont exprimés en unités de dessin et ne servent pas à une simulation hydraulique.
