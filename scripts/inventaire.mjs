import {observer,collect} from './contextes.mjs';
import {clavier,dialogues} from './acces.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {harness} from './harness.mjs';
import {physicsSections} from '../dist/mountlibrary.js';
const source=fs.readFileSync(process.argv[2]||'mimosa-v78.19.1.html','utf8');
const read=p=>fs.readFileSync(p,'utf8');
const edition=[...read('schemas/src/code/40c-edition.js').split('function toutChoisir')[0].matchAll(/\['([^']+)', '([^']*)',/g)].map(([,nom,touche])=>({nom,touche}));
assert.ok(edition.length>=14);
const html=source.replace("modal('Chercher une commande',","return commands; modal('Chercher une commande',")
 .replace('function studioMenuGroups() {',`document.audit=(course,entries)=>{
   if(course) schemas.edition=()=>entries;
   return [studioMenuGroups(),commandPalette(),toolDefs];
 };function studioMenuGroups() {`)
 .replace('document.audit=',"$('menus').audit=");
const ui=harness(observer(html)), rows=[];
const add=(atelier,nom,menu='',bouton='',raccourci='',origine='Menu')=>rows.push([atelier,nom,menu,bouton,raccourci,origine]);
const ateliers={structureMode:'Structure',drawMode:'Dessin',chemMountMode:'Montages de chimie',...Object.fromEntries(Object.values(physicsSections).map(s=>[s.button,s.name])),mountSchemas:'Schémas de cours'};
for(const [id,atelier] of Object.entries(ateliers)){
  if(id==='mountElectrical')ui.ids.get('mountMode').click();
  ui.ids.get(id).click();ui.paint();
  const [groups,commands,tools]=ui.ids.get('menus').audit(id==='mountSchemas',edition);
  function visit(list,path=[]){
    for(const [name,action,key] of list.filter(Boolean)){
      if(Array.isArray(action))visit(action,[...path,name]);
      else add(atelier,name,path.join(' › '),'',key);
    }
  }
  visit(groups);
  collect(ui,id,atelier,edition,add);
  if(id==='structureMode') for(const [tool,,name,key] of tools.filter(Boolean))add(atelier,name,'',tool,key,'Outil');
  for(const [name,group] of commands)add(atelier,name,group,'','','Recherche');
  console.log(atelier,groups.length,'menus',commands.length,'entrées de recherche');
}
for(const [,attrs,body] of source.split('<body>')[1].split('<script>')[0].matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)){
  const attr=k=>attrs.match(new RegExp('(?:^|\\s)'+k+'="([^"]*)"'))?.[1];
  const id=attr('id')||attr('data-icon')||(attr('data-nmr')?'data-nmr='+attr('data-nmr'):'value='+attr('value'));
  const name=attr('aria-label')||body.replace(/<[^>]*>/g,'').trim()||attr('title')||id;
  add(ateliers[id]||'Interface',name,'',id,attr('aria-keyshortcuts'),'Bouton HTML');
}
clavier(source,ateliers,add);
dialogues(source,add);
const base='test/u01/commandes.json';
const key=r=>JSON.stringify(r);
if(process.argv.includes('--initialiser')) fs.writeFileSync(base,JSON.stringify(rows,null,1)+'\n',{flag:'wx'});
const counts=new Map();
for(const row of rows)counts.set(key(row),(counts.get(key(row))||0)+1);
for(const row of JSON.parse(read(base))){
  assert.ok(counts.get(key(row))>0,'Entrée disparue : '+row.join(' / '));
  counts.set(key(row),counts.get(key(row))-1);
}
const csv=[['Atelier','Nom','Menu ou groupe','Bouton','Raccourci','Origine'],...rows].map(r=>r.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(';')).join('\n');
fs.mkdirSync('reports/U01',{recursive:true});
fs.writeFileSync('reports/U01/commandes.csv','\uFEFF'+csv+'\n');
console.log(rows.length,'entrées recensées');
