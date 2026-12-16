import {stabilityDialog} from './stability.js';
import {polynomialRoots} from './circuitalgebra.js';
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
function graph(title,xs,ys,unit,asym=null,breaks=[],marks=[],reference=null,refBreaks=[],contributions=[]) {
  const box=document.createElement('section');
  const valid=ys.concat(asym??[],reference??[],...contributions.map(c=>c.values)).filter(Number.isFinite);
  if(!valid.length){box.textContent=title+' · aucune valeur finie';return box;}
  const lo=Math.min(...valid),hi=Math.max(...valid);
  const x=i=>76+500*i/(xs.length-1),y=v=>hi===lo?85:148-124*(v-lo)/(hi-lo);
  function path(values,phase,gaps=breaks){
    let d='',prev;
    values.forEach((v,i)=>{
      if(Number.isFinite(v)) d+=(!Number.isFinite(prev)||gaps[i]||phase&&Math.abs(v-prev)>180?'M':'L')+x(i)+' '+y(v);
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
    marks.map(m=>'<path stroke="'+m.color+'" stroke-dasharray="3 4" d="M'+(76+500*m.q)+' 24v124"/>').join('')+
    (reference?'<path class="bode-reference" stroke="#9752b5" stroke-width="2" fill="none" stroke-dasharray="5 3" d="'+path(reference,title.startsWith('Phase'),refBreaks)+'"/>':'')+
    contributions.map(c=>'<path class="bode-factor" stroke="'+c.color+'" stroke-width="1.5" stroke-dasharray="2 3" fill="none" d="'+path(c.values,false)+'"/>').join('')+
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
  let reference=null;
  function plot(form) {
    panel.replaceChildren();
    const input=Number(form.get('source')),output=tr.outputs[Number(form.get('output'))];
    const params=tr.symbols.map((_,i)=>readSI(form.get('p'+i),formUnit(i)));
    const h=response(tr,input,output.id,params);
    const min=Number(form.get('min')),max=Number(form.get('max')),duration=Number(form.get('duration'));
    if(!(min>0&&max>min&&duration>0&&Number.isFinite(max/min))) throw Error('Choisir 0 < minimum < maximum et une durée positive.');
    const hz=Array.from({length:801},(_,i)=>min*(max/min)**(i/800));
    const times=hz.map((_,i)=>duration*i/800);
    const step=times.map(t=>stepResponse(h,t/1000));
    const current=tr.parameterNodes.get(input)[0].key==='current';
    const omega=form.get('unit')==='rad',axis=omega?hz.map(f=>2*Math.PI*f):hz,unit=omega?'rad/s':'Hz';
    const linear=form.get('gain')==='linear',unwrap=form.get('phase')!=='wrapped';
    const parameters=[...tr.parameterNodes].filter(([,nodes])=>!isSource(nodes[0])).map(([i])=>tr.symbols[i]+' = '+form.get('p'+i));
    const label=tr.symbols[input]+' → '+output.name;
    const setting=[label,...parameters].join(' · ');
    const caption=document.createElement('p');
    caption.textContent=label+' · autres sources annulées.';
    if(h.b.length===2&&h.b[1]/h.b[0]>0) {
      const tau=h.b[1]/h.b[0],fc=1/(2*Math.PI*tau);
      caption.textContent+=' τ = '+fmt(1000*tau)+' ms · pôle à '+fmt(fc)+' Hz';
    }
    const summary=document.createElement('p');
    summary.id='bodeSummary';
    const at=f=>fmt(omega?2*Math.PI*f:f)+' '+unit;
    function evaluate(model){
      const samples=hz.map(f=>frequency(model,f));
      const phase=samples.map(p=>p?.phase??null);
      let info,error;
      try{info=analyseBode(model);}catch(e){error=e.message;}
      const singular=[...info?.zeros??[],...info?.poles??[]].filter(z=>z.im>0&&Math.abs(z.re)<1e-8*modulus(z)).map(corner);
      const gaps=hz.map((f,i)=>i>0&&singular.some(v=>hz[i-1]<v&&v<=f));
      return {info,error,gaps,phase:unwrap?unwrapPhase(phase.map((p,i)=>gaps[i]?null:p)):phase,
        gain:samples.map(p=>linear?p?.gain:p?.db)};
    }
    const active=evaluate(h),info=active.info;
    const compare=reference&&reference.current===current?evaluate(reference.h):null;
    const marks=[];
    if(info&&info.type!=='nul'){
      const {zeros,poles,low,gain,cuts}=info;
      const root=z=>fmt(z.re)+(z.im?' '+(z.im>0?'+':'−')+' j'+fmt(Math.abs(z.im)):'');
      const product=roots=>roots.filter(z=>modulus(z)&&z.im>=0).map(z=>z.im?
        '(1 '+(z.re>0?'−':'+')+' '+fmt(2*Math.abs(z.re)/modulus(z)**2)+'p + '+fmt(1/modulus(z)**2)+'p²)':
        '(1 '+(z.re>0?'−':'+')+' p/'+fmt(Math.abs(z.re))+')').join(' · ')||'1';
      const lines=[info.type+' · H(p) ≈ '+fmt(gain)+(low?' · p^('+low+')':'')+' · ['+product(zeros)+'] / ['+product(poles)+']',
        'Pôles (s⁻¹) · '+(poles.map(root).join(' ; ')||'aucun')+'   |   Zéros (s⁻¹) · '+(zeros.map(root).join(' ; ')||'aucun'),
        'Pente initiale '+(low*20)+' dB/décade'+info.breaks.map(v=>' → '+v.slope+' à '+at(v.hz)).join('')];
      if(poles.some(z=>z.re>=0)) lines.push('Pôle sur l’axe imaginaire ou dans le demi-plan droit. Vérifier la stabilité.');
      if(cuts.length) lines.push('Coupures à demi-puissance · '+cuts.map(at).join(' et '));
      if(info.peakHz) lines.push('Résonance · '+at(info.peakHz)+' · '+fmt(20*Math.log10(info.peakGain))+' dB');
      if(info.bandwidth) lines.push('Bande passante · '+at(info.bandwidth));
      if(info.q) lines.push('Facteur de qualité Q ≈ '+fmt(info.q));
      summary.textContent=lines.join('\n');
      for(const [frequencies,color] of [[info.breaks.map(b=>b.hz),'#c0791f'],[cuts,'#27834d'],[[info.peakHz],'#be3c54']])
        for(const f of frequencies) if(f>=min&&f<=max) marks.push({q:Math.log(f/min)/Math.log(max/min),color});
    }else summary.textContent=active.error||'Transfert nul · gain en dB et phase indéfinis.';
    const asym=!linear&&info&&info.type!=='nul'?hz.map(info.asym):null;
    const contributions=[];
    if(asym&&form.has('factors')){
      const add=(name,values)=>contributions.push({name,values,color:['#956236','#5472af','#b14b7a','#148268','#745ab0'][contributions.length%5]});
      add('Constante et origine',hz.map(f=>20*Math.log10(Math.abs(info.gain))+20*info.low*Math.log10(2*Math.PI*f)));
      for(const [name,roots,sign] of [['Zéro',info.zeros,1],['Pôle',info.poles,-1]]){
        for(const z of roots) if(modulus(z)&&z.im>=0){
          const delta=sign*(z.im?40:20);
          add(name+' · '+at(corner(z))+' · '+delta+' dB/décade',hz.map(f=>delta*Math.max(0,Math.log10(f/corner(z)))));
        }
      }
    }
    const bar=document.createElement('div');
    bar.className='simulation-keys';
    function action(id,text,fn){
      const b=document.createElement('button');b.type='button';b.id=id;b.textContent=text;b.onclick=fn;bar.append(b);
    }
    if(!current) action('bodeStability','Stabilité de ce transfert…',()=>stabilityDialog(modal,byId,{h,setting,min,max}));
    action('bodeKeep','Mémoriser ce tracé',()=>{reference={h,current,label,setting};plot(form);});
    if(reference) action('bodeClear','Effacer la référence',()=>{reference=null;plot(form);});
    const save=(ext,mime,contents)=>{
      const link=document.createElement('a');
      link.download='mimosa-bode.'+ext;
      link.href=URL.createObjectURL(new Blob([contents],{type:mime}));
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    };
    action('bodeCsv','Exporter CSV',()=>{
      const key=linear?(current?'ohm':'gain'):'dB';
      const rows=[[unit,key,'phase_deg',...(asym?['asymptote_dB']:[]),...(compare?['ref_'+key,'ref_phase_deg']:[])]];
      axis.forEach((f,i)=>rows.push([f,active.gain[i],active.phase[i],...(asym?[asym[i]]:[]),...(compare?[compare.gain[i],compare.phase[i]]:[])]));
      save('csv','text/csv;charset=utf-8',rows.map(row=>row.map(x=>typeof x==='number'&&!Number.isFinite(x)?'':x).join(',')).join('\n'));
    });
    action('bodeSvg','Exporter SVG',()=>{
      const charts=[...panel.querySelectorAll('section svg')];
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox','0 0 640 '+(60+charts.length*212));
      svg.setAttribute('font-size','12');svg.setAttribute('font-family','sans-serif');
      function text(y,value){
        const t=document.createElementNS(svg.namespaceURI,'text');
        t.setAttribute('x',12);t.setAttribute('y',y);t.textContent=value;svg.append(t);
      }
      text(18,label+' · '+unit+(compare?' · référence violette '+reference.label:''));
      text(37,'Orange · asymptotes et ruptures    Vert · coupures    Rouge · résonance');
      charts.forEach((chart,i)=>{
        const copy=chart.cloneNode(true);
        copy.querySelector('.probe')?.remove();
        copy.setAttribute('y',68+i*212);copy.setAttribute('height',182);
        text(60+i*212,chart.getAttribute('aria-label'));svg.append(copy);
      });
      save('svg','image/svg+xml',new XMLSerializer().serializeToString(svg));
    });
    const legend=document.createElement('p');
    legend.textContent='Bleu · calcul   Orange · ruptures et asymptotes en dB   Vert · coupures   Rouge · résonance'+
      (compare?'   Violet · référence '+reference.label:reference?'   Référence incompatible avec cette unité.':'');
    if(compare) legend.append(document.createElement('br'),'Actif · '+setting,document.createElement('br'),'Référence · '+reference.setting);
    for(const c of contributions){
      const item=document.createElement('span');
      item.style.borderLeft='4px solid '+c.color;item.style.paddingInline='6px';item.textContent=c.name;
      legend.append(document.createElement('br'),item);
    }
    panel.append(caption,summary,bar,legend,
      graph(linear?(current?'Transimpédance (Ω)':'Gain linéaire'):(current?'Gain (dB réf. 1 Ω)':'Gain (dB)'),axis,
        active.gain,unit,asym,active.gaps,marks,compare?.gain,compare?.gaps,contributions),
      graph(unwrap?'Phase déroulée (°)':'Phase (°)',axis,active.phase,unit,null,active.gaps,marks,compare?.phase,compare?.gaps));
    if(step.some(Number.isFinite)) panel.append(graph('Réponse à un échelon de 1 '+(current?'A':'V')+' · sortie (V)',times,step,'ms'));
    else panel.append('Réponse temporelle disponible pour les fonctions propres d’ordre 0 à 2 sans pôle à l’origine.');
    return false;
  }
  modal('Bode et réponse indicielle','<div class="organic-filters"><label>Entrée<select name="source"></select></label>'+
    '<label>Sortie<select name="output"></select></label><label>Fréquence<select name="unit"><option>Hz</option><option value="rad">rad/s</option></select></label>'+
    '<label>Phase<select name="phase"><option value="unwrap">Déroulée</option><option value="wrapped">±180°</option></select></label>'+
    '<label>Gain<select name="gain"><option>dB</option><option value="linear">Linéaire</option></select></label></div>'+
    '<div class="organic-filters" id="bodeInputs"></div><div class="organic-filters">'+field('min','Minimum (Hz)',1)+field('max','Maximum (Hz)',100000)+field('duration','Durée (ms)',5)+'</div>'+
    '<label><input type="checkbox" name="factors"> Détail des asymptotes par facteur (gain en dB)</label>'+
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
export function unwrapPhase(values){
  let prior=null,shift=0;
  return values.map(v=>{
    if(!Number.isFinite(v)){prior=null;shift=0;return null;}
    if(prior!==null) shift+=360*Math.round((prior-v)/360);
    prior=v;
    return v+shift;
  });
}

const modulus=z=>Math.hypot(z.re,z.im);
const corner=z=>modulus(z)/(2*Math.PI);
export function analyseBode(h){
  if(!h.a.some(Boolean)) return {type:'nul',zeros:[],poles:[],cuts:[],breaks:[],asym:()=>null};
  const zeros=polynomialRoots(h.a),poles=polynomialRoots(h.b);
  const close=(z,p)=>Math.hypot(z.re-p.re,z.im-p.im)<=1e-7*Math.max(modulus(z),modulus(p));
  for(let i=zeros.length-1;i>=0;i--){
    const j=poles.findIndex(p=>close(p,zeros[i]));
    if(j>=0){zeros.splice(i,1);poles.splice(j,1);}
  }
  const low=zeros.filter(z=>!modulus(z)).length-poles.filter(z=>!modulus(z)).length;
  const high=zeros.length-poles.length;
  const gain=h.a.find(Boolean)/h.b.find(Boolean);
  const reflected=poles.map(p=>({re:-p.re,im:p.im}));
  const flat=!low&&!high&&zeros.every(z=>{
    const i=reflected.findIndex(p=>close(p,z));
    if(i<0) return false;
    reflected.splice(i,1);return true;
  });
  const pure=zeros.length+poles.length===Math.abs(low);
  const notch=zeros.some(z=>z.im&&Math.abs(z.re)<1e-8*modulus(z));
  const type=flat?'passe-tout':pure&&low<0?'intégrateur':pure&&low>0?'dérivateur':
    low>0&&high<0?'passe-bande':low===0&&high<0?'passe-bas':low>0&&high===0?'passe-haut':
    !low&&!high&&notch?'réjecteur':'mixte';
  const factors=[...zeros.map(z=>({hz:corner(z),delta:20})),...poles.map(z=>({hz:corner(z),delta:-20}))]
    .filter(x=>x.hz).sort((a,b)=>a.hz-b.hz);
  const breaks=[];
  let slope=20*low;
  for(const f of factors){
    slope+=f.delta;
    if(breaks.length&&Math.abs(f.hz/breaks.at(-1).hz-1)<1e-6) breaks.at(-1).slope=slope;
    else breaks.push({hz:f.hz,slope});
  }
  const asym=f=>20*Math.log10(Math.abs(gain))+20*low*Math.log10(2*Math.PI*f)+
    factors.reduce((s,v)=>s+v.delta*Math.max(0,Math.log10(f/v.hz)),0);
  const cuts=[],result={type,zeros,poles,breaks,cuts,asym,low,gain};
  if(poles.length===2&&poles.every(z=>z.re<0))
    result.q=Math.sqrt(modulus(poles[0])*modulus(poles[1]))/(-poles[0].re-poles[1].re);
  if(type==='intégrateur'||type==='dérivateur'||!breaks.length||poles.some(z=>z.re>=0)||!['passe-bas','passe-haut','passe-bande','réjecteur'].includes(type)) return result;
  const min=breaks[0].hz/1e5,max=breaks.at(-1).hz*1e5;
  const points=[...breaks.map(b=>b.hz),...Array.from({length:1601},(_,i)=>min*(max/min)**(i/1600))].sort((a,b)=>a-b);
  const value=f=>frequency(h,f)?.gain??0;
  const ys=points.map(value);
  let peak=Math.max(...ys),index=ys.indexOf(peak);
  if(index>0&&index<points.length-1){
    let a=points[index-1],b=points[index+1];
    for(let i=0;i<65;i++){
      const left=(2*a+b)/3,right=(a+2*b)/3;
      if(value(left)<value(right)) a=left;else b=right;
    }
    const f=(a+b)/2;
    const limit=Math.max(low?0:Math.abs(gain),high?0:Math.abs(h.a.at(-1)/h.b.at(-1)));
    if(value(f)>limit*(1+1e-8)){
      result.peakHz=f;peak=value(f);result.peakGain=peak;points.push(f);points.sort((a,b)=>a-b);
    }
  }
  // Reference the passband plateau for low/high-pass and notch responses.
  const reference=type==='passe-bande'?peak:type==='passe-haut'?Math.abs(h.a.at(-1)/h.b.at(-1)):Math.abs(gain);
  const threshold=reference/Math.SQRT2;
  for(let i=1;i<points.length;i++){
    let left=points[i-1],right=points[i];
    const above=value(left)>=threshold;
    if(above===(value(right)>=threshold)) continue;
    for(let j=0;j<52;j++){
      const mid=Math.sqrt(left*right);
      if((value(mid)>=threshold)===above) left=mid;else right=mid;
    }
    cuts.push((left+right)/2);
  }
  if(type==='passe-bande'&&cuts.length===2){
    result.bandwidth=cuts[1]-cuts[0];
    if(result.peakHz) result.q=result.peakHz/result.bandwidth;
  }
  if(type==='passe-bas'&&cuts.length===1) result.bandwidth=cuts[0];
  return result;
}
