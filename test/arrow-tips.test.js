import test from 'node:test';
import assert from 'node:assert/strict';
import * as geometry from '../dist/mechanics.js';
import {validateMount} from '../dist/mounts.js';
import {blank,validateDoc} from '../dist/model.js';

const tips=['open','full','none'];
const m={style:'dimension',label:'F_{A/B}',curve:.25,offset:12,extensions:true,tips};
test('les rappels relient les ancrages à la cote courbe, même inversée',()=>{
  const a=[0,0],b=[100,0],paths=geometry.mechanicalStroke(a,b,'dimension',m);
  assert.deepEqual(paths[0][16],[50,37]);
  assert.deepEqual(paths[1],[[0,-4],[0,16]]);
  assert.equal(geometry.mechanicalStroke(a,b,'dimension',{...m,extensions:false}).length,1);
  const inverse=geometry.mechanicalStroke(b,a,'dimension',{...m,curve:-.25,offset:-12});
  assert.deepEqual(inverse[0].reverse(),paths[0]);
});
test('les pointes suivent les tangentes et ignorent les tracés nuls',()=>{
  assert.deepEqual(geometry.tipFrames([[2,3],[2,3]]),[]);
  const frames=geometry.tipFrames([[0,0],[20,10],[40,0]]);
  assert.deepEqual(frames[1],[[20,10],[0,10]]);
  assert.deepEqual(frames[0],[[0,0],[20,10]]);
  assert.deepEqual(frames[2],[[40,0],[20,10]]);
});
test('le format natif conserve les pointes et refuse les données invalides',()=>{
  const data={nodes:['a','b'].map((id,i)=>({id,key:'mechanicalPoint',x:i*100,y:0,turn:0,label:''})),
    links:[{id:'l',a:{id:'a',port:0},b:{id:'b',port:0},mechanical:m}]};
  assert.deepEqual(validateMount(data),data);
  const doc=blank();
  doc.items.push({id:'s',type:'shape',style:'line',x:0,y:0,x2:20,y2:20,tips});
  assert.deepEqual(validateDoc(doc).items[0].tips,tips);
  for(const field of [{tips:['open']},{offset:Infinity},{extensions:1}]) {
    const bad=structuredClone(data);
    Object.assign(bad.links[0].mechanical,field);
    assert.throws(()=>validateMount(bad));
  }
});
