import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

class Element {
  constructor(tag='div',attributes={}) {
    this.tag=tag;
    this.attributes=attributes;
    this.children=[];
    this.dataset={};
    this.style={};
    this.classList={toggle(){}};
    this.events={};
    this.clientWidth=860;
    this.clientHeight=650;
    this.textContent='';
    this.value='';
    this.firstChild=null;
    this.parent=null;
    this.open=false;
  }
  setAttribute(key,value) {
    this.attributes[key]=String(value);
    if(key.startsWith('data-')) this.dataset[key.slice(5)]=String(value);
  }
  getAttribute(key) { return this.attributes[key]??null; }
  append(...children) { for(const child of children) { this.children.push(child);child.parent=this; } }
  prepend(...children) { this.children.unshift(...children);for(const child of children) child.parent=this; }
  insertBefore(child) { this.prepend(child); }
  replaceChildren(...children) { this.children=[];this.append(...children); }
  cloneNode() { return new Element(this.tag,{...this.attributes}); }
  insertAdjacentHTML() {}
  addEventListener(name,fn) { this.events[name]=fn; }
  getBoundingClientRect() { return {left:0,top:0}; }
  focus() {}
  setPointerCapture() {}
  matches(selector) { return selector.startsWith('[')?Object.hasOwn(this.attributes,selector.slice(1,-1)):this.tag===selector; }
  closest(selector) { return this.matches(selector)?this:(this.parent?.closest(selector)??null); }
  querySelectorAll(selector) {
    return this.children.flatMap(child=>[...(child.matches(selector)?[child]:[]),...child.querySelectorAll(selector)]);
  }
}
function createHarness(html) {
  const special=[...html.matchAll(/<([\w-]+)([^<>]*?)>/g)].map(([,tag,text])=>{
    const el=new Element(tag);
    for(const [,key,value] of text.matchAll(/([\w-]+)="([^"]*)"/g)) el.setAttribute(key,value);
    return el;
  });
  const ids=new Map(special.filter(x=>x.attributes.id).map(x=>[x.attributes.id,x]));
  const values=new Map(),storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
  const document={
    documentElement:new Element('html'),body:new Element('body'),events:{},
    getElementById:id=>ids.get(id),querySelectorAll:s=>special.filter(el=>el.matches(s)),
    createElement:t=>new Element(t),createElementNS:(_,t)=>new Element(t),
    createDocumentFragment:()=>new Element(),createTextNode:text=>Object.assign(new Element('#text'),{textContent:text}),
    addEventListener(name,handler){this.events[name]=handler;}
  };
  const handlers={},frames=[];
  let hit=ids.get('stage');
  document.elementFromPoint=()=>hit;
  const context={document,innerWidth:1280,localStorage:storage,window:{addEventListener:(name,fn)=>{handlers[name]=fn;}},
    ResizeObserver:class {observe(){}},structuredClone,clearTimeout(){},setTimeout(){},
    requestAnimationFrame(fn){frames.push(fn);return frames.length;}};
  vm.runInNewContext(html.match(/<script>([\s\S]+)<\/script>/)[1],context);
  function paint() { while(frames.length) frames.shift()(); }
  function pointer(name,target,x,y) {
    hit=target;
    ids.get('stage').events[name]({target,clientX:x,clientY:y,pointerId:1,button:0,altKey:false,shiftKey:false});
    paint();
  }
  function key(key) {
    document.events.keydown({target:ids.get('stage'),key,preventDefault(){}});
    paint();
  }
  function saveProject() { handlers.pagehide();return JSON.parse(storage.getItem('orbital-studio-project-v3')); }
  function save() { const project=saveProject();return project.pages.find(page=>page.id===project.active).document; }
  function findAtom(id) { return ids.get('scene').querySelectorAll('[data-id]').find(el=>el.dataset.id===id); }
  paint();
  return {ids,pointer,key,save,saveProject,findAtom,paint};
}

test('standalone page boots without an imported script and edits the document',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-offline-'));
  try {
    const bundler=fileURLToPath(new URL('../scripts/offline.py',import.meta.url));
    const file=path.join(directory,'app.html');
    const result=spawnSync('python3',[bundler,file],{encoding:'utf8'});
    assert.equal(result.status,0,result.stderr);
    const html=fs.readFileSync(file,'utf8');
    assert.doesNotMatch(html,/<script[^>]+(?:src|type="module")/);
    const ui=createHarness(html);
    const stage=ui.ids.get('stage');
    const original=ui.save();
    assert.equal(original.atoms.length,13);
    const firstO=original.atoms.find(a=>a.el==='O');
    assert.equal(ui.findAtom(firstO.id).querySelectorAll('[data-electrons]').length,2);

    ui.key('o');
    ui.pointer('pointerdown',stage,55,195);
    ui.pointer('pointerup',stage,55,195);
    const newAtom=ui.save().atoms.at(-1);
    assert.equal(newAtom.el,'O');

    ui.key('q');
    let node=ui.findAtom(newAtom.id);
    ui.pointer('pointerdown',node,55,195);
    ui.pointer('pointerup',node,55,195);
    assert.equal(ui.save().atoms.at(-1).charge,1);
    node=ui.findAtom(newAtom.id);
    assert.equal(node.querySelectorAll('ellipse').length,1);
    assert.equal(node.querySelectorAll('[data-electrons]').length,1);

    ui.key('l');
    ui.pointer('pointerdown',node,55,195);
    ui.pointer('pointerup',node,55,195);
    assert.equal(ui.save().atoms.at(-1).lonePairs,2);
    ui.ids.get('pairs').onclick();ui.paint();
    assert.equal(ui.findAtom(newAtom.id).querySelectorAll('[data-electrons]').length,2);
    assert.equal(ui.findAtom(firstO.id).querySelectorAll('[data-electrons]').length,0);

    ui.key('b');
    node=ui.findAtom(newAtom.id);
    ui.pointer('pointerdown',node,55,195);
    ui.pointer('pointermove',stage,104,161);
    ui.pointer('pointerup',stage,104,161);
    let doc=ui.save();
    assert.equal(doc.atoms.length,15);
    assert.equal(doc.bonds.length,14);
    assert.equal(doc.bonds.at(-1).a,newAtom.id);
    ui.ids.get('undo').onclick();ui.paint();
    doc=ui.save();
    assert.equal(doc.bonds.length,13);
    assert.equal(doc.atoms.length,14);

    ui.key('f');
    const curved=ui.ids.get('options').children.find(button=>button.textContent==='Courbe');
    curved.onclick();
    ui.ids.get('pairs').onclick();ui.paint();
    const pair=ui.findAtom(newAtom.id).querySelectorAll('[data-electrons]')[0];
    const target=ui.findAtom(firstO.id);
    ui.pointer('pointerdown',pair,55,195);
    ui.pointer('pointermove',target,190,200);
    ui.pointer('pointerup',target,190,200);
    const arrow=ui.save().items.at(-1);
    assert.equal(arrow.style,'curved');
    assert.equal(arrow.startRef.kind,'pair');
    assert.equal(arrow.startRef.id,newAtom.id);
    assert.equal(arrow.endRef.id,firstO.id);

    ui.ids.get('addPage').onclick();ui.paint();
    const project=ui.saveProject();
    assert.equal(project.pages.length,2);
    assert.equal(ui.save().atoms.length,0);
    ui.ids.get('pageTabs').children[0].onclick();ui.paint();
    assert.equal(ui.save().items.at(-1).startRef.id,newAtom.id);
    ui.ids.get('undo').onclick();ui.paint();
    assert.equal(ui.save().items.length,0);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});
