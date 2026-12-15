import {solveMeasured,nominalValue} from './measured.js';
import {modelFor} from './nonideal.js';
import {seriesLoop,stepResponse} from './transient.js';
import {numberCircuit} from './electric.js';

const fmt=x=>Number(x.toPrecision(7)).toString().replace('.',',');
const type=n=>modelFor(n.key)?.type;
const energy=(C,L,u,i)=>({capacitor:C*u*u/2,inductor:L*i*i/2});
function check(values){
  if(!values.every(Number.isFinite)) throw Error('Valeurs hors plage numérique.');
}

// The passive phasors precede any reversal of measurement arrows in the drawing.
export function powerBalance(d,{hz=50,time=0,reference=''}={}){
  if(!Number.isFinite(time)||time<0) throw Error('Instant positif ou nul requis.');
  if(d.nodes.some(n=>type(n)==='amp')) throw Error('Bilan incomplet · les alimentations de l’ALI ne sont pas modélisées.');
  const result=solveMeasured(d,{hz,reference,phasors:true});
  const nodes=new Map(d.nodes.map(n=>[n.id,n]));
  const angle=2*Math.PI*hz*time,c=Math.SQRT2*Math.cos(angle),s=Math.SQRT2*Math.sin(angle);
  const instant=(re,im)=>hz?re*c-im*s:re;
  const rows=result.values.map(({id,label,passive})=>{
    const n=nodes.get(id),kind=type(n),{ur,ui,ir,ii}=passive;
    const u=instant(ur,ui),i=instant(ir,ii);
    const U=Math.hypot(ur,ui),I=Math.hypot(ir,ii);
    const P=ur*ir+ui*ii,Q=ui*ir-ur*ii,S=U*I,p=u*i;
    const C=kind==='C'?nominalValue(n):0,L=kind==='L'?nominalValue(n):0;
    const stored=energy(C,L,u,i),joule=kind==='R'?nominalValue(n)*I*I:0;
    const pf=S?Math.max(-1,Math.min(1,P/S)):null;
    check([U,I,u,i,P,Q,S,p,joule,stored.capacitor,stored.inductor]);
    return {id,label,kind,U,I,u,i,p,P,Q,S,pf,joule,...stored};
  });
  const sum=(key,list=rows)=>list.reduce((v,r)=>v+r[key],0);
  const loads=rows.filter(r=>!['V','I'].includes(r.kind));
  const P=sum('P',loads),Q=sum('Q',loads),S=Math.hypot(P,Q);
  const totals={P,Q,S,pf:S?P/S:null,p:sum('p',loads),joule:sum('joule'),capacitor:sum('capacitor'),inductor:sum('inductor')};
  const residual={P:sum('P'),Q:sum('Q'),p:sum('p')};
  check([P,Q,S,totals.p,totals.joule,totals.capacitor,totals.inductor,...Object.values(residual)]);
  return {rows,totals,residual,time,hz,reference:result.reference};
}

export function energyStep({R,L=0,C=0,E,u0=0,i0=0},time){
  const cfg={R,L,C,E,u0,i0};
  const i=stepResponse({...cfg,output:'i'}).at(time);
  const u=C?stepResponse({...cfg,output:'uC'}).at(time):0;
  const stored=energy(C,L,u,i),initial=C*u0*u0/2+L*i0*i0/2;
  let supplied,loss;
  if(!L){
    const t=time/(R*C);
    supplied=-E*C*(E-u0)*Math.expm1(-t);
    loss=-.5*C*(E-u0)**2*Math.expm1(-2*t);
  }else if(!C){
    const tau=L/R,steady=E/R,D=i0-steady;
    const k=-tau*Math.expm1(-time/tau);
    supplied=E*(time*steady+D*k);
    loss=R*(steady**2*time+2*steady*D*k-.5*tau*D**2*Math.expm1(-2*time/tau));
  }else{
    // d[½L i² + ½C (uC−E)²]/dt = −R i² for a constant source.
    supplied=E*C*(u-u0);
    loss=.5*(L*(i0-i)*(i0+i)+C*(u0-u)*(u0+u-2*E));
  }
  const residual=supplied+initial-loss-stored.capacitor-stored.inductor;
  const sourcePower=E*i,joule=R*i*i;
  check([supplied,loss,residual,initial,sourcePower,joule]);
  return {...cfg,time,i,u,...stored,initial,supplied,loss,residual,sourcePower,joule};
}

function powers(x,hz){
  return 'p(t) = '+fmt(x.p)+' W · P = '+fmt(x.P)+' W'+(hz?
    '\nQ = '+fmt(x.Q)+' var · S = '+fmt(x.S)+' VA · P/S = '+(x.pf===null?'indéfini':fmt(x.pf)):'');
}
export function powerText(r){
  const {hz,time,rows,totals:t,residual:b}=r;
  const lines=[hz?'Sinusoïdal · '+fmt(hz)+' Hz · valeurs efficaces, sources en phase, référence cosinus.':'Continu établi.',
    't = '+fmt(time)+' s · référence '+r.reference+'. Convention récepteur de P1 vers P2, indépendante des flèches de mesure.',
    'p = u i. P est la puissance moyenne reçue. Une source qui fournit de la puissance a P < 0.'];
  if(hz) lines.push('P + jQ = U I* · Q > 0 inductif, Q < 0 capacitif. Facteur de puissance signé P/S, S = |U| |I|.');
  lines.push('','Charges réunies · hors sources',powers(t,hz),
    'Effet Joule moyen ΣR I² = '+fmt(t.joule)+' W',
    'Stockage à cet instant · C = '+fmt(t.capacitor)+' J · L = '+fmt(t.inductor)+' J',
    '', 'Bilan de toutes les branches, sources incluses',
    'Σp = '+fmt(b.p)+' W · ΣP = '+fmt(b.P)+' W'+(hz?' · ΣQ = '+fmt(b.Q)+' var':''));
  for(const x of rows){
    lines.push('',x.label+' · u(t) = '+fmt(x.u)+' V · i(t) = '+fmt(x.i)+' A');
    if(hz) lines.push('Ueff = '+fmt(x.U)+' V · Ieff = '+fmt(x.I)+' A');
    lines.push(powers(x,hz));
    if(x.kind==='C') lines.push('½ C u² = '+fmt(x.capacitor)+' J');
    if(x.kind==='L') lines.push('½ L i² = '+fmt(x.inductor)+' J');
    if(x.kind==='R') lines.push('R I² = '+fmt(x.joule)+' W');
  }
  return lines.join('\n');
}
export function energyText(r){
  return ['Échelon idéal · t = '+fmt(r.time)+' s · positif si la source fournit de l’énergie.',
    'i(t) = '+fmt(r.i)+' A · puissance fournie E i = '+fmt(r.sourcePower)+' W',
    'Effet Joule instantané R i² = '+fmt(r.joule)+' W',
    '', 'Bilan entre 0 et t',
    'Énergie initiale = '+fmt(r.initial)+' J',
    'Énergie fournie ∫ E i dt = '+fmt(r.supplied)+' J',
    'Dissipation ∫ R i² dt = '+fmt(r.loss)+' J',
    'Condensateur ½ C u² = '+fmt(r.capacitor)+' J',
    'Bobine ½ L i² = '+fmt(r.inductor)+' J',
    'Écart (initiale + fournie − dissipée − stockée) = '+fmt(r.residual)+' J',
    r.L&&r.C?'RLC · dissipation déduite de la diminution de ½ L i² + ½ C (uC − E)². Le bilan est une identité.':
    'Dissipation calculée en intégrant séparément le courant au carré.'].join('\n');
}

// Active and reactive powers of the combined load, on the same scale.
export function powerSvg({P,Q,S}){
  if(!S) return '';
  const y=114-88*(Q/S);
  const end=246+88*(P/S);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 492 240" width="100%" role="img" aria-label="Triangle des puissances des charges" fill="currentColor" font-size="13">'+
    '<path d="M92 114H400M246 15V213" fill="none" stroke="currentColor" opacity=".25"/>'+
    '<path d="M246 114H'+end+'" stroke="#16856d" stroke-width="5"/>'+
    '<path d="M'+end+' 114V'+y+'" stroke="#bf702a" stroke-width="5"/>'+
    '<path d="M246 114L'+end+' '+y+'" stroke="#4285cb" stroke-width="2" stroke-dasharray="6 3"/>'+
    '<text x="12" y="18">Q (var)</text><text x="414" y="118">P (W)</text>'+
    '<text x="246" y="233" text-anchor="middle">P = '+fmt(P)+' W · Q = '+fmt(Q)+' var · S = '+fmt(S)+' VA</text></svg>';
}

export function energyDialog(d,modal,byId,el,safeText){
  const parts=d.nodes.filter(n=>modelFor(n.key)?.unit);
  if(!parts.length) throw Error('Insérer un circuit, par exemple « Circuit RLC série ».');
  const {networks}=numberCircuit(d);
  const reference=networks.some(n=>n.number==='0')?'':'<label>Référence<select name="ref"><option value="">Automatique</option>'+
    networks.map(n=>'<option>'+n.number+'</option>').join('')+'</select></label>';
  const defaults={R:10,L:.01,C:.0001,V:5,I:.001};
  const field=(k,label,v)=>'<label>'+safeText(label)+'<input type="number" step="any" name="'+k+'" value="'+v+'"></label>';
  const values=parts.map((n,j)=>{
    const unit=modelFor(n.key).unit;
    let v;
    try{v=nominalValue(n);}catch{v=String(n.value??'').trim()?'':defaults[type(n)];}
    return field('v'+j,(n.label||n.key)+' ('+unit+')'+(!String(n.value??'').trim()?' · exemple':''),v);
  }).join('');
  const mode=d.nodes.some(n=>n.key==='open')?'step':d.nodes.some(n=>n.key==='ac')?'ac':'dc';
  const option=(k,label)=>'<option value="'+k+'" '+(mode===k?'selected':'')+'>'+label+'</option>';
  modal('Puissances et énergie',
    '<p>Composants idéaux. Les essais utilisent les valeurs ci-dessous sans changer le dessin.</p>'+
    '<div class="theorem-grid"><label>Régime<select name="mode">'+option('dc','Continu établi')+option('ac','Sinusoïdal efficace')+option('step','Échelon série')+'</select></label>'+
    field('time','Instant (s)',.001)+'<div id="powerHz">'+field('hz','Fréquence (Hz)',50)+'</div>'+reference+'</div>'+
    '<div id="powerInitial"><p>RC, RL ou RLC série. Fermeture des interrupteurs à t = 0, tension constante et courant positif depuis le pôle +.</p><div class="theorem-grid">'+
    (parts.some(n=>type(n)==='C')?field('u0','uC initiale (V)',0):'')+
    (parts.some(n=>type(n)==='L')?field('i0','i initial (A)',0):'')+'</div></div>'+
    '<details '+(parts.some(n=>!n.value)?'open':'')+'><summary>Valeurs des composants en unités SI</summary><div class="theorem-grid">'+values+'</div></details>',null);
  const body=byId('dialogBody'),plot=el('div',''),out=el('pre',''),button=el('button','Calculer le bilan');
  button.type='button';out.className='symbolic-result';out.setAttribute('aria-live','polite');body.append(button,plot,out);
  function refresh(){
    plot.innerHTML='';
    try{
      const f=new FormData(byId('dialogForm')),regime=f.get('mode');
      byId('powerHz').hidden=regime!=='ac';byId('powerInitial').hidden=regime!=='step';
      const read=k=>{
        const raw=String(f.get(k)??'').trim(),x=Number(raw.replace(',','.'));
        if(!raw||!Number.isFinite(x)) throw Error('Compléter les valeurs numériques en unités SI.');
        return x;
      };
      const entry=new Map(parts.map((n,j)=>[n.id,String(read('v'+j))]));
      const drawing={...d,nodes:d.nodes.map(n=>entry.has(n.id)?{...n,value:entry.get(n.id)}:n)};
      const time=read('time');
      if(regime==='step'){
        const loop=seriesLoop(drawing);
        out.textContent=energyText(energyStep({...loop,u0:loop.C?read('u0'):0,i0:loop.L?read('i0'):0},time));
      }else{
        const hz=regime==='ac'?read('hz'):0;
        if(regime==='ac'&&hz<=0) throw Error('Fréquence strictement positive requise.');
        const report=powerBalance(drawing,{time,hz,reference:f.get('ref')});
        out.textContent=powerText(report);
        if(hz) plot.innerHTML=powerSvg(report.totals);
      }
      out.scrollTop=0;
    }catch(error){out.textContent=error.message;}
  }
  for(const control of body.querySelectorAll('input,select')) control.oninput=refresh;
  button.onclick=refresh;refresh();
}
