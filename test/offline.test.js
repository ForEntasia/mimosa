import {mountPort} from '../dist/mounts.js';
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
function createHarness(html,initialDocument,sharedStorage) {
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
    assert.equal(ui.ids.get('atomPalette').children.length,14);
    const original=ui.save();
    assert.equal(original.atoms.length,13);
    const firstO=original.atoms.find(a=>a.el==='O');
    assert.equal(ui.findAtom(firstO.id).querySelectorAll('[data-electrons]').length,2);

    ui.ids.get('oxidation').click();
    assert.equal(ui.ids.get('dialogTitle').textContent,'Nombres d’oxydation');
    assert.equal(ui.ids.get('dialog').open,true);
    const report=ui.ids.get('dialogBody');
    assert.equal(report.querySelectorAll('g').filter(g=>g.attributes.class==='oxidation-marker').length,13);
    const atomButtons=report.querySelectorAll('button');
    assert.equal(atomButtons.length,13);
    atomButtons[1].click();
    assert.equal(atomButtons[1].getAttribute('aria-pressed'),'true');
    assert.equal(atomButtons[0].getAttribute('aria-pressed'),'false');
    assert.match(report.querySelector('strong').textContent,/·2$/);
    const averages=report.querySelectorAll('table')[0];
    const hydrogen=averages.querySelectorAll('tr').find(tr=>tr.querySelector('th')?.textContent==='H · Hydrogène');
    assert.match(hydrogen.querySelectorAll('td')[0].textContent,/8.*8 implicites/);
    assert.equal(hydrogen.querySelectorAll('td')[2].textContent,'(+8) ÷ 8 = +1');
    assert.match(report.querySelectorAll('li').map(li=>li.textContent).join(' '),/χ\(C\) = 2,544/);
    ui.ids.get('dialog').close();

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
    ui.menu('Affichage','Représentation','Doublets automatiques');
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
    ui.menu('Affichage','Représentation','Doublets automatiques');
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

    ui.key('v');
    const handle=ui.ids.get('overlay').querySelectorAll('[data-curve-id]')[0];
    assert.equal(handle.getAttribute('data-curve-id'),arrow.id);
    ui.pointer('pointerdown',handle,160,170);
    ui.pointer('pointermove',stage,185,235);
    ui.pointer('pointerup',stage,185,235);
    assert.ok(Number.isFinite(ui.save().items.at(-1).curve));
    assert.notEqual(ui.save().items.at(-1).curve,.45);
    ui.ids.get('undo').onclick();ui.paint();
    assert.equal(ui.save().items.at(-1).curve,undefined);

    ui.ids.get('addPage').onclick();ui.paint();
    const project=ui.saveProject();
    assert.equal(project.pages.length,2);
    assert.equal(ui.save().atoms.length,0);
    ui.ids.get('pageTabs').children[0].onclick();ui.paint();
    assert.equal(ui.save().items.at(-1).startRef.id,newAtom.id);
    ui.ids.get('undo').onclick();ui.paint();
    assert.equal(ui.save().items.length,0);

    ui.ids.get('addPage').onclick();ui.paint();
    ui.key('c');
    ui.pointer('pointerdown',stage,230,260);
    ui.pointer('pointerup',stage,230,260);
    const carbon=ui.save().atoms[0];
    const clickAtom=id=>{
      const hit=ui.findAtom(id);
      ui.pointer('pointerdown',hit,230,260);
      ui.pointer('pointerup',hit,230,260);
    };
    clickAtom(carbon.id);
    const extended=ui.save();
    assert.equal(extended.atoms.length,2);
    assert.equal(extended.bonds.length,1);
    assert.equal(extended.atoms[1].el,'C');
    assert.ok(Math.abs(Math.hypot(extended.atoms[1].x-carbon.x,extended.atoms[1].y-carbon.y)-42)<1e-8);
    ui.key('o');clickAtom(carbon.id);
    assert.equal(ui.save().atoms[0].el,'O');
    assert.deepEqual(ui.save().bonds,extended.bonds);

    ui.key('q');
    const options=ui.ids.get('options');
    options.children.find(button=>button.textContent.startsWith('O liés')).onclick();
    clickAtom(extended.atoms[1].id);
    assert.equal(ui.save().atoms[1].charge,1);
    assert.equal(ui.save().atoms.at(-1).el,'O');
    options.children.find(button=>button.textContent.includes('Diminuer')).onclick();
    clickAtom(extended.atoms[1].id);
    assert.equal(ui.save().atoms[1].charge,0);
    assert.equal(ui.save().atoms.length,2);

    const nitrogen=ui.ids.get('atomPalette').children.find(button=>button.textContent==='N');
    nitrogen.click();clickAtom(carbon.id);
    assert.equal(ui.save().atoms[0].el,'N');
    const dial=ui.ids.get('bondOrders').children;
    dial.find(button=>button.getAttribute('data-bond-order')==='3').click();
    const clickBond=()=>{
      const edge=ui.findAtom(extended.bonds[0].id);
      ui.pointer('pointerdown',edge,251,260);
      ui.pointer('pointerup',edge,251,260);
    };
    for(const n of [2,3,1]) {
      clickBond();
      assert.equal(ui.save().bonds[0].order,n);
    }
    ui.key('b');
    for(const n of [2,3,1]) {
      clickBond();
      assert.equal(ui.save().bonds[0].order,n);
    }
    ui.key('v');
    clickAtom(carbon.id);
    ui.ids.get('objectColors').children.find(button=>button.title==='Rouge').click();ui.paint();
    assert.equal(ui.save().atoms[0].color,'#be3044');
    const menus=ui.ids.get('menus');
    const top=menus.children.find(frame=>frame.firstElementChild.textContent==='Insérer');
    top.firstElementChild.click();
    const generate=top.lastElementChild.children.find(frame=>frame.firstElementChild?.textContent==='Tracés');
    generate.firstElementChild.click();
    assert.ok(generate.lastElementChild.children.some(frame=>frame.firstElementChild?.textContent==='Notation SMILES…'));
    ui.ids.get('drawMode').click();ui.paint();
    assert.equal(ui.ids.get('bondOrders').hidden,true);
    assert.ok(menus.children.some(frame=>frame.firstElementChild.textContent==='Modifier'));
    ui.ids.get('structureMode').click();ui.paint();
    assert.equal(ui.ids.get('bondOrders').hidden,false);

    ui.ids.get('periodicButton').onclick();
    const grid=ui.ids.get('periodicGrid'),details=ui.ids.get('elementDetails'),search=ui.ids.get('elementSearch');
    const elements=grid.children.filter(button=>button.dataset.element);
    assert.equal(elements.length,118);
    const oxygen=elements.find(button=>button.dataset.element==='O');
    oxygen.onpointerenter();
    assert.equal(details.children[0].textContent,'O · Oxygène');
    assert.ok(details.children[1].children.some(row=>row.children[0].textContent==='Configuration électronique'));
    const tabs=ui.ids.get('periodicTabs');
    tabs.children.find(button=>button.textContent==='RMN').click();
    assert.equal(details.children[1].tag,'table');
    assert.equal(details.children[1].children[1].children[0].children[0].children[0].textContent,'17O');
    tabs.children.find(button=>button.textContent==='Masse').click();
    assert.equal(details.children[1].children[1].children[0].children[0].children[0].textContent,'16O');
    tabs.children.find(button=>button.textContent==='Coloration').click();
    details.children.find(button=>button.textContent==='Sans couleur').click();
    assert.equal(grid.dataset.coloring,'none');
    search.value='fer';search.oninput();
    assert.equal(elements.find(button=>button.dataset.element==='Fe').disabled,false);
    assert.equal(oxygen.disabled,true);
    search.value='54';search.oninput();
    const xenon=elements.find(button=>button.dataset.element==='Xe');
    assert.equal(xenon.disabled,false);
    assert.equal(elements.filter(button=>!button.disabled).length,1);
    xenon.click();
    assert.equal(ui.ids.get('dialog').open,false);
    assert.equal(ui.ids.get('atomPalette').children.at(-1).textContent,'Xe');

    ui.ids.get('addPage').click();ui.paint();
    ui.key('c');ui.key('1');
    ui.ids.get('tools').children.find(button=>button.dataset.tool==='continuous').click();
    for(const [x,y] of [[250,300],[300,275],[345,300]]) {
      ui.pointer('pointerdown',stage,x,y);ui.pointer('pointerup',stage,x,y);
    }
    assert.equal(ui.save().atoms.length,3);
    assert.deepEqual(ui.save().bonds.map(bond=>bond.order),[1,1]);
    ui.key('Escape');
    ui.pointer('pointerdown',stage,420,340);ui.pointer('pointerup',stage,420,340);
    assert.equal(ui.save().atoms.length,4);
    assert.equal(ui.save().bonds.length,2);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('the justification button builds a selected-molecule report with an operable R/S projection',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-stereo-'));
  try {
    const file=path.join(directory,'app.html');
    const bundler=fileURLToPath(new URL('../scripts/offline.py',import.meta.url));
    assert.equal(spawnSync('python3',[bundler,file]).status,0);
    const molecule={version:1,title:'Stéréochimie',atoms:[
      {id:'center',x:0,y:0,el:'C',charge:0},{id:'br',x:0,y:-42,el:'Br',charge:0},
      {id:'cl',x:38,y:22,el:'Cl',charge:0},{id:'f',x:-38,y:22,el:'F',charge:0},{id:'h',x:0,y:43,el:'H',charge:0},
      {id:'one',x:125,y:0,el:'C',charge:0},{id:'two',x:167,y:0,el:'C',charge:0},
      {id:'three',x:100,y:-26,el:'C',charge:0},{id:'four',x:192,y:26,el:'C',charge:0}
    ],bonds:[
      ...['br','cl','f','h'].map(id=>({id:'b'+id,a:'center',b:id,order:1,stereo:id==='h'?'down':''})),
      {id:'ez',a:'one',b:'two',order:2,stereo:''},{id:'l',a:'one',b:'three',order:1,stereo:''},
      {id:'r',a:'two',b:'four',order:1,stereo:''}
    ],items:[]};
    const ui=createHarness(fs.readFileSync(file,'utf8'),molecule);
    ui.key('v');
    const a=ui.findAtom('center');
    ui.pointer('pointerdown',a,200,170);ui.pointer('pointerup',a,200,170);
    ui.ids.get('stereoReport').click();
    assert.equal(ui.ids.get('dialog').open,true);
    const report=ui.ids.get('stereoReportBody');
    assert.equal(report.children[0].children[0].children.length,1);
    assert.match(report.children[0].children[0].children[0].textContent,/· R$/);
    const projection=report.children[1].children[0].children[1];
    const toggle=projection.children.at(-1).children[0];
    assert.match(toggle.textContent,/Montrer/);
    toggle.click();assert.match(toggle.textContent,/Masquer/);
    assert.ok(projection.querySelectorAll('text').some(item=>item.textContent.includes('sur l’axe')));
    const diagram=report.children[1].children[0].children[2];
    assert.ok(diagram.querySelectorAll('text').some(item=>item.textContent==='Sphère 1'));
    assert.ok(diagram.querySelectorAll('text').some(item=>item.textContent==='Sphère 2'));
    assert.equal(diagram.querySelectorAll('circle').length,4);
    ui.ids.get('dialog').close();
    ui.key('Escape');
    ui.ids.get('stereoReport').click();
    const menu=report.children[0].children[0];
    assert.equal(menu.children.length,2);
    menu.value='1';menu.onchange();
    assert.match(menu.children[1].textContent,/· E$/);
    assert.ok(report.querySelectorAll('text').some(item=>item.textContent.includes('côtés opposés')));
    assert.equal(ui.save().atoms.length,molecule.atoms.length);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('Draw mode creates, edits, groups and saves vector shapes',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-draw-'));
  try {
    const file=path.join(directory,'app.html');
    const bundler=fileURLToPath(new URL('../scripts/offline.py',import.meta.url));
    assert.equal(spawnSync('python3',[bundler,file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8'));
    const stage=ui.ids.get('stage');
    ui.ids.get('drawMode').click();ui.paint();
    assert.equal(ui.ids.get('atomPalette').hidden,true);
    assert.equal(ui.ids.get('drawRail').hidden,false);
    const tool=style=>ui.ids.get('drawRail').children.find(b=>b.getAttribute('data-draw-shape')===style).click();
    tool('rounded');
    ui.pointer('pointerdown',stage,220,200);ui.pointer('pointermove',stage,315,269);ui.pointer('pointerup',stage,315,269);
    const rounded=ui.save().items.at(-1);
    assert.equal(rounded.style,'rounded');
    tool('polygon');
    for(const [x,y] of [[420,200],[465,250],[380,250]]) {
      ui.pointer('pointerdown',stage,x,y);ui.pointer('pointerup',stage,x,y);
    }
    ui.key('Enter');
    const polygon=ui.save().items.at(-1);
    assert.equal(polygon.style,'polygon');
    assert.equal(polygon.points.length,3);
    const buttons=ui.ids.get('objectTools').children;
    buttons.find(b=>b.textContent==='Nœuds').click();ui.paint();
    const handle=ui.ids.get('overlay').querySelectorAll('[data-draw-handle]')[1];
    ui.pointer('pointerdown',handle,465,250);ui.pointer('pointermove',stage,495,265);ui.pointer('pointerup',stage,495,265);
    assert.notDeepEqual(ui.save().items.at(-1).points[1],polygon.points[1]);
    ui.key('v');
    const box=ui.findAtom(rounded.id);
    ui.pointer('pointerdown',box,245,219,true);ui.pointer('pointerup',box,245,219,true);
    buttons.find(b=>b.textContent==='Grouper').click();ui.paint();
    const [a,b]=ui.save().items;
    assert.ok(a.group);
    assert.equal(a.group,b.group);
    buttons.find(b=>b.textContent==='Dégrouper').click();ui.paint();
    assert.ok(ui.save().items.every(i=>!i.group));
    ui.ids.get('structureMode').click();ui.paint();
    assert.equal(ui.ids.get('drawRail').hidden,true);
    assert.equal(ui.ids.get('atomPalette').hidden,false);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('the resonance gallery and inserted view retain wide, editable arcs',()=>{
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-resonance-'));
  try {
    const out=path.join(folder,'app.html'),bundler=fileURLToPath(new URL('../scripts/offline.py',import.meta.url));
    assert.equal(spawnSync('python3',[bundler,out]).status,0);
    const atom=(id,x,y,el='C',charge=0)=>({id,x,y,el,charge});
    const edge=(id,a,b,order)=>({id,a,b,order,stereo:''});
    const mol={version:1,title:'Acétate',items:[],atoms:[
      atom('m',-42,0),atom('a',0,0),atom('o',32,28,'O'),atom('z',32,-28,'O',-1)],
      bonds:[edge('l','m','a',1),edge('pi','a','o',2),edge('r','a','z',1)]};
    const ui=createHarness(fs.readFileSync(out,'utf8'),mol);
    ui.ids.get('allResonance').click();
    const [left,...copies]=ui.ids.get('analysisGallery').children;
    assert.equal(copies.length,0);
    assert.equal(left.tag,'svg');
    assert.ok(left.querySelectorAll('path').length>=2);
    assert.ok(left.querySelectorAll('[data-electrons]').every(mark=>mark.querySelector('line')));
    ui.ids.get('insertAllAnalysis').click();ui.paint();
    const saved=ui.save();
    assert.equal(saved.atoms.length,3*mol.atoms.length);
    assert.equal(saved.items.filter(i=>i.style==='curved'&&i.curveScale===86&&i.startRef&&i.endRef).length,2);
    assert.equal(saved.items.filter(i=>i.style==='resonance').length,1);
  } finally {fs.rmSync(folder,{recursive:true,force:true});}
});

test('the offline polarity and reaction buttons show analysis and insert editable mechanisms',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-prediction-'));
  try {
    const bundler=fileURLToPath(new URL('../scripts/offline.py',import.meta.url));
    const file=path.join(directory,'app.html');
    const result=spawnSync('python3',[bundler,file],{encoding:'utf8'});
    assert.equal(result.status,0,result.stderr);
    const html=fs.readFileSync(file,'utf8');
    const ui=createHarness(html);
    ui.ids.get('polarity').click();
    assert.equal(ui.ids.get('dialogTitle').textContent,'Charges partielles et polarité');
    const tables=ui.ids.get('dialogBody').querySelectorAll('table');
    assert.equal(tables[0].querySelectorAll('tr').length,13);
    assert.ok(tables[1].querySelectorAll('tr').length>0);

    const other=createHarness(html);
    other.ids.get('predict').click();
    assert.equal(other.ids.get('dialogTitle').textContent,'Prédire une réaction');
    const body=other.ids.get('dialogBody');
    const [medium,,examples]=body.querySelectorAll('select');
    examples.value='ester';examples.onchange();
    assert.equal(medium.value,'base');
    assert.equal(body.querySelector('input').value,'CC(=O)OC');
    body.querySelectorAll('button').find(b=>b.textContent==='Proposer les mécanismes').click();
    assert.equal(body.querySelectorAll('svg').length,2);
    const steps=body.querySelectorAll('select').at(-1);
    assert.equal(steps.children.length,3);
    steps.value='2';steps.onchange();
    body.querySelectorAll('button').find(b=>b.textContent==='Insérer le mécanisme complet').click();
    assert.equal(other.ids.get('dialog').open,false);
    const saved=other.save();
    assert.equal(saved.items.filter(i=>i.style==='forward').length,3);
    assert.equal(saved.items.filter(i=>i.style==='curved'&&i.startRef&&i.endRef).length,6);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('the catalog inserts a matched molecule and the abbreviation picker grafts a real fragment',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-reference-'));
  try {
    const bundler=fileURLToPath(new URL('../scripts/offline.py',import.meta.url));
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[bundler,file],{encoding:'utf8'}).status,0);
    const html=fs.readFileSync(file,'utf8');
    const ui=createHarness(html);
    ui.ids.get('moleculeCatalog').click();
    const modal=ui.ids.get('dialogBody');
    const search=modal.querySelector('input');search.value='eau';search.oninput();
    assert.equal(modal.querySelector('h3').textContent,'Eau');
    modal.querySelectorAll('button').find(b=>b.textContent==='Insérer au centre').click();
    const saved=ui.save();
    assert.equal(saved.atoms.length,14);
    assert.equal(saved.atoms.at(-1).el,'O');

    const other=createHarness(html);
    const original=other.save();
    other.ids.get('groupCatalog').click();
    const groups=other.ids.get('dialogBody');
    const query=groups.querySelector('input');query.value='TBDMS';query.oninput();
    assert.match(groups.querySelector('h3').textContent,/^TBS/);
    groups.querySelectorAll('button').find(b=>b.textContent==='Greffer ou placer').click();
    const attachTo=original.atoms.find(a=>a.el==='C'&&original.bonds.filter(b=>b.a===a.id||b.b===a.id).length===1);
    const node=other.findAtom(attachTo.id);
    other.pointer('pointerdown',node,95,160);
    other.pointer('pointerup',node,95,160);
    const grafted=other.save();
    const link=grafted.bonds.find(b=>b.a===attachTo.id&&grafted.atoms.some(a=>a.id===b.b&&a.el==='Si'));
    assert.ok(link);
    assert.ok(grafted.atoms.length>original.atoms.length);

    const folded=createHarness(html);
    folded.ids.get('groupCatalog').click();
    const picker=folded.ids.get('dialogBody');
    const filter=picker.querySelector('input');filter.value='Boc';filter.oninput();
    picker.querySelectorAll('button').find(b=>b.textContent==='Placer replié').click();
    const surface=folded.ids.get('stage');
    folded.pointer('pointerdown',surface,55,195);
    folded.pointer('pointerup',surface,55,195);
    const savedGroup=folded.save().atoms.find(a=>a.abbreviation);
    assert.ok(savedGroup);
    assert.equal(savedGroup.abbreviation.label,'Boc');
    assert.ok(folded.findAtom(savedGroup.id));
    const hiddenId=savedGroup.abbreviation.members.find(id=>id!==savedGroup.id);
    assert.equal(folded.findAtom(hiddenId),undefined);
    folded.ids.get('workbench').click();
    assert.equal(folded.ids.get('dialogTitle').textContent,'Atelier');
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('the standalone lasso selects a fragment, the keyboard moves it, and duplicate offsets its copy',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-lasso-'));
  try {
    const bundler=fileURLToPath(new URL('../scripts/offline.py',import.meta.url));
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[bundler,file],{encoding:'utf8'}).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8'),{version:1,title:'V17',atoms:[
      {id:'a',el:'C',x:0,y:0,charge:0},{id:'b',el:'C',x:50,y:0,charge:0},{id:'z',el:'N',x:95,y:80,charge:0}],
      bonds:[{id:'ab',a:'a',b:'b',order:2,stereo:''}],items:[]});
    const stage=ui.ids.get('stage');
    ui.menu('Édition','Sélection','Sélection au lasso');
    const [tx,ty,k]=ui.ids.get('view').getAttribute('transform').match(/-?[0-9.]+/g).map(Number);
    const click=(event,x,y)=>ui.pointer(event,stage,tx+x*k,ty+y*k);
    click('pointerdown',-16,-16);
    click('pointermove',70,-16);
    click('pointermove',70,20);
    click('pointermove',-16,20);
    click('pointerup',-16,-16);
    ui.key('ArrowRight');
    assert.deepEqual(ui.save().atoms.map(a=>a.x),[1,51,95]);
    ui.menu('Édition','Dupliquer avec décalage');
    const copied=ui.save();
    assert.deepEqual(copied.atoms.map(a=>a.x),[1,51,95,25,75]);
    assert.deepEqual(copied.bonds.map(b=>b.order),[2,2]);
    ui.menu('Insérer','Tracés','Interaction entre deux atomes…');
    ui.submit({contact:'hydrogen'});
    const annotated=ui.save();
    assert.equal(annotated.items[0].startRef.id,annotated.atoms[3].id);
    assert.equal(annotated.items[0].contactKind,'hydrogen');
    assert.equal(annotated.bonds.length,2);
    const drawn=ui.ids.get('scene').querySelectorAll('[data-id]').find(el=>el.dataset.id===annotated.items[0].id);
    assert.equal(drawn.querySelector('line').getAttribute('stroke-dasharray'),'2 4');
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('the standalone analysis menus compute Hückel and build the calibration chart',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-huckel-'));
  try {
    const bundler=fileURLToPath(new URL('../scripts/offline.py',import.meta.url));
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[bundler,file],{encoding:'utf8'}).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8'),{version:1,title:'V17',atoms:[
      {id:'a',el:'C',x:0,y:0,charge:0},{id:'b',el:'C',x:50,y:0,charge:0}],
      bonds:[{id:'ab',a:'a',b:'b',order:2,stereo:''}],items:[]});
    ui.menu('Calculer','Conformations','Orbitales π · Hückel…');
    ui.submit({alpha:0,beta:-1});
    assert.equal(ui.ids.get('dialogTitle').textContent,'Résultats de Hückel');
    assert.match(ui.ids.get('dialogBody').querySelector('p').textContent,/Énergie π totale -2\.00000/);
    assert.equal(ui.ids.get('dialogBody').querySelectorAll('svg').length,2);
    ui.ids.get('dialog').close();
    ui.menu('Calculer','Propriétés et mesures','Descripteurs topologiques…');
    assert.match(ui.ids.get('dialogBody').innerHTML,/Atomes lourds · 2/);
    ui.ids.get('dialog').close();
    ui.menu('Calculer','Courbes et ajustements','Droite d’étalonnage…');
    assert.equal(ui.ids.get('dialogTitle').textContent,'Droite d’étalonnage');
    const chart=new Element('div');
    ui.ids.set('experimentalFitResult',chart);
    ui.submit({points:'0;0,1\n1;0,3\n2;0,5',signal:'0,8'});
    assert.match(chart.querySelectorAll('p')[1].textContent,/3,5.*extrapolation/);
    assert.equal(chart.querySelectorAll('svg').length,1);
    assert.equal(chart.querySelectorAll('tr').length,4);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('the autonomous menus insert a TLC plate and compute the peak table from pasted CSV',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-chromatography-'));
  try {
    const bundler=fileURLToPath(new URL('../scripts/offline.py',import.meta.url));
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[bundler,file],{encoding:'utf8'}).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8'));
    ui.ids.get('drawMode').click();
    ui.menu('Insérer','Bibliothèque','Plaque de CCM paramétrable…');
    assert.equal(ui.ids.get('dialogTitle').textContent,'Plaque de CCM');
    ui.submit({width:'75',height:'100',start:'84',end:'14',lanes:'Référence\nMélange',marks:'1;0,5;5;4;0,8;#8045a1'});
    const saved=ui.save().items.at(-1);
    assert.equal(saved.style,'laneplate');
    assert.equal(saved.plate.marks[0].ratio,.5);
    const plate=ui.ids.get('scene').querySelectorAll('[data-id]').find(el=>el.dataset.id===saved.id);
    assert.equal(plate.querySelectorAll('ellipse').length,1);
    assert.equal(plate.querySelector('ellipse').getAttribute('fill-opacity'),'0.8');
    assert.equal(ui.ids.get('drawInspectorContent').querySelectorAll('button').some(b=>b.textContent==='Modifier la plaque CCM'),true);
    const stage=ui.ids.get('stage');
    const [tx,ty,k]=ui.ids.get('view').getAttribute('transform').match(/-?[0-9.]+/g).map(Number);
    const spot=plate.querySelector('ellipse'),[x,y]=['cx','cy'].map(key=>Number(spot.getAttribute(key)));
    const shift=(saved.y2-saved.y)*.14;
    ui.pointer('pointerdown',spot,tx+x*k,ty+y*k);
    ui.pointer('pointermove',stage,tx+x*k,ty+(y-shift)*k);
    ui.pointer('pointerup',stage,tx+x*k,ty+(y-shift)*k);
    assert.ok(Math.abs(ui.save().items.at(-1).plate.marks[0].ratio-.7)<1e-8);

    ui.ids.get('structureMode').click();
    ui.menu('Calculer','Analyses expérimentales','Analyser un chromatogramme CSV…');
    assert.equal(ui.ids.get('dialogTitle').textContent,'Analyse chromatographique');
    ui.submit({technique:'HPLC',trace:'min;signal\n0;0\n1;0\n2;4\n3;0\n4;0',minimum:'1',baseline:'zero',deadTime:'1'});
    assert.equal(ui.ids.get('dialogTitle').textContent,'Résultats chromatographiques');
    assert.equal(ui.ids.get('dialogBody').querySelectorAll('svg').length,1);
    const row=ui.ids.get('dialogBody').querySelector('tbody').querySelector('tr');
    assert.deepEqual(row.querySelectorAll('td').slice(0,5).map(x=>x.textContent),['2','4','4','1','1']);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('the offline polygon command selects a fragment and Alt-drag copies its graph before fusion',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-editing-'));
  try {
    const file=path.join(directory,'app.html');
    const bundler=fileURLToPath(new URL('../scripts/offline.py',import.meta.url));
    assert.equal(spawnSync('python3',[bundler,file],{encoding:'utf8'}).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8'),{version:1,title:'V19',atoms:[
      {id:'a',el:'C',x:0,y:0,charge:0},{id:'b',el:'C',x:50,y:0,charge:0},{id:'z',el:'O',x:90,y:70,charge:0}],
      bonds:[{id:'ab',a:'a',b:'b',order:1,stereo:''}],items:[]});
    const stage=ui.ids.get('stage');
    ui.menu('Édition','Sélection','Sélection polygonale');
    const [tx,ty,k]=ui.ids.get('view').getAttribute('transform').match(/-?[0-9.]+/g).map(Number);
    const event=(type,target,x,y,shift=false,alt=false)=>ui.pointer(type,target,tx+x*k,ty+y*k,shift,alt);
    for(const [x,y] of [[-15,-15],[65,-15],[65,15],[-15,15]]) {
      event('pointerdown',stage,x,y);event('pointerup',stage,x,y);
    }
    ui.key('Enter');
    const original=ui.findAtom('a');
    event('pointerdown',original,0,0,false,true);
    event('pointermove',stage,0,28,false,true);
    event('pointerup',stage,0,28,false,true);
    const copied=ui.save();
    assert.equal(copied.atoms.length,5);
    assert.equal(copied.bonds.length,2);
    assert.ok(copied.atoms.slice(3).every(a=>a.y!==0));
    const retained=ui.findAtom('a'),duplicate=ui.findAtom(copied.atoms[3].id);
    event('pointerdown',stage,-80,-80);event('pointerup',stage,-80,-80);
    event('pointerdown',retained,0,0);event('pointerup',retained,0,0);
    event('pointerdown',duplicate,0,copied.atoms[3].y,true);
    event('pointerup',duplicate,0,copied.atoms[3].y,true);
    ui.menu('Modifier','Géométrie','Fusionner deux atomes');
    const merged=ui.save();
    assert.equal(merged.atoms.length,4);
    assert.equal(merged.bonds.filter(b=>b.a==='a'||b.b==='a').length,2);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('the offline photo workflow projects clicks and inserts a grouped image and annotations',async()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-photo-'));
  try {
    const file=path.join(directory,'app.html');
    const bundler=fileURLToPath(new URL('../scripts/offline.py',import.meta.url));
    assert.equal(spawnSync('python3',[bundler,file],{encoding:'utf8'}).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8'));
    for(const id of ['migrationPhoto','migrationPreview','migrationDistance','migrationStatus','migrationTable','migrationUndo','migrationCsv']) {
      ui.ids.set(id,Object.assign(new Element(),{isConnected:true}));
    }
    const input=ui.ids.get('migrationPhoto');
    input.files=[{type:'image/png',size:68,sample:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a6qQAAAAASUVORK5CYII='}];
    ui.ids.get('drawMode').click();
    ui.menu('Calculer','Mesurer sur une photo de CCM…');
    await input.onchange();
    const preview=ui.ids.get('migrationPreview');
    const point=(clientX,clientY)=>{
      const svg=preview.querySelector('svg');
      svg.getBoundingClientRect=()=>({left:0,top:0,width:400,height:300});
      svg.onclick({clientX,clientY});
    };
    point(100,250);
    point(100,50);
    point(140,150);
    const distance=ui.ids.get('migrationDistance');distance.value='80';distance.oninput();
    const result=ui.ids.get('migrationTable').querySelectorAll('tr')[1];
    assert.deepEqual(result.querySelectorAll('td').slice(0,4).map(td=>td.textContent),['1','100.00','0.5000','40.00']);
    ui.submit({});
    const items=ui.save().items.slice(-4);
    assert.deepEqual(items.map(i=>i.type==='text'?i.type:i.style),['image','line','ellipse','text']);
    assert.ok(items[0].group&&items.every(i=>i.group===items[0].group));
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('the standalone Montages tab places symbols and reconnects a moved component',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-montages-'));
  try {
    const file=path.join(directory,'app.html');
    const bundler=fileURLToPath(new URL('../scripts/offline.py',import.meta.url));
    assert.equal(spawnSync('python3',[bundler,file],{encoding:'utf8'}).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8'));
    const canvas=ui.ids.get('mountStage');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    ui.ids.get('mountMode').click();
    assert.equal(ui.ids.get('workspace').hidden,true);
    assert.equal(ui.ids.get('mountsWorkspace').hidden,false);
    const button=key=>ui.ids.get('mountSymbols').querySelectorAll('button').find(b=>b.getAttribute('data-mount-choice')===key);
    const p=(target,clientX,clientY)=>({target,clientX,clientY,button:0,pointerId:1,preventDefault(){}});
    button('resistor').click();canvas.onpointerdown(p(canvas,240,240));
    button('capacitor').click();canvas.onpointerdown(p(canvas,317,240));
    const assembly=()=>ui.save().items.find(i=>i.style==='physics').mount;
    assert.equal(assembly().nodes.length,2);
    assert.equal(assembly().links.length,1);
    assert.deepEqual(assembly().nodes.map(n=>n.x),[240,312]);
    ui.ids.get('mountSelect').click();
    const id=assembly().nodes[1].id;
    const target=ui.ids.get('mountScene').querySelectorAll('[data-mount-node]').find(n=>n.getAttribute('data-mount-node')===id);
    canvas.onpointerdown(p(target,312,240));
    canvas.onpointermove(p(canvas,420,288));
    canvas.onpointerup(p(canvas,420,288));
    assert.equal(assembly().nodes[1].x,420);
    assert.equal(assembly().links[0].a.id,id);
    ui.ids.get('drawMode').click();
    assert.equal(ui.ids.get('mountsWorkspace').hidden,true);
    const artifact=ui.ids.get('scene').querySelectorAll('polyline');
    ui.paint();
    assert.ok(artifact.length||ui.ids.get('scene').querySelectorAll('polyline').length);
    ui.ids.get('mountMode').click();
    assert.equal(assembly().links.length,1);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('independent Chemistry and Physics tabs preserve both drafts and select the right library after return',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-disciplines-'));
  try {
    const file=path.join(directory,'app.html');
    const bundler=fileURLToPath(new URL('../scripts/offline.py',import.meta.url));
    assert.equal(spawnSync('python3',[bundler,file],{encoding:'utf8'}).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8'));
    const canvas=ui.ids.get('mountStage');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    const symbols=key=>ui.ids.get('mountSymbols').querySelectorAll('button').find(b=>b.getAttribute('data-mount-choice')===key);
    const place=(key,x,y)=>{
      symbols(key).click();
      canvas.onpointerdown({target:canvas,clientX:x,clientY:y,button:0,pointerId:1,preventDefault(){}});
    };
    ui.ids.get('chemMountMode').click();
    assert.equal(ui.ids.get('chemMountMode').getAttribute('aria-pressed'),'true');
    assert.equal(symbols('resistor'),undefined);
    assert.ok(symbols('chemHplc'));
    place('chemKitasato',240,240);place('chemBuchner',243,166);
    ui.ids.get('mountMode').click();
    assert.equal(ui.ids.get('mountMode').getAttribute('aria-pressed'),'true');
    assert.equal(ui.ids.get('chemMountMode').getAttribute('aria-pressed'),'false');
    assert.equal(symbols('chemHplc'),undefined);
    place('resistor',240,240);
    const [chem,physics]=ui.save().items.filter(i=>i.style==='physics');
    assert.equal(chem.mount.domain,'chemistry');
    assert.equal(chem.mount.nodes.length,2);
    assert.equal(chem.mount.links.length,1);
    assert.equal(physics.mount.nodes[0].key,'resistor');
    assert.ok(physics.x>chem.x2);
    ui.ids.get('chemMountMode').click();
    assert.equal(ui.ids.get('chemMountMode').getAttribute('aria-pressed'),'true');
    assert.ok(symbols('chemKitasato'));
    assert.equal(ui.ids.get('mountScene').querySelectorAll('[data-mount-node]').filter(x=>x.tag==='g').length,2);
    ui.ids.get('structureMode').click();
    assert.equal(ui.ids.get('workspace').hidden,false);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('chemistry assembly moves as one object and the Physics template filter displays an ALI explanation',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-assemblage-'));
  try {
    const file=path.join(directory,'app.html');
    const bundler=fileURLToPath(new URL('../scripts/offline.py',import.meta.url));
    assert.equal(spawnSync('python3',[bundler,file],{encoding:'utf8'}).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8'));
    const canvas=ui.ids.get('mountStage');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    ui.ids.get('chemMountMode').click();
    const search=ui.ids.get('mountTemplateSearch');
    search.value='Ballon bicol et deux embouts';search.oninput();
    assert.match(ui.ids.get('mountTemplateDetails').querySelector('h3').textContent,/Ballon bicol/);
    ui.ids.get('mountUseTemplate').click();
    const mounted=()=>ui.save().items.find(i=>i.mount?.domain==='chemistry').mount;
    const before=mounted(),ball=before.nodes.find(n=>n.key==='chemTwoNeck');
    assert.equal(before.links.filter(l=>l.rigid).length,2);
    const target=ui.ids.get('mountScene').querySelectorAll('[data-mount-node]').find(n=>n.tag==='g'&&n.getAttribute('data-mount-node')===ball.id);
    const p=(target,clientX,clientY)=>({target,clientX,clientY,button:0,pointerId:1,preventDefault(){}});
    canvas.onpointerdown(p(target,470,310));
    canvas.onpointermove(p(canvas,520,362));
    canvas.onpointerup(p(canvas,520,362));
    const after=mounted();
    const movedBall=after.nodes.find(n=>n.id===ball.id);
    const dx=movedBall.x-ball.x,dy=movedBall.y-ball.y;
    assert.ok(dx||dy);
    after.nodes.forEach((n,i)=>{
      const fixed=['chemBenchStand','chemBenchClamp'].includes(n.key);
      assert.deepEqual([n.x-before.nodes[i].x,n.y-before.nodes[i].y],fixed?[0,0]:[dx,dy]);
    });
    ui.ids.get('mountDetach').click();
    assert.equal(mounted().links.length,2);
    ui.submit({fitting:'0'});
    assert.equal(mounted().links.length,1);
    assert.deepEqual(mounted().links,after.links.filter(l=>![l.a,l.b].some(r=>r.id===ball.id&&r.port===0)));
    ui.ids.get('undo').click();ui.paint();
    assert.deepEqual(mounted(),after);
    ui.ids.get('redo').click();ui.paint();
    assert.equal(mounted().links.length,1);
    ui.ids.get('undo').click();ui.paint();
    canvas.onpointerdown(p(target,520,362));canvas.onpointerup(p(canvas,520,362));
    ui.ids.get('mountDetach').click();
    ui.submit({fitting:'all'});
    assert.equal(mounted().links.length,0);
    ui.ids.get('mountMode').click();
    search.value='Schmitt inverseur';search.oninput();
    const fiche=ui.ids.get('mountTemplateDetails');
    assert.match(fiche.querySelector('h3').textContent,/Schmitt inverseur/);
    assert.match(fiche.querySelectorAll('p')[1].textContent,/Vsat/);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('electric workspace edits dipole fields and joins an existing wire through the canvas',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-electric-ui-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8'));
    const byId=id=>ui.ids.get(id),canvas=byId('mountStage');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    const p=(target,clientX,clientY)=>({target,clientX,clientY,button:0,pointerId:1,preventDefault(){}});
    const drawing=()=>ui.save().items.find(i=>i.style==='physics').mount;
    const rendered=()=>byId('mountScene');
    ui.ids.get('mountMode').click();
    const search=byId('mountTemplateSearch');
    search.value='inverseur avec rails';search.oninput();
    byId('mountUseTemplate').click();
    const r=drawing().nodes.find(n=>n.label==='R₁');
    const target=rendered().querySelectorAll('[data-mount-node]').find(n=>n.tag==='g'&&n.getAttribute('data-mount-node')===r.id);
    canvas.onpointerdown(p(target,470,245));canvas.onpointerup(p(target,470,245));
    const set=(id,value)=>{const control=byId(id);control.value=value;control.onchange();};
    set('mountLabel','Rentrée');set('mountValue','12 kΩ');set('mountNote','R de la boîte à décades');set('mountLabelSide','bas');
    const updated=drawing().nodes.find(n=>n.id===r.id);
    assert.deepEqual([updated.label,updated.value,updated.note,updated.labelSide],['Rentrée','12 kΩ','R de la boîte à décades','bas']);
    assert.ok(rendered().querySelectorAll('text').some(n=>n.textContent.includes('Rentrée')&&n.textContent.includes('12 kΩ')));
    const count=drawing().nodes.length;
    const rLink=drawing().links.find(l=>[l.a.id,l.b.id].includes(r.id));
    const trace=()=>rendered().querySelectorAll('[data-mount-link]').find(n=>n.getAttribute('data-mount-link')===rLink.id);
    const points=trace().getAttribute('points').split(' ').map(str=>str.split(',').map(Number));
    const [left,top,w,h]=canvas.getAttribute('viewBox').split(' ').map(Number),scale=Math.min(960/w,600/h);
    const [a,b]=points;
    const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
    const mouseX=(x-left)*scale+(960-w*scale)/2,mouseY=(y-top)*scale+(600-h*scale)/2;
    byId('mountConnect').click();
    canvas.onpointerdown(p(trace(),mouseX,mouseY));
    assert.equal(drawing().nodes.length,count,'le départ en attente reste dans l’aperçu');
    byId('mountSelect').click();
    assert.equal(drawing().nodes.length,count,'annuler le départ préserve le fil original');
    byId('mountJunction').click();
    canvas.onpointerdown(p(trace(),mouseX,mouseY));
    assert.equal(drawing().nodes.length,count+1);
    byId('mountCircuitCheck').click();
    assert.match(byId('mountCircuitReport').textContent,/réseaux câblés/);
    byId('mountMechanics').click();
    assert.equal(rendered().querySelectorAll('[data-mount-node]').length,0);
    byId('mountElectrical').click();
    assert.ok(rendered().querySelectorAll('[data-mount-node]').length);
    byId('mountMechanics').click();
    assert.equal(byId('mountCircuitCheck').hidden,true);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('structure text and atom lettering stay in Structure and reopen after saving',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-structure-text-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const html=fs.readFileSync(file,'utf8');
    const ui=createHarness(html,{version:1,title:'Acétaldéhyde',atoms:[
      {id:'a',el:'C',x:0,y:0,charge:0},{id:'b',el:'O',x:54,y:0,charge:0}
    ],bonds:[{id:'ab',a:'a',b:'b',order:2,stereo:''}],items:[]});
    const tap=(target,x,y)=>{
      ui.pointer('pointerdown',target,x,y);
      ui.pointer('pointerup',target,x,y);
    };
    ui.ids.get('structureAtomLabel').click();
    tap(ui.findAtom('a'),200,200);
    ui.submit({label:'Cα'});
    const carbon=ui.save().atoms[0];
    assert.equal(carbon.displayLabel,'Cα');
    assert.equal(carbon.el,'C');
    assert.equal(ui.save().bonds[0].order,2);
    assert.ok(ui.findAtom('a').querySelectorAll('text').some(n=>n.textContent==='Cα'));
    ui.ids.get('structureText').click();
    assert.equal(ui.ids.get('structureMode').getAttribute('aria-pressed'),'true');
    const stage=ui.ids.get('stage');
    tap(stage,230,260);
    ui.submit({text:'Produit attendu\nMilieu aqueux',font:'Georgia',size:'18',italic:'on',underline:'on'});
    const saved=ui.save(),note=saved.items.find(i=>i.type==='text');
    assert.deepEqual([note.text,note.font,note.textSize,note.italic,note.underline],['Produit attendu\nMilieu aqueux','Georgia',18,true,true]);
    const reopened=createHarness(html,saved);
    assert.ok(reopened.findAtom('a').querySelectorAll('text').some(n=>n.textContent==='Cα'));
    assert.equal(reopened.findAtom(note.id).querySelectorAll('text').length,2);
    assert.equal(reopened.findAtom(note.id).querySelector('text').getAttribute('font-style'),'italic');
    ui.ids.get('structureText').click();
    tap(ui.findAtom(note.id),230,260);
    ui.submit({text:'Produit corrigé',font:'Arial',size:'15',bold:'on'});
    assert.equal(ui.save().items.filter(i=>i.type==='text').length,1);
    assert.equal(ui.save().items.find(i=>i.id===note.id).text,'Produit corrigé');
    ui.ids.get('structureAtomLabel').click();
    tap(ui.findAtom('a'),200,200);
    ui.submit({label:''});
    assert.equal(ui.save().atoms[0].displayLabel,undefined);
    assert.equal(ui.save().atoms[0].el,'C');
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('schematics offer symbolic analysis and multiple labelled anchors from the normal toolbar',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-symbolic-ui-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8')),id=name=>ui.ids.get(name),canvas=id('mountStage');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    id('mountMode').click();
    const search=id('mountTemplateSearch');
    search.value='Filtre RC passe-bas, sortie sur C';search.oninput();
    id('mountUseTemplate').click();
    id('mountSolveCircuit').click();
    assert.match(id('dialogBody').querySelector('pre').textContent,/uₑ \/ \(p·R₁·C₂ \+ 1\)/);
    assert.ok(ui.save().items[0].mount.numbered);
    id('dialog').close();
    const resistor=ui.save().items[0].mount.nodes.find(n=>n.key==='resistor'),find=()=>id('mountScene')
      .querySelectorAll('[data-mount-node]').find(n=>n.tag==='g'&&n.getAttribute('data-mount-node')===resistor.id);
    const [left,top,w,h]=canvas.getAttribute('viewBox').split(' ').map(Number),scale=Math.min(960/w,600/h);
    const add=(dx,dy,text,side)=>{
      const x=(resistor.x+dx-left)*scale+(960-w*scale)/2,y=(resistor.y+dy-top)*scale+(600-h*scale)/2;
      canvas.onpointerdown({target:find(),clientX:x,clientY:y,button:0,pointerId:1});
      ui.submit({text,side});
    };
    id('mountCallout').click();
    add(-8,-3,'Résistance','left');
    add(4,4,'1^{2} et 1_{2}','right');
    const stored=ui.save().items[0].mount.nodes.find(n=>n.id===resistor.id).callouts;
    assert.equal(stored.length,2);
    assert.notEqual(stored[0].x,stored[1].x);
    assert.ok(id('mountScene').querySelectorAll('text').some(n=>n.textContent==='1² et 1₂'));
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('a selected arc can become an arrow without changing its control point',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-arrow-ui-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const points=[[0,0],[56,-55],[100,0]],ui=createHarness(fs.readFileSync(file,'utf8'),{
      version:1,title:'Arc',atoms:[],bonds:[],items:[{id:'arc',type:'shape',style:'arc',x:0,y:0,x2:100,y2:0,points}]
    });
    ui.ids.get('drawMode').click();
    ui.ids.get('drawRail').querySelectorAll('button').find(b=>b.getAttribute('data-draw-shape')==='arc').click();
    const shape=ui.findAtom('arc');
    ui.pointer('pointerdown',shape,300,240);
    ui.pointer('pointerup',shape,300,240);
    const menu=ui.ids.get('pathArrows');
    assert.equal(menu.hidden,false);
    menu.querySelectorAll('button').find(b=>b.getAttribute('data-path-arrow')==='filled').click();
    ui.paint();
    assert.equal(ui.save().items[0].pathArrow,'filled');
    assert.equal(ui.findAtom('arc').querySelectorAll('polygon').length,1);
    ui.pointer('pointerdown',ui.findAtom('arc'),300,240);
    ui.pointer('pointerup',ui.findAtom('arc'),300,240);
    menu.querySelectorAll('button').find(b=>b.getAttribute('data-path-arrow')==='custom').click();
    ui.submit({tip0:'full',tip1:'full',tip2:'none'});
    ui.paint();
    assert.deepEqual(ui.save().items[0].tips,['full','full','none']);
    assert.equal(ui.findAtom('arc').querySelectorAll('polygon').length,2);
    assert.deepEqual(ui.save().items[0].points,points);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('optics draws a distinct axis and an oriented ray and edits a lens from its vergence',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-optics-ui-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8')),id=name=>ui.ids.get(name),canvas=id('mountStage');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    id('mountMode').click();id('mountOptics').click();
    const down=(target,x,y)=>canvas.onpointerdown({target,clientX:x,clientY:y,button:0,pointerId:1});
    id('mountAxis').click();down(canvas,130,245);down(canvas,650,245);
    id('mountRay').click();down(canvas,170,170);down(canvas,625,224);
    const mounted=()=>ui.save().items[0].mount;
    const axis=mounted().links.find(l=>!l.ray),ray=mounted().links.find(l=>l.ray);
    assert.ok(axis&&ray);
    assert.ok(mounted().nodes.some(n=>n.id===axis.a.id&&n.key==='opticalAxisPoint'));
    assert.ok(mounted().nodes.some(n=>n.id===ray.b.id&&n.key==='opticalRayPoint'));
    assert.ok(id('mountScene').querySelectorAll('polyline').some(p=>p.getAttribute('stroke-dasharray')));
    const palette=id('mountSymbols');
    palette.querySelectorAll('button').find(b=>b.getAttribute('data-mount-choice')==='converge').click();
    down(canvas,383,250);
    assert.equal(id('mountOpticalProperties').hidden,false);
    id('mountOpticalProperties').click();ui.submit({vergence:'−4'});
    const lens=mounted().nodes.find(n=>n.key==='diverge');
    assert.equal(lens.optics.focal,-250);
    assert.ok(id('mountScene').querySelectorAll('text').some(n=>n.textContent.includes('C = -4 D')));
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('workspace menus and inspectors follow the active tab and physical disciplines keep independent drafts',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-workspaces-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8')),id=name=>ui.ids.get(name);
    const checkMenus=()=>assert.deepEqual(id('menus').children.map(row=>row.firstElementChild.textContent),
      ['Fichier','Édition','Affichage','Insérer','Modifier','Calculer','Pages','Aide']);
    const templates=()=>id('mountTemplate').querySelectorAll('option').map(n=>n.textContent);
    const symbols=()=>id('mountSymbols').querySelectorAll('[data-mount-choice]').map(button=>button.getAttribute('data-mount-choice'));
    assert.equal(id('chemistryMode').getAttribute('aria-pressed'),'true');
    assert.equal(id('chemistryModules').hidden,false);
    assert.equal(id('mountScope').hidden,true);
    assert.ok(!id('mountGeneral'));
    checkMenus();
    assert.equal(id('stereoTools').hidden,false);
    id('drawMode').click();ui.paint();
    checkMenus();
    assert.equal(id('analysis').hidden,true);
    assert.equal(id('drawInspector').hidden,false);
    assert.equal(id('stereoTools').hidden,true);
    assert.equal(id('representationBadge').hidden,true);
    ui.key('o');ui.key('a');
    assert.equal(id('drawMode').getAttribute('aria-pressed'),'true');
    id('chemMountMode').click();ui.paint();
    checkMenus();
    assert.equal(id('commands').hidden,true);
    assert.equal(id('panel').hidden,true);
    assert.equal(id('mountScope').hidden,true);
    const part=id('mountTemplateSearch');
    id('mountMode').click();
    assert.equal(id('chemistryModules').hidden,true);
    assert.equal(id('mountScope').hidden,false);
    assert.ok(symbols().includes('resistor'));
    assert.ok(!symbols().includes('converge'));
    const category=id('mountFamily');
    category.value='Sources et actionneurs';category.onchange();
    assert.ok(symbols().includes('battery'));
    assert.ok(!symbols().includes('resistor'));
    checkMenus();
    part.value='Filtre RC passe-bas';part.oninput();
    id('mountUseTemplate').click();
    const groups=[
      ['mountOptics','optics','Lunette afocale'],
      ['mountMechanics','mechanics','Machine d’Atwood'],
      ['mountThermal','thermal','Refroidissement de Newton'],
      ['mountFluids','fluids','Boucle hydraulique'],
      ['mountWaves','waves','Tube de Kundt'],
      ['mountMagnetism','magnetism','Induction et spire'],
      ['mountMeasurements','measurements','Chaîne de traitement']
    ];
    for(const [button,subject,example] of groups) {
      id(button).click();
      assert.equal(id(button).getAttribute('aria-pressed'),'true');
      assert.ok(templates().includes(example),example);
      assert.ok(templates().every(t=>!t.includes('Filtre RC')),subject);
      assert.equal(id('mountScene').querySelectorAll('[data-mount-node]').length,0);
      assert.equal(id('mountNumberNodes').hidden,true);
      if(subject==='optics') {
        assert.ok(symbols().includes('converge'));
        assert.ok(!symbols().includes('resistor'));
        const search=id('mountSearch');
        search.value='miroirs';search.oninput();
        assert.ok(symbols().includes('mirror'));
        assert.ok(!symbols().includes('laser'));
        checkMenus();
        id('mountUseTemplate').click();
      }
    }
    const diagrams=ui.save().items.filter(item=>item.style==='physics');
    assert.deepEqual(diagrams.map(item=>item.mount.subject),['electric','optics']);
    id('mountOptics').click();
    assert.ok(id('mountScene').querySelectorAll('[data-mount-node]').length);
    id('chemistryMode').click();ui.paint();
    assert.equal(id('chemMountMode').getAttribute('aria-pressed'),'true');
    assert.equal(id('chemistryModules').hidden,false);
    assert.equal(id('mountScope').hidden,true);
    id('structureMode').click();ui.paint();
    checkMenus();
    assert.equal(id('analysis').hidden,false);
    assert.equal(id('drawInspector').hidden,true);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('a drawn rectangle rotates by typed angle and by dragging its circular handle',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-rotate-ui-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8'),{
      version:1,title:'Rectangle',atoms:[],bonds:[],items:[{id:'rect',type:'shape',style:'rectangle',x:0,y:0,x2:130,y2:60}]
    });
    ui.ids.get('drawMode').click();ui.paint();
    const shape=ui.findAtom('rect');
    ui.pointer('pointerdown',shape,420,310);ui.pointer('pointerup',shape,420,310);
    ui.menu('Modifier','Rotation et symétrie','Rotation…');ui.submit({angle:'30'});
    const saved=()=>ui.save().items[0];
    assert.equal(saved().rotation,30);
    assert.ok(ui.findAtom('rect').getAttribute('transform').startsWith('rotate(30'));
    const grip=ui.ids.get('overlay').querySelector('[data-rotation-handle]'),stage=ui.ids.get('stage');
    const [tx,ty,k]=ui.ids.get('view').getAttribute('transform').match(/-?[0-9.]+/g).map(Number);
    const [x,y]=['cx','cy'].map(key=>Number(grip.getAttribute(key)));
    const radius=30-y;
    ui.pointer('pointerdown',grip,tx+x*k,ty+y*k);
    ui.pointer('pointermove',stage,tx+(65+radius)*k,ty+30*k);
    ui.pointer('pointerup',stage,tx+(65+radius)*k,ty+30*k);
    assert.ok(Math.abs(saved().rotation-120)<1e-9);
    assert.equal(saved().x2-saved().x,130);
    assert.equal(saved().y2-saved().y,60);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});


test('legacy mixed physics drawings remain selectable alongside the native drawing',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-legacy-physics-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const item=(id,subject,keys)=>({id,type:'shape',style:'physics',x:0,y:0,x2:200,y2:100,
      mount:{domain:'physics',subject,nodes:keys.map((key,i)=>({id:id+'-'+i,key,x:i*48,y:0,turn:0,label:''})),links:[]}});
    const ui=createHarness(fs.readFileSync(file,'utf8'),{version:1,title:'Montages importés',atoms:[],bonds:[],items:[
      item('native','optics',['mirror']),item('mixed','general',['laser','converge','resistor','node','spring'])
    ]});
    const id=name=>ui.ids.get(name);
    id('mountMode').click();id('mountOptics').click();
    assert.equal(id('mountDrawingRow').hidden,false);
    assert.equal(id('mountDrawing').value,'native');
    id('mountDrawing').value='mixed';id('mountDrawing').onchange();
    const nodes=id('mountScene').querySelectorAll('[data-mount-node]');
    assert.equal(new Set(nodes.map(node=>node.getAttribute('data-mount-node'))).size,5);
    assert.equal(id('mountDrawing').value,'mixed');
    id('mountElectrical').click();
    assert.equal(id('mountDrawingRow').hidden,true);
    id('mountOptics').click();
    assert.equal(id('mountDrawing').value,'mixed');
    assert.deepEqual(ui.save().items.map(i=>i.mount.subject),['optics','general']);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('optical studies can be added, edited, combined with another discipline and reopened offline',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-offline-optics-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const html=fs.readFileSync(file,'utf8'),ui=createHarness(html);
    const id=name=>ui.ids.get(name);
    id('mountMode').click();
    const search=id('mountTemplateSearch');search.value='Filtre RC passe-bas';search.oninput();
    id('mountUseTemplate').click();
    id('mountOptics').click();
    assert.equal(id('opticalTools').hidden,false);
    id('opticsStudyType').value='train';
    id('opticsStudyAdd').click();
    assert.match(id('dialogTitle').textContent,/Trains d’ondes/);
    ui.submit({duration:'40',period:'5',delay:'16',phase:'0',envelope:'gaussienne'});
    assert.equal(id('opticsStudyEdit').disabled,false);
    assert.ok(id('mountScene').querySelectorAll('text').some(n=>n.textContent==='Somme'));
    id('opticsStudyEdit').click();
    ui.submit({duration:'55',period:'5',delay:'27',phase:'45',envelope:'gaussienne'});
    id('opticsStudyResult').click();
    assert.match(id('dialogBody').innerHTML,/Recouvrement à mi-hauteur/);
    const doc=ui.save();
    const optics=doc.items.find(i=>i.mount?.subject==='optics');
    assert.equal(optics.mount.nodes[0].study.params.delay,'27');
    assert.ok(doc.items.some(i=>i.mount?.subject==='electric'));
    const reopened=createHarness(html,doc);
    reopened.ids.get('mountMode').click();reopened.ids.get('mountOptics').click();
    assert.ok(reopened.ids.get('mountScene').querySelectorAll('text').some(n=>n.textContent==='Temps (fs)'));
    assert.equal(reopened.save().items.find(i=>i.mount?.subject==='optics').mount.nodes[0].study.params.delay,'27');
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('chemistry arrowheads clear atom labels without changing anchors or free arrows',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-arrow-gap-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8'),{version:1,title:'Flèches',atoms:[
      {id:'oxygen',el:'O',x:0,y:0,charge:0},{id:'nitrogen',el:'N',x:70,y:0,charge:0}
    ],bonds:[],items:[
      {id:'curved-arrow',type:'arrow',style:'curved',x:0,y:0,x2:70,y2:0,curve:.55,startRef:{kind:'atom',id:'oxygen'},endRef:{kind:'atom',id:'nitrogen'}},
      {id:'free-arrow',type:'arrow',style:'forward',x:0,y:85,x2:70,y2:85}
    ]});
    const rendered=id=>ui.ids.get('scene').querySelectorAll('[data-id]').find(el=>el.dataset.id===id);
    const trajectory=rendered('curved-arrow').querySelector('path').getAttribute('d');
    const [xStart,yStart,,,xEnd,yEnd]=trajectory.match(/[-+\d.]+(?:e[+-]?\d+)?/gi).map(Number);
    assert.ok(Math.hypot(xStart,yStart)>12);
    assert.ok(Math.hypot(xEnd-70,yEnd)>12);
    assert.equal(rendered('free-arrow').querySelector('line').getAttribute('x2'),'70');
    const saved=ui.save().items.find(i=>i.id==='curved-arrow');
    assert.deepEqual([saved.startRef.id,saved.endRef.id,saved.x,saved.x2],['oxygen','nitrogen',0,70]);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('clean view removes editor handles and preserves real junctions, labels and circuit content',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-clean-view-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const html=fs.readFileSync(file,'utf8'),ui=createHarness(html);
    const id=name=>ui.ids.get(name);
    id('mountMode').click();
    const search=id('mountTemplateSearch');search.value='Filtre RC passe-bas';search.oninput();
    id('mountUseTemplate').click();
    const scene=id('mountScene'),before=ui.save().items.find(i=>i.mount?.subject==='electric').mount;
    assert.ok(scene.querySelectorAll('[data-mount-port]').length>0);
    const texts=()=>scene.querySelectorAll('text').map(n=>n.textContent);
    const visibleLabels=texts();
    id('cleanView').click();ui.paint();
    assert.equal(id('cleanView').getAttribute('aria-pressed'),'true');
    assert.equal(scene.querySelectorAll('[data-mount-port]').length,0);
    assert.equal(scene.querySelectorAll('[data-mount-rotate]').length,0);
    assert.deepEqual(texts(),visibleLabels);
    assert.deepEqual(ui.save().items.find(i=>i.mount?.subject==='electric').mount,before);
    id('cleanView').click();ui.paint();
    assert.ok(scene.querySelectorAll('[data-mount-port]').length>0);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('chemistry has gray hover silhouettes and one lone-pair tool that cycles',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-pairs-cycle-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8'),{version:1,title:'Eau',atoms:[{id:'o',el:'O',x:0,y:0,charge:0}],bonds:[],items:[]});
    const stage=ui.ids.get('stage');
    ui.pointer('pointermove',stage,330,260);
    assert.ok(ui.ids.get('overlay').querySelector('[data-placement-preview]'));
    assert.equal(ui.findAtom('o').querySelectorAll('[data-electrons]').length,2);
    ui.key('l');
    assert.equal(ui.ids.get('options').querySelectorAll('button').length,0);
    const counts=[];
    for(let i=0;i<7;i++) {
      const o=ui.findAtom('o');
      ui.pointer('pointerdown',o,150,160);ui.pointer('pointerup',o,150,160);
      counts.push(ui.findAtom('o').querySelectorAll('[data-electrons]').length);
    }
    assert.deepEqual(counts,[3,4,5,6,0,1,2]);
    assert.equal(ui.save().atoms[0].lonePairs,null);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('the optics stage supports a pointer resize and drag and inserts linked diffraction figures',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-resize-mount-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8')),id=name=>ui.ids.get(name),canvas=id('mountStage');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    id('mountMode').click();id('mountOptics').click();
    const pointer=(type,target,x,y)=>canvas['onpointer'+type]({target,clientX:x,clientY:y,button:0,pointerId:1,altKey:true});
    const scene=id('mountScene');
    id('mountSymbols').querySelectorAll('button').find(b=>b.getAttribute('data-mount-choice')==='converge').click();
    pointer('move',canvas,375,235);
    assert.ok(scene.querySelector('[data-mount-ghost]'));
    pointer('down',canvas,375,235);
    const handles=scene.querySelectorAll('[data-mount-resize]');
    assert.equal(handles.length,4);
    const corner=handles.find(n=>n.getAttribute('data-mount-resize')==='se');
    const x=Number(corner.getAttribute('x'))+5,y=Number(corner.getAttribute('y'))+5;
    pointer('down',corner,x,y);pointer('move',canvas,x+49,y+52);pointer('up',canvas,x+49,y+52);
    const node=()=>ui.save().items[0].mount.nodes.find(n=>n.key==='converge');
    const larger=node();
    assert.ok(larger.scale>1.3);
    const marker=scene.querySelectorAll('[data-mount-node]').find(n=>n.tag==='g'&&n.getAttribute('data-mount-node')===larger.id);
    pointer('down',marker,larger.x,larger.y);
    pointer('move',canvas,larger.x+70,larger.y+20);pointer('up',canvas,larger.x+70,larger.y+20);
    assert.equal(node().x,larger.x+70);
    assert.equal(node().y,larger.y+20);
    const search=id('mountTemplateSearch');search.value='Diffraction par une fente';search.oninput();
    id('mountUseTemplate').click();
    const text=()=>scene.querySelectorAll('text').map(t=>t.textContent).join(' ');
    assert.match(text(),/Largeur centrale paraxiale : 10 mm/);
    assert.match(text(),/Écran · contraste renforcé/);
    id('mountDiffraction').click();
    ui.submit({lambda:'500',a:'200',D:'1'});
    assert.equal(ui.save().items[0].mount.nodes.find(n=>n.key==='slit').optics.width,200);
    assert.match(text(),/Largeur centrale paraxiale : 5 mm/);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('parallel beam tool places a band of editable simulated rays',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-parallel-beam-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8')),id=name=>ui.ids.get(name),canvas=id('mountStage');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    id('mountMode').click();id('mountOptics').click();id('mountBeam').click();
    for(const x of [100,250]) canvas.onpointerdown({target:canvas,clientX:x,clientY:200,button:0,pointerId:1,altKey:true});
    assert.equal(id('dialogTitle').textContent,'Faisceau parallèle');
    ui.submit({count:'5',width:'40',simulate:'on'});
    const assembly=ui.save().items[0].mount;
    assert.equal(assembly.links.length,5);
    assert.ok(assembly.links.every(link=>link.simulated&&link.ray));
    const starts=assembly.links.map(l=>assembly.nodes.find(n=>n.id===l.a.id));
    assert.deepEqual(starts.map(n=>n.y),[180,190,200,210,220]);
    id('mountOpticConnection').click();
    assert.match(id('dialogBody').innerHTML,/Somme|Fin du tracé/);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('mechanics creates an anchored spring and edits a curved arrow with the middle handle',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-mechanics-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8')),id=name=>ui.ids.get(name),canvas=id('mountStage');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    id('mountMode').click();id('mountMechanics').click();
    const scene=id('mountScene');
    function pointer(type,target,x,y) {
      canvas['onpointer'+type]({target,clientX:x,clientY:y,button:0,pointerId:1,altKey:true});
    }
    const palette=id('mountSymbols'),family=id('mountFamily');
    const block=()=>palette.querySelectorAll('[data-mount-choice]').find(b=>b.getAttribute('data-mount-choice')==='block');
    const star=()=>palette.querySelectorAll('[data-mount-favorite]').find(b=>b.getAttribute('data-mount-favorite')==='block');
    star().click();
    family.value='Favoris';family.onchange();
    assert.equal(star().getAttribute('aria-pressed'),'true');
    block().click();pointer('down',canvas,180,250);
    family.value='Récents';family.onchange();
    assert.ok(block());
    star().click();
    family.value='Favoris';family.onchange();
    assert.equal(block(),undefined);
    family.value='Récents';family.onchange();
    block().click();pointer('down',canvas,380,250);
    id('mountConnect').click();
    const model=()=>ui.save().items[0].mount;
    const target=(node,port)=>scene.querySelectorAll('[data-mount-port]').find(e=>
      e.getAttribute('data-mount-node')===node.id&&e.getAttribute('data-mount-port')===String(port));
    const [a,b]=model().nodes;
    pointer('down',target(a,10),202,250);pointer('down',target(b,9),358,250);
    assert.equal(id('dialogTitle').textContent,'Liaison mécanique');
    ui.submit({style:'spring',label:'L_{0}',coils:'6',amp:'8'});
    assert.deepEqual(model().links.map(l=>l.mechanical),[{style:'spring',label:'L_{0}',coils:6,amplitude:8}]);
    id('mountMechanicalConnection').click();
    ui.submit({style:'arc',label:'F_{A/B}',curve:'.3',reverse:'on'});
    assert.equal(model().links[0].a.id,b.id);
    assert.ok(scene.querySelectorAll('text').some(node=>node.textContent==='A/B'));
    const originalCurve=model().links[0].mechanical.curve;
    const control=scene.querySelector('[data-mechanical-curve]');
    assert.ok(control);
    const x=Number(control.getAttribute('cx')),y=Number(control.getAttribute('cy'));
    pointer('down',control,x,y);pointer('move',canvas,x,y-25);pointer('up',canvas,x,y-25);
    assert.ok(Math.abs(model().links[0].mechanical.curve-originalCurve)>.02);
    id('mountMechanicalConnection').click();
    ui.submit({style:'trajectory',label:'Trajectoire',curve:'.45',reverse:'on'});
    assert.equal(model().links[0].mechanical.curve,-.45);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('the Frenet model slides on its curve, can be edited in the dialog and follows dependency deletion',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-frenet-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8')),id=name=>ui.ids.get(name),canvas=id('mountStage');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    id('mountMode').click();id('mountMechanics').click();
    const search=id('mountTemplateSearch');search.value='Repère de Frenet';search.oninput();
    id('mountUseTemplate').click();
    const scene=id('mountScene'),model=()=>ui.save().items[0].mount;
    const guide=model().guides[0],marker=scene.querySelector('[data-guide-point]');
    assert.equal(guide.t,.55);
    assert.ok(marker);
    function pointer(type,target,x,y) {
      canvas['onpointer'+type]({target,clientX:x,clientY:y,button:0,pointerId:1,altKey:true});
    }
    const [left,top,w,h]=canvas.getAttribute('viewBox').split(' ').map(Number);
    const scale=Math.min(960/w,600/h);
    const screen=(x,y)=>[(x-left)*scale+(960-w*scale)/2,(y-top)*scale+(600-h*scale)/2];
    pointer('down',marker,...screen(Number(marker.getAttribute('cx')),Number(marker.getAttribute('cy'))));
    pointer('move',canvas,...screen(392,250));pointer('up',canvas,...screen(392,250));
    assert.ok(model().guides[0].t>.8);
    id('mountMechanicalGuide').click();
    assert.equal(id('dialogTitle').textContent,'Repère de Frenet');
    ui.submit({ref0:guide.refs[0],percent:'35',circle:'on'});
    assert.equal(model().guides[0].t,.35);
    const trace=scene.querySelectorAll('[data-mount-link]').find(el=>el.getAttribute('data-mount-link')===guide.refs[0]);
    pointer('down',trace,...screen(220,210));
    id('mountDelete').click();
    assert.equal(model().links.length,0,id('statusText').textContent);
    assert.equal(model().guides,undefined);
    assert.equal(scene.querySelector('[data-guide-point]'),null);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('the mechanics dialog builds an independent polar frame from placed points',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-polar-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8')),id=name=>ui.ids.get(name),canvas=id('mountStage');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    id('mountMode').click();id('mountMechanics').click();
    for(const x of [180,380]) {
      id('mountSymbols').querySelectorAll('button').find(b=>b.getAttribute('data-mount-choice')==='mechanicalPoint').click();
      canvas.onpointerdown({target:canvas,clientX:x,clientY:250,button:0,pointerId:1,altKey:true});
    }
    const model=()=>ui.save().items[0].mount;
    const [o,m]=model().nodes;
    id('mountMechanicalGuide').click();
    ui.submit({type:'polar'});
    assert.equal(id('dialogTitle').textContent,'Repère polaire');
    ui.submit({ref0:o.id,ref1:m.id});
    assert.deepEqual(model().guides[0].refs,[o.id,m.id]);
    const scene=id('mountScene');
    const before=scene.querySelector('[data-mount-guide]').querySelector('line');
    assert.equal(before.getAttribute('y2'),'250');
    assert.equal(scene.querySelector('[data-mount-port]'),null);
    const object=scene.querySelectorAll('[data-mount-node]').find(el=>el.getAttribute('data-mount-node')===m.id);
    function pointer(type,target,x,y) {
      canvas['onpointer'+type]({target,clientX:x,clientY:y,button:0,pointerId:1,altKey:true});
    }
    pointer('down',object,380,250);pointer('move',canvas,380,190);pointer('up',canvas,380,190);
    assert.equal(model().nodes.find(n=>n.id===m.id).y,190);
    const after=scene.querySelector('[data-mount-guide]').querySelector('line');
    assert.equal(after.getAttribute('y2'),'190');
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('a spherical model edits the angular convention and moves M vertically without moving H',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-spatial-mechanics-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8')),id=name=>ui.ids.get(name),canvas=id('mountStage');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    id('mountMode').click();id('mountMechanics').click();
    const search=id('mountTemplateSearch');search.value='Repère sphérique';search.oninput();
    id('mountUseTemplate').click();
    const scene=id('mountScene'),model=()=>ui.save().items[0].mount,guide=model().guides[0];
    const marker=scene.querySelector('[data-guide-height]');
    assert.ok(marker);assert.equal(id('mountTikz').hidden,false);
    const [left,top,w,h]=canvas.getAttribute('viewBox').split(' ').map(Number),scale=Math.min(960/w,600/h);
    const x=(Number(marker.getAttribute('cx'))-left)*scale+(960-w*scale)/2;
    const y=(Number(marker.getAttribute('cy'))-top)*scale+(600-h*scale)/2;
    const pointer=(type,target,newY)=>canvas['onpointer'+type]({target,clientX:x,clientY:newY,button:0,pointerId:1,altKey:true});
    const points=model().nodes;
    pointer('down',marker,y);pointer('move',canvas,y-30*scale);pointer('up',canvas,y-30*scale);
    assert.ok(Math.abs(model().guides[0].height-guide.height-30)<1e-8);
    assert.deepEqual(model().nodes,points);
    id('mountMechanicalGuide').click();
    assert.equal(id('dialogTitle').textContent,'Repère sphérique');
    ui.submit({ref0:guide.refs[0],ref1:guide.refs[1],height:'-35',angularMode:'elevation',topView:'on'});
    assert.deepEqual(model().guides[0],{...guide,height:-35,angularMode:'elevation'});
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('mechanics draws a force by dragging from a visible anchor and edits its free tip and caption',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-direct-force-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8')),id=name=>ui.ids.get(name),canvas=id('mountStage');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    id('mountMode').click();id('mountMechanics').click();
    const scene=id('mountScene'),model=()=>ui.save().items[0].mount;
    const pointer=(type,target,x,y)=>canvas['onpointer'+type]({target,clientX:x,clientY:y,button:0,pointerId:1,altKey:true});
    id('mountSymbols').querySelectorAll('button').find(b=>b.getAttribute('data-mount-choice')==='block').click();
    pointer('down',canvas,240,240);
    const block=model().nodes[0];
    const xField=id('mountInspectX');xField.value='245';xField.onchange();
    assert.equal(model().nodes[0].x,245);
    const chooser=id('mountQuickLink');chooser.value='force';chooser.onchange();
    const start=scene.querySelectorAll('[data-mount-port]').find(e=>e.getAttribute('data-mount-node')===block.id&&e.getAttribute('data-mount-port')==='10');
    assert.ok(start);
    pointer('down',start,267,240);pointer('move',canvas,408,181);pointer('up',canvas,408,181);
    const [force]=model().links;
    assert.equal(force.mechanical.style,'force');
    assert.equal(force.a.port,10);
    assert.deepEqual(model().nodes.find(n=>n.id===force.b.id),{id:force.b.id,key:'mechanicalEnd',x:408,y:181,turn:0,label:''});
    const caption=id('mountInspectLinkLabel');caption.value='F_{T}';caption.onchange({target:caption});
    assert.equal(model().links[0].mechanical.label,'F_{T}');
    const tip=scene.querySelector('[data-mechanical-endpoint]');
    pointer('down',tip,408,181);pointer('move',canvas,375,309);pointer('up',canvas,375,309);
    assert.equal(model().nodes.find(n=>n.id===force.b.id).x,375);
    assert.equal(model().nodes.find(n=>n.id===force.b.id).y,309);
    assert.equal(id('mountMechanicsInspector').hidden,false);
    id('mountOptics').click();
    assert.equal(id('mountMechanicsInspector').hidden,true);
    assert.equal(id('mountQuickLink').hidden,true);
    assert.equal(id('mountModelsPane').hidden,false);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('mechanics selects by rectangle and lasso, moves and duplicates a group, and cycles through overlapping solids',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-area-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8')),id=name=>ui.ids.get(name),canvas=id('mountStage');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    id('mountMode').click();id('mountMechanics').click();
    const scene=id('mountScene'),model=()=>ui.save().items[0].mount;
    const ptr=(type,target,x,y,extra={})=>canvas['onpointer'+type]({target,clientX:x,clientY:y,
      button:0,pointerId:1,altKey:true,...extra});
    const shortcut=key=>canvas.onkeydown({key,ctrlKey:true,preventDefault(){},stopPropagation(){}});
    const symbol=()=>id('mountSymbols').querySelectorAll('button').find(b=>b.getAttribute('data-mount-choice')==='block');
    for(const [x,y] of [[160,240],[350,255],[610,315]]) {symbol().click();ptr('down',canvas,x,y);}
    const byNode=nodeId=>scene.querySelectorAll('[data-mount-node]').find(n=>n.getAttribute('data-mount-node')===nodeId);
    const [a,b,c]=model().nodes;
    id('mountRectangleSelect').click();
    ptr('down',canvas,120,207);ptr('move',canvas,410,298);ptr('up',canvas,410,298);
    assert.equal(id('mountInspectTitle').textContent,'2 éléments');
    ptr('down',byNode(a.id),160,240);ptr('move',canvas,195,280);ptr('up',canvas,195,280);
    assert.deepEqual(model().nodes.map(n=>[n.x,n.y]),[[195,280],[385,295],[610,315]]);
    shortcut('c');shortcut('v');
    assert.equal(model().nodes.length,5);
    assert.deepEqual(model().nodes.slice(-2).map(n=>[n.x,n.y]),[[219,304],[409,319]]);
    id('mountArrangeSelection').click();ui.submit({operation:'centerY'});
    const copies=model().nodes.slice(-2);
    assert.equal(copies[0].y,copies[1].y);
    id('mountLassoSelect').click();
    ptr('down',canvas,586,289);
    for(const [x,y] of [[641,290],[650,345],[582,347]]) ptr('move',canvas,x,y);
    ptr('up',canvas,586,289);
    assert.equal(id('mountSelect').getAttribute('aria-pressed'),'true');
    assert.ok(scene.querySelectorAll('[data-mount-frame]').some(n=>n.getAttribute('data-mount-frame')===c.id));
    ui.setHits([byNode(b.id),byNode(a.id)]);
    ptr('down',byNode(b.id),370,290);
    assert.ok(scene.querySelectorAll('[data-mount-frame]').some(n=>n.getAttribute('data-mount-frame')===b.id));
    ptr('down',byNode(b.id),370,290);
    assert.ok(scene.querySelectorAll('[data-mount-frame]').some(n=>n.getAttribute('data-mount-frame')===a.id));
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('mechanical layers can be created, assigned, renamed, locked and hidden with a clean grid-free preview',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'orbital-layers-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8')),id=name=>ui.ids.get(name),canvas=id('mountStage');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    id('mountMode').click();id('mountMechanics').click();
    id('mountLayersTab').click();id('mountNewLayer').click();ui.submit({name:'Chariot'});
    const scene=id('mountScene'),model=()=>ui.save().items[0].mount;
    const movable=id('mountSymbols').querySelectorAll('button').find(b=>b.getAttribute('data-mount-choice')==='block');
    const ptr=(type,target,x,y)=>canvas['onpointer'+type]({target,clientX:x,clientY:y,button:0,pointerId:1,altKey:true});
    movable.click();ptr('down',canvas,230,240);
    const currentLayer=model().layers[0];
    const assign=id('mountSelectionLayer');assign.value=currentLayer.id;assign.onchange({target:assign});
    assert.equal(model().nodes[0].layer,currentLayer.id);
    id('mountLayersTab').click();
    const row=name=>id('mountLayerList').children.find(r=>r.children[0].textContent===name);
    const click=(name,action)=>row(name).children.find(b=>b.textContent===action).click();
    click('Chariot','Nom');ui.submit({name:'Masses'});
    click('Masses','Figer');
    assert.equal(scene.querySelector('[data-mount-node]'),null);
    assert.equal(model().layers.find(v=>v.name==='Masses').locked,true);
    click('Masses','Ouvrir');
    assert.ok(scene.querySelector('[data-mount-node]'));
    click('Masses','Masquer');
    assert.equal(scene.querySelector('[data-mount-node]'),null);
    assert.equal(model().nodes.length,1);
    click('Masses','Voir');
    assert.ok(scene.querySelector('[data-mount-node]'));
    id('cleanView').click();
    assert.equal(id('mountGridOverlay').style.display,'none');
    assert.equal(scene.querySelector('[data-mount-node]'),null);
    id('cleanView').click();
    assert.equal(id('mountGridOverlay').style.display,'');
    assert.ok(scene.querySelector('[data-mount-node]'));
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('dragging mount ports previews and commits typed links and branches from an existing wire',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'mimosa-port-gestures-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8')),id=name=>ui.ids.get(name);
    const canvas=id('mountStage'),scene=id('mountScene');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    const p=(type,target,x,y)=>canvas['onpointer'+type]({target,clientX:x,clientY:y,button:0,pointerId:1,altKey:true});
    const place=(key,x,y)=>{
      id('mountSymbols').querySelectorAll('[data-mount-choice]').find(b=>b.getAttribute('data-mount-choice')===key).click();
      p('down',canvas,x,y);
    };
    const model=domain=>{
      const drawing=ui.save().items.find(i=>i.mount&&(i.mount.domain??'physics')===domain);
      assert.ok(drawing,'Montage '+domain+' introuvable : '+id('statusText').textContent);
      return drawing.mount;
    };
    const port=(node,index)=>scene.querySelectorAll('[data-mount-port]').find(e=>
      e.getAttribute('data-mount-node')===node.id&&e.getAttribute('data-mount-port')===String(index));
    const coords=element=>['cx','cy'].map(key=>Number(element.getAttribute(key)));
    const from=(node,index)=>{const end=port(node,index);p('down',end,...coords(end));};

    id('mountMode').click();
    const resistor=id('mountSymbols').querySelectorAll('[data-mount-choice]').find(b=>b.getAttribute('data-mount-choice')==='resistor');
    const dataTransfer={types:['application/x-orbital-symbol'],setData(_type,data){this.data=data;},getData(){return this.data;}};
    const paletteDrop={dataTransfer,clientX:180,clientY:220,altKey:true,preventDefault(){}};
    resistor.ondragstart(paletteDrop);canvas.ondragover(paletteDrop);
    assert.ok(scene.querySelector('[data-mount-ghost]'));
    canvas.ondrop(paletteDrop);resistor.ondragend();
    assert.equal(scene.querySelector('[data-mount-ghost]'),null);
    place('resistor',420,220);place('resistor',300,420);
    const [a,b,c]=model('physics').nodes;
    const destination=coords(port(b,0));
    from(a,1);
    p('move',canvas,destination[0]+5,destination[1]+4);
    assert.ok(scene.querySelector('[data-mount-link-target]')?.getAttribute('data-mount-link-target')==='ready');
    assert.equal(model('physics').links.length,0);
    p('up',canvas,destination[0]+5,destination[1]+4);
    const first=model('physics').links[0];
    assert.deepEqual([first.a.id,first.b.id],[a.id,b.id]);

    from(c,0);
    const wire=scene.querySelector('[data-mount-link]');
    p('move',wire,300,220);
    assert.ok(scene.querySelector('[data-mount-link-target]')?.getAttribute('data-mount-link-target')==='ready');
    p('up',wire,300,220);
    const circuit=model('physics');
    const junction=circuit.nodes.find(n=>n.key==='junction');
    assert.ok(junction);
    assert.equal(circuit.links.filter(l=>l.a.id===junction.id||l.b.id===junction.id).length,3);

    from(c,1);p('move',canvas,540,470);p('up',canvas,540,470);
    assert.equal(model('physics').links.length,3);
    from(c,1);p('move',canvas,...coords(port(a,0)));
    canvas.onpointercancel();
    assert.equal(scene.querySelector('[data-mount-link-target]'),null);
    assert.equal(model('physics').links.length,3);

    id('chemMountMode').click();
    place('chemTwoNeck',220,260);place('chemJointNeck',510,170);
    const [ball,adapter]=model('chemistry').nodes;
    from(adapter,1);
    const blocked=coords(port(ball,2));
    p('move',canvas,...blocked);
    assert.ok(scene.querySelector('[data-mount-link-target]')?.getAttribute('data-mount-link-target')==='blocked');
    p('up',canvas,...blocked);
    assert.equal(model('chemistry').links.length,0);
    from(ball,1);
    const matching=coords(port(adapter,1));
    p('move',canvas,...matching);
    assert.ok(scene.querySelector('[data-mount-fit-preview]'));
    assert.equal(model('chemistry').nodes.find(n=>n.id===adapter.id).x,adapter.x);
    p('up',canvas,...matching);
    const lab=model('chemistry');
    assert.equal(lab.links[0].rigid,true);
    assert.notEqual(lab.nodes.find(n=>n.id===adapter.id).x,adapter.x);
    assert.deepEqual(coords(port(ball,1)),coords(port(adapter,1)));

    id('mountMode').click();id('mountOptics').click();
    place('laser',210,250);place('converge',470,250);
    const optics=()=>ui.save().items.find(i=>i.mount?.subject==='optics').mount;
    const [laser,lens]=optics().nodes;
    id('mountConnect').click();
    from(laser,0);
    p('move',canvas,...coords(port(lens,0)));p('up',canvas,...coords(port(lens,0)));
    assert.deepEqual([optics().links[0].a.id,optics().links[0].b.id],[laser.id,lens.id]);

    id('mountMechanics').click();
    place('block',190,250);place('block',440,250);
    const mechanics=()=>ui.save().items.find(i=>i.mount?.subject==='mechanics').mount;
    const [left,right]=mechanics().nodes;
    const quick=id('mountQuickLink');quick.value='spring';quick.onchange();
    from(left,10);
    p('move',canvas,...coords(port(right,9)));p('up',canvas,...coords(port(right,9)));
    assert.equal(mechanics().links[0].mechanical.style,'spring');
    assert.deepEqual([mechanics().links[0].a.id,mechanics().links[0].b.id],[left.id,right.id]);
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('mechanism arrow handles reattach, detach with Alt and undo independently',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'mimosa-arrow-attachments-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const atoms=[['oxygen','O',0,0],['nitrogen','N',90,0],['chlorine','Cl',90,75]].map(([id,el,x,y])=>({id,el,x,y,charge:0}));
    const ui=createHarness(fs.readFileSync(file,'utf8'),{version:1,title:'Ancres',atoms,bonds:[],items:[
      {id:'arrow',type:'arrow',style:'curved',x:0,y:0,x2:90,y2:0,curve:.55,startRef:{kind:'atom',id:'oxygen'},endRef:{kind:'atom',id:'nitrogen'}}
    ]});
    ui.ids.get('drawMode').click();ui.key('v');
    const [tx,ty,k]=ui.ids.get('view').getAttribute('transform').match(/-?[0-9.]+/g).map(Number);
    const screen=(x,y)=>[tx+x*k,ty+y*k];
    const handle=()=>ui.ids.get('overlay').querySelectorAll('[data-arrow-end]').find(el=>el.getAttribute('data-arrow-end')==='end');
    const pointer=(type,target,x,y,alt=false)=>ui.pointer('pointer'+type,target,...screen(x,y),false,alt);
    pointer('down',ui.findAtom('arrow'),40,-14);
    pointer('up',ui.findAtom('arrow'),40,-14);
    assert.ok(handle());
    pointer('down',handle(),90,0);
    pointer('move',ui.findAtom('chlorine'),90,75);
    assert.ok(ui.ids.get('overlay').querySelector('[data-anchor-preview]'));
    ui.key('Escape');
    pointer('up',ui.findAtom('chlorine'),90,75);
    assert.equal(ui.save().items[0].endRef.id,'nitrogen');
    pointer('down',handle(),90,0);
    pointer('move',ui.findAtom('chlorine'),90,75);
    pointer('up',ui.findAtom('chlorine'),90,75);
    assert.equal(ui.save().items[0].endRef.id,'chlorine');
    pointer('down',handle(),90,75);
    pointer('move',ui.findAtom('nitrogen'),90,0,true);
    pointer('up',ui.findAtom('nitrogen'),90,0,true);
    assert.equal(ui.save().items[0].endRef,undefined);
    assert.equal(ui.save().items[0].startRef.id,'oxygen');
    ui.ids.get('undo').click();
    assert.equal(ui.save().items[0].endRef.id,'chlorine');
  } finally { fs.rmSync(directory,{recursive:true,force:true}); }
});

test('mount editing reconnects one endpoint, selects only the connected network and duplicates its wiring',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'mimosa-wiring-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8')),id=name=>ui.ids.get(name);
    const canvas=id('mountStage'),scene=id('mountScene');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    id('mountMode').click();
    const model=()=>ui.save().items.find(i=>i.mount?.subject==='electric').mount;
    const pointer=(type,target,x,y,options={})=>canvas['onpointer'+type]({target,clientX:x,clientY:y,button:0,pointerId:1,...options});
    const key=(key,ctrlKey=false)=>canvas.onkeydown({key,ctrlKey,preventDefault(){},stopPropagation(){}});
    const place=(x,y)=>{
      id('mountSymbols').querySelectorAll('[data-mount-choice]').find(b=>b.getAttribute('data-mount-choice')==='resistor').click();
      pointer('down',canvas,x,y,{altKey:true});
    };
    place(120,200);place(360,200);place(600,300);
    const [a,b,c]=model().nodes;
    const body=node=>scene.querySelectorAll('[data-mount-node]').find(el=>el.tag==='g'&&el.getAttribute('data-mount-node')===node.id);
    pointer('down',body(c),600,300);
    pointer('move',canvas,600,203);
    assert.ok(scene.querySelector('[data-snap-axis]'));
    assert.ok(scene.querySelector('[data-snap-target]'));
    pointer('move',canvas,600,203,{altKey:true});
    assert.equal(scene.querySelector('[data-snap-target]'),null);
    pointer('move',canvas,600,203);
    pointer('up',canvas,600,203,{altKey:true});
    assert.equal(model().nodes[2].y,203);
    assert.equal(model().links.length,0);
    id('undo').click();
    pointer('down',body(c),600,300);
    pointer('move',canvas,600,203);
    key('Escape');
    assert.equal(model().nodes[2].y,300);
    const port=(node,index)=>scene.querySelectorAll('[data-mount-port]').find(el=>
      el.getAttribute('data-mount-node')===node.id&&el.getAttribute('data-mount-port')===String(index));
    pointer('down',port(a,1),156,200);pointer('up',canvas,324,200);
    const original=model().links[0];
    const wire=scene.querySelector('[data-mount-link]');
    pointer('down',wire,250,200);pointer('up',canvas,250,200);
    const end=()=>scene.querySelectorAll('[data-rewire]').find(el=>el.getAttribute('data-rewire')==='b');
    assert.ok(end());
    pointer('down',end(),324,200);pointer('move',canvas,520,490);pointer('up',canvas,520,490);
    assert.deepEqual(model().links[0],original);
    pointer('down',end(),324,200);pointer('move',canvas,564,300);
    key('Escape');pointer('up',canvas,564,300);
    assert.deepEqual(model().links[0],original);
    pointer('down',end(),324,200);pointer('move',canvas,520,490);
    pointer('up',canvas,520,490,{altKey:true});
    assert.equal(model().nodes.at(-1).key,'looseEnd');
    assert.deepEqual(model().links[0].a,original.a);
    pointer('down',end(),520,490);pointer('move',canvas,564,300);pointer('up',canvas,564,300);
    assert.equal(model().nodes.length,3);
    assert.deepEqual(model().links[0],{...original,b:{id:c.id,port:0}});
    id('mountConnected').click();
    assert.equal(scene.querySelectorAll('[data-mount-frame]').length,2);
    key('c',true);key('v',true);
    const next=model();
    assert.equal(next.nodes.length,5);
    assert.equal(new Set(next.nodes.map(n=>n.label)).size,5);
    assert.deepEqual([next.links[1].a.id,next.links[1].b.id],next.nodes.slice(-2).map(n=>n.id));
    assert.ok(!next.links.some(l=>l.a.id===b.id||l.b.id===b.id));
    const before=canvas.getAttribute('viewBox');
    key('f');assert.notEqual(canvas.getAttribute('viewBox'),before);
    id('chemMountMode').click();
    // M30 : une copie venue d’un autre atelier se colle en image
    assert.equal(id('mountPasteSelection').disabled,false);
    id('mountPasteSelection').click();assert.equal(id('dialogTitle').textContent,'Coller en image');id('dialog').close();
    const search=id('mountTemplateSearch');search.value='Ballon bicol et deux embouts';search.oninput();
    id('mountUseTemplate').click();
    const lab=()=>ui.save().items.find(i=>i.mount?.domain==='chemistry').mount;
    const flask=lab().nodes.find(n=>n.key==='chemTwoNeck');
    canvas.ondblclick({target:body(flask),shiftKey:true});
    key('d',true);
    assert.equal(lab().links.filter(l=>l.rigid).length,4);
  } finally {fs.rmSync(directory,{recursive:true,force:true});}
});

test('v46 · groupe électrique, aperçu sans écriture, Échap, Entrée puis une annulation',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mimosa-inspector-'));
  try {
    const file=path.join(dir,'app.html');
    const bundler=fileURLToPath(new URL('../scripts/offline.py',import.meta.url));
    assert.equal(spawnSync('python3',[bundler,file]).status,0);
    const html=fs.readFileSync(file,'utf8'),ui=createHarness(html),id=k=>ui.ids.get(k);
    const canvas=id('mountStage');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    id('mountMode').click();
    const assembly=()=>ui.save().items.find(i=>i.style==='physics').mount;
    const point=(target,clientX,shiftKey=false)=>({target,clientX,clientY:240,button:0,pointerId:1,shiftKey,preventDefault(){}});
    for(const [x,v] of [[240,'1 kΩ'],[480,'4,7 kΩ']]) {
      id('mountSymbols').querySelectorAll('button').find(b=>b.getAttribute('data-mount-choice')==='resistor').click();
      canvas.onpointerdown(point(canvas,x));
      id('mountValue').value=v;id('mountValue').onchange();
    }
    id('mountSelect').click();
    const [a,b]=assembly().nodes;
    assert.deepEqual([a.value,b.value],['1 kΩ','4,7 kΩ']);
    const target=n=>id('mountScene').querySelectorAll('[data-mount-node]').find(el=>el.getAttribute('data-mount-node')===n.id);
    canvas.onpointerdown(point(target(a),a.x));
    canvas.onpointerup(point(canvas,a.x));
    canvas.onpointerdown(point(target(b),b.x,true));
    const input=key=>id('mountGroupInspector').querySelectorAll('input').find(i=>i.dataset.field===key);
    assert.equal(input('value').placeholder,'valeurs multiples');
    const before=assembly(),type=(el,v)=>{el.value=v;el.oninput();};
    const key=(el,key)=>el.onkeydown({key,preventDefault(){},stopPropagation(){}});
    const color=input('color');
    const painted=()=>[a,b].every(n=>target(n).querySelectorAll('path').some(path=>
      ['stroke','fill'].some(attr=>path.getAttribute(attr)==='#008866')));
    type(color,'#008866');
    assert.ok(painted());
    assert.deepEqual(assembly(),before);
    key(color,'Escape');color.onblur();
    assert.ok(!painted());
    assert.deepEqual(assembly(),before);
    const again=input('color');
    type(again,'#aa0000');type(again,'#008866');key(again,'Enter');again.onblur();
    const after=assembly();
    assert.deepEqual(after.nodes.map(n=>n.paint.color),['#008866','#008866']);
    assert.deepEqual(after.nodes.map(n=>n.value),[a.value,b.value]);
    id('undo').click();ui.paint();assert.deepEqual(assembly(),before);
    id('redo').click();ui.paint();assert.deepEqual(assembly(),after);
    const swatch=()=>id('mountGroupInspector').querySelectorAll('input').find(i=>i.type==='color');
    const picker=swatch();
    picker.value='#ac3520';picker.oninput();
    assert.deepEqual(assembly(),after);
    picker.onchange();picker.onblur();
    assert.deepEqual(assembly().nodes.map(n=>n.paint.color),['#ac3520','#ac3520']);
    id('undo').click();ui.paint();assert.deepEqual(assembly(),after);
    const panel=id('mountGroupInspector'),name=input('label'),note=input('note');
    let focused;
    panel.contains=el=>panel.querySelectorAll('input').includes(el);
    const previous=Element.prototype.focus;
    try {
      Element.prototype.focus=function(){focused=this;};
      type(name,'Groupe');name.onblur({relatedTarget:note});
      assert.equal(focused,input('note'));
      assert.deepEqual(assembly().nodes.map(n=>n.label),['Groupe','Groupe']);
    } finally {Element.prototype.focus=previous;}
    id('undo').click();ui.paint();assert.deepEqual(assembly(),after);
    const reopened=createHarness(html,ui.save());
    assert.deepEqual(reopened.save().items.find(i=>i.style==='physics').mount,after);
  } finally {fs.rmSync(dir,{recursive:true,force:true});}
});

test('v46 · couleur commune en structure, refus, perte de focus et cible périmée',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mimosa-inspector-'));
  try {
    const file=path.join(dir,'app.html');
    const bundler=fileURLToPath(new URL('../scripts/offline.py',import.meta.url));
    assert.equal(spawnSync('python3',[bundler,file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8')),id=k=>ui.ids.get(k);
    const field=()=>id('drawingGroupInspector').querySelectorAll('input').find(i=>i.dataset.field==='color');
    const type=v=>{const el=field();el.value=v;el.oninput();return el;};
    const before=ui.save();
    ui.key('a',true);
    const bad=type('#xx');
    assert.equal(bad.getAttribute('aria-invalid'),'true');
    bad.onblur();ui.paint();
    assert.deepEqual(ui.save(),before);
    const stale=type('#123456');
    ui.key('Escape');ui.key('a',true);stale.onblur();
    assert.deepEqual(ui.save(),before);
    const valid=type('#ac3520');
    assert.deepEqual(ui.save(),before);
    valid.onblur();ui.paint();
    const after=ui.save();
    assert.ok([...after.atoms,...after.bonds].every(o=>o.color==='#ac3520'));
    id('undo').click();ui.paint();assert.deepEqual(ui.save(),before);
    id('redo').click();ui.paint();assert.deepEqual(ui.save(),after);
  } finally {fs.rmSync(dir,{recursive:true,force:true});}
});

test('v46 · export .orbproj, changement de page pendant un aperçu et réimport complet',async()=>{
  const html=fs.readFileSync(new URL('../mimosa-v46.html',import.meta.url),'utf8');
  // Le premier chargement ajoute aux atomes les valeurs facultatives par défaut.
  const legacy=fs.readFileSync(new URL('../mimosa-v45.html',import.meta.url),'utf8');
  const previous=createHarness(legacy,createHarness(legacy).save());
  previous.ids.get('save').click();
  const ui=createHarness(html),id=name=>ui.ids.get(name);
  const oldFile=previous.download();
  await id('fileInput').onchange({target:{files:[{name:'v45.orbital',size:oldFile.size,text:()=>oldFile.text()}]}});
  ui.paint();
  const first=ui.save();
  assert.deepEqual(first,previous.save());
  id('addPage').click();ui.paint();
  id('mountMode').click();
  const canvas=id('mountStage');
  canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
  const data=()=>ui.save().items.find(i=>i.style==='physics').mount;
  const point=(target,clientX,shiftKey=false)=>({target,clientX,clientY:240,button:0,pointerId:1,shiftKey,preventDefault(){}});
  for(const [x,v] of [[240,'1 kΩ'],[480,'4,7 kΩ']]) {
    id('mountSymbols').querySelectorAll('button').find(b=>b.getAttribute('data-mount-choice')==='resistor').click();
    canvas.onpointerdown(point(canvas,x));
    id('mountValue').value=v;id('mountValue').onchange();
  }
  id('mountSelect').click();
  function selectBoth(){
    const [a,b]=data().nodes;
    const target=n=>id('mountScene').querySelectorAll('[data-mount-node]').find(el=>el.getAttribute('data-mount-node')===n.id);
    canvas.onpointerdown(point(target(a),a.x));canvas.onpointerup(point(canvas,a.x));
    canvas.onpointerdown(point(target(b),b.x,true));
  }
  function edit(key,value){
    const input=id('mountGroupInspector').querySelectorAll('input').find(i=>i.dataset.field===key);
    assert.ok(input,key);input.value=value;input.oninput();return input;
  }
  selectBoth();
  const before=ui.saveProject();
  const bad=edit('scale','0');
  assert.equal(bad.getAttribute('aria-invalid'),'true');bad.onblur();
  assert.deepEqual(ui.saveProject(),before);
  const stale=edit('label','Ne pas appliquer');
  id('pageTabs').children[0].click();ui.paint();
  assert.deepEqual(ui.save(),first);
  id('pageTabs').children[1].click();ui.paint();
  selectBoth();stale.onblur();
  assert.deepEqual(ui.saveProject(),before);
  const input=edit('color','#168b62');
  id('save').click();
  assert.deepEqual(JSON.parse(await ui.download().text()),before);
  input.onblur();ui.paint();
  const expected=ui.saveProject();
  assert.deepEqual(data().nodes.map(n=>n.paint.color),['#168b62','#168b62']);
  id('undo').click();ui.paint();assert.deepEqual(ui.saveProject(),before);
  id('redo').click();ui.paint();assert.deepEqual(ui.saveProject(),expected);
  id('save').click();
  const file=ui.download(),other=createHarness(html);
  await other.ids.get('fileInput').onchange({target:{files:[{name:'projet.orbproj',size:file.size,text:()=>file.text()}]}});
  other.paint();
  assert.deepEqual(other.saveProject(),expected);
  const nodes=other.save().items.find(i=>i.style==='physics').mount.nodes;
  assert.deepEqual(nodes.map(n=>n.value),['1 kΩ','4,7 kΩ']);
  assert.deepEqual(nodes.map(n=>n.paint.color),['#168b62','#168b62']);
});

test('v47 · palette bilingue, favoris, préférences et insertion par Entrée',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mimosa-symbols-'));
  try {
    const file=path.join(dir,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8')),id=k=>ui.ids.get(k);
    id('chemMountMode').click();
    const search=id('mountSearch'),family=id('mountFamily'),palette=id('mountSymbols');
    const filter=v=>{search.value=v;search.oninput();};
    const category=v=>{family.value=v;family.onchange();};
    const keys=()=>palette.querySelectorAll('[data-mount-choice]').map(b=>b.getAttribute('data-mount-choice'));
    const before=ui.saveProject();
    category('Verrerie et contenants');
    const original=keys();
    assert.ok(original.includes('chemBeaker'));
    filter('zzxq');assert.deepEqual(keys(),[]);
    filter('');assert.deepEqual(keys(),original);
    category('all');
    filter('volumetric flask');assert.equal(keys()[0],'chemMeasureFlask');
    filter('beaker');const matches=keys();
    filter('BÉCHER');assert.deepEqual(keys(),matches);
    assert.ok(matches.includes('chemSamplePH'));
    const star=palette.querySelectorAll('[data-mount-favorite]')[0];
    star.click();
    category('Favoris');assert.deepEqual(keys(),['chemBeaker']);
    assert.deepEqual(ui.saveProject(),before);
    const press=key=>search.onkeydown({key,preventDefault(){},stopPropagation(){}});
    press('Enter');
    const nodes=()=>ui.save().items.find(i=>i.style==='physics')?.mount.nodes??[];
    assert.equal(nodes()[0].key,'chemBeaker');
    category('Récents');assert.deepEqual(keys(),['chemBeaker']);
    id('undo').click();ui.paint();assert.equal(nodes().length,0);
    id('redo').click();ui.paint();assert.equal(nodes()[0].key,'chemBeaker');
    id('mountMode').click();category('Favoris');assert.deepEqual(keys(),[]);
    id('chemMountMode').click();category('Favoris');assert.deepEqual(keys(),['chemBeaker']);
  } finally {fs.rmSync(dir,{recursive:true,force:true});}
});

test('v47 · mêmes ports après clic, dépôt, clavier, annulation et réouverture',()=>{
  const html=fs.readFileSync(new URL('../mimosa-v47.html',import.meta.url),'utf8');
  const anchors=[];
  for(const method of ['click','drop','keyboard']) {
    const store=new Map(),ui=createHarness(html,undefined,store),id=name=>ui.ids.get(name);
    id('chemMountMode').click();
    const canvas=id('mountStage'),search=id('mountSearch'),palette=id('mountSymbols');
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
    search.value=method==='click'?'bécher':method==='drop'?'beaker':'becher';search.oninput();
    const button=palette.querySelectorAll('[data-mount-choice]')[0];
    palette.querySelectorAll('[data-mount-favorite]')[0].click();
    const event={target:canvas,clientX:480,clientY:300,button:0,pointerId:1,preventDefault(){},stopPropagation(){}};
    const choice=palette.querySelectorAll('[data-mount-choice]')[0];
    assert.equal(choice.dataset['mount-choice'],'chemBeaker');
    assert.equal(button.dataset['mount-choice'],choice.dataset['mount-choice']);
    if(method==='click') {choice.click();canvas.onpointerdown(event);}
    if(method==='drop') {
      const transfer=new Map();
      event.dataTransfer={setData:(k,v)=>transfer.set(k,v),getData:k=>transfer.get(k)};
      choice.ondragstart(event);canvas.ondrop(event);choice.ondragend();
    }
    if(method==='keyboard') search.onkeydown({...event,key:'Enter'});
    const nodes=app=>app.save().items.find(i=>i.style==='physics')?.mount.nodes??[];
    const n=nodes(ui)[0];
    assert.equal(n.key,'chemBeaker');
    const {id:ignored,...anchor}=mountPort(n,0);
    assert.deepEqual([anchor.x,anchor.y,anchor.kind],[480,264,'liquid']);
    anchors.push(anchor);
    id('undo').click();ui.paint();assert.equal(nodes(ui).length,0);
    id('redo').click();ui.paint();assert.deepEqual(nodes(ui),[n]);
    assert.ok(!JSON.stringify(ui.saveProject()).includes('favorites'));
    const next=createHarness(html,undefined,store);
    next.ids.get('chemMountMode').click();
    assert.deepEqual(mountPort(nodes(next)[0],0),mountPort(n,0));
    for(const category of ['Favoris','Récents']) {
      const family=next.ids.get('mountFamily');
      family.value=category;family.onchange();
      assert.deepEqual(next.ids.get('mountSymbols').querySelectorAll('[data-mount-choice]').map(x=>x.dataset['mount-choice']),['chemBeaker']);
    }
  }
  assert.deepEqual(anchors[0],anchors[1]);
  assert.deepEqual(anchors[1],anchors[2]);
});

test('v55 · triple bond, saturation and fusion on a common edge in the standalone editor',()=>{
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'mimosa55-'));
  try {
    const file=path.join(directory,'app.html');
    assert.equal(spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),file]).status,0);
    const ui=createHarness(fs.readFileSync(file,'utf8'),{version:1,title:'Géométrie',atoms:[],bonds:[],items:[]}),stage=ui.ids.get('stage');
    function click(id,x=250,y=250) {
      const target=id?ui.findAtom(id):stage;
      ui.pointer('pointerdown',target,x,y);ui.pointer('pointerup',target,x,y);
    }
    ui.key('c');click();click(ui.save().atoms[0].id);
    ui.key('3');click(ui.save().atoms[1].id);
    const triple=ui.save(),[a,b,c]=triple.atoms;
    assert.equal(triple.bonds[1].order,3);
    assert.ok(Math.abs(Math.hypot(a.x-c.x,a.y-c.y)-84)<1e-8);
    ui.key('1');click(b.id);
    assert.match(ui.ids.get('statusText').textContent,/valence/);
    assert.deepEqual(ui.save(),triple);
    ui.ids.get('addPage').onclick();ui.paint();
    ui.key('r');click();
    const single=ui.save(),edge=single.bonds[0];
    click(edge.id);
    const fused=ui.save();
    assert.equal(fused.atoms.length,10);
    assert.equal(fused.bonds.length,11);
    assert.deepEqual(fused.bonds[0],edge);
    click(edge.id);
    assert.deepEqual(ui.save(),fused);
    ui.key('z',true);assert.deepEqual(ui.save(),single);
    ui.key('y',true);assert.deepEqual(ui.save(),fused);
  } finally {fs.rmSync(directory,{recursive:true,force:true});}
});

test('v68.1 · banque hors ligne, recherche, aperçu, insertion et annulation',()=>{
  const html=fs.readFileSync(new URL('../mimosa-v68.1.html',import.meta.url),'utf8');
  const ui=createHarness(html),get=id=>ui.ids.get(id),initial=ui.save();
  for(const mode of ['text','structure']){
    for(const id of ['org-domain','org-family','org-mechanism','orgCollection','orgSearch','orgCount','orgExact','orgList','orgMode','orgModeLabel','orgDetails']){
      const el=new Element('select');
      el.add=option=>el.append(option);
      el.selectedIndex=0;
      ui.ids.set(id,el);
    }
    ui.menu('Outils','Réactions','Banque de réactions…');
    assert.equal(get('orgList').children.length,194);
    get('orgSearch').value='introuvable';
    get('orgSearch').oninput();
    assert.equal(get('confirm').hidden,true);
    get('orgSearch').value='Lindlar 303';
    get('orgSearch').oninput();
    assert.equal(get('orgList').children.length,1);
    get('orgMode').value=mode;
    get('orgMode').onchange();
    assert.equal(get('orgDetails').querySelectorAll('svg').length,mode==='text'?0:1);
    ui.submit({});
    const after=ui.save();
    if(mode==='text') assert.match(after.items.at(-1).text,/≡/);
    else assert.equal(after.atoms.length,initial.atoms.length+8);
    const content=d=>({atoms:d.atoms.map(a=>[a.id,a.el,a.x,a.y,a.charge]),bonds:d.bonds.map(b=>[b.a,b.b,b.order]),items:d.items.map(i=>[i.type,i.text,i.x,i.y])});
    assert.deepEqual(content(createHarness(html,after).save()),content(after));
    get('undo').click();
    assert.deepEqual(ui.save(),initial);
  }
});

test('v69 · Rotation, miroir, annulation et réouverture du bicol autonome',()=>{
  const html=fs.readFileSync(new URL('../mimosa-v69.html',import.meta.url),'utf8');
  const ui=createHarness(html),id=k=>ui.ids.get(k),canvas=id('mountStage');
  canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
  id('chemMountMode').click();
  const search=id('mountTemplateSearch');
  search.value='Ballon bicol et deux embouts';search.oninput();id('mountUseTemplate').click();
  const lab=u=>u.save().items.find(i=>i.mount?.domain==='chemistry').mount;
  const ball=lab(ui).nodes.find(n=>n.key==='chemTwoNeck');
  const target=id('mountScene').querySelectorAll('[data-mount-node]').find(n=>n.tag==='g'&&n.getAttribute('data-mount-node')===ball.id);
  const event={target,clientX:470,clientY:310,button:0,pointerId:1,preventDefault(){}};
  canvas.onpointerdown(event);canvas.onpointerup(event);
  assert.equal(id('mountScientificStyle').hidden,false);
  id('mountRotate').click();ui.paint();
  const before=lab(ui);
  assert.equal(before.nodes.find(n=>n.id===ball.id).angle,30);
  id('mountArrangeSelection').click();ui.submit({operation:'mirrorX'});ui.paint();
  const after=lab(ui);
  assert.equal(after.nodes.find(n=>n.id===ball.id).flipX,true);
  assert.deepEqual(after.links,before.links);
  id('undo').click();ui.paint();assert.deepEqual(lab(ui),before);
  id('redo').click();ui.paint();assert.deepEqual(lab(ui),after);
  assert.deepEqual(lab(createHarness(html,ui.save())),after);
});

test('v70 · Choix des cols, aperçu sans écriture, annulation et réouverture',()=>{
  const html=fs.readFileSync(new URL('../mimosa-v70.html',import.meta.url),'utf8');
  const ui=createHarness(html),id=name=>ui.ids.get(name),canvas=id('mountStage');
  canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
  const down=(target,x,y)=>canvas.onpointerdown({target,clientX:x,clientY:y,button:0,pointerId:1,altKey:true});
  id('chemMountMode').click();
  for(const [key,x] of [['chemTwoNeck',220],['chemCondenser',510]]){
    id('mountSymbols').querySelectorAll('[data-mount-choice]').find(b=>b.getAttribute('data-mount-choice')===key).click();
    down(canvas,x,200);
  }
  const lab=u=>u.save().items.find(i=>i.mount?.domain==='chemistry').mount;
  const before=lab(ui);
  id('mountConnect').click();
  function propose(){
    for(const n of before.nodes){
      const target=id('mountScene').querySelectorAll('[data-mount-node]').find(el=>el.tag==='g'&&el.getAttribute('data-mount-node')===n.id);
      down(target,n.x,n.y);
    }
    assert(id('dialog').open,id('statusText').textContent);
    const select=id('dialogBody').querySelectorAll('select').at(-1);
    assert.equal(select.children.length,4);
    assert(id('dialogBody').querySelector('[data-fitting-view]'));
    select.value='2';select.onchange();
    assert.deepEqual(lab(ui),before);
  }
  propose();id('dialog').close();
  assert.deepEqual(lab(ui),before);
  propose();ui.submit({fitting:'2'});
  const after=lab(ui);
  assert.equal(after.links.length,1,id('statusText').textContent);
  assert(after.links[0].rigid);
  id('undo').click();ui.paint();assert.deepEqual(lab(ui),before);
  id('redo').click();ui.paint();assert.deepEqual(lab(ui),after);
  assert.deepEqual(lab(createHarness(html,ui.save())),after);
});

test('v71 · contenu, verre et deux légendes après réouverture',()=>{
  const html=fs.readFileSync(new URL('../mimosa-v71.html',import.meta.url),'utf8');
  const ui=createHarness(html),id=k=>ui.ids.get(k),canvas=id('mountStage'),scene=id('mountScene');
  canvas.getBoundingClientRect=()=>({left:0,top:0,width:960,height:600});
  const down=target=>canvas.onpointerdown({target,clientX:480,clientY:300,button:0,pointerId:1,preventDefault(){}});
  const lab=u=>u.save().items.find(i=>i.mount?.domain==='chemistry').mount;
  id('chemMountMode').click();
  id('mountSymbols').querySelectorAll('[data-mount-choice]').find(b=>b.getAttribute('data-mount-choice')==='chemErlen').click();
  down(canvas);ui.paint();
  const inside=()=>scene.querySelector('[data-mount-contents]');
  down(inside());
  ui.submit({level:'50',upper:'35',deposit:'10',gravity:'on',phase0:'#745544',phase1:'#1166ee',phase2:'#ffff55'});
  assert.equal(lab(ui).nodes[0].contents.level,50);
  id('mountRotate').click();ui.paint();
  assert.equal(lab(ui).nodes[0].angle,30);
  for(const [text,side,offset] of [['Verre','left','-20'],['10 mmol','right','20']]) {
    if(side==='left') id('mountCallout').click();
    down(side==='left'?scene.querySelector('[data-mount-node]'):inside());
    ui.submit({text,side,offset});
  }
  const after=lab(ui);
  assert.deepEqual(after.nodes[0].callouts.map(c=>c.offset),[-20,20]);
  id('undo').click();ui.paint();assert.equal(lab(ui).nodes[0].callouts.length,1);
  id('redo').click();ui.paint();assert.deepEqual(lab(ui),after);
  assert.deepEqual(lab(createHarness(html,ui.save())),after);
});

test('v72 · aperçus hors ligne, insertion cumulative et historique',()=>{
  const html=fs.readFileSync(new URL('../mimosa-v72.html',import.meta.url),'utf8');
  const ui=createHarness(html),id=k=>ui.ids.get(k),search=id('mountTemplateSearch');
  const lab=u=>u.save().items.find(i=>i.mount?.domain==='chemistry').mount;
  id('chemMountMode').click();
  const select=id('mountTemplate'),options=select.querySelectorAll('option');
  assert.ok(options.length>=38);
  for(const option of options){
    select.value=option.value;select.onchange();
    assert.ok(id('mountTemplateDetails').querySelector('svg'),option.textContent);
    assert.ok(id('mountTemplateDetails').querySelector('li'),option.textContent);
  }
  let previous;
  for(const term of ['Dean–Stark','Filtration sur Büchner','Distillation fractionnée']){
    search.value=term;search.oninput();
    assert.equal(id('mountUseTemplate').disabled,false);
    id('mountUseTemplate').click();ui.paint();
    const next=lab(ui);
    if(previous) assert.deepEqual(next.nodes.slice(0,previous.nodes.length),previous.nodes);
    previous=next;
  }
  for(const key of ['chemDean','chemBuchner','chemLongVigreux']) assert.ok(previous.nodes.some(n=>n.key===key),key);
  id('undo').click();ui.paint();assert.ok(lab(ui).nodes.length<previous.nodes.length);
  id('redo').click();ui.paint();assert.deepEqual(lab(ui),previous);
  assert.deepEqual(lab(createHarness(html,ui.save())),previous);
});

test('v72.1 · clic droit sur un seul carbone, historique et recharge',()=>{
  const html=fs.readFileSync(new URL('../mimosa-v72.1.html',import.meta.url),'utf8');
  const ui=createHarness(html),stage=ui.ids.get('stage');
  const carbon=ui.save().atoms.find(a=>a.el==='C'&&!a.charge);
  const symbol=()=>ui.findAtom(carbon.id).querySelectorAll('text').some(t=>t.textContent==='C');
  function choose(action){
    stage.oncontextmenu({target:ui.findAtom(carbon.id),clientX:240,clientY:180,preventDefault(){},stopPropagation(){}});
    const button=ui.body.lastElementChild.children.find(b=>b.textContent===action);
    assert.ok(button,action);button.click();ui.paint();
  }
  assert.equal(symbol(),false);
  ui.key('a',true);
  choose('Afficher ce carbone');
  assert.equal(symbol(),true);
  assert.deepEqual(ui.save().atoms.filter(a=>a.showCarbon).map(a=>a.id),[carbon.id]);
  const reopened=createHarness(html,ui.save());
  assert.ok(reopened.findAtom(carbon.id).querySelectorAll('text').some(t=>t.textContent==='C'));
  choose('Masquer ce carbone');assert.equal(symbol(),false);
  ui.ids.get('undo').click();ui.paint();assert.equal(symbol(),true);
  ui.ids.get('redo').click();ui.paint();assert.equal(symbol(),false);
  choose('Affichage automatique du carbone');
  assert.ok(ui.save().atoms.every(a=>a.showCarbon===undefined));
});
test('v72.1 · recherche MgBr- et pose repliée sans hydrogène ajouté',()=>{
  const html=fs.readFileSync(new URL('../mimosa-v72.1.html',import.meta.url),'utf8');
  const ui=createHarness(html),id=k=>ui.ids.get(k),stage=id('stage');
  for(const key of ['MgBr','MgBr⁻']) assert.ok(id('referenceTools').children.some(b=>b.textContent===key));
  id('groupCatalog').click();
  const body=id('dialogBody'),input=body.querySelector('input');
  input.value='MgBr-';input.oninput();
  assert.match(body.querySelector('h3').textContent,/^MgBr⁻/);
  body.querySelectorAll('button').find(b=>b.textContent==='Placer replié').click();
  ui.pointer('pointerdown',stage,55,195);ui.pointer('pointerup',stage,55,195);
  const mg=ui.save().atoms.find(a=>a.el==='Mg');
  assert.equal(mg.abbreviation.label,'MgBr⁻');
  assert.equal(mg.charge,-1);assert.equal(mg.h,0);
});

test('v78.4 · fiche, filtre, insertion, annulation et réouverture autonome',()=>{
  const html=fs.readFileSync(new URL('../mimosa-v78.4.html',import.meta.url),'utf8');
  const storage=new Map(),ui=createHarness(html,undefined,storage),id=k=>ui.ids.get(k);
  const keys=()=>id('mountSymbols').querySelectorAll('[data-mount-choice]').map(x=>x.getAttribute('data-mount-choice'));
  const model=u=>u.save().items.find(i=>i.mount?.subject==='electric')?.mount.nodes??[];
  id('mountMode').click();ui.paint();
  const filter=id('componentFilter'),search=id('mountSearch');
  filter.value='solved';filter.onchange();
  assert.ok(keys().includes('resistor'));assert.ok(!keys().includes('ecTC'));
  filter.value='drawing';filter.onchange();
  assert.ok(!keys().includes('resistor'));
  search.value='thermocouple';search.oninput();
  assert.deepEqual(keys(),['ecTC']);
  ui.ids.set('componentPreview',new Element('div'));
  id('mountSymbols').querySelectorAll('[data-component-sheet]')[0].click();
  assert.match(id('dialogBody').innerHTML,/Dessin uniquement/);
  assert.match(id('dialogBody').innerHTML,/V\/K/);
  assert.equal(id('componentPreview').querySelectorAll('svg').length,1);
  ui.submit({});
  assert.equal(model(ui).at(-1).key,'ecTC');
  assert.equal(id('mountComponentSheet').hidden,false);
  id('undo').click();ui.paint();assert.equal(model(ui).length,0);
  id('redo').click();ui.paint();assert.equal(model(ui).at(-1).key,'ecTC');
  const restored=createHarness(html,undefined,storage);
  assert.equal(model(restored).at(-1).key,'ecTC');
  id('mountOptics').click();assert.equal(filter.hidden,true);
});

test('v78.4 · reprise du RLC v78.3 avec bornes et connexions inchangées',()=>{
  const read=v=>fs.readFileSync(new URL('../mimosa-v'+v+'.html',import.meta.url),'utf8');
  const storage=new Map(),old=createHarness(read('78.3'),undefined,storage);
  const model=u=>u.save().items.find(i=>i.mount?.subject==='electric').mount;
  old.ids.get('mountMode').click();
  const search=old.ids.get('mountTemplateSearch');
  search.value='Circuit RLC série';search.oninput();
  old.ids.get('mountUseTemplate').click();old.paint();
  const before=model(old);
  assert.ok(before.nodes.some(n=>n.key==='inductor')&&before.links.length);
  const ui=createHarness(read('78.4'),undefined,storage);
  assert.deepEqual(model(ui),before);
  ui.ids.get('mountMode').click();ui.paint();
  const filter=ui.ids.get('componentFilter');filter.value='solved';filter.onchange();
  assert.equal(ui.ids.get('mountSymbols').querySelectorAll('[data-component-sheet]').length,26);
  assert.deepEqual(model(ui),before);
});

test('v78.5 · simulation hors connexion, annulation et réouverture',()=>{
  const html=fs.readFileSync(new URL('../mimosa-v78.5.html',import.meta.url),'utf8');
  const storage=new Map(),ui=createHarness(html,undefined,storage),id=k=>ui.ids.get(k);
  const input=u=>u.save().items.find(i=>i.mount?.subject==='electric').mount.nodes.find(n=>n.key==='voltmeter').realModel.inputR;
  id('mountMode').click();ui.paint();
  const search=id('mountTemplateSearch');search.value='Charge du voltmètre';search.oninput();
  id('mountUseTemplate').click();ui.paint();
  assert.equal(input(ui),10000);
  const fields={v0:'10 V',v1:'10 kΩ',v2:'10 kΩ',p3_inputR:'10000'};
  id('dialogForm').testValues=new Map(Object.entries(fields));
  id('mountMeasured').click();
  const body=id('dialogBody'),output=body.querySelector('pre');
  assert.match(output.textContent,/5 V/);assert.match(output.textContent,/3,33333 V/);
  fields.p3_inputR='20000';id('dialogForm').testValues=new Map(Object.entries(fields));
  body.querySelector('button').click();assert.match(output.textContent,/4 V/);
  assert.equal(input(ui),10000);
  ui.submit(fields);ui.paint();assert.equal(input(ui),20000);
  id('undo').click();ui.paint();assert.equal(input(ui),10000);
  id('redo').click();ui.paint();assert.equal(input(ui),20000);
  assert.equal(input(createHarness(html,undefined,storage)),20000);
});

test('v78.5 · reprise sans modification du RLC v78.4',()=>{
  const read=v=>fs.readFileSync(new URL('../mimosa-v'+v+'.html',import.meta.url),'utf8');
  const storage=new Map(),old=createHarness(read('78.4'),undefined,storage);
  const model=u=>u.save().items.find(i=>i.mount?.subject==='electric').mount;
  old.ids.get('mountMode').click();
  const search=old.ids.get('mountTemplateSearch');search.value='Circuit RLC série';search.oninput();
  old.ids.get('mountUseTemplate').click();old.paint();
  const before=model(old);assert.ok(before.links.length);
  assert.deepEqual(model(createHarness(read('78.5'),undefined,storage)),before);
});

test('v78.5 · catalogue filtré par modèle numérique',()=>{
  const ui=createHarness(fs.readFileSync(new URL('../mimosa-v78.5.html',import.meta.url),'utf8'));
  ui.ids.get('mountMode').click();ui.paint();
  const filter=ui.ids.get('componentFilter');filter.value='numeric';filter.onchange();
  assert.equal(ui.ids.get('mountSymbols').querySelectorAll('[data-component-sheet]').length,27);
  for(const sheet of ui.ids.get('mountSymbols').querySelectorAll('[data-component-sheet]')) assert.match(sheet.textContent,/calcul/);
});

test('v78.6 · reprise v78.5, équivalents, charge et conservation du dessin',async()=>{
  const {numberCircuit}=await import('../dist/electric.js');
  const read=v=>fs.readFileSync(new URL('../mimosa-v'+v+'.html',import.meta.url),'utf8');
  const storage=new Map(),old=createHarness(read('78.5'),undefined,storage);
  const model=u=>u.save().items.find(i=>i.mount?.subject==='electric').mount;
  old.ids.get('mountMode').click();
  const search=old.ids.get('mountTemplateSearch');search.value='Charge du voltmètre';search.oninput();
  old.ids.get('mountUseTemplate').click();old.paint();
  const before=model(old),ui=createHarness(read('78.6'),undefined,storage),id=k=>ui.ids.get(k);
  assert.deepEqual(model(ui),before);id('mountMode').click();ui.paint();
  const {byPin}=numberCircuit(before),meter=before.nodes.find(n=>n.key==='voltmeter');
  const fields=new Map([['a',byPin.get(meter.id+':0').number],['b','0'],['ohms','5000']]);
  id('dialogForm').testValues=fields;id('mountTheorems').click();
  const body=id('dialogBody'),text=body.querySelector('pre');
  assert.match(text.textContent,/5 V/);assert.match(text.textContent,/0,0005 A/);
  assert.match(body.children.at(-2).innerHTML,/Thévenin et Norton/);
  fields.set('real','on');body.querySelector('button').click();
  assert.match(text.textContent,/3,333333 V/);
  fields.set('a','0');body.querySelector('button').click();
  assert.match(text.textContent,/distinctes/);assert.equal(body.children.at(-2).innerHTML,'');
  assert.deepEqual(model(ui),before);
});

test('v78.7 · reprise du diviseur v78.6, correction et téléchargement LaTeX',async()=>{
  const read=v=>fs.readFileSync(new URL('../mimosa-v'+v+'.html',import.meta.url),'utf8');
  const storage=new Map(),old=createHarness(read('78.6'),undefined,storage);
  const model=u=>u.save().items.find(i=>i.mount?.subject==='electric').mount;
  old.ids.get('mountMode').click();
  const search=old.ids.get('mountTemplateSearch');search.value='Charge du voltmètre';search.oninput();
  old.ids.get('mountUseTemplate').click();old.paint();
  const before=model(old),ui=createHarness(read('78.7'),undefined,storage),id=k=>ui.ids.get(k);
  assert.deepEqual(model(ui),before);id('mountMode').click();ui.paint();
  const load=before.nodes.filter(n=>n.key==='resistor').at(-1);
  const fields=new Map([['id',load.id],['method','nodal'],['quantity','all'],['level','detailed']]);
  id('dialogForm').testValues=fields;id('mountLesson').click();
  const body=id('dialogBody'),text=body.querySelector('pre'),[solve,save]=body.querySelectorAll('button');
  assert.match(text.textContent,/U = 5 V/);assert.match(text.textContent,/remontée/);
  fields.set('method','thevenin');fields.set('model','real');fields.set('quantity','I');
  solve.click();assert.match(text.textContent,/I = 0,00033333333 A/);
  save.click();const file=ui.download();assert.match(file.type,/application\/x-tex/);
  const tex=await file.text();assert.ok(tex.includes('0{,}00033333333\\,\\mathrm{A}'));
  assert.ok(tex.includes('\\end{document}'));assert.deepEqual(model(ui),before);
  fields.set('id','absent');solve.click();assert.equal(save.disabled,true);
});

test('v78.8 · réponse du RLC v78.7 hors connexion et conservation du schéma',()=>{
  const read=v=>fs.readFileSync(new URL('../mimosa-v'+v+'.html',import.meta.url),'utf8');
  const storage=new Map(),old=createHarness(read('78.7'),undefined,storage);
  const model=u=>u.save().items.find(i=>i.mount?.subject==='electric').mount;
  old.ids.get('mountMode').click();
  const search=old.ids.get('mountTemplateSearch');search.value='Échelon appliqué au RLC série';search.oninput();
  old.ids.get('mountUseTemplate').click();old.paint();
  const before=model(old),ui=createHarness(read('78.8'),undefined,storage),id=k=>ui.ids.get(k);
  assert.deepEqual(model(ui),before);id('mountMode').click();ui.paint();
  const fields=new Map(Object.entries({R:'10',L:'0.01',C:'0.0001',E:'5',u0:'0',i0:'0',output:'uC',time:'0.001',compare:'on'}));
  id('dialogForm').testValues=fields;id('mountTransient').click();
  const body=id('dialogBody'),text=body.querySelector('pre'),plot=body.children.at(-2),button=body.querySelector('button');
  assert.match(text.textContent,/Pseudo-périodique/);
  assert.equal(plot.innerHTML.match(/<polyline/g).length,3);
  fields.set('R','20');button.click();assert.match(text.textContent,/racine double/);
  fields.set('R','40');fields.set('output','i');button.click();assert.match(text.textContent,/Apériodique/);
  fields.set('L','0');button.click();assert.match(text.textContent,/positifs/);assert.equal(plot.innerHTML,'');
  assert.deepEqual(model(ui),before);
});

test('v78.9 · reprise RLC v78.8, triangle et bilan temporel sans modifier le dessin',()=>{
  const read=v=>fs.readFileSync(new URL('../mimosa-v'+v+'.html',import.meta.url),'utf8');
  const storage=new Map(),old=createHarness(read('78.8'),undefined,storage);
  const model=u=>u.save().items.find(i=>i.mount?.subject==='electric').mount;
  old.ids.get('mountMode').click();
  const search=old.ids.get('mountTemplateSearch');search.value='Circuit RLC série';search.oninput();
  old.ids.get('mountUseTemplate').click();old.paint();
  const before=model(old),ui=createHarness(read('78.9'),undefined,storage),id=k=>ui.ids.get(k);
  assert.deepEqual(model(ui),before);id('mountMode').click();ui.paint();
  const fields=new Map(Object.entries({mode:'ac',v0:'10',v1:'3',v2:'.005',v3:'.001',time:'.001',hz:String(1000/(2*Math.PI)),u0:'0',i0:'0'}));
  id('dialogForm').testValues=fields;id('mountEnergy').click();
  const body=id('dialogBody'),text=body.querySelector('pre'),plot=body.children.at(-2),button=body.querySelector('button');
  assert.match(text.textContent,/P = 12 W/);assert.match(plot.innerHTML,/S = 20 VA/);
  fields.set('mode','step');button.click();assert.match(text.textContent,/Énergie fournie/);
  assert.equal(plot.innerHTML,'');
  fields.set('mode','ac');fields.set('hz','0');button.click();assert.match(text.textContent,/Fréquence/);
  assert.deepEqual(model(ui),before);
});

test('v78.10 · reprise v78.9, lecture, pause, pas manuel et remise à zéro',()=>{
  const read=v=>fs.readFileSync(new URL('../mimosa-v'+v+'.html',import.meta.url),'utf8');
  const storage=new Map(),old=createHarness(read('78.9'),undefined,storage);
  const model=u=>u.save().items.find(i=>i.mount?.subject==='electric').mount;
  old.ids.get('mountMode').click();
  const search=old.ids.get('mountTemplateSearch');search.value='Circuit RLC série';search.oninput();
  old.ids.get('mountUseTemplate').click();old.paint();
  const before=model(old),ui=createHarness(read('78.10'),undefined,storage),id=k=>ui.ids.get(k);
  assert.deepEqual(model(ui),before);id('mountMode').click();ui.paint();
  const fields=new Map(Object.entries({step:'.00001',rate:'1',v0:'5',v1:'10',v2:'.01',v3:'.0001',s0:'0',s1:'2',probe:'1'}));
  id('dialogForm').testValues=fields;id('mountSimulation').click();
  const body=id('dialogBody'),text=body.querySelector('pre'),plot=body.children.at(-2);
  const [play,pause,step,reset]=body.querySelectorAll('button');
  assert.match(text.textContent,/q = 0,0002 C/);
  play.click();ui.frame(100);ui.frame(150);pause.click();ui.paint();
  assert.match(text.textContent,/t = 0,00003 s/);assert.match(plot.innerHTML,/polyline/);
  step.click();assert.match(text.textContent,/t = 0,00004 s/);
  reset.click();assert.match(text.textContent,/t = 0 s/);
  assert.deepEqual(model(ui),before);
});

test('v78.11 · reprise v78.10, acquisition de démonstration et mesures du dessin',()=>{
  const read=v=>fs.readFileSync(new URL('../mimosa-v'+v+'.html',import.meta.url),'utf8');
  const storage=new Map(),old=createHarness(read('78.10'),undefined,storage);
  const model=u=>u.save().items.find(i=>i.mount?.subject==='electric').mount;
  old.ids.get('mountMode').click();
  const search=old.ids.get('mountTemplateSearch');search.value='Trois cellules RC en cascade';search.oninput();
  old.ids.get('mountUseTemplate').click();old.paint();
  const before=model(old),ui=createHarness(read('78.11'),undefined,storage),id=k=>ui.ids.get(k);
  assert.deepEqual(model(ui),before);id('mountMode').click();ui.paint();
  assert.equal(id('mountScope').tag,'nav');
  const fields=new Map(Object.entries({mode:'demo',channels:'2',ms:'.5',hz:'1000',edge:'auto',trigger:'0',threshold:'0',view:'time',a:'200',b:'450',
    test0:'sin',test1:'cos',base0:'zero',base1:'zero',coupling0:'dc',coupling1:'dc',scale0:'1',scale1:'1',offset0:'0',offset1:'0'}));
  id('dialogForm').testValues=fields;id('mountOscilloscope').click();
  const body=id('dialogBody'),text=body.querySelector('pre'),plot=body.children.at(-1).children[0];
  const [capture,clear]=body.querySelectorAll('button');
  assert.match(text.textContent,/90 °/);
  fields.set('persist','on');fields.set('view','xy');capture.click();
  assert.equal(plot.innerHTML.match(/<polyline/g).length,2);clear.click();
  assert.equal(plot.innerHTML.match(/<polyline/g).length,1);
  fields.set('mode','steady');fields.set('hz','0');fields.set('view','time');
  for(const [k,v] of Object.entries({node0:'N1',node1:'N2',ref0:'zero',ref1:'zero',part0:5,part1:1000,part2:1000,part3:1000,part4:1e-6,part5:1e-6,part6:1e-6,part7:1000})) fields.set(k,String(v));
  capture.click();assert.match(text.textContent,/Efficace 5 V/);
  fields.set('ms','0');capture.click();assert.equal(plot.innerHTML,'');
  assert.deepEqual(model(ui),before);
});

test('v78.19 · reprise, famille numérique et insertion hors connexion',()=>{
  const read=v=>fs.readFileSync(new URL('../mimosa-v'+v+'.html',import.meta.url),'utf8');
  const storage=new Map(),old=createHarness(read('78.18'),undefined,storage);
  const model=u=>u.save().items.find(i=>i.mount?.subject==='electric').mount;
  old.ids.get('mountMode').click();
  old.ids.get('mountUseTemplate').click();old.paint();
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mimosa-7819-'));
  let html;
  try {
    const target=path.join(dir,'candidate.html');
    const build=spawnSync('python3',[fileURLToPath(new URL('../scripts/offline.py',import.meta.url)),target]);
    assert.equal(build.status,0,build.stderr.toString());
    html=fs.readFileSync(target,'utf8');
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
  const before=model(old),ui=createHarness(html,undefined,storage),id=k=>ui.ids.get(k);
  assert.deepEqual(model(ui),before);
  id('mountMode').click();ui.paint();
  const family=id('studyFamily');
  family.value='Numérique';family.onchange();
  assert.equal(id('mountTemplate').querySelectorAll('option').length,40);
  id('mountUseTemplate').click();ui.paint();
  assert.ok(model(ui).nodes.length>before.nodes.length);
  id('mountOptics').click();assert.ok(family.hidden);
});
