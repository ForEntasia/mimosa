# M70-B · Choix et aperçu des raccords

15 décembre 2026 · [PR 113](https://github.com/ForEntasia/mimosa/pull/113) · suite de b759b55.

Dans les montages de chimie, choisir **Relier**, puis cliquer sur le corps du ballon bicol et sur celui du réfrigérant. Le premier objet reste fixe. Les quatre couples de rodages libres sont classés par distance et orientation. P1 et P2 correspondent aux indices enregistrés 0 et 1. Le choix du couple actualise le dessin gris et les repères de raccordement. **Relier** valide le résultat en une action. Fermer la fenêtre annule la proposition.

Le glissement direct d’une borne à une autre conserve la validation au relâchement. L’aperçu gris suit tous les éléments solidaires de la cible. Une entrée exclusive occupée ou une fermeture géométriquement impossible ne figure pas dans les propositions. Les pinces et les supports de chimie sont rigides. Les tuyaux de liquide, de gaz, de vide et d’eau restent souples. Le mode mécanique garde ses propres liaisons.

**Détacher** sur une pièce portant plusieurs raccords rigides affiche le port local, le port voisin et la pièce visée. L’option de détachement collectif reste disponible. Un unique raccord rigide est détaché directement. Aucun tuyau n’est coupé. Les pièces ne sont pas écartées automatiquement après séparation.

Les options et l’aperçu sont temporaires. Seuls la géométrie confirmée et les liens sont enregistrés avec le format existant. Les identifiants de ports ne changent pas. Les compatibilités reposent sur les types des ports, sans diamètre commercial ni détection de collision entre parois.
