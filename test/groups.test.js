import test from 'node:test';
import assert from 'node:assert/strict';
import {validateMount,mountLayerState,mountBounds} from '../dist/mounts.js';
import {selectionInArea} from '../dist/mountselection.js';
import {newProject,validateProject} from '../dist/project.js';

const node=(id,x,group)=>({id,x,y:0,turn:0,label:id,key:'resistor',...(group?{group}:{})});
function sample() {
  return {domain:'physics',subject:'electric',
    nodes:[node('a',0,'inner'),node('b',100,'inner'),node('c',200,'outer'),node('d',300)],
    links:[{id:'ab',a:{id:'a',port:1},b:{id:'b',port:0}},
      {id:'cd',a:{id:'c',port:1},b:{id:'d',port:0}}],
    groups:[{id:'outer',name:'Circuit'},{id:'inner',name:'Paire',parent:'outer'}]};
}
const area=[[-300,-300],[600,-300],[600,300],[-300,300]];

test('Les groupes imbriqués survivent à la validation complète du projet',()=>{
  const project=newProject();
  project.pages[0].document.items.push({id:'m',type:'shape',style:'physics',x:0,y:0,x2:400,y2:200,mount:sample()});
  const m=validateProject(JSON.parse(JSON.stringify(project))).pages[0].document.items[0].mount;
  assert.deepEqual(m.groups,sample().groups);
  assert.deepEqual(m.nodes.map(n=>n.group),['inner','inner','outer',undefined]);
});

test('Les cycles, parents inconnus et identifiants ambigus sont refusés',()=>{
  for(const edit of [
    d=>d.groups[0].parent='inner',d=>d.groups[1].parent='inner',
    d=>d.groups[0].parent='absent',d=>d.nodes[0].group='absent',
    d=>d.groups.push({...d.groups[1]}),d=>d.groups[0].id='d'
  ]) {
    const d=sample();edit(d);
    assert.throws(()=>validateMount(d));
  }
});

test('Masquage et verrouillage hérités excluent les enfants et raccords du lasso',()=>{
  for(const flag of ['hidden','locked']) {
    const d=sample();d.groups[0][flag]=true;
    const m=validateMount(d),state=mountLayerState(m);
    assert.equal(state(m.nodes[0])[flag],true);
    assert.equal(state(m.links[1])[flag],true);
    assert.deepEqual(selectionInArea(m,area),['d']);
    if(flag==='hidden') assert.ok(mountBounds(m,{visible:true}).x>200);
  }
});

test('Un calque masqué retire les fils associés sans effacer les références',()=>{
  const d=sample();
  d.layers=[{id:'custom',name:'Fond',hidden:true}];
  d.nodes[0].layer='custom';
  const m=validateMount(d);
  assert.equal(mountLayerState(m)(m.links[0]).hidden,true);
  assert.equal(m.links[0].a.id,'a');
  assert.equal(m.nodes[0].group,'inner');
});

import {groupMembers,groupSelection,ungroup,extractMembers,copyMountSelection,pasteMountSelection,duplicateLayer,stackSelection,arrangeUnits} from '../dist/mountselection.js';
let counter=0;
const uid=()=>'copy'+(++counter);

test('Deux niveaux, entrée et sortie sans dérive ni changement de pile',()=>{
  const d=sample();
  const base={...d,groups:[],nodes:d.nodes.map(({group,...n})=>n)};
  const first=groupSelection(base,new Set(['a','b']),null,'inner','Paire');
  const second=groupSelection(first,new Set(['a','b','c']),null,'outer','Circuit');
  assert.deepEqual(groupMembers(second,['a']),['a','b','c']);
  assert.deepEqual(groupMembers(second,['a'],'outer'),['a','b']);
  assert.deepEqual(groupMembers(second,['a'],'inner'),['a']);
  assert.deepEqual(groupMembers(second,['d'],'inner'),[]);
  const extracted=extractMembers(second,new Set(['a']),'inner');
  assert.equal(extracted.nodes[0].group,'outer');
  assert.equal(extracted.nodes[1].group,'inner');
  const plain=ungroup(ungroup(extracted,'inner'),'outer');
  assert.deepEqual(plain.nodes,base.nodes);
  assert.deepEqual(plain.links,base.links);
  assert.deepEqual(stackSelection(second,new Set(['a','b','c']),true).nodes.map(n=>n.id),['d','a','b','c']);
});

test('Les groupes copiés et leurs références sont indépendants',()=>{
  const d=sample(),part=copyMountSelection(d,new Set(['a','b','c']));
  const next=validateMount(pasteMountSelection(d,part,uid,{x:24,y:24}).data);
  const [outer,inner]=next.groups.slice(2);
  assert.notEqual(outer.id,'outer');
  assert.equal(inner.parent,outer.id);
  assert.equal(next.nodes[4].group,inner.id);
  assert.equal(next.links.at(-1).a.id,next.nodes[4].id);
  next.nodes[4].x+=20;
  assert.equal(next.nodes[0].x,0);
});

test('Un calque masqué se duplique avec ses fils internes et sans le raccord extérieur',()=>{
  const d=sample();
  d.layers=[{id:'support',name:'Support',hidden:true}];
  for(const n of d.nodes.slice(0,3)) n.layer='support';
  const copy=duplicateLayer(d,'support',uid),m=validateMount(copy.data);
  assert.equal(m.nodes.length,7);
  assert.equal(m.links.length,3);
  assert.equal(m.links[2].b.id,m.nodes[5].id);
  assert.equal(m.links[2].layer,m.layers[1].id);
  assert.equal(mountLayerState(m)(m.nodes[4]).hidden,false);
  assert.equal(mountLayerState(m)(m.nodes[0]).hidden,true);
  assert.equal(d.nodes.length,4);
});

test('Répartir des groupes ne déforme pas leurs composants',()=>{
  const d=sample();
  d.groups=d.groups.slice(1).map(({parent,...g})=>g);
  delete d.nodes[2].group;
  const next=arrangeUnits(d,new Set(['a','b','c','d']),null,'spaceX');
  assert.equal(next.nodes[1].x-next.nodes[0].x,100);
  assert.equal(next.nodes[2].x,175);
});
