import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateDoc,shapeNames} from '../dist/model.js';
import {validateProject} from '../dist/project.js';
import {mountSymbols} from '../dist/mounts.js';
import {describeObjects,unknownFields} from '../dist/objets.js';

const folder=new URL('u01/',import.meta.url),names={symbolName:key=>mountSymbols.get(key).name,shapeName:key=>shapeNames[key]};
const read=name=>{const data=JSON.parse(fs.readFileSync(new URL(name,folder)));return data.pages?validateProject(data):{pages:[{document:validateDoc(data)}]};};
const files=fs.readdirSync(folder).filter(name=>/\.orb(ital|proj)$/.test(name));

test('M76 · les dix projets témoins gardent chaque objet, relus deux fois',()=>{
  assert.equal(files.length,10);
  let total=0;
  for(const name of files) for(const page of read(name).pages) {
    const before=describeObjects(page.document,names),again=validateDoc(JSON.parse(JSON.stringify(page.document)));
    assert.deepEqual(describeObjects(again,names),before,name);
    assert.deepEqual(again,page.document,name);
    total+=before.length;
  }
  assert.ok(total>40,String(total));
});
test('M76 · mêmes informations de base pour chaque type d’objet',()=>{
  const types=new Set();
  for(const name of files) for(const page of read(name).pages) for(const row of describeObjects(page.document,names)) {
    types.add(row.type);
    for(const key of ['id','type','kind','home','x','y','angle','size','color','layer','group','name','note','propre']) assert.ok(key in row,name+' · '+key);
    assert.ok(row.kind&&typeof row.kind==='string'&&!/undefined/.test(row.kind));
  }
  for(const type of ['atome','liaison','pièce','tracé']) assert.ok(types.has(type),type);
});
test('M76 · une information inconnue survit à la lecture, à tous les niveaux',()=>{
  const mark={version:2,texte:'gardé'},project=JSON.parse(JSON.stringify({format:'orbital-project',version:1,active:'p',futur:mark,pages:[
    {id:'p',paper:'A4',orientation:'portrait',margin:12,futur:mark,document:{version:1,title:'t',futur:mark,
      atoms:[{id:'a',x:0,y:0,el:'C',charge:0,futur:mark},{id:'b',x:40,y:0,el:'C',charge:0}],bonds:[{id:'l',a:'a',b:'b',order:1,futur:mark}],
      items:[{id:'t',type:'text',x:0,y:0,text:'x',futur:mark},{id:'m',type:'shape',style:'physics',x:0,y:0,x2:9,y2:9,mount:{domain:'physics',subject:'electric',futur:mark,
        layers:[{id:'c',name:'C',futur:mark}],groups:[{id:'g',name:'G',futur:mark}],
        nodes:[{id:'n',key:'resistor',x:0,y:0,turn:0,label:'',futur:mark},{id:'o',key:'resistor',x:120,y:0,turn:0,label:''}],
        links:[{id:'f',a:{id:'n',port:1},b:{id:'o',port:0},futur:mark}]}}]}}]}));
  const checked=validateProject(validateProject(project)),doc=checked.pages[0].document,mount=doc.items[1].mount;
  for(const row of [checked,checked.pages[0],doc,doc.atoms[0],doc.bonds[0],doc.items[0],mount,mount.layers[0],mount.groups[0],mount.nodes[0],mount.links[0]]) assert.deepEqual(row.futur,mark);
  assert.equal(doc.atoms[1].futur,undefined);
});
test('M76 · un champ connu mais invalide n’est pas gardé, un champ piégé ou démesuré non plus',()=>{
  const row=JSON.parse('{"id":"t","type":"text","x":0,"y":0,"text":"a","fill":"rouge","__proto__":{"a":1},"constructor":1}');
  row.long='x'.repeat(30000);
  const [item]=validateDoc({version:1,title:'',atoms:[],bonds:[],items:[row]}).items;
  assert.deepEqual([Object.hasOwn(item,'fill'),Object.hasOwn(item,'long'),Object.hasOwn(item,'constructor'),Object.getPrototypeOf(item)===Object.prototype],[false,false,false,true]);
  assert.equal(Object.keys(unknownFields(Object.fromEntries(Array.from({length:50},(_,i)=>['k'+i,i])),'atom')).length,32);
});
