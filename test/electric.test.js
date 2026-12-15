import assert from 'node:assert/strict';
import test from 'node:test';
import {blankMount,connectMount,instantiateMount,mountLinkPath,mountPort,mountSymbols,splitElectricWire,validateMount} from '../dist/mounts.js';
import {circuitReport,inspectCircuit,nextCircuitReference} from '../dist/electric.js';
import {explainedMountTemplates,isElectricTemplate} from '../dist/mountlibrary.js';

const makeNode=(id,key,x,y,label='',turn=0)=>({id,key,x,y,label,turn});
const pin=(id,port=0)=>({id,port});
const getModel=name=>{
  const t=explainedMountTemplates('physics').find(t=>t.name===name);
  let id=0;
  return instantiateMount(t,()=>String(++id));
};

test('orthogonal wiring preserves stored bends and can split one segment without connecting a crossing',()=>{
  let model={...blankMount(),nodes:[
    makeNode('a','terminalIn',0,96,'Entrée'),makeNode('b','terminalOut',384,216,'Sortie'),
    makeNode('c','terminalIn',168,0,'Autre',1),makeNode('d','terminalOut',168,312,'Retour',1)
  ]};
  model=connectMount(model,pin('a'),pin('b'),'first');
  model.links[0].bends=[[288,96],[288,216]];
  model=connectMount(model,pin('c'),pin('d'),'crossing');
  model.links[1].bends=[];
  assert.equal(inspectCircuit(model).networks.length,2);
  assert.deepEqual(mountLinkPath(model.links[0],model),[[36,96],[288,96],[288,216],[348,216]]);
  let index=0;
  const {data,ref}=splitElectricWire(model,'first',{x:120,y:99},()=>`new${++index}`);
  const simplified=validateMount(JSON.parse(JSON.stringify(data)));
  assert.deepEqual(data,simplified);
  const added=data.nodes.find(n=>n.id===ref.id);
  assert.deepEqual([added.x,added.y],[120,96]);
  assert.equal(inspectCircuit(data).networks.length,2);
  assert.equal(data.links.length,3);
  assert.deepEqual(mountLinkPath(data.links[1],data),[[36,96],[120,96]]);
  assert.deepEqual(mountLinkPath(data.links[2],data),[[120,96],[288,96],[288,216],[348,216]]);
  assert.throws(()=>validateMount({...data,links:[{...data.links[0],bends:[[12,Infinity]]}]}),/Montage invalide/);
});

test('references, values, label sides and notes survive serializing and named labels join only their networks',()=>{
  const resistor={...makeNode('r','resistor',192,144,'R₁'),value:'4,7 kΩ',note:'Mesure à froid',labelSide:'haut'};
  const values=[
    resistor,makeNode('left','netLabel',72,144,'Vin'),makeNode('right','netLabel',300,144,'Vout'),
    makeNode('alias','netLabel',72,270,'Vin'),makeNode('m','terminalOut',300,270,'Moniteur'),
    makeNode('free','capacitor',510,270,'C₁')
  ];
  let d={...blankMount(),nodes:values};
  d=connectMount(d,pin('left'),pin('r',0),'l');
  d=connectMount(d,pin('r',1),pin('right'),'r2');
  d=connectMount(d,pin('alias'),pin('m'),'l2');
  const roundtrip=validateMount(JSON.parse(JSON.stringify(d)));
  assert.deepEqual(roundtrip.nodes[0],resistor);
  assert.equal(nextCircuitReference('resistor',d.nodes),'R2');
  assert.equal(nextCircuitReference('netLabel',[makeNode('n','netLabel',0,0,'N1')]),'N2');
  const {networks,open}=inspectCircuit(roundtrip);
  assert.equal(networks.length,2);
  assert.deepEqual(networks.find(net=>net.names.includes('Vin')).pins.map(({node})=>node.id).sort(),['m','r']);
  assert.ok(open.some(({node})=>node.id==='free'));
  assert.match(circuitReport(d),/Vin — R₁ borne 1, Moniteur borne 1/);
});

test('reference models have the expected electrical topology and routes',()=>{
  const models=explainedMountTemplates('physics').filter(isElectricTemplate);
  assert.equal(models.length,88);
  for(const name of models.map(t=>t.name)) {
    const d=getModel(name);
    for(const l of d.links) {
      const path=mountLinkPath(l,d);
      assert.ok(path.slice(1).every(([x,y],i)=>path[i][0]===x||path[i][1]===y),name);
    }
  }
  const powered=getModel('ALI · inverseur avec rails ±15 V');
  const amp=powered.nodes.find(n=>n.key==='opampPower');
  const networks=inspectCircuit(powered).networks;
  for(const [name,index] of [['+15 V',3],['−15 V',4],['0',1]]) {
    assert.ok(networks.some(n=>n.names.includes(name)&&n.pins.some(p=>p.node===amp&&p.port===index)));
  }
  const inverse=getModel('ALI · non-inverseur');
  const flipped=inverse.nodes.find(n=>n.key==='opampEuropeanPlus');
  assert.ok(mountPort(flipped,1).y<mountPort(flipped,0).y);
  const graetz=getModel('Pont de Graetz avec filtrage capacitif');
  const sets=inspectCircuit(graetz).networks.map(({pins})=>new Set(pins.map(({node,port})=>node.label+':'+port)));
  for(const pair of [['D₁:1','D₂:1'],['D₃:0','D₄:0'],['C:0','Rcharge:0'],['C:1','Rcharge:1']]) {
    assert.ok(sets.some(set=>pair.every(p=>set.has(p))),pair.join(' → '));
  }
  assert.ok(mountSymbols.get('opamp').glyph.some(glyph=>glyph.value==='∞'));
});

test('numbering labels each conductor once and keeps electrical aliases on their shared node',async()=>{
  const {numberCircuit}=await import('../dist/electric.js');
  const circuit=getModel('Filtre RC passe-bas, sortie sur C');
  const numbered=numberCircuit(validateMount({...circuit,numbered:true}));
  const r=circuit.nodes.find(n=>n.key==='resistor'),c=circuit.nodes.find(n=>n.key==='capacitor');
  assert.equal(numbered.byPin.get(r.id+':1'),numbered.byPin.get(c.id+':0'));
  assert.equal(numbered.byPin.get(c.id+':1').number,'0');
  assert.equal(new Set(numbered.networks.map(n=>n.number)).size,numbered.networks.length);
  assert.equal(validateMount({...circuit,numbered:true}).numbered,true);
});

test('symbolic solver finds RC, RLC and ideal op-amp transfer expressions and detects singular circuits',async()=>{
  const {solveCircuit}=await import('../dist/circuitsolve.js');
  const rc=getModel('Filtre RC passe-bas, sortie sur C');
  let solution=solveCircuit(rc);
  assert.equal(solution.values.find(v=>v.name==='uₛ').u,'uₑ / (p·R₁·C₂ + 1)');
  assert.equal(solution.values.find(v=>v.name==='C₂').i,'p·uₑ·C₂ / (p·R₁·C₂ + 1)');
  solution=solveCircuit(rc,{regime:'dc'});
  assert.equal(solution.values.find(v=>v.name==='C₂').i,'0');
  assert.equal(solution.values.find(v=>v.name==='uₛ').u,'uₑ');
  const inverse=solveCircuit(getModel('ALI · inverseur'));
  assert.equal(inverse.values.find(v=>v.name==='uₛ').u,'−uₑ·R₂ / R₁');
  const rlc=solveCircuit(getModel('Circuit RLC série'));
  assert.equal(rlc.values.find(v=>v.name==='C').u,'E / (p²·L·C + p·R·C + 1)');
  const independent={nodes:[makeNode('a','resistor',0,0,'R1'),makeNode('b','resistor',100,0,'R2')],links:[]};
  assert.equal(solveCircuit(independent).singular,true);
  assert.throws(()=>solveCircuit(getModel('Pont de Graetz à quatre diodes')),/indisponible/);
  assert.throws(()=>solveCircuit(getModel('ALI · Schmitt inverseur')),/réaction négative/);
});

test('object linking chooses matching port categories and callouts keep grouped super- and subscripts',async()=>{
  const {chooseMountConnection,mountCallouts,mountNotation}=await import('../dist/mounts.js');
  const a=makeNode('a','chemWaterTap',36,120),b=makeNode('b','chemCondenser',180,120);
  const c=makeNode('c','chemBuchner',160,100);
  const d={domain:'chemistry',nodes:[a,b,c],links:[]};
  assert.equal(chooseMountConnection(d,{id:'a'},{id:'b'}).kind,'coolant');
  assert.throws(()=>chooseMountConnection(d,{id:'a'},{id:'c'}),/compatible/);
  const annotations=[{x:-7,y:-12,text:'Erlenmeyer',side:'left'},{x:0,y:8,text:'H_{2}O · 1^{2} · 1_{12}',side:'right'}];
  const example=validateMount({...d,nodes:[{...a,callouts:annotations},b,c]});
  const legends=mountCallouts(example);
  assert.equal(legends.length,2);
  assert.deepEqual(legends[1].tip,[a.x,a.y+8]);
  assert.equal(legends[1].lines[0][0].text,'H₂O · 1² · 1₁₂');
  assert.deepEqual(mountNotation('x^{eq}'),[{text:'x',script:0},{text:'eq',script:1}]);
});
