# M65-B · Fiche instrumentale

15 décembre 2026 · #100 · PR #101 · révision 5a36cce4205aa2f003442d5ce3aad149f9be857f.

Les tests du commit 4233020 échouaient sur les fonctions absentes et les extrema artificiels. La fiche est accessible dans Analyse et par Ctrl + K. Elle conserve les textes d’origine, les références, les bornes, le fond, l’échantillon, la date et l’annotation dans un JSON autonome. Après lecture, les résultats sont recalculés. L’historique de 30 calculs appartient à la fenêtre et reste indépendant du dessin.

Les positions CCM sont projetées sur un axe commun. Le chromatogramme utilise une droite entre les extrémités de la trace ou conserve le brut. Les maxima sont comptés dans la fenêtre. Une résolution inférieure à 1,5 ou inconnue entre maxima voisins appelle une réserve. L’aire reste globale, sans déconvolution. Un seul maximum ne permet pas de reconnaître deux pics parfaitement confondus. L’étalonnage linéaire suppose des étalons mesurés dans les mêmes conditions. Les masses et intensités du motif sont fournies par l’utilisateur, sans attribution automatique.

Pour les spectres JCAMP-DX, les abscisses manquantes séparent les tronçons avant détection et affichage. La trace incomplète reste exclue de l’intégration RMN.
