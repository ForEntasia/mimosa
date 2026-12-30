import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),source=path.join(root,'schemas');
const work=fs.mkdtempSync(path.join(os.tmpdir(),'mimosa-schemas-')),file=path.join(work,'page.html');
try {
  execFileSync(process.execPath,[path.join(source,'outils/construire.mjs'),path.relative(source,file)],{stdio:'inherit'});
  let page=fs.readFileSync(file,'utf8');
  const read=name=>fs.readFileSync(path.join(source,'src/hote',name),'utf8').trim();
  function insert(mark,text,after) {
    if(page.split(mark).length!==2) throw Error('Repère absent ou répété : '+mark);
    page=page.replace(mark,()=>after?mark+text:text+mark);
  }
  insert('\n</style></head>','\n\n/* Mimosa */\n'+read('hote.css'),false);
  insert('</head>','<script>window.DANS_MIMOSA=true</script>',false);
  insert('\n</script>\n<!--\n','\n</script>\n<script>\n'+read('hote.js'),false);
  const text=JSON.stringify(page).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  fs.writeFileSync(path.join(root,'dist/schemaspage.js'),
    '// Fichier produit par scripts/schemas.mjs depuis schemas/ : ne pas modifier.\nexport const schemasPage='+text+';\n');
  if(process.argv.includes('--catalogue')) {
    const {chromium}=createRequire(import.meta.url)('playwright');
    const browser=await chromium.launch(),tab=await browser.newPage();
    await tab.goto('file://'+file);
    const models=await tab.evaluate(()=>Object.keys(MD).map(name=>[name,mgrp(name)]));
    await tab.setContent('<iframe></iframe>');
    await tab.evaluate(text=>{document.querySelector('iframe').srcdoc=text;},page);
    const inner=await (await tab.waitForSelector('iframe')).contentFrame();
    await inner.waitForFunction(()=>window.Atelier);
    const objects=await inner.evaluate(()=>Atelier.catalogue().filter(entry=>entry.t).map(entry=>[entry.nom,entry.domaine,entry.mots]));
    await browser.close();
    fs.writeFileSync(path.join(root,'dist/schemascatalog.js'),
      '// Fichier produit par scripts/schemas.mjs --catalogue : ne pas modifier.\nexport const schemasModels='+
      JSON.stringify(models).replaceAll('],[','],\n  [')+';\nexport const schemasObjects='+
      JSON.stringify(objects).replaceAll('],[','],\n  [')+';\n');
    console.log(models.length+' modèles, '+objects.length+' objets');
  }
} finally {fs.rmSync(work,{recursive:true,force:true});}
