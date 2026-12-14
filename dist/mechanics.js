export const mechanicalStyles={
  segment:'Segment',rod:'Tige',spring:'Ressort',damper:'Amortisseur',rope:'Fil ou corde',
  force:'Force',vector:'Vecteur',dimension:'Cotation',arc:'Flèche courbe',trajectory:'Trajectoire'
};

const TAU=2*Math.PI;
const wrap=angle=>((angle%TAU)+TAU)%TAU;

// The at-rest diagram is rebuilt from the two moving attachment points.
export function mechanicalStroke(a,b,style,{coils=7,amplitude=9,curve=0.28}={}) {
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
    return [[a,b],points([0,-4],[0,4]),points([length,-4],[length,4])];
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

export function guideGeometry(guide,refs) {
  const {type}=guide,paths=[],labels=[],circles=[];
  let marker=null;
  const line=(a,b,opts={})=>paths.push({a,b,...opts});
  const arrow=(a,delta,label)=>{
    const b=add(a,delta);
    if(length(delta)<1e-8) return;
    line(a,b,{arrow:true});
    if(label) labels.push({point:add(b,[9,-10]),text:label});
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
