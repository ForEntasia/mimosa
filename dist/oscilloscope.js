import {solveMeasured,nominalValue} from './measured.js';
import {modelFor} from './nonideal.js';
import {numberCircuit} from './electric.js';
import {createSimulation} from './simulation.js';

const palette=['#ffda57','#50dfed','#fc91cd','#94ec8c'];
const fmt=x=>Number(x.toPrecision(6)).toString().replace('.',',');
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const wrap=x=>x-Math.floor(x);
const limits=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max;

function crossings(samples,level,fall=false){
  const out=[];
  for(let i=1;i<samples.length;i++){
    const a=samples[i-1],b=samples[i];
    if(fall?a>level&&b<=level:a<level&&b>=level) out.push(i-1+(level-a)/(b-a));
  }
  return out;
}

function measure(samples,dt){
  const lo=Math.min(...samples),hi=Math.max(...samples),pp=hi-lo,mid=(lo+hi)/2;
  const up=crossings(samples,mid),down=crossings(samples,mid,true);
  const periods=up.length>=2?up:down;
  const spacing=periods.length>=2?(periods.at(-1)-periods[0])/(periods.length-1):null;
  const period=spacing>=8?spacing*dt:null;
  const widths=[];
  for(let j=1;j<up.length;j++){
    const end=down.find(x=>x>up[j-1]&&x<up[j]);
    if(end!==undefined) widths.push(100*(end-up[j-1])/(up[j]-up[j-1]));
  }
  const low=crossings(samples,lo+.1*pp),high=crossings(samples,lo+.9*pp);
  const rises=[];
  for(let j=0;j<low.length;j++){
    const end=high.find(x=>x>=low[j]&&x<(low[j+1]??Infinity));
    if(end!==undefined) rises.push((end-low[j])*dt);
  }
  // The right endpoint closes the trace but is not a second copy in the average.
  const window=samples.slice(0,-1);
  const average=mean(window);
  return {lo,hi,pp,amplitude:pp/2,mean:Math.abs(average)<pp*1e-14?0:average,rms:Math.sqrt(mean(window.map(x=>x*x))),
    period,frequency:period?1/period:null,duty:period&&widths.length?mean(widths):null,
    rise:rises.length?mean(rises):null,first:up.length?up[0]*dt:null,phase:null};
}

export function scopeSources(d,{mode='demo',hz=1000,reference='',division=.0005}={}){
  if(!limits(hz,0,1e10)) throw Error('Fréquence hors plage.');
  const sources=new Map([['zero',()=>0]]);
  if(mode==='demo'){
    if(!hz) throw Error('Fréquence strictement positive requise.');
    sources.set('sin',t=>2*Math.sin(2*Math.PI*hz*t));
    sources.set('cos',t=>2*Math.cos(2*Math.PI*hz*t));
    sources.set('square',t=>wrap(hz*t+1e-10)<.25?4:0);
    sources.set('bias',t=>1+Math.sin(2*Math.PI*hz*t));
  }else if(mode==='step'){
    const sim=createSimulation(d,{step:division/50,reference});
    const states=[sim.snapshot().potentials];
    for(let i=1;i<=1000;i++) states.push(sim.step().potentials);
    for(const n of states[0].keys()) sources.set(n,t=>states[Math.round(t*50/division)].get(n));
  }else{
    if(mode!=='steady') throw Error('Source de mesure inconnue.');
    const r=solveMeasured(d,{hz,reference,potentials:true});
    for(const [key,re] of r.potentials){
      const im=r.quadrature?.get(key)??0;
      sources.set(key,t=>hz?Math.SQRT2*(re*Math.cos(2*Math.PI*hz*t)-im*Math.sin(2*Math.PI*hz*t)):re);
    }
  }
  return sources;
}

export function acquireScope(inputs,{division=.0005,edge='auto',trigger=0,threshold=0,count=2000}={}){
  if(inputs.length<2||inputs.length>4) throw Error('Choisir de deux à quatre voies.');
  if(!limits(division,1e-9,100)||!Number.isInteger(count)||!limits(count,100,10000))
    throw Error('Base de temps ou échantillonnage invalide.');
  if(!['auto','up','down','free'].includes(edge)||!inputs[trigger]||!Number.isFinite(threshold)) throw Error('Déclenchement invalide.');
  const dt=10*division/count;
  const raw=inputs.map(({sample,reference=()=>0,coupling='dc',scale=1,offset=0})=>{
    if(!limits(scale,1e-12,1e12)||!limits(offset,-1e12,1e12)||!['ac','dc','ground'].includes(coupling))
      throw Error('V/div doit être positif. Vérifier le décalage et le couplage.');
    if(coupling!=='ground'&&(!sample||!reference)) throw Error('Choisir un signal et une référence valides pour chaque voie.');
    const samples=Array.from({length:2*count+1},(_,i)=>coupling==='ground'?0:sample(i*dt)-reference(i*dt));
    if(samples.some(x=>!limits(x,-1e50,1e50))) throw Error('Tension hors plage.');
    if(coupling==='ac'){
      const bias=mean(samples.slice(0,-1));
      for(let i=0;i<samples.length;i++) samples[i]-=bias;
    }
    return {samples,scale,offset,coupling};
  });
  const pre=Math.round(count/5);
  const event=edge==='free'?undefined:crossings(raw[trigger].samples,threshold,edge==='down').find(x=>x>=pre&&x<=count+pre);
  if(event===undefined&&['up','down'].includes(edge)) throw Error('Aucun front au seuil choisi. Ajuster le seuil ou choisir Auto.');
  const start=event===undefined?0:Math.round(event)-pre;
  const channels=raw.map(c=>{
    const samples=c.samples.slice(start,start+count+1);
    return {...c,samples,...measure(samples,dt)};
  });
  const a=channels[0];
  for(const c of channels){
    if(a.period&&c.period&&a.first!==null&&c.first!==null&&Math.abs(c.period/a.period-1)<.01){
      c.phase=360*(wrap((a.first-c.first)/a.period+.5)-.5);
    }
  }
  return {channels,dt,division,trigger,threshold,edge,start:start*dt,locked:event!==undefined,count};
}

export function scopeCursors(r,a,b){
  if(![a,b].every(v=>limits(v,0,1))) throw Error('Curseurs hors écran.');
  const read=(samples,t)=>{
    const x=r.count*t,j=Math.floor(x);
    return samples[j]+(x-j)*((samples[j+1]??samples[j])-samples[j]);
  };
  return {delta:(b-a)*r.dt*r.count,values:r.channels.map(({samples})=>{
    const tolerance=Math.max(...samples.map(Math.abs))*1e-14;
    const clean=x=>Math.abs(x)<tolerance?0:x;
    const first=clean(read(samples,a)),second=clean(read(samples,b));
    return {first,second,delta:second-first};
  })};
}

export function scopeReadings(r,a=.2,b=.7){
  const cursors=scopeCursors(r,a,b);
  const value=(x,u)=>x===null?'—':fmt(x)+' '+u;
  const out=[(r.locked?'Déclenché sur V'+(r.trigger+1):'Balayage libre')+' · '+fmt(r.division*1000)+' ms/div · Δt = '+fmt(cursors.delta*1000)+' ms'];
  r.channels.forEach((c,j)=>{
    const v=cursors.values[j];
    out.push('','V'+(j+1)+' · '+fmt(c.scale)+' V/div · '+(c.coupling==='ground'?'Masse':c.coupling.toUpperCase()),
      'Amplitude '+fmt(c.amplitude)+' V · Crête à crête '+fmt(c.pp)+' V · Moyenne '+fmt(c.mean)+' V · Efficace '+fmt(c.rms)+' V',
      'Fréquence '+value(c.frequency,'Hz')+' · Période '+value(c.period===null?null:1000*c.period,'ms')+' · Phase / V1 '+value(c.phase,'°'),
      'Montée 10–90 % '+(c.rise!==null&&c.rise<=r.dt?'≤ '+fmt(r.dt*1e6)+' µs':value(c.rise===null?null:c.rise*1e6,'µs'))+' · Rapport cyclique '+value(c.duty,'%'),
      'A '+fmt(v.first)+' V · B '+fmt(v.second)+' V · ΔU '+fmt(v.delta)+' V');
  });
  return out.join('\n');
}

export function scopeSvg(r,{xy=false,a=.2,b=.7,history=[]}={}){
  const cursors=scopeCursors(r,a,b);
  const x0=42,y0=34,w=600,h=480;
  const clamp=x=>Math.min(5000,Math.max(-5000,x)).toFixed(2);
  const x=(i,n)=>x0+w*i/n;
  const div=(c,v)=>(v+c.offset)/c.scale;
  const y=(c,v)=>y0+h/2-60*div(c,v);
  const xx=(c,v)=>x0+w/2+60*div(c,v);
  const lines=['<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 684 552" role="img" aria-label="Oscilloscope '+(xy?'XY':'temporel')+'" font-family="monospace" font-size="13">',
    '<rect width="684" height="552" rx="14" fill="#08171f"/><defs><clipPath id="scope-screen"><rect x="42" y="34" width="600" height="480"/></clipPath></defs>'];
  const text=(x,y,s,color='#c4d6da',anchor='start')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+color+'">'+s+'</text>';
  for(let i=0;i<=10;i++) lines.push('<path d="M'+(x0+i*60)+' 34v480" stroke="'+(i===5?'#52717b':'#233b46')+'"/>');
  for(let i=0;i<=8;i++) lines.push('<path d="M42 '+(y0+i*60)+'h600" stroke="'+(i===4?'#52717b':'#233b46')+'"/>');
  r.channels.forEach((c,j)=>{
    if(!xy||j<2) lines.push(text(42+j*150,22,'V'+(j+1)+' '+fmt(c.scale)+' V/div',palette[j]));
  });
  lines.push('<g clip-path="url(#scope-screen)">');
  const frames=[...history.slice(-4),r];
  for(const [idx,trace] of frames.entries()){
    const n=trace.count,opacity=idx===frames.length-1?1:.1+.11*idx;
    for(const [j,c] of trace.channels.entries()){
      if(xy&&j!==1) continue;
      const ch=trace.channels[0];
      const points=c.samples.map((v,i)=>clamp(xy?xx(ch,ch.samples[i]):x(i,n))+','+clamp(y(c,v))).join(' ');
      lines.push('<polyline fill="none" stroke="'+palette[j]+'" opacity="'+opacity+'" stroke-width="1.8" points="'+points+'"/>');
    }
  }
  if(!xy&&r.locked) lines.push('<path d="M42 '+clamp(y(r.channels[r.trigger],r.threshold))+'h600" stroke="'+palette[r.trigger]+'" opacity=".65" stroke-dasharray="3 7"/>');
  for(const [pos,label,key] of [[a,'A','first'],[b,'B','second']]){
    const cx=xy?xx(r.channels[0],cursors.values[0][key]):x(pos,1);
    const cy=xy?y(r.channels[1],cursors.values[1][key]):0;
    lines.push('<path d="M'+clamp(cx)+' 34v480'+(xy?'M42 '+clamp(cy)+'h600':'')+'" stroke="#d3e2e8" stroke-dasharray="5 6" opacity=".8"/>',
      text(clamp(cx+5),xy?clamp(cy-6):52,label));
    r.channels.forEach((c,j)=>{
      if(!xy||j===1) lines.push('<circle cx="'+clamp(cx)+'" cy="'+clamp(y(c,cursors.values[j][key]))+'" r="4" fill="'+palette[j]+'" stroke="#08171f"/>');
    });
  }
  lines.push('</g>',text(42,538,xy?'XY · X = V1 · Y = V2':fmt(1000*r.division)+' ms/div · '+(r.locked?'Trig V'+(r.trigger+1)+' à 20 %':'Libre')),
    text(642,538,'Δt '+fmt(cursors.delta*1000)+' ms','#c4d6da','end'),'</svg>');
  return lines.join('');
}

export function scopeDialog(d,modal,byId,el,safeText){
  const {networks}=numberCircuit(d);
  const parts=d.nodes.filter(n=>modelFor(n.key)?.unit),defaults={V:5,I:.001,R:1000,L:.01,C:.0001};
  const field=(k,title,v)=>'<label>'+safeText(title)+'<input type="number" step="any" name="'+k+'" value="'+v+'"></label>';
  const list=(key,title,values,selected)=>'<label>'+safeText(title)+'<select name="'+key+'">'+values.map(([k,label])=>
    '<option value="'+safeText(k)+'" '+(k===selected?'selected':'')+'>'+safeText(label)+'</option>').join('')+'</select></label>';
  const demo=[['sin','Sinus 2 V'],['cos','Cosinus 2 V'],['square','Créneau 0–4 V'],['bias','Sinus + 1 V']];
  const zero=['zero','0 V'];
  const nets=networks.map(n=>[n.number,n.number+' · '+n.contacts.slice(0,3).map(p=>(p.node.label||p.node.key)+' P'+(p.port+1)).join(', ')]);
  const active=nets.filter(n=>n[0]!=='0');
  const sourceModes=[['demo','Signaux de démonstration'],['steady','Schéma · régime établi'],['step','Schéma · transitoire']];
  const channels=demo.map(([k],j)=>{
    const target=active[j%active.length]?.[0]??'zero';
    return '<fieldset class="scope-channel" id="scopeCh'+j+'"><legend>V'+(j+1)+'</legend>'+
      '<div class="scope-demo">'+list('test'+j,'Signal',demo,k)+list('base'+j,'Référence',[zero,...demo],'zero')+'</div>'+
      '<div class="scope-net">'+list('node'+j,'Pointe',[zero,...nets],target)+list('ref'+j,'Référence',[zero,...nets],'zero')+'</div>'+
      list('coupling'+j,'Couplage',[['dc','DC'],['ac','AC'],['ground','Masse']],'dc')+
      field('scale'+j,'V/div',1)+field('offset'+j,'Position (V)',j===2?-2:0)+'</fieldset>';
  }).join('');
  const values=parts.map((n,j)=>{
    let v;
    try{v=nominalValue(n);}catch{v=n.value?'':defaults[modelFor(n.key).type];}
    return field('part'+j,(n.label||n.key)+' ('+modelFor(n.key).unit+')'+(!n.value?' · exemple':''),v);
  }).join('');
  modal('Oscilloscope virtuel',
    '<div class="scope-panel"><div class="scope-controls">'+list('mode','Entrée',sourceModes,'demo')+
    list('channels','Voies',[[2,'2'],[3,'3'],[4,'4']],3)+field('hz','Fréquence (Hz)',1000)+field('ms','Temps (ms/div)',.5)+
    list('edge','Déclenchement',[['auto','Auto ↑'],['up','Front ↑'],['down','Front ↓'],['free','Libre']],'auto')+
    list('trigger','Source',[0,1,2,3].map(i=>[i,'V'+(i+1)]),0)+field('threshold','Seuil (V)',0)+
    list('view','Affichage',[['time','Temps'],['xy','XY · V1 / V2']],'time')+'</div>'+
    '<details><summary>Voies, références et positions</summary><div class="scope-channels">'+channels+'</div></details>'+
    '<details><summary>Schéma et conventions de mesure</summary><p>Choisir le schéma dans Entrée, puis la pointe et la référence de chaque voie. Les essais ne modifient pas le dessin. Les sources en régime établi utilisent la même fréquence et les valeurs efficaces indiquées (0 Hz pour le continu). Le transitoire démarre à zéro avec des sources constantes et les interrupteurs du dessin.</p>'+
    '<div class="theorem-grid">'+(networks.some(n=>n.number==='0')?'':list('ground','Masse du calcul',[['','Automatique'],...nets],''))+values+'</div>'+
    '<p>La démonstration est indépendante du schéma. Couplage AC par retrait de la moyenne de la capture complète. Les positions verticales ne changent pas les mesures. Amplitude = demi crête à crête. Moyenne et valeur efficace sur la fenêtre affichée. Fréquence et phase par franchissement du niveau médian. Une phase positive indique une avance sur V1. La montée utilise les seuils 10 % et 90 %. Un tiret indique une mesure indisponible.</p></details>'+
    '<div class="scope-controls"><label>Curseur A<input type="range" min="0" max="1000" name="a" value="200"></label>'+
    '<label>Curseur B<input type="range" min="0" max="1000" name="b" value="450"></label>'+
    '<label class="toggle"><input type="checkbox" name="persist"> Persistance</label></div></div>',null);
  const dialog=byId('dialog'),body=byId('dialogBody');
  dialog.classList.add('scope-dialog');
  const bar=el('div',''),acquire=el('button','Acquérir'),clear=el('button','Effacer les anciennes traces');
  const screen=el('div',''),out=el('pre',''),layout=el('div','');
  acquire.type=clear.type='button';out.className='symbolic-result';layout.className='scope-layout';
  bar.className='simulation-keys';bar.append(acquire,clear);layout.append(screen,out);body.append(bar,layout);
  let result,previous=[],signature='',sourceKey='',cached;
  const form=()=>new FormData(byId('dialogForm'));
  function number(f,k){
    const raw=String(f.get(k)??'').trim(),n=Number(raw.replace(',','.'));
    if(!raw||!Number.isFinite(n)) throw Error('Compléter les champs numériques de la configuration.');
    return n;
  }
  function draw(){
    if(!result) return;
    const f=form(),a=number(f,'a')/1000,b=number(f,'b')/1000,xy=f.get('view')==='xy';
    screen.innerHTML=scopeSvg(result,{a,b,xy,history:previous});
    out.textContent=scopeReadings(result,a,b);
  }
  function refresh(){
    try{
      const f=form(),mode=f.get('mode'),size=number(f,'channels'),division=number(f,'ms')/1000;
      const hz=mode==='step'?0:number(f,'hz');
      body.querySelectorAll('.scope-channel').forEach((row,j)=>{row.hidden=j>=size;});
      for(const row of body.querySelectorAll('.scope-demo')) row.hidden=mode!=='demo';
      for(const row of body.querySelectorAll('.scope-net')) row.hidden=mode==='demo';
      const triggerSelect=body.querySelector('[name="trigger"]');
      if(triggerSelect){
        for(const option of triggerSelect.options) option.disabled=Number(option.value)>=size;
        if(Number(triggerSelect.value)>=size){triggerSelect.value='0';f.set('trigger','0');}
      }
      if(!limits(division,1e-9,100)) throw Error('Temps par division de 0,000001 à 100 000 ms.');
      if(hz*division>10) throw Error('Réduire le temps par division pour conserver au moins 20 échantillons par période.');
      let model=d;
      if(mode!=='demo'){
        if(!parts.length) throw Error('Insérer un montage ou sélectionner la démonstration.');
        const values=new Map(parts.map((n,j)=>[n.id,String(number(f,'part'+j))]));
        model={...d,nodes:d.nodes.map(n=>values.has(n.id)?{...n,value:values.get(n.id)}:n)};
      }
      const sourceId=JSON.stringify([mode,hz,division,f.get('ground'),model.nodes.map(n=>n.value)]);
      if(sourceId!==sourceKey){
        cached=scopeSources(model,{mode,hz,division,reference:f.get('ground')});
        sourceKey=sourceId;
      }
      const sources=cached;
      const inputs=Array.from({length:size},(_,j)=>({
        sample:sources.get(f.get((mode==='demo'?'test':'node')+j)),
        reference:sources.get(f.get((mode==='demo'?'base':'ref')+j)),
        scale:number(f,'scale'+j),offset:number(f,'offset'+j),coupling:f.get('coupling'+j)
      }));
      if(inputs.some(c=>!c.sample||!c.reference)) throw Error('Réseau de mesure absent du calcul.');
      const next=acquireScope(inputs,{division,edge:f.get('edge'),trigger:number(f,'trigger'),
        threshold:number(f,'threshold'),count:mode==='step'?500:2000});
      const key=JSON.stringify([mode,division,size,inputs.map(c=>[c.scale,c.offset])]);
      if(f.has('persist')&&result&&signature===key) previous=[...previous.slice(-3),result];
      else previous=[];
      signature=key;result=next;draw();out.scrollTop=0;
    }catch(error){screen.innerHTML='';out.textContent=error.message;previous=[];result=null;}
  }
  clear.onclick=()=>{previous=[];draw();};
  acquire.onclick=refresh;
  for(const control of body.querySelectorAll('input,select')){
    if(control.name==='a'||control.name==='b') control.oninput=draw;
    else if(control.name==='view') control.onchange=draw;
    else control.onchange=refresh;
  }
  dialog.addEventListener('close',()=>dialog.classList.remove('scope-dialog'),{once:true});
  refresh();
}
