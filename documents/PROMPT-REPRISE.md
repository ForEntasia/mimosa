# Prompt à transmettre à la prochaine IA

Copier le bloc ci-dessous. Pour autoriser la reprise d’une version suspendue, joindre la phrase d’autorisation placée après le bloc en précisant la version et le périmètre.

```text
Tu reprends le développement de Mimosa depuis https://github.com/ForEntasia/mimosa. Le dépôt est ta source de travail. Ne suppose aucun accès aux conversations précédentes.

Lis REPRISE.md et applique sa procédure. Consulte AGENTS.md, HANDOFF.md, STATUS.json, TASKS.json, CONTEXT.md, ARCHITECTURE.md, DECISIONS.md, ROADMAP.md, specifications/COMMUN.md, la fiche de la version concernée et les rapports pertinents.

Vérifie main, les branches distantes, les issues, les demandes de fusion ouvertes ou récemment closes, les brouillons, les commentaires et les rapports sur les branches. Retrouve le dernier commit de code vérifié du lot que je te confie. Compare les changements ultérieurs et ne recommence pas le travail déjà fait. Un rapport ancien ou un commit récent sans rapport avec le lot ne suffit pas.

Annonce brièvement la version, le lot, la branche, le SHA de départ, le dernier test établi, les blocages et le prochain geste. Si la reprise est autorisée et le relais clair, enchaîne directement sur le premier travail non terminé. Respecte les pauses sans autorisation contraire, les tâches réservées et les dépendances. Si plusieurs relais se contredisent, précise les options avant de modifier le code.

Travaille sur une branche dédiée ou explicitement transférée. Préserve l’autonomie hors ligne, les anciens documents et les autres disciplines. Reproduis le comportement initial, applique la fiche du lot, réalise les contrôles ciblés et globaux puis reconstruis le HTML. Distingue les résultats vérifiés des contrôles non réalisés.

À chaque arrêt, publie sur la branche de travail autorisée un rapport conforme à reports/MODELE.md. Indique le SHA du code testé, les fichiers modifiés, les tests, les limites et la prochaine action exacte. Lie le rapport à la PR et à l’issue, puis vérifie la révision distante. Ne force jamais main et ne fusionne ni ne publie de release sans autorisation. S’il te manque un accès, indique-le clairement et fournis le correctif ou le rapport disponible.

Réponds en français avec les liens GitHub vérifiables et le point de reprise suivant.
```

## Exemple d’autorisation limitée à la première étape

> Je lève la pause pour M44-A uniquement. Si ce lot est encore à faire et disponible, réalise l’inventaire et les mesures de la v43 selon specifications/v44.md. Publie le rapport sur une branche dédiée et ouvre une PR. N’implémente pas M44-B et ne fusionne pas.
