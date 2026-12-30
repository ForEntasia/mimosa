import test from 'node:test';
import assert from 'node:assert/strict';
import './harness.js';
import {blankMount,drawnNode,mountExtent,mountPort,mountSymbols,updateOpticalProperty,validateMount} from '../dist/mounts.js';
import {classicDrawing,classicSymbols,drawingChoices} from '../dist/opticclassic.js';
import {mountSymbolSvg} from '../dist/mountview.js';
import {catalogOptic} from '../dist/opticassets.js';
import {physicsSymbolGroups} from '../dist/mountlibrary.js';
import {symbolIndex} from '../dist/symbolindex.js';

const node=(key,extra={})=>({id:'n1',key,x:0,y:0,turn:0,label:'',...extra});
const sheet=nodes=>({...blankMount('physics'),nodes,links:[]});

test('chaque symbole classique repose sur une pièce existante, avec les mêmes bornes',()=>{
  for(const {key,base,drawing} of classicSymbols) {
    const s=mountSymbols.get(key);
    assert.equal(s.domain,'physics',key);
    assert.deepEqual(s.ports,mountSymbols.get(base).ports,key);
    assert.ok(classicDrawing({key:base,drawing}),key);
    assert.deepEqual(drawnNode(node(key)),node(base,{drawing}),key);
  }
});

test('tiroir en tête et recherche par « double flèche »',()=>{
  const groups=physicsSymbolGroups('optics'),[name,keys]=groups[0];
  assert.equal(name,'Symboles classiques');
  assert.deepEqual([...keys].sort(),classicSymbols.map(s=>s.key).sort());
  assert.ok(symbolIndex('optics',groups).find('double flèche').includes('classicConverge'));
  for(const other of ['mechanics','electric','waves']) assert.ok(!physicsSymbolGroups(other).some(([,list])=>list.some(k=>mountSymbols.get(k).base)),other);
});

test('le dessin choisi survit à l’enregistrement et rien d’autre n’est accepté',()=>{
  const saved=validateMount(JSON.parse(JSON.stringify(sheet([node('classicConverge',{optics:{focal:80}})]))));
  assert.deepEqual([saved.nodes[0].key,saved.nodes[0].drawing,saved.nodes[0].optics.focal],['converge','classic',80]);
  assert.deepEqual(validateMount(JSON.parse(JSON.stringify(saved))),saved);
  assert.ok(!('drawing' in validateMount(sheet([node('converge')])).nodes[0]));
  assert.throws(()=>validateMount(sheet([node('converge',{drawing:'gauss'})])));
  assert.throws(()=>validateMount(sheet([node('resistor',{drawing:'classic'})])));
});

test('mêmes bornes et mêmes calculs dans les deux dessins',()=>{
  for(const {base,drawing} of classicSymbols) mountSymbols.get(base).ports.forEach((_,i)=>
    assert.deepEqual(mountPort(node(base),i),mountPort(node(base,{drawing}),i),base));
  const turned={...node('converge',{drawing:'classic'}),...updateOpticalProperty(node('converge'),'focal',-50)};
  assert.ok(turned.key==='diverge'&&classicDrawing(turned));
});

test('sens de la lumière : creux à gauche pour le concave, hachures derrière',()=>{
  const start=(key,drawing)=>classicDrawing({key,drawing}).glyphs[0].commands;
  for(const drawing of ['classic','gauss']) {
    assert.ok(start('concave',drawing)[0][1]<0,drawing);
    assert.ok(start('convexMirror',drawing)[0][1]>0,drawing);
  }
  for(const [key,drawing] of [['mirror','classic'],['concave','classic'],['convexMirror','classic'],['concave','gauss']])
    for(const {commands} of classicDrawing({key,drawing}).glyphs.slice(1)) assert.ok(commands[1][1]>commands[0][1]);
});

test('le dessin classique ne reprend ni le tracé illustré ni son crédit',t=>{
  const prior=globalThis.document;
  t.after(()=>{if(prior) globalThis.document=prior;else delete globalThis.document;});
  globalThis.document={createElementNS:(_,tag)=>({tag,attrs:{},children:[],
    setAttribute(k,v){this.attrs[k]=v;},append(...list){this.children.push(...list);}})};
  const markup=n=>JSON.stringify(mountSymbolSvg(n,{label:false}));
  for(const {key,base,drawing} of classicSymbols) {
    const classic=markup(node(base,{drawing}));
    assert.equal(classic,markup(node(key)),key);
    assert.ok(!classic.includes('"desc"'),key);
    if(catalogOptic(base)) assert.notEqual(classic,markup(node(base)),key);
    assert.ok(mountExtent(node(base,{drawing})).every(Number.isFinite),key);
  }
  assert.deepEqual(drawingChoices('concave'),['classic','gauss']);
});
