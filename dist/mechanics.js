export const mechanicalStyles={
  segment:'Segment',rod:'Tige',spring:'Ressort',damper:'Amortisseur',rope:'Fil ou corde',
  force:'Force',vector:'Vecteur',dimension:'Cotation',arc:'Flèche courbe',trajectory:'Trajectoire'
};

export function mechanicalCaption(start,end,middle,style) {
  const dx=end[0]-start[0],dy=end[1]-start[1],vertical=Math.abs(dy)>1.2*Math.abs(dx);
  const fraction=['force','vector'].includes(style) ? .17 : 0;
  return {x:middle[0]+fraction*dx+(vertical?11:0),y:middle[1]+fraction*dy-(vertical?0:12),
    anchor:vertical?'start':'middle'};
}

const TAU=2*Math.PI;
const wrap=angle=>((angle%TAU)+TAU)%TAU;

// The at-rest diagram is rebuilt from the two moving attachment points.
export function mechanicalStroke(a,b,style,{coils=7,amplitude=9,curve=style==='dimension'?0:0.28,offset=0,extensions=true}={}) {
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  if(length<1e-6) return [[a,b]];
  const local=(u,v)=>[a[0]+u*dx/length-v*dy/length,a[1]+u*dy/length+v*dx/length];
  const points=(...coordinates)=>coordinates.map(([u,v])=>local(u,v));
  const mid=length/2;
  if(style==='spring') {
    const lead=Math.min(14,length*.2),height=Math.min(amplitude,length*.24);
    const turns=Array.from({length:coils*2},(_,i)=>[lead+(length-2*lead)*(i+.5)/(2*coils),i%2?height:-height]);
    return [points([0,0],[lead,0],...turns,[length-lead,0],[length,0])];
  }
  if(style==='damper') {
    const half=Math.min(length*.21,24),height=Math.min(length*.18,amplitude);
    return [points([0,0],[mid-half/3,0]),
      points([mid-half/3,-height*.72],[mid-half/3,height*.72]),
      points([mid-half,-height],[mid+half,-height],[mid+half,height],[mid-half,height]),
      points([mid+half,0],[length,0])];
  }
  if(style==='rod') {
    const width=Math.min(3,length*.1);
    return [points([0,0],[0,-width],[length,-width],[length,width],[0,width],[0,0],[length,0])];
  }
  if(style==='arc'||style==='trajectory') {
    return [Array.from({length:33},(_,i)=>trajectoryFrame(a,b,curve,i/32).point)];
  }
  if(style==='dimension') {
    const start=local(0,offset),end=local(length,offset);
    const path=curve?mechanicalStroke(start,end,'arc',{curve})[0]:[start,end];
    const pad=offset<0?-4:4;
    return extensions?[path,...[0,length].map(u=>points([u,-pad],[u,offset+pad]))]:[path];
  }
  return [[a,b]];
}

// The tangent direction at each contact must agree with the chosen arc direction.
export function pulleyStroke(a,b,center,radius,clockwise) {
  const sense=clockwise?1:-1;
  function tangent(point,side) {
    const dx=point[0]-center[0],dy=point[1]-center[1],distance=Math.hypot(dx,dy);
    if(distance<radius-1e-7) return null;
    return Math.atan2(dy,dx)+side*sense*Math.acos(Math.min(1,radius/distance));
  }
  const start=tangent(a,1),end=tangent(b,-1);
  if(start===null||end===null) return [a,b];
  const sweep=sense*wrap(sense*(end-start)),count=Math.max(1,Math.ceil(Math.abs(sweep)*18));
  return [a,...Array.from({length:count+1},(_,i)=>{
    const angle=start+sweep*i/count;
    return [center[0]+radius*Math.cos(angle),center[1]+radius*Math.sin(angle)];
  }),b];
}

// Tracés normalisés depuis Atwood.svg (Carultch, domaine public).
export const atwoodPulley=[[["M",0.0,-22.0],["C",12.1482,-22.0,22.0,-12.1482,22.0,0.0],["C",22.0,12.1482,12.1482,22.0,0.0,22.0],["C",-12.1482,22.0,-22.0,12.1482,-22.0,0.0],["C",-22.0,-12.1482,-12.1482,-22.0,0.0,-22.0],["Z"]],[["M",-6.6349,-25.9712],["L",-1.0332,0.5166],["C",-0.7936,1.5298,0.7698,1.5083,1.0332,0.5166],["L",6.6349,-25.9712],["L",-6.6349,-25.9712],["Z"]],[["M",0.0,-3.2999],["C",1.8223,-3.2999,3.2999,-1.8223,3.2999,0.0],["C",3.2999,1.8223,1.8223,3.2999,0.0,3.2999],["C",-1.8223,3.2999,-3.2999,1.8223,-3.2999,0.0],["C",-3.2999,-1.8223,-1.8223,-3.2999,0.0,-3.2999],["Z"]]];

export const guideTypes={
  cartesian:{name:'Repère cartésien orienté',refs:['point','point'],labels:['Origine O','Point définissant +x']},
  polar:{name:'Repère polaire',refs:['point','point'],labels:['Pôle O','Point mobile M']},
  cylindrical:{name:'Repère cylindrique',refs:['point','point'],labels:['Origine O','Projection horizontale H']},
  spherical:{name:'Repère sphérique',refs:['point','point'],labels:['Origine O','Projection horizontale H']},
  frenet:{name:'Repère de Frenet',refs:['curve'],labels:['Trajectoire orientée']},
  projection:{name:'Projections orthogonales',refs:['vector','point','point'],labels:['Vecteur à projeter','Origine de l’axe','Point définissant +x']},
  sum:{name:'Somme ou différence',refs:['vector','vector'],labels:['Premier vecteur','Second vecteur']},
  angle:{name:'Cotation angulaire',refs:['point','point','point'],labels:['Sommet O','Point définissant le premier côté','Point définissant le second côté']}
};
export const isMechanicalVector=link=>['vector','force'].includes(link?.mechanical?.style);
export const isMechanicalTrajectory=link=>['segment','arc','trajectory'].includes(link?.mechanical?.style);

const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const scale=(v,s)=>[v[0]*s,v[1]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const length=v=>Math.hypot(...v);
const ccw=([x,y])=>[y,-x]; // Positive mathematical rotation on a y-down canvas.
const normalise=v=>length(v)>1e-8?scale(v,1/length(v)):null;

export function trajectoryFrame(a,b,bend,t) {
  const chord=sub(b,a),offset=scale(ccw(chord),-4*bend);
  const point=add(add(a,scale(chord,t)),scale(offset,t*(1-t)));
  const velocity=add(chord,scale(offset,1-2*t)),tangent=normalise(velocity);
  if(!tangent) return {point};
  const second=scale(offset,-2),side=ccw(tangent),acceleration=dot(second,side);
  if(Math.abs(acceleration)<1e-8) return {point,tangent};
  const normal=scale(side,Math.sign(acceleration)),radius=dot(velocity,velocity)/Math.abs(acceleration);
  return {point,tangent,normal,radius,center:add(point,scale(normal,radius))};
}

export function nearestTrajectoryParameter(a,b,bend,point) {
  const count=64,distance=t=>{
    const delta=sub(trajectoryFrame(a,b,bend,t).point,point);
    return dot(delta,delta);
  };
  let best=0;
  for(let i=1;i<=count;i++) if(distance(i/count)<distance(best/count)) best=i;
  let left=Math.max(0,(best-1)/count),right=Math.min(1,(best+1)/count);
  for(let i=0;i<24;i++) {
    const p=(2*left+right)/3,q=(left+2*right)/3;
    if(distance(p)<distance(q)) right=q;else left=p;
  }
  const t=(left+right)/2;
  if(distance(0)<=distance(t)) return 0;
  if(distance(1)<=distance(t)) return 1;
  return t;
}

export const isSpatialGuide=type=>type==='cylindrical'||type==='spherical';
const planProjection=([x,y])=>[x,-y];
const spatialProjection=([x,y,z=0])=>[x-.6*y,.3*x+.56*y-z];

export function spatialCoordinates(o,h,z) {
  // Undo the projection of the z=0 plane so that H remains the draggable floor point.
  const [u,v]=sub(h,o),y=(v-.3*u)/.74,x=u+.6*y;
  const r=Math.hypot(x,y),rho=Math.hypot(r,z);
  return {x,y,z,r,rho,theta:r>1e-8?wrap(Math.atan2(y,x)):null,
    colatitude:rho>1e-8?Math.atan2(r,z):null,elevation:rho>1e-8?Math.atan2(z,r):null};
}

function spatialGuide(guide,[o,h],{line,arrow,labels,circles}) {
  const spherical=guide.type==='spherical',elevation=guide.angularMode==='elevation';
  const {x,y,z,r,rho,theta,colatitude,elevation:altitude}=spatialCoordinates(o,h,guide.height);
  const marker=add(o,spatialProjection([x,y,z])),axisLength=55;
  const caption=(point,text)=>labels.push({point,text});
  const axis=(at,v,text,labelOffset)=>arrow(at,scale(spatialProjection(v),axisLength),text,labelOffset);
  for(const [text,v] of [['x',[1,0,0]],['y',[0,1,0]],['z',[0,0,1]]]) axis(o,v,text);
  line(o,h,{dashed:true});line(h,marker,{dashed:true});
  if(spherical) line(o,marker,{dashed:true});
  if(!spherical&&rho>1e-8) axis(marker,[0,0,1],'e_{z}');
  caption(add(marker,[10,-11]),'M');
  const atFloor=point=>add(o,spatialProjection(point));
  function arc(at,angle,label) {
    if(Math.abs(angle)<.035) return;
    const steps=Math.max(6,Math.ceil(Math.abs(angle)*9));
    for(let i=1;i<=steps;i++) line(at(angle*(i-1)/steps),at(angle*i/steps),{dashed:true});
    caption(add(at(angle/2),[8,-7]),label);
  }
  if(theta!==null) {
    const c=Math.cos(theta),s=Math.sin(theta);
    arc(a=>atFloor([Math.cos(a)*24,Math.sin(a)*24,0]),theta,'θ');
    caption(add(scale(add(o,h),.5),[9,11]),'r');
    if(spherical) {
      axis(marker,[x/rho,y/rho,z/rho],'e_{ρ}');
      const angle=elevation?altitude:colatitude;
      const angularVector=scale([Math.cos(colatitude)*c,Math.cos(colatitude)*s,-Math.sin(colatitude)],elevation?-1:1);
      axis(marker,angularVector,'e_{φ}');
      arc(a=>atFloor(elevation?[30*Math.cos(a)*c,30*Math.cos(a)*s,30*Math.sin(a)]:
        [30*Math.sin(a)*c,30*Math.sin(a)*s,30*Math.cos(a)]),angle,'φ');
      caption(add(o,add(scale(sub(marker,o),.51),[6,-22])),'ρ');
    } else axis(marker,[c,s,0],'e_{r}');
    axis(marker,[-s,c,0],'e_{θ}',[-11,12]);
  } else if(spherical&&rho>1e-8) {
    axis(marker,[0,0,Math.sign(z)],'e_{ρ}');
  }
  if(guide.topView) {
    const top=add(o,[Math.max(h[0]-o[0],marker[0]-o[0],0)+125,Math.min(h[1]-o[1],marker[1]-o[1],0)+68]);
    const v=scale(planProjection([x,y]),72/Math.max(72,r));
    const topH=add(top,v);
    caption(add(top,[0,-93]),'Vue de dessus');
    arrow(top,[55,0],'x');arrow(top,[0,-55],'y');
    line(top,topH,{dashed:true});
    circles.push({point:topH,radius:2.5});
    caption(add(topH,[8,10]),'H');
    if(theta!==null) arc(a=>add(top,[24*Math.cos(a),-24*Math.sin(a)]),theta,'θ');
  }
  return marker;
}

export function guideGeometry(guide,refs) {
  const {type}=guide,paths=[],labels=[],circles=[];
  let marker=null;
  const line=(a,b,opts={})=>paths.push({a,b,...opts});
  const arrow=(a,delta,label,labelOffset=[9,-10])=>{
    const b=add(a,delta);
    if(length(delta)<1e-8) return;
    line(a,b,{arrow:true});
    if(label) labels.push({point:add(b,labelOffset),text:label});
  };
  const basis=(o,axis,first,second)=>{
    arrow(o,scale(axis,54),first);arrow(o,scale(ccw(axis),54),second);
  };
  if(type==='cartesian'||type==='polar') {
    const [o,m]=refs,axis=normalise(sub(m,o));
    if(!axis) return null;
    if(type==='polar') line(o,m,{dashed:true});
    if(type==='polar') basis(m,axis,'e_{r}','e_{θ}');
    else basis(o,axis,'x','y');
  } else if(isSpatialGuide(type)) {
    marker=spatialGuide(guide,refs,{line,arrow,labels,circles});
  } else if(type==='frenet') {
    const [{a,b,bend}]=refs;
    const frame=trajectoryFrame(a,b,bend,guide.t),{point,tangent,normal,center,radius}=frame;
    marker=point;
    labels.push({point:add(point,[-12,-11]),text:'M'});
    if(tangent) arrow(point,scale(tangent,52),'e_{t}');
    if(normal) arrow(point,scale(normal,52),'e_{n}');
    if(guide.circle&&radius<=4000) {
      circles.push({point:center,radius,dashed:true});
      circles.push({point:center,radius:2});
      line(point,center,{dashed:true});
      labels.push({point:add(center,[8,-10]),text:'C'});
    }
  } else if(type==='projection') {
    const [{a,b},o,along]=refs,axis=normalise(sub(along,o));
    if(!axis) return null;
    const normal=ccw(axis),delta=sub(b,a),parallel=scale(axis,dot(delta,axis)),perpendicular=scale(normal,dot(delta,normal));
    const x=add(a,parallel),y=add(a,perpendicular);
    line(x,b,{dashed:true});line(y,b,{dashed:true});
    arrow(a,parallel,'v_{x}');arrow(a,perpendicular,'v_{y}');
  } else if(type==='angle') {
    const [o,a,b]=refs,first=sub(a,o),second=sub(b,o);
    const radius=Math.min(48,length(first)*.6,length(second)*.6);
    if(radius<1e-8) return null;
    const start=Math.atan2(-first[1],first[0]),end=Math.atan2(-second[1],second[0]);
    const positive=wrap(end-start),sweep=guide.oriented||positive<=Math.PI?positive:positive-TAU;
    const count=Math.max(2,Math.ceil(Math.abs(sweep)*12));
    const at=(theta,r)=>add(o,[r*Math.cos(theta),-r*Math.sin(theta)]);
    line(o,a,{dashed:true});line(o,b,{dashed:true});
    for(let i=1;i<=count;i++) line(at(start+sweep*(i-1)/count,radius),at(start+sweep*i/count,radius),
      {arrow:guide.oriented&&i===count});
    labels.push({point:at(start+sweep/2,radius+17),text:guide.label||
      new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1}).format(Math.abs(sweep*180/Math.PI))+'°'});
  } else if(type==='sum') {
    const [first,second]=refs,delta=scale(sub(second.b,second.a),guide.subtract?-1:1);
    const end=add(first.b,delta);
    line(first.b,end,{dashed:true,arrow:true});
    arrow(first.a,sub(end,first.a),guide.subtract?'u − v':'u + v');
  }
  return {paths,labels,circles,marker};
}

export const validTips=tips=>Array.isArray(tips)&&tips.length===3&&
  tips.every(kind=>['none','open','full'].includes(kind));

export function defaultTips(style) {
  const end=['force','vector','filled','doubleFilled'].includes(style)?'full':
    ['dimension','arc','arrowLine','double','forward','resonance'].includes(style)?'open':'none';
  return [style==='doubleFilled'?'full':['dimension','double','reverse','resonance'].includes(style)?'open':'none','none',end];
}

// Each pair is the tip and a point behind it on the tangent.
export function tipFrames(points,control=null) {
  const first=points[0],last=points.at(-1),distinct=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])>1e-8;
  const next=points.find(p=>distinct(p,first)),prev=points.findLast(p=>distinct(p,last));
  if(!next||!prev) return [];
  let length=0;
  const spans=points.slice(1).map((p,i)=>{
    const span=Math.hypot(p[0]-points[i][0],p[1]-points[i][1]);
    length+=span;return span;
  });
  let remaining=length/2;
  for(let i=0;i<spans.length;i++) {
    if(!spans[i]) continue;
    if(remaining>spans[i]+1e-8) {remaining-=spans[i];continue;}
    const a=points[i],b=points[i+1],t=remaining/spans[i];
    const mid=a.map((v,k)=>v+(b[k]-v)*t);
    const behind=Math.abs(t-1)<1e-8&&points[i+2]&&distinct(points[i+2],a)
      ?mid.map((v,k)=>v-(points[i+2][k]-a[k])/2):a;
    return [[first,control&&distinct(first,control)?control:next],[mid,behind],
      [last,control&&distinct(last,control)?control:prev]];
  }
  return [];
}
