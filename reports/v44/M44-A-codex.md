# M44-A · Matrice des onze ateliers avant refonte

Codex · 14 décembre 2026 UTC · [issue #3](https://github.com/ForEntasia/mimosa/issues/3) · branche ia/v44/M44-A-matrice · départ a6186bce52a9b05d7527407efd82ddd7688a0d9c · en cours

## Journal daté

### 2026-12-14 15:42 UTC

Reprise explicitement autorisée après DOC-SPEC (#2). La dépendance v43 est intégrée. Aucun autre lot réservé détecté. Seuls ce rapport et le dossier M44-A/ sont réservés. Sources et formats inchangés. Conserver les états intégrés jusqu’à consolidation selon AGENTS.md.

## Validation

| Contrôle | Environnement | Attendu | Observé | Verdict |
|---|---|---|---|---|
| python3 scripts/check_specs.py | clone propre | 57 versions, 171 lots | conforme | OK |
| node --test test/*.test.js | Node, TMPDIR inscriptible | 177 réussis | 177 réussis après redirection du répertoire temporaire absent | OK |
| python3 scripts/offline.py puis sha256sum | Python 3 | autonome identique | 0cf28b02589552506a42adb5436d77d421547b391d36df74039ba26e9691acaf | OK |

## Relais

Commencer par les mesures [v44](../../specifications/v44.md) avant M44-B. Ne pas modifier dist/. Revue en attente. Retour arrière par retrait de la branche sans fusion.
