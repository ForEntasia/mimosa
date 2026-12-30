import {numberCircuit,circuitPinKey} from './electric.js';
import {mountSymbols} from './mounts.js';
import {singularReason,AlgebraLimit,add,constant,fractionFreeSolve,fractionText,multiply,one,polynomialText,variable,zero} from './circuitalgebra.js';

const resistors=new Set(['resistor','variable','shunt','ntcResistor','photoresistor']);
const capacitors=new Set(['capacitor','polarcap']);
const windings=new Set(['inductor','solenoid']);
const amps=new Set(['opamp','opampPower','opampEuropeanPlus','opampTriangle']);
const positiveSecond=new Set(['dc','ac','cellSupply','generator']);
const voltageSources=new Set([...positiveSecond,'battery','terminalIn','rail','refV']);
const openCircuit=new Set(['open','voltmeter','meter','scopeProbe','terminalOut']);
const idealWire=new Set(['closed','ammeter','fuse']);
const junctions=new Set(['junction','corner','node','earth','netLabel']);
const allowed=new Set([...resistors,...capacitors,...windings,...amps,...voltageSources,...openCircuit,...idealWire,'current','switcher']);
// Only solver stamps count as supported. A reference equation on a card is descriptive.
export function supportsCircuitModel(key){return allowed.has(key);}
// Un schéma se résout si chacun de ses composants a un modèle. Masses et jonctions n’en ont pas besoin.
export function solvableParts(keys){return keys.some(k=>allowed.has(k))&&keys.every(k=>allowed.has(k)||junctions.has(k));}
const sparse=(...pairs)=>{
  const result=new Map();
  for(const [index,coefficient] of pairs) if(index!==undefined) {
    result.set(index,add(result.get(index)??zero,coefficient));
  }
  return result;
};
const goodName=/^[\p{L}][\p{L}\p{N}_]*$/u;

export function solveCircuit(drawing,{regime='laplace',reference}={}) {
  const {networks,byPin}=numberCircuit(drawing);
  const netAt=(node,port)=>byPin.get(circuitPinKey({id:node.id,port}));
  const parts=drawing.nodes.filter(node=>netAt(node,0)&&!junctions.has(node.key));
  if(!parts.length) throw Error('Ajoute des composants électriques et des fils au schéma.');
  const unsupported=parts.filter(({key})=>!supportsCircuitModel(key));
  if(unsupported.length) throw Error('Modèle symbolique indisponible pour '+unsupported.map(n=>n.label||mountSymbols.get(n.key).name).join(', ')+'.');
  const dc=regime==='dc';
  const ground=networks.find(n=>n.number==='0')??networks.find(n=>n.number===reference)??
    parts.map(n=>positiveSecond.has(n.key)?netAt(n,0):n.key==='battery'?netAt(n,1):null).find(Boolean)??networks[0];

  const parameterNodes=new Map();
  const symbols=['p'],parameters=new Map(),descriptions=[];
  function parameter(prefix,node) {
    const source=node.label.trim();
    const base=goodName.test(source)&&source!=='p'?source:prefix;
    const key=prefix+':'+source;
    if(source&&parameters.has(key)) {
      parameterNodes.get(parameters.get(key)).push(node);
      return variable(parameters.get(key));
    }
    let name=base;
    for(let i=1;symbols.includes(name)||!source&&name===base;i++) name=base+'_'+i;
    const index=symbols.length;
    symbols.push(name);parameterNodes.set(index,[node]);
    if(source) parameters.set(key,index);
    descriptions.push(name+' = '+(source||mountSymbols.get(node.key).name)+(node.value?' ['+node.value+']':''));
    return variable(index);
  }

  const unknowns=[],a=[],b=[],headings=[];
  function equation(name,heading) {
    unknowns.push(name);a.push(new Map());b.push(zero);headings.push(heading);
    return unknowns.length-1;
  }
  const voltages=new Map();
  for(const net of networks) if(net!==ground) voltages.set(net,equation('V_'+net.number,'Nœud '+net.number));
  const unknown=(node,port)=>voltages.get(netAt(node,port));
  const negate=poly=>add(zero,poly,-1n);
  const update=(row,col,value)=>{
    if(row===undefined||col===undefined) return;
    const coefficients=a[row],next=add(coefficients.get(col)??zero,value);
    if(next.size) coefficients.set(col,next);else coefficients.delete(col);
  };
  const branch=(start,end,name)=>{
    const col=equation('i['+name+']','Branche '+name);
    update(start,col,one);update(end,col,constant(-1));return col;
  };
  const voltage=(row,start,end)=>{update(row,start,one);update(row,end,constant(-1));};
  const counts=new Map(),results=[];
  const passiveNeighbors=new Map();
  for(const node of parts) {
    if(!resistors.has(node.key)&&!windings.has(node.key)&&!(capacitors.has(node.key)&&!dc)&&!idealWire.has(node.key)) continue;
    const start=netAt(node,0),end=netAt(node,1);
    if(!passiveNeighbors.has(start)) passiveNeighbors.set(start,[]);
    if(!passiveNeighbors.has(end)) passiveNeighbors.set(end,[]);
    passiveNeighbors.get(start).push(end);passiveNeighbors.get(end).push(start);
  }
  function feedback(node) {
    const pending=[netAt(node,2)],minus=netAt(node,0),seen=new Set([ground]);
    while(pending.length) {
      const current=pending.pop();
      if(seen.has(current)) continue;
      if(current===minus) return true;
      seen.add(current);pending.push(...(passiveNeighbors.get(current)??[]));
    }
    return false;
  }
  for(const node of parts) {
    const view=node.label||mountSymbols.get(node.key).name;
    const count=(counts.get(view)??0)+1;counts.set(view,count);
    const name=count>1?view+' #'+count:view,key=node.key;
    const start=unknown(node,0),end=unknown(node,1);
    const across=sparse([start,one],[end,constant(-1)]);
    const terminal=mountSymbols.get(key).ports.length===1;
    const measured=terminal?sparse([start,one]):across;
    const row={name,id:node.id,voltage:measured,current:sparse(),currentConstant:zero};
    if(amps.has(key)) {
      if(!feedback(node)) throw Error('Contre-réaction négative introuvable pour '+name+'. Le modèle ALI linéaire exige une liaison de la sortie vers l’entrée −.');
      const out=unknown(node,2),col=branch(undefined,out,name);
      voltage(col,end,start);
      row.voltage=sparse([out,one]);row.current=sparse([col,one]);row.amp=true;
    } else if(voltageSources.has(key)) {
      const supplied=parameter('E',node),col=branch(start,end,name);
      voltage(col,start,end);
      b[col]=positiveSecond.has(key)?negate(supplied):supplied;
      row.current=sparse([col,one]);
    } else if(key==='current') {
      const imposed=parameter('I',node);
      if(start!==undefined) b[start]=add(b[start],imposed,-1n);
      if(end!==undefined) b[end]=add(b[end],imposed);
      row.currentConstant=imposed;
    } else if(resistors.has(key)||windings.has(key)||idealWire.has(key)||key==='switcher') {
      const throwsTo=key==='switcher'?unknown(node,1):end;
      const col=branch(start,throwsTo,name);
      voltage(col,start,throwsTo);
      if(resistors.has(key)) update(col,col,negate(parameter('R',node)));
      if(windings.has(key)&&!dc) update(col,col,negate(multiply(variable(0),parameter('L',node))));
      row.current=sparse([col,one]);
      if(key==='switcher') {
        row.voltage=sparse([start,one],[throwsTo,constant(-1)]);
        row.note='Position dessinée · borne 1 vers borne 2. Borne 3 ouverte, courant nul.';
      }
    } else if(capacitors.has(key)&&!dc) {
      const admittance=multiply(variable(0),parameter('C',node));
      update(start,start,admittance);update(start,end,negate(admittance));
      update(end,start,negate(admittance));update(end,end,admittance);
      row.current=sparse([start,admittance],[end,negate(admittance)]);
    }
    if(dc&&mountSymbols.get(key).ports.length===2) {
      // Keep passive references before applying display signs. U(p)I(p) is not power.
      row.passive={voltage:row.voltage,current:row.current,constant:row.currentConstant};
    }
    if(node.sense){
      const [u,i]=node.sense;
      if(u<0) row.voltage=new Map([...row.voltage].map(([key,v])=>[key,negate(v)]));
      if(i<0) {
        row.current=new Map([...row.current].map(([key,v])=>[key,negate(v)]));
        row.currentConstant=negate(row.currentConstant);
      }
      row.note=(u>0?'U₁₂':'U₂₁')+' · I '+(i>0?'1 → 2':'2 → 1')+
        (u===i?' · convention récepteur (P reçue = U·I)':' · convention générateur (P reçue = −U·I)');
    }
    results.push(row);
  }
  const poly=p=>polynomialText(p,symbols);
  const simplePower=p=>p.size>1?'('+poly(p)+')':poly(p);
  function form(coefficients,names,value=zero) {
    const pieces=[...coefficients].filter(([,p])=>p.size).map(([id,p])=>p.size===1&&p.has('')&&p.get('')===1n?
      names[id]:p.size===1&&p.has('')&&p.get('')===-1n?'−'+names[id]:simplePower(p)+'·'+names[id]);
    if(value.size) pieces.push(poly(value));
    return pieces.join(' + ').replaceAll('+ −','− ')||'0';
  }
  const equations=a.map((row,i)=>headings[i]+'   '+form(row,unknowns)+' = '+poly(b[i]));
  function measurements(evaluate) {
    return results.map(({passive,...row})=>{
      const result={...row,u:evaluate(row.voltage),i:evaluate(row.current,row.currentConstant)};
      if(passive) {
        const u=evaluate(passive.voltage),i=evaluate(passive.current,passive.constant);
        result.power=u==='0'||i==='0'?'0':'('+u+')·('+i+')';
      }
      return result;
    });
  }
  let solved=null,formal=false,values=[],nodes,diagnosis,transfer;
  const matrix=a.length<=24?a.map(row=>unknowns.map((_,i)=>row.get(i)??zero)):a;
  try {
    solved=unknowns.length?fractionFreeSolve(matrix,b):
      {denominator:one,numerators:[]};
    if(!solved) {
      try {diagnosis=singularReason(matrix,b,symbols);}
      catch(error) {
        if(!(error instanceof AlgebraLimit)) throw error;
        diagnosis='Diagnostic de rang trop complexe.';
      }
    } else {
      const {denominator,numerators}=solved;
      const numerator=(coefficients,extra=zero)=>{
        let total=multiply(extra,denominator);
        for(const [index,coefficient] of coefficients) total=add(total,multiply(coefficient,numerators[index]));
        return total;
      };
      const evaluated=(coefficients,extra)=>fractionText(numerator(coefficients,extra),denominator,symbols);
      transfer={denominator,parameterNodes,symbols,outputs:results.map(row=>({name:row.name,id:row.id,numerator:numerator(row.voltage),currentNumerator:numerator(row.current,row.currentConstant)}))};
      nodes=networks.map(net=>[net.number,net===ground?'0':evaluated(sparse([voltages.get(net),one]))]);
      values=measurements(evaluated);
    }
  } catch(error) {
    if(!(error instanceof AlgebraLimit)) throw error;
    formal=true;
  }
  if(formal) {
    const determinants=unknowns.map((_,i)=>'D'+(i+1)+'/D');
    nodes=networks.map(net=>[net.number,net===ground?'0':determinants[voltages.get(net)]]);
    values=measurements((coefficients,extra)=>form(coefficients,determinants,extra));
  }
  return {ground:ground.number,groundByDefault:!networks.some(n=>n.number==='0')&&!reference,dc,
    diagnosis,transfer,condition:solved?poly(solved.denominator):'det(A)',
    descriptions,equations,nodes,values,unknowns,formal,singular:!solved&&!formal};
}

export function circuitSolutionText(result) {
  const {ground,groundByDefault,dc,descriptions,equations,nodes,values,unknowns,formal,singular}=result;
  const mode=dc?'Continu établi · C ouvert, L court-circuit.':'Domaine de Laplace · conditions initiales nulles. En sinusoïdal établi, poser p = jω.';
  const reference='Référence · '+ground+' (0 V)'+(groundByDefault?' · choisie automatiquement':'');
  if(singular) return [mode,reference,'Le système est singulier.',result.diagnosis,
    groundByDefault?'Aucune masse explicite. Fixer la référence et vérifier la connexion de chaque sous-circuit.':'','',...equations].join('\n');
  const note=formal?'Forme exacte sous réserve de D ≠ 0. D = det(A). Dⱼ est le déterminant de A après remplacement de la colonne j par b. Utilise l’ordre des inconnues indiqué dans le système.':'';
  return [mode,reference,note,
    '1. Fixer la référence puis écrire la loi des nœuds et les relations des branches.',
    '2. Résoudre A·x = b par élimination symbolique. Unicité si '+result.condition+' ≠ 0.',
    '3. Soustraire les potentiels selon la mesure et orienter les courants.',
    '','POTENTIELS DES NŒUDS',...nodes.map(([name,value])=>'V('+name+') = '+value),'',
    'TENSIONS ET COURANTS',
    'Par défaut · U = V(borne 1) − V(borne 2), I orienté de la borne 1 vers la borne 2.',
    ...values.map(({name,u,i,amp,power,note:tip})=>name+'   '+(amp?'U sortie = '+u+'   I sortie = '+i+'   I+ = I− = 0':'U = '+u+'   I = '+i)+(power?'   P reçue = '+power:'')+(tip?'\n  '+tip:'')),
    '','PARAMÈTRES',...descriptions,'','ÉQUATIONS','Ordre des inconnues · '+unknowns.join(', '),...equations].filter(v=>v!==undefined).join('\n');
}

// Les fils et les étiquettes communes sont déjà réunis par numberCircuit.
// Un chemin de retour ne doit jamais emprunter la source examinée.
export function diagnoseCircuit(drawing,regime='laplace') {
  const {byPin}=numberCircuit(drawing),edges=new Map(),parts=[],faults=[];
  const name=n=>n.label||mountSymbols.get(n.key).name;
  const dc=regime==='dc';
  let complete=true;
  for(const node of drawing.nodes) {
    const k=node.key;
    if(junctions.has(k)) continue;
    const at=port=>byPin.get(circuitPinKey({id:node.id,port}));
    const a=at(0),b=at(1);
    if(!a) continue;
    if(!allowed.has(k)||amps.has(k)||!b) {complete=false;continue;}
    parts.push({node,a,b});
    if(openCircuit.has(k)||(dc&&capacitors.has(k))) continue;
    const wire=idealWire.has(k)||k==='switcher'||(dc&&windings.has(k));
    for(const [from,to] of [[a,b],[b,a]]) {
      if(!edges.has(from)) edges.set(from,[]);
      edges.get(from).push({to,node,wire});
    }
  }
  function reaches(start,end,skip,wiresOnly) {
    const seen=new Set([start]);
    for(const net of seen) {
      if(net===end) return true;
      for(const edge of edges.get(net)??[]) {
        if(edge.node!==skip&&(!wiresOnly||edge.wire)) seen.add(edge.to);
      }
    }
    return false;
  }
  for(const {node,a,b} of parts) {
    if(voltageSources.has(node.key)&&reaches(a,b,node,true))
      faults.push({id:node.id,ports:[0,1],message:'Court-circuit sur '+name(node)+' : les deux bornes sont reliées sans résistance. Vérifie le câblage.'});
  }
  for(const {node,a,b} of parts) {
    if(openCircuit.has(node.key)) continue;
    for(const [port,net] of [a,b].entries()) {
      if(net.pins.length===1&&!net.names.length)
        faults.push({id:node.id,ports:[port],message:'Borne en l’air sur '+name(node)+' : vérifie la borne '+(port+1)+'.'});
    }
    if(complete&&(voltageSources.has(node.key)||node.key==='current')&&!reaches(a,b,node,false))
      faults.push({id:node.id,ports:[0,1],message:'Circuit ouvert autour de '+name(node)+' : aucun chemin de retour dans ce régime. Vérifie les fils et les interrupteurs.'});
  }
  return faults;
}
