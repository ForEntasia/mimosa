import test from 'node:test';
import assert from 'node:assert/strict';
import {explainedMountTemplates} from '../dist/mountlibrary.js';
import {instantiateMount,moveMountNode,validateMount} from '../dist/mounts.js';
import {mountSvgExport} from '../dist/mountview.js';
const templates=explainedMountTemplates('chemistry');
test('v72 · nomenclature, mouvement, réouverture et export SVG des TP',t=>{
  const previous=globalThis.document;
  t.after(()=>{globalThis.document=previous;});
  globalThis.document={createElementNS:(_,tag)=>({tag,attrs:{},children:[],
    setAttribute(k,v){this.attrs[k]=v;},append(...items){this.children.push(...items);}})};
  assert.ok(templates.length>=38);
  let i=0;
  for(const template of templates){
    const {parts,flow,variant,connections}=template.practical;
    assert.equal(parts.length,template.nodes.length);
    assert.ok(parts.every(p=>p.name&&p.role));
    assert.ok(flow&&variant&&connections.length);
    const data=instantiateMount(template,()=>String(++i),'chemistry');
    assert.equal(data.links.length,template.links.length,template.name);
    const n=data.nodes.find(n=>n.key==='chemFilledRound')??data.nodes[0];
    const moved=moveMountNode(data,n.id,{x:n.x+24});
    assert.equal(moved.nodes.find(a=>a.id===n.id).x,n.x+24);
    assert.deepEqual(validateMount(JSON.parse(JSON.stringify(moved))),moved);
    for(const mono of [true,false]){
      const svg=mountSvgExport(moved,{mono});
      assert.ok(svg.attrs.width>0&&svg.attrs.height>0);
      assert.doesNotMatch(JSON.stringify(svg),/NaN|Infinity|data-mount-contents/);
    }
  }
  assert.match(templates.find(t=>t.name.includes('Dean')).practical.flow,/retour/);
});
test('v72 · référence manquante avant toute allocation',()=>{
  let ids=0;
  const t=templates.find(t=>t.name.includes('Dean'));
  for(const broken of [{nodes:[...t.nodes,['chemAbsent']]},{links:[...t.links,[3,0,500,0]]},{links:[[3,99,4,0]]}])
    assert.throws(()=>instantiateMount({...t,...broken},()=>String(++ids),'chemistry'),/chemAbsent|pièce 501|P100/i);
  assert.equal(ids,0);
});
