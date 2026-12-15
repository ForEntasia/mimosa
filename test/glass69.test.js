import test from 'node:test';
import assert from 'node:assert/strict';
import {blankMount,connectMount,moveMountNode,mountPort,mountSymbols,validateMount} from '../dist/mounts.js';
import {transformMountSelection} from '../dist/mountselection.js';

const node=(key,id='v')=>({key,id,x:240,y:240,turn:0,label:''});
const mirror=(d,axis)=>transformMountSelection(d,new Map([['v',d.nodes[0]]]),{mirror:{axis,value:240}});
const reopen=d=>validateMount(JSON.parse(JSON.stringify(d)));
function check(d){
  for(const l of d.links){
    const [a,b]=[l.a,l.b].map(r=>mountPort(d.nodes.find(n=>n.id===r.id),r.port));
    assert(Math.hypot(a.x-b.x,a.y-b.y)*1000<1e-6);
    assert(Math.hypot(a.dx+b.dx,a.dy+b.dy)<1e-9);
  }
}
test('Bicol et deux adaptateurs à 30°, miroir solidaire puis réouverture',()=>{
  let d={...blankMount('chemistry'),nodes:[node('chemTwoNeck'),node('chemProbeAdapter','a'),node('chemProbeAdapter','b')]};
  for(const [port,id] of ['a','b'].entries()) d=connectMount(d,{id:'v',port},{id,port:0},'joint'+id);
  d=moveMountNode(d,'v',{angle:30});
  check(d);
  for(const axis of ['x','y']){
    const saved=reopen(mirror(d,axis));
    check(saved);
    assert.deepEqual(saved.links,d.links);
    const back=reopen(mirror(saved,axis));
    back.nodes.forEach((n,i)=>assert(Math.hypot(n.x-d.nodes[i].x,n.y-d.nodes[i].y)<1e-8));
  }
});

import {glassware,licensedGlassArt} from '../dist/glassware.js';
import {mountSymbolSvg} from '../dist/mountview.js';
test('Fiches de verrerie, sources individuelles et séparation palette/feuille',()=>{
  assert.equal(glassware.size,107);
  const ball=glassware.get('chemTwoNeck');
  assert.equal(ball.thumbnail.usage,'palette');
  assert.equal(ball.object,null);
  assert(!licensedGlassArt({...ball.thumbnail,license:''}));
  assert(!licensedGlassArt({...ball.thumbnail,license:'inconnue'}));
  assert.deepEqual(ball.necks.map(p=>[p.port,p.dx,p.dy]),[[0,0,-1],[1,1,0]]);
  assert.equal(ball.fixtures[0].kind,'thermal');
  assert.equal(glassware.get('chemCondenser').fluids.length,2);
  for(const [key,f] of glassware){
    assert(f.source&&f.layers.length&&f.viewBox.every(Number.isFinite),key);
    if(f.thumbnail) assert(licensedGlassArt(f.thumbnail));
    if(f.object) assert.equal(f.object.usage,'object');
    if(f.interior) assert(f.interior.length>=3&&f.interior.flat().every(Number.isFinite));
    const n={...node(key),hideHighlights:true,paint:{color:'#005566',weight:1,scale:1,opacity:.8}};
    const d={...blankMount('chemistry'),nodes:[n]};
    assert.deepEqual(reopen(d).nodes[0],n);
    for(const axis of ['x','y']){
      const turned=moveMountNode(d,'v',{angle:30,scale:1.75});
      const saved=reopen(mirror(turned,axis));
      for(const {port} of f.ports){
        const a=mountPort(turned.nodes[0],port),b=mountPort(saved.nodes[0],port);
        assert.equal(a.kind,b.kind);
        assert.equal(a.port,b.port);
        for(const k of ['x','y']){
          assert(Math.abs(b[k]-(k===axis?480-a[k]:a[k]))<1e-8,key);
          assert(Math.abs(b['d'+k]-(k===axis?-1:1)*a['d'+k])<1e-8,key);
        }
      }
    }
  }
});

test('SVG de feuille après miroir et rotation, reflets indépendants du contour',t=>{
  const prior=globalThis.document;
  t.after(()=>{if(prior) globalThis.document=prior;else delete globalThis.document;});
  globalThis.document={createElementNS:(_,tag)=>({tag,attrs:{},children:[],
    setAttribute(k,v){this.attrs[k]=v;},append(el){this.children.push(el);}})};
  for(const key of ['chemTwoNeck','chemColumn','chemVigreux','chemLongVigreux','chemCondenser','chemSlopedCondenser','chemAddition','chemSepPhases']){
    const n={...node(key),flipX:true,angle:30};
    const sheet=mountSymbolSvg(n),mini=mountSymbolSvg(n,{thumbnail:true});
    assert.equal(sheet.attrs['data-glass-view'],'sheet');
    assert.equal(mini.attrs['data-glass-view'],'thumbnail');
    assert(glassware.get(key).interior,key);
    const paths=g=>g.children.filter(e=>e.tag==='path').map(({attrs})=>({attrs}));
    const matte=paths(mountSymbolSvg({...n,hideHighlights:true}));
    assert(matte.length>0&&matte.length<paths(sheet).length,key);
    assert.deepEqual(matte,paths(sheet).filter(e=>!['highlight','shadow'].includes(e.attrs['data-glass-layer'])));
    assert(!JSON.stringify(sheet).includes('NaN'));
    if(key==='chemTwoNeck'){
      assert.notDeepEqual(paths(sheet),paths(mini));
      const [x,y,a,b]=matte[0].attrs.d.split(' ').filter(v=>Number.isFinite(Number(v))).map(Number);
      const p=mountPort(n,0);
      assert(Math.hypot((x+a)/2-p.x,(y+b)/2-p.y)<1e-8);
    }
  }
});
