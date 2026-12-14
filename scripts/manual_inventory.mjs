import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {abbreviationGroups} from '../dist/fragments.js';
import {templates} from '../dist/templates.js';

const source=readFileSync(new URL('../test/offline.test.js',import.meta.url),'utf8');
const start=source.indexOf('class Element');
const end=source.indexOf("\ntest(",start);
if(start<0||end<0) throw Error('Banc de test de l’interface introuvable.');
const createHarness=new Function('vm',source.slice(start,end)+'\nreturn createHarness;')(vm);
const ui=createHarness(readFileSync(process.argv[2],'utf8'));
const getMenu=(frame)=>{
  const trigger=frame.firstElementChild;
  const panel=frame.lastElementChild;
  if(panel!==trigger&&panel.className==='menu-panel'&&panel.hidden) trigger.click();
  return {name:trigger.textContent,shortcut:trigger.lastElementChild?.tag==='kbd'?trigger.lastElementChild.textContent:'',
    children:panel!==trigger?panel.children.filter(child=>child.firstElementChild?.tag==='button').map(getMenu):[]};
};
const getTree=()=>ui.ids.get('menus').children.filter(frame=>frame.firstElementChild?.tag==='button').map(getMenu);
const views=[];
const visit=(button,name)=>{
  ui.ids.get(button).click();
  views.push([name,getTree()]);
};
views.push(['Structure',getTree()]);
visit('drawMode','Dessin');
visit('chemMountMode','Montages de chimie');
visit('mountMode','Physique — Électricité');
for(const [button,name] of [['mountOptics','Optique'],['mountMechanics','Mécanique'],['mountThermal','Thermodynamique'],
  ['mountFluids','Fluides'],['mountWaves','Ondes et acoustique'],['mountMagnetism','Électromagnétisme'],
  ['mountMeasurements','Capteurs et mesures'],['mountGeneral','Toute la physique']]) visit(button,'Physique — '+name);
if(views.some(([,tree])=>!tree.length||tree.some(branch=>!branch.children.length))) throw Error('Menu de l’interface introuvable.');
const print=(branch,depth=0)=>{
  const keys=branch.shortcut?` (${branch.shortcut})`:'';
  if(depth===0) console.log(`\n### ${branch.name}\n`);
  else console.log(`${'    '.repeat(depth-1)}- ${branch.name}${keys}`);
  for(const entry of branch.children) print(entry,depth+1);
};

console.log("\n## 15. Index des menus de la version 19.9.1\n");
console.log("Index extrait de l’interface. Les commandes de changement de page reflètent le projet ouvert.");
for(const [name,tree] of views) {
  console.log(`\n### Espace ${name}\n`);
  for(const branch of tree) print(branch);
}
console.log("\n## 16. Répertoire des modèles et des abréviations\n");
console.log("### Modèles livrés\n");
console.log("| Modèle | Description |\n|---|---|");
for(const [name,desc] of templates) console.log(`| ${name} | ${desc} |`);
console.log("\n### Abréviations intégrées\n");
console.log('La dernière colonne liste les variantes de recherche. Chaque point d’attache est indiqué dans l’aperçu du catalogue.');
for(const category of [...new Set(abbreviationGroups.map(entry=>entry.category))]) {
  console.log(`\n#### ${category}\n\n| Abréviation | Groupe | Alias de recherche |\n|---|---|---|`);
  for(const {key,name,aliases} of abbreviationGroups.filter(entry=>entry.category===category)) {
    console.log(`| ${key} | ${name} | ${aliases||'—'} |`);
  }
}
