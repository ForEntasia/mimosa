import fs from 'node:fs';
import {createHash} from 'node:crypto';

const folder=new URL('../data/interface/',import.meta.url),register=JSON.parse(fs.readFileSync(new URL('icones.json',folder),'utf8'));
const paths={};
for(const {cle,fichier,sha256} of register.icones) {
  const source=fs.readFileSync(new URL(fichier,folder),'utf8');
  if(createHash('sha256').update(source).digest('hex')!==sha256) throw Error('Empreinte différente : '+fichier);
  const body=source.match(/<svg[^>]*>([\s\S]*)<\/svg>/)[1].replace(/\s+/g,' ').replaceAll(' />','/>').replaceAll('> <','><').trim();
  if(/href|url\(|<script|<style|<image/i.test(body)) throw Error('Ressource externe ou active : '+fichier);
  paths[cle]=body;
}
const row=([key,value])=>'  '+key+':'+(value.includes("'")?JSON.stringify(value):"'"+value+"'");
fs.writeFileSync(new URL('../dist/icons.js',import.meta.url),
  '// Fichier produit par scripts/icones.mjs depuis data/interface/ : ne pas modifier.\n'+
  '// Lucide '+register.version+', licence ISC. https://lucide.dev/license\n'+
  'const paths={\n'+Object.entries(paths).map(row).join(',\n')+'\n};\n'+
  'const labels={\n'+register.sansDessin.map(({cle,libelle})=>row([cle,libelle])).join(',\n')+'\n};\n'+
  'export const icon=name=>paths[name]?`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`:\'\';\n'+
  'export const iconLabel=name=>labels[name]??\'\';\n'+
  'export const iconNotice='+JSON.stringify(fs.readFileSync(new URL('lucide/LICENSE',folder),'utf8').trim())+';\n');
console.log(Object.keys(paths).length+' icônes, '+register.sansDessin.length+' libellés');
