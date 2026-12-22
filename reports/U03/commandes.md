# Commandes, réactions et lisibilité

Base de travail U02 au commit 197fb8a. Les menus gardent leur emplacement. Le passage à huit menus (M10) reste une étape séparée.

## Parcours à essayer

- Ctrl+K ouvre la recherche des douze ateliers. Essaie « condo », « self », « ampoule », « becher », « condensatur », « Bode » ou « imprimer ». Entrée exécute le premier résultat et Échap ferme la recherche. Un symbole active l’outil de pose. Un modèle de montage affiche sa fiche avant insertion.
- Dans Structure, ouvre la banque de réactions. Compare les 194 fiches Formulaire et OpenStax avec les 12 exemples organiques. La recherche reste renseignée lorsque tu changes de banque. Les filtres propres à chaque banque se réinitialisent.
- Dans Préférences, choisis Normal, Grand ou Très grand. La taille des textes du dessin reste indépendante.

## Périmètre et vérification

M64 et M65 — dist/commandes.js regroupe le vocabulaire partagé, les alias, la préparation des commandes, le classement et le rendu des menus. Les actions métier, certaines commandes propres aux ateliers et les textes internes des schémas de cours restent dans leurs modules. Le regroupement est progressif. Les intitulés historiques alimentent toujours l’inventaire U01.

M11, M12 et M80 — les anciens noms restent recherchables. Les deux collections conservent leurs dessins et leurs modes d’insertion. Les consignes des outils de dessin emploient le tutoiement.

M13 et M14 — la recherche réunit les menus, les raccourcis de Structure, les actions électriques et les bibliothèques de montages et de schémas. La tolérance à une faute sur un mot d’au moins quatre lettres intervient en l’absence de correspondance directe.

M23, M49 et M50 — nouvelles icônes de transformation, recherche et préférences. Trois tailles de lecture, plancher de 12 px pour les petits textes de l’interface principale, favoris séparés et cibles tactiles élargies. Les contrôles sur téléphone physique et l’examen de chaque libellé aux trois tailles restent à faire.

Tests dans test/commandes-u03.test.js et test/commandes_u03.py. Le contrôle historique recense 2 085 accès, y compris les raccourcis et les accès multiples à une même action. Il est distinct du nombre de résultats de recherche. Aucun changement de version officielle.

M63 — les préférences générales et celles des ateliers sont accessibles dans une seule fenêtre. La remise aux valeurs initiales attend la confirmation par Appliquer. La taille des points accepte désormais la valeur initiale de 1,55. Le pas précédent de 0,1 bloquait la validation du formulaire de Structure.
