const c=299792458;
const tau=2*Math.PI;
const radians=degrees=>degrees*Math.PI/180;
const degrees=angle=>angle*180/Math.PI;
const sinc=x=>Math.abs(x)<1e-8?1:Math.sin(x)/x;
const fmt=x=>Number.isFinite(x)?new Intl.NumberFormat('fr-FR',{maximumSignificantDigits:6,useGrouping:false}).format(x):'∞';
const samples=(fn,a,b,count=241)=>Array.from({length:count},(_,i)=>{
  const x=a+(b-a)*i/(count-1);return [x,fn(x)];
});
const curve=(label,points)=>({label,points});
const positive=(key,label,value)=>[key,label,value,'positive'];
const nonnegative=(key,label,value)=>[key,label,value,'nonnegative'];
const field=(key,label,value)=>[key,label,value,'number'];
const literal=(key,label,value)=>[key,label,value,'literal'];
const lambda=positive('lambda','Longueur d’onde dans le vide (nm)',600);
const distance=positive('D','Distance écran (m)',1);
const theta=field('theta','Angle (°)',30);
const study=(group,title,fields)=>({group,title,fields});

export const opticalStudies={
  lens:study('Géométrie','Construction par lentille mince',[field('f','Focale image f′ (mm)',100),field('p','Position algébrique OA (mm)',-200),field('h','Hauteur AB (mm)',35)]),
  doubleLens:study('Géométrie','Deux lentilles minces / système afocal',[field('f1','Focale f′₁ (mm)',100),field('f2','Focale f′₂ (mm)',50),nonnegative('gap','Séparation des lentilles (mm)',150),field('p','Position de l’objet (mm)',-350)]),
  snell:study('Géométrie','Réflexion et réfraction sur un dioptre plan',[positive('n1','Indice incident',1),positive('n2','Indice transmis',1.5),theta]),
  slabRay:study('Géométrie','Déplacement latéral par une lame',[positive('n1','Indice extérieur',1),positive('n2','Indice de la lame',1.5),positive('e','Épaisseur normale (mm)',10),theta]),
  prismRay:study('Géométrie','Prisme en air',[positive('n','Indice du prisme',1.5),positive('A','Angle au sommet (°)',60),field('i','Incidence sur la première face (°)',45)]),
  fermat:study('Géométrie','Principe de Fermat sur un dioptre',[positive('n1','Indice du milieu gauche',1),positive('n2','Indice du milieu droit',1.5),positive('a','Distance horizontale au point A (mm)',60),positive('b','Distance horizontale au point B (mm)',90),field('h','Hauteur verticale de B (mm)',100)]),
  train:study('Ondes et cohérence','Trains d’ondes, retard et somme',[positive('duration','Durée ou largeur à mi-hauteur (fs)',40),positive('period','Période de la porteuse (fs)',5),field('delay','Retard du train 2 (fs)',16),field('phase','Phase initiale du train 2 (°)',0),literal('envelope','Enveloppe (rectangulaire, gaussienne, cosinus, exponentielle)','gaussienne')]),
  fronts:study('Ondes et cohérence','Fronts d’onde plans ou circulaires',[positive('step','Espacement graphique / λ',18),literal('geometry','Géométrie (plans, circulaires)','circulaires')]),
  coherence:study('Ondes et cohérence','Cohérence temporelle et contraste',[positive('width','Largeur spectrale Δν (THz)',15),field('delta','Différence de marche (µm)',20),literal('profile','Spectre (rectangulaire, gaussien, lorentzien, doublet)','gaussien')]),
  spatial:study('Ondes et cohérence','Cohérence spatiale d’une source uniforme',[lambda,positive('width','Largeur de la source (mm)',0.2),positive('z','Distance source–fentes (m)',1),positive('baseline','Séparation des points (mm)',0.5)]),
  beats:study('Ondes et cohérence','Battements et vitesses de phase et de groupe',[positive('nu1','Fréquence ν₁ (THz)',60),positive('nu2','Fréquence ν₂ (THz)',65),positive('k1','Nombre d’onde k₁ (rad/µm)',2),positive('k2','Nombre d’onde k₂ (rad/µm)',2.2)]),
  standing:study('Ondes et cohérence','Onde stationnaire et nœuds',[positive('wavelength','Longueur d’onde (unités graphiques)',2),field('phase','Phase temporelle (°)',0)]),
  em:study('Ondes et cohérence','Onde électromagnétique dans le vide',[lambda,nonnegative('E','Amplitude électrique (V/m)',3)]),
  spectrum:study('Ondes et cohérence','Spectre de raies',[literal('lines','Raies λ (nm) : intensité, séparées par ;','486.1:0.6; 589:1; 589.6:0.8; 656.3:0.7')]),
  young:study('Interférences','Trous ou fentes d’Young',[lambda,positive('a','Séparation a (mm)',0.5),distance,field('x','Coordonnée écran x (mm)',1.2),nonnegative('width','Largeur d’une fente (µm), 0 pour deux trous ponctuels',0),field('source','Décalage transverse de la source x₀ (mm)',0),positive('sourceD','Distance de la source d₀ (m)',1)]),
  youngSymbolic:study('Interférences','Différence de marche symbolique d’Young',[literal('a','Séparation','a'),literal('D','Distance écran','D'),literal('x','Coordonnée écran','x')]),
  path:study('Interférences','Deux chemins optiques personnalisés',[literal('one','Trajet 1 : n × L en mm, termes séparés par des ;','1*30;1.5*1;1*20'),literal('two','Trajet 2, mêmes unités','1*51'),lambda,field('phase','Déphasage supplémentaire du trajet 2 (°)',0)]),
  slab:study('Interférences','Lame transparente à incidence normale',[positive('n','Indice de la lame',1.5),positive('n0','Indice du milieu remplacé',1),positive('e','Épaisseur (mm)',1),positive('passes','Nombre de traversées',1),lambda]),
  michelson:study('Interférences','Michelson, lame ou coin d’air',[field('e','Écart algébrique des miroirs (mm)',1),theta,lambda,field('tilt','Angle du coin (mrad)',0),field('x','Position projetée sur le miroir (mm)',0)]),
  fizeau:study('Interférences','Fizeau : franges d’un coin d’air',[lambda,nonnegative('e','Épaisseur au centre (µm)',2),field('alpha','Angle du coin (mrad)',0.8),field('phase','Déphasage de réflexion (°)',180)]),
  lloyd:study('Interférences','Miroir de Lloyd',[lambda,distance,positive('h','Hauteur de la source (mm)',0.5),field('x','Hauteur du point d’observation (mm)',1)]),
  airy:study('Interférences','Fabry-Pérot, transmission d’Airy',[lambda,positive('e','Épaisseur (mm)',1),positive('n','Indice intracavité',1),nonnegative('R','Réflectivité en intensité (0 ≤ R < 1)',0.6),theta]),
  fresnel:study('Interférences','Diagramme de Fresnel et somme de phaseurs',[literal('phasors','Paires amplitude:phase (°), séparées par ;','1:0;1:180')]),
  twoWaves:study('Interférences','Éclairement de deux ondes',[nonnegative('I1','Éclairement I₁',1),nonnegative('I2','Éclairement I₂',1),field('phase','Déphasage (°)',90),nonnegative('gamma','Module du degré de cohérence (0 à 1)',1)]),
  slit:study('Diffraction','Fente en diffraction de Fraunhofer',[positive('lambda','Longueur d’onde dans le vide (nm)',500),positive('a','Largeur a (µm)',100),distance]),
  doubleSlit:study('Diffraction','Deux fentes avec enveloppe de diffraction',[lambda,positive('a','Largeur d’une fente (µm)',80),positive('spacing','Séparation des centres (µm)',300),distance]),
  rectangle:study('Diffraction','Ouverture rectangulaire (coupe transverse)',[lambda,positive('a','Largeur (µm)',100),positive('b','Hauteur (µm)',80),distance,field('y','Coupe suivant y (mm)',0)]),
  circle:study('Diffraction','Ouverture circulaire, tache d’Airy',[lambda,positive('a','Diamètre (µm)',100),distance]),
  near:study('Diffraction','Diffraction de Fresnel par une fente',[lambda,positive('a','Largeur (µm)',100),distance]),
  grating:study('Diffraction','Réseau et ordres de diffraction',[lambda,positive('density','Densité (traits/mm)',600),field('i','Incidence algébrique (°)',0),positive('N','Nombre de traits éclairés',8)]),
  malus:study('Polarisation','Loi de Malus',[nonnegative('I','Éclairement linéairement polarisé',1),field('theta','Angle avec l’analyseur (°)',60)]),
  jones:study('Polarisation','Lame retardatrice et ellipse de polarisation',[field('alpha','Angle de la polarisation incidente avec l’axe rapide (°)',45),field('retard','Retard de l’axe lent (°)',90),field('analyzer','Orientation de l’analyseur (°)',0)]),
  measured:study('Données','Courbe expérimentale et régression linéaire',[literal('data','Points x:y, séparés par des ;','0:0.1;1:1;2:2.1;3:3;4:3.9')])
};

export function studyDefaults(key) {
  return Object.fromEntries(opticalStudies[key].fields.map(([name,,value])=>[name,String(value)]));
}
export function normalizeStudy(value) {
  if(!value||!Object.hasOwn(opticalStudies,value.key)) throw Error('Étude d’optique inconnue.');
  const params={};
  for(const [name,label,start,kind] of opticalStudies[value.key].fields) {
    const raw=String(value.params?.[name]??start).trim();
    if(!raw||raw.length>(name==='data'?4000:420)||/[\x00-\x1f]/.test(raw)) throw Error('Vérifie « '+label+' ».');
    if(kind!=='literal') {
      const n=Number(raw.replace(',', '.').replace('−','-'));
      if(!Number.isFinite(n)||Math.abs(n)>1e12||kind==='positive'&&n<=0||kind==='nonnegative'&&n<0) throw Error('Valeur hors limites pour « '+label+' ».');
    }
    params[name]=raw;
  }
  const goodId=id=>typeof id==='string'&&/^[\w-]{1,96}$/.test(id);
  const lensRefs=value.key==='lens'&&Array.isArray(value.refs)&&value.refs.length===2&&value.refs.every(goodId)?[...value.refs]:null;
  const diffractionRefs={};
  if(opticalStudies[value.key].group==='Diffraction') for(const key of ['source','aperture']) {
    if(goodId(value.diffractionRefs?.[key])) diffractionRefs[key]=value.diffractionRefs[key];
  }
  return {key:value.key,params,...(lensRefs?{refs:lensRefs,...([1,2,3].includes(value.rays)?{rays:value.rays}:{}),...(value.caption===true?{caption:true}:{})}:{}),...(Object.keys(diffractionRefs).length?{diffractionRefs}:{})};

}
export function lensImage(f,p) {
  if(!Number.isFinite(f)||!Number.isFinite(p)||!f||!p) throw Error('La focale et la position de l’objet doivent être non nulles.');
  if(Math.abs(f+p)<Math.max(Math.abs(f),Math.abs(p))*1e-10) return {q:Infinity,m:null,nature:'Image à l’infini'};
  const q=f*p/(f+p);
  return {q,m:q/p,nature:q>=0?'Image réelle':'Image virtuelle'};
}
// Nature, sens et taille de l’image, en mots.
export function describeImage({q,m,nature}) {
  if(m==null||!Number.isFinite(q)) return 'Image à l’infini · l’objet est dans le plan focal';
  const size=Math.abs(m),same=Math.abs(size-1)<.005;
  return [nature,m>0?'droite':'renversée',(same?'de même taille':size>1?'agrandie':'réduite')+' (γ = '+fmt(m).replace('.',',').replace('-','−')+')'].join(' · ');
}
export function snellRefraction(n1,n2,angle) {
  if(Math.abs(angle)>=90) throw Error('L’angle par rapport à la normale doit être compris entre −90° et 90°.');
  const s=n1/n2*Math.sin(radians(angle));
  return Math.abs(s)>1+1e-12?null:degrees(Math.asin(Math.max(-1,Math.min(1,s))));
}
const pack=(rows,formula,note,extra={})=>({rows,formula,note,...extra});
const length=(value,unit)=>fmt(value)+' '+unit;
const phaseRows=(delta,L,extra=0)=>[
  ['Différence de marche δ (L₂ − L₁)',length(delta,'mm')],
  ['Retard de marche',length(delta*1e12/c,'fs')],
  ['Ordre effectif',fmt(delta/L+extra/360)],
  ['Déphasage ₂ − ₁',length(tau*delta/L+radians(extra),'rad')]
];
function lensConstruction(f,p,h) {
  const {q,m,nature}=lensImage(f,p);
  const end=Math.max(Math.abs(p),Math.abs(f)*1.5,Number.isFinite(q)?Math.min(Math.abs(q)*1.18,Math.abs(p)*6):0);
  const lines=[curve('Axe',[[-end,0],[end,0]]),curve('Lentille',[[0,-Math.abs(h)*1.7],[0,Math.abs(h)*1.7]]),
    curve('Rayon parallèle',[[p,h],[0,h],[end,h*(1-end/f)]]),curve('Rayon central',[[p,h],[0,0],[end,end*h/p]]),
    curve('Objet',[[p,0],[p,h]])];
  if(Number.isFinite(q)&&Math.abs(q)<=end) {
    lines.push(curve('Image',[[q,0],[q,h*m]]));
    if(q<0) lines.push({...curve('Prolongements',[[0,h],[q,h*m],[0,0]]),dashed:true});
  }
  return pack([['Nature',nature],['Position OA′',length(q,'mm')],['Grandissement γ',m==null?'—':fmt(m)],['Vergence',length(1000/f,'δ')]],
    '1/OA′ − 1/OA = 1/f′ ; γ = OA′/OA','Lentille mince en air, rayons paraxiaux et axe orienté dans le sens incident.',
    {lines,x:'Position sur l’axe (mm)',y:'Hauteur (mm)'});
}
function pairList(raw,{nonnegative=false}={}) {
  const pairs=raw.split(';').map(pair=>pair.split(':').map(n=>n.trim()?Number(n.trim().replace(',','.')):NaN));
  if(!pairs.length||pairs.length>150||pairs.some(p=>p.length!==2||p.some(n=>!Number.isFinite(n)||Math.abs(n)>1e12)||nonnegative&&p.some(n=>n<0))) {
    throw Error('Sépare les couples numériques par « ; » et leurs deux valeurs par « : ».');
  }
  return pairs;
}
function pathTerms(raw) {
  return raw.split(';').map(term=>{
    const parts=term.split(/[*×]/).map(s=>s.trim());
    if(parts.length!==2||parts.some(s=>!/^([\p{L}][\p{L}\p{N}_′]*|[+]?(?:\d+(?:[.,]\d+)?|[.,]\d+))$/u.test(s))) throw Error('Indique chaque segment sous la forme « n*L ».');
    return parts;
  });
}
function pathResult(p,L) {
  const one=pathTerms(p.one),two=pathTerms(p.two);
  const value=terms=>terms.reduce((s,[n,l])=>s+Number(n.replace(',','.'))*Number(l.replace(',','.')),0);
  const map=new Map();
  for(const [sign,terms] of [[-1,one],[1,two]]) for(const [n,l] of terms) {
    const key=[n,l].sort().join('·');map.set(key,(map.get(key)??0)+sign);
  }
  const exact=[...map].filter(([,n])=>n).map(([term,n],i)=>
    (n<0?(i?'− ':'−'):i?'+ ':'')+(Math.abs(n)>1?Math.abs(n)+'·':'')+term).join(' ')||'0';
  const delta=value(two)-value(one);
  return pack([['L₁',one.map(term=>term.join('·')).join(' + ')],['L₂',two.map(term=>term.join('·')).join(' + ')],
    ['L₂ − L₁, termes communs simplifiés',exact],...(Number.isFinite(delta)?phaseRows(delta,L,p.phase):[])],
    'L = Σ nᵢℓᵢ ; δ = L₂ − L₁ ; Δφ = 2πδ/λ₀ + Δφₛ','Segments homogènes définis dans l’ordre du trajet. Les longueurs sont en mm et les prolongements virtuels sont exclus.');
}
function evaluateGeometry(key,p) {
  if(key==='lens') return lensConstruction(p.f,p.p,p.h);
  if(key==='doubleLens') {
    const {q}=lensImage(p.f1,p.p);
    const intermediate=q-p.gap;
    const image=!Number.isFinite(q)?{q:p.f2,nature:p.f2>0?'Image réelle':'Image virtuelle'}:
      intermediate===0?{q:0,nature:'Image dans le plan de la seconde lentille'}:lensImage(p.f2,intermediate);
    const afocal=Math.abs(p.gap-p.f1-p.f2)<1e-8;
    return pack([['Image intermédiaire',length(q,'mm')],['Image finale relative à L₂',length(image.q,'mm')],
      ['Nature',image.nature],['Système',afocal?'Afocal, G = '+fmt(-p.f1/p.f2):'Non afocal']],
      'OA′₁ = f′₁OA₁ /(f′₁ + OA₁) ; O₂A₂ = O₁A′₁ − d','Association mince et paraxiale en air. Un système afocal transmet un faisceau parallèle sous la forme d’un faisceau parallèle.');
  }
  if(key==='fermat') {
    const opticalLength=y=>p.n1*Math.hypot(p.a,y)+p.n2*Math.hypot(p.b,p.h-y);
    let lo=Math.min(0,p.h),hi=Math.max(0,p.h);
    for(let i=0;i<60;i++) {
      const y=(lo+hi)/2,derivative=p.n1*y/Math.hypot(p.a,y)-p.n2*(p.h-y)/Math.hypot(p.b,p.h-y);
      if(derivative<0) lo=y;else hi=y;
    }
    const y=(lo+hi)/2,m=Math.max(Math.abs(p.h)*.4,5);
    return pack([['Point stationnaire y',length(y,'mm')],['Chemin optique minimal',length(opticalLength(y),'mm')]],
      'L(y) = n₁√(a²+y²) + n₂√(b²+(h−y)²) ; dL/dy = 0','Deux milieux homogènes de part et d’autre d’une interface plane.',
      {lines:[curve('L(y)',samples(opticalLength,Math.min(0,p.h)-m,Math.max(0,p.h)+m))],x:'y (mm)',y:'Chemin optique (mm)'});
  }
  if(key==='prismRay') {
    if(p.A>=180) throw Error('L’angle au sommet doit être inférieur à 180°.');
    const r=snellRefraction(1,p.n,p.i);
    if(r===null) return pack([['Régime','Réflexion totale sur la première face']],'sin i = n sin r','Prisme en air.');
    const second=p.A-r;
    if(Math.abs(second)>=90) return pack([['Régime','Trajet hors configuration de sortie par la seconde face']],'r + r′ = A','Prisme en air.');
    const emergent=snellRefraction(p.n,1,second);
    return pack([['Réfraction à l’entrée',length(r,'°')],['Incidence à la sortie',length(second,'°')],
      ['Émergence',emergent===null?'Réflexion totale':length(emergent,'°')],
      ...(emergent===null?[]:[['Déviation',length(p.i+emergent-p.A,'°')]])],
      'r + r′ = A ; D = i + i′ − A','Prisme en air traversé par deux faces du sommet considéré.');
  }
  const i=p.theta,t=snellRefraction(p.n1,p.n2,i),ang=radians(i);
  if(key==='slabRay') return pack([['Angle interne',t===null?'Réflexion totale':length(t,'°')],
    ...(t===null?[]:[['Déplacement signé',length(p.e*Math.sin(ang-radians(t))/Math.cos(radians(t)),'mm')]])],
    'd = e sin(i−r)/cos(r)','Faces parallèles, même indice à l’entrée et à la sortie. Le rayon émergent est parallèle à l’incident.');
  const lines=[curve('Dioptre',[[0,-1.2],[0,1.2]]),{...curve('Normale',[[-1.2,0],[1.2,0]]),dashed:true},
    curve('Incident',[[-Math.cos(ang),-Math.sin(ang)],[0,0]]),curve('Réfléchi',[[0,0],[-Math.cos(ang),Math.sin(ang)]])];
  if(t!==null) lines.push(curve('Réfracté',[[0,0],[Math.cos(radians(t)),Math.sin(radians(t))]]));
  return pack([['Angle réfléchi (même côté de la normale)',length(i,'°')],['Angle transmis',t===null?'Réflexion totale':length(t,'°')]],
    'n₁ sin i = n₂ sin r','Angles signés mesurés par rapport à la normale. Échelles identiques sur le schéma.',{lines,equal:true,x:'Normale',y:'Interface'});
}
function envelopeValue(name,x,width) {
  const d=Math.abs(x/width);
  switch(name) {
    case 'rectangulaire':return d<=.5?1:0;
    case 'gaussienne':return Math.exp(-4*Math.log(2)*d*d);
    case 'cosinus':return d<=.5?Math.cos(Math.PI*d)**2:0;
    case 'exponentielle':return Math.exp(-2*Math.log(2)*d);
    default:throw Error('Enveloppe inconnue.');
  }
}
function evaluateWaves(key,p) {
  if(key==='train') {
    const half=p.duration*(p.envelope==='exponentielle'?2.5:1.35);
    const a=Math.min(0,p.delay)-half,b=Math.max(0,p.delay)+half;
    if((b-a)/p.period>150) throw Error('Réduis la durée ou le retard pour résoudre la porteuse sur le tracé.');
    const e1=t=>envelopeValue(p.envelope,t,p.duration),e2=t=>envelopeValue(p.envelope,t-p.delay,p.duration);
    const s1=t=>e1(t)*Math.cos(tau*t/p.period),s2=t=>e2(t)*Math.cos(tau*(t-p.delay)/p.period+radians(p.phase));
    const make=(name,fn)=>curve(name,samples(fn,a,b,1001));
    return pack([['Retard du train 2',length(p.delay,'fs')],['Phase ₂ − ₁ dans la zone commune',length(radians(p.phase)-tau*p.delay/p.period,'rad')],
      ['Recouvrement à mi-hauteur',length(Math.max(0,p.duration-Math.abs(p.delay)),'fs')]],
      'E₁ = g(t) cos(2πt/T) ; E₂ = g(t−τ) cos(2π(t−τ)/T+φ₀)','Le retard translate l’enveloppe et la porteuse. Le recouvrement indiqué concerne les intervalles au-dessus de la mi-hauteur.',
      {lines:[make('Train 1',s1),make('Train 2',s2),make('Somme',t=>s1(t)+s2(t)),{...make('Enveloppe 1',e1),dashed:true},
        {...make('Enveloppe 2',e2),dashed:true},make('Recouvrement',t=>Math.min(e1(t),e2(t)))],x:'Temps (fs)',y:'Champ normalisé'});
  }
  if(key==='fronts') {
    if(!['plans','circulaires'].includes(p.geometry)) throw Error('Choisis « plans » ou « circulaires ».');
    const lines=Array.from({length:5},(_,i)=>{
      const r=(i+1)*p.step;
      return curve('Front '+(i+1),p.geometry==='plans'?[[r,-2*p.step],[r,2*p.step]]:
        samples(x=>x,0,tau,91).map(([a])=>[r*Math.cos(a),r*Math.sin(a)]));
    });
    return pack([['Espacement entre fronts',fmt(p.step)]],'φ = constante modulo 2π','Les rayons sont normaux aux fronts en milieu isotrope.',{lines,equal:true,x:'x',y:'y'});
  }
  if(key==='coherence') {
    const g=d=>{
      const u=p.width*1e12*d*1e-6/c;
      switch(p.profile) {
        case 'gaussien':return Math.exp(-(Math.PI**2)*u*u/(4*Math.log(2)));
        case 'lorentzien':return Math.exp(-Math.PI*Math.abs(u));
        case 'rectangulaire':return Math.abs(sinc(Math.PI*u));
        case 'doublet':return Math.abs(Math.cos(Math.PI*u));
        default:throw Error('Profil spectral inconnu.');
      }
    };
    const scale=c/(p.width*1e6),span=Math.max(4*scale,Math.abs(p.delta));
    return pack([['Contraste pour deux intensités égales',fmt(g(p.delta))],
      [p.profile==='doublet'?'Période de réapparition (retard)':'Échelle de temps 1/Δν',length(1000/p.width,'fs')],
      [p.profile==='doublet'?'Période de réapparition (marche)':'Échelle de longueur c/Δν',length(scale,'µm')]],
      '|γ(τ)| = |TF[S](τ)| / TF[S](0) ; τ = δ/c','Δν désigne la largeur totale du rectangle, la largeur à mi-hauteur des profils gaussien et lorentzien ou l’écart d’un doublet de raies idéales.',
      {lines:[curve('|γ|',samples(g,-span,span))],x:'Différence de marche (µm)',y:'Contraste'});
  }
  if(key==='spatial') {
    const unit=p.lambda*1e-3*p.z/p.width,visibility=b=>Math.abs(sinc(Math.PI*b/unit));
    return pack([['Visibilité',fmt(visibility(p.baseline))],['Premier brouillage',length(unit,'mm')]],
      '|γ| = |sinc(π b w / (λ D))|','Source linéique incohérente de luminance uniforme, champ lointain et angles petits.',
      {lines:[curve('Visibilité',samples(visibility,0,Math.max(4*unit,p.baseline)))],x:'Base (mm)',y:'Visibilité'});
  }
  if(key==='beats') {
    const dnu=p.nu2-p.nu1,dk=p.k2-p.k1;
    const end=3*1000/(Math.abs(dnu)||p.nu1);
    if(end*Math.max(p.nu1,p.nu2)/1000>100) throw Error('Les fréquences sont trop proches pour représenter la porteuse et les battements ensemble.');
    return pack([['Fréquence de battement',length(Math.abs(dnu),'THz')],['Vitesse de phase moyenne',length(tau*(p.nu1+p.nu2)/(p.k1+p.k2)*1e6,'m/s')],
      ['Vitesse de groupe approchée',dk?length(tau*dnu/dk*1e6,'m/s'):'indéfinie']],
      'vφ = ω/k ; vg ≈ Δω/Δk ; f_b = |ν₂ − ν₁|','Deux ondes sinusoïdales d’amplitudes égales. Δω/Δk approxime la dérivée pour des nombres d’onde voisins.',
      {lines:[curve('Champ',samples(t=>Math.cos(tau*p.nu1*t*.001)+Math.cos(tau*p.nu2*t*.001),0,end,1001)),
        {...curve('Enveloppe',samples(t=>2*Math.abs(Math.cos(Math.PI*dnu*t*.001)),0,end)),dashed:true}],x:'Temps (fs)',y:'Champ'});
  }
  if(key==='standing'||key==='em') {
    const wave=key==='standing'?p.wavelength:p.lambda,em=key==='em',amp=em?p.E:2*Math.cos(radians(p.phase));
    const profile=x=>amp*Math.sin(tau*x/wave);
    return pack(em?[['Fréquence',length(c/(p.lambda*1e-9)/1e12,'THz')],['Amplitude B',length(p.E/c*1e9,'nT')]]:
      [['Séparation des nœuds',fmt(wave/2)]],
      em?'B = E/c ; E, B et k mutuellement perpendiculaires':'E(x,t) = 2 sin(kx) cos(ωt+φ)',
      em?'Onde plane dans le vide. Courbe de E à t fixé, B possède le même profil suivant l’autre direction transverse.':'Deux ondes opposées de même fréquence et amplitude.',
      {lines:[curve(em?'E':'Champ',samples(profile,0,3*wave))],x:em?'Position (nm)':'Position',y:em?'E (V/m)':'Champ'});
  }
  const pairs=pairList(p.lines,{nonnegative:true}).sort((a,b)=>a[0]-b[0]);
  return pack([['Raies',String(pairs.length)]],'ν = c/λ₀','Raies monochromatiques. Leurs intensités sont relatives.',
    {lines:[curve('Raies',pairs.flatMap(([l,I])=>[[l,0],[l,I],[l,0]]))],x:'λ₀ (nm)',y:'Intensité relative'});
}
function evaluateInterference(key,p) {
  const L=p.lambda*1e-6;
  if(key==='path') return pathResult(p,L);
  if(key==='youngSymbolic') {
    const {a,D,x}=p;
    if([a,D,x].some(s=>!/^\p{L}[\p{L}\p{N}_′]*$/u.test(s))) throw Error('Saisis des noms de variables simples.');
    return pack([['S₁M', '√('+D+'² + ('+x+' + '+a+'/2)²)'],['S₂M','√('+D+'² + ('+x+' − '+a+'/2)²)'],
      ['Développement de √(1+u)','1 + u/2 + O(u²)'],['Différence des carrés transversaux','('+x+'−'+a+'/2)² − ('+x+'+'+a+'/2)² = −2'+a+x],
      ['δ paraxiale (S₂M − S₁M)','−'+a+'·'+x+'/'+D],['Interfrange','λ₀·'+D+'/'+a]],
      'δ = S₂M − S₁M','Sources en phase en air. S₁ est en −a/2, S₂ en +a/2. Les distances transversales sont petites devant la distance écran.',
      {lines:[curve('S₁M',[[0,-.5],[3,.7]]),curve('S₂M',[[0,.5],[3,.7]]),curve('Écran',[[3,-1.1],[3,1.1]])],x:'Direction de propagation',y:'Coordonnée transverse'});
  }
  if(key==='young') {
    const D=1000*p.D,d0=1000*p.sourceD,a=p.a,period=L*D/a;
    const diff=(z,x)=>-2*a*x/(Math.hypot(z,x-a/2)+Math.hypot(z,x+a/2));
    const offset=diff(d0,p.source),delta=offset+diff(D,p.x);
    const range=Math.max(4*period,Math.min(Math.abs(p.x),30*period));
    const intensity=x=>(Math.cos(Math.PI*(offset+diff(D,x))/L)*sinc(Math.PI*p.width*1e-3*x/(L*Math.hypot(D,x))))**2;
    return pack([...phaseRows(delta,L),['δ paraxiale',length(-a*(p.x/D+p.source/d0),'mm')],['Interfrange paraxial',length(period,'mm')]],
      'δ = (SS₂ − SS₁) + (S₂M − S₁M) ; i ≈ λ₀D/a',
      'Air assimilé au vide. Écart de marche calculé par les distances exactes. Modulation des fentes identiques en régime de Fraunhofer.',
      {lines:[curve('Éclairement',samples(intensity,-range,range,641))],x:'Position sur l’écran (mm)',y:'I/Imax'});
  }
  if(key==='slab') {
    if(!Number.isInteger(p.passes)) throw Error('Utilise un nombre entier de traversées.');
    return pack(phaseRows((p.n-p.n0)*p.e*p.passes,L),'δ = N (n − n₀)e','Incidence normale. Chaque traversée de la lame remplace une épaisseur e du milieu initial.');
  }
  if(key==='michelson') {
    if(Math.abs(p.theta)>=90) throw Error('L’incidence doit avoir une valeur absolue inférieure à 90°.');
    const d=e=>2*e*Math.cos(radians(p.theta));
    const e=p.e+p.x*Math.tan(p.tilt*.001);
    const delta=d(e),range=L*3/Math.max(.0000001,Math.abs(2*Math.cos(radians(p.theta))));
    return pack([...phaseRows(delta,L),['Épaisseur locale',length(e,'mm')]],'δ ≈ 2(e + x tan α) cos i',
      'Air, allers-retours inclus. Expression exacte en lame d’air plane. Terme local du coin valable pour un petit angle et en image des miroirs.',
      {lines:[curve('Éclairement',samples(v=>Math.cos(Math.PI*d(e+v)/L)**2,-range,range))],x:'Chariotage relatif (mm)',y:'I/Imax'});
  }
  if(key==='fizeau') {
    if(Math.abs(p.alpha)>100) throw Error('Le modèle local s’applique aux faibles angles du coin.');
    const slope=Math.tan(p.alpha*.001),thickness=p.e*.001,period=slope?L/(2*Math.abs(slope)):Infinity;
    const range=Math.min(50,period*4),edge=slope?-thickness/slope:0;
    const a=slope>0?Math.max(-range,edge):-range,b=slope<0?Math.min(range,edge):range;
    const intensity=x=>(1+Math.cos(tau*2*(thickness+x*slope)/L+radians(p.phase)))/2;
    return pack([['Variation de marche par mm',length(2*slope*1000,'µm/mm')],['Interfrange projeté',period===Infinity?'franges uniformes':length(period,'mm')]],
      'δ = 2(e + x tan α) ; i = λ / (2 |tan α|)','Coin d’air en réflexion, incidence normale. Les franges sont calculées uniquement dans la partie où l’épaisseur est positive.',
      {lines:[curve('Interférences',samples(intensity,a,b))],x:'Position dans le coin (mm)',y:'I/Imax'});
  }
  if(key==='lloyd') {
    const D=p.D*1000;
    const delta=4*p.x*p.h/(Math.hypot(D,p.x+p.h)+Math.hypot(D,p.x-p.h));
    return pack(phaseRows(delta,L,180),'δ = √(D²+(x+h)²) − √(D²+(x−h)²) ; Δφᵣ = π',
      'Source 1 directe ; trajet 2 réfléchi, représenté par la source image. Saut de phase π supposé à la réflexion.');
  }
  if(key==='airy') {
    if(p.R>=1||Math.abs(p.theta)>=90) throw Error('R doit être inférieur à 1 et l’angle interne inférieur à 90° en valeur absolue.');
    const delta=2*p.n*p.e*Math.cos(radians(p.theta)),F=4*p.R/(1-p.R)**2,transmission=order=>1/(1+F*Math.sin(Math.PI*order)**2);
    return pack([...phaseRows(delta,L),['Coefficient d’Airy F',fmt(F)],['Transmission',fmt(transmission(delta/L))]],
      'T = 1/(1 + F sin²(Δφ/2)) ; F = 4R/(1−R)²','Cavité symétrique sans absorption, angle interne à la cavité.',
      {lines:[curve('Transmission',samples(transmission,-2,2,641))],x:'Ordre k',y:'T'});
  }
  if(key==='fresnel') {
    let x=0,y=0;
    const lines=pairList(p.phasors).map(([A,phi],i)=>{
      if(A<0) throw Error('Les amplitudes doivent être positives ou nulles.');
      const from=[x,y];x+=A*Math.cos(radians(phi));y+=A*Math.sin(radians(phi));
      return {...curve('A'+(i+1),[from,[x,y]]),arrow:true};
    });
    let amplitude=Math.hypot(x,y);
    if(amplitude<1e-12*Math.max(1,...lines.flatMap(line=>line.points.flat().map(Math.abs)))) amplitude=0;
    if(amplitude) lines.push({...curve('Somme',[[0,0],[x,y]]),arrow:true,dashed:true});
    return pack([['Amplitude résultante',fmt(amplitude)],['Phase résultante',amplitude?length(degrees(Math.atan2(y,x)),'°'):'indéfinie']],
      'A exp(iφ) = Σ Aⱼ exp(iφⱼ)','Phaseurs de même fréquence. Mise à l’échelle identique sur les deux axes.',
      {lines,equal:true,x:'Partie réelle',y:'Partie imaginaire'});
  }
  if(p.gamma>1) throw Error('Le module du degré de cohérence est compris entre 0 et 1.');
  const intensity=a=>Math.max(0,p.I1+p.I2+2*p.gamma*Math.sqrt(p.I1*p.I2)*Math.cos(radians(a)));
  return pack([['Éclairement',fmt(intensity(p.phase))],['Contraste',fmt(p.I1+p.I2?2*p.gamma*Math.sqrt(p.I1*p.I2)/(p.I1+p.I2):0)]],
    'I = I₁ + I₂ + 2|γ|√(I₁I₂) cos(Δφ)','La phase de γ est comprise dans Δφ.',
    {lines:[curve('Éclairement',samples(intensity,-360,360))],x:'Phase (°)',y:'Éclairement'});
}
function besselJ1(x) {
  // Série entière suffisante pour les quatre premières zones autour du centre.
  let term=x/2,sum=term;
  for(let k=1;k<35;k++) {term*=-x*x/(4*k*(k+1));sum+=term;}
  return sum;
}
function screenField(lambda,sample,square=false) {
  const size=65,rows=square?65:25;
  return {lambda,square,pixels:Array.from({length:rows},(_,j)=>Array.from({length:size},(_,i)=>
    Math.max(0,Math.min(1,sample(2*i/(size-1)-1,2*j/(rows-1)-1)))))};
}
function evaluateDiffraction(key,p) {
  const L=p.lambda*1e-9;
  if(key==='grating') {
    const d=1e-3/p.density,sinI=Math.sin(radians(p.i));
    if(!Number.isInteger(p.N)||p.N>200||Math.abs(p.i)>=90) throw Error('Utilise 1 à 200 traits, avec une incidence strictement entre −90° et 90°.');
    const orders=[],peaks=[];
    for(let m=-8;m<=8;m++) {
      const s=sinI+m*L/d;
      if(Math.abs(s)<=1) {
        const angle=degrees(Math.asin(s));
        orders.push(['Ordre '+m,length(angle,'°')]);peaks.push([angle,1]);
      }
    }
    const intensity=a=>{
      const u=Math.PI*d/L*(Math.sin(radians(a))-sinI);
      return Math.abs(Math.sin(u))<1e-9?1:(Math.sin(p.N*u)/(p.N*Math.sin(u)))**2;
    };
    return pack([['Pas du réseau',length(d*1e6,'µm')],...orders],
      'd(sin θₘ − sin i)=mλ ; pouvoir de résolution idéal |m|N','Réseau par transmission, angles signés depuis la normale. Ordres jusqu’à ±8. Courbe normalisée échantillonnée.',
      {lines:[curve('Réseau',[...samples(intensity,-90,90,1201),...peaks].sort((a,b)=>a[0]-b[0])),
        {...curve('Maxima exacts',peaks),markers:true}],x:'Angle (°)',y:'I/Imax'});
  }
  const a=p.a*1e-6,first=L*p.D/a,ratio=L/a;
  if(key==='near') {
    const F=a*a/(L*p.D);
    if(F>240) throw Error('Nombre de Fresnel hors domaine. Augmente la distance ou réduis la largeur.');
    const steps=Math.max(200,Math.ceil(F*12)),range=Math.max(5,F*.65)*first;
    const intensity=x=>{
      let re=0,im=0;
      for(let j=0;j<steps;j++) {
        const u=(j+.5)/steps-.5,phase=Math.PI*(F*u*u-2*x/first*u);
        re+=Math.cos(phase);im+=Math.sin(phase);
      }
      return (re*re+im*im)/(steps*steps);
    };
    return pack([['Nombre de Fresnel (largeur entière)',fmt(F)]],'U ∝ ∫ exp[iπ(x−u)²/(λD)] du','Intégrale scalaire paraxiale sur une fente uniformément éclairée, normalisée par l’amplitude géométrique de l’ouverture.',
      {lines:[curve('Diffraction',samples(x=>intensity(x*.001),-range*1000,range*1000,481))],x:'Position écran (mm)',y:'Intensité relative',screen:screenField(p.lambda,u=>intensity(u*range))});
  }
  if(key==='doubleSlit'&&p.spacing<=p.a) throw Error('La séparation des centres doit dépasser la largeur d’une fente.');
  const factor=key==='circle'?1.21967:1,span=key==='doubleSlit'?2:4;
  const intensity=(u,v)=>{
    if(key==='circle') {
      const t=Math.PI*Math.hypot(u,v);
      return t<1e-8?1:(2*besselJ1(t)/t)**2;
    }
    const envelope=sinc(Math.PI*u)**2;
    if(key==='rectangle') return envelope*sinc(Math.PI*v)**2;
    if(key==='doubleSlit') return envelope*Math.cos(Math.PI*u*p.spacing/p.a)**2;
    return envelope;
  };
  const slice=key==='rectangle'?p.b*1e-6*p.y*.001/(L*p.D):0;
  const profile=x=>intensity(x*.001/first,slice);
  const rows=[['Largeur centrale paraxiale',length(2000*factor*first,'mm')],
    ['Premier zéro de l’enveloppe',ratio*factor<1?length(degrees(Math.asin(ratio*factor)),'°'):'hors domaine propagatif']];
  if(key==='doubleSlit') rows.push(['Interfrange paraxial',length(L*p.D*1e9/p.spacing,'mm')]);
  const law=key==='circle'?'I/Imax = [2J₁(u)/u]² ; u ≈ π a r/(λD)':
    'I/Imax = sinc²(πa x/λD)'+(key==='rectangle'?' × sinc²(πb y/λD)':key==='doubleSlit'?' × cos²(πs x/λD)':'');
  const square=key==='circle'||key==='rectangle';
  return pack(rows,law,'Fraunhofer et petits angles pour la coupe sur écran. Éclairage monochromatique uniforme.',
    {lines:[curve('Éclairement',samples(profile,-span*first*1000,span*first*1000,601))],
     x:'Position écran (mm)',y:'I/Imax',screen:screenField(p.lambda,(u,v)=>intensity(span*u,(square?span:1)*v),square)});

}
function evaluatePolarization(key,p) {
  if(key==='malus') return pack([['Éclairement transmis',fmt(p.I*Math.cos(radians(p.theta))**2)]],
    'I = I₀ cos² θ','Polarisation incidente rectiligne et analyseur idéal.',
    {lines:[curve('Transmission',samples(a=>p.I*Math.cos(radians(a))**2,0,180))],x:'Angle (°)',y:'Éclairement'});
  const ca=Math.cos(radians(p.alpha)),sa=Math.sin(radians(p.alpha)),r=radians(p.retard),angle=radians(p.analyzer);
  const x=ca*Math.cos(angle),y=sa*Math.sin(angle);
  const S3=2*ca*sa*Math.sin(r);
  return pack([['Amplitude de Jones (base rapide, lente)',fmt(ca)+' ; '+fmt(sa)+' exp(i '+fmt(r)+')'],
    ['Éclairement après l’analyseur',fmt((x+y*Math.cos(r))**2+(y*Math.sin(r))**2)],
    ['Stokes S₁, S₂, S₃', [ca*ca-sa*sa,2*ca*sa*Math.cos(r),S3].map(fmt).join(' ; ')]],
    'E′ = diag(1,e^{iδ}) E ; I = |E′·a|²','Lame idéale sans absorption. Convention du champ réel ℜ(E exp(−iωt)).',
    {lines:[curve('Polarisation',samples(t=>t,0,tau).map(([t])=>[ca*Math.cos(t),sa*Math.cos(t-r)]))],
      equal:true,x:'E rapide',y:'E lent'});
}
export function evaluateStudy(value) {
  const {key,params}=normalizeStudy(value),model=opticalStudies[key];
  const p=Object.fromEntries(model.fields.map(([name,,,kind])=>[name,kind==='literal'?params[name]:
    Number(params[name].replace(',','.').replace('−','-'))]));
  switch(model.group) {
    case 'Géométrie':return evaluateGeometry(key,p);
    case 'Ondes et cohérence':return evaluateWaves(key,p);
    case 'Interférences':return evaluateInterference(key,p);
    case 'Diffraction':return evaluateDiffraction(key,p);
    case 'Polarisation':return evaluatePolarization(key,p);
    default:{
      const xy=pairList(p.data).sort((a,b)=>a[0]-b[0]),sum=fn=>xy.reduce((s,d)=>s+fn(...d),0);
      if(xy.length<2) throw Error('Indique au moins deux points.');
      const X=sum(x=>x)/xy.length,Y=sum((x,y)=>y)/xy.length,variance=sum(x=>(x-X)**2);
      if(!variance) throw Error('La régression nécessite des abscisses distinctes.');
      const a=sum((x,y)=>(x-X)*(y-Y))/variance,b=Y-a*X;
      const lines=[{...curve('Mesures',xy),markers:true},curve('Ajustement',xy.map(([x])=>[x,a*x+b]))];
      return pack([['Pente',fmt(a)],['Ordonnée à l’origine',fmt(b)]],'y = ax + b','Moindres carrés ordinaires non pondérés.',{lines,x:'x',y:'y'});
    }
  }
}
export function opticalStudyCsv(result) {
  if(!result.lines?.length) return 'grandeur;valeur\n'+result.rows.map(row=>row.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(';')).join('\n');
  return 'serie;x;y\n'+result.lines.flatMap(({label,points})=>points.map(([x,y])=>[label,x,y].join(';'))).join('\n');
}

// Sans « rays », les anciens montages gardent leurs deux rayons. « caption » ajoute les foyers, le sens positif et la phrase.
export function projectLensConstruction(lens,object,{rays,caption}={}) {
  const scale=1, angle=(lens.turn*90+(lens.angle??0))*Math.PI/180;
  const c=Math.cos(angle),s=Math.sin(angle),dx=object.x-lens.x,dy=object.y-lens.y;
  const p=(dx*c+dy*s)*scale,axisY=-dx*s+dy*c;
  if(Math.abs(axisY)>2||!p||typeof lens.optics?.focal!=='number') return null;
  const f=lens.optics.focal,h=object.optics?.height??24;
  if(typeof h!=='number') return null;
  const {q,m,nature}=lensImage(f,p);
  const end=Math.max(50,Math.min(1800,Math.abs(p)*1.4,Math.abs(p)+200));
  const map=([x,y])=>[lens.x+(x*c+y*s)/scale,lens.y+(x*s-y*c)/scale];
  const real=Number.isFinite(q)&&q>0&&q<1800,virtual=Number.isFinite(q)&&q<0&&q>-1800;
  const rayEnd=real?Math.max(end,q*1.08):end;
  const lines=[
    curve('Rayon parallèle',[[p,h],[0,h],[rayEnd,h*(1-rayEnd/f)]]),
    curve('Rayon central',[[p,h],[0,0],[rayEnd,rayEnd*h/p]])
  ];
  if(rays===1) lines.pop();
  if(rays!==1&&(real||virtual)) {
    lines.push({...curve(nature,[[q,0],[q,h*m]]),arrow:true,dashed:virtual});
    if(virtual) lines.push({...curve('Prolongements',[[0,h],[q,h*m],[0,0]]),dashed:true});
  }
  // Troisième rayon : il passe par le foyer objet et sort parallèle à l’axe.
  if(rays===3&&m!=null&&Math.abs(h*m)<1800) {
    lines.push(curve('Rayon focal',[[p,h],[0,h*m],[rayEnd,h*m]]));
    if(f>0&&p>-f||f<0) lines.push({...curve('Prolongement focal',f<0?[[0,h*m],[-f,0]]:[[p,h],[-f,0]]),dashed:true});
    if(virtual) lines.push({...curve('Prolongement image',[[0,h*m],[q,h*m]]),dashed:true});
  }
  const labels=[];
  if(caption) {
    const low=-Math.max(52,(lens.optics.diameter??0)/2+20,Math.abs(h)+20,m!=null&&rays!==1?Math.min(400,Math.abs(h*m)+20):0);
    lines.push({...curve('Axe optique',[[Math.min(p,-Math.abs(f),virtual?q:0)-30,0],[rayEnd,0]]),dashed:true});
    lines.push({...curve('Foyers',[[-f,0],[f,0]]),markers:true},{...curve('Sens positif',[[-26,low],[26,low]]),arrow:true});
    labels.push({at:map([-f,-13]),text:'F'},{at:map([f,-13]),text:'F′'},{at:map([0,low-13]),text:'+ sens positif'});
    if(rays!==1) labels.push({at:map([0,low-29]),text:describeImage({q,m,nature}),strong:true});
  }
  // Suppress unbounded display near the focal plane while retaining image-at-infinity in the calculator.
  const drawable=lines.filter(line=>line.points.every(point=>point.every(v=>Number.isFinite(v)&&Math.abs(v)<4000)));
  return {lines:drawable.map(line=>({...line,points:line.points.map(map)})),image:rays!==1&&(real||virtual)?map([q,0]):null,labels,nature,q,m};
}

export const diffractionParts={
  slit:{slit:{width:'a'}}, doubleSlit:{doubleSlit:{width:'a',spacing:'spacing'}},
  rectangle:{apertureRect:{width:'a',apertureHeight:'b'}}, circle:{apertureRound:{width:'a'}},
  near:{slit:{width:'a'}}, grating:{grating:{density:'density'},opticReflectiveGrating:{density:'density'}}
};
export function resolveOpticalStudy(value,nodes) {
  if(value.diffractionRefs) {
    const params={...value.params},source=nodes.find(n=>n.id===value.diffractionRefs.source),
      aperture=nodes.find(n=>n.id===value.diffractionRefs.aperture);
    if(typeof source?.optics?.wavelength==='number') params.lambda=source.optics.wavelength;
    for(const [field,param] of Object.entries(diffractionParts[value.key]?.[aperture?.key]??{})) {
      if(typeof aperture.optics?.[field]==='number') params[param]=aperture.optics[field];
    }
    return {...value,params};
  }
  if(!value.refs) return value;
  const [lens,object]=value.refs.map(id=>nodes.find(node=>node.id===id));
  if(!lens||!object) throw Error('La lentille ou l’objet AB associé a été supprimé.');
  const construction=projectLensConstruction(lens,object);
  if(!construction) throw Error('Aligne A sur l’axe de la lentille et renseigne une focale et une hauteur numériques.');
  const a=(lens.turn*90+(lens.angle??0))*Math.PI/180;
  const p=(object.x-lens.x)*Math.cos(a)+(object.y-lens.y)*Math.sin(a);
  return {...value,params:{f:lens.optics.focal,p,h:object.optics?.height??24}};
}

const interactionType=key=>{
  if(['converge','diverge','objective'].includes(key)) return 'lens';
  if(['mirror','concave','convexMirror'].includes(key)) return 'mirror';
  if(['planeInterface','sphereInterface'].includes(key)) return 'interface';
  if(['screen','fringeScreen','opaque','ccd','detectorLight','photodiode'].includes(key)) return 'stop';
  return null;
};
const unit=([x,y])=>{const d=Math.hypot(x,y);return [x/d,y/d];};
const dot=([x,y],[a,b])=>x*a+y*b;
const localAxis=node=>{
  const a=(node.turn*90+(node.angle??0))*Math.PI/180;
  return [Math.cos(a),Math.sin(a)];
};
function sphericalRadius(node) {
  const r=node.optics?.radius;
  if(!Number.isFinite(r)||r===0) return null;
  if(node.key==='concave') return -Math.abs(r);
  if(node.key==='convexMirror') return Math.abs(r);
  return node.key==='sphereInterface'?r:null;
}
function apertureHalf(node) {
  const diameter=node.optics?.diameter;
  return Math.min(300,Number.isFinite(diameter)?diameter/2:28*(node.scale??1)*(node.paint?.scale??1));
}
function sphericalHalf(node,radius) {
  return Math.min(apertureHalf(node),Math.abs(radius));
}
export function sphericalOpticProfile(node) {
  const radius=sphericalRadius(node);
  if(radius===null) return [];
  const half=sphericalHalf(node,radius);
  return Array.from({length:65},(_,i)=>{
    const y=half*(i/32-1);
    const x=y*y/(radius+Math.sign(radius)*Math.sqrt(Math.max(0,radius*radius-y*y)));
    return [x,y];
  });
}
function sphericalHit(point,direction,node,normal,axis,radius) {
  const center=normal.map((n,i)=>[node.x,node.y][i]+radius*n);
  const relative=point.map((v,i)=>v-center[i]);
  const projection=dot(relative,direction);
  const cross=relative[0]*direction[1]-relative[1]*direction[0];
  const discriminant=radius*radius-cross*cross;
  if(discriminant<=0) return null;
  const span=Math.sqrt(discriminant);
  for(const time of [-projection-span,-projection+span]) {
    if(time<=1e-5) continue;
    const hit=point.map((v,i)=>v+time*direction[i]),radial=hit.map((v,i)=>v-center[i]);
    if(dot(radial,normal)*Math.sign(radius)>1e-8||Math.abs(dot(radial,axis))>sphericalHalf(node,radius)) continue;
    const local=radial.map(v=>-v/radius);
    return {t:time,hit,normal:local,axis:[-local[1],local[0]],product:dot(direction,local)};
  }
  return null;
}
function candidateSurface(point,direction,node) {
  const type=interactionType(node.key);
  if(!type||type==='lens'&&typeof node.optics?.focal!=='number'||type==='interface'&&
    [node.optics?.n1,node.optics?.n2].some(n=>typeof n!=='number')) return null;
  const normal=localAxis(node),axis=[-normal[1],normal[0]];
  if(['concave','convexMirror','sphereInterface'].includes(node.key)) {
    const radius=sphericalRadius(node);
    const contact=radius===null?null:sphericalHit(point,direction,node,normal,axis,radius);
    return contact?{node,type,...contact}:null;
  }
  const product=dot(direction,normal);
  if(Math.abs(product)<1e-8) return null;
  const t=dot([node.x-point[0],node.y-point[1]],normal)/product;
  if(t<=1e-5) return null;
  const hit=point.map((v,i)=>v+t*direction[i]),height=dot([hit[0]-node.x,hit[1]-node.y],axis);
  return Math.abs(height)<=apertureHalf(node)?{node,type,normal,axis,product,t,hit,height}:null;
}

export function parallelOpticalBeam(start,end,count,width) {
  const dx=end.x-start.x,dy=end.y-start.y,length=Math.hypot(dx,dy);
  if(length<.5||!Number.isInteger(count)||count<2||count>15||!Number.isFinite(width)||width<=0||width>600)
    throw Error('Choisis 2 à 15 rayons et une largeur entre 0 et 600 mm.');
  return Array.from({length:count},(_,i)=>{
    const offset=width*(i/(count-1)-.5);
    const shift=p=>({x:p.x-offset*dy/length,y:p.y+offset*dx/length});
    return [shift(start),shift(end)];
  });
}

export function traceOpticalRay({start,end,nodes,index=1,maxLength=1200}) {
  if(Math.hypot(end[0]-start[0],end[1]-start[1])<1e-8) return {segments:[],opticalLength:0};
  let point=start,direction=unit([end[0]-start[0],end[1]-start[1]]),n=index,left=maxLength,opticalLength=0;
  let previous=null,termination='Limite de tracé';
  const segments=[];
  for(let i=0;i<20&&left>1e-5;i++) {
    let candidate=null;
    for(const node of nodes) {
      if(node.id===previous) continue;
      const next=candidateSurface(point,direction,node);
      if(next&&next.t<=left&&(!candidate||next.t<candidate.t)) candidate=next;
    }
    const distance=candidate?.t??left,to=candidate?.hit??point.map((v,j)=>v+distance*direction[j]);
    if(i===0&&candidate?.type==='interface') n=candidate.node.optics[candidate.product>0?'n1':'n2'];
    opticalLength+=n*distance;
    const segment={from:point,to,index:n,length:distance,component:candidate?.node.id??null};
    segments.push(segment);
    if(!candidate) break;
    const {node,type,axis,normal,product,height}=candidate;
    if(type==='stop') {segment.event='Arrêt';termination='Rayon arrêté par '+(node.label||node.key);break;}
    if(type==='lens') {
      segment.event='Lentille mince';
      const along=dot(direction,axis)/Math.abs(product)-height/node.optics.focal;
      direction=unit(normal.map((v,j)=>Math.sign(product)*v+along*axis[j]));
    } else if(type==='mirror') {
      segment.event='Réflexion';
      direction=direction.map((v,j)=>v-2*product*normal[j]);
    }
    else {
      const indices=node.optics,a=indices[product>0?'n1':'n2'],b=indices[product>0?'n2':'n1'];
      const s=a/b*dot(direction,axis);
      if(Math.abs(s)>1) {
        segment.event='Réflexion totale';
        direction=direction.map((v,j)=>v-2*product*normal[j]);
      }
      else {
        direction=normal.map((v,j)=>Math.sign(product)*Math.sqrt(1-s*s)*v+s*axis[j]);
        segment.event='Réfraction';
        n=b;
      }
    }
    previous=node.id;point=to;left-=distance;
  }
  return {segments,opticalLength,termination};
}

export function opticalFormulaCodes(key) {
  switch(key) {
    case 'lens':return ['\\frac{1}{\\overline{OA^{\\prime}}}-\\frac{1}{\\overline{OA}}=\\frac{1}{f^{\\prime}}',
      '{1 over {overline {OA prime}}} - {1 over {overline {OA}}} = {1 over {f prime}}'];
    case 'snell':return ['n_1\\sin i=n_2\\sin r','n_1 sin i = n_2 sin r'];
    case 'slabRay':return ['d=e\\frac{\\sin(i-r)}{\\cos r}','d=e {sin (i-r) over {cos r}}'];
    case 'young':case 'youngSymbolic':return ['\\delta\\simeq -\\frac{ax}{D},\\quad i=\\frac{\\lambda_0D}{a}',
      '%delta simeq -{{a x} over D} newline i={{{%lambda}_0 D} over a}'];
    case 'path':return ['L=\\sum_{j} n_j\\ell_j,\\quad \\delta=L_2-L_1','L=sum from {j} {n_j "ℓ"_j} newline %delta = L_2 - L_1'];
    case 'slab':return ['\\delta=N(n-n_0)e','%delta = N (n-n_0) e'];
    case 'michelson':return ['\\delta\\simeq 2(e+x\\tan\\alpha)\\cos i','%delta simeq 2 (e + x tan %alpha) cos i'];
    case 'slit':return ['\\Delta x\\simeq \\frac{2D\\lambda_0}{a}','%DELTA x simeq {{2 D {%lambda}_0} over a}'];
    case 'fresnel':return ['A\\mathrm{e}^{\\mathrm{i}\\phi}=\\sum_j A_j\\mathrm{e}^{\\mathrm{i}\\phi_j}',
      'A e^{i %phi} = sum from {j} {A_j e^{i {%phi}_j}}'];
    case 'malus':return ['I=I_0\\cos^2\\theta','I=I_0 cos^2 %theta'];
    default:return null;
  }
}
