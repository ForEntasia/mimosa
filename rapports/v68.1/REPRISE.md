# État historique avant reprise · voir [l’audit actualisé](AUDIT.md)

## Pause de la v68.1 · 15 décembre 2026

[PR brouillon nº 109](https://github.com/ForEntasia/mimosa/pull/109) · [Issue nº 108](https://github.com/ForEntasia/mimosa/issues/108) · branche `ia/v68.1/M68-1-reactions` depuis v68 `008eb6f`.

**Reprendre sur cette branche.** La version publiée reste v68. Aucun changement de l’interface ou du paquet autonome à ce stade. Ne pas commencer v69 dans ce lot.

## État constaté

- Inventaire, retiré en v78.19.14, établi avant la saisie au commit 2d84803. Les nombres à gauche sont les pages imprimées communes aux clés à droite. Le PDF fourni du Formulaire PCSI-PC-PSI, 9ᵉ édition, compte 416 pages. Ajouter 12 au numéro imprimé pour retrouver la page PDF. Le livre et les extractions locales ne sont pas dans le dépôt. Redemander le PDF pour la relecture si nécessaire.
- [Données](../../dist/reactionbank.js) en cours. **141 des 182 clés du relevé ont une fiche**, dont 40 en organique. Ce comptage par identifiant ne valide ni le contenu ni l’exhaustivité du relevé. Les clés incluent des modèles, étapes, variantes et équilibres déduits.
- Premier lot b80983c, modèles, complexes, solutions, électrochimie et annexe F. Vérifier notamment le cycle au rhodium p. 262, les 17 couples p. 386, les 25 demi-équations p. 387 et les 7 virages p. 388. La ligne Hg(I) de la p. 387 semble déséquilibrée. La fiche hg1 propose le dimère Hg₂²⁺ + 2 e⁻ ⇌ 2 Hg et signale la correction.
- Le second lot comprend entre autres SN1, SN2, E2, organomagnésiens, alcools, sulfonates et acétals. Certaines pages tardives sont déjà couvertes, dont la p. 324. Les exemples SMILES sont des illustrations à contrôler.
- [Test préparatoire](../../test/v681.test.js) encore bloqué. Le module exporte bank seulement. findReactions et reactionDrawing manquent. Aucune validation complète, aucune fusion.

## Première action à la reprise

Compléter les 41 clés suivantes dans dist/reactionbank.js avec organic(famille, lignes). Une ligne contient la clé et les pages séparées par des espaces, puis les champs séparés par | dans l’ordre nom, mécanisme, équation, conditions, remarque, SMILES initial et final facultatifs. Conserver les références multiples du relevé.

| Pages | Transformations restantes | Clés |
|---|---|---|
| 302–305 | Hydrogénations, Lindlar, époxydation, ouverture en diol, réduction totale et partielle des esters | hydrene hydryne lindlar epoxy diol lial dibal |
| 310–311 | Protonation du carboxyle, chlorures d’acyle, anhydride et activation DCC | protonco thionyle pcl anhydride dcc |
| 312–314 | Débenzylation, hydratation, hydroboration et oxydation, trois estérifications | debenzyl markov borane oxbor fischer estercl esteranh |
| 315–318 | Amides, sel et polycondensation du nylon 6,6, hydrolyses, liaison peptidique | amidation nylonbase nylon amidecl amideanh hydroester savon hydroamide baseamide peptide |
| 319–323 | Diels–Alder et inverse, énolates, tautomérie, alkylation, aldolisations, cétolisation, crotonisations et Michael | diels retro enolate enol alkyl aldol cetol croiseald croisecet crotonh crotonb michael |

## Intégration et contrôles à effectuer ensuite

1. Conserver les 12 exemples historiques de dist/organic.js dans une collection distincte avec pages vide. Préserver la recherche par substrat. Ajouter recherche par nom, réactif, produit, conditions et page avec foldReference, filtres par domaine, fonction et mécanisme. Utiliser organicDrawing pour les illustrations et du texte éditable pour les équations génériques. Distinguer visiblement illustration partielle, équation et déduction.
2. Relier organicDialog dans dist/app.js aux menus Outils → Réactions et Ctrl+K. Conserver l’ancienne commande. Enregistrer reactionbank après organic dans scripts/offline.py. Aligner dist/index.html et package.json sur v68.1. Garder les autonomes antérieurs et le plafond de 50 000 molécules.
3. Exécuter `node --test test/v681.test.js`, puis `node --test test/*.test.js`. Générer `python3 scripts/offline.py mimosa-v68.1.html`. Adapter test/kinetics68.py dans un nouveau test Chromium hors ligne, 1366 × 768 et 390 × 700. Tester import v68, recherche, aperçu, insertion de structure et de texte, annulation, sauvegarde et réouverture. Firefox exclu.
4. **Audit final demandé** dans reports/v68.1/AUDIT.md. Relire le livre indépendamment du relevé, y compris les schémas sans texte. Rapprocher pages, clés et fiches dans les deux sens. Contrôler doublons, atomes et charges des équations complètes, stéréochimie et exemples. Distinguer les transformations imprimées, les modèles déduits et les répétitions. Documenter les anomalies et les zones non vérifiées. Ne pas déduire l’exhaustivité du seul total de 182.
5. Mettre à jour README, CHANGELOG, VERSIONS, ROADMAP, HANDOFF, STATUS.json et TASKS.json. Lier le rapport et les sources à la PR, vérifier le diff et l’état de main avant de finaliser la version. Garder la PR en brouillon pendant la pause.
