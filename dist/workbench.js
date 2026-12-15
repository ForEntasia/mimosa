import {isotopeReference} from './isotopes.js';
import {composition} from './chemistry.js';

const real=(n,label)=>{
  if(!Number.isFinite(n)) throw Error(`${label} doit être un nombre fini.`);
  return n;
};
const positive=(n,label)=>{
  if(real(n,label)<=0) throw Error(`${label} doit être strictement positif.`);
  return n;
};

function parsePairs(text,minimum) {
  const cleaned=text.replace(/^\uFEFF/,'').split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!x.startsWith('#'));
  if(!cleaned.length||cleaned.length>2001) throw Error('Colle au maximum 2 000 lignes de données.');
  const rows=[];
  let lineIndex=0;
  const original=text.replace(/^\uFEFF/,'').split(/\r?\n/);
  for(const [index,line] of cleaned.entries()) {
    while(lineIndex<original.length&&original[lineIndex].trim()!==line) lineIndex++;
    const lineNumber=++lineIndex;
    const delimiter=line.includes(';')?';':line.includes('\t')?'\t':line.includes(' ')?/\s+/ : ',';
    const fields=line.split(delimiter).map(x=>x.trim().replace(/^"(.*)"$/,'$1'));
    if(index===0&&fields.length===2&&fields.every(x=>/[a-zÀ-ÿ]/i.test(x)&&!Number.isFinite(Number(x.replace(',','.'))))) continue;
    if(fields.length!==2||fields.some(x=>x===''||!Number.isFinite(Number(x.replace(',','.'))))) {
      throw Error(`Ligne ${lineNumber} invalide. Fournis deux colonnes numériques (séparateur « ; » recommandé).`);
    }
    const pair=fields.map(x=>Number(x.replace(',','.')));
    Object.defineProperties(pair,{line:{value:lineNumber},raw:{value:original[lineNumber-1]}});
    rows.push(pair);
  }
  if(rows.length<minimum) throw Error(minimum===1?'Une mesure au minimum.':'Deux points au minimum.');
  return rows.sort((a,b)=>a[0]-b[0]);
}

function regress(points) {
  const average=i=>points.reduce((s,p)=>s+p[i],0)/points.length;
  const x0=average(0),y0=average(1);
  let cov=0,variance=0;
  for(const [x,y] of points) {
    cov+=(x-x0)*(y-y0);variance+=(x-x0)**2;
  }
  if(!variance) throw Error('Les abscisses doivent contenir au moins deux valeurs distinctes.');
  const slope=cov/variance;
  return {slope,offset:y0-slope*x0};
}
// The same least-squares fit is used for kinetics and for experimental calibration.
export function linearCalibration(points,signal=null) {
  if(points.length<3||points.some(([x,y])=>!Number.isFinite(x)||!Number.isFinite(y))||
    signal!==null&&!Number.isFinite(signal)) throw Error('Il faut au moins trois couples de valeurs finies.');
  const {slope,offset}=regress(points);
  const mean=points.reduce((sum,[,y])=>sum+y,0)/points.length;
  const residuals=points.map(([x,y])=>[x,y,y-(slope*x+offset)]);
  const error=residuals.reduce((sum,[,,r])=>sum+r*r,0);
  const total=points.reduce((sum,[,y])=>sum+(y-mean)**2,0);
  const inverted=signal!==null&&slope!==0?(signal-offset)/slope:null;
  if(![slope,offset,error,total,inverted??0].every(Number.isFinite)) throw Error('Résultat hors plage numérique.');
  const x=points.map(p=>p[0]);
  const meanX=x.reduce((s,v)=>s+v,0)/x.length,sxx=x.reduce((s,v)=>s+(v-meanX)**2,0);
  const scatter=Math.sqrt(error/(points.length-2)),slopeError=scatter/Math.sqrt(sxx);
  const inverseError=inverted===null?null:scatter/Math.abs(slope)*Math.sqrt(1+1/points.length+(inverted-meanX)**2/sxx);
  if(![slopeError,inverseError??0].every(Number.isFinite)) throw Error('Incertitude hors plage.');
  return {slopeError,inverseError,slope,offset,r2:total>0?1-error/total:null,residuals,inverted,
    extrapolated:inverted!==null&&(inverted<Math.min(...x)||inverted>Math.max(...x))};
}

export function arrheniusFit(points) {
  if(points.some(([t,k])=>t<=0||k<=0)) throw Error('Les températures en kelvins et les constantes k doivent être positives.');
  const fit=linearCalibration(points.map(([t,k])=>[1/t,Math.log(k)]));
  const energy=-8.31446261815324*fit.slope/1000,preexponential=Math.exp(fit.offset);
  if(!Number.isFinite(energy)||!Number.isFinite(preexponential)||preexponential===0) throw Error('Résultat hors plage numérique.');
  return {...fit,energy,preexponential};
}
export function vanTHoffFit(points,temperature=null) {
  if(points.some(([t,k])=>t<=0||k<=0)) throw Error('Les températures en kelvins et les constantes K doivent être positives.');
  if(temperature!==null) positive(temperature,'La température cible');
  const fit=linearCalibration(points.map(([t,k])=>[1/t,Math.log(k)]));
  const gas=8.31446261815324;
  const enthalpy=-gas*fit.slope/1000,entropy=gas*fit.offset;
  const lnK=temperature===null?null:fit.offset+fit.slope/temperature;
  const freeEnergy=temperature===null?null:-gas*temperature*lnK/1000;
  if(![enthalpy,entropy,lnK??0,freeEnergy??0].every(Number.isFinite)) throw Error('Résultat hors plage numérique.');
  const equilibrium=lnK===null?null:Math.exp(lnK);
  return {...fit,enthalpy,entropy,freeEnergy,lnK,equilibrium:Number.isFinite(equilibrium)&&equilibrium>0?equilibrium:null,
    extrapolated:temperature!==null&&(temperature<Math.min(...points.map(([t])=>t))||temperature>Math.max(...points.map(([t])=>t)))};
}

export function gelCalibration(plate,lane) {
  if(plate.kind!=='gel') throw Error('Sélectionne un gel.');
  const marks=plate.marks.filter(m=>m.lane===lane&&m.size!==null);
  if(marks.length<3||new Set(marks.map(m=>m.ratio)).size!==marks.length) {
    throw Error('Choisis une piste avec au moins trois marqueurs de taille connue à des positions distinctes.');
  }
  const fit=linearCalibration(marks.map(m=>[m.ratio,Math.log10(m.size)]));
  if(fit.slope>=0) throw Error('La taille doit en moyenne décroître dans le sens de migration.');
  const ratios=marks.map(m=>m.ratio),min=Math.min(...ratios),max=Math.max(...ratios);
  return {...fit,estimates:plate.marks.filter(m=>m.size===null).map(m=>({...m,
    estimate:m.ratio>=min&&m.ratio<=max?10**(fit.offset+fit.slope*m.ratio):null}))};
}
export function kineticsFit(points,allowZero=false) {
  if(points.length<3||points.some(([t,c])=>t<0||c<0||(!allowZero&&c===0))) throw Error('Il faut au moins trois points, avec t ≥ 0 et c > 0.');
  const transformations=[x=>x,Math.log,x=>1/x],back=[x=>x,Math.exp,x=>1/x];
  return transformations.flatMap((f,order)=>{
    if(order&&points.some(([,c])=>c===0)) return [];
    const {slope,offset}=regress(points.map(([t,c])=>[t,f(c)]));
    const k=order===2?slope:-slope,initial=back[order](offset);
    const predict=t=>back[order](offset+slope*t);
    if(k<0||initial<=0||!Number.isFinite(initial)||points.some(([t])=>predict(t)<0||!Number.isFinite(predict(t)))) return [];
    const residuals=points.map(([t,c])=>[t,c-predict(t)]);
    const rmse=Math.sqrt(residuals.reduce((sum,[,r])=>sum+r*r,0)/points.length);
    return [{order,k,initial,rmse,residuals,predicted:points.map(([t])=>[t,predict(t)])}];
  }).sort((a,b)=>a.rmse-b.rmse);
}

function checkPk(values) {
  if(!values.length||values.length>5||values.some((x,i)=>!Number.isFinite(x)||x<-5||x>25||i>0&&x<values[i-1])) {
    throw Error('Renseigne de 1 à 5 pKa croissants entre −5 et 25.');
  }
}
export function protonFractions(pka,ph) {
  checkPk(pka);real(ph,'pH');
  const powers=[0];
  for(const p of pka) powers.push(powers.at(-1)+ph-p);
  const max=Math.max(...powers),values=powers.map(x=>10**(x-max));
  const sum=values.reduce((a,b)=>a+b,0);
  return values.map(x=>x/sum);
}
function titrationPh(pka,acidM,acidMl,baseM,baseMl,pkw) {
  const volume=acidMl+baseMl;
  const acid=acidM*acidMl/volume,base=baseM*baseMl/volume;
  const residual=ph=>10**(-ph)+base-10**(ph-pkw)-acid*protonFractions(pka,ph).reduce((s,f,i)=>s+i*f,0);
  let lo=-8,hi=25;
  for(let i=0;i<70;i++) {
    const middle=(lo+hi)/2;
    if(residual(middle)>0) lo=middle;
    else hi=middle;
  }
  return (lo+hi)/2;
}
export function titrationCurve(pka,acidM,acidMl,baseM,pkw=14) {
  checkPk(pka);positive(acidM,'Concentration acide');positive(acidMl,'Volume acide');
  positive(baseM,'Concentration base');positive(pkw,'pKe');
  if(acidM>10||baseM>10||pkw>20) throw Error('Modèle limité à 10 mol/L et à pKe ≤ 20.');
  const equivalents=pka.map((_,i)=>(i+1)*acidM*acidMl/baseM),max=1.5*equivalents.at(-1);
  if(!Number.isFinite(max)) throw Error('Volumes calculés hors limites.');
  const grid=[...new Set([...Array.from({length:241},(_,i)=>max*i/240),...equivalents])].sort((a,b)=>a-b);
  return {equivalents,points:grid.map(v=>[v,titrationPh(pka,acidM,acidMl,baseM,v,pkw)])};
}
export function nernstPotential(standard,n,logQ,t) {
  real(standard,'Potentiel standard');positive(n,'Nombre d’électrons');real(logQ,'log Q');positive(t,'Température');
  if(!Number.isInteger(n)) throw Error('Le nombre d’électrons doit être entier.');
  return standard-(8.314462618*t*Math.LN10/(n*96485.33212))*logQ;
}

function fraction(value) {
  if(!value) return 0;
  if(value[0]==='[') {
    const [a,b]=value.slice(1,-1).split(',').map(Number);
    return (a+b)/2;
  }
  return Number(value.split('(')[0]);
}
const electronMass=.000548579909;
const adducts={
  neutral:[0,0,'M (neutre)'],
  proton:[1.00782503223-electronMass,1,'[M+H]⁺'],
  deprotonated:[-1.00782503223+electronMass,-1,'[M−H]⁻'],
  sodium:[22.989769282-electronMass,1,'[M+Na]⁺']
};
export function isotopeEnvelope(doc,adduct='neutral',limit=24) {
  const counts=composition(doc,true),n=[...counts.values()].reduce((a,b)=>a+b,0);
  if(!n||n>500||!Object.hasOwn(adducts,adduct)||!Number.isInteger(limit)||limit<2||limit>80) throw Error('Le calcul isotopique accepte 1 à 500 atomes.');
  if(doc.atoms.some(a=>a.charge)&&adduct!=='neutral') throw Error('Les adduits sont calculés ici à partir d’une molécule neutre.');
  let envelope=new Map([[0,{p:1,w:0}]]);
  for(const [key,count] of counts) {
    const [,fixed,el]=/^(\d+)?([A-Za-z]+)$/.exec(key);
    const isotopes=(isotopeReference[el]??[]).filter(([a,f,m])=>m&&(fixed?Number(fixed)===a:fraction(f)>0));
    if(!isotopes.length) throw Error(`Aucune donnée isotopique pour ${key}.`);
    const sum=isotopes.reduce((p,[,f])=>p+(fixed?1:fraction(f)),0),origin=isotopes[0][0];
    const options=isotopes.map(([a,f,m])=>({shift:a-origin,p:(fixed?1:fraction(f))/sum,m:Number(m)}));
    for(let i=0;i<count;i++) {
      const next=new Map();
      for(const [shift,{p,w}] of envelope) for(const iso of options) {
        const offset=shift+iso.shift;
        if(offset>limit) continue;
        const entry=next.get(offset)??{p:0,w:0};
        entry.p+=p*iso.p;
        entry.w+=iso.p*(w+p*iso.m);
        next.set(offset,entry);
      }
      envelope=next;
    }
  }
  const [offset,z,label]=adducts[adduct],charge=z||doc.atoms.reduce((s,a)=>s+(a.charge??0),0);
  const ionOffset=z?offset:-charge*electronMass;
  const max=Math.max(...[...envelope.values()].map(({p})=>p));
  const peaks=[...envelope].sort(([a],[b])=>a-b).filter(([,v])=>v.p>max*1e-5).map(([shift,{p,w}])=>
    ({shift,mz:(w/p+ionOffset)/Math.max(1,Math.abs(charge)),relative:100*p/max,probability:p}));
  return {label:!z&&charge?'Ion dessiné':label,peaks,captured:[...envelope.values()].reduce((p,v)=>p+v.p,0),charge};
}

export function dataPairs(text) {
  return parsePairs(text,2);
}

export function solutionMeasurements(text,model) {
  if(!text.trim()) return [];
  const rows=parsePairs(text,1);
  for(const [x,y] of rows) {
    if((model==='weak'||model==='strong')&&x<0) throw Error('Volume mesuré négatif.');
    if(model==='distribution'&&(y<0||y>100)) throw Error('Fraction mesurée attendue entre 0 et 100 %.');
  }
  return rows;
}

export function activityLog(q) {
  return Math.log10(positive(q,'Quotient Q'));
}

function strongPh(ca,va,cb,v,pkw) {
  // Use the conjugate root in excess base to avoid subtracting nearly equal numbers.
  const excess=(ca*va-cb*v)/(va+v),ke=10**(-pkw);
  const root=Math.hypot(excess,2*Math.sqrt(ke));
  const h=excess>=0?(excess+root)/2:2*ke/(root-excess);
  return -activityLog(h);
}

export function solutionCurve(options) {
  const {model,pka,ca,va,cb,pkw,temp,standard,n,marker}=options;
  real(marker,'Repère');
  const kelvin=positive(real(temp,'Température')+273.15,'Température absolue');
  let {min,max}=options;
  let evaluate,equivalents=[],landmarks=[];
  if(model==='strong'||model==='weak') {
    positive(ca,'Concentration acide');positive(cb,'Concentration du titrant');positive(va,'Volume initial');
    positive(pkw,'pKe');
    if(marker<0) throw Error('Le volume versé doit être positif ou nul.');
    if(ca>10||cb>10||pkw>20) throw Error('Modèle limité à 10 mol/L et à pKe ≤ 20.');
    if(model==='weak') checkPk(pka);
    equivalents=Array.from({length:model==='weak'?pka.length:1},(_,i)=>(i+1)*ca*va/cb);
    min=0;max=Math.max(marker,1.5*equivalents.at(-1));
    if(!Number.isFinite(max)||equivalents[0]<=0) throw Error('Volumes calculés hors limites.');
    landmarks=equivalents.flatMap(v=>[v*.999,v,v*1.001]);
    evaluate=v=>[model==='strong'?strongPh(ca,va,cb,v,pkw):titrationPh(pka,ca,va,cb,v,pkw)];
  } else {
    real(min,'Borne inférieure');real(max,'Borne supérieure');
    if(min>=max||marker<min||marker>max) throw Error('Choisis deux bornes croissantes et un repère dans cet intervalle.');
    if(model==='distribution') {
      checkPk(pka);
      if(min< -5||max>25) throw Error('Domaine de pH limité à −5 … 25.');
      landmarks=pka.filter(x=>x>=min&&x<=max);
      evaluate=x=>protonFractions(pka,x).map(f=>100*f);
    } else if(model==='redox') {
      evaluate=x=>[nernstPotential(standard,n,x,kelvin)];
    } else throw Error('Modèle inconnu.');
  }
  const grid=Array.from({length:241},(_,i)=>min+(max-min)*(i/240));
  const xs=[...new Set([...grid,...landmarks,marker])].sort((a,b)=>a-b);
  const rows=xs.map(x=>[x,...evaluate(x)]);
  if(rows.some(row=>row.some(v=>!Number.isFinite(v)))) throw Error('Résultat hors limites.');
  return {rows,equivalents,at:evaluate(marker)};
}

export function regressionRange(points,start=null,end=null) {
  if(points.length<3||points.some(([x,y])=>!Number.isFinite(x)||!Number.isFinite(y)))
    throw Error('Il faut au moins trois mesures finies.');
  const sorted=[...points].sort((a,b)=>a[0]-b[0]);
  const lo=start??sorted[0][0],hi=end??sorted.at(-1)[0];
  if(!Number.isFinite(lo)||!Number.isFinite(hi)||lo>=hi) throw Error('Choisis deux bornes croissantes.');
  const used=[],excluded=[];
  for(const p of sorted) (p[0]>=lo&&p[0]<=hi?used:excluded).push(p);
  if(used.length<3||new Set(used.map(p=>p[0])).size<2)
    throw Error('La plage doit contenir au moins trois mesures et deux abscisses distinctes.');
  return {used,excluded};
}

export function kineticStudy(points,{order='auto',time='s',concentration='mol/L',start=null,end=null}={}) {
  if(!['s','min','h'].includes(time)||!['mol/L','mmol/L'].includes(concentration))
    throw Error('Unité de temps ou de concentration inconnue.');
  if(points.some(([t])=>t<0)) throw Error('Le temps doit être positif ou nul.');
  const {used,excluded}=regressionRange(points,start,end);
  if(used.some(([,c])=>c<0)) throw Error('Concentration positive ou nulle requise.');
  if(order===1||order===2){
    for(let i=used.length-1;i>=0;i--) if(!used[i][1]) excluded.push(...used.splice(i,1));
    if(used.length<3) throw Error('Il reste moins de trois mesures de concentration strictement positive. Les zéros sont exclus pour ln(c) et 1/c.');
  }
  const fits=kineticsFit(used,true).filter(f=>Number.isFinite(f.k)&&Number.isFinite(f.rmse));
  const fit=order==='auto'?fits[0]:fits.find(f=>f.order===order);
  if(!fit) throw Error('Aucune décroissance compatible avec le modèle choisi sur cette plage.');
  const {initial,k}=fit,lo=used[0][0],hi=used.at(-1)[0];
  const curve=Array.from({length:201},(_,i)=>{
    const t=lo+(hi-lo)*(i/200);
    const c=fit.order===0?initial-k*t:fit.order===1?initial*Math.exp(-k*t):1/(1/initial+k*t);
    return [t,real(c,'Concentration calculée')];
  });
  const amount=concentration.split('/')[0];
  const units=[amount+'·L⁻¹·'+time+'⁻¹',time+'⁻¹','L·'+amount+'⁻¹·'+time+'⁻¹'];
  return {used,excluded,fit,fits,curve,units,unit:units[fit.order]};
}

export function gasIsotherms(moles,temperatures,min,max) {
  positive(moles,'Quantité de gaz');positive(min,'Volume minimal');positive(max,'Volume maximal');
  if(max<=min) throw Error('Le volume maximal doit dépasser le volume minimal.');
  if(!temperatures.length||temperatures.length>6||new Set(temperatures).size!==temperatures.length)
    throw Error('Indique de une à six températures distinctes.');
  return temperatures.map(temperature=>{
    positive(temperature,'Température absolue');
    const points=Array.from({length:201},(_,i)=>{
      const volume=min+(max-min)*(i/200);
      return [volume,positive(moles*8.31446261815324*temperature/volume,'Pression')];
    });
    return {temperature,points};
  });
}
