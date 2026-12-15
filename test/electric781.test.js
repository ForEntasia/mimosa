import test from 'node:test';
import assert from 'node:assert/strict';
import {instantiateMount,validateMount,mountPort,mountLinkPath,mountExtent,mountSymbols} from '../dist/mounts.js';
import {explainedMountTemplates} from '../dist/mountlibrary.js';
import {solveCircuit} from '../dist/circuitsolve.js';
import {schematicArt} from '../dist/mountart.js';
const template=explainedMountTemplates('physics').find(t=>t.name==='Filtre RC passe-bas, sortie sur C');
let next=0;
const rc=()=>instantiateMount(template,()=>String(++next));

test('v78.1 · longueur locale et sens des fils après rotation et miroir',()=>{
  const d=rc(),r=d.nodes.find(n=>n.key==='resistor');
  const before=solveCircuit(d).values.map(o=>[o.u,o.i]);
  Object.assign(r,{electricStyle:{shape:'us',weight:1.6,length:108},turn:1,flipX:true});
  const copy=validateMount(JSON.parse(JSON.stringify(d)));
  assert.deepEqual(copy,d);
  assert.equal(mountPort(r,0).y,r.y+54);
  assert.equal(mountPort(r,1).y,r.y-54);
  assert.ok(mountExtent(r)[1]>=54);
  for(const link of copy.links){
    const path=mountLinkPath(link,copy);
    for(const [ref,pt] of [[link.a,path[0]],[link.b,path.at(-1)]]){
      const p=mountPort(copy.nodes.find(n=>n.id===ref.id),ref.port);
      assert.deepEqual(pt,[p.x,p.y]);
    }
  }
  assert.deepEqual(solveCircuit(copy).values.map(o=>[o.u,o.i]),before);
});
test('v78.1 · le zigzag reste local au composant',()=>{
  for(const key of ['resistor','variable']){
    const spec=mountSymbols.get(key),regular=schematicArt(key,spec);
    const us=schematicArt(key,spec,'us');
    assert.notDeepEqual(us,regular);
    assert.deepEqual(schematicArt(key,spec),regular);
    assert.equal(regular.length,us.length);
  }
});
test('v78.1 · compatibilité et validation du style',()=>{
  const d=rc();
  assert.deepEqual(validateMount(d),d);
  for(const style of [{length:1},{weight:8},{shape:'unknown'},{length:NaN},{weight:0}]){
    d.nodes.find(n=>n.key==='resistor').electricStyle=style;
    assert.throws(()=>validateMount(d));
  }
  const bad=rc();bad.nodes.find(n=>n.key==='capacitor').electricStyle={shape:'us'};
  assert.throws(()=>validateMount(bad));
});
