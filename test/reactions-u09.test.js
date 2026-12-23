import test from 'node:test';
import assert from 'node:assert/strict';
import {reactionTypes,reactionLevels,typeDrawing,speciesDrawing} from '../dist/reactiontypes.js';
import {fromSmiles} from '../dist/formats.js';
import {analyze,validateDoc,getBounds} from '../dist/model.js';
import {stereoDescriptors} from '../dist/stereo.js';

const add=(total,el,n)=>total.set(el,(total.get(el)??0)+n);
function textCount(text) {
  const total=new Map(),plain=text.replace(/\((?:s|g|aq)\)$/,'');
  const charge=plain.match(/([⁰¹²³⁴-⁹]*)([⁺⁻])$/u);
  if(charge) add(total,'charge',(charge[1]?Number(charge[1].normalize('NFKC')):1)*(charge[2]==='⁺'?1:-1));
  const body=(charge?plain.slice(0,charge.index):plain).normalize('NFKC').replace(/[[\]]/g,'');
  const read=(part,k)=>{
    const rest=part.replace(/\(([^()]*)\)(\d*)/g,(_,inner,n)=>{read(inner,k*Number(n||1));return ' ';});
    const seen=rest.replace(/([A-Z][a-z]?)(\d*)/g,(_,el,n)=>{add(total,el,k*Number(n||1));return '';});
    assert.equal(seen.trim(),'',text);
  };
  read(body,1);
  return total;
}
function smilesCount(text) {
  const total=new Map(),a=analyze(fromSmiles(text));
  for(const [,el,n] of a.formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) add(total,el,Number(n||1));
  add(total,'charge',a.charge);
  assert.deepEqual(a.issues,[],text);
  return total;
}
function sum(side) {
  const total=new Map();
  for(const {count,species} of side)
    for(const [el,n] of species.startsWith('~')?textCount(species.slice(1)):smilesCount(species)) add(total,el,n*count);
  return Object.fromEntries([...total].filter(([,n])=>n).sort(([a],[b])=>a<b?-1:1));
}

test('le contrôle repère une équation fausse',()=>{
  assert.notDeepEqual(sum([{count:1,species:'~MnO₄⁻'}]),sum([{count:1,species:'~Mn²⁺'}]));
  assert.deepEqual(sum([{count:2,species:'CC=O'}]),sum([{count:1,species:'CC(O)CC=O'}]));
  assert.deepEqual(sum([{count:1,species:'~[Cu(NH₃)₄]²⁺'}]),{Cu:1,H:12,N:4,charge:2});
});

test('chaque équation est ajustée en éléments et en charge',()=>{
  const wrong=[];
  for(const e of reactionTypes) if(e.sign!=='⇒') {
    const a=JSON.stringify(sum(e.left)),b=JSON.stringify(sum(e.right));
    if(a!==b) wrong.push(e.name+' '+a+' '+b);
  }
  assert.deepEqual(wrong,[]);
});

test('chaque réaction se dessine, avec ou sans produit',()=>{
  assert(reactionTypes.length>140);
  assert.equal(new Set(reactionTypes.map(e=>e.name)).size,reactionTypes.length);
  for(const e of reactionTypes) {
    assert(e.note&&reactionLevels.includes(e.level),e.name);
    for(const product of [true,false]) {
      const d=typeDrawing(e,{product});
      validateDoc(structuredClone(d));
      assert.equal(d.items.filter(i=>i.type==='arrow').length,1,e.name);
      assert(getBounds(d).w<2200,e.name+' '+getBounds(d).w);
    }
  }
});

const labels=smiles=>{const {atoms,bonds}=stereoDescriptors(speciesDrawing(smiles));return [...atoms.values(),...bonds.values()].map(v=>v.descriptor??v).join('');};
test('les configurations dessinées sont celles annoncées',()=>{
  const rows={
    'SN2 · inversion de Walden':'S>R','SN1 · racémisation':'S>S,R','E2 · règle de Zaïtsev':'>E','E2 · élimination anti stéréospécifique':'RR>E',
    'Cyclisation du glucose':'RRSR>RSSRR','Hydroboration syn d’un alcène cyclique':'>RR','Hydrogénation syn':'>SR','Hydrogénation de Lindlar':'>Z',
    'Ouverture d’un époxyde en diol anti':'>RR','Diels-Alder · diénophile Z':'Z>RS','Diels-Alder · diénophile E':'E>RR','Crotonisation basique':'>E',
    'Dibromation anti':'>RR','Dihydroxylation syn':'>SR','Réaction de Heck':'>E'
  };
  const side=list=>list.filter(s=>s.species[0]!=='~').map(s=>labels(s.species)).filter(Boolean).join();
  const sorted=t=>t.replace(/^(.*>)([RS]{2})$/,(_,a,b)=>a+(b[0]===b[1]?b:'RS'));
  for(const [name,expected] of Object.entries(rows)) {
    const e=reactionTypes.find(r=>r.name===name);
    assert.equal(sorted(side(e.left)+'>'+side(e.right)),sorted(expected),name);
  }
});

test('le dessin garde les configurations du SMILES et sépare les atomes',()=>{
  const codes=d=>JSON.stringify([...stereoDescriptors(d).atoms.values()].map(v=>v.descriptor??v));
  for(const e of reactionTypes) for(const {species} of [...e.left,...e.right]) if(!/^[~{]/.test(species)) {
    const d=speciesDrawing(species);
    assert.equal(codes(d),codes(fromSmiles(species)),species);
    for(const [i,a] of d.atoms.entries()) for(const b of d.atoms.slice(i+1)) assert(Math.hypot(a.x-b.x,a.y-b.y)>18,species);
  }
});
