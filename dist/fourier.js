const tau=2*Math.PI;

// In-place, unscaled forward transform with the negative exponential.
function fft(re,im){
  const N=re.length;
  for(let i=1,j=0;i<N;i++){
    let bit=N>>1;
    while(j&bit){j^=bit;bit>>=1;}
    j^=bit;
    if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]];}
  }
  for(let size=2;size<=N;size*=2) for(let j=0;j<size/2;j++){
    const c=Math.cos(tau*j/size),s=-Math.sin(tau*j/size);
    for(let i=j;i<N;i+=size){
      const k=i+size/2,x=c*re[k]-s*im[k],y=s*re[k]+c*im[k];
      re[k]=re[i]-x;im[k]=im[i]-y;re[i]+=x;im[i]+=y;
    }
  }
}

const windows={
  rect:()=>1,hann:x=>.5-.5*Math.cos(x),hamming:x=>.54-.46*Math.cos(x),
  blackman:x=>.42-.5*Math.cos(x)+.08*Math.cos(2*x)
};
export function analyseFourier(samples,fs,window='rect'){
  const n=samples.length;
  if(!Number.isFinite(fs)||fs<=0||!Object.hasOwn(windows,window)||n<4||n>16384||(n&(n-1))||
     !samples.every(Number.isFinite)) throw Error('Vérifier la fréquence, les échantillons et la fenêtre.');
  const re=new Float64Array(n),im=new Float64Array(n);
  let weight=0,timePower=0;
  for(let i=0;i<n;i++){
    const w=windows[window](tau*i/n);
    weight+=w;re[i]=samples[i]*w;timePower+=re[i]**2/n;
  }
  fft(re,im);
  // Cosine convention. Correct amplitudes for coherent gain only. Power
  // and inverse transform use the actual windowed record, including DC.
  const bins=Array.from({length:n/2+1},(_,k)=>{
    const count=k===0||k===n/2?1:2;
    const a=count*re[k]/weight,b=-count*im[k]/weight,amplitude=Math.hypot(a,b);
    const power=count*((re[k]/n)**2+(im[k]/n)**2);
    const phase=amplitude>Math.sqrt(timePower)*1e-10?Math.atan2(-b,a)*360/tau:null;
    return {k,hz:k*fs/n,a,b,amplitude,power,phase};
  });
  return {n,fs,window,bins,re,im,timePower,power:bins.reduce((s,b)=>s+b.power,0)};
}

export function reconstruct(result,first,last,upsample=1){
  const {n}=result;
  if(!Number.isInteger(first)||!Number.isInteger(last)||first<0||last>n/2||last<first)
    throw Error('Choisir les indices de raies dans l’ordre croissant entre 0 et '+n/2+'.');
  if(![1,2,4,8].includes(upsample)) throw Error('Interpolation invalide.');
  // Zero-pad the middle of the two-sided spectrum for periodic interpolation.
  // A real Nyquist coefficient splits across the new positive/negative pair.
  const length=n*upsample,re=new Float64Array(length),im=new Float64Array(length);
  for(let k=first;k<=last;k++){
    const split=k===n/2&&upsample>1;
    re[k]=result.re[k]/(split?2:1);
    im[k]=k===n/2?0:-result.im[k];
    if(k>0&&k<length/2){re[length-k]=re[k];im[length-k]=-im[k];}
  }
  fft(re,im);
  return Array.from(re,x=>x/n);
}
export function foldHz(f,fs){
  if(!Number.isFinite(f)||!Number.isFinite(fs)||fs<=0) throw Error('Fréquences invalides.');
  const remainder=Math.abs(f)%fs;
  return Math.min(remainder,fs-remainder);
}
export function waveform(shape,cycles){
  const t=cycles-Math.floor(cycles);
  if(shape==='square') return t<.5?1:-1;
  if(shape==='triangle') return 1-4*Math.abs(t-.5);
  if(shape==='saw') return 2*t-1;
  return t===0||t===.5?0:Math.sin(tau*t);
}
export function harmonic(shape,k){
  if(!Number.isInteger(k)||k<=0) throw Error('Rang harmonique positif requis.');
  const a=shape==='triangle'&&k%2?-8/(Math.PI*k)**2:0;
  const b=shape==='square'&&k%2?4/(Math.PI*k):shape==='saw'?-2/(Math.PI*k):shape==='sin'&&k===1?1:0;
  return {a,b};
}

const fmt=x=>Number(x.toPrecision(6)).toString().replace('.',',');
function plots(r,samples,filtered,mode,source){
  const {fs,n,bins}=r;
  const count=Math.min(n,128,source?Math.max(8,Math.ceil(3*fs/source.f)):n);
  const x=i=>58+600*i/count;
  const peak=Math.max(1e-12,...samples.map(Math.abs),...filtered.map(Math.abs),source?.amp??0);
  const y=v=>109-72*v/peak;
  const start=title=>'<svg width="100%" viewBox="0 0 684 224" role="img" aria-label="'+title+'" font-size="14" font-family="monospace" fill="#dbecef">'+
    '<rect width="684" height="224" rx="12" fill="#08171f"/><text x="16" y="21">'+title+'</text>'+
    '<path stroke="#375462" d="M58 34V184H658M58 109H658M208 34V184M358 34V184M508 34V184" fill="none"/>';
  const line=(list,color,step=1)=>'<polyline stroke="'+color+'" stroke-width="1.8" fill="none" points="'+
    list.map((v,i)=>x(i*step).toFixed(2)+','+y(v).toFixed(2)).join(' ')+'"/>';
  let time=start('Tension (V) · ±'+fmt(peak));
  if(source){
    const {shape,f,amp,terms}=source;
    const synth=[],ideal=[];
    for(let i=0;i<=900;i++){
      const cycles=i*count*f/(900*fs);
      ideal.push(amp*waveform(shape,cycles));
      synth.push(amp*terms.reduce((s,{a,b,k})=>s+a*Math.cos(tau*k*cycles)+b*Math.sin(tau*k*cycles),0));
    }
    time+=line(ideal,'#a5bac6',count/900)+line(synth,'#ffcb57',count/900);
  }
  const density=filtered.length/n;
  time+=line([...filtered.slice(0,count*density),filtered[count*density]??filtered[0]],'#45e0d6',1/density);
  for(let i=0;i<count;i++) time+='<circle cx="'+x(i)+'" cy="'+y(samples[i])+'" r="2.6" fill="#fa9dc4"/>';
  time+='<text x="58" y="207">0</text><text x="658" y="207" text-anchor="end">'+fmt(1000*count/fs)+' ms</text></svg>';
  const phase=mode==='phase',max=phase?180:Math.max(0,...bins.map(b=>b[mode]));
  const unit={phase:'Phase (°)',amplitude:'Amplitude (V crête)',power:'Puissance (V²)'}[mode];
  let spectrum=start(unit+' · '+(phase?'±':'max ')+fmt(max));
  const baseline=phase?109:184;
  const bars=bins.filter(b=>b[mode]!==null).map(b=>'M'+(58+1200*b.k/n).toFixed(2)+' '+baseline+'v'+
    (-(phase?75:150)*b[mode]/(max||1)).toFixed(3)).join('');
  spectrum+='<path d="'+bars+'" stroke="#45e0d6" stroke-width="2.5"/><text x="58" y="207">0 Hz</text>'+
    '<text x="358" y="207" text-anchor="middle">'+fmt(fs/4)+' Hz</text><text x="658" y="207" text-anchor="end">'+fmt(fs/2)+' Hz</text></svg>';
  return time+spectrum;
}

export function fourierDialog(modal,byId,capture=null){
  const number=(name,label,value)=>'<label>'+label+'<input type="number" step="any" name="'+name+'" value="'+value+'"></label>';
  modal('Fourier et échantillonnage','<div class="scope-panel"><div class="scope-controls">'+
    '<label>Signal<select name="shape">'+(capture?'<option value="gbf">GBF · V2</option>':'')+
    '<option value="square">Carré</option><option value="sin">Sinus</option><option value="triangle">Triangle</option><option value="saw">Dent de scie</option></select></label>'+
    number('f','Fondamentale (Hz)',1000)+number('fs','Échantillonnage (Hz)',32000)+number('amp','Amplitude (V crête)',1)+
    '<label>Échantillons<select name="size"><option>64</option><option selected>256</option><option>1024</option><option>2048</option><option>4096</option></select></label>'+
    '<label>Fenêtre<select name="window"><option value="rect">Rectangulaire</option><option value="hann">Hann</option><option value="hamming">Hamming</option><option value="blackman">Blackman</option></select></label>'+
    '<label>Spectre<select name="mode"><option value="amplitude">Amplitude</option><option value="phase">Phase</option><option value="power">Puissance</option></select></label></div>'+
    '<div class="simulation-keys"><button type="button" id="aliasDemo">Repliement · 7 kHz à 8 kéch/s</button><button type="button" id="squareDemo">Carré · rang 7</button><button type="button" id="fftCsv">Exporter CSV</button></div>'+
    '<div class="scope-controls"><label>Rang maximal de la série <output id="fftRank"></output><input name="rank" type="range" min="0" max="63" value="7"></label>'+
    '<label>Rangs à retirer de la série<input name="omit" placeholder="Ex. 3 5" maxlength="160"></label>'+
    number('first','FFT · première raie',0)+number('last','FFT · dernière raie',capture?capture.volts.length/2:128)+'</div>'+
    '<p id="fftStatus" role="status"></p><div class="scope-layout"><div id="fftPlots"></div><pre class="symbolic-result" id="fftReadings"></pre></div>'+
    '<p id="fftKey"></p><details><summary>Conventions et lecture</summary><p>La série théorique est une somme de aₖ cos(2πkft) + bₖ sin(2πkft). Le curseur modifie son rang maximal. Les deux indices de raies délimitent la bande conservée pour la reconstruction inverse du signal fenêtré. Les bornes sont incluses. Le spectre montre toutes les raies avant filtrage.</p>'+
    '<p>La FFT unilatérale compte le continu et la raie de Nyquist une seule fois. L’amplitude est corrigée du gain cohérent. Phase en degrés par rapport au cosinus, absente pour une amplitude négligeable. La puissance en V² est calculée sur le signal après fenêtrage. La courbe cyan interpole périodiquement les raies conservées. Le tracé temporel montre au plus 128 échantillons. Le repliement concerne aussi les harmoniques.</p></details></div>',null);
  const dialog=byId('dialog'),body=byId('dialogBody');
  dialog.classList.add('scope-dialog');
  dialog.addEventListener('close',()=>dialog.classList.remove('scope-dialog'),{once:true});
  const field=name=>body.querySelector('[name="'+name+'"]');
  const status=byId('fftStatus'),screen=byId('fftPlots'),out=byId('fftReadings'),save=byId('fftCsv');
  function refresh(reset=false){
    const shape=field('shape').value,live=shape==='gbf';
    for(const k of ['f','fs','size','amp','rank','omit']) field(k).parentElement.hidden=live;
    byId('fftRank').textContent=field('rank').value;
    const fs=live?1/capture.capture.dt:field('fs').valueAsNumber,n=live?capture.volts.length:Number(field('size').value);
    if(reset){field('first').value=0;field('last').value=n/2;}
    try{
      const f=field('f').valueAsNumber,amp=field('amp').valueAsNumber;
      if(!live&&(!(f>0&&fs>0&&amp>0)||f>1e10||fs>1e10||amp>1e9||f/fs>32||f/fs<1e-8))
        throw Error('Vérifier les fréquences et l’amplitude positives. Le rapport f / fₑ doit rester entre 10⁻⁸ et 32.');
      const samples=live?capture.volts:Array.from({length:n},(_,i)=>amp*waveform(shape,i*f/fs));
      const r=analyseFourier(samples,fs,field('window').value);
      const filtered=reconstruct(r,field('first').valueAsNumber,field('last').valueAsNumber,8);
      const omit=live?[]:field('omit').value.trim().split(/[ ,]+/).filter(Boolean).map(Number);
      if(omit.some(v=>!Number.isInteger(v)||v<1||v>63)) throw Error('Indiquer des rangs entiers de 1 à 63 séparés par des espaces.');
      const terms=live?[]:Array.from({length:Number(field('rank').value)},(_,i)=>({k:i+1,...harmonic(shape,i+1)})).filter(t=>!omit.includes(t.k));
      const peak=r.bins.slice(1).sort((a,b)=>b.amplitude-a.amplitude)[0];
      status.textContent=(live?'Capture V2 · '+n+' points à '+fmt(fs)+' Hz':f>=fs/2?
        (f===fs/2?'Limite de Nyquist':'Repliement')+' · '+fmt(f)+' Hz → '+fmt(foldHz(f,fs))+' Hz':
        'Fondamentale sous la limite de Nyquist')+' · Δf = '+fmt(fs/n)+' Hz · Nyquist = '+fmt(fs/2)+' Hz';
      screen.innerHTML=plots(r,samples,filtered,field('mode').value,live?null:{shape,f,amp,terms});
      byId('fftKey').textContent=(live?'':'Gris · signal continu   Jaune · série théorique   ')+'Rose · échantillons   Cyan · reconstruction FFT filtrée';
      const lines=['PARSEVAL · V²','Temps     '+fmt(r.timePower),'Spectre   '+fmt(r.power),'Écart     '+fmt(Math.abs(r.power-r.timePower)),
        '','Raie dominante hors continu · '+(peak.amplitude>1e-10*Math.sqrt(r.power)?fmt(peak.hz)+' Hz':'—')];
      if(!live){
        lines.push('','SÉRIE THÉORIQUE · V','rang     aₖ          bₖ');
        for(const t of terms) lines.push(String(t.k).padEnd(9)+fmt(amp*t.a).padEnd(12)+fmt(amp*t.b));
      }
      lines.push('','FFT · 10 plus fortes raies','Hz           V crête     phase (°)');
      for(const b of [...r.bins].sort((a,b)=>b.power-a.power).slice(0,10))
        if(b.phase!==null) lines.push(fmt(b.hz).padEnd(13)+fmt(b.amplitude).padEnd(12)+fmt(b.phase));
      out.textContent=lines.join('\n');
      save.disabled=false;
      save.onclick=()=>{
        const csv=['k,Hz,a_V,b_V,amplitude_V,phase_deg,power_V2',...r.bins.map(b=>[b.k,b.hz,b.a,b.b,b.amplitude,b.phase,b.power].join(','))].join('\n');
        const a=document.createElement('a');a.download='mimosa-fourier.csv';a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      };
    }catch(error){screen.replaceChildren();out.textContent='';byId('fftKey').textContent='';status.textContent=error.message;save.disabled=true;}
  }
  for(const input of body.querySelectorAll('input,select')) input.oninput=()=>refresh(['shape','size'].includes(input.name));
  function demo(alias){
    const values={omit:'',shape:alias?'sin':'square',f:alias?7000:1000,fs:alias?8000:32000,amp:1,size:256,window:'rect',mode:'amplitude',rank:alias?1:7};
    for(const [k,v] of Object.entries(values)) field(k).value=v;
    refresh(true);
  }
  byId('aliasDemo').onclick=()=>demo(true);
  byId('squareDemo').onclick=()=>demo(false);
  refresh(true);
}
