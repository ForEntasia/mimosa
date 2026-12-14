import test from 'node:test';
import assert from 'node:assert/strict';
import {newProject,projectStorage} from '../dist/project.js';

function setup() {
  const values=new Map();
  const storage={
    getItem:key=>values.get(key)??null,
    setItem:(key,value)=>values.set(key,value)
  };
  return {values,storage,open:()=>projectStorage(storage,'project')};
}

test('Une fermeture sans modification ne remplace pas la copie de secours',()=>{
  const {open}=setup(),session=open(),p=newProject();
  p.pages[0].document.title='Avant';
  session.save(p);
  p.pages[0].document.title='Après';
  session.save(p);
  session.save(p);
  const next=open();
  assert.equal(next.project.pages[0].document.title,'Après');
  assert.equal(next.recover().pages[0].document.title,'Avant');
});

test('Le stockage illisible est protégé même lorsque le secours est invalide',()=>{
  const {values,open}=setup();
  values.set('project','{');
  values.set('project-backup','{}');
  const session=open();
  assert.equal(session.blocked,true);
  assert.throws(()=>session.save(newProject()));
  assert.throws(()=>session.recover());
  assert.equal(values.get('project'),'{');
});

test('Un échec de quota peut être retenté sans écraser la dernière sauvegarde',()=>{
  const {open,storage,values}=setup(),session=open(),p=newProject();
  session.save(p);
  const previous=values.get('project'),write=storage.setItem;
  p.pages[0].document.title='Modifié';
  storage.setItem=()=>{throw Error('quota');};
  assert.throws(()=>session.save(p));
  assert.equal(values.get('project'),previous);
  storage.setItem=write;
  session.save(p);
  assert.equal(values.get('project-backup'),previous);
});

test('Deux fenêtres ne remplacent pas silencieusement le travail de l’autre',()=>{
  const {open}=setup(),a=open(),b=open();
  a.save(newProject());
  assert.throws(()=>b.save(newProject()),/fenêtre/);
});
