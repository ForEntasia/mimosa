import {numberCircuit} from './electric.js';
import {modelFor} from './nonideal.js';
import {nominalValue} from './measured.js';

const names={under:'Pseudo-périodique',critical:'Critique',over:'Apériodique',first:'Premier ordre'};
const fmt=n=>Number(n.toPrecision(7)).toString().replace('.',',');
const labels={uC:'Tension du condensateur',i:'Courant de boucle',uR:'Tension résistive totale',uL:'Tension de la bobine'};
const kind=n=>modelFor(n.key)?.type;

// A single path between the source terminals, ignoring ideal voltmeters.
export function seriesLoop(d){
  const {byPin,networks}=numberCircuit(d);
  const pin=(n,p)=>byPin.get(n.id+':'+p);
  const ignored=new Set(['earth','junction','node','corner','netLabel','terminalOut']);
  const parts=d.nodes.filter(n=>!ignored.has(n.key)&&kind(n)!=='meter');
  const fail=()=>{throw Error('Choisir une boucle série RC, RL ou RLC avec une source de tension, sans dérivation. Exemple · Échelon appliqué au RLC série.');};
  if(parts.some(n=>!['R','L','C','V','wire','ammeter','open'].includes(kind(n)))) fail();
  const of=t=>parts.filter(n=>kind(n)===t);
  if(of('V').length!==1||!of('R').length||of('L').length>1||of('C').length>1||!(of('L').length+of('C').length)) fail();
  const source=of('V')[0],flip=['dc','ac','generator','cellSupply'].includes(source.key);
  const start=pin(source,flip?1:0),end=pin(source,flip?0:1)??networks.find(n=>n.number==='0');
  if(!start||!end||start===end) fail();
  const remaining=new Set(parts.filter(n=>n!==source)),visited=new Set();
  let current=start;
  while(current!==end){
    if(!current||visited.has(current)) fail();
    visited.add(current);
    const next=[...remaining].filter(n=>pin(n,0)===current||pin(n,1)===current);
    if(next.length!==1) fail();
    remaining.delete(next[0]);
    current=pin(next[0],0)===current?pin(next[0],1):pin(next[0],0);
  }
  if(remaining.size) fail();
  const value=n=>String(n.value??'').trim()?nominalValue(n):null;
  const rs=of('R').map(value),L=of('L')[0],C=of('C')[0];
  return {R:rs.includes(null)?null:rs.reduce((s,x)=>s+x,0),L:L?value(L):0,C:C?value(C):0,
    E:value(source),switches:of('open').length,source:source.key};
}

export function stepResponse({R,L=0,C=0,E,u0=0,i0=0,output=C?'uC':'i'}){
  if(![R,L,C,E,u0,i0].every(Number.isFinite)||R<=0||L<0||C<0||(!L&&!C))
    throw Error('Renseigner des valeurs finies, avec R et les composants réactifs présents strictement positifs.');
  if(!Object.hasOwn(labels,output)||(!C&&output==='uC')||(!L&&output==='uL')) throw Error('Sortie absente de la boucle.');
  if(!C&&u0!==0||!L&&i0!==0) throw Error('Condition initiale incompatible avec la boucle.');
  const current=L?i0:(E-u0)/R,finalI=C?0:E/R;
  const du=C?current/C:0,di=L?(E-u0-R*current)/L:-du/R;
  const [initial,slope,limit]={uC:[u0,du,E],i:[current,di,finalI],
    uR:[R*current,R*di,R*finalI],uL:[L*di,-R*di-du,0]}[output];
  const unit=output==='i'?'A':'V',D=initial-limit;
  const result={R,L,C,E,u0,i0,output,initial,slope,limit,unit};
  let decay;
  if(!L||!C){
    const tau=L?L/R:R*C;
    Object.assign(result,{order:1,tau,mode:'first',roots:[-1/tau],A:D,span:7*tau});
    decay=t=>D*Math.exp(-t/tau);
  }else{
    const omega=1/Math.sqrt(L*C),alpha=R/(2*L),zeta=alpha/omega,Q=1/(2*zeta);
    const criticalR=2*Math.sqrt(L/C);
    Object.assign(result,{order:2,omega,alpha,zeta,Q,criticalR});
    const sum=slope+alpha*D;
    if(Math.abs(zeta-1)<=32*Number.EPSILON){
      Object.assign(result,{mode:'critical',roots:[-alpha,-alpha],A:D,B:sum,span:10/alpha});
      decay=t=>(D+sum*t)*Math.exp(-alpha*t);
    }else if(zeta<1){
      const beta=Math.sqrt((omega-alpha)*(omega+alpha));
      Object.assign(result,{mode:'under',roots:[[-alpha,beta],[-alpha,-beta]],beta,A:D,B:sum/beta,span:Math.min(8/alpha,24*Math.PI/beta)});
      decay=t=>Math.exp(-alpha*t)*(D*Math.cos(beta*t)+sum*Math.sin(beta*t)/beta);
    }else{
      const k=Math.sqrt((alpha-omega)*(alpha+omega)),fast=-alpha-k,slow=omega**2/fast;
      const A=(slope-fast*D)/(slow-fast),B=D-A;
      Object.assign(result,{mode:'over',roots:[slow,fast],A,B,span:-8/slow});
      // expm1 avoids subtracting two nearly equal exponentials at critical damping.
      decay=t=>Math.exp(slow*t)*(D+B*Math.expm1((fast-slow)*t));
    }
  }
  if(![initial,slope,limit,result.span,result.A,result.B??0,...result.roots.flat()].every(Number.isFinite)||!(result.span>0))
    throw Error('Paramètres hors plage numérique.');
  result.at=t=>{
    if(!Number.isFinite(t)||t<0) throw Error('Le temps doit être positif ou nul.');
    const y=t===0?initial:limit+decay(t);
    if(!Number.isFinite(y)) throw Error('Temps hors plage numérique.');
    return y;
  };
  return result;
}

export function stepText(r,time=r.span){
  const {R,L,C,E,initial,slope,limit,mode,unit,output,roots}=r;
  const v=x=>fmt(x)+' '+unit;
  const lines=[names[mode]+' · ordre '+r.order+' · y = '+output,
    'R = '+fmt(R)+' Ω'+(L?' · L = '+fmt(L)+' H':'')+(C?' · C = '+fmt(C)+' F':''),
    'Sens positif depuis le pôle + de la source, tensions en convention récepteur.',
    'Pour t > 0, E = '+fmt(E)+' V = '+['R i',L?'L i′':'',C?'uC':''].filter(Boolean).join(' + ')+'.'];
  if(output==='uR') lines.push('uR = R i.');
  if(C) lines.push('uC(0⁺) = uC(0⁻) = '+fmt(r.u0)+' V · i = C uC′.');
  if(L) lines.push('i(0⁺) = i(0⁻) = '+fmt(r.i0)+' A · uL = L i′.');
  lines.push('y(0⁺) = '+v(initial)+' · y′(0⁺) = '+fmt(slope)+' '+unit+'/s.',
    '', 'Équation et polynôme caractéristique');
  if(r.order===1){
    lines.push('τ y′ + y = '+v(limit),'τ = '+(L?'L/R':'RC')+' = '+fmt(r.tau)+' s.',
      'P(p) = '+fmt(r.tau)+' p + 1 · p = '+fmt(roots[0])+' s⁻¹.');
  }else{
    lines.push('LC y″ + RC y′ + y = '+v(limit),
      'P(p) = '+fmt(L*C)+' p² + '+fmt(R*C)+' p + 1',
      'ω₀ = 1/√(LC) = '+fmt(r.omega)+' rad/s · α = R/(2L) = '+fmt(r.alpha)+' s⁻¹',
      'ζ = α/ω₀ = '+fmt(r.zeta)+' · Q = 1/(2ζ) = '+fmt(r.Q)+' · R critique = '+fmt(r.criticalR)+' Ω',
      mode==='under'?'p₁,₂ = '+fmt(-r.alpha)+' ± j '+fmt(r.beta)+' s⁻¹ · ωd = '+fmt(r.beta)+' rad/s':
      'p₁ = '+fmt(roots[0])+' s⁻¹ · p₂ = '+fmt(roots[1])+' s⁻¹'+(mode==='critical'?' (racine double)':''));
  }
  const form={first:'A exp(−t/τ)',under:'exp(−αt) [A cos(ωd t) + B sin(ωd t)]',
    critical:'(A + B t) exp(−αt)',over:'A exp(p₁ t) + B exp(p₂ t)'}[mode];
  lines.push('','Solution pour t ≥ 0 (temps en secondes)',
    'y = yp + yh · yp = '+v(limit)+' · yh = '+form,
    'D = y(0⁺) − yp = '+v(initial-limit),
    mode==='over'?'A = (y′(0⁺) − p₂ D)/(p₁ − p₂) = '+v(r.A):'A = D = '+v(r.A));
  if(mode==='under') lines.push('B = (y′(0⁺) + α D)/ωd = '+v(r.B));
  if(mode==='critical') lines.push('B = y′(0⁺) + α D = '+v(r.B)+'/s');
  if(mode==='over') lines.push('B = D − A = '+v(r.B));
  lines.push('','y('+fmt(time)+' s) = '+v(r.at(time)),'Quand t → ∞, yh → 0 et y → '+v(limit)+'.');
  return lines.join('\n');
}

export function stepSvg(r,compare=false){
  const curves=[r];
  if(compare&&r.order===2){
    for(const ratio of [.5,1,2]){
      const R=r.criticalR*ratio;
      if(Math.abs(R-r.R)>R*1e-14) curves.push(stepResponse({...r,R}));
    }
  }
  const span=compare&&r.order===2?16/r.omega:r.span;
  const colors=['#12856d','#447aca','#d27427','#a05db7'],styles=['','8 3','3 3','10 3 2 3'];
  const samples=curves.map(c=>Array.from({length:601},(_,i)=>c.at(span*(i/600)**2)));
  let lo=Math.min(0,...samples.flat()),hi=Math.max(0,...samples.flat());
  if(lo===hi){lo=-1;hi=1;}
  if(!Number.isFinite(hi-lo)||!Number.isFinite(span)||span<=0) throw Error('Échelle hors plage numérique.');
  const y=v=>22+196*((hi-v)/(hi-lo)),x=i=>94+490*(i/600)**2;
  const tick=(a,b,s,align='middle')=>'<text x="'+a+'" y="'+b+'" text-anchor="'+align+'">'+s+'</text>';
  const items=['<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 604 '+(275+curves.length*22)+'" role="img" aria-label="Réponse temporelle de '+r.output+' en '+r.unit+'" fill="currentColor" font-size="13">',
    tick(94,13,r.output+' ('+r.unit+')','start')];
  for(let i=0;i<=4;i++){
    const v=lo+(hi-lo)*i/4,pos=y(v);
    items.push('<path d="M94 '+pos+'H584" stroke="currentColor" opacity=".16"/>',tick(86,pos+4,fmt(v),'end'));
  }
  items.push('<path d="M94 22V218H584 M94 '+y(0)+'H584" stroke="currentColor" fill="none" opacity=".55"/>');
  const scale=span<1e-3?1e6:span<1?1e3:1;
  for(let j=0;j<=4;j++) items.push(tick(94+122.5*j,237,fmt(span*scale*(j/4)),j===4?'end':j===0?'start':'middle'));
  items.push(tick(339,256,'Temps ('+(scale===1?'s':scale===1e3?'ms':'µs')+')'));
  curves.forEach((c,j)=>{
    const style=' fill="none" stroke="'+colors[j]+'" stroke-width="'+(j?1.9:2.7)+'"'+(j?' stroke-dasharray="'+styles[j]+'"':'');
    const line=samples[j].map((v,i)=>x(i).toFixed(2)+','+y(v).toFixed(2)).join(' ');
    const pos=276+j*22;
    items.push('<polyline points="'+line+'"'+style+'/>','<path d="M94 '+pos+'h38"'+style+'/>',
      tick(144,pos+4,(j?'Essai':'Sélection')+' · '+names[c.mode]+' · '+fmt(c.R)+' Ω','start'));
  });
  return items.join('')+'</svg>';
}

export function transientDialog(d,modal,byId,el){
  const loop=seriesLoop(d),hasC=loop.C!==0,hasL=loop.L!==0;
  const field=(k,label,value)=>'<label>'+label+'<input type="number" step="any" name="'+k+'" value="'+value+'"></label>';
  const inputs=field('E','Échelon E (V)',loop.E??5)+field('R','R totale (Ω)',loop.R??(hasL?10:1000))+
    (hasL?field('L','Inductance (H)',loop.L??.01)+field('i0','i(0⁻) (A)',0):'')+
    (hasC?field('C','Capacité (F)',loop.C??.0001)+field('u0','uC(0⁻) (V)',0):'');
  const choices=Object.entries(labels).filter(([k])=>!(k==='uC'&&!hasC||k==='uL'&&!hasL));
  const missing=['E','R','L','C'].filter(k=>loop[k]===null);
  modal('Équations différentielles',
    '<p>Boucle '+(hasL&&hasC?'RLC':hasL?'RL':'RC')+' série idéale. '+(loop.switches?'Les interrupteurs ouverts se ferment à t = 0. ':'')+
    'La source est remplacée par une tension constante pour t ≥ 0. Les essais ne modifient pas le dessin.</p>'+
    (missing.length?'<p>Valeurs d’exemple à ajuster pour les données absentes · '+missing.join(', ')+'.</p>':'')+
    '<div class="theorem-grid">'+inputs+
    '<label>Sortie<select name="output">'+choices.map(([k,label])=>'<option value="'+k+'">'+label+'</option>').join('')+'</select></label>'+
    field('time','Instant à évaluer (s)',.001)+'</div>'+
    (hasC&&hasL?'<label class="toggle"><input type="checkbox" name="compare"> Comparer avec R critique × 0,5, 1 et 2</label>':'')+
    '<p>La courbe représente la solution calculée sur une fenêtre finie. La limite est calculée séparément.</p>',null);
  const body=byId('dialogBody'),plot=el('div',''),out=el('pre',''),button=el('button','Calculer la réponse');
  button.type='button';out.className='symbolic-result';out.setAttribute('aria-live','polite');
  body.append(button,plot,out);
  function refresh(){
    plot.innerHTML='';
    try{
      const f=new FormData(byId('dialogForm'));
      const read=k=>{
        const s=String(f.get(k)??'').trim();
        if(!s||!Number.isFinite(Number(s.replace(',','.')))) throw Error('Valeur numérique requise pour '+k+'.');
        return Number(s.replace(',','.'));
      };
      const L=hasL?read('L'):0,C=hasC?read('C'):0;
      if((hasL&&L<=0)||(hasC&&C<=0)) throw Error('L et C doivent être strictement positifs lorsqu’ils sont présents.');
      const r=stepResponse({R:read('R'),E:read('E'),L,C,i0:hasL?read('i0'):0,u0:hasC?read('u0'):0,output:f.get('output')});
      out.textContent=stepText(r,read('time'));out.scrollTop=0;
      plot.innerHTML=stepSvg(r,f.has('compare'));
    }catch(error){out.textContent=error.message;}
  }
  for(const control of body.querySelectorAll('input,select')) control.oninput=refresh;
  button.onclick=refresh;refresh();
}
