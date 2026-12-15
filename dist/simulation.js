import {solveMeasured,nominalValue} from './measured.js';
import {modelFor} from './nonideal.js';
import {numberCircuit} from './electric.js';

const kind=n=>modelFor(n.key)?.type;
const reactive=n=>['C','L'].includes(kind(n));
const toggle=n=>n.key==='open'||n.key==='closed';
const fmt=x=>Number(x.toPrecision(6)).toString().replace('.',',');
const name=n=>n.label||n.key;
function validStep(h){
  if(!Number.isFinite(h)||h<1e-12||h>1) throw Error('Choisir un pas entre 10⁻¹² et 1 s.');
  return h;
}

export function createSimulation(d,{step=1e-5,initial=new Map(),reference=''}={}){
  let drawing=structuredClone(d),h=validStep(step),time=0,running=false,rate=1,credit=0;
  if(!drawing.nodes.some(reactive)) throw Error('Insérer au moins un condensateur ou une bobine.');
  if(drawing.nodes.some(n=>['amp','diode'].includes(kind(n))))
    throw Error('Cette simulation est limitée aux réseaux RLC linéaires, sources constantes et interrupteurs.');
  const seed=new Map();
  for(const n of drawing.nodes){
    delete n.sense;
    if(!reactive(n)) continue;
    const value=initial.get(n.id)??0;
    if(!Number.isFinite(value)) throw Error('Condition initiale non finie.');
    seed.set(n.id,kind(n)==='C'?{u:value,i:0}:{u:0,i:value});
  }
  const solve=(model,previous,dt)=>{
    const result=solveMeasured(model,{reference,potentials:true,dynamics:{h:dt,previous}});
    return {potentials:result.potentials,rows:new Map(result.values.map(r=>[r.id,r]))};
  };
  let current=solve(drawing,seed,0),errorV=0,errorA=0;
  function snapshot(){
    const states=new Map(),charges=new Map();
    for(const n of drawing.nodes.filter(reactive)){
      const r=current.rows.get(n.id),cap=kind(n)==='C';
      states.set(n.id,cap?r.u:r.i);
      if(cap) charges.set(n.id,nominalValue(n)*r.u);
    }
    return {time,running,rate,h,errorV,errorA,states,charges,potentials:new Map(current.potentials),
      rows:Array.from(current.rows.values(),r=>({...r}))};
  }
  function advance(){
    try{
      const full=solve(drawing,current.rows,h);
      const half=solve(drawing,current.rows,h/2);
      const fine=solve(drawing,half.rows,h/2);
      let ev=0,ea=0;
      for(const n of drawing.nodes.filter(reactive)){
        const a=full.rows.get(n.id),b=fine.rows.get(n.id);
        if(kind(n)==='C') ev=Math.max(ev,Math.abs(a.u-b.u)/3);
        else ea=Math.max(ea,Math.abs(a.i-b.i)/3);
      }
      if(!Number.isFinite(ev+ea)||time+h===time) throw Error('Pas de temps ou échelle numérique inadaptés.');
      current=fine;time+=h;errorV=ev;errorA=ea;
    }catch(error){running=false;throw error;}
  }
  function change(params=new Map(),switches=new Map()){
    const next=structuredClone(drawing);
    for(const n of next.nodes){
      if(params.has(n.id)){
        if(!modelFor(n.key)?.unit) throw Error('Ce composant ne possède pas de valeur réglable.');
        n.value=String(params.get(n.id));nominalValue(n);
      }
      if(switches.has(n.id)){
        if(!toggle(n)) throw Error('Choisir un interrupteur.');
        n.key=switches.get(n.id)?'closed':'open';
      }
    }
    // Only replace the running circuit after the new algebraic constraints succeed.
    const updated=solve(next,current.rows,0);
    drawing=next;current=updated;errorA=errorV=0;
    return snapshot();
  }
  return {
    snapshot,change,
    play(){running=true;},pause(){running=false;},
    speed(value){
      if(!Number.isFinite(value)||value<=0||value>16) throw Error('Vitesse hors limites.');
      rate=value;
    },
    setStep(value){h=validStep(value);},
    step(){running=false;advance();return snapshot();},
    tick(seconds){
      if(!Number.isFinite(seconds)||seconds<0) throw Error('Durée invalide.');
      if(running){
        // Bounded work per animation frame, no catch-up after a hidden tab.
        credit=Math.min(12,credit+Math.min(seconds,.1)*60*rate);
        while(credit>=1){advance();credit--;}
      }
      return snapshot();
    },
    reset(){
      const start=solve(drawing,seed,0);
      running=false;time=credit=errorA=errorV=0;current=start;
      return snapshot();
    }
  };
}

export function simulationText(s){
  const lines=[s.running?'Lecture':'Pause','t = '+fmt(s.time)+' s · pas = '+fmt(s.h)+' s · × '+fmt(s.rate),
    'Erreur locale estimée · '+fmt(s.errorV)+' V et '+fmt(s.errorA)+' A',
    '', 'Potentiels',Array.from(s.potentials,([key,v])=>key+' = '+fmt(v)+' V').join('   '),
    '', 'Branches · P1 vers P2'];
  for(const row of s.rows) lines.push(row.label+' · U = '+fmt(row.u)+' V · I = '+fmt(row.i)+' A'+
    (s.charges.has(row.id)?' · q = '+fmt(s.charges.get(row.id))+' C':''));
  return lines.join('\n');
}

export function simulationPlot(history,id,unit){
  if(!history.length) return '';
  const first=history[0],last=history.at(-1),duration=last.time-first.time;
  const values=history.map(s=>s.states.get(id));
  const lo=Math.min(0,...values),hi=Math.max(0,...values)||(!lo?1:0);
  const x=s=>76+458*(s.time-first.time)/(duration||1),y=v=>18+129*(hi-v)/(hi-lo);
  const points=history.map((s,i)=>x(s).toFixed(2)+','+y(values[i]).toFixed(2)).join(' ');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 550 178" role="img" aria-label="Évolution temporelle en '+unit+'" font-size="12" fill="currentColor">'+
    '<path d="M76 18V147H534M76 18H534M76 '+y(0)+'H534" stroke="currentColor" opacity=".3" fill="none"/>'+
    '<text x="70" y="22" text-anchor="end">'+fmt(hi)+' '+unit+'</text><text x="70" y="151" text-anchor="end">'+fmt(lo)+' '+unit+'</text>'+
    '<text x="76" y="168">'+fmt(first.time)+' s</text><text x="534" y="168" text-anchor="end">'+fmt(last.time)+' s</text>'+
    '<polyline points="'+points+'" stroke="#12856d" stroke-width="2.6" fill="none"/>'+
    '<circle cx="'+x(last)+'" cy="'+y(values.at(-1))+'" r="4" fill="#12856d"/></svg>';
}

export function simulationDialog(d,modal,byId,el,safeText){
  const parts=d.nodes.filter(n=>modelFor(n.key)?.unit),storage=parts.filter(reactive),switches=d.nodes.filter(toggle);
  if(!storage.length) throw Error('Essayer le modèle « Trois cellules RC en cascade ».');
  const field=(k,title,v)=>'<label>'+safeText(title)+'<input type="number" step="any" name="'+k+'" value="'+v+'"></label>';
  const defaults={V:5,I:.001,R:1000,L:.01,C:1e-6};
  const fields=parts.map((n,j)=>{
    let v;
    try{v=nominalValue(n);}catch{v=n.value?'':defaults[kind(n)];}
    return field('v'+j,name(n)+' ('+modelFor(n.key).unit+')'+(!n.value?' · exemple':''),v);
  }).join('');
  const seeds=storage.map((n,j)=>field('s'+j,name(n)+(kind(n)==='C'?' · U₀ (V)':' · I₀ (A)'),0)).join('');
  const options=storage.map((n,j)=>'<option value="'+j+'">'+safeText(name(n))+(kind(n)==='C'?' · U (V)':' · I (A)')+'</option>').join('');
  const keys=switches.map((n,j)=>'<label class="toggle"><input type="checkbox" name="k'+j+'" '+(n.key==='closed'?'checked':'')+'> '+safeText(name(n))+' fermé</label>').join('');
  const {networks}=numberCircuit(d);
  const ref=networks.some(n=>n.number==='0')?'':'<label>Référence<select name="ref"><option value="">Automatique</option>'+
    networks.map(n=>'<option>'+n.number+'</option>').join('')+'</select></label>';
  modal('Simulation temporelle',
    '<div class="theorem-grid">'+field('step','Pas (s)',.00001)+
    '<label>Vitesse<select name="rate"><option value=".25">× 0,25</option><option selected value="1">× 1</option><option value="4">× 4</option><option value="8">× 8</option></select></label>'+
    '<label>Courbe<select name="probe">'+options+'</select></label></div>'+
    '<div class="simulation-keys">'+keys+'</div>'+
    '<details><summary>Composants et états initiaux</summary><p>Les réglages restent dans cet essai. Les valeurs des composants et les interrupteurs changent à temps constant en conservant U des condensateurs et I des bobines. Les états initiaux et la référence s’appliquent à la réinitialisation.</p>'+
    '<div class="theorem-grid">'+fields+seeds+ref+'</div></details>'+
    '<details><summary>Méthode et limites</summary><p>RLC idéal, sources constantes dès t = 0, même pour le symbole alternatif. À vitesse × 1, la cible est de 60 pas par seconde réelle. Méthode des trapèzes, deux demi-pas retenus. L’écart par rapport au pas entier divisé par trois estime l’erreur locale sur les états. Réduire le pas pour vérifier la convergence. Les commutations imposant une discontinuité idéale sont refusées.</p></details>',null);
  const body=byId('dialogBody'),dialog=byId('dialog'),plot=el('div',''),out=el('pre',''),bar=el('div','');
  dialog.classList.add('simulation-dialog');bar.className='simulation-keys';out.className='symbolic-result';
  const notice=el('p','');notice.setAttribute('role','status');
  let sim,token=0,history=[],probe=0,config='';
  function draw(state){
    if(!history.length||history.at(-1).time!==state.time) history.push({time:state.time,states:state.states});
    else history[history.length-1]={time:state.time,states:state.states};
    if(history.length>240) history.shift();
    const n=storage[probe];
    plot.innerHTML=simulationPlot(history,n.id,kind(n)==='C'?'V':'A');
    out.textContent=simulationText(state);
  }
  function stop(){token++;sim?.pause();}
  function error(e){stop();notice.textContent=e.message+' Dernier état valide conservé.';if(sim) draw(sim.snapshot());}
  function configure(reset=false){
    const f=new FormData(byId('dialogForm'));
    const read=k=>{
      const raw=String(f.get(k)??'').trim(),value=Number(raw.replace(',','.'));
      if(!raw||!Number.isFinite(value)) throw Error('Compléter les champs numériques.');
      return value;
    };
    const h=validStep(read('step')),rate=read('rate');
    const params=new Map(parts.map((n,j)=>[n.id,read('v'+j)]));
    const switchesState=new Map(switches.map((n,j)=>[n.id,f.has('k'+j)]));
    const key=JSON.stringify([[...params],[...switchesState]]);
    if(reset||!sim){
      stop();
      const model=structuredClone(d);
      for(const n of model.nodes){
        if(params.has(n.id)) n.value=String(params.get(n.id));
        if(switchesState.has(n.id)) n.key=switchesState.get(n.id)?'closed':'open';
      }
      const initial=new Map(storage.map((n,j)=>[n.id,read('s'+j)]));
      sim=createSimulation(model,{step:h,initial,reference:f.get('ref')});
      history=[];
    }else if(config!==key) sim.change(params,switchesState);
    config=key;sim.setStep(h);sim.speed(rate);probe=Number(f.get('probe')||0);
    notice.textContent='';draw(sim.snapshot());
  }
  function play(){
    configure();sim.play();
    const current=++token;
    let previous;
    function frame(ms){
      if(current!==token||!dialog.open||bar.parentElement!==body) return;
      try{
        const state=sim.tick(previous===undefined?0:Math.max(0,(ms-previous)/1000));
        previous=ms;draw(state);requestAnimationFrame(frame);
      }catch(e){error(e);}
    }
    requestAnimationFrame(frame);
  }
  for(const [text,fn] of [['Lire',play],['Pause',()=>{stop();if(sim) draw(sim.snapshot());}],
      ['Un pas',()=>{stop();configure();draw(sim.step());}],['Réinitialiser',()=>configure(true)]]){
    const button=el('button',text);button.type='button';
    button.onclick=()=>{try{fn();}catch(e){error(e);}};bar.append(button);
  }
  body.append(bar,notice,plot,out);
  for(const input of body.querySelectorAll('input,select')) input.onchange=()=>{
    if(/^s\d+$|^ref$/.test(input.name)){notice.textContent='Réinitialiser pour appliquer les états initiaux et la référence.';return;}
    try{configure();}catch(e){error(e);}
  };
  dialog.addEventListener('close',()=>{stop();dialog.classList.remove('simulation-dialog');},{once:true});
  try{configure(true);}catch(e){error(e);}
}
