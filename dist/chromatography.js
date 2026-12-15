const number=(value,label,min,max)=>{
  if(typeof value==='string') value=value.trim()?Number(value.trim().replace(',','.')):NaN;
  if(!Number.isFinite(value)||value<min||value>max) throw Error(`${label} doit être compris entre ${min} et ${max}.`);
  return value;
};

export function validateLanePlate(input) {
  if(!input||!['tlc','gel'].includes(input.kind)) throw Error('Type de plaque inconnu.');
  const width=number(input.width,'Largeur (mm)',20,350),height=number(input.height,'Hauteur (mm)',25,350);
  const start=number(input.start,'Dépôt ou puits (mm depuis le haut)',3,height-4);
  const end=number(input.end,'Front (mm depuis le haut)',3,height-4);
  if(input.kind==='tlc'?end>=start-2:end<=start+2) throw Error('Le front doit être distinct du dépôt et dans le sens de migration.');
  if(!Array.isArray(input.lanes)||!input.lanes.length||input.lanes.length>16||
    input.lanes.some(s=>typeof s!=='string'||!s.trim()||s.length>36||/[;\r\n]/.test(s))) {
    throw Error('Renseigne de 1 à 16 noms de piste (36 caractères par nom).');
  }
  if(!Array.isArray(input.marks)||input.marks.length>160) throw Error('La plaque accepte jusqu’à 160 marques.');
  if(input.kind==='gel'&&!['kDa','pb'].includes(input.unit)) throw Error('Unité de marqueur inconnue.');
  const unit=input.kind==='gel'?input.unit:null;
  const marks=input.marks.map(m=>{
    const lane=number(m?.lane,'Piste',1,input.lanes.length);
    if(!Number.isInteger(lane)) throw Error('Le numéro de piste doit être entier.');
    const ratio=number(m.ratio,'Position relative',0,1);
    const w=number(m.w,'Largeur de la marque (mm)',.2,width/input.lanes.length*.92);
    const h=number(m.h,'Hauteur de la marque (mm)',.2,Math.min(18,height*.2));
    const opacity=number(m.opacity,'Intensité relative',.05,1);
    if(!/^#[\da-f]{6}$/i.test(m.color??'')) throw Error('Utilise une couleur hexadécimale comme #7350a4.');
    const size=input.kind==='gel'&&m.size!==null&&m.size!==undefined&&m.size!==''?number(m.size,'Taille du marqueur',.01,1e9):null;
    return {lane,ratio,w,h,opacity,color:m.color,size};
  });
  return {kind:input.kind,width,height,start,end,unit,lanes:[...input.lanes],marks};
}

export function parseLanePlate(values,kind) {
  const lanes=values.lanes.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  const marks=values.marks.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map((line,i)=>{
    const fields=line.split(';').map(s=>s.trim());
    if(fields.length<6||fields.length>(kind==='gel'?7:6)) throw Error(`Marque ${i+1} : vérifie les colonnes séparées par « ; ».`);
    const [lane,ratio,w,h,opacity,color,size]=fields;
    return {lane,ratio,w,h,opacity,color,size};
  });
  return validateLanePlate({...values,kind,lanes,marks});
}

export function plateRows(plate) {
  return plate.marks.map(m=>({...m,name:plate.lanes[m.lane-1],
    distance:Math.abs(plate.end-plate.start)*m.ratio,
    y:plate.start+(plate.end-plate.start)*m.ratio}));
}

const crossing=(a,b,y)=>a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);
function peakHeightWidth(points,apex,left,right) {
  const half=points[apex][1]/2;
  let l=apex,r=apex;
  while(l>left&&points[l][1]>half) l--;
  while(r<right&&points[r][1]>half) r++;
  if(points[l][1]>half||points[r][1]>half) return null;
  return crossing(points[r-1],points[r],half)-crossing(points[l],points[l+1],half);
}
function positiveArea(points,left,right) {
  let total=0;
  for(let i=left;i<right;i++) {
    const a=points[i],b=points[i+1];
    if(a[1]<=0&&b[1]<=0) continue;
    if(a[1]>=0&&b[1]>=0) total+=(b[0]-a[0])*(a[1]+b[1])/2;
    else {
      const positive=a[1]>0?a:b;
      total+=Math.abs(positive[0]-crossing(a,b,0))*positive[1]/2;
    }
  }
  return total;
}

export function chromatogram(points,{minimum,deadTime=null,baseline='linear'}={}) {
  minimum=number(minimum,'Hauteur minimale',0,1e15);
  if(deadTime!==null) deadTime=number(deadTime,'Temps mort',1e-12,1e12);
  if(!['linear','zero'].includes(baseline)||points.length<5||points.length>2000||
    points.some(([x,y],i)=>!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>1e12||Math.abs(y)>1e15||i&&x<=points[i-1][0])) {
    throw Error('Il faut de 5 à 2 000 points finis, avec des temps positifs ou nuls et strictement croissants.');
  }
  const [x0,y0]=points[0],[x1,y1]=points.at(-1);
  const base=x=>baseline==='zero'?0:y0+(x-x0)/(x1-x0)*(y1-y0);
  const corrected=points.map(([x,y])=>[x,y-base(x)]),candidates=[];
  for(let i=1;i<points.length-1;i++) {
    const y=corrected[i][1];
    if(y<=0||y<minimum||y<=corrected[i-1][1]) continue;
    let end=i;
    while(end<points.length-1&&corrected[end+1][1]===y) end++;
    if(end<points.length-1&&corrected[end+1][1]<y) candidates.push(Math.floor((i+end)/2));
    i=end;
  }
  const edges=[0];
  for(let j=1;j<candidates.length;j++) {
    let valley=candidates[j-1]+1;
    for(let i=valley+1;i<candidates[j];i++) if(corrected[i][1]<corrected[valley][1]) valley=i;
    edges.push(valley);
  }
  edges.push(points.length-1);
  const peaks=candidates.map((apex,i)=>{
    const [time,height]=corrected[apex];
    const left=edges[i],right=edges[i+1],width=peakHeightWidth(corrected,apex,left,right);
    const k=deadTime!==null&&time>=deadTime?(time-deadTime)/deadTime:null;
    return {time,height,area:positiveArea(corrected,left,right),width,k,plates:width>0?5.54*(time/width)**2:null,
      from:points[left][0],to:points[right][0]};
  });
  for(const [i,p] of peaks.entries()) {
    const prev=peaks[i-1];
    p.resolution=prev?.width>0&&p.width>0?1.18*(p.time-prev.time)/(p.width+prev.width):null;
    p.selectivity=prev?.k>0&&p.k!==null?p.k/prev.k:null;
  }
  return {peaks,baseline:[[x0,base(x0)],[x1,base(x1)]]};
}

export function migrationFromPhoto(start,front,points,distance=null) {
  if(![start,front,...points].every(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y))||points.length>160) {
    throw Error('Les points de calibration sont invalides.');
  }
  const dx=front.x-start.x,dy=front.y-start.y,length=Math.hypot(dx,dy);
  if(length<8||!Number.isFinite(length)) throw Error('Le départ et le front doivent être suffisamment éloignés.');
  if(distance!==null) distance=number(distance,'Distance de migration mesurée (mm)',.1,1000);
  const position=p=>(p.x-start.x)*(dx/length)+(p.y-start.y)*(dy/length);
  return points.map(p=>{
    const pixels=position(p),ratio=pixels/length;
    return {pixels,ratio,millimeters:distance===null?null:ratio*distance,inRange:ratio>=0&&ratio<=1};
  });
}

// Signed trapezoids over the selected interval, assuming a zero baseline.
export function intervalArea(points,start,end) {
  const lo=Math.min(start,end),hi=Math.max(start,end);
  if(!(lo<hi)||lo<points[0][0]||hi>points.at(-1)[0]) throw Error('Zone invalide. Choisis deux bornes distinctes sur l’axe.');
  let area=0;
  for(let i=1;i<points.length;i++) {
    const [a,y]=points[i-1],[b,z]=points[i];
    if(a>=hi) break;
    if(b<=lo) continue;
    const left=Math.max(a,lo),right=Math.min(b,hi);
    const value=x=>y+(z-y)*(x-a)/(b-a);
    area+=(right-left)*(value(left)+value(right))/2;
  }
  return area;
}

export function rfValue(start,front,center) {
  const [a,b,c]=[start,front,center].map((v,i)=>number(v,['Ligne de dépôt','Front','Centre'][i],-1e6,1e6));
  if(a===b) throw Error('Rf indéfini, le front coïncide avec le dépôt.');
  return (c-a)/(b-a);
}

export function calibrateArea(refs,area) {
  if(refs.length<2||refs.some(([x,y])=>!(x>=0&&x<=1e12&&Number.isFinite(y))))
    throw Error('Il faut au moins deux étalons de concentration positive ou nulle.');
  const mean=i=>refs.reduce((sum,p)=>sum+p[i],0)/refs.length;
  const x=mean(0),y=mean(1);
  let xx=0,xy=0;
  for(const [a,b] of refs) {xx+=(a-x)**2;xy+=(a-x)*(b-y);}
  const slope=xy/xx,offset=y-slope*x,value=(area-offset)/slope;
  if(!Number.isFinite(value)||!Number.isFinite(slope)||!slope)
    throw Error('Étalonnage impossible, vérifie la gamme et la pente.');
  const concentrations=refs.map(p=>p[0]);
  return {slope,offset,value,outside:value<Math.min(...concentrations)||value>Math.max(...concentrations)};
}

export function windowMeasurement(points,start,end,baseline) {
  const result=chromatogram(points,{minimum:0,baseline});
  const [[x0,y0],[x1,y1]]=result.baseline;
  const corrected=points.map(([x,y])=>[x,y-(y0+(y1-y0)*(x-x0)/(x1-x0))]);
  const area=intervalArea(corrected,start,end);
  const peaks=result.peaks.filter(p=>p.time>=Math.min(start,end)&&p.time<=Math.max(start,end));
  const unresolved=peaks.some((p,i)=>i>0&&(p.resolution===null||p.resolution<1.5));
  return {area,corrected,peaks,unresolved};
}

// Map the photographed quadrilateral to a normalized 1000 × 1000 plate.
export function rectifyPlate(corners,points) {
  if(corners.length!==4||!corners.every(({x,y})=>Number.isFinite(x)&&Number.isFinite(y))) throw Error('Quatre coins requis.');
  const rows=[];
  corners.forEach(({x,y},i)=>{
    const b=corners[(i+1)%4],c=corners[(i+2)%4];
    if((b.x-x)*(c.y-y)-(b.y-y)*(c.x-x)<=0) throw Error('Coins invalides ou mal ordonnés.');
    const u=+(i===1||i===2),v=+(i>=2);
    rows.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]);
  });
  for(let i=0;i<8;i++){
    let p=i;
    for(let j=i+1;j<8;j++) if(Math.abs(rows[j][i])>Math.abs(rows[p][i])) p=j;
    [rows[p],rows[i]]=[rows[i],rows[p]];
    const pivot=rows[i][i];
    if(Math.abs(pivot)<1e-10) throw Error('Perspective dégénérée.');
    rows[i]=rows[i].map(n=>n/pivot);
    for(let j=0;j<8;j++) if(i!==j) rows[j]=rows[j].map((n,k)=>n-rows[j][i]*rows[i][k]);
  }
  const [a,b,c,d,e,f,g,h]=rows.map(r=>r[8]);
  return points.map(({x,y})=>{
    const w=1+g*x+h*y;
    if(Math.abs(w)<1e-8) throw Error('Point hors du plan de mesure.');
    return {x:1000*(a*x+b*y+c)/w,y:1000*(d*x+e*y+f)/w};
  });
}
