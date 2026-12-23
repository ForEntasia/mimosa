import test from 'node:test';
import assert from 'node:assert/strict';
import {newProject,projectStorage,validateProject} from '../dist/project.js';
import {blank,item} from '../dist/model.js';

test('ouvrir une seconde fenêtre sans rien changer n’écrit pas',()=>{
  const map=new Map();let writes=0;
  const storage={getItem:k=>map.get(k)??null,setItem(k,v) {writes++;map.set(k,v);}};
  const start=newProject({...blank('Page'),items:[item('arrow',0,0,{style:'forward',x2:80,y2:0})]});
  const page=start.pages[0].document;
  page.items=page.items.map(i=>Object.fromEntries(Object.entries(i).reverse()));
  const raw=JSON.stringify(start);
  assert.notEqual(JSON.stringify(validateProject(JSON.parse(raw))),raw);
  map.set('k',raw);
  const first=projectStorage(storage,'k'),second=projectStorage(storage,'k');
  second.save(second.project);
  assert.equal(writes,0);
  first.project.pages[0].document.title='Original';
  first.save(first.project);
  assert(map.get('k').includes('Original'));
  second.project.pages[0].document.title='Copie';
  assert.throws(()=>second.save(second.project),/autre fenêtre/);
});
