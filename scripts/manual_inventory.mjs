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
const structure=getTree();
ui.ids.get('drawMode').click();
const draw=getTree().find(branch=>branch.name==='Objets');
if(!structure.length||!draw||!draw.children.length||!structure.some(m=>m.children.some(n=>n.children.length))) throw Error('Menu principal ou menu Objets introuvable.');
const print=(branch,depth=0)=>{
  const keys=branch.shortcut?` (${branch.shortcut})`:'';
  if(depth===0) console.log(`\n### ${branch.name}\n`);
  else console.log(`${'    '.repeat(depth-1)}- ${branch.name}${keys}`);
  for(const entry of branch.children) print(entry,depth+1);
};

console.log("\n## 15. Index des menus de la version 19.9\n");
console.log("Index extrait de l’interface de la version livrée. Les commandes de changement de page reflètent le projet ouvert. Le menu Objets apparaît en mode Dessin.");
for(const branch of structure) print(branch);
print(draw);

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
