import test from 'node:test';
import assert from 'node:assert/strict';
import {pageKinds,mixesPage,movePage} from '../dist/pages.js';
import {newProject,validateProject} from '../dist/project.js';

const page=(more={},schema)=>({document:{atoms:[],items:[],...more},...(schema?{schema}:{})}),mount=(domain,subject)=>({mount:{domain,subject}});
const names=(...args)=>pageKinds(...args).map(k=>k.name);
test('M16 · chaque page dit ce qu’elle contient, une réaction n’est pas un mélange',()=>{
  assert.deepEqual(names(page()),[]);
  assert.deepEqual(names(page({atoms:[{}],items:[{type:'arrow'},{type:'text'}]})),['Molécules']);
  assert.deepEqual(names(page({items:[{type:'shape'}]})),['Dessin']);
  assert.deepEqual(names(page({atoms:[{}],items:[mount('physics','electric'),mount('chemistry')]},{objets:[{}]}),{electric:'Électricité'}),['Molécules','Électricité','Montage de chimie','Schéma de cours']);
});
test('M16 · la question ne paraît que pour un vrai mélange',()=>{
  const mol=pageKinds(page({atoms:[{}]}));
  assert.deepEqual([mixesPage([],'electric'),mixesPage(mol,'electric'),mixesPage(mol,'draw'),mixesPage(mol,'structure'),mixesPage(mol,'course')],[false,true,false,false,true]);
});
test('M58 · déplacer une page garde toutes les autres dans l’ordre',()=>{
  const list=['a','b','c','d'];
  assert.equal(movePage(list,0,2),true);assert.deepEqual(list,['b','c','a','d']);
  for(const [from,to] of [[0,0],[-1,2],[1,9]]) assert.equal(movePage(list,from,to),false);
  assert.deepEqual(list,['b','c','a','d']);
});
test('M54 · le nom du projet est distinct de celui des pages',()=>{
  const project=newProject();project.name='  Cours de PC ';
  assert.equal(validateProject(project).name,'Cours de PC');
  assert.equal('name' in validateProject({...project,name:'  '}),false);assert.equal('name' in validateProject({...project,name:7}),false);
});
