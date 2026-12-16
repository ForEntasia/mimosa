import {numberCircuit} from './electric.js';
import {solveRealMatrix} from './circuitalgebra.js';
import {nominalValue} from './measured.js';
import {modelFor} from './nonideal.js';

const diodes=['diode','schottky','led','zener'];
const transistor=n=>['npn','mos'].includes(n.key);
const active=n=>diodes.includes(n.key)||transistor(n);
const fmt=x=>Number(x.toPrecision(6)).toString().replace('.',',');
const norm=a=>Math.max(0,...a.map(Math.abs));
const tau=2*Math.PI;
// Exponential junction continued by its tangent beyond 20 mA.
function junction(v,knee,s=.04){
  const limit=Math.log(20),x=(v-knee)/s;
  const e=Math.exp(Math.min(limit,x));
  return .001*(e*(1+Math.max(0,x-limit))-Math.exp(-knee/s));
}
function law(key,v,control,cfg){
  if(key==='mos'){
    const a=Math.max(0,control-cfg.threshold),b=Math.max(0,control-cfg.threshold-v);
    return .5*cfg.kappa*(a*a-b*b);
  }
  if(key==='npn'){
    const forward=junction(control,.65,.026),reverse=junction(control-v,.65,.026);
    return forward-2*reverse;
  }
  const knee=key==='schottky'?.32:key==='led'?1.8:cfg.knee;
  return v*3e-10+junction(v,knee)-(key==='zener'?junction(-v,cfg.zener,.03):0);
}
const settings={iterations:80,tol:1e-10,knee:.65,zener:5.1,beta:100,threshold:2,kappa:.05};

export function nonlinearCircuit(d,options={}){
  const cfg={...settings,...options};
  if(!Number.isInteger(cfg.iterations)||cfg.iterations<1||cfg.iterations>200||!(cfg.tol>=1e-13&&cfg.tol<=1e-6)||
    !['knee','zener','beta','threshold','kappa'].every(k=>Number.isFinite(cfg[k])&&cfg[k]>0))
    throw Error('Vérifier les paramètres positifs, la tolérance et les itérations (1 à 200).');
  const {byPin}=numberCircuit(d);
  const net=(n,p=0)=>byPin.get(n.id+':'+p);
  const nodes=d.nodes.filter(n=>net(n)),source=nodes.find(n=>n.key==='terminalIn');
  const devices=nodes.filter(active),probe=devices.find(n=>n.id===cfg.probe)??devices[0];
  if(!source||!probe) throw Error('Choisir un montage avec une borne d’entrée et une diode, un NPN ou un MOS.');
  if(nodes.filter(n=>n.key==='terminalIn').length>1) throw Error('Conserver une seule entrée.');
  const output=nodes.find(n=>n.key==='terminalOut');
  // The library bridge uses terminalOut as the second AC terminal.
  // Identify the DC rails by diode orientation, independently of part order.
  let bridge=false,loadPins;
  if(!nodes.some(n=>n.key==='earth')&&devices.length===4&&devices.every(n=>n.key==='diode')&&output){
    const ac=[net(source),net(output)];
    const plus=devices.filter(n=>ac.includes(net(n))).map(n=>net(n,1));
    const minus=devices.filter(n=>ac.includes(net(n,1))).map(n=>net(n));
    const connects=(a,b)=>devices.some(n=>net(n)===a&&net(n,1)===b);
    if(new Set([...ac,...plus,...minus]).size!==4||!ac.every(p=>connects(p,plus[0])&&connects(minus[0],p)))
      throw Error('Vérifier les quatre branches du pont et les bornes alternatives.');
    loadPins=[plus[0],minus[0]];
    if(!nodes.some(n=>modelFor(n.key)?.type==='R'&&loadPins.every(p=>net(n)===p||net(n,1)===p)))
      throw Error('Charge résistive absente du pont.');
    bridge=true;
  }
  const fixed=new Map(),parts=[],used=new Set();
  function fix(p,v){
    if(fixed.has(p)&&fixed.get(p)!==v) throw Error('Sources de tension incompatibles sur un même réseau.');
    fixed.set(p,v);
  }
  for(const n of nodes){
    const type=modelFor(n.key)?.type;
    if(n===source) fix(net(n),null);
    else if(n.key==='earth'||(bridge&&n===output)) fix(net(n),0);
    else if(['refV','rail'].includes(n.key)) fix(net(n),nominalValue(n));
    else if(['junction','corner','node','netLabel','terminalOut'].includes(n.key)) continue;
    else if(active(n)||['R','C','amp'].includes(type)){
      const pins=[net(n),net(n,1)];
      if(transistor(n)||type==='amp') pins.push(net(n,2));
      pins.forEach(p=>used.add(p));
      parts.push({n,type,pins,value:['R','C'].includes(type)?nominalValue(n):null});
    }else throw Error('Modèle non pris en charge · '+(n.label||n.key));
  }
  const order=new Map([...used].filter(p=>!fixed.has(p)).map((p,i)=>[p,i]));
  const size=order.size;
  if(size>32||parts.length>64) throw Error('Isoler un sous-circuit de 32 tensions inconnues et 64 composants au plus.');
  if(!used.has(net(source))) throw Error('Entrée déconnectée.');
  const pin=(n,p=0)=>order.get(net(n,p));
  const voltage=(x,p,input)=>fixed.has(p)?fixed.get(p)??input:x[order.get(p)];
  const outputPins=loadPins?loadPins:output?[net(output)]:transistor(probe)?[net(probe,1)]:[net(probe,1),net(probe)];
  if(outputPins.some(p=>!used.has(p)&&!fixed.has(p))) throw Error('Sortie flottante.');
  const read=(x,input)=>voltage(x,outputPins[0],input)-(outputPins.length===2?voltage(x,outputPins[1],input):0);
  const positive=pin(probe,transistor(probe)?1:0),negative=pin(probe,transistor(probe)?2:1);
  function residual(x,input,history=null,freeze=false){
    const y=Array(size).fill(0),amps=[];
    const stamp=(p,v)=>{if(order.has(p)) y[order.get(p)]+=v;};
    for(const {n,type,pins,value} of parts){
      if(freeze&&n===probe) continue;
      const [a,b,c]=pins,[u,v,w]=pins.map(p=>voltage(x,p,input));
      if(type==='amp'){
        if(!order.has(c)||amps.some(t=>t.c===c)) throw Error('Sortie ALI déjà imposée.');
        amps.push({c,delta:v-u,w});continue;
      }
      if(transistor(n)){
        const ic=law(n.key,v-w,u-w,cfg);
        const ib=n.key==='npn'?junction(u-w,.65,.026)/cfg.beta+junction(u-v,.65,.026):0;
        stamp(a,ib);stamp(b,ic);stamp(c,-ib-ic);continue;
      }
      let i;
      if(type==='R') i=(u-v)/value;
      else if(type==='C') i=history?value*(u-v-history.caps.get(n.id))/history.dt:0;
      else i=law(n.key,u-v,0,cfg);
      stamp(a,i);stamp(b,-i);
    }
    for(const {c,delta,w} of amps){
      // Projected form of Vs = clip(10^5 (V+ − V−), ±15 V).
      y[order.get(c)]=(w-Math.max(-15,Math.min(15,w+delta-w/1e5)))/1000;
    }
    return y;
  }
  function jacobian(x,input,history,freeze=false){
    const matrix=Array.from({length:size},()=>new Float64Array(size+1));
    for(let j=0;j<size;j++){
      const delta=1e-6*Math.max(1,Math.abs(x[j])),a=x.slice(),b=x.slice();
      a[j]+=delta;b[j]-=delta;
      const plus=residual(a,input,history,freeze),minus=residual(b,input,history,freeze);
      for(let i=0;i<size;i++) matrix[i][j]=(plus[i]-minus[i])/(2*delta);
    }
    return matrix;
  }
  function solve(x,input,history){
    let error=Infinity;
    for(let iter=0;iter<=cfg.iterations;iter++){
      const y=residual(x,input,history);
      error=norm(y);
      if(error<=cfg.tol) return {x,iter,error};
      if(iter===cfg.iterations) break;
      const matrix=jacobian(x,input,history);
      matrix.forEach((row,i)=>row[size]=-y[i]);
      const step=solveRealMatrix(matrix);
      let next;
      for(let alpha=1;alpha>=1e-10;alpha/=2){
        const test=x.map((v,i)=>v+alpha*step[i]);
        for(const p of parts) if(p.type==='amp'){const k=order.get(p.pins[2]);test[k]=Math.max(-15,Math.min(15,test[k]));}
        if(norm(residual(test,input,history))<error){next=test;break;}
      }
      if(!next) break;
      x=next;
    }
    throw Error('Non-convergence à '+fmt(input)+' V · résidu '+fmt(error)+'. Vérifier le câblage, les valeurs et la limite d’itérations.');
  }
  function point(input){
    if(!Number.isFinite(input)) throw Error('Polarisation invalide.');
    const {x,iter,error}=solve(Array(size).fill(0),input,null);
    const v=p=>voltage(x,net(probe,p),input);
    const drop=transistor(probe)?v(1)-v(2):v(0)-v(1),control=transistor(probe)?v(0)-v(2):0;
    const curve=t=>law(probe.key,t,control,cfg);
    const device={v:drop,i:curve(drop),control};
    const matrix=jacobian(x,input,null),step=1e-6;
    const a=residual(x,input+step),b=residual(x,input-step);
    matrix.forEach((row,i)=>row[size]=(b[i]-a[i])/(2*step));
    const dx=solveRealMatrix(matrix);
    const gain=(read(x.map((v,i)=>v+step*dx[i]),input+step)-read(x,input))/step;
    let loadR=null;
    try{
      const external=jacobian(x,input,null,true);
      if(positive!==undefined) external[positive][size]-=1;
      if(negative!==undefined) external[negative][size]+=1;
      const test=solveRealMatrix(external);
      loadR=(test[negative]??0)-(test[positive]??0);
    }catch{ /* No unique external tangent, e.g. a floating reference. */ }
    return {u:read(x,input),device,loadR,gain,curve,iter,error};
  }
  function sweep(bias,amplitude,hz,count=320){
    if(![bias,amplitude,hz].every(Number.isFinite)||amplitude<=0||hz<=0||!Number.isInteger(count)||count<16||count>2048)
      throw Error('Vérifier la sinusoïde et le nombre de points.');
    let x=Array(size).fill(0);
    const history={dt:2/(count*hz),caps:new Map(parts.filter(p=>p.type==='C').map(p=>[p.n.id,0]))};
    return Array.from({length:count+1},(_,j)=>{
      const input=bias+amplitude*Math.sin(2*tau*j/count);
      const state=solve(x,input,history.caps.size?history:null);
      x=state.x;
      for(const {n,type,pins} of parts) if(type==='C') history.caps.set(n.id,voltage(x,pins[0],input)-voltage(x,pins[1],input));
      return {time:j*history.dt,input,u:read(x,input)};
    });
  }
  return {point,sweep,probe,bridge:!!bridge,source};
}

function plot(title,series,left,right,low,high,q){
  const x=v=>80+425*(v-left)/(right-left),y=v=>190-152*(v-low)/(high-low);
  const label=v=>fmt(Number(v.toPrecision(3)));
  let svg='<svg viewBox="0 0 530 228" width="100%" role="img" aria-label="'+title+'" style="background:white;font:14px sans-serif;fill:#25324a">'+
    '<text x="12" y="21">'+title+'</text>';
  for(let i=0;i<=4;i++){
    const a=left+(right-left)*i/4,b=low+(high-low)*i/4;
    svg+='<path stroke="#d7dfea" d="M80 '+y(b)+'H505 M'+x(a)+' 38V190"/>'+
      '<text text-anchor="end" x="75" y="'+(y(b)+5)+'">'+label(b)+'</text>'+
      '<text text-anchor="'+(i===4?'end':'middle')+'" x="'+x(a)+'" y="212">'+label(a)+'</text>';
  }
  svg+='<svg x="80" y="38" width="425" height="152" overflow="hidden">';
  series.forEach((s,i)=>{
    svg+='<polyline stroke="'+(i?'#bf520c':'#0968ac')+'" stroke-width="2.4" fill="none" points="'+
      s.map(([a,b])=>(x(a)-80).toFixed(2)+','+(y(b)-38).toFixed(2)).join(' ')+'"/>';
  });
  if(q) svg+='<circle cx="'+(x(q[0])-80)+'" cy="'+(y(q[1])-38)+'" r="5" fill="#162435" stroke="white"/>';
  return svg+'</svg></svg>';
}
function characteristic(p,isTransistor){
  const {v,i}=p.device,mA=i*1000,r=p.loadR;
  const span=isTransistor?Math.max(3,Math.abs(v)*1.1):.22;
  const low=Math.min(0,mA)-Math.max(.25,Math.abs(mA)*.5),high=Math.max(0,mA)+Math.max(.25,Math.abs(mA)*.5);
  const series=[Array.from({length:201},(_,k)=>{
    const a=v+span*(k-100)/100;
    return [a,p.curve(a)*1000];
  })];
  if(r!==null) series.push([low,high].map(b=>[v+(mA-b)*r/1000,b]));
  return plot('I (mA) selon U (V) · composant en bleu'+(r===null?'':' · charge en orange'),series,v-span,v+span,low,high,[v,mA]);
}
function response(rows){
  const values=rows.flatMap(r=>[r.u,r.input]),a=Math.min(0,...values),b=Math.max(0,...values),pad=(b-a)*.06;
  return plot('U (V) selon t (ms) · entrée en bleu · sortie en orange',
    ['input','u'].map(key=>rows.map(r=>[r.time*1000,r[key]])),0,rows.at(-1).time*1000,a-pad,b+pad);
}

export function nonlinearDialog(d,modal,byId,safeText){
  const devices=d.nodes.filter(active),has=k=>devices.some(n=>n.key===k);
  if(!devices.length) throw Error('Insérer un montage à diode, NPN ou MOS.');
  const num=(key,label,value)=>'<label>'+safeText(label)+'<input type="number" step="any" name="'+key+'" value="'+value+'" required></label>';
  const parts=d.nodes.filter(n=>['R','C'].includes(modelFor(n.key)?.type)||['refV','rail'].includes(n.key));
  const controls=parts.map((n,i)=>{
    const unit=modelFor(n.key).unit;
    let value,example=false;
    try{value=nominalValue({...n,value:n.value||(n.key==='rail'?n.label:'')});}
    catch{
      example=!n.value;
      value=example?({'Ω':1000,F:.0001,V:n.key==='rail'?2:10}[unit]):'';
    }
    return num('part'+i,(n.label||n.key)+' ('+unit+')'+(example?' · exemple':''),value);
  }).join('');
  const bias=has('npn')?2:has('mos')?3:has('zener')?14:5;
  modal('Électronique non linéaire','<div class="scope-panel"><div class="scope-controls">'+
    '<label>Composant étudié<select name="probe">'+devices.map((n,i)=>'<option value="'+i+'">'+safeText(n.label||n.key)+'</option>').join('')+'</select></label>'+
    num('bias','Entrée au repos (V)',bias)+controls+'</div>'+
    '<details><summary>Modèles et convergence</summary><div class="scope-controls">'+
    num('iterations','Itérations max.',80)+num('tol','Tolérance du résidu',1e-10)+
    (has('diode')||has('zener')?num('knee','Diode à 1 mA (V)',.65):'')+
    (has('zener')?num('zener','Zener à 1 mA (V)',5.1):'')+(has('npn')?num('beta','Gain β',100):'')+
    (has('mos')?num('threshold','Seuil (V)',2)+num('kappa','K (A/V²)',.05):'')+
    '</div><p>Modèles pédagogiques. Jonctions exponentielles prolongées linéairement après 20 mA, fuite parallèle de 0,3 nS pour les diodes. NPN à deux jonctions, NMOS quadratique, ALI statique de gain 100 000 limité à ±15 V. Condensateurs ouverts au repos, initialement déchargés pour le tracé temporel.</p></details>'+
    '<div class="scope-controls">'+num('offset','Décalage sinus (V)',has('npn')?bias:0)+num('amplitude','Amplitude crête (V)',has('npn')?.2:has('zener')?15:6)+num('hz','Fréquence (Hz)',50)+'</div>'+
    '<div class="simulation-keys"><button type="button" id="nlCalculate">Calculer et tracer</button></div>'+
    '<div class="scope-layout"><div id="nlPlots"></div><pre id="nlResult" class="symbolic-result" aria-live="polite"></pre></div>'+
    '<p>Essai sans modification du dessin. La droite représente la charge locale au point noir Q. Pour un transistor, la caractéristique garde la tension de commande fixe.</p></div>',null);
  const dialog=byId('dialog'),body=byId('dialogBody'),out=byId('nlResult'),graph=byId('nlPlots');
  dialog.classList.add('scope-dialog');
  dialog.addEventListener('close',()=>dialog.classList.remove('scope-dialog'),{once:true});
  function calculate(){
    graph.replaceChildren();
    try{
      const data=new FormData(byId('dialogForm')),cfg={};
      for(const field of body.querySelectorAll('input,select')){
        const raw=data.get(field.name);
        if(!raw||!Number.isFinite(Number(raw))) throw Error('Vérifier les champs numériques.');
        cfg[field.name]=Number(raw);
      }
      const values=new Map(parts.map((n,i)=>[n,String(cfg['part'+i])]));
      const drawing={...d,nodes:d.nodes.map(n=>values.has(n)?{...n,value:values.get(n)}:n)};
      const c=nonlinearCircuit(drawing,{...cfg,probe:devices[cfg.probe].id}),p=c.point(cfg.bias);
      const lines=['Point de repos Q · '+(c.probe.label||c.probe.key),
        (c.bridge?'Charge du pont (B à 0 V)':'Sortie')+' = '+fmt(p.u)+' V',
        'U = '+fmt(p.device.v)+' V · I = '+fmt(1000*p.device.i)+' mA',
        p.loadR===null?'Charge locale indéterminée':'R locale = '+fmt(p.loadR)+' Ω',
        'Newton · '+p.iter+' itérations · résidu '+fmt(p.error),'','Gain local = '+fmt(p.gain)+' V/V'];
      if(transistor(c.probe)) lines.splice(3,0,'Commande = '+fmt(p.device.control)+' V');
      graph.innerHTML=characteristic(p,transistor(c.probe));
      try{
        const slope=(c.point(cfg.bias+.001).u-c.point(cfg.bias-.001).u)/.002;
        lines.push('Pente à ±1 mV = '+fmt(slope)+' V/V');
      }catch(e){lines.push('Variation locale · '+e.message);}
      try{
        const rows=c.sweep(cfg.offset,cfg.amplitude,cfg.hz),u=rows.map(r=>r.u);
        lines.push('','Deux périodes · 320 pas','Sortie de '+fmt(Math.min(...u))+' à '+fmt(Math.max(...u))+' V');
        graph.insertAdjacentHTML('beforeend',response(rows));
      }catch(e){lines.push('Sinusoïde · '+e.message);}
      out.textContent=lines.join('\n');
    }catch(error){out.textContent=error.message;}
  }
  for(const field of body.querySelectorAll('input,select')) field.oninput=()=>{
    graph.replaceChildren();out.textContent='Paramètres modifiés · relancer le calcul.';
  };
  byId('nlCalculate').onclick=calculate;
  calculate();
}
