import vm from 'node:vm';
import assert from 'node:assert/strict';

// Navigateur simulé : juste assez de DOM pour ouvrir Mimosa dans Node et suivre un parcours.
export class Element {
  constructor(tag='div',attributes={}) {
    this.tag=tag;
    this.attributes=attributes;
    this.children=[];
    this.dataset={};
    this.style={};
    this.classList={toggle(){},add(){},remove(){}};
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
  get parentElement() { return this.parent; }
  get firstElementChild() { return this.children[0]; }
  get lastElementChild() { return this.children.at(-1); }
  getAttribute(key) { return this.attributes[key]??null; }
  append(...children) { for(const child of children) { this.children.push(child);child.parent=this; } }
  prepend(...children) { this.children.unshift(...children);for(const child of children) child.parent=this; }
  insertBefore(child) { this.prepend(child); }
  replaceChildren(...children) { this.children=[];this.append(...children); }
  cloneNode() { return new Element(this.tag,{...this.attributes}); }
  insertAdjacentHTML() {}
  addEventListener(name,fn) { this.events[name]=fn; }
  getBoundingClientRect() { return {left:0,top:0}; }
  remove() { if(this.parent) this.parent.children=this.parent.children.filter(c=>c!==this); }
  focus() {}
  showModal() { this.open=true; }
  close() { this.open=false; }
  click() { this.onclick?.(); }
  setPointerCapture() {}
  matches(selector) { return selector.startsWith('[')?Object.hasOwn(this.attributes,selector.slice(1,-1)):this.tag===selector; }
  closest(selector) { return this.matches(selector)?this:(this.parent?.closest(selector)??null); }
  querySelector(selector) { return this.querySelectorAll(selector)[0]??null; }
  querySelectorAll(selector) {
    return this.children.flatMap(child=>[...(child.matches(selector)?[child]:[]),...child.querySelectorAll(selector)]);
  }
}
export function createHarness(html,initialDocument,sharedStorage) {
  const special=[...html.matchAll(/<([\w-]+)([^<>]*?)>/g)].map(([,tag,text])=>{
    const el=new Element(tag);
    for(const [,key,value] of text.matchAll(/([\w-]+)="([^"]*)"/g)) el.setAttribute(key,value);
    return el;
  });
  const ids=new Map(special.filter(x=>x.attributes.id).map(x=>[x.attributes.id,x]));
  for(const el of special.filter(el=>el.attributes['data-bond-order'])) ids.get('bondOrders').append(el);
  const values=sharedStorage??new Map([['orbital-preferences-v1',JSON.stringify({representation:'lewis'})]]),storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
  if(initialDocument) values.set('mimosa-document-v1',JSON.stringify(initialDocument));
  const document={
    documentElement:new Element('html'),body:new Element('body'),events:{},
    getElementById:id=>ids.get(id),querySelectorAll:s=>special.filter(el=>el.matches(s)),
    createElement:t=>new Element(t),createElementNS:(_,t)=>new Element(t),
    createDocumentFragment:()=>new Element(),createTextNode:text=>Object.assign(new Element('#text'),{textContent:text}),
    addEventListener(name,handler){this.events[name]=handler;}
  };
  const handlers={},frames=[];
  let hit=ids.get('stage'),hits=null;
  document.elementFromPoint=()=>hit;
  document.elementsFromPoint=()=>hits??[hit];
  let downloaded;
  const URL={createObjectURL(blob){downloaded=blob;return 'blob:test';},revokeObjectURL(){}};
  const context={Option:class extends Element {constructor(label,value){super("option");this.textContent=label;this.value=value??label;}},document,TextEncoder,Blob,URL,atob,FileReader:class {
      readAsDataURL(file){this.result=file.sample;this.onload();}
    },Image:class {
      async decode(){this.naturalWidth=400;this.naturalHeight=300;}
    },FormData:class {constructor(form){return form.testValues;}},innerWidth:1280,innerHeight:800,localStorage:storage,window:{addEventListener:(name,fn)=>{handlers[name]=fn;}},
    ResizeObserver:class {observe(){}},structuredClone,clearTimeout(){},setTimeout(){},
    requestAnimationFrame(fn){frames.push(fn);return frames.length;}};
  vm.runInNewContext(html.match(/<script>([\s\S]+)<\/script>/)[1],context);
  function paint() { while(frames.length) frames.shift()(); }
  function pointer(name,target,x,y,shift=false,alt=false) {
    hit=target;
    ids.get('stage').events[name]({target,clientX:x,clientY:y,pointerId:1,button:0,altKey:alt,shiftKey:shift});
    paint();
  }
  function key(key,ctrlKey=false) {
    document.events.keydown({target:ids.get('stage'),key,ctrlKey,preventDefault(){}});
    paint();
  }
  function saveProject() { handlers.pagehide();return JSON.parse(storage.getItem('mimosa-project-v3')); }
  function submit(fields) {
    const form=ids.get('dialogForm');form.testValues=new Map(Object.entries(fields));
    form.onsubmit({submitter:{value:'ok'},currentTarget:form,preventDefault(){}});
    paint();
  }
  function menu(...labels) {
    let area=ids.get('menus');
    for(const label of labels) {
      const row=area.children.find(element=>element.firstElementChild?.textContent===label);
      assert.ok(row,`Entrée de menu manquante : ${label}`);
      row.firstElementChild.click();area=row.lastElementChild;
    }
    paint();
  }
  function save() { const project=saveProject();return project.pages.find(page=>page.id===project.active).document; }
  function findAtom(id) { return ids.get('scene').querySelectorAll('[data-id]').find(el=>el.dataset.id===id); }
  paint();
  return {body:document.body,ids,pointer,key,save,saveProject,frame:ms=>frames.shift()?.(ms),download:()=>downloaded,findAtom,paint,submit,menu,setHits:items=>{hits=items;}};
}
