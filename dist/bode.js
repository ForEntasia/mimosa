import {solveCircuit} from './circuitsolve.js';

const scales={p:1e-12,n:1e-9,u:1e-6,'µ':1e-6,'μ':1e-6,m:1e-3,k:1e3,K:1e3,M:1e6,G:1e9};
export function readSI(text,unit) {
  const match=String(text).replace(/\s/g,'').replace(',','.').match(/^(\d*\.?\d+(?:[eE][+-]?\d+)?)([pnuµμmkKMG]?)(Ω|ohms?|F|H)?$/);
  if(unit&&match?.[3]&&match[3].replace(/^ohms?$/,'Ω')!==unit) return NaN;
  return match?Number(match[1])*(scales[match[2]]??1):NaN;
}
const isSource=n=>['dc','ac','cellSupply','generator','battery','terminalIn','rail','refV','current'].includes(n.key);
export function response(transfer,input,output,values) {
  const params=values.slice();
  for(const [id,nodes] of transfer.parameterNodes) {
    if(isSource(nodes[0])) params[id]=id===input?1:0;
    else if(!Number.isFinite(params[id])||params[id]<=0) throw Error('Valeur positive requise pour '+transfer.symbols[id]);
  }
  // Factor 0 is p. Substitute SI values for the remaining variables.
  function coefficients(poly){
    const c=[0];
    for(const [term,n] of poly) {
      let degree=0,v=Number(n);
      for(const id of term?term.split(','):[]) {
        if(id==='0') degree++;
        else v*=params[id];
      }
      while(c.length<=degree) c.push(0);
      c[degree]+=v;
    }
    if(!c.every(Number.isFinite)) throw Error('Valeurs hors plage.');
    while(c.length>1&&!c.at(-1)) c.pop();
    return c;
  }
  const a=coefficients(transfer.outputs.find(o=>o.id===output).numerator),b=coefficients(transfer.denominator);
  if(!b.some(Boolean)) throw Error('Dénominateur nul pour ces paramètres.');
  while(a.length>1&&!a[0]&&!b[0]) {a.shift();b.shift();}
  return {a,b};
}
export function frequency({a,b},hz){
  const w=2*Math.PI*hz;
  function polar(c) {
    let x=0,y=0,dominant=0;
    for(let i=c.length-1;i>=0;i--){
      [x,y]=[c[i]-w*y,w*x];
      dominant=Math.max(dominant,Math.abs(c[i])*w**i);
    }
    return {m:Math.hypot(x,y),angle:Math.atan2(y,x),dominant};
  }
  const num=polar(a),den=polar(b);
  if(!(num.m>num.dominant*1e-13&&den.m>den.dominant*1e-13)) return null;
  const gain=num.m/den.m,angle=num.angle-den.angle;
  if(!Number.isFinite(gain)||gain<=0) return null;
  return {gain,db:20*Math.log10(gain),phase:Math.atan2(Math.sin(angle),Math.cos(angle))*180/Math.PI,
    asym:20*(Math.log10(num.dominant)-Math.log10(den.dominant))};
}
// Exact zero-state unit step for proper systems through degree two.
export function stepResponse({a,b},t) {
  if(a.length>b.length||b.length>3||!b[0]) return null;
  const final=a[0]/b[0];
  if(b.length===1) return final;
  const offset=(a[b.length-1]??0)/b.at(-1)-final;
  if(b.length===2) return final+offset*Math.exp(-t*b[0]/b[1]);
  const alpha=-b[1]/(2*b[2]),delta=alpha*alpha-b[0]/b[2];
  const slope=((a[1]??0)-(a[2]??0)*b[1]/b[2])/b[2]-alpha*offset;
  const k=Math.sqrt(Math.abs(delta));
  if(!k) return final+Math.exp(alpha*t)*(offset+slope*t);
  if(delta<0) return final+Math.exp(alpha*t)*(offset*Math.cos(k*t)+slope*Math.sin(k*t)/k);
  return final+((offset+slope/k)*Math.exp((alpha+k)*t)+(offset-slope/k)*Math.exp((alpha-k)*t))/2;
}

const fmt=n=>n.toLocaleString('fr-FR',{maximumSignificantDigits:5});
function graph(title,xs,ys,unit,asym=null,breaks=[]) {
  const box=document.createElement('section');
  const valid=ys.concat(asym??[]).filter(Number.isFinite);
  if(!valid.length){box.textContent=title+' · aucune valeur finie';return box;}
  const lo=Math.min(...valid),hi=Math.max(...valid);
  const x=i=>76+500*i/(xs.length-1),y=v=>hi===lo?85:148-124*(v-lo)/(hi-lo);
  function path(values,phase){
    let d='',prev;
    values.forEach((v,i)=>{
      if(Number.isFinite(v)) d+=(!Number.isFinite(prev)||breaks[i]||phase&&Math.abs(v-prev)>180?'M':'L')+x(i)+' '+y(v);
      prev=v;
    });
    return d;
  }
  box.innerHTML='<strong>'+title+'</strong><svg viewBox="0 0 640 182" width="100%" role="img" aria-label="'+title+'">'+
    [0,.25,.5,.75,1].map(q=>{
      const i=Math.round(q*(xs.length-1));
      return '<path stroke="currentColor" opacity=".14" d="M76 '+(148-q*124)+'h500 M'+x(i)+' 24v124"/>'+
        '<text x="'+x(i)+'" y="169" text-anchor="middle" fill="currentColor">'+fmt(xs[i])+'</text>'+
        (hi===lo&&q!==.5?'':'<text x="69" y="'+(152-q*124)+'" text-anchor="end" fill="currentColor">'+fmt(lo+q*(hi-lo))+'</text>');
    }).join('')+
    (asym?'<path stroke="#d58323" stroke-width="2" fill="none" stroke-dasharray="6 4" d="'+path(asym,false)+'"/>':'')+
    '<path stroke="#1589ac" fill="none" stroke-width="2.5" d="'+path(ys,title.startsWith('Phase'))+'"/>'+
    '<path class="probe" stroke="currentColor" d="M0 20V150"/></svg>'+
    '<input aria-label="Curseur '+title+'" type="range" min="0" max="'+(xs.length-1)+'" style="width:100%"><output></output>';
  const slider=box.querySelector('input');
  slider.oninput=()=>{
    const i=+slider.value;
    box.querySelector('.probe').setAttribute('transform','translate('+x(i)+' 0)');
    box.querySelector('output').textContent=fmt(xs[i])+' '+unit+' · '+(Number.isFinite(ys[i])?fmt(ys[i]):'hors domaine');
  };
  slider.oninput();
  return box;
}

export function bodeDialog(drawing,modal,byId){
  const result=solveCircuit(drawing),tr=result.transfer;
  if(!tr) throw Error(result.diagnosis||'Résoudre un circuit linéaire de taille compatible avant le tracé.');
  const sources=[...tr.parameterNodes].filter(([,nodes])=>isSource(nodes[0]));
  if(!sources.length) throw Error('Ajouter une source de tension ou une borne d’entrée.');
  const field=(name,label,value)=>'<label>'+label+'<input name="'+name+'" type="number" step="any" value="'+value+'" required></label>';
  const panel=document.createElement('div');
  panel.id='bodePlots';
  function formUnit(i) {
    const key=tr.parameterNodes.get(i)?.[0].key;
    return ['capacitor','polarcap'].includes(key)?'F':['inductor','solenoid'].includes(key)?'H':'Ω';
  }
  function plot(form) {
    panel.replaceChildren();
    const input=Number(form.get('source')),output=tr.outputs[Number(form.get('output'))];
    const params=tr.symbols.map((_,i)=>readSI(form.get('p'+i),formUnit(i)));
    const h=response(tr,input,output.id,params);
    const min=Number(form.get('min')),max=Number(form.get('max')),duration=Number(form.get('duration'));
    if(!(min>0&&max>min&&duration>0&&Number.isFinite(max/min))) throw Error('Choisir 0 < minimum < maximum et une durée positive.');
    const hz=Array.from({length:401},(_,i)=>min*(max/min)**(i/400));
    const fs=hz.map(f=>frequency(h,f)),times=hz.map((_,i)=>duration*i/400);
    const step=times.map(t=>stepResponse(h,t/1000));
    const breaks=hz.map((f,i)=>i>0&&[h.a,h.b].some(c=>{
      if(c.length!==3||c[1]!==0) return false;
      const pole=Math.sqrt(c[0]/c[2])/(2*Math.PI);
      return hz[i-1]<pole&&pole<=f;
    }));
    const current=tr.parameterNodes.get(input)[0].key==='current';
    const caption=document.createElement('p');
    caption.textContent=tr.symbols[input]+' → '+output.name+' · autres sources annulées. Pointillé orange · approximation par termes dominants.';
    if(h.b.length===2&&h.b[1]/h.b[0]>0) {
      const tau=h.b[1]/h.b[0],fc=1/(2*Math.PI*tau),at=frequency(h,fc);
      caption.textContent+=' τ = '+fmt(1000*tau)+' ms · pôle à '+fmt(fc)+' Hz'+(at?' · '+fmt(at.db)+' dB':'');
    }
    const omega=form.get('unit')==='rad',axis=omega?hz.map(f=>2*Math.PI*f):hz,unit=omega?'rad/s':'Hz';
    const linear=form.get('gain')==='linear';
    panel.append(caption,graph(linear?(current?'Transimpédance (Ω)':'Gain linéaire'):(current?'Gain (dB réf. 1 Ω)':'Gain (dB)'),axis,
      fs.map(p=>linear?p?.gain:p?.db),unit,linear?null:fs.map(p=>p?.asym),breaks),
      graph('Phase (°)',axis,fs.map(p=>p?.phase),unit,null,breaks));
    if(step.some(Number.isFinite)) panel.append(graph('Réponse à un échelon de 1 '+(current?'A':'V')+' · sortie (V)',times,step,'ms'));
    else panel.append('Réponse temporelle disponible pour les fonctions propres d’ordre 0 à 2 sans pôle à l’origine.');
    return false;
  }
  modal('Bode et réponse indicielle','<div class="organic-filters"><label>Entrée<select name="source"></select></label>'+
    '<label>Sortie<select name="output"></select></label><label>Fréquence<select name="unit"><option>Hz</option><option value="rad">rad/s</option></select></label>'+
    '<label>Gain<select name="gain"><option>dB</option><option value="linear">Linéaire</option></select></label></div>'+
    '<div class="organic-filters" id="bodeInputs"></div><div class="organic-filters">'+field('min','Minimum (Hz)',1)+field('max','Maximum (Hz)',100000)+field('duration','Durée (ms)',5)+'</div>'+
    '<small>Conditions initiales nulles · valeurs locales modifiables en unités SI. Les champs sans valeur dans le dessin prennent 1 kΩ, 1 µF ou 1 mH.</small>',plot,'Tracer');
  byId('dialog').classList.add('chemistry-dialog');
  const form=byId('dialogForm');
  for(const [id] of sources) form.elements.source.add(new Option(tr.symbols[id],id));
  const preferred=tr.outputs.findIndex(o=>drawing.nodes.some(n=>n.id===o.id&&n.key==='terminalOut'));
  tr.outputs.forEach((o,i)=>form.elements.output.add(new Option(o.name,i,false,i===(preferred<0?tr.outputs.length-1:preferred))));
  for(const [id,[node]] of tr.parameterNodes) if(!isSource(node)){
    const label=document.createElement('label'),input=document.createElement('input');
    const unit=['capacitor','polarcap'].includes(node.key)?'µF':['inductor','solenoid'].includes(node.key)?'mH':'kΩ';
    input.name='p'+id;input.value=node.value||'1 '+unit;
    label.append(tr.symbols[id]+' ('+formUnit(id)+')',input);byId('bodeInputs').append(label);
  }
  byId('dialogBody').append(panel);
  try {plot(new FormData(form));} catch(error){panel.textContent=error.message;}
}
