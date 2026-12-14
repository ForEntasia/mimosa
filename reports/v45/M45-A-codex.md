# M45-A · Actions par cible et protection de la sélection

Codex · [issue #9](https://github.com/ForEntasia/mimosa/issues/9) · branche ia/v45/M45-A-cibles · départ 04034125d551196c6ffcc64c6fe7f391adff116a · à relire

## Journal daté

### 2026-12-14 16:20 UTC

La v44 est intégrée. Seuls ce rapport et le répertoire M45-A/ sont réservés. Aucun changement de programme, de format, d’historique ou de ressource dans ce lot. Lire la [fiche v45](../../specifications/v45.md).

Dans dist/app.js, stage.oncontextmenu annule le menu natif, sans proposer d’action. Le pointerdown ignore le bouton secondaire. Dans dist/mounteditor.js, le canevas ignore aussi ce bouton, mais les vignettes optiques l’utilisent pour les favoris. Préserver ce geste et laisser les champs de saisie au navigateur. Les deux moteurs de sélection ont des règles différentes.

### 2026-12-14 16:22 UTC

[PR #11](https://github.com/ForEntasia/mimosa/pull/11) · [branche](https://github.com/ForEntasia/mimosa/tree/ia/v45/M45-A-cibles) · première publication fcfb2f4. Les fichiers [actions.mjs](M45-A/actions.mjs) et [actions.test.mjs](M45-A/actions.test.mjs) proposent un contrat testable. [temoin.py](M45-A/temoin.py) observe le produit v44. Aucun de ces fichiers n’entre dans l’autonome.

## Décisions proposées pour M45-B

L’ouverture vise une sélection provisoire. Ne pas appeler commit, select ou selectMany pour simplement construire le menu. Sur validation, vérifier à nouveau page, atelier, identifiants, calques et disponibilité. Appliquer le ciblage à la commande choisie. En cas d’abandon ou de refus, rendre le focus à l’élément d’origine et conserver exactement la sélection initiale et les piles d’historique.

| Situation | Cible effective | Actions proposées et conditions |
|---|---|---|
| Fond, y compris si un groupe est sélectionné | Document | Nouveau, importer, enregistrer, exporter, annuler, rétablir, cadrer, tout sélectionner, coller si compatible. Aucune suppression du groupe. |
| Objet extérieur au groupe | Objet seul | Cadrer, copier, dupliquer, supprimer et actions propres au type. La désignation ne doit pas écrire dans le document. |
| Objet déjà dans le groupe | Groupe entier | Actions communes seulement. Pas d’édition individuelle d’une liaison ou d’un atome. |
| Atome ou doublet associé | Atome propriétaire | Élément, charge, isotope et doublets via les contrôles de renderSelection. Développer les membres d’une abréviation selon select lors de l’exécution. |
| Liaison chimique | Identifiant du trait | Retourner, changer l’ordre ou l’apparence. La suppression du trait conserve les atomes, même si subset les inclut pour la copie. |
| Texte, flèche, courbe, forme | Objet graphique | Réutiliser graphicItemCommands pour la variante réelle. Ne pas dupliquer ces règles dans le menu. |
| Pièce, borne ou légende de montage | Pièce propriétaire | Système relié, rotation, angle et détachement si raccord rigide. Organiser seulement si des pièces sont sélectionnées. |
| Fil, tuyau, corde ou ressort | Lien | Système relié, réglages du lien mécanique ou optique si applicables. Aucune rotation de pièce implicite. |
| Construction | Guide | Modifier via mountMechanicalGuide. Contrôler ses références avant suppression ou copie. |
| Calque masqué ou verrouillé | Exclu du ciblage | Conserver le filtrage du rendu. Si une cible devient protégée après ouverture, refuser sans réduire le groupe. |
| Maj+F10 sur SVG | Sélection courante ou document | Ouvrir près du focus, borner aux quatre côtés de la fenêtre. Échap ferme sans propager au raccourci de désélection. |
| Saisie, texte éditable ou dialogue | Contrôle d’origine | Respecter le comportement natif, sans intercepter Ctrl+A, Maj+F10 ou le clic droit. |
| Geste en cours ou vue propre | Aucune action d’édition | Ne pas valider le geste, déplacer un objet ou introduire de poignée dans l’export. |

Le paramètre available de plan doit être fourni par le futur adaptateur pour chaque commande. Sa valeur par défaut sert uniquement à recenser les candidats dans le témoin. En particulier, vérifier undo/redo, les droits de modification, les données du presse-papiers, les références induites et la présence du contrôle dans l’atelier. Rendre une indisponibilité perceptible au clavier et autrement que par la couleur.

**Point de vigilance.** Dans dist/mounteditor.js, remove vide la sélection avant que commit contrôle les calques. Supprimer une pièce non verrouillée peut aussi supprimer une liaison protégée. Prévoir un contrôle de toutes les suppressions induites avant le premier changement de sélection. Conserver la validation finale de commit. Ne pas utiliser overlapTarget pour le clic droit si cela fait défiler les objets superposés. Préférer targetId sur le premier objet accessible et résoudre séparément les légendes.

## Validation

| Commande ou parcours | Environnement | Attendu | Observé | Verdict |
|---|---|---|---|---|
| node --test test/offline.test.js test/integration.test.js test/mounts.test.js | Node 24.24 | Aucun échec | 55/55 | OK |
| node --test reports/v45/M45-A/actions.test.mjs | Node 24.24 | Ciblage, groupes, fond, saisie, protections | 8/8 | Contrat seul |
| python3 -B reports/v45/M45-A/temoin.py | Chromium 158, Firefox 153, hors ligne, 1366 × 768 | Décrire la réaction à Maj+F10 et au clic secondaire | Aucun menu applicatif constaté. Événement annulé sur stage, non annulé sur mountStage et le titre | Écart v45 confirmé |
| Ctrl+A puis Suppr ou Édition → Supprimer, annuler, rétablir, recharger | Même témoin, molécule et circuit | États JSON identiques entre commandes et après retour | 4/4 | OK en v44 |
| Figer Objets en mécanique puis Ctrl+A et Suppr | Deux moteurs, ressort et amortisseur en parallèle | Les deux pièces restent inchangées | 2/2 | OK en v44 |

Le premier chargement de l’exemple enrichit les atomes de valeurs par défaut comme isotope nul et radical à zéro. Un premier essai comparait le document initial brut au document relu. Le témoin enregistre et recharge d’abord la référence puis compare le JSON intégral, sans filtrer des champs. La vérification des menus concerne les éléments applicatifs du DOM et l’annulation de l’événement. Elle ne lit pas le menu système du navigateur.

## Relais et point de reprise vérifiable

M45-A à relire sur #11. [Dernier commit testé](https://github.com/ForEntasia/mimosa/commit/e41bac9aaf40730d9bcf6d0044c98ea562f843a9) sur ia/v45/M45-A-cibles, seule la présente note suit ce test. Tout le nécessaire est sur la branche. Rejouer d’abord les huit cas avec Node puis le témoin depuis la racine avec Playwright Python et ses navigateurs (CHROMIUM facultatif). Le renvoi vers la PR est dans #9.

Pour M45-B, vérifier les réservations et créer une branche dédiée depuis main. Ajouter avant modification un test navigateur échouant sur v44 qui exige un menu applicatif au clic droit sur une liaison puis Échap sans perte de sélection. Brancher ensuite les commandes existantes dans dist/app.js et dist/mounteditor.js. Ne pas importer le dossier reports/ dans le produit. M45-C devra vérifier les quatre coins, l’égalité entre suppression contextuelle et clavier, les sélections mixtes protégées, le focus et la persistance dans les deux modes. Ces comportements de la future interface ne sont pas validés ici.

Retour arrière par retrait de cette PR sans modification de l’application. Pas de transfert ni de fusion v45.
