export const mechanicalStyles={
  segment:'Segment',rod:'Tige',spring:'Ressort',damper:'Amortisseur',rope:'Fil ou corde',
  force:'Force',vector:'Vecteur',dimension:'Cotation',arc:'Flèche courbe'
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
  if(style==='arc') {
    return [Array.from({length:33},(_,i)=>{
      const t=i/32;
      return local(t*length,4*t*(1-t)*curve*length);
    })];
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
