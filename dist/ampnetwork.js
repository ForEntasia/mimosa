import {solveMeasured,nominalValue} from './measured.js';
import {modelFor} from './nonideal.js';
import {numberCircuit} from './electric.js';

const isAmp=n=>n.key==='opampPower'||modelFor(n.key)?.type==='amp';
const title=n=>n.label||n.key;
const fmt=x=>Number(x.toPrecision(6)).toString().replace('.',',');
const clamp=(x,low,high)=>Math.min(high,Math.max(low,x));
const defaults={low:-15,high:15,gain:1e5,gbw:1e6,slew:5e5,hz:1000,dt:1e-5,steps:400,initial:0};
function prepare(d,options){
  const cfg={...defaults,...options};
  if(!Object.values(cfg).every(Number.isFinite)||cfg.low>=cfg.high||cfg.gain<1||cfg.gbw<=0||
     cfg.slew<=0||cfg.hz<=0||cfg.dt<1e-12||cfg.dt>1||!Number.isInteger(cfg.steps)||cfg.steps<1||cfg.steps>2000)
    throw Error('Vérifier les rails, le gain et les paramètres de fréquence et de temps.');
  const amps=d.nodes.filter(isAmp);
  if(!amps.length||amps.length>4) throw Error('Insérer un montage de un à quatre ALI.');
  const {byPin}=numberCircuit(d);
  function rail(n,port){
    const net=byPin.get(n.id+':'+port);
    const supplies=net.contacts.filter(p=>['rail','refV','terminalIn'].includes(p.node.key));
    if(supplies.length!==1) throw Error(title(n)+' · relier chaque alimentation à un rail de tension unique.');
    const node=supplies[0].node;
    return nominalValue({...node,value:node.value||node.label});
  }
  const stages=amps.map(n=>{
    const low=n.key==='opampPower'?rail(n,4):cfg.low,high=n.key==='opampPower'?rail(n,3):cfg.high;
    if(!(low<high)) throw Error(title(n)+' · rails inversés ou confondus.');
    return {id:n.id,label:title(n),low,high,inverse:1/cfg.gain,history:0,gbw:cfg.gbw};
  });
  const drawing={...d,nodes:d.nodes.map(n=>{
    const copy={...n,sense:undefined};
    if(n.key==='rail'&&!n.value) copy.value=n.label;
    if(n.key==='photo') return {...copy,key:'current',value:String(-nominalValue({...n,key:'current'}))};
    if(modelFor(n.key)?.type==='diode') throw Error('Le modèle ALI câblé requiert un circuit périphérique linéaire.');
    return copy;
  })};
  return {cfg,drawing,stages};
}
function run(drawing,stages,options={}){
  const {values}=solveMeasured(drawing,{...options,stages:new Map(stages.map(s=>[s.id,s]))});
  const rows=new Map(values.map(r=>[r.id,r]));
  return {rows,amps:stages.map(s=>rows.get(s.id))};
}

// Solve every active set in DC. In time, prefer the previous branch.
function equilibria(drawing,stages,dynamics,prior=0){
  const solutions=[],count=3**stages.length;
  let singular=false;
  for(let offset=0;offset<count;offset++){
    const code=(prior+offset)%count;
    const trial=stages.map((s,i)=>{
      const mode=Math.floor(code/3**i)%3;
      return {...s,forced:[null,s.low,s.high][mode]};
    });
    let r;
    try{r=run(drawing,trial,{dynamics});}
    catch(e){if(!e.message.includes('indéterminé')) throw e;singular=true;continue;}
    const valid=r.amps.every((row,i)=>{
      const s=trial[i],target=(row.delta+s.history)/s.inverse;
      const expected=clamp(target,s.low,s.high);
      row.state=Math.abs(row.u-s.low)<1e-7?'bas':Math.abs(row.u-s.high)<1e-7?'haut':'linéaire';
      return Math.abs(row.u-expected)<1e-6*Math.max(1,Math.abs(row.u));
    });
    if(!valid) continue;
    if(dynamics) return {...r,code};
    if(!solutions.some(rows=>rows.every((v,i)=>Math.abs(v.u-r.amps[i].u)<1e-6))) solutions.push(r.amps);
  }
  if(dynamics) throw Error('Pas temporel incompatible. Réduire le pas et vérifier le câblage.');
  return {solutions,singular};
}
function feedback(drawing,stages){
  const forced=stages.map(s=>({...s,forced:0}));
  const base=run(drawing,forced).amps;
  const inputs=drawing.nodes.filter(n=>n.key==='terminalIn');
  for(const [i,s] of stages.entries()){
    const beta=run(drawing,forced.map((p,j)=>i===j?{...p,forced:1}:p)).amps[i].delta-base[i].delta;
    s.beta=beta;
    if(stages.length!==1||inputs.length!==1||beta<=s.inverse) continue;
    const input=inputs[0],x=nominalValue(input);
    const shift={...drawing,nodes:drawing.nodes.map(n=>n===input?{...n,value:String(x+1)}:n)};
    const alpha=run(shift,forced).amps[i].delta-base[i].delta;
    if(Math.abs(alpha)>1e-12) s.thresholds=[s.low,s.high].map(u=>x+((s.inverse-beta)*u-base[i].delta)/alpha).sort((a,b)=>a-b);
  }
}
export function analyseAmps(d,options={}){
  const {drawing,stages,cfg}=prepare(d,options);
  const result={stages,...equilibria(drawing,stages)};
  try{feedback(drawing,stages);}catch(e){result.feedbackError=e.message;}
  try{
    const acDrawing={...drawing,nodes:drawing.nodes.map(n=>['rail','refV'].includes(n.key)?{...n,value:'0'}:n)};
    result.ac=run(acDrawing,stages,{hz:cfg.hz}).amps.map((r,i)=>{
      const peak=r.u*Math.SQRT2;
      return {...r,slewLimited:2*Math.PI*cfg.hz*peak>cfg.slew,railLimited:peak>Math.min(stages[i].high,-stages[i].low)};
    });
  }catch(e){result.acError=e.message;}
  return result;
}

export function ampTrace(d,options={}){
  const {drawing,stages,cfg}=prepare(d,options);
  const {dt,gbw,slew,steps,initial}=cfg;
  let previous=new Map(drawing.nodes.map(n=>[n.id,{u:0,i:0}])),code=0;
  const trace=[stages.map(s=>clamp(initial,s.low,s.high))];
  const memory=1/(2*Math.PI*gbw*dt);
  for(let j=0;j<steps;j++){
    const trial=stages.map((s,i)=>{
      const last=trace[j][i];
      return {...s,inverse:s.inverse+memory,history:last*memory,
        low:Math.max(s.low,last-dt*slew),high:Math.min(s.high,last+dt*slew)};
    });
    const r=equilibria(drawing,trial,{h:dt,previous,euler:true},code);
    previous=r.rows;code=r.code;
    trace.push(r.amps.map(v=>v.u));
  }
  return trace;
}

const colors=['#55e4ed','#ffd266','#ed91ce','#a2e580'];
function traceSvg(trace,dt){
  const ymax=Math.max(1e-6,...trace.flat().map(Math.abs))*1.05;
  const lines=trace[0].map((_,i)=>{
    const points=trace.map((row,j)=>(55+600*j/(trace.length-1)).toFixed(2)+','+(134-96*row[i]/ymax).toFixed(2)).join(' ');
    return '<text x="'+(55+i*135)+'" y="21" fill="'+colors[i]+'">ALI '+(i+1)+'</text>'+
      '<polyline stroke="'+colors[i]+'" stroke-width="2" fill="none" points="'+points+'"/>';
  });
  return '<svg viewBox="0 0 684 273" width="100%" role="img" aria-label="Sorties des ALI en fonction du temps" font-family="monospace" font-size="14" fill="#dbecef">'+
    '<rect width="684" height="273" rx="12" fill="#08171f"/><path d="M55 38H655V230H55Z M55 134H655 M205 38V230 M355 38V230 M505 38V230" stroke="#375462" fill="none"/>'+
    lines.join('')+'<text x="55" y="254">0 ms · ±'+fmt(ymax)+' V</text><text x="655" y="254" text-anchor="end">'+fmt(1000*dt*(trace.length-1))+' ms</text></svg>';
}
export function ampNetworkDialog(d,modal,byId,safeText){
  if(!d.nodes.some(isAmp)) throw Error('Insérer un montage à ALI dans le dessin.');
  const num=(key,label,value)=>'<label>'+safeText(label)+'<input type="number" step="any" name="'+key+'" value="'+value+'" required></label>';
  const parts=d.nodes.filter(n=>modelFor(n.key)?.unit||n.key==='photo');
  const controls=parts.map((n,i)=>{
    const unit=n.key==='photo'?'A':modelFor(n.key).unit;
    let value,example=false;
    try{value=nominalValue({...n,key:n.key==='photo'?'current':n.key,value:n.value||(n.key==='rail'?n.label:'')});}
    catch{
      example=!n.value&&n.key!=='rail';
      value=example?(n.key==='refV'?0:({'Ω':1000,V:1,A:.001,F:1e-6,H:.01}[unit])):'';
    }
    return num('part'+i,title(n)+' ('+unit+')'+(example?' · exemple':''),value);
  }).join('');
  modal('ALI du schéma','<div class="scope-panel"><div class="scope-controls">'+controls+'</div>'+
    '<details open><summary>Modèle commun aux ALI</summary><div class="scope-controls">'+
    num('low','Rail bas par défaut (V)',-15)+num('high','Rail haut par défaut (V)',15)+num('gain','Gain continu',1e5)+
    num('gbw','Produit gain-bande (Hz)',1e6)+num('slew','Vitesse (V/µs)',.5)+num('hz','Fréquence (Hz)',1000)+
    '</div></details><p>Les alimentations câblées remplacent les rails par défaut. Les essais ne modifient pas le dessin.</p>'+
    '<div class="simulation-keys"><button type="button" id="ampDc">Calculer les régimes</button></div>'+
    '<pre id="ampStates" class="symbolic-result" aria-live="polite"></pre>'+
    '<details open><summary>Évolution temporelle sous entrées constantes</summary><div class="scope-controls">'+
    num('dt','Pas (µs)',10)+num('steps','Pas de calcul (1 à 2 000)',800)+num('initial','Sortie initiale commune (V)',.1)+'</div>'+
    '<div class="simulation-keys"><button type="button" id="ampRun">Tracer les sorties</button></div><div id="ampGraph"></div></details>'+
    '<details><summary>Hypothèses et limites</summary><p>Entrées idéales, sortie de résistance nulle, gain à un pôle. La rétroaction indiquée est le retour continu local, autres sorties fixées. Un équilibre ne garantit pas la stabilité dynamique.</p>'+
    '<p>Calcul alternatif linéaire indépendant, sans écrêtage. Les sources sont efficaces en phase, hors rails et références fixes. Pour une photodiode, le courant est compté de la borne 2 vers la borne 1. Les tensions et courants réactifs initiaux sont nuls.</p>'+
    '<p>Le tracé utilise Euler implicite. Réduire le pas et vérifier la convergence avant de mesurer une période. Une perturbation initiale permet de tester un oscillateur. Pour le pont de Wien à résistances et capacités appariées, essayer Rf = 2 200 Ω et Rg = 1 000 Ω.</p></details></div>',null);
  const dialog=byId('dialog'),body=byId('dialogBody'),out=byId('ampStates'),graph=byId('ampGraph');
  dialog.classList.add('scope-dialog');
  dialog.addEventListener('close',()=>dialog.classList.remove('scope-dialog'),{once:true});
  function calculate(trace){
    graph.replaceChildren();
    try{
      const data=new FormData(byId('dialogForm'));
      const read=k=>{
        if(!data.get(k)?.trim()) throw Error('Renseigner les champs numériques en unités indiquées.');
        return Number(data.get(k));
      };
      const cfg=Object.fromEntries(Object.keys(defaults).map(k=>[k,read(k)]));
      cfg.slew*=1e6;cfg.dt*=1e-6;
      const values=new Map(parts.map((n,i)=>[n.id,read('part'+i)]));
      const drawing={...d,nodes:d.nodes.map(n=>values.has(n.id)?{...n,value:String(values.get(n.id))}:n)};
      const r=analyseAmps(drawing,cfg);
      const lines=r.stages.map((s,i)=>{
        const feedback=s.beta==null?'non déterminé':s.beta>1e-10?'positif':s.beta< -1e-10?'négatif':'nul';
        return 'ALI '+(i+1)+' · '+s.label+' · rails '+fmt(s.low)+' / '+fmt(s.high)+' V · retour continu '+feedback+
          (s.thresholds?'\nSeuils en entrée · '+s.thresholds.map(fmt).join(' V et ')+' V':'');
      });
      if(r.feedbackError) lines.push(r.feedbackError);
      lines.push('',r.solutions.length>1?'Équilibres multiples · '+r.solutions.length:r.solutions.length?(r.singular?'Un équilibre trouvé · unicité indéterminée':'Équilibre continu unique'):'Aucun équilibre résolu · vérifier les contraintes incompatibles ou indéterminées.');
      if(r.singular) lines.push('Certaines configurations sont singulières. Vérifier les sources et les nœuds flottants.');
      r.solutions.forEach((rows,j)=>lines.push('Solution '+(j+1)+' · '+rows.map((row,i)=>{
        const unstable=rows.length===1&&row.state==='linéaire'&&r.stages[i].beta>r.stages[i].inverse;
        return 'ALI '+(i+1)+' = '+fmt(row.u)+' V ('+row.state+(unstable?', retour positif dominant':'')+')';
      }).join(' / ')));
      lines.push('','Régime sinusoïdal linéaire · '+fmt(cfg.hz)+' Hz');
      if(r.acError) lines.push(r.acError);
      for(const [i,row] of (r.ac??[]).entries()) lines.push('ALI '+(i+1)+' · '+fmt(row.u)+' V eff. · '+(row.phaseU==null?'phase indéfinie':fmt(row.phaseU)+'°')+
        (row.railLimited?' · hors rails':'')+(row.slewLimited?' · vitesse dépassée':''));
      out.textContent=lines.join('\n');
      if(trace){
        try{graph.innerHTML=traceSvg(ampTrace(drawing,cfg),cfg.dt);}
        catch(error){graph.textContent=error.message;}
      }
    }catch(error){out.textContent=error.message;}
  }
  for(const input of body.querySelectorAll('input')) input.oninput=()=>{
    out.textContent='Paramètres modifiés · relancer le calcul.';graph.replaceChildren();
  };
  byId('ampDc').onclick=()=>calculate(false);
  byId('ampRun').onclick=()=>calculate(true);
  calculate(false);
}
