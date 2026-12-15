import test from 'node:test';
import assert from 'node:assert/strict';
import {solveCircuit,circuitSolutionText} from '../dist/circuitsolve.js';
const part=(key,label)=>({id:label,key,label,turn:0,x:0,y:0});
const link=(a,port,b,q=0)=>({id:a+b,a:{id:a,port},b:{id:b,port:q}});
const divider={nodes:[part('terminalIn','Ve'),part('resistor','R1'),part('resistor','R2'),part('earth','G'),part('terminalOut','Vs')],
  links:[link('Ve',0,'R1'),link('R1',1,'R2'),link('R2',1,'G'),link('R2',0,'Vs')]};
test('Diviseur à vide, inversion des mesures et unicité',()=>{
  const solved=solveCircuit(divider);
  assert.match(circuitSolutionText(solved),/Unicité/);
  const u=solved.values.find(v=>v.name==='Vs').u;
  assert.match(u,/Ve·R2|R2·Ve/);
  assert.match(u,/R1 \+ R2|R2 \+ R1/);
  const reversed=solveCircuit({...divider,nodes:divider.nodes.map(n=>n.id==='R2'?{...n,sense:[-1,-1]}:n)});
  assert.equal(reversed.values.find(v=>v.name==='R2').u,'−'+u);
  const equal=solveCircuit({...divider,nodes:divider.nodes.map(n=>n.key==='resistor'?{...n,label:'R'}:n)});
  assert.equal(equal.values.find(v=>v.name==='Vs').u,'Ve / 2');
});
test('Diagnostic de contrainte incompatible et de réseau flottant',()=>{
  const conflict={nodes:[part('terminalIn','A'),part('terminalIn','B'),part('earth','G')],links:[link('A',0,'B')]};
  assert.match(circuitSolutionText(solveCircuit(conflict)),/Contradiction/);
  assert.match(circuitSolutionText(solveCircuit({nodes:[part('resistor','A'),part('resistor','B')],links:[]})),/Indétermination/);
});
