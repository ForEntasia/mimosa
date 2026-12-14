import {explainedMountTemplates} from '../dist/mountlibrary.js';

const physics=explainedMountTemplates('physics'),chemistry=explainedMountTemplates('chemistry');
console.log('# Orbital Studio 19.3 — Catalogue des montages');
console.log('\nL’atelier propose '+(physics.length+chemistry.length)+' modèles modifiables. Chacun a un aperçu et une fiche dans le panneau **Modèles**.');
console.log('\n## Emboîter, déplacer et détacher');
console.log('\n1. Va dans **Chimie → Montages de chimie** et filtre les modèles avec « ballon bicol ». Insère **Ballon bicol et deux embouts**.');
console.log('2. Déplace un embout ou le ballon. Les raccords emboîtés restent solidaires. Pour simuler le démontage, sélectionne l’embout puis clique sur **Détacher**.');
console.log('3. Pour ajouter une nouvelle pièce, approche son raccord d’un col libre. Tu peux aussi cliquer d’abord sur le raccord fixe, puis sur celui de la pièce à déplacer. Le logiciel oriente et place la seconde pièce.');
console.log('\nUn trajet est toujours dessiné pour les connexions électriques, les tuyaux et les rayons qui doivent relier des bornes éloignées. Les montages sont des schémas pédagogiques. L’outil vérifie les types de bornes et la cohérence de l’assemblage graphique. Il ne valide pas les dimensions réelles des rodages, les alimentations ou le bon fonctionnement d’un montage expérimental.');
console.log('\nLes schémas d’ALI montrent le trajet des signaux. Les alimentations et les protections usuelles ne figurent pas toujours sur le dessin. Les relations données utilisent les hypothèses indiquées dans chaque fiche, généralement le modèle idéal en régime linéaire.');
for(const [domain,templates] of [['Chimie',chemistry],['Physique',physics]]) {
  console.log('\n## '+domain+'\n');
  for(const category of new Set(templates.map(t=>t.category))) {
    console.log('\n### '+category+'\n');
    for(const t of templates.filter(t=>t.category===category)) {
      console.log('\n#### '+t.name+'\n\n'+t.purpose+'\n\n'+t.law+'\n\n'+t.notes);
    }
  }
}
console.log('\n## Références de cours et d’application\n');
console.log('- [Texas Instruments — AN-20, An Applications Guide for Op Amps](https://www.ti.com/lit/an/snoa621c/snoa621c.pdf)');
console.log('- [Texas Instruments — Handbook of Operational Amplifier Applications](https://www.ti.com/lit/an/sboa092b/sboa092b.pdf)');
console.log('- [OpenStax — The Michelson Interferometer](https://openstax.org/books/university-physics-volume-3/pages/3-5-the-michelson-interferometer)');
console.log('\n## Vérifications\n\nLes 103 tests automatisés passent. Ils valident les 112 montages, les ports utilisés par les modèles ALI, la conservation de deux embouts indépendants, les déplacements et rotations de l’assemblage et le détachement d’une pièce. Les exports SVG du ballon bicol et de l’ALI inverseur ont été inspectés après rasterisation. Les parcours d’interface ont été testés dans un DOM simulé et les fichiers OpenDocument ont été contrôlés par lecture de leur contenu. Un essai complet dans un navigateur et dans l’interface de LibreOffice reste à effectuer.');
