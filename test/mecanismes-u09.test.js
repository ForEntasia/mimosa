import test from 'node:test';
import assert from 'node:assert/strict';
import {mechanisms,mechanismState,mechanismDrawing} from '../dist/mecanismes.js';
import {electronProduct} from '../dist/mechanism.js';
import {components,graph,valence,validateDoc} from '../dist/model.js';
import {matchGraph} from '../dist/catalog.js';

// Molécules sans hydrogènes dessinés ni stéréochimie, pour comparer deux étapes.
function plain(doc) {
  const d=structuredClone(doc);d.items=[];
  const g=graph(d),count=new Map(d.atoms.map(a=>[a.id,valence(a,g.adj.get(a.id)).h+g.adj.get(a.id).filter(e=>g.atoms.get(e.other).el==='H').length]));
  const gone=new Set(d.atoms.filter(a=>a.el==='H'&&g.adj.get(a.id).length).map(a=>a.id));
  d.atoms=d.atoms.filter(a=>!gone.has(a.id));d.bonds=d.bonds.filter(b=>!gone.has(b.a)&&!gone.has(b.b)).map(b=>({...b,stereo:''}));
  for(const a of d.atoms) {a.h=count.get(a.id);a.lonePairs=null;}
  return components(d);
}
test('U09 mécanismes : chaque étape calculée donne bien l’étape dessinée ensuite',()=>{
  assert.equal(mechanisms.length,12);
  for(const entry of mechanisms) for(let i=0;i<entry.steps.length-1;i++) {
    const where=entry.name+' étape '+(i+1),{doc}=mechanismState(entry.steps[i]);
    for(const b of doc.bonds) b.stereo='';
    const obtained=plain(electronProduct(doc,new Set(doc.items.map(a=>a.id)))),next=plain(mechanismState(entry.steps[i+1]).doc);
    // Tout ce qui est produit est dessiné ensuite, ou annoncé parti au-dessus de la flèche.
    const missing=obtained.filter(part=>!next.some(other=>matchGraph(part,other,true)));
    const gone=entry.steps[i].below;
    assert.equal(missing.length,gone?1:0,where+' : '+missing.map(part=>part.atoms.map(a=>a.el).join('')).join()+' / '+gone);
    if(gone) assert.equal(missing[0].atoms.map(a=>a.el).sort().join(''),({'– Br⁻':'Br','– H₂O':'O','– MgBr⁺':'BrMg'})[gone],where);
    const organic=next.filter(part=>part.atoms.some(a=>a.el==='C'));
    assert.ok(organic.some(part=>obtained.some(other=>matchGraph(part,other,true))),where);
  }
});
test('U09 mécanismes : dessins valides, flèches ancrées',()=>{
  for(const entry of mechanisms) {
    const d=mechanismDrawing(entry);validateDoc(d);
    const curved=d.items.filter(i=>i.style==='curved');
    assert.equal(curved.length,entry.steps.reduce((n,s)=>n+s.arrows.length,0),entry.name);
    assert.ok(curved.every(i=>i.startRef&&i.endRef),entry.name);
  }
});
