# M47-A · Index des symboles

Tâche #22 · PR #23 · départ 7ff8170, candidate v46 de la PR #21. Ne pas livrer la v47 avant intégration de la v46.

La recherche v46 reconnaît déjà les accents et plusieurs noms anglais. Elle omet chemSamplePH pour beaker et ne retourne aucun symbole pour volumetric flask, washing bottle ou AOP. Le témoin 1bf18db échoue en l’absence du module. Sur 3ac593a5a9b3c8855d67fb9654c5f7797063ec59, node test/symbolindex47.test.js réussit les trois parcours.

L’index garde les clés du modèle, ajoute la discipline aux identifiants de recherche et conserve les sources disponibles. Catalogue Mimosa désigne un symbole sans attribution individuelle exposée par ces données. Les alias complètent les mots-clés du catalogue et les clés décomposées, sans prétendre traduire chaque terme technique. Aucun format persistant modifié. M47-B peut maintenant brancher symbolIndex sur la palette de montage et tester les préférences locales.
