import test from 'node:test';
import assert from 'node:assert/strict';
import {stability,phasor,rootLocus} from '../dist/stability.js';
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' ≠ '+y);
const cubic={a:[1],b:[1,3,3,1]};
test('Trois pôles égaux · K critique de 8 et pulsation √3',()=>{
  const stable=stability(cubic,4),limit=stability(cubic,8),unstable=stability(cubic,12);
  assert.equal(stable.closed.state,'stable');assert.equal(limit.closed.state,'limite');
  assert.equal(unstable.closed.state,'instable');assert.equal(unstable.closed.right,2);
  near(stable.gainMargins[0].db,20*Math.log10(2));
  near(limit.phaseMargins[0].degrees,0);near(limit.barkhausen[0],Math.sqrt(3));
  assert.equal(unstable.barkhausen.length,0);
});
test('Une marge indéfinie ne décide pas de la stabilité',()=>{
  for(const sign of [-1,1]){
    const r=stability({a:[1],b:[sign,1]},.5);
    assert.deepEqual(r.phaseMargins,[]);assert.deepEqual(r.gainMargins,[]);
    assert.equal(r.closed.state,sign===1?'stable':'instable');
  }
});
test('Premier ordre · phase, vecteur complexe et lieu des racines',()=>{
  const h={a:[1],b:[1,1]};
  const r=stability(h,2);
  near(r.phaseMargins[0].omega,Math.sqrt(3));near(r.phaseMargins[0].degrees,120);
  near(phasor(h,1).re,.5);near(phasor(h,1).im,-.5);
  const locus=rootLocus(h,4,1);
  near(locus[0].roots[0].re,-1);near(locus.at(-1).roots[0].re,-5);
});
test('Retour positif · oscillation limite et mode continu distincts',()=>{
  const r=stability({a:[0,1],b:[1,1,1]},1,-1);
  assert.equal(r.closed.state,'limite');near(r.barkhausen[0],1);
  const dc=stability({a:[1],b:[1,1]},1,-1);
  assert.equal(dc.closed.state,'limite');assert.deepEqual(dc.barkhausen,[]);
  assert.throws(()=>stability({a:[1],b:[1]},1,-1));
});
test('Pôle imaginaire double instable et deux paires simples voisines',()=>{
  const repeated=stability({a:[1],b:[1,0,4,0,1]},3);
  assert.equal(repeated.closed.state,'instable');
  assert.equal(repeated.barkhausen.length,1);
  const simple=stability({a:[1],b:[1.00001,0,4.00001,0,1]},3.00001);
  assert.equal(simple.closed.state,'limite');
});
test('Intégrateur · marge de phase seule et lieu singulier signalé',()=>{
  const r=stability({a:[1],b:[0,1]},1);
  near(r.phaseMargins[0].degrees,90);
  assert.deepEqual(r.gainMargins,[]);
  assert.equal(rootLocus({a:[1,1],b:[2,1]},2,-1)[50].roots,null);
});
