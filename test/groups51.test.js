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
