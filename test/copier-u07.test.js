import test from 'node:test';
import assert from 'node:assert/strict';
import {alignMove} from '../dist/alignement.js';

const box=(x,y,w=0,h=0)=>({x,y,w,h});
test('M31 · un bord ou un centre se colle, avec un trait entre les deux objets',()=>{
  const found=alignMove([box(0,0,40,20)],[box(200,103,60,14)],{dx:50,dy:98,radius:6});
  assert.equal(found.dx,50);
  assert.equal(found.dy,97);
  assert.deepEqual(found.guides,[{axis:'y',at:117,from:50,to:260}]);
});
test('M31 · hors de portée rien ne bouge, et l’objet le plus proche gagne',()=>{
  assert.deepEqual(alignMove([box(0,0)],[box(100,100)],{dx:80,dy:80,radius:6}),{dx:80,dy:80,guides:[]});
  assert.equal(alignMove([box(0,0)],[box(100,0),box(104,0)],{dx:103,dy:50,radius:6}).dx,104);
  assert.deepEqual(alignMove([],[box(0,0)],{dx:1,dy:2}),{dx:1,dy:2,guides:[]});
});
