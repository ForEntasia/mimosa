import {explainedMountTemplates,physicsSectionFor,physicsSections} from '../dist/mountlibrary.js';
import {instantiateMount} from '../dist/mounts.js';
import {uid} from '../dist/model.js';
import assert from 'node:assert/strict';

// Ces points d'observation existent uniquement dans la copie exécutée par le test.
export function observer(html){
  return html.replace('function studioMenuGroups() {',`
    $('menus').contexts=()=>{
      const plans=[documentContext(()=>{},false)];
      if(mountMode)return plans;
      for(const [kind,obj] of [['atom',doc.atoms[0]],['bond',doc.bonds[0]]]){
        if(!obj || workMode!=='structure')continue;
        const plan=drawingContext({closest:s=>s==='[data-id]'?{dataset:{kind,id:obj.id}}:null},false);
        if(plan)plans.push(plan);
      }
      for(const [title,object] of [
        ['Texte',{type:'text'}],['Flèche courbe',{type:'arrow',style:'curved'}],
        ['Tableau',{type:'shape',style:'table'}],['Montage',{type:'shape',style:'physics'}],
        ...['gel','tlc'].map(kind=>[kind,{type:'shape',style:'laneplate',plate:{kind}}])
      ])plans.push({title,entries:graphicItemCommands(object)});
      return plans;
    };
    function studioMenuGroups() {`)
    .replace('function current() {return read()??blankMount(domain);}',`
      let sample;
      function current(){return sample??read()??blankMount(domain);}
      byId('mountStage').inspectContext=(data,key,id)=>{
        sample=data;
        try{return mountContext({closest:s=>s==='[data-mount-'+key+']'?{getAttribute:()=>id}:null},false);}
        finally{sample=null;}
      };`);
}
export function collect(ui,id,atelier,edition,add){
  const seen=new Set();
  function record(plan){
    if(!plan)return;
    for(const [name,,,shortcut] of plan.entries.filter(Boolean)){
      const key=[plan.title,name,shortcut].join('|');
      if(!seen.has(key))add(atelier,name,plan.title,'',shortcut,'Menu contextuel');
      seen.add(key);
    }
  }
  if(id==='mountSchemas'){
    record({title:'Édition',entries:edition.map(e=>[e.nom,null,true,e.touche])});
    return;
  }
  for(const plan of ui.ids.get('menus').contexts())record(plan);
  if(['structureMode','drawMode'].includes(id))return;
  const domain=id==='chemMountMode'?'chemistry':'physics';
  const subject=Object.keys(physicsSections).find(k=>physicsSections[k].button===id);
  const examples=explainedMountTemplates(domain).filter(t=>domain==='chemistry'||physicsSectionFor(t)===subject);
  const inspect=ui.ids.get('mountStage').inspectContext;
  for(const template of examples.slice(0,5)){
    const data=instantiateMount(template,uid,domain);
    for(const [key,items] of [['node',data.nodes],['link',data.links],['guide',data.guides||[]]]){
      for(const obj of items.slice(0,3))record(inspect(data,key,obj.id));
    }
  }
  assert.ok([...seen].some(k=>k.startsWith('Pièce|')),atelier+' sans pièce témoin');
}
