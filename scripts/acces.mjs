import assert from 'node:assert/strict';

// Relever les raccourcis hors menu à partir des gestionnaires de la version de référence.
export function clavier(source,ateliers,add){
  const shortcuts=(atelier,table)=>{
    for(const [key,name] of Object.entries(table))add(atelier,name,'Feuille','',key,'Clavier');
  };
  const host=source.slice(source.indexOf("document.addEventListener('keydown',e=>{\n  if($('dialog').open"),source.indexOf("document.addEventListener('keyup',e=>{if(e.key===' ')"));
  assert.ok(host.includes('quickElements')&&host.includes('saveFile'));
  const mounts=source.slice(source.indexOf('canvas.onkeydown=e=>{'),source.indexOf('mountContext,\n    show(nextDomain'));
  const tools=source.match(/const toolDefs=\[([\s\S]*?)\n\];/)[1];
  const shared=new Set(source.match(/const sharedTools=new Set\(\[(.*?)\]/)[1].match(/\w+/g));
  const draw=new Set(source.match(/const drawTools=new Set\(\[(.*?)\]/)[1].match(/\w+/g));
  for(const [id,atelier] of Object.entries(ateliers)){
    if(id==='mountSchemas'){
      shortcuts(atelier,{W:'Fil',F:'Fil',V:'Vecteur',T:'Texte','?':'Aide','Échap':'Quitter le mode','Espace':'Déplacer la vue','Flèches':'Déplacer de 10','Maj+Flèches':'Déplacer de 1','Retour arrière':'Supprimer'});
      continue;
    }
    shortcuts(atelier,{'Maj+F10':'Menu contextuel','Menu contextuel':'Menu contextuel','Retour arrière':'Supprimer','Échap':'Annuler le geste ou quitter la sélection','Ctrl+Y':'Rétablir'});
    if(id==='structureMode'||id==='drawMode'){
      for(const [,tool,label,key] of tools.matchAll(/\['([^']+)','[^']+','([^']+)','([A-Z])'\]/g)){
        if(shared.has(tool)||draw.has(tool)===(id==='drawMode'))add(atelier,label,'Feuille',tool,key,'Clavier');
      }
      shortcuts(atelier,{'Flèches':'Déplacer de 1','Maj+Flèches':'Déplacer de 10','Entrée':'Terminer le tracé ou la sélection','Espace':'Déplacer le plan','+':'Zoom avant','=':'Zoom avant','-':'Zoom arrière'});
      if(id==='structureMode'){
        for(const [,el] of host.match(/const quickElements=\{([^}]+)\}/)[1].matchAll(/:'([A-Z])'/g))shortcuts(atelier,{[el]:'Choisir '+el});
        shortcuts(atelier,{'1':'Liaison simple','2':'Liaison double','3':'Liaison triple','+':'Augmenter la charge','-':'Diminuer la charge'});
      }
    }else{
      const names={rotateStep:'Tourner de 30°',focusLabel:'Modifier la légende',link:'Relier',chooseJunction:'Jonction',focusSelection:'Cadrer la sélection',duplicate:'Dupliquer',select:'Sélectionner',pan:'Déplacer la feuille',callout:'Légende fléchée'};
      for(const [,key,action] of mounts.matchAll(/e.key.toLowerCase\(\)==='(\w)'(?:&&electricMode\(\))?\?(?:\(\)=>pick\(')?(\w+)/g)){
        assert.ok(names[action],action);
        if(action!=='chooseJunction'||id==='mountElectrical')shortcuts(atelier,{[key.toUpperCase()]:names[action]});
      }
      shortcuts(atelier,{'Flèches':'Déplacer de 12','Ctrl+C':'Copier','Ctrl+V':'Coller','Ctrl+D':'Dupliquer'});
    }
  }
}

export function dialogues(source,add){
  const seen=new Set();
  for(const [,module,body] of source.matchAll(/modules\.(\w+) = \(\(\) => \{\n([\s\S]*?)\nreturn \{[^\n]*\};\n\}\)\(\);/g)){
    if(module==='schemaspage')continue;
    const atelier=['stability','digital','ampnetwork','fourier','generator','nonlinear'].includes(module)?'Électricité':module==='orbitalview'?'Structure':module==='mounteditor'?'Montages':'Interface';
    for(const [,id,text] of body.matchAll(/<button\b[^>]*?\bid="([\w-]+)"[^>]*>([^<]*)<\/button>/g)){
      const variants=text.match(/^\$\{\w+\?'([^']+)':'([^']+)'\}$/);
      for(const name of variants?variants.slice(1):[text||(id==='selectedEl'?'Élément sélectionné':id)]){
        if(seen.has(id+name))continue;
        seen.add(id+name);
        add(atelier,name,module+'.js',id,'','Bouton dynamique');
      }
    }
  }
  assert.ok(seen.size>20,'Boutons dynamiques introuvables');
}
