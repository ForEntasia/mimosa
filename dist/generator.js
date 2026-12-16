import {acquireScope,scopeSvg} from './oscilloscope.js';
import {solveMeasured,nominalValue} from './measured.js';
import {modelFor} from './nonideal.js';

const shapes={sin:'Sinus',square:'Carré',triangle:'Triangle',saw:'Dent de scie',step:'Échelon',pulse:'Impulsion',custom:'Arbitraire',noise:'Bruit uniforme',sweep:'Balayage linéaire'};
const N=2048,tau=2*Math.PI;
const average=a=>a.reduce((s,x)=>s+x,0)/a.length;
const rms=a=>Math.sqrt(average(a.map(x=>x*x)));
const clean=(value,scale)=>Math.abs(value)<scale*1e-14?0:value;

// Single-sided peak amplitudes, retaining the DC and Nyquist bins once.
function spectrum(samples){
  const re=samples.slice(),im=new Float64Array(N);
  for(let i=1,j=0;i<N;i++){
    let bit=N>>1;
    while(j&bit){j^=bit;bit>>=1;}
    j^=bit;
    if(i<j) [re[i],re[j]]=[re[j],re[i]];
  }
  for(let size=2;size<=N;size*=2) for(let j=0;j<size/2;j++){
    const c=Math.cos(tau*j/size),s=-Math.sin(tau*j/size);
    for(let i=j;i<N;i+=size){
      const k=i+size/2,x=c*re[k]-s*im[k],y=s*re[k]+c*im[k];
      re[k]=re[i]-x;im[k]=im[i]-y;re[i]+=x;im[i]+=y;
    }
  }
  return re.slice(0,N/2+1).map((x,i)=>Math.hypot(x,im[i])*(i===0||i===N/2?1:2)/N);
}

function drawingProbe(d,probe,rs,hz,amplitude,phase){
  const sources=d.nodes.filter(n=>['V','I'].includes(modelFor(n.key)?.type));
  if(sources.length!==1||modelFor(sources[0].key).type!=='V')
    throw Error('Le schéma doit contenir une seule source de tension et aucune source de courant.');
  const nodes=d.nodes.map(n=>n===sources[0]?{...n,value:String(amplitude/Math.SQRT2),realModel:{seriesR:rs}}:{...n,realModel:undefined});
  const result=solveMeasured({...d,nodes},{hz,real:true,phasors:true});
  const branch=result.values.find(v=>v.id===probe);
  if(!branch?.passive||branch.power===null) throw Error('Choisir un dipôle mesurable du schéma.');
  const {ur,ui,ir,ii}=branch.passive;
  const sample=(x,y,t)=>Math.SQRT2*(x*Math.sin(tau*hz*t+phase)+y*Math.cos(tau*hz*t+phase));
  return t=>[sample(ur,ui,t),sample(ir,ii,t)];
}

export function bench({shape='sin',hz=1000,end=5000,amplitude=2,phase=0,offset=0,duty=50,
  rs=50,load=1000,seed=42,points=[0,1,0,-1],drawing,probe}={}){
  if(!Object.hasOwn(shapes,shape)||![hz,end,amplitude,phase,offset,duty,rs,seed].every(Number.isFinite)||
    hz<.001||hz>1e8||end<.001||end>1e8||amplitude<0||amplitude>1e6||Math.abs(offset)>1e6||
    Math.abs(phase)>36000||rs<0||rs>1e12||typeof load!=='number'||!(load>0)||duty<=0||duty>=100||
    !Number.isInteger(seed)||seed<0||seed>4294967295) throw Error('Vérifier fréquence (0,001 à 10⁸ Hz), amplitude, charge, rapport cyclique et graine entière positive ou nulle.');
  if(shape==='custom'&&(!Array.isArray(points)||points.length<2||points.length>128||!points.every(x=>Number.isFinite(x)&&Math.abs(x)<=1)))
    throw Error('Indiquer de 2 à 128 points entre −1 et 1.');
  if(drawing&&(shape!=='sin'||offset!==0)) throw Error('Schéma en régime établi · choisir un sinus sans décalage continu.');
  const probeAt=drawing?drawingProbe(drawing,probe,rs,hz,amplitude,tau*phase/360):null;
  const duration=8/(shape==='sweep'?Math.max(hz,end):hz),dt=duration/N;
  let state=seed;
  function wave(t){
    const cycle=t*hz+phase/360,x=cycle-Math.floor(cycle);
    switch(shape){
      case 'sin':return Math.sin(tau*cycle);
      case 'square':return x<duty/100?1:-1;
      case 'triangle':return 1-4*Math.abs(x-.5);
      case 'saw':return 2*x-1;
      case 'step':return t*hz>=1?1:0;
      case 'pulse':return t*hz>=1&&t*hz<1+duty/100?1:0;
      case 'sweep':return Math.sin(tau*(cycle+(end-hz)*t*t/(2*duration)));
      case 'noise':state=(Math.imul(1664525,state)+1013904223)>>>0;return state/2147483648-1;
      case 'custom':{
        const u=x*points.length,k=Math.floor(u),f=u-k;
        return (1-f)*points[k]+f*points[(k+1)%points.length];
      }
    }
  }
  const input=[],volts=[],amps=[];
  for(let i=0;i<=N;i++){
    const t=i*dt,e=offset+amplitude*wave(t),current=e/(rs+load);
    const [u,a]=probeAt?probeAt(t):[load===Infinity?e:current*load,current];
    input.push(e);volts.push(u);amps.push(a);
  }
  const scale=Math.max(1e-10,...input.map(Math.abs),...volts.map(Math.abs))/3.5;
  const capture=acquireScope([input,volts].map(values=>({scale,sample:t=>values[Math.min(N,Math.round(t/dt))]})),
    {division:duration/10,count:N,edge:'free'});
  input.pop();volts.pop();amps.pop();
  const frequency=['step','pulse','noise','sweep'].includes(shape)?null:capture.channels[1].frequency;
  const voltage=rms(volts),current=rms(amps);
  return {capture,volts,amps,mean:clean(average(volts),voltage),rms:voltage,current,dcCurrent:clean(average(amps),current),
    power:clean(average(volts.map((u,i)=>u*amps[i])),voltage*current),frequency,
    spectrum:spectrum(volts).map(v=>clean(v,voltage)),bin:1/duration,
    resistance:drawing?null:load};
}

const fmt=x=>Number(x.toPrecision(6)).toString().replace('.',',');
function spectrumSvg(r,full){
  const limit=full?N/2:80,band=r.spectrum.slice(0,limit+1);
  const max=Math.max(...band);
  const bars=band.map((u,k)=>'M'+(40+600*k/limit)+' 187v-'+(150*u/(max||1)).toFixed(3)).join('');
  return '<svg viewBox="0 0 684 224" width="100%" role="img" aria-label="Spectre unilatéral de tension">'+
    '<rect width="684" height="224" rx="12" fill="#08171f"/><path d="M40 37V187H640" fill="none" stroke="#52717b"/>'+
    '<path d="'+bars+'" stroke="#50dfed" stroke-width="2"/><g fill="#c4d6da" font-size="15">'+
    '<text x="40" y="24">Spectre · maximum '+fmt(max)+' V crête</text><text x="40" y="210">0 Hz</text>'+
    '<text x="640" y="210" text-anchor="end">'+fmt(limit*r.bin)+' Hz</text></g></svg>';
}

export function generatorDialog(d,modal,byId,safeText){
  const field=(k,title,v)=>'<label>'+safeText(title)+'<input type="number" step="any" name="'+k+'" value="'+v+'"></label>';
  const list=(k,title,options)=>'<label>'+title+'<select name="'+k+'">'+options.map(([id,text])=>
    '<option value="'+safeText(id)+'">'+safeText(text)+'</option>').join('')+'</select></label>';
  const parts=d.nodes.filter(n=>['R','L','C'].includes(modelFor(n.key)?.type));
  const names=parts.map((n,i)=>[n.id,(i+1)+' · '+(n.label||n.key)]);
  const values=parts.map((n,i)=>{
    const spec=modelFor(n.key);
    let value;
    try{value=nominalValue(n);}catch{value=n.value?'':{R:1000,L:.01,C:.000001}[spec.type];}
    return field('part'+i,names[i][1]+' ('+spec.unit+')'+(n.value?'':' · exemple'),value);
  }).join('');
  modal('GBF et instruments','<div class="scope-panel"><div class="scope-controls">'+
    list('shape','Signal',Object.entries(shapes))+field('amplitude','Amplitude à vide (V crête)',2)+field('hz','Fréquence (Hz)',1000)+
    field('phase','Phase (°)',0)+field('offset','Décalage (V)',0)+field('rs','Sortie (Ω)',50)+
    list('mode','Branchement',[['load','Charge résistive'],['open','À vide'],['drawing','Schéma · sinus']])+
    field('load','Charge (Ω)',50)+field('duty','Rapport cyclique (%)',50)+field('end','Fin du balayage (Hz)',5000)+
    field('seed','Graine du bruit',42)+'<label>Points de −1 à 1<input name="points" value="0 1 0 -1"></label></div>'+
    '<div id="gbfDrawing"><p>Une source de tension, sinus sans décalage. Les essais utilisent les composants idéaux du dessin et la résistance de sortie du GBF. Les valeurs d’essai ne modifient pas le projet.</p>'+
    '<div class="scope-controls">'+list('probe','Mesure sur le dipôle',names)+values+'</div></div>'+
    '<label><input type="checkbox" name="full"> Spectre complet (sinon, les 80 premières raies après le continu)</label>'+
    '<p id="gbfHint"></p><div class="scope-layout"><div id="gbfScreen"></div><pre class="symbolic-result" id="gbfResult" aria-live="polite"></pre></div>'+
    '<details><summary>Conventions et précision</summary><p>V1 est la tension à vide. V2 est mesurée aux bornes de la charge ou du dipôle choisi, en convention récepteur. Les valeurs efficaces incluent la composante continue. La puissance active est la moyenne des produits instantanés. L’ohmmètre indique la résistance isolée, source débranchée.</p>'+
    '<p>La fenêtre contient 2 048 points sur huit périodes de référence. Le spectre unilatéral utilise une fenêtre rectangulaire. La fréquence provient des passages au niveau médian. Les fronts rapides et les harmoniques au-delà de la demi-fréquence d’échantillonnage sont mal résolus.</p></details></div>',null);
  const dialog=byId('dialog'),body=byId('dialogBody'),screen=byId('gbfScreen'),out=byId('gbfResult');
  dialog.classList.add('scope-dialog');
  dialog.addEventListener('close',()=>dialog.classList.remove('scope-dialog'),{once:true});
  const get=k=>body.querySelector('[name="'+k+'"]');
  function refresh(){
    const shape=get('shape').value,mode=get('mode').value,draw=mode==='drawing';
    const show=(k,enabled)=>{get(k).parentElement.hidden=!enabled;get(k).disabled=!enabled;};
    show('load',mode==='load');show('duty',['square','pulse'].includes(shape));
    show('end',shape==='sweep');show('seed',shape==='noise');show('points',shape==='custom');
    show('phase',!['noise','step','pulse'].includes(shape));
    byId('gbfDrawing').hidden=!draw;
    byId('gbfHint').textContent=({step:'Échelon de 0 à A après une période.',pulse:'Impulsion de hauteur A après une période. Largeur = rapport cyclique × période.',
      noise:'Bruit uniforme entre −A et +A. La fréquence règle la durée de capture.',custom:'Points séparés par des espaces, interpolation linéaire périodique.',
      sweep:'Balayage linéaire sur huit périodes de la fréquence la plus élevée.'})[shape]??'V1 · GBF à vide (jaune)   /   V2 · mesure (cyan)';
    try {
      const number=k=>{
        const input=get(k);
        if(input.disabled) return undefined;
        if(!input.value.trim()) throw Error('Compléter les champs numériques.');
        return Number(input.value);
      };
      const config={shape,load:mode==='open'?Infinity:number('load')};
      for(const k of ['amplitude','hz','phase','offset','rs','duty','end','seed']) config[k]=number(k);
      if(shape==='custom') config.points=get('points').value.trim().split(/\s+/).map(s=>Number(s.replace(',','.')));
      let resistance=config.load;
      if(draw){
        if(!parts.length) throw Error('Insérer un circuit avec une source et un dipôle R, L ou C.');
        const trial=new Map(parts.map((n,i)=>[n.id,number('part'+i)]));
        config.drawing={...d,nodes:d.nodes.map(n=>trial.has(n.id)?{...n,value:String(trial.get(n.id))}:n)};
        config.probe=get('probe').value;
        resistance=modelFor(parts.find(n=>n.id===config.probe).key).type==='R'?trial.get(config.probe):null;
      }
      const r=bench(config);
      const peaks=r.spectrum.map((v,k)=>({v,k})).filter(p=>p.k&&p.v>Math.max(1e-12,r.rms*1e-8)).sort((a,b)=>b.v-a.v).slice(0,6);
      screen.innerHTML=scopeSvg(r.capture)+spectrumSvg(r,get('full').checked);
      out.textContent=['MULTIMÈTRE · V2','Tension efficace   '+fmt(r.rms)+' V','Tension moyenne    '+fmt(r.mean)+' V',
        'Courant efficace   '+fmt(r.current)+' A','Courant moyen      '+fmt(r.dcCurrent)+' A',
        'Ohmmètre isolé     '+(resistance===null?'—':resistance===Infinity?'∞ Ω':fmt(resistance)+' Ω'),
        '','WATTMÈTRE','Puissance reçue    '+fmt(r.power)+' W','','FRÉQUENCEMÈTRE',r.frequency?fmt(r.frequency)+' Hz':'—',
        '','SPECTRE · V2','Pas   '+fmt(r.bin)+' Hz','Continu   '+fmt(r.spectrum[0])+' V',
        ...peaks.map(({k,v})=>fmt(k*r.bin)+' Hz   '+fmt(v)+' V crête')].join('\n');
    }catch(error){screen.replaceChildren();out.textContent=error.message;}
  }
  for(const input of body.querySelectorAll('input,select')) input.oninput=refresh;
  refresh();
}
