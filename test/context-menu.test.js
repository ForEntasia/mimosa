import test from 'node:test';
import assert from 'node:assert/strict';
import {bindCanvasMenus,contextIds} from '../dist/contextmenu.js';

test('La cible provisoire reste indépendante de la sélection',()=>{
  const selected=new Set(['a','b']);
  for(const [target,keyboard,expected] of [
    ['a',false,['a','b']],['c',false,['c']],[null,false,[]],[null,true,['a','b']]
  ]) {
    const ids=contextIds(selected,target,keyboard);
    assert.deepEqual([...ids],expected);
    ids.clear();
    assert.deepEqual([...selected],['a','b']);
  }
});

// Isoler le cycle des commandes sans charger les deux éditeurs SVG.
function setup(t) {
  class Element {
    children=[];
    style={};
    attrs=new Map();
    append(child){this.children.push(child);}
    remove(){this.removed=true;}
    setAttribute(k,v){this.attrs.set(k,v);}
    getAttribute(k){return this.attrs.get(k);}
    hasAttribute(k){return this.attrs.has(k);}
    addEventListener(name,fn){this['on'+name]=fn;}
    focus(){document.activeElement=this;}
    click(){this.onclick();}
    contains(child){return this===child||this.children.includes(child);}
    getBoundingClientRect(){return {left:0,top:0,width:800,height:600};}
    offsetWidth=200;
    offsetHeight=150;
  }
  const doc=new Element(),canvas=new Element(),log=[];
  doc.body=new Element();
  doc.createElement=()=>new Element();
  for(const [key,value] of Object.entries({document:doc,window:new Element(),innerWidth:800,innerHeight:600})) {
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
    globalThis[key]=value;
  }
  const plan={
    title:'Liaison',
    entries:[['Refus',()=>log.push('refus'),false],['Copier',()=>log.push('copie'),true,'Ctrl+C']],
    valid:()=>true,
    select:()=>log.push('sélection')
  };
  bindCanvasMenus([[canvas,()=>plan]],error=>{throw error;});
  function open(){
    canvas.oncontextmenu({clientX:799,clientY:599,preventDefault(){},stopPropagation(){}});
    return doc.body.children.at(-1);
  }
  return {open,canvas,plan,log};
}

test('Échap conserve la sélection et invalide les boutons du menu fermé',t=>{
  const {open,canvas,log}=setup(t);
  const menu=open();
  const [,disabled,copy]=menu.children;
  assert.equal(document.activeElement,copy);
  disabled.click();
  assert.ok(!menu.removed);
  menu.onkeydown({key:'Escape',preventDefault(){},stopPropagation(){}});
  assert.equal(document.activeElement,canvas);
  assert.ok(menu.removed);
  copy.click();
  assert.deepEqual(log,[]);
});

test('Changement de page ou sélection refusée interdit toute exécution',t=>{
  const {open,plan,log}=setup(t);
  const first=open();
  plan.valid=()=>false;
  first.children.at(-1).click();
  plan.valid=()=>true;
  plan.select=()=>false;
  open().children.at(-1).click();
  assert.deepEqual(log,[]);
});

test('Seul le menu courant peut sélectionner puis exécuter une fois',t=>{
  const {open,log}=setup(t);
  const previous=open(),current=open();
  previous.children.at(-1).click();
  const copy=current.children.at(-1);
  copy.click();
  copy.click();
  assert.deepEqual(log,['sélection','copie']);
});

test('Le focus peut circuler dans le menu puis rejoindre un champ sans revenir au canevas',t=>{
  const {open,log}=setup(t);
  const menu=open(),copy=menu.children.at(-1);
  menu.onfocusout({relatedTarget:copy});
  assert.ok(!menu.removed);
  const field=document.createElement('input');
  field.focus();
  menu.onfocusout({relatedTarget:field});
  assert.equal(document.activeElement,field);
  assert.ok(menu.removed);
  copy.click();
  assert.deepEqual(log,[]);
});

test('Le menu reste visible au bord et se ferme au redimensionnement',t=>{
  const {open,canvas,log}=setup(t);
  const menu=open();
  assert.equal(menu.style.left,'594px');
  assert.equal(menu.style.top,'444px');
  window.onresize();
  assert.ok(menu.removed);
  assert.equal(document.activeElement,canvas);
  assert.deepEqual(log,[]);
});
