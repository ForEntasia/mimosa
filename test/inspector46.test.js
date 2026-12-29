import test from 'node:test';
import assert from 'node:assert/strict';
import {validateMount} from '../dist/mounts.js';
import {inspectSelection,previewField} from '../dist/inspector.js';

function pair() {
  return validateMount({nodes:['1 kΩ','4,7 kΩ'].map((value,i)=>({
    id:'r'+i,label:'R'+i,key:'resistor',value,x:100+i*100,y:80,turn:0,
    ...(i?{paint:{color:'#bb2244',weight:2,scale:1.5,opacity:.6}}:{})
  })),links:[]});
}
const ids=['r0','r1'];
const field=(view,key)=>view.fields.find(f=>f.key===key);

test('Deux résistances conservent leurs valeurs et leurs styles après réouverture',()=>{
  const doc=pair(),before=JSON.stringify(doc),view=inspectSelection(doc,ids);
  assert.equal(field(view,'value').mixed,true);
  assert.equal(field(view,'value').unit,'Ω');
  assert.equal(field(view,'value').value,null);
  assert.equal(field(view,'color').mixed,true);
  const next=previewField(view,doc,ids,'color','#00aaFF');
  const saved=JSON.stringify(next),loaded=validateMount(JSON.parse(saved));
  assert.equal(JSON.stringify(doc),before);
  assert.ok(!saved.includes('valeurs multiples'));
  assert.deepEqual(loaded.nodes.map(n=>n.value),['1 kΩ','4,7 kΩ']);
  assert.deepEqual(loaded.nodes.map(n=>n.paint.color),['#00aaff','#00aaff']);
  assert.deepEqual(loaded.nodes[1].paint,{...doc.nodes[1].paint,color:'#00aaff'});
  assert.equal(field(inspectSelection(loaded,ids),'color').mixed,false);
});

test('Les champs dépendent du type et des capacités communes',()=>{
  const doc=pair();
  doc.nodes[1]={id:'r1',key:'earth',label:'',turn:0,x:100,y:20};
  const view=inspectSelection(doc,ids);
  assert.ok(field(view,'label'));
  assert.ok(!field(view,'value'));
  assert.throws(()=>previewField(view,doc,ids,'value','3'));
  // M19 : la couleur vaut pour tout symbole dessiné, pas pour un point d’attache.
  assert.ok(field(view,'color'));
  doc.nodes[1]={id:'r1',key:'looseEnd',portType:'electric',label:'',turn:0,x:100,y:20};
  assert.ok(!field(inspectSelection(doc,ids),'color'));
  assert.deepEqual(inspectSelection(doc,[]).fields,[]);
});

test('Une cible absente, un changement de sélection ou de page invalide le brouillon',()=>{
  const doc=pair(),view=inspectSelection(doc,ids);
  assert.throws(()=>previewField(view,doc,['r1'],'label','A'));
  assert.throws(()=>previewField(view,structuredClone(doc),ids,'label','A'));
  assert.throws(()=>previewField(view,doc,['r0','r0'],'label','A'));
  assert.ok(!inspectSelection(doc,['r0','absent']).fields.length);
  assert.equal(previewField(view,doc,['r1','r0'],'label','A').nodes[1].label,'A');
});

test('Un calque protégé bloque la totalité du groupe, même après ouverture',()=>{
  for(const flag of ['hidden','locked']) {
    const doc=pair(),view=inspectSelection(doc,ids);
    doc.nodes[1].layer='fixe';
    doc.layers=[{id:'fixe',name:'Fixe',[flag]:true}];
    assert.throws(()=>previewField(view,doc,ids,'label','A'));
    assert.equal(inspectSelection(doc,ids).fields.length,0);
  }
});

test('Aucune écriture pour une saisie invalide ou identique',()=>{
  const doc=pair(),view=inspectSelection(doc,ids);
  for(const input of [0,-1,'',Infinity,'4.1','1x',null,true])
    assert.throws(()=>previewField(view,doc,ids,'scale',input));
  assert.equal(previewField(view,doc,ids,'scale','1'),doc);
  assert.throws(()=>previewField(view,doc,ids,'value','valeurs multiples'));
  assert.throws(()=>previewField(view,doc,ids,'color','#abc'));
  assert.equal(previewField(view,doc,ids,'scale','1,5').nodes[0].scale,1.5);
});

test('Atomes, liaisons et textes partagent la couleur, les charges restent propres aux atomes',()=>{
  const doc={atoms:[{id:'a',charge:0},{id:'b',charge:1}],bonds:[{id:'c',a:'a',b:'b'}],items:[{id:'d',type:'text',text:'pH'}]};
  const all=['a','b','c','d'],view=inspectSelection(doc,all);
  assert.deepEqual(view.fields.map(f=>f.key),['color']);
  const next=previewField(view,doc,all,'color','#123456');
  for(const row of [...next.atoms,...next.bonds,...next.items]) assert.equal(row.color,'#123456');
  const atoms=inspectSelection(doc,['a','b']);
  assert.equal(field(atoms,'charge').mixed,true);
  assert.throws(()=>previewField(atoms,doc,['a','b'],'charge','1.5'));
  assert.equal(field(inspectSelection(doc,['d']),'textSize').value,15);
});

test('Une liaison empêche une mise à l’échelle qui déplacerait les bornes',()=>{
  const doc=pair();
  doc.links.push({id:'fil',a:{id:'r0',port:0},b:{id:'r1',port:1}});
  const view=inspectSelection(doc,ids);
  assert.ok(!field(view,'scale'));
  assert.ok(field(view,'color'));
  assert.throws(()=>previewField(view,doc,ids,'scale',2));
  assert.deepEqual(inspectSelection(doc,['fil','r0']).fields,[]);
});

test('Les aperçus successifs repartent de l’original et ne changent pas les voisins',()=>{
  const doc=pair(),one=['r0'],view=inspectSelection(doc,one);
  const a=previewField(view,doc,one,'label','Premier');
  const b=previewField(view,doc,one,'label','Second');
  assert.equal(doc.nodes[0].label,'R0');
  assert.equal(a.nodes[0].label,'Premier');
  assert.equal(b.nodes[0].label,'Second');
  assert.equal(b.nodes[1],doc.nodes[1]);
  assert.equal(previewField(view,doc,one,'label','R0'),doc);
});
