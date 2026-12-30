import fs from 'node:fs';
import {aspirin} from '../dist/templates.js';
import {blank,item,uid,validateDoc} from '../dist/model.js';
import {newProject,newPage} from '../dist/project.js';
import {bank,reactionDrawing} from '../dist/reactionbank.js';
import {explainedMountTemplates,physicsSectionFor} from '../dist/mountlibrary.js';
import {instantiateMount,mountBounds} from '../dist/mounts.js';
function montage(subject){
  const domain=subject==='chemistry'?'chemistry':'physics';
  const template=explainedMountTemplates(domain).find(t=>domain==='chemistry'||physicsSectionFor(t)===subject);
  const d=blank(template.name),mount=instantiateMount(template,uid,domain);
  if(domain==='physics')mount.subject=subject;
  const {w,h}=mountBounds(mount);
  d.items.push(item('shape',0,0,{style:'physics',x2:w,y2:h,mount}));
  return d;
}
const draw=blank('Dessin');
draw.items.push(item('shape',10,10,{style:'rectangle',x2:110,y2:85}));
const course=newProject(blank('Solide'));
course.pages[0].schema={id:'cours',format:'schemas-physique',version:3,objets:[{id:1,t:'masse',x:100,y:100,w2:60,h:40,lab:'m',mu:'',a:0}]};
const multi=newProject(aspirin());
multi.pages.push(newPage(montage('electric')),newPage(draw));
multi.active=multi.pages[1].id;
const docs={molecule:aspirin(),reaction:reactionDrawing(bank.find(e=>e.start)),dessin:draw,montage:montage('chemistry'),circuit:montage('electric'),optique:montage('optics'),mecanique:montage('mechanics'),cours:course,multipage:multi};
for(const [k,d] of Object.entries(docs)){
  fs.writeFileSync('test/samples/'+k+(d.pages?'.orbproj':'.orbital'),JSON.stringify(d.pages?d:validateDoc(d),null,2)+'\n',{flag:'wx'});
}
