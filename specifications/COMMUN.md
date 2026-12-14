# Contrats transversaux et méthode de validation

Lire [le contexte](../CONTEXT.md), [les décisions](../DECISIONS.md) et [l’architecture](../ARCHITECTURE.md). Les fiches expriment les objectifs futurs. Établir la différence avec la version réellement reprise. Préserver les fonctionnalités déjà disponibles même si leur consolidation est prévue plus tard.

## Travail sur les données

- Garder une seule application et le même projet multipage. Le graphe, les pièces, les annotations et les relations éditables sont la source du dessin. Les poignées, surbrillances et aperçus ne font pas partie des données exportées.
- Les objets persistants ont des identifiants uniques. Conserver les références lors d’un déplacement, les réécrire lors d’une duplication. Prévoir le comportement si l’objet cible disparaît. Pour chaque évolution de format, fournir exemple avant/après, valeurs par défaut, migration et test de chargement d’un ancien document.
- Traiter le geste complet comme une modification annulable. Avant validation, Échap restaure les données. Un fichier invalide ne doit pas remplacer le document ouvert. Séparer préférences du poste et paramètres du document.
- Ne pas introduire de requête distante obligatoire. Tester directement le fichier autonome avec réseau désactivé. Relever les limites des services optionnels. Employer les licences individuelles et les crédits indiqués dans [les sources scientifiques](../data/scientific/SOURCES.md).

## Gestes et présentation

Les utilisateurs dessinent au clavier, à la souris ou au pavé tactile. Préserver Ctrl+A dans les champs et la sélection de page ailleurs, lasso, rectangle, zoom au pointeur, rotation à 30°, déplacement de groupe, libellés lisibles et masquage des repères. Distinguer sélection, cible compatible, refus et indisponibilité autrement que par la seule couleur. Rendre les commandes au clavier accessibles en thème clair et sombre.

Pour chaque connexion préciser le système de coordonnées local, les points d’attache, l’effet des rotations et symétries, la compatibilité des ports, l’aperçu et le résultat d’un abandon. Tester les deux extrémités, la copie et la suppression. Les légendes peuvent être multiples, avec positions et indices indépendants.

## Fiabilité scientifique

Présenter conventions de signe, unités, hypothèses, provenance et domaine de validité. Pour une estimation afficher son caractère approximatif. Une entrée insuffisante, singulière ou incohérente donne un diagnostic et conserve les données. Ne jamais afficher une valeur indéfinie comme une mesure. En mécanique les automatismes restent purement géométriques.

Avant tout changement scientifique, définir un témoin indépendant du code, citer la référence utilisée ou montrer la dérivation, indiquer unités, tolérance absolue ou relative et justification. Comparer les données avant arrondi. Les valeurs d’exemple des fiches sont des repères de recette. Ne pas les coder comme résultats particuliers.

## Preuves de livraison

1. Reproduire sur la base de départ et noter les erreurs déjà présentes. Pour chaque nouvelle exigence consigner entrée, action, résultat attendu, observé et verdict.
2. Exécuter les tests ciblés puis la suite complète décrite dans [AGENTS.md](../AGENTS.md). Tester le rendu dans un navigateur réel pour tout changement visuel. Les tests DOM simulés ne prouvent pas la qualité graphique.
3. Vérifier branche modulaire et autonome. Réimporter un projet antérieur, modifier, annuler, rétablir, exporter et rouvrir. Indiquer séparément tout format qui perd de l’information.
4. Mettre à jour le rapport du lot. Les cases non testées restent ouvertes. L’intégrateur rapproche les trois lots, documente les limites, archive les sources et précise la procédure de retour à la version précédente. Une PR ouverte ne vaut pas fusion.
