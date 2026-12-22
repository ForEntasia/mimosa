// npm run construire : assemble src/ en un seul fichier HTML, sans aucune dépendance.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const racine = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const lire = f => fs.readFileSync(path.join(racine, f), 'utf8');
const { version } = JSON.parse(lire('package.json'));

// Les fichiers de src/code/ partagent la même portée : leur numéro donne l'ordre de lecture.
const code = fs
  .readdirSync(path.join(racine, 'src/code'))
  .filter(f => f.endsWith('.js'))
  .sort();
const parties = {
  STYLE: lire('src/style.css').trim(),
  MIMOSA: lire('src/mimosa/mimosa.js').trim(),
  CODE: code
    .map(f => `/* ===== ${f} ===== */\n${lire('src/code/' + f).trim()}`)
    .join('\n\n')
    .replaceAll('@@VERSION@@', version),
  LICENCES:
    lire('src/mimosa/LICENCES.txt').trim() +
    '\n\n' +
    lire('src/licence-police.txt')
      .trim()
      .replace(/--+/g, m => '='.repeat(m.length)),
};
let page = lire('src/page.html');
for (const [nom, texte] of Object.entries(parties)) {
  if (page.split(`@@${nom}@@`).length !== 2) throw Error(`src/page.html : repère @@${nom}@@ absent ou répété`);
  page = page.replace(`@@${nom}@@`, () => texte);
}
if (/<\/script/i.test(parties.CODE) || /<\/script/i.test(parties.MIMOSA))
  throw Error('Écrire <\\/script> dans le code, sinon la page est coupée.');
const sortie = path.join(racine, process.argv[2] ?? 'schema-physique-fusionne.html');
fs.writeFileSync(sortie, page);
console.log(`${path.basename(sortie)} : version ${version}, ${code.length} fichiers, ${(page.length / 1e6).toFixed(2)} Mo`);
