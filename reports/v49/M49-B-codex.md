# M49-B · Protection et récupération

Codex, 14 décembre 2026 UTC · ia/v49/M49-B-reprise · [tâche 36](https://github.com/ForEntasia/mimosa/issues/36) · départ e1a516a de la PR 35 · à relire.

Le [témoin A](M49-A-codex.md) échoue sans --temoin sur la v48, car la commande de secours manque. Dans dist/project.js, projectStorage protège une entrée invalide et refuse l’écriture si la valeur a changé dans une autre fenêtre. Une écriture réussie laisse si possible la valeur précédente dans mimosa-project-v3-backup. Les enregistrements identiques ne la font pas tourner. Une copie secondaire peut être ancienne ou indisponible faute de place. Il ne s’agit pas d’un verrou entre fenêtres simultanées.

Dans dist/app.js, la lecture des préférences est isolée. Pages propose la récupération après validation. Si le projet est illisible, le bandeau ajouté dans dist/index.html et dist/style.css propose le téléchargement des données d’origine et du travail courant. Le remplacement nécessite une confirmation distincte. Les piles par page, la duplication profonde et le format du projet restent ceux de la v48.

## Contrôles

- node --test --test-concurrency=2 test/*.test.js · 207 réussis, dont quatre dans test/project49.test.js.
- python3 scripts/offline.py b49.html · SHA-256 63eede15ae2671e43237bf427c6e8376669fff6e164b41fc3aee923a11eaaddc, titre intermédiaire v48.
- BROWSERS=chromium python3 -B test/documents49.py b49.html · Chromium 158 hors ligne, import tronqué refusé, quota simulé et téléchargement réussis, données illisibles conservées à la fermeture. Copie précédente récupérée, retour au projet courant, annulation puis confirmation de la réactivation réussis. Une copie commence sans historique, l’annulation de la copie survit au changement de page et toute nouvelle édition invalide son rétablissement.
- Vérification des spécifications et git diff --check réussis.

Prochaine étape M49-C, tester un vrai circuit dupliqué, le déplacement et les trois documents après réouverture. Firefox non testé. Une interruption avant la première écriture peut perdre les dernières modifications. Retour possible sur une copie exportée dans mimosa-v48.html.
