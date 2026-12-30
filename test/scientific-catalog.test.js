import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mountPort,mountSymbols,blankMount,validateMount} from '../dist/mounts.js';
import {scientificArt,scientificOpticalKeywords} from '../dist/scientificcatalog.js';

const files=new URL('../data/scientific/',import.meta.url);
const {entries}=JSON.parse(readFileSync(new URL('manifest.json',files),'utf8'));

test('scientific assets are local, licensed individually and linked to real attachment points',()=>{
  const keys=new Set();
  for(const entry of entries) {
    assert.ok(entry.author&&entry.english&&entry.page.startsWith('https://'),entry.id);
    assert.ok(['CC0-1.0','CC-BY-3.0','CC-BY-4.0','MIT','LPPL-1.3c','PD-self'].includes(entry.license),entry.id);
    assert.match(entry.sourceSha256,/^[a-f0-9]{64}$/);
    const svg=readFileSync(new URL(entry.file,files),'utf8');
    assert.match(svg,/<svg\b/);
    if(entry.usage!=='optical') {
      assert.doesNotMatch(svg,/<(?:script|image|foreignObject|use)\b|\bon\w+=/i);
      assert.match(svg,/<desc>/);
    }
    for(const obj of entry.objects) {
      assert.ok(!keys.has(obj.key),obj.key);keys.add(obj.key);
      const spec=mountSymbols.get(obj.key);
      assert.equal(obj.french,spec.name);
      const node={id:'symbol',key:obj.key,x:0,y:0,turn:0};
      assert.deepEqual(obj.anchors,spec.ports.map((_,port)=>{
        const {x,y,dx,dy,kind}=mountPort(node,port);
        return {port,x,y,dx,dy,kind};
      }));
      assert.ok(entry.usage==='optical'?scientificOpticalKeywords[obj.key]:scientificArt.get(obj.key)?.paths.length);
    }
  }
  assert.ok(keys.size>120);
});

test('IEC resistor drawings meet the wire ports before and after rotation, mirroring and scaling',()=>{
  const art=scientificArt.get('resistor');
  const points=art.paths.flatMap(([commands])=>commands.flatMap(([verb,x,y])=>['L','M'].includes(verb)?[[x,y]]:[]));
  const ports=[[-36,0],[36,0]];
  for(const point of ports) assert.ok(points.some(p=>p.every((v,i)=>Math.abs(v-point[i])<.001)));
  const node={id:'resistor1',key:'resistor',x:200,y:100,turn:1,flipX:true,scale:2,label:'R'};
  assert.deepEqual([0,1].map(i=>{const p=mountPort(node,i);return [p.x,p.y];}),[[200,172],[200,28]]);
});

test('laboratory symbol customization saves with its typed ports',()=>{
  const node={id:'res1',key:'chemRound',x:120,y:180,turn:0,flipX:true,label:'Ballon',
    paint:{color:'#165856',opacity:.8,scale:1,weight:1.4}};
  const out=validateMount({...blankMount('chemistry'),nodes:[node]}).nodes[0];
  assert.deepEqual(out.paint,node.paint);
  assert.equal(out.flipX,true);
  assert.deepEqual([0,1].map(i=>mountPort(out,i).kind),['joint','thermal']);
});
