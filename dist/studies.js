import {fromDrawing,logicTable} from './digital.js';
import {instantiateMount} from './mounts.js';

const names={
  "divider": "Diviseur de tension",
  "load": "Diviseur résistif chargé",
  "charge": "Charge d’un condensateur par fermeture de K",
  "discharge": "Décharge libre d’un condensateur",
  "rise": "Courant dans un RL série",
  "decay": "Décroissance du courant d’une bobine dans R",
  "band": "RLC série passe-bande, sortie sur R",
  "lowLC": "RLC série passe-bas, sortie sur C",
  "highLC": "RLC série passe-haut, sortie sur L",
  "low": "Filtre RC passe-bas, sortie sur C",
  "high": "Filtre RC passe-haut",
  "lowRL": "Filtre RL passe-bas, sortie sur R",
  "highRL": "Filtre RL passe-haut, sortie sur L",
  "activeLow": "ALI · filtre actif passe-bas du 1er ordre",
  "activeHigh": "ALI · filtre actif passe-haut du 1er ordre",
  "inv": "ALI · inverseur",
  "direct": "ALI · non-inverseur",
  "wien": "ALI · oscillateur à pont de Wien",
  "relax": "ALI · oscillateur à relaxation RC",
  "half": "Redressement simple alternance",
  "bridge": "Pont de Graetz à quatre diodes",
  "upper": "Écrêteur supérieur à diode référencée",
  "lower": "Écrêteur inférieur à diode référencée",
  "npn": "Émetteur suiveur NPN",
  "kelvin": "Mesure quatre fils (Kelvin)",
  "scope": "Deux voies d’oscilloscope dans un filtre RC",
  "ntc": "Mesure de température par thermistance CTN",
  "ldr": "Mesure lumineuse par photorésistance"
};
const groups=[
  ['Fondamentaux',50,['divider','load']],
  ['Transitoires',50,['charge','discharge','rise','decay']],
  ['Sinusoïdal',40,['band','lowLC','highLC']],
  ['Filtres passifs',60,['low','high','lowRL','highRL']],
  ['Filtres actifs',50,['activeLow','activeHigh']],
  ['ALI et amplification',70,['inv','direct']],
  ['Oscillateurs',30,['wien','relax']],
  ['Diodes et transistors',50,['half','bridge','upper','lower','npn']],
  ['Instrumentation',40,['kelvin','scope']],
  ['Capteurs et acquisition',20,['ntc','ldr']]
];
const fmt=x=>Number(x.toPrecision(4)).toLocaleString('fr-FR',{maximumSignificantDigits:4});
function study(base,key,i){
  const t=structuredClone(base);
  const r=1000*i,c=1e-7,l=.1,g=10000/r;
  let resistors=[r],axis='uₑ (V)',unit='uₛ (V)',lo=-5,hi=5,fn;
  let assumption='Composants idéaux, sortie à vide.',warning='Vérifier le sens des tensions et la référence commune.';
  const high=['high','highRL','activeHigh','highLC'].includes(key);
  if(['divider','load'].includes(key)){
    resistors=[r,10000,10000];
    const b=key==='load'?5000:10000;
    fn=x=>x*b/(r+b);
    assumption='Balayage de la tension source en continu.';
    warning='Inclure la résistance de charge en parallèle si elle est présente.';
  }else if(['charge','discharge','rise','decay'].includes(key)){
    const rc=['charge','discharge'].includes(key),up=['charge','rise'].includes(key);
    const tau=rc?r*c:l/r;
    axis='t (ms)';lo=0;hi=5000*tau;unit=rc?'uC (V)':'i (mA)';
    fn=x=>(rc?5:5000/r)*(up?1-Math.exp(-x/(1000*tau)):Math.exp(-x/(1000*tau)));
    assumption=(up?'Échelon de 5 V à état initial nul.':rc?'Décharge depuis 5 V.':'Courant initial de '+fmt(5000/r)+' mA.')+' τ = '+fmt(1000*tau)+' ms.';
    warning='Respecter la continuité de la tension du condensateur ou du courant de la bobine.';
  }else if(['band','lowLC','highLC'].includes(key)){
    axis='f (Hz)';unit='|H|';lo=0;hi=1/(Math.PI*Math.sqrt(l*c));
    fn=x=>{
      const w=2*Math.PI*x;
      return (high?w*w*l*c:key==='band'?w*r*c:1)/Math.hypot(1-w*w*l*c,w*r*c);
    };
    warning='Ne pas confondre fréquence propre et fréquence du maximum.';
  }else if(['low','high','lowRL','highRL','activeLow','activeHigh','scope'].includes(key)){
    const active=key.startsWith('active');
    if(active) resistors=[r,2*r];
    const tau=key.endsWith('RL')?l/r:key==='activeLow'?2*r*c:r*c;
    axis='f (Hz)';unit='|H|';lo=0;hi=5/(2*Math.PI*tau);
    fn=x=>(active?2:1)*(high?2*Math.PI*x*tau:1)/Math.hypot(1,2*Math.PI*x*tau);
    assumption=(active?'ALI idéal en régime linéaire. ':'Sonde idéale. ')+'fc = '+fmt(hi/5)+' Hz.';
    warning='À la coupure, diviser le gain de bande passante par √2.';
  }else if(['inv','direct'].includes(key)){
    resistors=[r,10000];lo=-1;hi=1;
    fn=x=>x*(key==='inv'?-g:1+g);
    assumption='ALI idéal, contre-réaction négative, alimentation ±15 V.';
    warning='Vérifier que la sortie reste entre les rails.';
  }else if(['wien','relax'].includes(key)){
    const wien=key==='wien',period=wien?2*Math.PI*r*c:2*r*c*Math.log(3);
    resistors=wien?[r,r,20000,10000]:[r,10000,10000];
    axis='t (ms)';lo=0;hi=2000*period;
    fn=x=>wien?Math.sin(2*Math.PI*x/(1000*period)):(x/(1000*period)%1<.5?10:-10);
    assumption='Illustration périodique, f = '+fmt(1/period)+' Hz. '+(wien?'Amplitude choisie de 1 V.':'Saturations ±10 V.');
    warning='Le démarrage et la stabilisation de l’amplitude ne sont pas simulés.';
  }else if(['half','bridge','upper','lower','npn'].includes(key)){
    const ref=key==='lower'?-i/4:i/4;
    if(['upper','lower'].includes(key))resistors=[1000];
    for(const n of t.nodes)if(n[0]==='rail')n[5]={value:ref+' V'};
    if(key==='npn'){lo=0;axis='uB (V)';unit='uE (V)';}
    fn=x=>({half:Math.max(x,0),bridge:Math.abs(x),upper:Math.min(x,ref),lower:Math.max(x,ref),npn:Math.max(0,x-.7)})[key];
    assumption=key==='npn'?'VCC = 12 V, VBE = 0,7 V en conduction.':'Diodes idéales, régime statique, sans lissage.';
    warning='Vérifier les polarités avant de choisir la branche conductrice.';
  }else if(key==='kelvin'){
    axis='I (mA)';unit='V (mV)';lo=0;hi=10;
    resistors=[i/10];fn=x=>x*resistors[0];
    assumption='Voltmètre idéal, prises de potentiel sur Rx.';
    warning='Séparer les fils de mesure et les fils de courant.';
  }else{
    axis='R capteur (kΩ)';lo=0;hi=50;fn=x=>5*x/(x+r/1000);
    assumption='Alimentation de 5 V. Balayage de la résistance du capteur.';
    warning='La conversion en température ou éclairement demande un étalonnage.';
  }
  let j=0;
  for(const n of t.nodes){
    const value=n[0]==='resistor'?(resistors[j++]??r)+' Ω':
      ({capacitor:'100 nF',inductor:'100 mH',dc:'5 V',cellSupply:'5 V',current:'5 mA'})[n[0]];
    if(value)n[5]={...n[5],value};
  }
  const series=Array.from({length:101},(_,k)=>{const x=lo+(hi-lo)*k/100;return [x,fn(x)];});
  const variant=['upper','lower'].includes(key)?'Vréf = '+t.nodes.find(n=>n[0]==='rail')[5].value:'R = '+resistors[0]+' Ω';
  return {...t,axis,unit,series,assumption,warning,step:key==='relax',variant};
}
export function studies(originals){
  const byName=new Map(originals.map(t=>[t.name,t])),bank=[];
  function add(t,category,key,i){
    const code='E-'+key+'-'+String(i).padStart(2,'0');
    const [x,y]=t.series[Math.floor(t.series.length*.7)];
    bank.push({...t,code,category,name:t.name+' · '+t.variant,
      example:t.axis+' = '+fmt(x)+' → '+t.unit+' = '+fmt(y),
      electrical:{...t.electrical,family:category}});
  }
  for(const [category,count,keys] of groups){
    for(let n=0;n<count;n++){
      const key=keys[n%keys.length],i=Math.floor(n/keys.length)+1;
      add(study(byName.get(names[key]),key,i),category,key,i);
    }
  }
  const gates=['and','or','xor','nand','nor'];
  for(const a of gates) for(const b of gates) for(const flip of [false,true]){
    if(flip&&['nand','nor'].includes(b))continue;
    const nodes=[[a,180,180,0,''],[b,336,192,0,'']],links=[[0,2,1,0]];
    if(flip){nodes.push(['not',480,192,0,'']);links.push([1,2,2,0]);}
    let id=0;
    const {text}=fromDrawing(instantiateMount({nodes,links},()=>String(++id)));
    add({nodes,links,name:'Logique',variant:text,law:text,axis:'ABC (décimal)',unit:'S',
      series:logicTable(text).rows.map(({bits,y})=>[parseInt(bits,2),y]),step:true,
      purpose:'Composer deux opérations sur trois bits.',notes:'Lire les portes du dessin dans Électronique numérique.',
      assumption:'Entrées binaires, délais nuls.',warning:'Tenir compte des inversions en sortie.',
      electrical:{level:'Initiation',ports:'A, B sur la première porte. C sur la seconde.'}},'Numérique','logic',bank.length-459);
  }
  return bank;
}

export function compareSeries(series,m){
  const n=series.length;
  if(m.length!==n||!m.every(Number.isFinite))throw Error('Saisir '+n+' valeurs finies dans l’ordre du CSV.');
  const mean=v=>v.reduce((a,b)=>a+b,0)/n,x=series.map(p=>p[1]),mx=mean(x),my=mean(m);
  const variance=mean(x.map(v=>(v-mx)**2));
  if(!variance)throw Error('Courbe constante.');
  const gain=mean(x.map((v,i)=>(v-mx)*(m[i]-my)))/variance;
  const delta=m.map((v,i)=>v-x[i]),bias=mean(delta);
  return {gain,offset:my-gain*mx,bias,rms:Math.sqrt(mean(delta.map(v=>v*v))),
    uncertainty:Math.sqrt(mean(delta.map(v=>(v-bias)**2))/(n-1)),delta};
}
const chains={low:'RC',high:'CR',lowRL:'LR',highRL:'RL',band:'LCR',lowLC:'RLC',highLC:'RCL',divider:'RR'};
const parts=t=>t.nodes.filter(n=>['resistor','capacitor','inductor'].includes(n[0]));
export function spice(t){
  const chain=chains[t.code.split('-')[1]];
  if(!chain)return null;
  const lines=parts(t).map((n,i)=>{
    const [value,unit]=n[5].value.split(' ');
    const si=value*({'Ω':1,'nF':1e-9,'mH':1e-3})[unit];
    return chain[i]+(i+1)+' '+(i+1)+' '+(i+1===chain.length?0:i+2)+' '+Number(si.toPrecision(8));
  });
  return ['* Mimosa '+t.code,chain==='RR'?'V1 1 0 DC 5':'V1 1 0 AC 1',...lines,'.end'].join('\n');
}
export function identifySpice(text,bank){
  const normalize=s=>s.split(/\r?\n/).map(line=>line.trim().replace(/\s+/g,' ').toUpperCase())
    .filter(line=>line&&!line.startsWith('*')).join('\n');
  const net=normalize(text);
  const result=bank.find(t=>{const s=spice(t);return s&&normalize(s)===net;});
  if(!result)throw Error('Seules les listes SPICE des fiches RC, RL, RLC série et diviseur de Mimosa sont reconnues, avec leurs valeurs et leur ordre d’origine.');
  return result;
}
export function circuitTex(t){
  if(!spice(t))return null;
  const branch=parts(t);
  const lines=branch.map(([key,,,,,fields],i)=>{
    const type={resistor:'R',capacitor:'C',inductor:'L'}[key];
    const label=fields.value.replace('Ω','\\Omega').replace(' ','\\,');
    return 'to['+type+'=$'+label+'$] '+(i===branch.length-1?'++(0,-3)':'++(3,0)');
  });
  return ['\\begin{circuitikz}','\\draw (0,0) node[ground]{} to[V,l=$U_e$] (0,3)',...lines,'-- (0,0);','\\end{circuitikz}'].join('\n');
}
export function studyPanel(t){
  const box=document.createElement('section');
  const xs=t.series.map(p=>p[0]),ys=t.series.map(p=>p[1]);
  const a=Math.min(...ys,0),b=Math.max(...ys,0)||1;
  const x=i=>42+188*i/(xs.length-1),y=v=>94-82*(v-a)/(b-a);
  const path=ys.map((v,i)=>(i?t.step?'H'+x(i)+' V':'L'+x(i)+' ':'M42 ')+y(v)).join(' ');
  box.innerHTML=`<strong>${t.code} · ${t.category}</strong>
    <p>${t.assumption}</p><p>${t.example}</p>
    <svg viewBox="0 0 240 120" role="img" aria-label="${t.unit} selon ${t.axis}">
    <path d="M42 12V94 M42 ${y(0)}H230" stroke="currentColor" opacity=".55" fill="none"/>
    <path d="${path}" fill="none" stroke="#1469aa" stroke-width="2"/>
    <g font-size="10" fill="currentColor"><text x="0" y="13">${fmt(b)}</text><text x="0" y="95">${fmt(a)}</text>
    <text x="42" y="110">${fmt(xs[0])}</text><text x="230" y="110" text-anchor="end">${fmt(xs.at(-1))}</text>
    <text x="135" y="110" text-anchor="middle">${t.axis}</text></g></svg>
    <p>${t.unit} · Modèle théorique initial, indépendant du dessin modifié.</p>
    <p>À vérifier · ${t.warning}</p>`;
  function save(ext,text){
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    link.download=t.code+ext;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  }
  const controls=document.createElement('details'),title=document.createElement('summary');
  title.textContent='TP · comparer des mesures';controls.append(title);
  const area=document.createElement('textarea'),result=document.createElement('p');
  area.rows=5;area.placeholder='Une ordonnée par ligne, dans l’ordre du CSV';
  area.setAttribute('aria-label',area.placeholder);result.setAttribute('role','status');
  const noise=document.createElement('input');
  noise.type='number';noise.min='0';noise.step='any';noise.value='1';
  const label=document.createElement('label');label.textContent='Bruit simulé ± (% du maximum absolu)';label.append(noise);
  controls.append(label);
  function button(parent,name,action){
    const btn=document.createElement('button');btn.textContent=name;btn.type='button';
    btn.onclick=()=>{try{action();}catch(e){result.textContent=e.message;}};
    parent.append(btn);
  }
  const csv=rows=>rows.map(row=>row.join(';')).join('\n');
  button(box,'Courbe CSV',()=>save('.csv',csv([[t.axis,t.unit],...t.series])));
  if(spice(t)){
    button(box,'SPICE',()=>save('.cir',spice(t)));
    button(box,'CircuitikZ',()=>save('-circuit.tex',circuitTex(t)));
  }
  button(controls,'Simuler des mesures',()=>{
    if(!noise.value||!noise.checkValidity())throw Error('Saisir un bruit positif ou nul.');
    const amp=Number(noise.value)/100*Math.max(...ys.map(Math.abs));
    area.value=ys.map(v=>v+amp*(Math.random()*2-1)).join('\n');
    report();
  });
  controls.append(area,result);
  area.oninput=()=>{result.textContent='';};
  function report(){
    const m=area.value.trim().split(/\r?\n/).map(s=>s.trim()?Number(s.trim().replace(',','.')):NaN);
    const r=compareSeries(t.series,m);
    result.textContent='Mesure ≈ '+fmt(r.gain)+' × théorie + ('+fmt(r.offset)+'). Écart RMS '+fmt(r.rms)+
      '. Biais '+fmt(r.bias)+'. Incertitude type A sur la moyenne des écarts indépendants '+fmt(r.uncertainty)+' en unités de sortie.';
    return [[t.axis,t.unit,'mesure','mesure - théorie'],...t.series.map((p,i)=>[...p,m[i],r.delta[i]])];
  }
  button(controls,'Comparer',report);
  button(controls,'Bilan CSV',()=>save('-tp.csv',csv(report())));
  button(controls,'LaTeX',()=>{
    const rows=report().slice(1).map(row=>row.map(v=>Number(v.toPrecision(7))).join(' & '));
    save('-tp.tex','\\section*{'+t.code+'}\n\\begin{verbatim}\n'+result.textContent+'\n\\end{verbatim}\n\\begin{longtable}{rrrr}\nx & Théorie & Mesure & Écart \\\\\n'+rows.join(' \\\\\n')+' \\\\\n\\end{longtable}');
  });
  button(controls,'Imprimer / PDF',()=>{
    report();
    const sheet=document.createElement('article');sheet.className='tp-sheet';
    const copy=box.parentElement.cloneNode(true);
    copy.querySelectorAll('button,details').forEach(n=>n.remove());
    sheet.append(copy,result.cloneNode(true));document.body.append(sheet);
    try{window.print();}finally{sheet.remove();}
  });
  box.append(controls);return box;
}

export const electricGroups=[
    ['Édition','RectangleSelect LassoSelect Connected Focus Snap Groups LeaveGroup Layers OpticDuplicate Rotate Angle'],
    ['Schéma','Wiring NumberNodes Annotations Sense Callout ElectricStyle ComponentSheet ScientificStyle'],
    ['Analyse','Lesson Theorems Transient Energy Simulation Bode Stability Measured'],
    ['Instruments','Oscilloscope Generator Fourier Spice'],
    ['Électronique','Amp AmpNetwork Nonlinear Digital']
  ];
export function compactTools(byId){
  const toolbar=byId('mountSelect').parentElement;
  if(!toolbar||!document.createElement('div').showPopover)return ()=>{};
  const menus=electricGroups.map(([label,ids],i)=>{
    const toggle=document.createElement('button'),menu=document.createElement('div');
    toggle.textContent=label+' ▾';toggle.title=label;toggle.hidden=true;
    menu.id='electricMenu'+i;menu.className='electric-menu';menu.popover='auto';
    toggle.popoverTargetElement=menu;
    menu.addEventListener('beforetoggle',e=>{
      if(e.newState!=='open')return;
      const rect=toggle.getBoundingClientRect();
      menu.style.left=Math.max(4,Math.min(rect.left,innerWidth-258))+'px';
      menu.style.top=Math.min(rect.bottom+4,innerHeight*.45)+'px';
    });
    menu.addEventListener('click',e=>{if(e.target.closest('button'))menu.hidePopover();},true);
    toolbar.insertBefore(toggle,byId('mountDelete'));toolbar.append(menu);
    const items=ids.split(' ').map(id=>{
      const button=byId('mount'+id),marker=document.createComment(id);
      button.before(marker);return {button,marker};
    });
    return {toggle,menu,items};
  });
  return active=>{
    toolbar.parentElement.classList.toggle('electric-compact',active);
    for(const {menu,toggle,items} of menus){
      toggle.hidden=!active;
      if(!active&&menu.matches(':popover-open'))menu.hidePopover();
      for(const {button,marker} of items) if(active)menu.append(button);else marker.after(button);
    }
  };
}
