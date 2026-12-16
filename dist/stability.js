import {polynomialRoots} from './circuitalgebra.js';

const tau=2*Math.PI;
const abs=z=>Math.hypot(z.re,z.im);
const fmt=x=>Number(x.toPrecision(6)).toString().replace('.',',');
const scale=(a,k)=>a.map(x=>x*k);
function combine(a,b,k){
  const c=Array.from({length:Math.max(a.length,b.length)},(_,i)=>(a[i]??0)+k*(b[i]??0));
  while(c.length>1&&!c.at(-1)) c.pop();
  return c;
}
function product(a,b){
  if(!a.length||!b.length) return [0];
  const c=Array(a.length+b.length-1).fill(0);
  a.forEach((v,i)=>b.forEach((w,j)=>{c[i+j]+=v*w;}));
  return c;
}
function evaluate(c,w){
  let x=0,y=0,bound=0;
  for(let i=c.length-1;i>=0;i--){
    [x,y]=[c[i]-w*y,w*x];bound=bound*Math.abs(w)+Math.abs(c[i]);
  }
  return {x,y,bound};
}
export function phasor({a,b},w){
  const u=evaluate(a,w),v=evaluate(b,w),m=Math.hypot(v.x,v.y);
  if(!(m>1e-13*v.bound)) return null;
  const re=(u.x/m)*(v.x/m)+(u.y/m)*(v.y/m);
  const im=(u.y/m)*(v.x/m)-(u.x/m)*(v.y/m);
  return Number.isFinite(re)&&Number.isFinite(im)?{re,im}:null;
}
function classify(c){
  const roots=polynomialRoots(c);
  const axis=roots.filter(z=>Math.abs(z.re)<=abs(z)*1e-8);
  const right=roots.filter(z=>z.re>abs(z)*1e-8).length;
  // Deflation can split a repeated root. Verify both P and P′ at the
  // midpoint before merging neighbours on the imaginary axis.
  const derivative=c.slice(1).map((v,i)=>v*(i+1));
  const frequencies=[];
  let repeated=false;
  for(const z of axis){
    const i=frequencies.findIndex(w=>{
      if(Math.abs(w-z.im)>1e-5*abs(z)) return false;
      const mid=(w+z.im)/2;
      return [c,derivative].every(poly=>{
        const {x,y,bound}=evaluate(poly,mid);
        return Math.hypot(x,y)<=1e-13*bound;
      });
    });
    if(i<0) frequencies.push(z.im);
    else {repeated=true;frequencies[i]=(frequencies[i]+z.im)/2;}
  }
  return {roots,right,axis,frequencies,repeated,state:right||repeated?'instable':axis.length?'limite':'stable'};
}
function characteristic(h,k,sign){
  const c=combine(h.b,h.a,sign*k);
  if(!c.some(Boolean)||c.length<h.b.length) throw Error('Retour singulier · le terme dominant s’annule.');
  return c;
}
export function rootLocus(h,max,sign){
  return Array.from({length:101},(_,i)=>{
    const k=i*max/100;
    try{return {k,roots:polynomialRoots(characteristic(h,k,sign))};}
    catch{return {k,roots:null};}
  });
}

// With x = ω² write P(jω) = E(x) + jω O(x). The two crossover
// equations are real polynomials. A continuum of solutions has no unique margin.
function split(c){
  const e=[],o=[];
  c.forEach((v,i)=>(i%2?o:e).push(i%4<2?v:-v));
  return {e,o,norm:combine(product(e,e),[0,...product(o,o)],1)};
}
function positiveFrequencies(c){
  return polynomialRoots(c).filter(z=>z.re>0&&Math.abs(z.im)<1e-7*z.re)
    .map(z=>Math.sqrt(z.re)).sort((a,b)=>a-b).filter((w,i,a)=>!i||w-a[i-1]>1e-7*w);
}
export function stability(h,k,sign=1){
  if(![1,-1].includes(sign)||!Number.isFinite(k)||k<=0||k>1e9) throw Error('Gain K positif requis, au plus 10⁹.');
  if(!h.b.some(Boolean)||h.a.length>h.b.length||![...h.a,...h.b].every(Number.isFinite))
    throw Error('Choisir un transfert propre à coefficients réels finis.');
  const loop={a:scale(h.a,sign*k),b:h.b};
  const closedH={a:scale(h.a,k),b:characteristic(h,k,sign)};
  const open=classify(h.b),closed=classify(closedH.b),zeros=polynomialRoots(h.a);
  const phaseMargins=[],gainMargins=[];
  const a=split(loop.a),b=split(loop.b);
  let warning='';
  try{
    for(const omega of positiveFrequencies(combine(a.norm,b.norm,-1))){
      const z=phasor(loop,omega);
      if(!z||Math.abs(abs(z)-1)>1e-6) continue;
      const degrees=Math.atan2(-z.im,-z.re)*360/tau;
      phaseMargins.push({omega,degrees:Math.abs(degrees)<1e-8?0:degrees});
    }
    const cross=combine(product(a.o,b.e),product(a.e,b.o),-1);
    for(const omega of positiveFrequencies(cross)){
      const z=phasor(loop,omega);
      if(!z||z.re>=0||Math.abs(z.im)>1e-6*abs(z)) continue;
      gainMargins.push({omega,db:-20*Math.log10(abs(z))});
    }
  }catch{warning='Recherche des croisements incomplète · factorisation mal conditionnée.';}
  const barkhausen=closed.frequencies.filter(w=>w>0).filter(w=>{
    const z=phasor(loop,w);return z&&Math.hypot(z.re+1,z.im)<1e-7;
  });
  const common=zeros.some(z=>open.roots.some(p=>Math.hypot(p.re-z.re,p.im-z.im)<=1e-7*Math.max(abs(z),abs(p))));
  return {loop,closedH,open,closed,zeros,phaseMargins,gainMargins,barkhausen,warning,common};
}

const cyan='#58e2ed',gold='#ffd361',red='#ff8696',green='#8de6ac';
const zero={re:0,im:0};
function plane(title,points,unit=''){
  const extent=Math.max(...points.filter(Boolean).flatMap(z=>[Math.abs(z.re),Math.abs(z.im)]))||1;
  const step=10**Math.floor(Math.log10(extent/2));
  const bound=2*step*Math.ceil(extent/(2*step));
  const x=z=>195+130*(z.re/bound),y=z=>166-130*(z.im/bound);
  const items=['<svg viewBox="0 0 390 340" width="100%" role="img" aria-label="'+title+'" font-size="12" font-family="monospace" fill="#dbecef">',
    '<rect width="390" height="340" rx="12" fill="#08171f"/><text x="12" y="21">'+title+'</text>'];
  for(let i=-2;i<=2;i++) items.push('<path stroke="'+(i?'#243e4d':'#849ea8')+'" d="M65 '+(166+i*65)+'h260 M'+(195+i*65)+' 36v260"/>');
  items.push('<text x="202" y="43">Im</text><text x="334" y="163">Re</text><text x="195" y="324" text-anchor="middle">1 div = '+fmt(bound/2)+' '+unit+'</text>');
  function dot(z,color,r=3,opacity=1){
    if(z) items.push('<circle cx="'+x(z)+'" cy="'+y(z)+'" r="'+r+'" fill="'+color+'" opacity="'+opacity+'"/>');
  }
  function mark(z,color,ring=false){
    if(!z) return;
    items.push(ring?'<circle cx="'+x(z)+'" cy="'+y(z)+'" r="6" stroke="'+color+'" fill="none" stroke-width="2"/>':
      '<path stroke="'+color+'" stroke-width="2" d="M'+(x(z)-5)+' '+(y(z)-5)+'l10 10m0 -10l-10 10"/>');
  }
  function arrow(a,b,color){
    if(!a||!b) return;
    const dx=x(b)-x(a),dy=y(b)-y(a),angle=Math.atan2(dy,dx)*360/tau;
    if(Math.hypot(dx,dy)<.01) return;
    items.push('<path stroke="'+color+'" stroke-width="2" d="M'+x(a)+' '+y(a)+'L'+x(b)+' '+y(b)+'"/>',
      '<path transform="translate('+x(b)+' '+y(b)+') rotate('+angle+')" d="M0 0l-9 -4v8Z" fill="'+color+'"/>');
  }
  function curve(path,color){
    let d='',prev=null,largest=0,segment;
    for(const z of path){
      if(z){
        d+=(prev?'L':'M')+x(z).toFixed(2)+' '+y(z).toFixed(2);
        if(prev){
          const distance=Math.hypot(x(z)-x(prev),y(z)-y(prev));
          if(distance>largest){largest=distance;segment=[prev,z];}
        }
      }
      prev=z;
    }
    items.push('<path stroke="'+color+'" stroke-width="1.8" fill="none" d="'+d+'"/>');
    if(segment) arrow(...segment,color);
  }
  return {dot,mark,arrow,curve,svg:()=>items.join('')+'</svg>'};
}

function figures(r,locus,w,min,max){
  const input={re:1,im:0},critical={re:-1,im:0};
  const u=phasor(r.loop,w),v=phasor(r.closedH,w);
  const fresnel=plane('Fresnel · entrée, L et T',[input,u,v]);
  fresnel.arrow(zero,input,gold);fresnel.arrow(zero,u,cyan);fresnel.arrow(zero,v,green);
  const singular=r.open.axis.filter(z=>z.im>0);
  let prev=0;
  const path=Array.from({length:801},(_,i)=>{
    const omega=min*(max/min)**(i/800);
    const gap=i&&singular.some(z=>prev<z.im&&z.im<=omega);
    prev=omega;
    return gap?null:phasor(r.loop,omega);
  });
  const nyquist=plane('Nyquist · L(jω)',[critical,...path,...(w>=min&&w<=max?[u]:[])]);
  nyquist.curve(path.slice().reverse().map(z=>z&&{re:z.re,im:-z.im}),gold);
  nyquist.curve(path,cyan);nyquist.mark(critical,red);
  if(w>=min&&w<=max) nyquist.dot(u,green,4);
  const points=[...r.open.roots,...r.closed.roots,...r.zeros];
  const map=plane('Pôles et zéros',points,'s⁻¹');
  const track=plane('Lieu des racines · K croissant',[...points,...locus.flatMap(t=>t.roots??[])],'s⁻¹');
  for(const t of locus) for(const z of t.roots??[]) track.dot(z,cyan,2,.25+.75*t.k/locus.at(-1).k);
  for(const plot of [map,track]){
    for(const z of r.zeros) plot.mark(z,gold,true);
    for(const z of r.open.roots) plot.mark(z,cyan);
    for(const z of r.closed.roots) plot.dot(z,z.re>1e-8*abs(z)?red:green,4);
  }
  return [fresnel,nyquist,map,track].map(p=>p.svg()).join('');
}

const examples={
  cubic:{a:[1],b:[1,3,3,1]},rc:{a:[1],b:[1,1]},osc:{a:[0,1],b:[1,1,1]}
};
const complex=z=>z?fmt(Math.abs(z.re)<1e-12*abs(z)?0:z.re)+(z.im<0?' − j':' + j')+fmt(Math.abs(z.im)):'indéfini';
function reading(z){
  return z&&abs(z)?complex(z)+' · module '+fmt(abs(z))+' · phase '+fmt(Math.atan2(z.im,z.re)*360/tau)+'°':complex(z);
}
export function stabilityDialog(modal,byId,source=null){
  const field=(key,label,value)=>'<label>'+label+'<input type="number" step="any" name="'+key+'" value="'+value+'"></label>';
  modal('Plans complexes et stabilité','<div class="scope-panel"><div class="scope-controls">'+
    '<label>Transfert H<select name="model">'+(source?'<option value="drawing">Tracé Bode du dessin</option>':'')+
    '<option value="cubic">1 / (1 + p)³</option><option value="rc">1 / (1 + p)</option><option value="osc">p / (1 + p + p²)</option></select></label>'+
    '<label>Retour unitaire<select name="sign"><option value="1">Négatif</option><option value="-1">Positif</option></select></label>'+
    field('gainK','Gain K',source?1:4)+field('maxK','K maximal du lieu',16)+field('omega','Sonde ω (rad/s)',source?Math.sqrt(source.min*source.max)*tau:1)+
    field('lo','ω min (rad/s)',source?source.min*tau:.001)+field('hi','ω max (rad/s)',source?source.max*tau:1000)+'</div>'+
    '<div class="simulation-keys"><button type="button" id="stableDemo">Trois pôles · K = 4</button><button type="button" id="limitDemo">K = 8</button>'+
    '<button type="button" id="unstableDemo">K = 12</button><button type="button" id="oscDemo">Retour positif · K = 1</button></div>'+
    '<p id="stabilitySource"></p><pre class="symbolic-result" id="stabilityResult" aria-live="polite"></pre>'+
    '<div id="complexPlots"></div>'+
    '<p>Fresnel · entrée jaune de norme 1, L en cyan et T en vert. Nyquist · fréquences négatives en jaune puis positives en cyan, parcours à ω croissant. Croix rose au point −1 et sonde verte dans la plage.</p>'+
    '<p>Plans des pôles · croix cyan en boucle ouverte, cercles jaunes pour les zéros, points pour les pôles fermés, roses à droite. Le lieu échantillonne 101 gains, de 0 à K maximal.</p>'+
    '<details><summary>Conventions et limites</summary><p>Pour H = A/B, L = σKH et T = KH/(1 + L), avec σ = +1 en retour négatif et −1 en retour positif. Le retour est ajouté mathématiquement. Le dessin reste intact. Depuis Bode, utiliser un transfert tension/tension représentant la chaîne directe.</p>'+
    '<p>Convention exp(jωt). Les marges sont cherchées pour ω strictement positif, indépendamment de la plage de tracé. À |L| = 1, la marge de phase est l’écart signé à −180° ramené dans ±180°. Sur l’axe réel négatif, la marge de gain vaut −20 log₁₀ |L|. Une marge indéfinie ne décide pas de la stabilité.</p>'+
    '<p>Le diagnostic utilise les racines de B + σKA. Une racine à droite ou un pôle multiple sur l’axe implique une instabilité. Des pôles simples sur l’axe sans racine à droite indiquent un cas limite. Le tracé de Nyquist est borné et ne calcule pas les encerclements. Le critère de Barkhausen, L = −1 à fréquence non nulle, ne garantit ni démarrage ni amplitude d’oscillation.</p></details></div>',null);
  const dialog=byId('dialog'),body=byId('dialogBody'),out=byId('stabilityResult'),plots=byId('complexPlots');
  dialog.classList.add('scope-dialog');
  dialog.addEventListener('close',()=>dialog.classList.remove('scope-dialog'),{once:true});
  const fieldOf=k=>body.querySelector('[name="'+k+'"]'),num=k=>fieldOf(k).valueAsNumber;
  function refresh(){
    const model=fieldOf('model').value,sign=Number(fieldOf('sign').value);
    const h=model==='drawing'?source.h:examples[model];
    byId('stabilitySource').textContent=(model==='drawing'?source.setting:'Exemple analytique')+
      (sign===1?' · L = KH · T = KH/(1 + KH)':' · L = −KH · T = KH/(1 − KH)');
    try{
      const k=num('gainK'),maxK=num('maxK'),w=num('omega'),lo=num('lo'),hi=num('hi');
      if(!(maxK>=k&&maxK<=1e9&&w>0&&lo>0&&hi>lo&&hi<=1e15&&lo>=1e-15&&w<=1e15))
        throw Error('Vérifier K ≤ K maximal, la sonde positive et les bornes croissantes de pulsation.');
      const r=stability(h,k,sign),locus=rootLocus(h,maxK,sign);
      const describe=s=>s.state+' · '+s.right+' à droite, '+s.axis.length+' sur l’axe'+(s.repeated?' · pôle multiple sur l’axe':'');
      const margin=(rows,key,unit)=>rows.map(m=>fmt(m[key])+' '+unit+' à '+fmt(m.omega)+' rad/s').join(' / ')||'indéfinie';
      const messages=[
        'Boucle fermée · '+describe(r.closed),'Boucle ouverte · '+describe(r.open),
        'Pôles fermés (s⁻¹) · '+(r.closed.roots.map(complex).join(' / ')||'aucun'),
        'Marge de gain · '+margin(r.gainMargins,'db','dB'),'Marge de phase · '+margin(r.phaseMargins,'degrees','°'),
        'Barkhausen · '+(r.barkhausen.map(f=>fmt(f)+' rad/s ('+fmt(f/tau)+' Hz)').join(' / ')||'aucune pulsation positive détectée'),
        'Sonde · L = '+reading(phasor(r.loop,w)),'Sonde · T = '+reading(phasor(r.closedH,w)),
        r.common?'Facteurs communs · diagnostic du polynôme non réduit. Vérifier les modes internes.':'',
        locus.some(t=>!t.roots)?'Lieu partiel · gains singuliers ou non résolus.':'',r.warning];
      out.textContent=messages.filter(Boolean).join('\n');
      plots.innerHTML=figures(r,locus,w,lo,hi);
    }catch(error){plots.replaceChildren();out.textContent=error.message;}
  }
  for(const control of body.querySelectorAll('input,select')) control.oninput=refresh;
  for(const [id,k] of [['stableDemo',4],['limitDemo',8],['unstableDemo',12],['oscDemo',1]]) byId(id).onclick=()=>{
    const preset={model:k===1?'osc':'cubic',sign:k===1?-1:1,gainK:k,maxK:16,omega:k===1?1:Math.sqrt(3),lo:.001,hi:1000};
    for(const [key,value] of Object.entries(preset)) fieldOf(key).value=value;
    refresh();
  };
  refresh();
}
