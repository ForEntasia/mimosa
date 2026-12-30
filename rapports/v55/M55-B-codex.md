# M55-B · Édition et nettoyage local

Codex · 15 décembre 2026 · ia/v55/M55-B-cycles · tâche #72 · départ ae9f399 après #71 · à relire

Avant correction, un nettoyage de deux atomes déplaçait aussi les six sommets du cycle témoin. Le test de test/geometry55.test.js reproduit le défaut. La relaxation de dist/geometry.js distingue maintenant points mobiles et appuis fixes. dist/inspection.js limite le nettoyage local aux atomes sélectionnés et aux bouts des liaisons sélectionnées. Tous les sommets cycliques sont fixes lors de cette opération. La comparaison stéréo porte toujours sur la composante entière. Le nettoyage global reste disponible sans sélection. Les composantes dépassant 250 atomes restent exclues.

Dans dist/app.js, cliquer sur C avec C actif utilise le plan de prolongement. Un autre élément conserve les voisins. L’aperçu au survol d’une liaison et la fusion utilisent la même face libre. Les côtés occupés, les conflits de valence et la conversion aromatique d’une liaison stéréo sont refusés. Une opération refusée ne crée pas d’étape d’historique.

Rejouer node --test test/geometry55.test.js test/offline.test.js. Le scénario v55 part d’une page vide, ajoute une triple liaison, vérifie le refus sur le carbone saturé et fusionne deux hexagones. Une troisième superposition est refusée, annuler puis rétablir restitue les deux graphes. Prochaine vérification sur l’autonome avec des clics réels et une réouverture.
