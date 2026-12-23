// npm run mimosa -- <dossier de Mimosa> : reprend sa partie physique dans src/mimosa/ (à faire seulement pour changer de version).
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
const ici = path.dirname(fileURLToPath(import.meta.url)),
  src0 = path.join(ici, '..', 'src', 'mimosa');
if (!process.argv[2]) {
  console.error('Indiquez le dossier de Mimosa.');
  process.exit(1);
}
const dist = path.resolve(process.argv[2], 'dist');
const esbuild = createRequire(process.env.ESBUILD ?? import.meta.url)('esbuild');
const { mountSymbols } = await import(pathToFileURL(dist + '/mounts.js')),
  { scientificArt, ...cat } = await import(pathToFileURL(dist + '/scientificcatalog.js'));
const phys = [...mountSymbols].filter(([, s]) => s.domain === 'physics').map(([k]) => k),
  art = phys.filter(k => scientificArt.has(k)).map(k => [k, scientificArt.get(k)]);
const reste = Object.entries(cat)
  .filter(([, v]) => typeof v !== 'function')
  .map(([k, v]) => `export const ${k}=${v instanceof Map ? `new Map(${JSON.stringify([...v])})` : JSON.stringify(v)};`)
  .join('\n');
const ed = fs.readFileSync(dist + '/mounteditor.js', 'utf8'),
  i0 = ed.indexOf('  function measuredDialog(){'),
  src = ed.slice(i0, ed.indexOf('\n  }\n', i0) + 5);
if (i0 < 0) throw Error('measuredDialog introuvable');
const pont =
  fs.readFileSync(src0 + '/pont.js', 'utf8') +
  `
import {mountLayerState,mountSymbols as MS} from './mounts.js';import {modelFor,realFields,cleanRealModel} from './nonideal.js';import {compareModels,measurementText,nominalValue} from './measured.js';
export function reels(d0,selection,modal,byId,el,safeText,commit){const mountSymbols=MS,current=()=>d0;
${src}
measuredDialog();}`;
const r = await esbuild.build({
  stdin: { contents: pont, resolveDir: dist, loader: 'js' },
  bundle: true,
  write: false,
  format: 'iife',
  globalName: 'MIM',
  minifySyntax: true,
  minifyWhitespace: true,
  charset: 'utf8',
  legalComments: 'inline',
  logLevel: 'warning',
  plugins: [
    {
      name: 'physique',
      setup(b) {
        // Ajout au solveur : le transformateur parfait (U₂ = m·U₁, I₁ = −m·I₂).
        b.onLoad({ filter: /(circuitsolve|bode)\.js$/ }, a => {
          let t = fs.readFileSync(a.path, 'utf8');
          const mets = (x, y) => {
            if (t.split(x).length != 2) throw Error('Mimosa a changé : ' + x);
            t = t.replace(x, () => y);
          };
          if (a.path.endsWith('bode.js'))
            mets(
              "['inductor','solenoid'].includes(key)?'H':'Ω';",
              "['inductor','solenoid'].includes(key)?'H':key==='transformer'?'':'Ω';",
            );
          else {
            mets("'current','switcher'])", "'current','switcher','transformer'])");
            mets(
              "    } else if(key==='current') {",
              `    } else if(key==='transformer') {
      if(dc) throw Error('En continu établi, un transformateur ne transmet rien. Choisir le régime sinusoïdal.');
      const m=parameter('m',node),s1=unknown(node,2),s2=unknown(node,3),col=branch(s1,s2,name);
      voltage(col,s1,s2);update(col,start,negate(m));update(col,end,m);
      update(start,col,negate(m));update(end,col,m);
      row.voltage=sparse([s1,one],[s2,constant(-1)]);row.current=sparse([col,one]);
      row.note='Transformateur parfait · tension et courant du secondaire.';
    } else if(key==='current') {`,
            );
          }
          return { contents: t, loader: 'js' };
        });
        b.onLoad({ filter: /scientificcatalog\.js$/ }, () => ({
          loader: 'js',
          contents: `export const scientificArt=new Map(${JSON.stringify(art)});\n${reste}`,
        }));
      },
    },
  ],
});
const mim = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'),
  version = JSON.parse(fs.readFileSync(dist + '/../STATUS.json', 'utf8')).next || 'inconnue';
const lic = [
  'data/scientific/LICENSE-SCHEMDRAW.txt',
  'data/scientific/LICENSE-DIAGRAMS.txt',
  'data/optics/LICENSE-APACHE.txt',
  'data/optics/photonics/LICENSE',
]
  .map(p => fs.readFileSync(dist + '/../' + p, 'utf8'))
  .join('\n\n');
fs.writeFileSync(
  src0 + '/mimosa.js',
  `/* Mimosa ${version}, partie physique. Fichier produit par outils/mimosa.mjs : ne pas modifier. */\n${mim}`,
);
fs.writeFileSync(
  src0 + '/LICENCES.txt',
  `Symboles repris de Mimosa. Licences des bibliothèques d'origine :\n\n${lic.replace(/--+/g, m => '='.repeat(m.length))}\n`,
);
console.log(`Mimosa ${version} : ${phys.length} symboles de physique`);
