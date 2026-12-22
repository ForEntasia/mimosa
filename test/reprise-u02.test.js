import test from 'node:test';
import assert from 'node:assert/strict';
import {projectStorage,newProject,saveUndo,loadUndo} from '../dist/project.js';

function memory(){
  const data=new Map();
  return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
}
test('M7 · vingt annulations récentes, sans reprise sur un autre document',()=>{
  const storage=memory(),doc=newProject().pages[0].document;
  const history=Array.from({length:25},(_,i)=>({...doc,title:String(i)}));
  saveUndo(storage,'undo',doc,history);
  assert.deepEqual(loadUndo(storage,'undo',doc).map(d=>d.title),history.slice(-20).map(d=>d.title));
  assert.deepEqual(loadUndo(storage,'undo',{...doc,title:'autre'}),[]);
  storage.setItem('undo','{');
  assert.deepEqual(loadUndo(storage,'undo',doc),[]);
});
test('M7 · quota réduit, priorité aux états récents',()=>{
  const storage=memory(),doc=newProject().pages[0].document;
  const set=storage.setItem;
  storage.setItem=(k,v)=>{if(JSON.parse(v).history.length>2) throw Error('quota');set(k,v);};
  saveUndo(storage,'undo',doc,['a','b','c'].map(title=>({...doc,title})));
  assert.deepEqual(loadUndo(storage,'undo',doc).map(d=>d.title),['b','c']);
});
test('M9 · conflit, copie indépendante et reprise avec secours obligatoire',()=>{
  const storage=memory(),a=projectStorage(storage,'p'),b=projectStorage(storage,'p');
  const first=newProject(),second=newProject();
  a.save(first);
  assert.throws(()=>b.save(second),/autre fenêtre/);
  assert.equal(b.conflict,true);
  projectStorage(storage,'copy').save(second);
  assert.equal(projectStorage(storage,'p').project.active,first.active);
  const takeover=projectStorage(storage,'p');
  takeover.save(second,false,true);
  assert.equal(takeover.recover().active,first.active);
  assert.throws(()=>a.save(first),/autre fenêtre/);
  const latest=projectStorage(storage,'p'),set=storage.setItem;
  storage.setItem=(k,v)=>{if(k==='p-backup') throw Error('quota');set(k,v);};
  assert.throws(()=>latest.save(first,false,true));
  assert.equal(projectStorage(storage,'p').project.active,second.active);
});
