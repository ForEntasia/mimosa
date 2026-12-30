import {modelFor,cleanRealModel} from './nonideal.js';
import {solveRealMatrix,fractionText} from './circuitalgebra.js';
import {numberCircuit,circuitPinKey} from './electric.js';
import {mountSymbols} from './mounts.js';
import {readSI} from './bode.js';

const label=n=>n.label||mountSymbols.get(n.key).name;
const references=new Set(['earth','junction','node','corner','netLabel']);
const flipped=new Set(['dc','ac','cellSupply','generator']);
export function nominalValue(n){
  const unit=modelFor(n.key)?.unit;
  if(!unit) return null;
  let raw=String(n.value??'').trim().replace('−','-'),sign=1;
  if(unit==='V'||unit==='A'){
    if(raw.startsWith('-')) sign=-1;
    raw=raw.replace(/^[+-]/,'');
    if(raw.endsWith(unit)) raw=raw.slice(0,-1);
  }
  const v=sign*readSI(raw,unit);
  if(!Number.isFinite(v)||Math.abs(v)>1e12||(['Ω','F','H'].includes(unit)&&v<=0))
    throw Error(label(n)+' · renseigner une valeur en '+unit+' (préfixes p, n, µ, m, k, M ou G).');
  return v;
}

// One current unknown per component. Each row represents a terminal relation,
// including an open circuit (I = 0) or an ideal short (U = 0).
export function solveMeasured(d,{real=false,hz=0,temperature=20,offsets=new Map(),reference='',controls=new Map(),potentials=false,explain=false,phasors=false,dynamics=null,stages=null}={}){
  if(!Number.isFinite(hz)||hz<0||hz>1e10||!Number.isFinite(temperature)||temperature<=-273.15||temperature>2000)
    throw Error('Fréquence de 0 à 10¹⁰ Hz et température entre −273,15 °C (exclu) et 2 000 °C.');
  const w=2*Math.PI*hz,{networks,byPin}=numberCircuit(d);
  const net=(n,port)=>byPin.get(circuitPinKey({id:n.id,port}));
  const parts=d.nodes.filter(n=>!references.has(n.key)&&net(n,0));
  if(!parts.length) throw Error('Aucun circuit électrique à calculer.');
  const model=n=>stages?.has(n.id)?{type:'amp'}:modelFor(n.key);
  const unknown=parts.find(n=>!model(n));
  if(unknown) throw Error(label(unknown)+' · modèle numérique indisponible.');
  const ground=networks.find(n=>n.number==='0')??networks.find(n=>n.number===reference)??
    (stages?{number:'0'}:null)??parts.map(n=>flipped.has(n.key)?net(n,0):n.key==='battery'?net(n,1):null).find(Boolean);
  if(!ground) throw Error('Ajouter une masse ou choisir une référence.');
  const used=new Set([ground]),diodes=[];
  const data=parts.map(n=>{
    const {type}=model(n),amp=type==='amp';
    const cfg=real&&n.realModel?cleanRealModel(n.key,n.realModel):{};
    const delta=offsets.get(n.id)??0;
    const control=controls.get(n.id);
    let v=control?0:nominalValue(n);
    if(v!==null) v*=1+delta*(cfg.tolerance??0)/100;
    if(type==='R'){
      v*=1+(cfg.alpha??0)*1e-6*(temperature-20);
      if(v<=0) throw Error(label(n)+' · résistance non positive à cette température.');
    }
    const a=net(n,0),b=net(n,1)??ground,out=amp?net(n,2):null;
    used.add(a);used.add(b);if(out) used.add(out);
    const index=diodes.length;
    if(type==='diode') diodes.push(n);
    return {n,a,b,out,type,cfg,v,index};
  });
  const nodes=[...used].filter(n=>n!==ground),order=new Map(nodes.map((n,i)=>[n,i]));
  const size=nodes.length+data.length,total=hz?size*2:size;
  if(size>96) throw Error('Limite de 96 inconnues. Isoler un sous-circuit.');
  if(diodes.length>6) throw Error('Six diodes au maximum par calcul.');
  if(hz&&diodes.length) throw Error('Diodes par morceaux disponibles en continu uniquement.');
  function attempt(mask){
    const rows=Array.from({length:total},()=>new Float64Array(total+1));
    function stamp(i,j,r,q=0){
      if(i===undefined||j===undefined) return;
      rows[i][j]+=r;
      if(hz){rows[i][size+j]-=q;rows[size+i][j]+=q;rows[size+i][size+j]+=r;}
    }
    for(const [k,{a,b,out,cfg,type,n,v,index}] of data.entries()){
      const x=order.get(a),y=order.get(b),z=order.get(out),i=nodes.length+k;
      const control=controls.get(n.id);
      if(control){
        const {plus,minus,gain}=control;
        const pos=networks.find(t=>t.number===plus),neg=networks.find(t=>t.number===minus);
        if(!['I','V'].includes(type)||!Number.isFinite(gain)||!used.has(pos)||!used.has(neg)||pos===neg)
          throw Error('Commande invalide · vérifier le gain et les deux réseaux de commande.');
        const coefficient=flipped.has(n.key)?gain:-gain;
        stamp(i,order.get(pos),coefficient);stamp(i,order.get(neg),-coefficient);
      }
      const rs=cfg.seriesR??0,cs=w*(cfg.strayC??0),ls=w*(cfg.strayL??0);
      const across=(r=1,q=0)=>{stamp(i,x,r,q);stamp(i,y,-r,-q);};
      const series=(r,q=0,e=0)=>{across();stamp(i,i,-r,-q);rows[i][total]=e;};
      const parallel=(g,q)=>{across(g,q);stamp(i,i,-1);};
      if(type==='amp'){
        // Output current is positive when delivered to the load.
        stamp(z,i,-1);
        const stage=stages?.get(n.id);
        if(stage){
          if(stage.forced!=null){stamp(i,z,1);rows[i][total]=stage.forced;}
          else {
            // (1/A0 + p/(2π ft)) Vs = V+ − V−. Implicit Euler in time.
            stamp(i,y,1);stamp(i,x,-1);
            stamp(i,z,-stage.inverse,-hz/stage.gbw);
            rows[i][total]=-stage.history;
          }
          continue;
        }
        stamp(i,y,1);stamp(i,x,-1);
        const inverse=cfg.gain?1/cfg.gain:0;
        stamp(i,z,-inverse);stamp(i,i,-rs*inverse);
        const g=cfg.inputR?1/cfg.inputR:0;
        stamp(x,x,g);stamp(y,y,g);stamp(x,y,-g);stamp(y,x,-g);
        continue;
      }
      stamp(x,i,1);stamp(y,i,-1);
      if(dynamics&&(type==='C'||type==='L')){
        // h=0 fixes the state during initialization and switching.
        // Use backward Euler for slew-limited stages and trapezoidal integration otherwise.
        const {h,previous}=dynamics,old=previous.get(n.id),k=h/(2*v);
        if(dynamics.euler){
          if(type==='C') series(2*k,0,old.u);
          else {stamp(i,i,1);across(-2*k);rows[i][total]=old.i;}
        }else if(type==='C') series(k,0,old.u+k*old.i);
        else {stamp(i,i,1);across(-k);rows[i][total]=old.i+k*old.u;}
      }else if(type==='R'||type==='L'){
        // Series branch r+jx in parallel with a stray capacitor.
        const r=type==='R'?v:rs,t=type==='R'?ls:w*v;
        across(1-t*cs,r*cs);stamp(i,i,-r,-t);
      }else if(type==='C'){
        const g=cfg.leakR?1/cfg.leakR:0,t=w*v;
        across(g,t);stamp(i,i,-1-g*rs+t*ls,-g*ls-t*rs);
      }else if(type==='I'){
        stamp(i,i,1);if(cfg.outputR) across(-1/cfg.outputR);
        rows[i][total]=v;
      }else if(type==='V') series(rs,0,flipped.has(n.key)?-v:v);
      else if(type==='diode'){
        if(mask&(1<<index)) series(rs,0,cfg.drop??0);
        else parallel(cfg.reverseR?1/cfg.reverseR:0,0);
      }else if(type==='meter') parallel(cfg.inputR?1/cfg.inputR:0,cs);
      else if(type==='open') parallel(0,0);
      else if(type==='wire'||type==='ammeter') series(rs);
      else throw Error('Composant sans équation numérique.');
    }
    const system=explain&&!hz?rows.map(r=>Array.from(r)):null;
    const x=solveRealMatrix(rows);
    const potential=(n,shift=0)=>n===ground?0:x[order.get(n)+shift];
    const values=[];
    for(const [k,{n,a,b,out,cfg,type,index}] of data.entries()){
      const u=s=>out?potential(out,s):potential(a,s)-potential(b,s);
      const i=nodes.length+k,ur=u(0),ui=hz?u(size):0,ir=x[i],ii=hz?x[size+i]:0;
      let state='';
      if(type==='diode'){
        const on=!!(mask&(1<<index));
        if(on?ir< -1e-12:ur>(cfg.drop??0)+1e-10) return null;
        state=on?'passante':'bloquée';
      }
      const [su,si]=n.sense??[1,1];
      values.push({id:n.id,label:label(n),state,...(out&&stages?{delta:potential(b)-potential(a)}:{}),
        ...(phasors?{passive:{ur,ui,ir,ii}}:{}),
        u:hz?Math.hypot(ur,ui):su*ur,i:hz?Math.hypot(ir,ii):si*ir,
        phaseU:hz&&(ur||ui)?Math.atan2(su*ui,su*ur)*180/Math.PI:null,
        phaseI:hz&&(ir||ii)?Math.atan2(si*ii,si*ir)*180/Math.PI:null,
        power:out?null:ur*ir+ui*ii});
    }
    const result={values,reference:ground.number,hz,temperature};
    if(system) result.trace={
      system,solution:Array.from(x),triangular:rows.map((r,i)=>Array.from(r).slice(i)),
      nodes:nodes.map(n=>n.number),branches:data.map(({n,a,b,out})=>({id:n.id,label:label(n),a:a.number,b:b.number,out:out?.number}))
    };
    if(potentials&&hz) result.quadrature=new Map([...used].map(net=>[net.number,potential(net,size)]));
    if(potentials) result.potentials=new Map([...used].map(net=>[net.number,potential(net)]));
    return result;
  }
  let failure;
  for(let mask=0;mask<2**diodes.length;mask++){
    try {const result=attempt(mask);if(result) return result;}
    catch(error){if(!diodes.length||!error.message.startsWith('Système indéterminé')) throw error;failure=error;}
  }
  throw failure??Error('Aucun état de diode compatible avec le montage.');
}

export function compareModels(d,settings={}){
  const options={...settings,offsets:new Map()};
  const ideal=solveMeasured(d,{...options,real:false}),real=solveMeasured(d,{...options,real:true});
  const varying=d.nodes.filter(n=>n.realModel?.tolerance);
  const ranges=real.values.map(row=>({min:row.u,max:row.u}));
  if(varying.length>6) throw Error('Limiter les tolérances à six composants pour explorer les combinaisons.');
  const count=varying.length?2**varying.length:0;
  if(count*2**d.nodes.filter(n=>modelFor(n.key)?.type==='diode').length>128) throw Error('Trop de combinaisons de diodes et de tolérances.');
  for(let mask=0;mask<count;mask++){
    const offsets=new Map(varying.map((n,i)=>[n.id,mask&(1<<i)?1:-1]));
    const test=solveMeasured(d,{...options,real:true,offsets});
    test.values.forEach(({u},i)=>{ranges[i].min=Math.min(ranges[i].min,u);ranges[i].max=Math.max(ranges[i].max,u);});
  }
  return {ideal,real,ranges,count};
}

export function measurementText(report){
  const {ideal,real,ranges,count}=report;
  const fmt=x=>x.toLocaleString('fr-FR',{maximumSignificantDigits:6,useGrouping:false});
  const phase=x=>x===null?'':' ∠ '+fmt(x)+'°';
  const lines=[
    'Référence '+real.reference+' · '+fmt(real.temperature)+' °C · '+(real.hz?fmt(real.hz)+' Hz, valeurs efficaces':'continu établi'),
    'U et I selon les flèches du dessin, sinon de P1 vers P2. Puissance reçue en convention passive.',
    'ALI · tension de sortie et courant fourni, sans saturation.',
    count?count+' combinaisons de tolérances · plage observée avec le nominal, sans garantie d’extrêmes intérieurs.':''
  ].filter(Boolean);
  real.values.forEach((v,i)=>{
    const a=ideal.values[i],r=ranges[i],delta=v.u-a.u;
    lines.push('',v.label+(v.state?' · '+v.state:''),
      'Idéal   '+fmt(a.u)+' V'+phase(a.phaseU)+'   '+fmt(a.i)+' A'+phase(a.phaseI),
      'Réel    '+fmt(v.u)+' V'+phase(v.phaseU)+'   '+fmt(v.i)+' A'+phase(v.phaseI),
      'ΔU = '+fmt(delta)+' V'+(a.u?' ('+fmt(100*delta/a.u)+' %)':'')+(v.power===null?'':' · P = '+fmt(v.power)+' W'));
    if(count) lines.push('U observée de '+fmt(r.min)+' à '+fmt(r.max)+' V');
  });
  return lines.join('\n');
}


// Écrire les valeurs dans les fractions d'origine sans interpréter les étiquettes comme du code.
const decimalSI=value=>String(Number(value.toPrecision(9))).replace('.',',').replace(/^-/, '−');
export function electricalReading(value,unit){
  if(!Number.isFinite(value)) throw Error('Résultat hors plage numérique.');
  const scale=value===0?0:Math.max(-4,Math.min(3,Math.floor(Math.log10(Math.abs(value))/3)));
  return decimalSI(value/1000**scale)+' '+['p','n','µ','m','','k','M','G'][scale+4]+unit;
}
export function circuitNumbers(drawing,solution){
  const {transfer,ground,dc,values}=solution;
  if(!transfer) throw Error('Le calcul numérique nécessite une solution déterminée.');
  const symbols=[...transfer.symbols],missing=[];
  for(const [index,nodes] of transfer.parameterNodes){
    if(!dc&&nodes.some(n=>['C','L'].includes(modelFor(n.key)?.type)))
      throw Error('Pour ce circuit, choisis « Continu établi » ou utilise l’analyse en fréquence.');
    const numbers=[];
    for(const node of nodes){
      try{
        const value=nominalValue(node);
        if(value===null) throw Error(symbols[index]+' · modèle numérique indisponible.');
        numbers.push(value);
      }catch(error){missing.push(error.message);}
    }
    if(new Set(numbers).size>1) throw Error(symbols[index]+' désigne des valeurs différentes. Donne un nom distinct à chaque composant.');
    if(numbers.length) symbols[index]=numbers[0]<0?'('+decimalSI(numbers[0])+')':decimalSI(numbers[0]);
  }
  if(missing.length) throw Error([...new Set(missing)].join(' '));
  const measured=solveMeasured(drawing,{reference:ground});
  const byId=new Map(measured.values.map(row=>[row.id,row]));
  return transfer.outputs.map(({id,numerator,currentNumerator},index)=>{
    const row=byId.get(id);
    if(!row) throw Error('Mesure indisponible pour '+values[index].name+'.');
    return {...values[index],subU:fractionText(numerator,transfer.denominator,symbols),
      subI:fractionText(currentNumerator,transfer.denominator,symbols),
      answer:'U = '+electricalReading(row.u,'V')+' · I = '+electricalReading(row.i,'A')};
  });
}

// Saisie de la valeur nominale d'un composant. Les textes des autres ateliers restent libres.
export function normalizeElectricalValue(key,input){
  const unit=modelFor(key)?.unit,raw=input.trim();
  if(!unit||!raw||/^\p{L}[\d₀-₉]*$/u.test(raw)) return raw;
  const example={Ω:'10 kΩ',F:'47 µF',H:'2 mH',V:'10 V',A:'5 mA'}[unit];
  const invalid=()=>{throw Error('Valeur non reconnue. Exemple : '+example+'.');};
  let text=raw.replace(/\s/g,'').replace('−','-').replace(/ohms?$/i,'Ω');
  if(unit==='Ω') text=text.replace(/^(\d+)([RrkKMm])(\d+)Ω?$/,(_,a,p,b)=>a+'.'+b+(/[Rr]/.test(p)?'':p));
  const match=text.match(/^([+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:[eE][+-]?\d+)?)([pnuµμmkKMG]?)([ΩFHVA]?)$/);
  if(!match||match[3]&&match[3]!==unit) invalid();
  let num;
  try {num=nominalValue({key,label:'',value:match[1]+match[2]});}catch{invalid();}
  if(num===0&&/[1-9]/.test(match[1].split(/[eE]/)[0])) invalid();
  const scale=num===0?0:Math.max(-4,Math.min(3,Math.floor(Math.log10(Math.abs(num))/3)));
  const digits=Number((num/1000**scale).toPrecision(15));
  const prefix=['p','n','µ','m','','k','M','G'][scale+4];
  return String(digits).replace('.',',')+' '+prefix+unit;
}
