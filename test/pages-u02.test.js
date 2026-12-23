import test from 'node:test';
import assert from 'node:assert/strict';
import {newProject,newPage,validateProject,trashPage,restorePage} from '../dist/project.js';

test('M5 · récupération après enregistrement avec ordre, contenu, format et schéma',()=>{
  const project=newProject(),page=newPage();
  page.document.title='Optique';
  page.orientation='landscape';
  page.schema={objets:[{id:'lentille'}]};
  project.pages.push(page,newPage());
  project.active=page.id;
  const before=structuredClone(project);
  trashPage(project);
  const reopened=validateProject(JSON.parse(JSON.stringify(project)));
  assert.equal(reopened.active,before.pages[0].id);
  reopened.active=restorePage(reopened,page.id);
  assert.deepEqual(reopened,before);
  assert.throws(()=>restorePage(reopened,page.id));
});

test('M5 · dix dernières suppressions, dernière page protégée et retour au choix',()=>{
  const p=newProject();
  assert.throws(()=>trashPage(p));
  for(let i=0;i<12;i++){
    const page=newPage();
    page.document.title='Essai '+i;
    p.pages.push(page);
    p.active=page.id;
    trashPage(p);
  }
  assert.equal(p.trash.length,10);
  assert.equal(p.trash[9].page.document.title,'Essai 2');
  const id=p.trash[4].page.id;
  restorePage(p,id);
  assert.equal(p.pages[1].id,id);
  assert.equal(p.trash.length,9);
});

test('M5 · aucune perte à 40 pages, rejet des doublons et des entrées invalides',()=>{
  const p=newProject();
  p.pages.push(newPage());
  trashPage(p);
  assert.equal(p.active,p.pages[0].id);
  const entry=p.trash[0];
  while(p.pages.length<40) p.pages.push(newPage());
  assert.throws(()=>restorePage(p,entry.page.id),/40/);
  assert.equal(p.trash[0],entry);
  assert.throws(()=>validateProject({...p,trash:[entry,entry]}));
  assert.throws(()=>validateProject({...p,trash:[{...entry,index:-1}]}));
  assert.throws(()=>validateProject({...p,trash:[{...entry,page:p.pages[0]}]}));
  assert.throws(()=>validateProject({...p,trash:[{...entry,page:{...entry.page,document:null}}]}));
});
